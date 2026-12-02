import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const entry = path.resolve(process.cwd(), 'scripts/level-validation/validate-levels.ts');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'unarrow-validate-'));
const outFile = path.join(tmpDir, 'validate-levels.mjs');

try {
  const bundle = await rolldown({
    input: entry,
    external: [/^node:/],
  });
  await bundle.write({
    file: outFile,
    format: 'esm',
  });
  await bundle.close();
  await import(pathToFileURL(outFile).href);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
