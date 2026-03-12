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

module.exports = router;
