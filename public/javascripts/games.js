(function () {
  function normalize(value) {
    return (value || '').toLowerCase().trim();
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function imageClassFor(url) {
    if (url.indexOf('ecosystem') >= 0) return 'ecosystem-image';
    if (url.indexOf('chart') >= 0) return 'growth-function-image';
    if (url.indexOf('slope') >= 0) return 'slope-image';
    return '';
  }

  function platformIcon(platform) {
    return platform === 'Mobile' ? '📱' : '💻';
  }

  function gameCard(game) {
    var platformHtml = (game.platforms || []).map(function (platform) {
      var safePlatform = escapeHtml(platform);
      return '<div class="platform-icon" data-label="' + safePlatform + '"><span>' + platformIcon(platform) + '</span></div>';
    }).join('');

    var safeTitle = escapeHtml(game.title || 'Untitled Game');
    var safeTopic = escapeHtml(game.topic || 'General');
    var safeDescription = escapeHtml(game.description || '');
    var safeImage = escapeHtml(game.imageUrl || '');
    var safeImageClass = imageClassFor(game.imageUrl || '');
    var safeUrl = escapeHtml(game.playExternalUrl || '');
    var safeSlug = escapeHtml(game.slug || '');

    return '<div class="game-card" data-title="' + safeTitle + '" data-slug="' + safeSlug + '">'
      + '<div class="game-image"><img src="' + safeImage + '" alt="' + safeTitle + '" class="' + safeImageClass + '"></div>'
      + '<div class="game-info">'
      + '<div class="game-title">' + safeTitle + '</div>'
      + '<div class="game-topic">' + safeTopic + '</div>'
      + '<p class="game-description">' + safeDescription + '</p>'
      + '<button class="play-btn" data-url="' + safeUrl + '">Play Now</button>'
      + '<div class="game-platforms">' + platformHtml + '</div>'
      + '</div>'
      + '</div>';
  }

  function addPlayHandlers(root) {
    var cards = root.querySelectorAll('.game-card');
    cards.forEach(function (card) {
      card.addEventListener('click', function () {
        var slug = card.getAttribute('data-slug');
        if (slug) {
          window.location.href = '/gamePage?slug=' + encodeURIComponent(slug);
        }
      });
    });
  }

  function attachCardSearch(input, button, targets, sourceSelector) {
    if (!input || !button) return;

    function applySearch() {
      var query = normalize(input.value);
      targets.forEach(function (target) {
        var source = target.querySelectorAll(sourceSelector);
        source.forEach(function (item) {
          var title = normalize(item.getAttribute('data-title'));
          item.style.display = query === '' || title.indexOf(query) >= 0 ? '' : 'none';
        });
      });
    }

    input.addEventListener('input', applySearch);
    button.addEventListener('click', applySearch);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        applySearch();
      }
    });
  }

  function renderIndexPage(games) {
    var root = document.getElementById('featured-games');
    if (!root) return;

    root.innerHTML = games.filter(function (game) {
      return game.active;
    }).map(gameCard).join('');

    addPlayHandlers(root);

    var input = document.querySelector('header .search-bar input');
    var button = document.querySelector('header .search-bar button');
    attachCardSearch(input, button, [root], '.game-card');
  }

  function renderTopicsPage(games) {
    var root = document.getElementById('topics-root');
    if (!root) return;

    var byTopic = {};
    games.filter(function (game) {
      return game.active;
    }).forEach(function (game) {
      var key = game.topic || 'General';
      if (!byTopic[key]) byTopic[key] = [];
      byTopic[key].push(game);
    });

    var topicHtml = Object.keys(byTopic).map(function (topic) {
      var cards = byTopic[topic].map(gameCard).join('');
      return '<section class="topic-section" data-topic="' + topic + '">'
        + '<h2 class="section-title">' + topic + '</h2>'
        + '<div class="games-grid">' + cards + '</div>'
        + '</section>';
    }).join('');

    root.innerHTML = topicHtml;
    addPlayHandlers(root);

    var input = document.querySelector('header .search-bar input');
    var button = document.querySelector('header .search-bar button');
    if (input && button) {
      var sections = Array.prototype.slice.call(root.querySelectorAll('.topic-section'));
      function applyTopicSearch() {
        var query = normalize(input.value);
        sections.forEach(function (section) {
          var topic = normalize(section.getAttribute('data-topic'));
          var isMatch = query === '' || topic.indexOf(query) >= 0;
          section.style.display = isMatch ? '' : 'none';
        });
      }

      input.addEventListener('input', applyTopicSearch);
      button.addEventListener('click', applyTopicSearch);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyTopicSearch();
        }
      });
    }
  }

  function init() {
    fetch('/api/games')
      .then(function (response) {
        if (!response.ok) throw new Error('Failed to load games');
        return response.json();
      })
      .then(function (games) {
        renderIndexPage(games);
        renderTopicsPage(games);
      })
      .catch(function (err) {
        console.error(err);
      });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
