'use strict';

const path = require('path');
// Read schema once synchronously before any mock is applied — this is the
// real content we'll feed back to mocked fs.readFile calls for schema reads.
const { readFileSync } = require('fs');
const SCHEMA_SQL = readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');

const db = require('../db');
const fs = require('fs/promises');

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function makeSeedJson(games) {
  return JSON.stringify(games);
}

function makeGame(overrides) {
  return {
    slug: 'test-game',
    title: 'Test Game',
    topic: 'Math',
    description: 'A test game',
    imageUrl: '/images/test.png',
    playExternalUrl: 'https://example.com',
    platforms: ['Desktop'],
    tags: ['algebra'],
    active: true,
    ...overrides,
  };
}

// Sets up fs spies so that:
//   - readFile calls ending in 'schema.sql' return the real schema
//   - subsequent readFile calls return seeds in order from seedQueue
//   - stat calls return incrementing mtimes so each triggers a re-sync
function mockFs(seedQueue) {
  let statCount = 0;
  let seedIndex = 0;

  jest.spyOn(fs, 'stat').mockImplementation(() => {
    statCount += 1;
    return Promise.resolve({ mtimeMs: statCount * 1000 });
  });

  jest.spyOn(fs, 'readFile').mockImplementation((filePath) => {
    if (String(filePath).endsWith('schema.sql')) {
      return Promise.resolve(SCHEMA_SQL);
    }
    const seed = seedQueue[seedIndex] || seedQueue[seedQueue.length - 1];
    seedIndex += 1;
    return Promise.resolve(seed);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// initializeDatabase — uses real fs / real games.json
// ─────────────────────────────────────────────────────────────────────────────

describe('initializeDatabase', () => {
  afterAll(() => db.closeDatabase());

  test('resolves without throwing', async () => {
    await expect(db.initializeDatabase()).resolves.toBeDefined();
  });

  test('is idempotent — calling twice does not throw or duplicate rows', async () => {
    await db.initializeDatabase();
    await db.initializeDatabase(); // same mtime → no re-sync, no error
    const games = await db.getGames();
    // Real games.json currently has 7 entries
    expect(games).toHaveLength(7);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// getGames — with real seed data (5 games: 4 Math, 1 Natural Science)
// ─────────────────────────────────────────────────────────────────────────────

describe('getGames — real seed data', () => {
  beforeAll(() => db.initializeDatabase());
  afterAll(() => db.closeDatabase());

  test('returns all 7 games when called with no filter', async () => {
    const games = await db.getGames();
    expect(games).toHaveLength(7);
  });

  test('returns only Math games for topic filter "Math"', async () => {
    const games = await db.getGames('Math');
    expect(games.length).toBeGreaterThan(0);
    games.forEach((g) => expect(g.topic).toBe('Math'));
  });

  test('returns only Natural Science games for topic filter "Natural Science"', async () => {
    const games = await db.getGames('Natural Science');
    expect(games.length).toBeGreaterThan(0);
    games.forEach((g) => expect(g.topic).toBe('Natural Science'));
  });

  test('topic filter is case-insensitive', async () => {
    const lower = await db.getGames('math');
    const upper = await db.getGames('Math');
    expect(lower.length).toBe(upper.length);
    expect(lower.length).toBeGreaterThan(0);
  });

  test('returns empty array for a topic that does not exist', async () => {
    const games = await db.getGames('doesnotexist');
    expect(games).toEqual([]);
  });

  test('empty string topic returns all games (treated as no filter)', async () => {
    const games = await db.getGames('');
    expect(games).toHaveLength(7);
  });

  test('each record has required fields', async () => {
    const games = await db.getGames();
    games.forEach((g) => {
      expect(g).toHaveProperty('title');
      expect(g).toHaveProperty('slug');
      expect(g).toHaveProperty('topic');
      expect(g).toHaveProperty('playExternalUrl');
      expect(g).toHaveProperty('active');
      expect(g).toHaveProperty('description');
    });
  });

  test('no record has the deprecated genre field', async () => {
    const games = await db.getGames();
    games.forEach((g) => expect(g).not.toHaveProperty('genre'));
  });

  test('tags field is an array on every record', async () => {
    const games = await db.getGames();
    games.forEach((g) => expect(Array.isArray(g.tags)).toBe(true));
  });

  test('platforms field is an array on every record', async () => {
    const games = await db.getGames();
    games.forEach((g) => expect(Array.isArray(g.platforms)).toBe(true));
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// getGames — empty DB (no initializeDatabase called yet)
// ─────────────────────────────────────────────────────────────────────────────

describe('getGames — empty DB', () => {
  // Use mocked fs so the seed is an empty array and initializeDatabase is
  // never called by the test — the DB opens but has no rows.
  beforeAll(() => {
    mockFs([makeSeedJson([])]);
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await db.closeDatabase();
  });

  test('returns empty array when DB has no rows', async () => {
    await db.initializeDatabase(); // schema applied, empty seed
    const games = await db.getGames();
    expect(games).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Seed sync — upsert (mocked fs, mtime trick)
// ─────────────────────────────────────────────────────────────────────────────

describe('seed sync — upsert', () => {
  const seedV1 = makeSeedJson([makeGame({ title: 'Original Title' })]);
  const seedV2 = makeSeedJson([makeGame({ title: 'Updated Title' })]);

  beforeAll(() => {
    mockFs([seedV1, seedV2]);
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await db.closeDatabase();
  });

  test('updates existing record and produces no duplicates on re-sync', async () => {
    await db.initializeDatabase(); // stat=1000, seeds V1
    const after = await db.getGames(); // stat=2000 → re-syncs with V2
    expect(after).toHaveLength(1);
    expect(after[0].title).toBe('Updated Title');
    expect(after[0].slug).toBe('test-game');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Seed sync — removal (mocked fs, mtime trick)
// ─────────────────────────────────────────────────────────────────────────────

describe('seed sync — removal', () => {
  const seedTwo = makeSeedJson([
    makeGame({ slug: 'game-a', title: 'Game A' }),
    makeGame({ slug: 'game-b', title: 'Game B' }),
  ]);
  const seedOne = makeSeedJson([
    makeGame({ slug: 'game-a', title: 'Game A' }),
  ]);

  beforeAll(() => {
    mockFs([seedTwo, seedOne]);
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await db.closeDatabase();
  });

  test('removes record absent from seed after re-sync', async () => {
    await db.initializeDatabase(); // stat=1000, seeds 2 games
    const after = await db.getGames(); // stat=2000 → re-syncs with 1-game seed
    const slugs = after.map((g) => g.slug);
    expect(after).toHaveLength(1);
    expect(slugs).toContain('game-a');
    expect(slugs).not.toContain('game-b');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Schema field expectations
// ─────────────────────────────────────────────────────────────────────────────

describe('schema field expectations — mocked seed with all fields', () => {
  const fullGame = makeGame({
    slug: 'full-game',
    title: 'Full Game',
    topic: 'Math',
    tags: ['tag1', 'tag2'],
    platforms: ['Desktop', 'Mobile'],
    active: true,
  });

  beforeAll(() => {
    mockFs([makeSeedJson([fullGame])]);
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await db.closeDatabase();
  });

  test('topic field is present and genre field is absent', async () => {
    await db.initializeDatabase();
    const games = await db.getGames();
    expect(games[0]).toHaveProperty('topic', 'Math');
    expect(games[0]).not.toHaveProperty('genre');
  });

  test('tags is a parsed array, not a raw JSON string', async () => {
    await db.initializeDatabase();
    const games = await db.getGames();
    expect(Array.isArray(games[0].tags)).toBe(true);
    expect(games[0].tags).toEqual(['tag1', 'tag2']);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// getGame — single game lookup by slug
// ─────────────────────────────────────────────────────────────────────────────

describe('getGame — real seed data', () => {
  beforeAll(() => db.initializeDatabase());
  afterAll(() => db.closeDatabase());

  test('returns an object for a known slug', async () => {
    const game = await db.getGame('ecosystem-simulation');
    expect(game).not.toBeNull();
    expect(typeof game).toBe('object');
  });

  test('returned object has the correct slug', async () => {
    const game = await db.getGame('ecosystem-simulation');
    expect(game.slug).toBe('ecosystem-simulation');
  });

  test('returned object includes detailedGameInfo as a string', async () => {
    const game = await db.getGame('ecosystem-simulation');
    expect(game).toHaveProperty('detailedGameInfo');
    expect(typeof game.detailedGameInfo).toBe('string');
  });

  test('returned object has all core fields', async () => {
    const game = await db.getGame('ecosystem-simulation');
    expect(game).toHaveProperty('title');
    expect(game).toHaveProperty('slug');
    expect(game).toHaveProperty('topic');
    expect(game).toHaveProperty('description');
    expect(game).toHaveProperty('imageUrl');
    expect(game).toHaveProperty('playExternalUrl');
    expect(game).toHaveProperty('active');
  });

  test('does not expose raw SQLite column names', async () => {
    const game = await db.getGame('ecosystem-simulation');
    expect(game).not.toHaveProperty('image_url');
    expect(game).not.toHaveProperty('play_external_url');
    expect(game).not.toHaveProperty('detailed_game_info');
  });

  test('returns null for an unknown slug', async () => {
    const game = await db.getGame('does-not-exist');
    expect(game).toBeNull();
  });

  test('getGames does not include detailedGameInfo', async () => {
    const games = await db.getGames();
    games.forEach((g) => expect(g).not.toHaveProperty('detailedGameInfo'));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// closeDatabase
// ─────────────────────────────────────────────────────────────────────────────

describe('closeDatabase', () => {
  test('resolves safely when no database is open', async () => {
    // Previous afterAll calls have already closed any open DB
    await expect(db.closeDatabase()).resolves.toBeUndefined();
  });

  test('can open, close, then open again cleanly', async () => {
    mockFs([makeSeedJson([makeGame()])]);
    await db.initializeDatabase();
    await db.closeDatabase();
    jest.restoreAllMocks();

    // Re-open with real fs — reads real games.json
    await db.initializeDatabase();
    const games = await db.getGames();
    expect(games.length).toBeGreaterThan(0);
    await db.closeDatabase();
  });
});
