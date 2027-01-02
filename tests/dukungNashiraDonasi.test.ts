import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const profileSubViews = fs.readFileSync(
  path.join(ROOT, 'src/features/settings/ProfileSubViews.tsx'),
  'utf8'
);
const i18n = fs.readFileSync(path.join(ROOT, 'src/data/i18n.ts'), 'utf8');

test('dukung nashira: section donasi di atas Saluran Kontak, pola resmi', () => {
  const supportIdx = profileSubViews.indexOf('{t.profile.supportNashira}');
  const contactIdx = profileSubViews.indexOf('{t.profile.contactChannels}');
  assert.ok(supportIdx > -1 && contactIdx > supportIdx);
  assert.match(profileSubViews, /nashira-section-label">\{t\.profile\.supportBenefits\}/);
  assert.match(profileSubViews, /DONATION_NOMINALS = \['Rp10rb', 'Rp25rb', 'Rp50rb'\]/);
  assert.match(profileSubViews, /supportCustomNominal/);
  assert.match(profileSubViews, /supportOnce/);
  assert.match(profileSubViews, /supportMonthly/);
  assert.match(profileSubViews, /supportViaQris/);
  assert.match(profileSubViews, /supportViaEwallet/);
  assert.match(profileSubViews, /supportPaymentNote/);
});

test('dukung nashira: ikon Lucide resmi, ikon lama tidak berubah', () => {
  for (const icon of ['Award', 'Heart', 'Moon', 'Mail', 'MessageCircle', 'ExternalLink']) {
    assert.match(profileSubViews, new RegExp(`<${icon} className="w-\\[18px\\] h-\\[18px\\]" />`));
  }
  assert.doesNotMatch(profileSubViews, /Sparkles/);
});

test('dukung nashira: pembayaran belum aktif jujur, tidak pura-pura berhasil', () => {
  assert.match(profileSubViews, /handleDonationClick/);
  assert.match(profileSubViews, /supportPaymentInactive/);
  assert.match(i18n, /Pembayaran donasi belum aktif\. Hubungi pengembang/);
  assert.doesNotMatch(profileSubViews, /midtrans|xendit|snap\.pay|payment.*success/i);
});

test('dukung nashira: i18n ID dan EN lengkap', () => {
  assert.match(i18n, /supportNashira: 'Dukung Nashira'/);
  assert.match(i18n, /supportNashira: 'Support Nashira'/);
  assert.match(i18n, /supportFreeFeaturesSubtitle: 'Donatur atau bukan, ibadah tidak dikunci'/);
});
