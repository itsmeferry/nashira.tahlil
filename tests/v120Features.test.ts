import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import {
  BIO_MAX_LENGTH,
  ISLAMIC_BIO_PRESETS,
  MAJELIS_ROLE_OPTIONS,
  PHONE_COUNTRY_CODES,
  SANTRI_AVATAR_PRESETS,
  formatNationalPhoneInput,
  normalizeMajelisRole,
  resolveEffectiveAvatarSrc,
  splitStoredPhone,
} from '../src/components/profile';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.10');

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.10');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.10');
  assert.equal(versionJson.versionCode, 104105);
  assert.equal(versionJson.tagName, 'v1.4.10');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.10/nashira-v1.4.10.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.10'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.10/i.test(readme));
  assert.ok(readme.includes('Profil'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
});

test('v1.2.0 offline Santri & Santriwati avatar pack & manifest are complete', () => {
  const manifestRaw = readText('public/assets/avatars/manifest.json');
  const manifest = JSON.parse(manifestRaw) as {
    count: number;
    avatars: Array<{ id: string; category: string; files: { webp_256: string } }>;
  };

  assert.equal(manifest.count, 6);
  assert.equal(manifest.avatars.length, 6);
  assert.equal(SANTRI_AVATAR_PRESETS.length, 6);

  const expectedIds = [
    'santri-peci-hitam',
    'santri-kacamata',
    'ustadz-sorban',
    'santriwati-zamrud',
    'santriwati-krem',
    'santriwati-navy',
  ];

  for (const id of expectedIds) {
    const filePath = path.join(process.cwd(), 'public/assets/avatars/webp_256', `${id}.webp`);
    assert.ok(fs.existsSync(filePath), `Missing avatar asset: ${filePath}`);
    const preset = SANTRI_AVATAR_PRESETS.find((p) => p.id === id);
    assert.ok(preset, `Missing preset metadata for ${id}`);
    assert.equal(preset.src, `/assets/avatars/webp_256/${id}.webp`);
    const entry = manifest.avatars.find((a) => a.id === id);
    assert.ok(entry, `Missing manifest entry for ${id}`);
    assert.equal(entry.category, preset.category);
  }
});

test('v1.2.0 bio presets, phone formatter, country codes, avatar resolver & role mapping', () => {
  assert.ok(ISLAMIC_BIO_PRESETS.length >= 10);
  for (const bio of ISLAMIC_BIO_PRESETS) {
    assert.ok(bio.length > 10 && bio.length <= BIO_MAX_LENGTH);
  }

  assert.deepEqual(
    PHONE_COUNTRY_CODES.map((c) => c.code),
    ['+62', '+60', '+65', '+673', '+966', '+81', '+44', '+1']
  );

  assert.equal(formatNationalPhoneInput('081586632947'), '815-8663-2947');
  assert.equal(formatNationalPhoneInput('00812345678'), '812-3456-78');
  assert.equal(formatNationalPhoneInput(''), '');

  assert.deepEqual(splitStoredPhone('+62 815-8663-2947'), {
    countryCode: '+62',
    nationalFormatted: '815-8663-2947',
  });
  assert.deepEqual(splitStoredPhone('+966 512345678'), {
    countryCode: '+966',
    nationalFormatted: '512-3456-78',
  });
  assert.deepEqual(splitStoredPhone('081234567890', '+60'), {
    countryCode: '+60',
    nationalFormatted: '812-3456-7890',
  });

  // Initials override Google photoURL
  assert.equal(
    resolveEffectiveAvatarSrc({ avatarPresetId: 'initials', avatarUrl: '' }, 'https://example.com/g.png'),
    undefined
  );
  // Preset resolves to offline webp
  assert.equal(
    resolveEffectiveAvatarSrc({ avatarPresetId: 'santri-peci-hitam' }, 'https://example.com/g.png'),
    '/assets/avatars/webp_256/santri-peci-hitam.webp'
  );
  // Custom uploaded photo resolves directly
  assert.equal(
    resolveEffectiveAvatarSrc({ avatarPresetId: 'custom', avatarUrl: 'data:image/png;base64,abc' }),
    'data:image/png;base64,abc'
  );
  // Fallback to Google photoURL when unset
  assert.equal(resolveEffectiveAvatarSrc({}, 'https://example.com/g.png'), 'https://example.com/g.png');

  assert.deepEqual([...MAJELIS_ROLE_OPTIONS], [
    'Jamaah',
    'Santri',
    'Pengurus Majelis',
    'Imam Tahlil',
  ]);
  assert.equal(normalizeMajelisRole('Pengurus / Admin'), 'Pengurus Majelis');
  assert.equal(normalizeMajelisRole('Imam / Qari'), 'Imam Tahlil');
  assert.equal(normalizeMajelisRole('Pembawa Acara'), 'Jamaah');
  assert.equal(normalizeMajelisRole('Santri'), 'Santri');
});

test('v1.2.0 ManageProfileView follows centered hero, 3-tab segmented pill, locked fields & single bottom save button', () => {
  const src = readText('src/features/settings/ManageProfileView.tsx');

  // Centered hero card without duplicate buttons or frame name badge text
  assert.ok(src.includes('data-profile-hero-card="true"'));
  assert.ok(src.includes('variant="solid"'));
  assert.ok(src.includes('data-profile-hero-bio="true"'));
  assert.ok(src.includes('data-profile-hero-location="true"'));
  assert.ok(src.includes('<DynamicProfileHeroBackdrop frameId={selectedFrameId} />'));
  assert.equal(src.includes('brand-pattern'), false);
  assert.equal(src.includes('Pilih Bingkai'), false);
  assert.equal(src.includes('Trash2'), false);

  // 3-tab segmented pill navigation
  assert.ok(src.includes('data-profile-tabs="true"'));
  assert.ok(src.includes("label: 'Avatar Santri'"));
  assert.ok(src.includes("label: 'Bingkai'"));
  assert.ok(src.includes("label: 'Identitas'"));

  // Category filter pills + Offline-Ready badge
  assert.ok(src.includes('data-avatar-filter='));
  assert.ok(src.includes('Inisial Nama'));
  assert.ok(src.includes('Foto Sendiri'));
  assert.ok(src.includes('Offline-Ready'));

  // Identity tab locked badges, bio shuffler & phone formatter
  assert.ok(src.includes('data-username-locked="true"'));
  assert.ok(src.includes('Terkunci'));
  assert.ok(src.includes('data-email-locked="true"'));
  assert.ok(src.includes('Terhubung · Google'));
  assert.ok(src.includes('data-city-locked="true"'));
  assert.ok(src.includes('Otomatis · GPS'));
  assert.ok(src.includes('Acak Bio Islami'));
  assert.ok(src.includes('<SlidingSegmentedPill<GenderOption>'));
  assert.ok(src.includes('formatNationalPhoneInput'));

  // Single bottom save button with dirty state text
  assert.ok(src.includes('data-profile-save-btn="true"'));
  assert.ok(src.includes("'Simpan Perubahan Profil'"));
  assert.ok(src.includes("'Simpan Profil'"));

  // ProfileSubViews delegates MyProfileSubView cleanly
  const subViews = readText('src/features/settings/ProfileSubViews.tsx');
  assert.ok(subViews.includes("export { ManageProfileView as MyProfileSubView } from './ManageProfileView';"));
});
