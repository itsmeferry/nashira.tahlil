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

test('dukung nashira: ikon Lucide resmi dan SVG brand resmi WhatsApp/GitHub', () => {
  for (const icon of ['Award', 'Heart', 'Moon', 'Mail', 'MessageCircle']) {
    assert.match(profileSubViews, new RegExp(`<${icon} className="w-\\[18px\\] h-\\[18px\\]" />`));
  }
  assert.doesNotMatch(profileSubViews, /#25D366/);
  assert.match(profileSubViews, /M17\.472 14\.382c-\.297-\.149-1\.758-\.867-2\.03-\.967/);
  assert.match(profileSubViews, /M12 2C6\.477 2 2 6\.484/);
  assert.match(profileSubViews, /<ExternalLink className="nashira-profile-chevron" \/>/);
  assert.doesNotMatch(profileSubViews, /Sparkles/);
});

test('dukung nashira: gratis langsung, tidak pura-pura otomatis', () => {
  assert.doesNotMatch(profileSubViews, /midtrans|xendit|snap\.pay/i);
  assert.match(i18n, /tanpa potongan perantara/);
});

test('dukung nashira: i18n ID dan EN lengkap', () => {
  assert.match(i18n, /supportNashira: 'Dukung Nashira'/);
  assert.match(i18n, /supportNashira: 'Support Nashira'/);
  assert.match(i18n, /supportFreeFeaturesSubtitle: 'Donatur atau bukan, ibadah tidak dikunci'/);
});

test('dukung nashira: QRIS gratis sheet QR saja, e-wallet salin nomor, manual jujur', () => {
  assert.match(profileSubViews, /setDonationSheet\('qris'\)/);
  assert.match(profileSubViews, /setDonationSheet\('ewallet'\)/);
  assert.match(profileSubViews, /\/assets\/qris-nashira\.svg/);
  assert.match(profileSubViews, /supportSaveQr/);
  assert.match(profileSubViews, /supportShareQr/);
  assert.match(profileSubViews, /supportConfirmWhatsapp/);
  for (const wallet of ['ShopeePay', 'DANA', 'GoPay', 'OVO']) {
    assert.match(profileSubViews, new RegExp(wallet));
  }
  assert.match(profileSubViews, /navigator\.clipboard\.writeText\(DEVELOPER_WHATSAPP_LOCAL\)/);
  assert.match(profileSubViews, /supportNumberCopied/);
  assert.match(i18n, /langsung aktif sementara/);
  assert.match(i18n, /activates provisionally right away/);
  const qrSvg = fs.readFileSync(path.join(ROOT, 'public/assets/qris-nashira.svg'), 'utf8');
  assert.match(qrSvg, /<svg/);
  assert.doesNotMatch(qrSvg, /itsmefsw|NMID|podcast/i);
  assert.doesNotMatch(profileSubViews, /supportPaymentInactive/);
});

test('dukung nashira: unggah bukti badge sementara otomatis, panel pengembang, rules aman', () => {
  const service = fs.readFileSync(path.join(ROOT, 'src/services/donationSupportService.ts'), 'utf8');
  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  const manageProfile = fs.readFileSync(
    path.join(ROOT, 'src/features/settings/ManageProfileView.tsx'),
    'utf8'
  );
  const prayerRoom = fs.readFileSync(
    path.join(ROOT, 'src/features/community/PrayerRoomView.tsx'),
    'utf8'
  );
  assert.match(profileSubViews, /compressProofImage/);
  assert.match(profileSubViews, /submitDonationProof/);
  assert.match(profileSubViews, /supportAnonymous/);
  assert.match(profileSubViews, /supportThanksList/);
  assert.match(profileSubViews, /supportDeveloperPanel/);
  assert.match(profileSubViews, /handleReviewProof\(proof, 'verified'\)/);
  assert.match(profileSubViews, /handleReviewProof\(proof, 'revoked'\)/);
  assert.match(service, /status: 'provisional'/);
  assert.match(service, /Hamba Allah/);
  assert.match(service, /isDeveloperSupportAccount/);
  assert.match(manageProfile, /data-supporter-badge/);
  assert.match(prayerRoom, /data-supporter-badge/);
  // Rules: bukti privat owner/developer, klaim provisional wajib bukti,
  // verified/cabut hanya developer, tidak ada pelonggaran default-deny.
  assert.match(rules, /match \/donation_proofs\/\{proofId\}/);
  assert.match(rules, /allow list: if isDeveloperAccount\(\);/);
  assert.match(rules, /hasProvisionalProofAfter/);
  assert.match(rules, /incoming\(\)\.status == 'provisional'/);
  assert.match(rules, /match \/supporters\/\{userId\}/);
  assert.match(rules, /allow read, write: if false;/);
  assert.doesNotMatch(rules, /allow (read|write|create|update|delete): if true/);
});
