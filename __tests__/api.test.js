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

  test('body is an array', async () => {
    const res = await request(app).get('/api/games');
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('returns all 5 seeded games', async () => {
    const res = await request(app).get('/api/games');
    expect(res.body).toHaveLength(5);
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

  test('topic field is present on every item', async () => {
    const res = await request(app).get('/api/games');
    res.body.forEach((game) => {
      expect(game).toHaveProperty('topic');
      expect(typeof game.topic).toBe('string');
    });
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

  test('returns 1 Natural Science game from seed data', async () => {
    const res = await request(app).get('/api/games?topic=Natural+Science');
    expect(res.body).toHaveLength(1);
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

  test('does not return a 500', async () => {
    const res = await request(app).get('/api/games?topic=');
    expect(res.status).not.toBe(500);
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
});
