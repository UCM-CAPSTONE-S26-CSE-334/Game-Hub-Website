(function () {
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function platformIcon(platform) {
    return platform === 'Mobile' ? 'M' : 'D';
  }

  function showError() {
    document.getElementById('error-state').style.display = '';
  }

  function renderGame(game) {
    document.title = game.title + ' - STEM Game Hub';

    document.getElementById('game-title').textContent = game.title;
    document.getElementById('game-topic').textContent = game.topic;
    document.getElementById('game-description').textContent = game.description;

    var img = document.getElementById('game-image');
    img.src = game.imageUrl;
    img.alt = game.title;

    var playBtn = document.getElementById('play-btn');
    if (game.playExternalUrl) {
      playBtn.href = game.playExternalUrl;
    } else {
      playBtn.style.display = 'none';
    }

    var platformsEl = document.getElementById('game-platforms');
    (game.platforms || []).forEach(function (platform) {
      var badge = document.createElement('div');
      badge.className = 'platform-icon';
      badge.setAttribute('data-label', platform);
      badge.innerHTML = '<span>' + escapeHtml(platformIcon(platform)) + '</span>';
      platformsEl.appendChild(badge);
    });

    // Render detailed info — split on \n\n so multi-paragraph content works automatically.
    var detailEl = document.getElementById('detail-content');
    var raw = (game.detailedGameInfo || '').trim();
    var paragraphs = raw.split('\n\n').map(function (p) { return p.trim(); }).filter(Boolean);
    if (paragraphs.length > 0) {
      detailEl.innerHTML = paragraphs.map(function (p) {
        return '<p>' + escapeHtml(p) + '</p>';
      }).join('');
      document.getElementById('detail-section').style.display = '';
    }

    document.getElementById('game-hero').style.display = '';
    document.getElementById('feedback-section').style.display = '';
  }

  var slug = new URLSearchParams(window.location.search).get('slug');

  if (!slug) {
    showError();
    return;
  }

  fetch('/api/game/' + encodeURIComponent(slug))
    .then(function (res) {
      if (!res.ok) throw new Error('not found');
      return res.json();
    })
    .then(renderGame)
    .catch(function (err) {
      console.error('gamePage fetch error:', err);
      showError();
    });
})();
