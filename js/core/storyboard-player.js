window.Arago = window.Arago || {};

window.Arago.StoryboardPlayer = {
  _timers: {},

  /**
   * Monte un lecteur visuel SVG 100 % autonome (sans vidéo .mp4 ni YouTube)
   * avec deux modes : Vue Planche SVG complète ET Mode Diaporama pas-à-pas.
   */
  mount: function (containerId, modulePath, sbData) {
    var root = document.getElementById(containerId);
    if (!root || !sbData) return;

    // Nettoyer un éventuel timer précédent
    if (this._timers[containerId]) {
      clearInterval(this._timers[containerId]);
      delete this._timers[containerId];
    }

    var frames = sbData.frames || [];
    var svgUrl = modulePath + sbData.svg;
    var state = { mode: "board", index: 0, playing: false };
    var self = this;

    function stopAuto() {
      if (self._timers[containerId]) {
        clearInterval(self._timers[containerId]);
        delete self._timers[containerId];
      }
      state.playing = false;
    }

    function render() {
      var isBoard = state.mode === "board";
      var cur = frames[state.index] || {};

      var bodyHtml = "";
      if (isBoard) {
        bodyHtml =
          '<div class="sb-svg-board">' +
            '<img src="' + svgUrl + '" alt="' + (sbData.titre || "Séquencier SVG").replace(/"/g, "&quot;") + '">' +
          '</div>';
      } else {
        var dots = frames.map(function (f, i) {
          return '<button type="button" class="sb-dot-btn' + (i === state.index ? ' active' : '') + '" data-sb-dot="' + i + '">'
            + '<strong>' + (i + 1) + '. ' + f.time + '</strong><br>' + f.tag + '</button>';
        }).join("");

        bodyHtml =
          '<div class="sb-slide-stage">' +
            '<div class="sb-slide-head">' +
              '<span class="sb-slide-tag">' + (cur.tag || ("Scène " + (state.index + 1))) + '</span>' +
              '<span class="sb-slide-time">⏱ ' + (cur.time || "") + ' &nbsp;·&nbsp; Vignette ' + (state.index + 1) + ' / ' + frames.length + '</span>' +
            '</div>' +
            '<div class="sb-slide-title">' + (cur.titre || "") + '</div>' +
            '<div class="sb-slide-detail">' + (cur.detail || "") + '</div>' +
            '<div class="sb-slide-regle">▶ Point clé : ' + (cur.regle || "") + '</div>' +
            '<div class="sb-dots">' + dots + '</div>' +
          '</div>';
      }

      root.innerHTML =
        '<div class="sb-player">' +
          '<div class="sb-toolbar">' +
            '<div class="sb-mode-btns">' +
              '<button type="button" class="cam-btn' + (isBoard ? ' active' : '') + '" data-sb-mode="board">🖼 Planche complète (SVG)</button>' +
              '<button type="button" class="cam-btn' + (!isBoard ? ' active' : '') + '" data-sb-mode="slide">🎞 Lecture pas-à-pas (' + frames.length + ' temps)</button>' +
            '</div>' +
            '<div class="sb-nav-btns">' +
              (!isBoard
                ? '<button type="button" class="nav-btn" data-sb-act="prev">◀ Préc.</button>' +
                  '<button type="button" class="nav-btn nav-btn-primary" data-sb-act="play">' + (state.playing ? '⏸ Pause' : '▶ Lecture auto') + '</button>' +
                  '<button type="button" class="nav-btn" data-sb-act="next">Suiv. ▶</button>'
                : '<a class="nav-btn" href="' + svgUrl + '" target="_blank" rel="noopener">🔍 Agrandir le SVG</a>') +
            '</div>' +
          '</div>' +
          bodyHtml +
        '</div>';

      root.querySelectorAll("[data-sb-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          stopAuto();
          state.mode = btn.getAttribute("data-sb-mode");
          render();
        });
      });

      root.querySelectorAll("[data-sb-dot]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          stopAuto();
          state.index = Number(btn.getAttribute("data-sb-dot"));
          render();
        });
      });

      var prevBtn = root.querySelector('[data-sb-act="prev"]');
      var nextBtn = root.querySelector('[data-sb-act="next"]');
      var playBtn = root.querySelector('[data-sb-act="play"]');

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          stopAuto();
          state.index = (state.index - 1 + frames.length) % frames.length;
          render();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          stopAuto();
          state.index = (state.index + 1) % frames.length;
          render();
        });
      }
      if (playBtn) {
        playBtn.addEventListener("click", function () {
          if (state.playing) {
            stopAuto();
            render();
          } else {
            state.playing = true;
            render();
            self._timers[containerId] = setInterval(function () {
              if (!document.getElementById(containerId)) {
                stopAuto();
                return;
              }
              state.index = (state.index + 1) % frames.length;
              render();
            }, 3800);
          }
        });
      }
    }

    render();
  }
};
