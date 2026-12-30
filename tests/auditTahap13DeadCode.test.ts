import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('audit tahap 13: file mati terhapus dan tidak dirujuk src', () => {
  const dead = [
    'src/components/AccountSyncCard.tsx',
    'src/components/NashiraShell.tsx',
    'src/components/QariAudioBar.tsx',
    'src/design-system/componentInventory.ts',
    'src/services/hapticService.ts',
  ];
  for (const rel of dead) assert.equal(fs.existsSync(path.join(root, rel)), false, rel);
  const app = read('src/App.tsx');
  for (const name of ['AccountSyncCard', 'NashiraShell', 'QariAudioBar', 'componentInventory', 'hapticService']) {
    assert.equal(app.includes(name), false, name);
  }
});

test('audit tahap 13: dependency tak terpakai tidak kembali', () => {
  const pkg = JSON.parse(read('package.json'));
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const dep of ['@google/genai', 'dotenv', 'express', 'motion', 'autoprefixer', 'esbuild', '@types/express']) {
    assert.equal(dep in all, false, dep);
  }
});
