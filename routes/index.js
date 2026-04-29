var express = require('express');
var path = require('path');
var db = require('../db');

var router = express.Router();

var pagesDir = path.join(__dirname, '..', 'public', 'pages');

router.get('/', function(req, res) {
  res.sendFile(path.join(pagesDir, 'index.html'));
});

router.get('/topics', function(req, res) {
  res.sendFile(path.join(pagesDir, 'topics.html'));
});

router.get('/about', function(req, res) {
  res.sendFile(path.join(pagesDir, 'about.html'));
});

router.get('/gamePage', function(req, res) {
  res.sendFile(path.join(pagesDir, 'gamePage.html'));
});

router.get('/contact', function(req, res) {
  res.sendFile(path.join(pagesDir, 'contact.html'));
});

router.get('/api/games', async function(req, res, next) {
  try {
    var topic = (req.query.topic || '').toString().trim();
    var games = await db.getGames(topic);
    res.json(games);
  } catch (err) {
    next(err);
  }
});

router.get('/api/game/:gameSlug', async function(req, res, next) {
  try {
    var game = await db.getGame(req.params.gameSlug);
    if (!game) {
      return res.status(404).json({ error: 'Game not found.' });
    }
    res.json(game);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
