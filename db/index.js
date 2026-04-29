var fs = require('fs/promises');
var path = require('path');
var sqlite3 = require('sqlite3').verbose();

var dbFilePath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'games.sqlite');
var schemaPath = path.join(__dirname, 'schema.sql');
var seedPath = path.join(__dirname, '..', 'data', 'games.json');

var dbInstance = null;
var lastSeedMtimeMs = null;
var seedSyncInFlight = null;

// Open (or reuse) the singleton SQLite connection used by the app.
function openDatabase() {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise(function (resolve, reject) {
    var db = new sqlite3.Database(dbFilePath, function (err) {
      if (err) {
        reject(err);
        return;
      }

      dbInstance = db;
      resolve(dbInstance);
    });
  });
}

// Promise wrappers for sqlite3 callback APIs.
function run(db, sql, params) {
  return new Promise(function (resolve, reject) {
    db.run(sql, params || [], function (err) {
      if (err) {
        reject(err);
        return;
      }

      resolve({
        lastID: this.lastID,
        changes: this.changes
      });
    });
  });
}

function get(db, sql, params) {
  return new Promise(function (resolve, reject) {
    db.get(sql, params || [], function (err, row) {
      if (err) {
        reject(err);
        return;
      }

      resolve(row);
    });
  });
}

function all(db, sql, params) {
  return new Promise(function (resolve, reject) {
    db.all(sql, params || [], function (err, rows) {
      if (err) {
        reject(err);
        return;
      }

      resolve(rows);
    });
  });
}

function exec(db, sql) {
  return new Promise(function (resolve, reject) {
    db.exec(sql, function (err) {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });
}

// Parse JSON-array-like values safely; fallback to [] if invalid.
function safeJsonArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return [];
  }

  try {
    var parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Normalize a seed row so both legacy and new keys can be consumed.
function normalizeSeedGame(game) {
  return {
    title: game.title || 'Untitled Game',
    slug: game.slug || '',
    topic: game.topic || game.genre || 'General',
    description: game.description || '',
    imageUrl: game.imageUrl || '',
    playExternalUrl: game.playExternalUrl || '',
    platforms: safeJsonArray(game.platforms),
    tags: safeJsonArray(game.tags),
    active: game.active ? 1 : 0,
    detailedGameInfo: game.detailedGameInfo || ''
  };
}

// Map raw DB row shape to the list API response (no detailedGameInfo).
function mapGameRow(row) {
  return {
    title: row.title,
    slug: row.slug,
    topic: row.topic,
    description: row.description,
    imageUrl: row.image_url,
    playExternalUrl: row.play_external_url,
    platforms: safeJsonArray(row.platforms),
    tags: safeJsonArray(row.tags),
    active: !!row.active
  };
}

// Map raw DB row shape including detailedGameInfo for the single-game endpoint.
function mapGameRowFull(row) {
  return {
    ...mapGameRow(row),
    detailedGameInfo: row.detailed_game_info || ''
  };
}

// Upsert all games from games.json and remove rows no longer present in seed.
async function syncGamesFromSeed(db) {
  var raw = await fs.readFile(seedPath, 'utf8');
  var parsed = JSON.parse(raw);
  var seedGames = Array.isArray(parsed) ? parsed : [];
  var seedSlugs = [];

  await exec(db, 'BEGIN TRANSACTION');

  try {
    for (var i = 0; i < seedGames.length; i += 1) {
      var game = normalizeSeedGame(seedGames[i]);

      if (!game.slug) {
        continue;
      }

      seedSlugs.push(game.slug);

      await run(
        db,
        'INSERT INTO games (title, slug, topic, description, image_url, play_external_url, platforms, tags, active, detailed_game_info) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET title = excluded.title, topic = excluded.topic, description = excluded.description, image_url = excluded.image_url, play_external_url = excluded.play_external_url, platforms = excluded.platforms, tags = excluded.tags, active = excluded.active, detailed_game_info = excluded.detailed_game_info',
        [
          game.title,
          game.slug,
          game.topic,
          game.description,
          game.imageUrl,
          game.playExternalUrl,
          JSON.stringify(game.platforms),
          JSON.stringify(game.tags),
          game.active,
          game.detailedGameInfo
        ]
      );
    }

    if (seedSlugs.length === 0) {
      await run(db, 'DELETE FROM games');
    } else {
      var placeholders = seedSlugs.map(function () { return '?'; }).join(', ');
      await run(db, 'DELETE FROM games WHERE slug NOT IN (' + placeholders + ')', seedSlugs);
    }

    await exec(db, 'COMMIT');
  } catch (err) {
    await exec(db, 'ROLLBACK');
    throw err;
  }
}

// Sync JSON -> SQLite only when games.json has changed on disk.
async function syncGamesFromSeedIfChanged(db) {
  var stats = await fs.stat(seedPath);
  var currentMtimeMs = stats.mtimeMs;

  if (lastSeedMtimeMs !== null && currentMtimeMs === lastSeedMtimeMs) {
    return;
  }

  if (seedSyncInFlight) {
    await seedSyncInFlight;
    return;
  }

  seedSyncInFlight = (async function () {
    await syncGamesFromSeed(db);
    lastSeedMtimeMs = currentMtimeMs;
  })();

  try {
    await seedSyncInFlight;
  } finally {
    seedSyncInFlight = null;
  }
}

async function initializeDatabase() {
  var db = await openDatabase();
  var schemaSql = await fs.readFile(schemaPath, 'utf8');
  await exec(db, schemaSql);
  // Migration: add column to existing DB if it was created before this field existed.
  try {
    await run(db, "ALTER TABLE games ADD COLUMN detailed_game_info TEXT NOT NULL DEFAULT ''");
  } catch (e) {
    // Column already exists — safe to ignore.
  }
  await syncGamesFromSeedIfChanged(db);
  return db;
}

async function getGames(topicFilter) {
  var db = await openDatabase();
  await syncGamesFromSeedIfChanged(db);

  var rows;
  if (!topicFilter) {
    rows = await all(
      db,
      'SELECT title, slug, topic, description, image_url, play_external_url, platforms, tags, active, detailed_game_info FROM games ORDER BY title ASC'
    );
  } else {
    rows = await all(
      db,
      'SELECT title, slug, topic, description, image_url, play_external_url, platforms, tags, active, detailed_game_info FROM games WHERE LOWER(topic) = LOWER(?) ORDER BY title ASC',
      [topicFilter]
    );
  }

  return rows.map(mapGameRow);
}

async function getGame(slug) {
  var db = await openDatabase();
  await syncGamesFromSeedIfChanged(db);

  var row = await get(
    db,
    'SELECT title, slug, topic, description, image_url, play_external_url, platforms, tags, active, detailed_game_info FROM games WHERE slug = ?',
    [slug]
  );

  return row ? mapGameRowFull(row) : null;
}

async function closeDatabase() {
  if (!dbInstance) return;
  await new Promise(function (resolve, reject) {
    dbInstance.close(function (err) { if (err) reject(err); else resolve(); });
  });
  dbInstance = null;
  lastSeedMtimeMs = null;
}

module.exports = {
  initializeDatabase: initializeDatabase,
  getGames: getGames,
  getGame: getGame,
  closeDatabase: closeDatabase,
  paths: {
    dbFilePath: dbFilePath,
    seedPath: seedPath,
    schemaPath: schemaPath
  }
};
