import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 22050;
const OUT_DIR = path.resolve(process.cwd(), 'assets/audio');

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function synthSweep(durationMs, startFreq, endFreq, gain) {
  const total = Math.floor((SAMPLE_RATE * durationMs) / 1000);
  const samples = new Float32Array(total);
  let phase = 0;

  for (let i = 0; i < total; i += 1) {
    const t = i / total;
    const env = Math.sin(Math.min(1, t * 12) * (Math.PI / 2)) * Math.pow(1 - t, 1.8);
    const freq = startFreq + (endFreq - startFreq) * t;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    samples[i] = Math.sin(phase) * env * gain;
  }
  return samples;
}

function synthChime() {
  const durationMs = 260;
  const total = Math.floor((SAMPLE_RATE * durationMs) / 1000);
  const samples = new Float32Array(total);

  for (let i = 0; i < total; i += 1) {
    const t = i / total;
    const sec = i / SAMPLE_RATE;
    const env1 = Math.exp(-t * 5.5) * Math.min(1, t * 20);
    const env2 = t > 0.22 ? Math.exp(-(t - 0.22) * 5.0) * Math.min(1, (t - 0.22) * 25) : 0;
    const note1 = Math.sin(2 * Math.PI * 523.25 * sec) * env1 * 0.28;
    const note2 = Math.sin(2 * Math.PI * 783.99 * sec) * env2 * 0.28;
    samples[i] = note1 + note2;
  }
  return samples;
}

writeWav('tap.wav', synthSweep(40, 520, 320, 0.22));
writeWav('validMove.wav', synthSweep(90, 440, 660, 0.24));
writeWav('invalidMove.wav', synthSweep(95, 175, 115, 0.26));
writeWav('completion.wav', synthChime());

console.log('Generated 4 original WAV sound effects in assets/audio/');
