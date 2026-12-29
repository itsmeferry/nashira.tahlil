import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { SCREEN_REGISTRY } from '../src/design-system/screenRegistry.ts';
import {
  ELEVATION_TOKENS,
  NASHIRA_PALETTES,
  PALETTE_LIST,
  RADIUS_SCALE_PX,
  SPACING_TOKENS_PX,
} from '../src/design-system/tokens.ts';
import {
  OFFICIAL_DESCRIPTION_LONG,
  OFFICIAL_DESCRIPTION_SHORT,
  OFFICIAL_TAGLINE,
  PRIMARY_LANGUAGES,
  REGIONAL_LANGUAGES,
} from '../src/data/languages.ts';

const ROOT = process.cwd();

function relativeLuminance(hex: string): number {
  const parts = hex
    .replace('#', '')
    .match(/.{2}/g)
    ?.map((x) => parseInt(x, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  assert.ok(parts && parts.length === 3, `Invalid hex color: ${hex}`);
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = Math.max(relativeLuminance(hexA), relativeLuminance(hexB));
  const l2 = Math.min(relativeLuminance(hexA), relativeLuminance(hexB));
  return (l1 + 0.05) / (l2 + 0.05);
}

test('All ten Android 17 coordinated palettes are complete and meet WCAG AA contrast', () => {
  assert.equal(PALETTE_LIST.length, 10);
  assert.deepEqual(Object.keys(NASHIRA_PALETTES), [
    'nashira-green',
    'mint-lavender',
    'samudra-blue',
    'lavender-violet',
    'lime-citrus',
    'krem-hangat',
    'terracotta-coral',
    'rose-quartz',
    'slate-monochrome',
    'burgundy',
  ]);

  const requiredColorKeys = [
    'primary',
    'onPrimary',
    'primaryContainer',
    'onPrimaryContainer',
    'secondary',
    'onSecondary',
    'secondaryContainer',
    'onSecondaryContainer',
    'tertiary',
    'background',
    'surface',
    'surfaceContainer',
    'surfaceContainerHigh',
    'onSurface',
    'onSurfaceMuted',
    'outline',
  ] as const;

  for (const palette of PALETTE_LIST) {
    for (const mode of ['light', 'dark'] as const) {
      const scheme = palette[mode];
      for (const key of requiredColorKeys) {
        assert.match(scheme[key], /^#[0-9A-Fa-f]{6}$/, `${palette.id}.${mode}.${key} invalid hex`);
      }

      assert.ok(
        contrastRatio(scheme.onSurface, scheme.surface) >= 4.5,
        `${palette.id}.${mode} onSurface/surface below WCAG AA`
      );
      assert.ok(
        contrastRatio(scheme.onSurfaceMuted, scheme.surface) >= 4.5,
        `${palette.id}.${mode} onSurfaceMuted/surface below WCAG AA`
      );
      assert.ok(
        contrastRatio(scheme.onPrimary, scheme.primary) >= 4.5,
        `${palette.id}.${mode} onPrimary/primary below WCAG AA`
      );
      assert.ok(
        contrastRatio(scheme.onPrimaryContainer, scheme.primaryContainer) >= 4.5,
        `${palette.id}.${mode} onPrimaryContainer/primaryContainer below WCAG AA`
      );
    }
  }

  assert.equal(NASHIRA_PALETTES['krem-hangat'].light.primary, '#7C5B3A');
});

test('CSS tokens, DESIGN_SYSTEM.md, and JSON tokens stay synchronized', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
  const designDoc = fs.readFileSync(path.join(ROOT, 'docs/DESIGN_SYSTEM.md'), 'utf8');

  assert.ok(designDoc.includes('#7C5B3A'), 'DESIGN_SYSTEM.md must document #7C5B3A for Krem Hangat');
  assert.ok(!designDoc.includes('| `krem-hangat` | **Krem Hangat** | `#92704C`'), 'Stale #92704C primary found in DESIGN_SYSTEM.md');

  for (const [key, value] of Object.entries(SPACING_TOKENS_PX)) {
    assert.ok(css.includes(`--nashira-space-${key}: ${value}px`), `Missing CSS spacing var --nashira-space-${key}`);
  }
  for (const [key, value] of Object.entries(RADIUS_SCALE_PX)) {
    assert.ok(css.includes(`--nashira-radius-${key}: ${value}px`), `Missing CSS radius var --nashira-radius-${key}`);
  }
  for (const level of ['level0', 'level1', 'level2', 'level3'] as const) {
    assert.ok(level in ELEVATION_TOKENS.light && level in ELEVATION_TOKENS.dark);
  }
  for (let i = 0; i <= 3; i += 1) {
    assert.ok(css.includes(`--nashira-elevation-${i}:`), `Missing CSS elevation var --nashira-elevation-${i}`);
  }

  for (const palette of PALETTE_LIST) {
    assert.ok(
      css.includes(`[data-palette='${palette.id}']`),
      `tokens.css missing light selector for ${palette.id}`
    );
    assert.ok(
      css.includes(`.dark[data-palette='${palette.id}']`),
      `tokens.css missing dark selector for ${palette.id}`
    );
    assert.ok(
      css.toLowerCase().includes(palette.light.primary.toLowerCase()),
      `tokens.css missing light primary ${palette.light.primary} for ${palette.id}`
    );
    assert.ok(
      css.toLowerCase().includes(palette.dark.primary.toLowerCase()),
      `tokens.css missing dark primary ${palette.dark.primary} for ${palette.id}`
    );
  }
});

test('Screen registry contains all 26 unique screens SCR-001 through SCR-026', () => {
  assert.equal(SCREEN_REGISTRY.length, 26);
  const ids = new Set(SCREEN_REGISTRY.map((s) => s.id));
  assert.equal(ids.size, 26);
  for (let i = 1; i <= 26; i += 1) {
    const expected = `SCR-${String(i).padStart(3, '0')}`;
    assert.ok(ids.has(expected), `Missing screen ${expected}`);
  }
});

test('Official NASHIRA icon package assets exist and are linked in index.html', () => {
  for (const relPath of [
    'public/nashira-icon.png',
    'public/nashira-icon-transparent.png',
    'public/nashira-icon-squircle.png',
    'public/nashira-icon-round.png',
    'public/nashira-icon-square.png',
    'public/nashira-icon-monochrome.png',
    'public/nashira-icon-preview.png',
    'public/icon.svg',
    'docs/android-launcher-pack/README_INTEGRASI.md',
    'docs/android-launcher-pack/res/mipmap-anydpi-v26/ic_launcher.xml',
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, relPath)), `Missing launcher asset ${relPath}`);
  }

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('/pwa-192x192.png'), 'index.html must reference /pwa-192x192.png');
  assert.ok(indexHtml.includes('/nashira-icon-square.png'), 'index.html must reference /nashira-icon-square.png');
});

test('Brand identity copy and 12-language catalog match Owner specification', () => {
  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
  assert.ok(OFFICIAL_DESCRIPTION_LONG.includes('Al-Qur’an'));
  assert.ok(OFFICIAL_DESCRIPTION_SHORT.includes('Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.'));

  assert.deepEqual(
    PRIMARY_LANGUAGES.map((l) => l.code),
    ['ID', 'EN', 'MS']
  );
  assert.deepEqual(
    REGIONAL_LANGUAGES.map((l) => l.code),
    ['JV', 'SU', 'MA', 'MI', 'BJ', 'BA', 'BT', 'SA', 'BU']
  );

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const metadataJson = fs.readFileSync(path.join(ROOT, 'metadata.json'), 'utf8');
  for (const content of [indexHtml, metadataJson]) {
    assert.ok(content.includes('Your Islamic Companion'));
    assert.ok(!content.includes('Membantu Petugas, Memudahkan Ibadah.'));
    assert.ok(!content.includes('Panduan Tahlil Digital'));
  }
});
