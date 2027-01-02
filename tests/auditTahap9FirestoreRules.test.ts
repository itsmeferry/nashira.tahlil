import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Audit tahap 9: firestore.rules gaps. No JDK in this environment, so the
// Firestore emulator cannot run here; these static tests pin the rules
// structure and client<->rules field parity instead. Final proof is Ferry
// deploying to prismatic-quarter-h4cnq and testing from the app
// (docs/FIRESTORE_RULES_DEPLOY.md).

const rules = readFileSync(join(process.cwd(), 'firestore.rules'), 'utf8');
const prayerSvc = readFileSync(
  join(process.cwd(), 'src/services/prayerRoomService.ts'),
  'utf8'
);
const authSvc = readFileSync(
  join(process.cwd(), 'src/services/authService.ts'),
  'utf8'
);

test('tahap9: default-deny and only client-used collections are opened', () => {
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  const matches = [...rules.matchAll(/^ {4}match \/([a-z_]+)\//gm)].map((m) => m[1]);
  assert.deepEqual([...new Set(matches)].sort(), [
    'donation_proofs',
    'prayer_daily_quota',
    'prayer_reports',
    'prayer_requests',
    'supporters',
    'test',
    'usernames',
    'users',
  ]);
  // Every collection the client touches exists in rules, and vice versa.
  const srcDir = join(process.cwd(), 'src');
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]
    );
  const clientCols = new Set<string>();
  for (const f of walk(srcDir).filter((f) => /\.tsx?$/.test(f))) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:doc|collection)\(db, ['`]([a-z_]+)/g)) {
      clientCols.add(m[1]);
    }
  }
  assert.deepEqual([...clientCols].sort(), [...new Set(matches)].sort());
});

test('tahap9: verified badge and @username cannot be spoofed', () => {
  assert.match(rules, /function canClaimVerified\(\)/);
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  // Prayer create + comment create both gate the claim.
  assert.equal(
    [...rules.matchAll(/\(!incoming\(\)\.isVerified \|\| canClaimVerified\(\)\)/g)]
      .length,
    2
  );
  assert.match(rules, /function canUseAuthorUsername\(data\)/);
  assert.match(rules, /canUseAuthorUsername\(incoming\(\)\)/);
  // @itsmefsw reserved on claim, profile field, and postings.
  assert.ok([...rules.matchAll(/itsmefsw/g)].length >= 3);
  assert.match(rules, /data\.username != 'itsmefsw' \|\| isDeveloperAccount\(\)/);
  // Client clamps its claim to the real token state so posts never self-deny.
  assert.equal(
    [...prayerSvc.matchAll(/params\.author\.isVerified && auth\.currentUser\.emailVerified/g)]
      .length,
    2
  );
});

test('tahap9: counters are paired, amens list closed, reports deduped', () => {
  // commentCount only moves with the exact comment doc in the same batch.
  assert.match(rules, /'lastCommentId'/);
  assert.match(
    rules,
    /affectedKeys\(\)\.hasOnly\(\['commentCount', 'lastCommentId', 'updatedAt'\]\)/
  );
  assert.match(prayerSvc, /lastCommentId: commentId/);
  assert.match(prayerSvc, /lastCommentId: params\.commentId/);
  // Amen list enumeration closed; client only gets its own doc.
  assert.match(rules, /match \/amens\/\{userId\} \{[^}]*allow list: if false;/s);
  // One report per user per prayer, prayer must exist.
  assert.match(
    rules,
    /reportId == request\.auth\.uid \+ '_' \+ incoming\(\)\.prayerId/
  );
  assert.match(prayerSvc, /const reportId = `\$\{auth\.currentUser\.uid\}_\$\{params\.prayerId\}`/);
  // Username availability lookup requires sign-in (no public uid index).
  assert.match(rules, /match \/usernames\/\{username\} \{\s*allow get: if isSignedIn\(\)/);
});

test('tahap9: daily quota day is WIB in rules and client alike', () => {
  assert.match(rules, /function currentWibDayKey\(\)/);
  assert.match(rules, /request\.time \+ duration\.value\(7, 'h'\)/);
  assert.doesNotMatch(rules, /currentUtcDayKey/);
  assert.doesNotMatch(prayerSvc, /getUtcDayKey/);
  // Client implements WIB as UTC+7 shift (importing the service pulls
  // import.meta.glob, so pin the implementation text + boundary math here).
  assert.match(prayerSvc, /date\.getTime\(\) \+ 7 \* 60 \* 60 \* 1000/);
  const wibKey = (iso: string) => {
    const w = new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
    return `${w.getUTCFullYear()}${String(w.getUTCMonth() + 1).padStart(2, '0')}${String(w.getUTCDate()).padStart(2, '0')}`;
  };
  // 2026-12-30T17:30Z is already 2026-12-31 00:30 WIB.
  assert.equal(wibKey('2026-12-30T17:30:00Z'), '20261231');
  assert.equal(wibKey('2026-12-30T16:59:00Z'), '20261230');
  // Quota cap 3/day with developer exception stays enforced server-side.
  assert.match(rules, /data\.count <= 3 \|\| isDeveloperAccount\(\)/);
});

test('tahap9: profile allowlist parity client <-> rules <-> blueprint', () => {
  const fields = [
    'ownerId', 'fullName', 'username', 'bio', 'email', 'dateOfBirth',
    'gender', 'phoneCountryCode', 'phone', 'city', 'majelisName', 'role',
    'avatarUrl', 'avatarPresetId', 'avatarFrameId', 'cloudSyncEnabled',
    'createdAt', 'updatedAt',
  ];
  for (const f of fields) {
    assert.ok(rules.includes(`'${f}'`), `rules missing profile field ${f}`);
    assert.ok(authSvc.includes(`${f}:`), `client missing profile field ${f}`);
  }
  const bp = JSON.parse(
    readFileSync(join(process.cwd(), 'firebase-blueprint.json'), 'utf8')
  ) as { entities: Record<string, { properties: Record<string, unknown> }> };
  for (const f of fields) {
    assert.ok(
      f in bp.entities.UserProfile.properties,
      `blueprint missing profile field ${f}`
    );
  }
  assert.ok('lastCommentId' in bp.entities.PrayerRequest.properties);
});

test('tahap9: deploy checklist names the Nashira project, not NawakAi', () => {
  const doc = readFileSync(
    join(process.cwd(), 'docs/FIRESTORE_RULES_DEPLOY.md'),
    'utf8'
  );
  assert.match(doc, /prismatic-quarter-h4cnq/);
  assert.match(doc, /com\.nashira\.fsw/);
  assert.match(doc, /Jangan.*nawakai-app/s);
  assert.match(doc, /currentWibDayKey/);
});
