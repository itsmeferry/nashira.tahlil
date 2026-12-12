import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  NASHIRA_APP_ID,
  NASHIRA_VERSION,
  OFFICER_ROLE_METADATA,
  type BackupArchive,
  type ContentCategory,
  type ContentRecord,
} from '../shared/domain/models.ts';
import {
  PREVIEW_ACTIVITY_HISTORY,
  PREVIEW_OFFICERS,
  PREVIEW_SCHEDULES,
} from '../src/data/previewMockData.ts';
import { PREVIEW_READING_CONTENT } from '../src/data/readingContent.ts';

const ROOT = process.cwd();

function readJson<T = unknown>(relPath: string): T {
  const fullPath = path.join(ROOT, relPath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

test('JSON Schemas are valid JSON and declare expected required fields', () => {
  const contentSchema = readJson<{
    required: string[];
    properties: Record<string, unknown>;
  }>('shared/schemas/content.schema.json');
  assert.ok(contentSchema.required.includes('id'));
  assert.ok(contentSchema.required.includes('validation'));
  assert.ok(contentSchema.required.includes('contentVersion'));

  const domainSchema = readJson<{
    required: string[];
    $defs: Record<string, unknown>;
  }>('shared/schemas/domain.schema.json');
  for (const field of [
    'schemaVersion',
    'appId',
    'exportedAt',
    'onboardingCompleted',
    'officers',
    'schedules',
    'rotationQueues',
    'activityHistory',
    'lastReadingPosition',
    'readingProgress',
    'bookmarks',
    'preferences',
  ]) {
    assert.ok(
      domainSchema.required.includes(field),
      `domain.schema.json missing required field: ${field}`
    );
  }
  assert.ok(domainSchema.$defs.scheduleAssignments);
  assert.ok(domainSchema.$defs.categoryProgress);
});

test('Content templates satisfy content.schema.json and religious safety rules', () => {
  const contentSchema = readJson<{
    required: string[];
    properties: {
      category: { enum: string[] };
      status: { enum: string[] };
    };
  }>('shared/schemas/content.schema.json');

  const categories: ContentCategory[] = ['mc', 'yasin', 'tahlil', 'doa'];
  for (const cat of categories) {
    const records = readJson<ContentRecord[]>(`content/${cat}/template.json`);
    assert.equal(records.length, 1, `Expected 1 template record for ${cat}`);
    const rec = records[0];

    for (const key of contentSchema.required) {
      assert.ok(key in rec, `${cat} template missing required key ${key}`);
    }

    assert.equal(rec.category, cat);
    assert.equal(rec.status, 'draft');
    assert.equal(rec.arabic, null, `${cat} template must keep arabic null`);
    assert.equal(rec.latin, null, `${cat} template must keep latin null`);
    assert.equal(rec.translation, null, `${cat} template must keep translation null`);
    assert.equal(rec.validation.sequence, 'pending');
    assert.equal(rec.validation.reviewer, null);
    assert.equal(rec.contentVersion, 1);
  }
});

test('Populated reading datasets contain complete MC (10), Surah Yasin (83), Tahlil (12), and Doa (7) texts without placeholders', () => {
  assert.equal(PREVIEW_READING_CONTENT.mc.length, 10);
  assert.equal(PREVIEW_READING_CONTENT.yasin.length, 83);
  assert.equal(PREVIEW_READING_CONTENT.tahlil.length, 12);
  assert.equal(PREVIEW_READING_CONTENT.doa.length, 7);

  for (const cat of ['mc', 'yasin', 'tahlil', 'doa'] as const) {
    PREVIEW_READING_CONTENT[cat].forEach((rec, idx) => {
      assert.equal(rec.sequence, idx + 1, `${rec.id} sequence must be sequential`);
      assert.equal(rec.status, 'review_required', `${rec.id} should be ready for final owner sign-off`);
      assert.ok(rec.source.name, `${rec.id} missing source attribution`);
      assert.ok(rec.latin && rec.latin.trim().length > 0, `${rec.id} missing Latin text`);
      assert.ok(!rec.latin.includes('[Mock'), `${rec.id} contains stale mock tag`);
      assert.ok(!rec.latin.includes('[Slot Struktur'), `${rec.id} contains stale slot placeholder`);
      assert.ok(!(rec.translation ?? '').includes('[Mock'), `${rec.id} translation contains stale mock tag`);

      if (cat !== 'mc') {
        assert.ok(rec.arabic && rec.arabic.trim().length > 0, `${rec.id} missing Arabic text`);
        assert.ok(rec.translation && rec.translation.trim().length > 0, `${rec.id} missing Indonesian translation`);
      }
    });
  }

  // Verify Tahlil repeat counts for key dzikir stages
  const tahlilMap = new Map(PREVIEW_READING_CONTENT.tahlil.map((item) => [item.id, item]));
  assert.equal(tahlilMap.get('tahlil_005')?.repeatCount, 3);
  assert.equal(tahlilMap.get('tahlil_007')?.repeatCount, 33);
  assert.equal(tahlilMap.get('tahlil_009')?.repeatCount, 3);
  assert.equal(tahlilMap.get('tahlil_010')?.repeatCount, 33);

  // Verify MC stage 3 keeps helpful deceased name placeholder
  assert.ok(PREVIEW_READING_CONTENT.mc[2].latin?.includes('[Nama Almarhum/Almarhumah]'));

  assert.ok(PREVIEW_OFFICERS.length >= 4);
  assert.ok(PREVIEW_SCHEDULES.length >= 1);
  assert.ok(PREVIEW_ACTIVITY_HISTORY.length >= 1);
});

test('Domain model contract covers all four official officer roles and BackupArchive fields', () => {
  assert.equal(NASHIRA_APP_ID, 'id.nashira.tahlil.fsw');
  assert.equal(NASHIRA_VERSION, '0.1.10-alpha');

  const roleKeys = Object.keys(OFFICER_ROLE_METADATA);
  assert.deepEqual(roleKeys, ['mc', 'yasin', 'tahlil', 'doa']);

  const domainSchema = readJson<{ required: string[] }>('shared/schemas/domain.schema.json');
  const sampleArchive: BackupArchive = {
    schemaVersion: 1,
    appId: NASHIRA_APP_ID,
    exportedAt: '2026-12-01T19:30:00.000Z',
    onboardingCompleted: true,
    officers: [
      {
        id: 'off_001',
        displayName: 'Bapak Ahmad',
        eligibleRoles: ['mc'],
        isActive: true,
        createdAt: '2026-12-01T19:00:00.000Z',
      },
    ],
    schedules: [
      {
        id: 'sch_001',
        title: 'Tahlil Rutin',
        dateISO: '2026-12-05',
        timeLocal: '19:30',
        location: 'RT 17',
        notes: '',
        status: 'scheduled',
        assignments: {
          mc: {
            officerId: 'off_001',
            officerNameSnapshot: 'Bapak Ahmad',
            mode: 'auto',
            overrideReason: null,
          },
          yasin: null,
          tahlil: null,
          doa: null,
        },
      },
    ],
    rotationQueues: {
      mc: { role: 'mc', orderedOfficerIds: ['off_001'], nextIndex: 0 },
      yasin: { role: 'yasin', orderedOfficerIds: [], nextIndex: 0 },
      tahlil: { role: 'tahlil', orderedOfficerIds: [], nextIndex: 0 },
      doa: { role: 'doa', orderedOfficerIds: [], nextIndex: 0 },
    },
    activityHistory: [
      {
        id: 'hist_001',
        scheduleId: 'sch_000',
        title: 'Tahlil Rutin',
        dateISO: '2026-11-14',
        timeLocal: '19:30',
        location: 'RT 17',
        status: 'completed',
        completedAt: '2026-11-14T21:00:00.000Z',
        actualRunNotes: 'Terlaksana lancar',
        assignmentsSnapshot: {
          mc: {
            officerId: 'off_001',
            officerNameSnapshot: 'Bapak Ahmad',
            mode: 'manual',
            overrideReason: null,
          },
          yasin: null,
          tahlil: null,
          doa: null,
        },
      },
    ],
    lastReadingPosition: {
      category: 'yasin',
      contentId: 'yasin_001',
      sequence: 1,
      updatedAt: '2026-12-01T19:30:00.000Z',
    },
    readingProgress: {
      mc: { completedCount: 0, totalCount: 10, lastContentId: null, updatedAt: null },
      yasin: { completedCount: 1, totalCount: 83, lastContentId: 'yasin_001', updatedAt: '2026-12-01T19:30:00.000Z' },
      tahlil: { completedCount: 0, totalCount: 12, lastContentId: null, updatedAt: null },
      doa: { completedCount: 0, totalCount: 7, lastContentId: null, updatedAt: null },
    },
    bookmarks: [],
    preferences: {
      palette: 'nashira-green',
      themeMode: 'system',
      dynamicColor: false,
      reading: {
        showArabic: true,
        showLatin: true,
        showTranslation: true,
        arabicScale: 1,
        latinScale: 1,
        translationScale: 1,
      },
    },
  };

  for (const key of domainSchema.required) {
    assert.ok(key in sampleArchive, `BackupArchive missing schema key ${key}`);
  }
});
