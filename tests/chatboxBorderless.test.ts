import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const css = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
const prayerRoom = fs.readFileSync(
  path.join(ROOT, 'src/features/community/PrayerRoomView.tsx'),
  'utf8'
);
const shalawat = fs.readFileSync(
  path.join(ROOT, 'src/features/reading/ShalawatView.tsx'),
  'utf8'
);

test('chatbox borderless: pill tanpa border, fokus latar terang + bayangan lembut', () => {
  const pill = css.match(/\.nashira-chatbox-pill \{([^}]*)\}/)?.[1] ?? '';
  assert.match(pill, /border: none/);
  assert.match(pill, /border-radius: 999px/);
  const focus = css.match(/\.nashira-chatbox-pill:focus-within,[^{]*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(focus, /background-color: rgb\(calc\(var\(--nashira-primary-container-r\)/);
  assert.match(focus, /box-shadow: var\(--good-shadow-md\), 0 0 0 4px rgba\(var\(--nashira-primary-r\)/);
  assert.doesNotMatch(focus, /outline|border/);
});

test('chatbox borderless: input transparan tanpa border/outline/shadow saat fokus', () => {
  const input =
    css.match(/\.nashira-chatbox-input,\s*\.nashira-chatbox-input:focus,\s*\.nashira-chatbox-input:focus-visible \{([^}]*)\}/)?.[1] ??
    '';
  assert.match(input, /background-color: transparent/);
  assert.match(input, /border: none/);
  assert.match(input, /outline: none/);
  assert.match(input, /box-shadow: none/);
});

test('chatbox borderless: input teks mandiri fokus glow mengikuti radius, bukan outline siku', () => {
  assert.match(css, /textarea,\s*select\s*\):focus-visible \{\s*outline: none;\s*box-shadow: 0 0 0 4px rgba\(var\(--nashira-primary-r\)/);
  // Kontrol non-teks tidak ikut: range transparan, checkbox, file, dsb.
  for (const type of ['checkbox', 'radio', 'range', 'file', 'color', 'hidden']) {
    assert.ok(css.includes(`:not([type='${type}'])`), `pengecualian ${type} harus ada`);
  }
  // Tombol/tautan tetap punya indikator keyboard.
  assert.match(css, /:where\(a, button, input, select, textarea, \[tabindex\]\):focus-visible \{\s*outline: 2px solid var\(--nashira-primary\)/);
});

test('chatbox borderless: Balasan & Doa dan pencarian Shalawat memakai kelas bersama', () => {
  assert.match(prayerRoom, /data-comment-chatbox="true"\s*\n\s*className="nashira-chatbox-pill /);
  assert.match(prayerRoom, /className="nashira-chatbox-input flex-1 min-w-0/);
  assert.doesNotMatch(prayerRoom, /focus-within:ring-2/);
  assert.match(shalawat, /className="nashira-borderless-field rounded-2xl/);
  assert.match(shalawat, /className="nashira-chatbox-input w-full text-sm"/);
});

test('chatbox borderless: tanpa color-mix (WebView lama)', () => {
  const block = css.slice(css.indexOf('Borderless chatbox'));
  assert.doesNotMatch(block, /color-mix\(/);
});
