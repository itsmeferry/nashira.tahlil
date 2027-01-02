import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const toast = fs.readFileSync(path.join(ROOT, 'src/components/GlobalToast.tsx'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'src/styles/profile-settings.css'), 'utf8');

test('toast global: kartu di atas navigasi bawah, bukan oval pill', () => {
  assert.match(toast, /left-4 right-4/);
  assert.match(toast, /max-w-\[430px\]/);
  assert.match(toast, /calc\(86px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(toast, /calc\(18px \+ env\(safe-area-inset-bottom\)\)/);
  assert.doesNotMatch(toast, /min\(78vw, 240px\)/);
  assert.doesNotMatch(toast, /-translate-x-1\/2/);
  assert.match(css, /\.nashira-global-toast \{[^}]*border-radius: 20px;/s);
  assert.doesNotMatch(css, /\.nashira-global-toast \{[^}]*border-radius: 999px;/s);
});

test('toast global: ikon Lucide di badge resmi, judul dan subjudul terpisah', () => {
  assert.match(toast, /nashira-icon-badge/);
  assert.match(toast, /h-\[18px\] w-\[18px\]/);
  assert.match(toast, /text-\[14px\] font-bold/);
  assert.match(toast, /text-\[12px\] leading-relaxed/);
  assert.match(toast, /var\(--nashira-surface\)/);
  assert.match(toast, /var\(--nashira-text-muted\)/);
  for (const icon of ['AlertCircle', 'Bell', 'CheckCircle2', 'Heart', 'WifiOff', 'X']) {
    assert.match(toast, new RegExp(icon));
  }
});

test('toast global: bisa ditutup, hilang sendiri, aksi tetap jalan', () => {
  assert.match(toast, /data-toast-close-btn="true"/);
  assert.match(toast, /data-toast-action-btn="true"/);
  assert.match(toast, /setTimeout/);
  assert.match(toast, /title\?: string/);
  assert.match(toast, /subtitle\?: string/);
});
