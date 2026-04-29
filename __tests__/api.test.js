'use strict';

const request = require('supertest');
const app = require('../app');
const db = require('../db');

// app.js calls db.initializeDatabase() at import time — the :memory: DB is
// seeded from the real data/games.json (5 games: 4 Math, 1 Natural Science).

afterAll(() => db.closeDatabase());

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/games — happy path
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/games — happy path', () => {
  test('returns HTTP 200', async () => {
    const res = await request(app).get('/api/games');
    expect(res.status).toBe(200);
  });

  test('Content-Type is application/json', async () => {
    const res = await request(app).get('/api/games');
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  test('returns all 7 seeded games', async () => {
    const res = await request(app).get('/api/games');
    expect(res.body).toHaveLength(7);
  });

  test('each item has title, topic, and playExternalUrl fields', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => {
      expect(game).toHaveProperty('title');
      expect(game).toHaveProperty('topic');
      expect(game).toHaveProperty('playExternalUrl');
    });
  });

  test('no item has the deprecated genre field', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => expect(game).not.toHaveProperty('genre'));
  });

  test('tags field is an array on every item', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => expect(Array.isArray(game.tags)).toBe(true));
  });

  test('platforms field is an array on every item', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => expect(Array.isArray(game.platforms)).toBe(true));
  });

  test('active field is a boolean on every item', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => expect(typeof game.active).toBe('boolean'));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/games?topic=Math — topic filter
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/games?topic=Math', () => {
  test('returns HTTP 200', async () => {
    const res = await request(app).get('/api/games?topic=Math');
    expect(res.status).toBe(200);
  });

  test('every item in response has topic "Math"', async () => {
    const res = await request(app).get('/api/games?topic=Math');
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach((game) => expect(game.topic).toBe('Math'));
  });

  test('does not return Natural Science items', async () => {
    const res = await request(app).get('/api/games?topic=Math');
    res.body.forEach((game) => expect(game.topic).not.toBe('Natural Science'));
  });

  test('returns 4 Math games from seed data', async () => {
    const res = await request(app).get('/api/games?topic=Math');
    expect(res.body).toHaveLength(4);
  });
});

describe('GET /api/games?topic=Natural+Science', () => {
  test('returns HTTP 200', async () => {
    const res = await request(app).get('/api/games?topic=Natural+Science');
    expect(res.status).toBe(200);
  });

  test('every item has topic "Natural Science"', async () => {
    const res = await request(app).get('/api/games?topic=Natural+Science');
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach((game) => expect(game.topic).toBe('Natural Science'));
  });

  test('returns 2 Natural Science games from seed data', async () => {
    const res = await request(app).get('/api/games?topic=Natural+Science');
    expect(res.body).toHaveLength(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/games?topic=doesnotexist — no match
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/games?topic=doesnotexist — no match', () => {
  test('returns HTTP 200 (no-match is not an error)', async () => {
    const res = await request(app).get('/api/games?topic=doesnotexist');
    expect(res.status).toBe(200);
  });

  test('body is an empty array', async () => {
    const res = await request(app).get('/api/games?topic=doesnotexist');
    expect(res.body).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/games?topic= — empty string param
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/games?topic= — empty string param', () => {
  test('returns HTTP 200', async () => {
    const res = await request(app).get('/api/games?topic=');
    expect(res.status).toBe(200);
  });

  test('body is an array (not an error object)', async () => {
    const res = await request(app).get('/api/games?topic=');
    expect(Array.isArray(res.body)).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SQL injection safety
// ─────────────────────────────────────────────────────────────────────────────

describe('SQL injection safety', () => {
  test("injection in topic param returns 200 or 400, never 500", async () => {
    const res = await request(app).get(
      "/api/games?topic='; DROP TABLE games; --"
    );
    expect(res.status).not.toBe(500);
    expect([200, 400]).toContain(res.status);
  });

  test('games table is intact and queryable after injection attempt', async () => {
    await request(app).get("/api/games?topic='; DROP TABLE games; --");
    const res = await request(app).get('/api/games');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('whitespace-only topic does not crash', async () => {
    const res = await request(app).get('/api/games?topic=%20%20');
    expect(res.status).not.toBe(500);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Response shape integrity
// ─────────────────────────────────────────────────────────────────────────────

describe('Response shape integrity', () => {
  test('response does not contain raw SQLite column names (image_url, play_external_url)', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => {
      expect(game).not.toHaveProperty('image_url');
      expect(game).not.toHaveProperty('play_external_url');
    });
  });

  test('response uses camelCase field names', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => {
      expect(game).toHaveProperty('imageUrl');
      expect(game).toHaveProperty('playExternalUrl');
    });
  });

  test('/api/games does not include detailedGameInfo on any item', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => expect(game).not.toHaveProperty('detailedGameInfo'));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/game/:gameSlug — happy path
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/game/:gameSlug — happy path', () => {
  const SLUG = 'ecosystem-simulation';

  test('returns HTTP 200 for a known slug', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.status).toBe(200);
  });

  test('Content-Type is application/json', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  test('returns a single object, not an array', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.body).toBeInstanceOf(Object);
    expect(Array.isArray(res.body)).toBe(false);
  });

  test('returned game has the expected slug', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.body.slug).toBe(SLUG);
  });

  test('returned game includes detailedGameInfo as a string', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.body).toHaveProperty('detailedGameInfo');
    expect(typeof res.body.detailedGameInfo).toBe('string');
  });

  test('returned game has all core fields', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    const game = res.body;
    expect(game).toHaveProperty('title');
    expect(game).toHaveProperty('slug');
    expect(game).toHaveProperty('topic');
    expect(game).toHaveProperty('description');
    expect(game).toHaveProperty('imageUrl');
    expect(game).toHaveProperty('playExternalUrl');
    expect(game).toHaveProperty('active');
  });

  test('platforms and tags are arrays', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(Array.isArray(res.body.platforms)).toBe(true);
    expect(Array.isArray(res.body.tags)).toBe(true);
  });

  test('does not expose raw SQLite column names', async () => {
    const res = await request(app).get(`/api/game/${SLUG}`);
    expect(res.body).not.toHaveProperty('image_url');
    expect(res.body).not.toHaveProperty('play_external_url');
    expect(res.body).not.toHaveProperty('detailed_game_info');
  });

  test('works for every seeded slug', async () => {
    const slugs = [
      'ecosystem-simulation',
      'growth-function-fight-club',
      'slope-car-game',
      'calculus-combine-game',
      'line-game',
      'terminal-velocity',
      'agrovoltaic-simulator',
    ];
    for (const slug of slugs) {
      const res = await request(app).get(`/api/game/${slug}`);
      expect(res.status).toBe(200);
      expect(res.body.slug).toBe(slug);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/game/:gameSlug — not found
// ─────────────────────────────────────────────────────────────────────────────

describe('GET /api/game/:gameSlug — not found', () => {
  test('returns HTTP 404 for an unknown slug', async () => {
    const res = await request(app).get('/api/game/does-not-exist');
    expect(res.status).toBe(404);
  });

  test('404 response body has an error field', async () => {
    const res = await request(app).get('/api/game/does-not-exist');
    expect(res.body).toHaveProperty('error');
  });

  test('404 response Content-Type is application/json', async () => {
    const res = await request(app).get('/api/game/does-not-exist');
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
