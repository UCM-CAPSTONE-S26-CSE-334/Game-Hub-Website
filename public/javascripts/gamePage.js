(function () {
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function platformIcon(platform) {
    return platform === 'Mobile' ? '📱' : '💻';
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

    // Render detailed info. Content before the first ## goes into the existing detail-section.
    // Each ##Title marker creates a new section block identical in structure to detail-section.
    var detailSection = document.getElementById('detail-section');
    var detailEl = document.getElementById('detail-content');
    var raw = (game.detailedGameInfo || '').trim();
    var blocks = raw.split('\n\n').map(function (p) { return p.trim(); }).filter(Boolean);

    if (blocks.length > 0) {
      var sections = [];
      var current = { title: null, paragraphs: [] };
      blocks.forEach(function (block) {
        if (block.indexOf('##') === 0) {
          sections.push(current);
          current = { title: block.slice(2).trim(), paragraphs: [] };
        } else {
          current.paragraphs.push(block);
        }
      });
      sections.push(current);

      // First section (no ## title) fills the existing detail-content card.
      var first = sections.shift();
      detailEl.innerHTML = first.paragraphs.map(function (p) {
        return '<p>' + escapeHtml(p) + '</p>';
      }).join('');
      detailSection.style.display = '';

      // Each remaining section gets its own block inserted in order after detail-section.
      var insertAfter = detailSection;
      sections.forEach(function (sec) {
        if (!sec.title && sec.paragraphs.length === 0) return;
        var wrap = document.createElement('div');
        wrap.className = 'detail-section';
        wrap.style.display = '';
        var heading = document.createElement('h2');
        heading.className = 'section-title';
        heading.textContent = sec.title || '';
        var card = document.createElement('div');
        card.className = 'detail-content';
        card.innerHTML = sec.paragraphs.map(function (p) {
          return '<p>' + escapeHtml(p) + '</p>';
        }).join('');
        wrap.appendChild(heading);
        wrap.appendChild(card);
        insertAfter.parentNode.insertBefore(wrap, insertAfter.nextSibling);
        insertAfter = wrap;
      });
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
