var express = require('express');
var fs = require('fs/promises');
var path = require('path');

var router = express.Router();

var pagesDir = path.join(__dirname, '..', 'public', 'pages');
var gamesFile = path.join(__dirname, '..', 'data', 'games.json');

async function loadGames() {
  var raw = await fs.readFile(gamesFile, 'utf8');
  return JSON.parse(raw);
}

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
    var games = await loadGames();
    var genre = (req.query.genre || '').toString().trim().toLowerCase();

    if (!genre) {
      res.json(games);
      return;
    }

    var filtered = games.filter(function(game) {
      return game.genre && game.genre.toLowerCase() === genre;
    });
    res.json(filtered);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
