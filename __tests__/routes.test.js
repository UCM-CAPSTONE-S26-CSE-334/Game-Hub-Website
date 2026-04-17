'use strict';

const request = require('supertest');
const app = require('../app');
const db = require('../db');

afterAll(() => db.closeDatabase());

// ─────────────────────────────────────────────────────────────────────────────
// Core page routes — status codes
// ─────────────────────────────────────────────────────────────────────────────

describe('Page routes — HTTP 200', () => {
  test('GET / returns 200', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });

  test('GET /topics returns 200', async () => {
    const res = await request(app).get('/topics');
    expect(res.status).toBe(200);
  });

  test('GET /about returns 200', async () => {
    const res = await request(app).get('/about');
    expect(res.status).toBe(200);
  });

  test('GET /contact returns 200', async () => {
    const res = await request(app).get('/contact');
    expect(res.status).toBe(200);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Core page routes — Content-Type
// ─────────────────────────────────────────────────────────────────────────────

describe('Page routes — Content-Type is text/html', () => {
  test('GET / serves text/html', async () => {
    const res = await request(app).get('/');
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });

  test('GET /topics serves text/html', async () => {
    const res = await request(app).get('/topics');
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });

  test('GET /about serves text/html', async () => {
    const res = await request(app).get('/about');
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });

  test('GET /contact serves text/html', async () => {
    const res = await request(app).get('/contact');
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Page routes — response body sanity
// ─────────────────────────────────────────────────────────────────────────────

describe('Page routes — body sanity', () => {
  test('GET / body is not empty', async () => {
    const res = await request(app).get('/');
    expect(res.text.length).toBeGreaterThan(0);
  });

  test('GET /topics body is not empty', async () => {
    const res = await request(app).get('/topics');
    expect(res.text.length).toBeGreaterThan(0);
  });

  test('GET /about body is not empty', async () => {
    const res = await request(app).get('/about');
    expect(res.text.length).toBeGreaterThan(0);
  });

  test('GET /contact body is not empty', async () => {
    const res = await request(app).get('/contact');
    expect(res.text.length).toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Unknown routes — 404 handling
// ─────────────────────────────────────────────────────────────────────────────

describe('Unknown routes — 404', () => {
  test('GET /doesnotexist returns 404', async () => {
    const res = await request(app).get('/doesnotexist');
    expect(res.status).toBe(404);
  });

  test('GET /notapage returns 404', async () => {
    const res = await request(app).get('/notapage');
    expect(res.status).toBe(404);
  });

  test('GET /api/doesnotexist returns 404', async () => {
    const res = await request(app).get('/api/doesnotexist');
    expect(res.status).toBe(404);
  });

  test('unknown routes do not return 200', async () => {
    const res = await request(app).get('/totally-made-up-route');
    expect(res.status).not.toBe(200);
  });

  test('unknown routes do not crash the server (not 500)', async () => {
    const res = await request(app).get('/doesnotexist');
    expect(res.status).not.toBe(500);
  });
});
