import fs from 'node:fs';
import path from 'node:path';
import {
  isSolved,
  levelToGameState,
  parseLevelJson,
  replayActions,
  validateLevel,
  validateLevelPack,
} from '../../src/game/core/index';

function collectJsonFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function main(): void {
  const levelsDir = path.resolve(process.cwd(), 'content/levels');
  const files = collectJsonFiles(levelsDir);

  if (files.length === 0) {
    console.error('No level files found under content/levels.');
    process.exit(1);
  }

  const rawLevels: unknown[] = [];
  let hasError = false;

  console.log(`Validating ${files.length} level file(s)...\n`);

  for (const filePath of files) {
    const rel = path.relative(process.cwd(), filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    const parsed = parseLevelJson(content);

    if (!parsed.ok) {
      hasError = true;
      console.error(`FAIL  ${rel}`);
      for (const err of parsed.errors) {
        console.error(`  [${err.stage}/${err.code}] ${err.message} (${err.path ?? '$'})`);
      }
      continue;
    }

    rawLevels.push(parsed.level);
    const validated = validateLevel(parsed.level);

    if (!validated.valid) {
      hasError = true;
      console.error(`FAIL  ${rel} (${parsed.level.id})`);
      for (const err of validated.errors) {
        console.error(`  [${err.stage}/${err.code}] ${err.message}`);
      }
      continue;
    }

    const finalState = replayActions(
      levelToGameState(validated.level),
      validated.solution.map((arrowId) => ({ type: 'TAP_ARROW', arrowId })),
    );

    if (!isSolved(finalState)) {
      hasError = true;
      console.error(`FAIL  ${rel} (${parsed.level.id}) — replay did not reach solved state`);
      continue;
    }

    const par = validated.level.metadata?.parMoves ?? validated.level.arrows.length;
    console.log(
      `PASS  ${validated.level.id.padEnd(8)} ${validated.level.worldId}  ${validated.level.width}x${validated.level.height}  diff:${String(validated.level.difficulty).padStart(2)}  arrows:${String(validated.level.arrows.length).padStart(2)}  par:${String(par).padStart(2)}  minMoves:${String(validated.minMoves).padStart(2)}`,
    );
  }

  const packResult = validateLevelPack(rawLevels);
  if (!packResult.valid) {
    hasError = true;
    console.error('\nPack-level validation errors:');
    for (const err of packResult.errors) {
      console.error(`  [${err.stage}/${err.code}] ${err.message}`);
    }
  }

  console.log(`\nSummary: ${packResult.levels.length}/${files.length} level(s) valid.`);
  if (hasError) {
    process.exit(1);
  }
}

main();
