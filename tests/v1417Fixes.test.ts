import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');

test('v1.4.17 Item 1: Tentang NASHIRA menampilkan OFFICIAL_DESCRIPTION_SHORT', () => {
  const lainnya = read('src/features/settings/LainnyaView.tsx');
  assert.ok(!lainnya.includes('{OFFICIAL_DESCRIPTION_LONG}'));
  assert.ok(lainnya.includes('{OFFICIAL_DESCRIPTION_SHORT}'));
});

test('v1.4.17 Item 2: Tombol Hentikan Adzan memakai drawable pill kontras tinggi terang/gelap', () => {
  const py = read('scripts/prepare-android.py');
  assert.ok(py.includes('name="nashira_notif_stop_btn_bg">#0F6B4F</color>'));
  assert.ok(py.includes('name="nashira_notif_stop_btn_bg">#1E6F52</color>'));
  assert.ok(py.includes('"nashira_notif_stop_btn_bg.xml"'));
  assert.ok(py.includes('android:state_pressed="true"'));
  assert.ok(py.includes('android:background="@drawable/nashira_notif_stop_btn_bg"'));
  assert.ok(py.includes('android:backgroundTint="@null"'));
  assert.ok(py.includes('android:textColor="#FFFFFF"'));
  assert.ok(py.includes('android:elevation="0dp"'));
  assert.ok(py.includes('android:stateListAnimator="@null"'));
});

test('v1.4.17 Item 3: Saluran Kontak memakai ikon resmi WhatsApp/GitHub, tanpa nomor WA di subtitle, ExternalLink seragam', () => {
  const sub = read('src/features/settings/ProfileSubViews.tsx');
  assert.ok(!sub.includes('DEVELOPER_WHATSAPP_DISPLAY'));
  assert.ok(!sub.includes('+62 815-8663-2947'));
  assert.ok(sub.includes("background: '#25D366'"));
  assert.ok(sub.includes('M12.04 2C6.58 2 2.13 6.45'));
  assert.ok(sub.includes('M12 2C6.477 2 2 6.484'));
  const contactSection = sub.slice(sub.indexOf('t.profile.contactChannels'), sub.indexOf('t.profile.quickTroubleshooting'));
  const externalChevronCount = (contactSection.match(/<ExternalLink className="nashira-profile-chevron" \/>/g) || []).length;
  assert.equal(externalChevronCount, 3);
  assert.ok(!contactSection.includes('<ChevronRight'));
});

test('v1.4.17 Items 4 & 5: Modal QRIS & E-wallet via portal z-[120] fokus tengah + blur + tanpa nomor HP + ikon brand resmi', () => {
  const sub = read('src/features/settings/ProfileSubViews.tsx');
  assert.ok(sub.includes('createPortal('));
  assert.ok(sub.includes('z-[120] flex items-center justify-center p-4'));
  assert.ok(sub.includes("backdropFilter: 'blur(14px)'"));
  assert.ok(sub.includes("WebkitBackdropFilter: 'blur(14px)'"));
  assert.ok(sub.includes("document.body.style.overflow = 'hidden'"));
  assert.ok(sub.includes('nashira-no-scrollbar nashira-modal-pop'));
  assert.ok(sub.includes('max-w-[260px] mx-auto'));
  assert.ok(sub.includes('Ketuk untuk salin nomor'));
  assert.ok(!sub.includes('aria-label={`${wallet} ${t.profile.supportCopyNumber} ${DEVELOPER_WHATSAPP_LOCAL}`}'));
  for (const hex of ['#EE4D2D', '#118EEA', '#00AED6', '#4C3494']) {
    assert.ok(sub.includes(hex), `Missing e-wallet brand color ${hex}`);
  }
  assert.ok(sub.includes('Nomor ${walletName} berhasil disalin'));
});

test('v1.4.17 Item 6: Global CSS helpers .nashira-no-scrollbar, .nashira-touch, dan .nashira-modal-pop', () => {
  const css = read('src/index.css');
  assert.ok(css.includes('.nashira-no-scrollbar'));
  assert.ok(css.includes('.nashira-touch'));
  assert.ok(css.includes('touch-action: manipulation;'));
  assert.ok(css.includes('@keyframes nashiraModalPop'));
  assert.ok(css.includes('.nashira-modal-pop'));
});
