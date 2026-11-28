window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepObservation = {
  render: function (ctx) {
    var data = ctx.runner.guide.observation;
    var draft = ctx.runner.moduleState.brouillons.observation || {};

    var videoBlock = data.storyboard
      ? '<div id="obs-storyboard-root"></div>'
      : '';

    var fieldsHTML = data.champsDesac.map(function (f) {
      var val = (draft[f.id] || "").replace(/</g, "&lt;");
      if (f.type === "textarea") {
        return '<div class="field-group" style="grid-column:1/-1;"><label>' + f.label + '</label><textarea id="obs_' + f.id + '" rows="3" placeholder="' + f.placeholder + '">' + val + '</textarea></div>';
      }
      return '<div class="field-group"><label>' + f.label + '</label><input type="text" id="obs_' + f.id + '" value="' + val.replace(/"/g, "&quot;") + '" placeholder="' + f.placeholder + '"></div>';
    }).join("");

    var triHTML = data.triFaits.map(function (item, idx) {
      var chosen = (draft.tri && draft.tri[idx]) || "";
      return (
        '<div class="tri-row" data-tri="' + idx + '">' +
          '<div class="tri-quote">« ' + item.enonce + ' »</div>' +
          '<div class="tri-btns">' +
            '<button type="button" class="tri-btn' + (chosen === "fait" ? " selected" : "") + '" data-val="fait">Fait objectif</button>' +
            '<button type="button" class="tri-btn' + (chosen === "interpretation" ? " selected" : "") + '" data-val="interpretation">Interprétation</button>' +
          '</div>' +
          '<div class="tri-feedback" id="tri_fb_' + idx + '"></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:14px;">' + data.consigne + '</p>' +
        videoBlock +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Relevé structuré — Méthode DESAC</h3>' +
        '<div class="form-grid">' + fieldsHTML + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Distinguer faits objectifs et interprétations subjectives</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Classez chaque énoncé avant d\'afficher les corrigés.</p>' +
        triHTML +
        '<button type="button" class="btn btn-secondary" id="btn-check-tri" style="margin-top:8px;">Vérifier mon tri</button>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Comparaison avec les corrigés</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Complétez votre grille DESAC ci-dessus puis cliquez pour comparer votre travail aux attendus Maîtrise (+) et Expert (++).</p>' +
        '<button type="button" class="btn btn-primary" id="btn-show-obs-corr">Comparer avec les corrigés</button>' +
        '<div id="obs-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
            '<button type="button" class="filter-chip" data-ctab="synthese">Fiche Synthèse &amp; Pièges</button>' +
          '</div>' +
          '<div class="compare-panel" id="obs-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("observation", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-obs">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-obs" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    if (data.storyboard && window.Arago.StoryboardPlayer) {
      window.Arago.StoryboardPlayer.mount("obs-storyboard-root", ctx.runner.modulePath, data.storyboard);
    }

    data.champsDesac.forEach(function (f) {
      var el = document.getElementById("obs_" + f.id);
      el.addEventListener("input", function () {
        draft[f.id] = el.value;
        ctx.runner.saveDraft("observation", draft);
      });
    });

    draft.tri = draft.tri || {};
    document.querySelectorAll(".tri-row").forEach(function (row) {
      var idx = row.getAttribute("data-tri");
      row.querySelectorAll(".tri-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          row.querySelectorAll(".tri-btn").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          draft.tri[idx] = btn.getAttribute("data-val");
          ctx.runner.saveDraft("observation", draft);
        });
      });
    });

    document.getElementById("btn-check-tri").addEventListener("click", function () {
      var good = 0;
      data.triFaits.forEach(function (item, idx) {
        var fb = document.getElementById("tri_fb_" + idx);
        var val = draft.tri[idx];
        if (!val) {
          fb.innerHTML = '<span style="color:var(--orange);">Non renseigné</span>';
          return;
        }
        var ok = val === item.categorie;
        if (ok) good++;
        fb.innerHTML = ok
          ? '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + item.explication + '</span>'
          : '<span style="color:var(--red);font-weight:600;">✕ Attention — ' + item.explication + '</span>';
      });
      window.Arago.Config.showToast("Tri vérifié : " + good + " / " + data.triFaits.length + " correct(s).");
    });

    var corrZone = document.getElementById("obs-compare-zone");
    var corrPanel = document.getElementById("obs-compare-panel");
    var corrViewed = Boolean(draft.corrViewed);

    function renderCorrTab(key) {
      corrPanel.innerHTML = data.corriges[key] || "";
    }

    document.getElementById("btn-show-obs-corr").addEventListener("click", function () {
      var filled = data.champsDesac.filter(function (f) { return (draft[f.id] || "").trim().length >= 3; }).length;
      if (filled < 3) {
        window.Arago.Config.showToast("Complétez au moins 3 champs de votre grille DESAC avant d'ouvrir les corrigés.");
        return;
      }
      corrZone.style.display = "block";
      renderCorrTab("maitrise");
      corrViewed = true;
      draft.corrViewed = true;
      ctx.runner.saveDraft("observation", draft);
      updateNextBtn();
    });

    if (corrViewed) {
      corrZone.style.display = "block";
      renderCorrTab("maitrise");
    }

    corrZone.querySelectorAll(".filter-chip").forEach(function (tab) {
      tab.addEventListener("click", function () {
        corrZone.querySelectorAll(".filter-chip").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        renderCorrTab(tab.getAttribute("data-ctab"));
      });
    });

    var selfEvalComplete = false;
    var btnNext = document.getElementById("btn-next-obs");

    function updateNextBtn() {
      btnNext.disabled = !(corrViewed && selfEvalComplete);
    }

    ctx.runner.bindSelfEvalBox("observation", data.criteresAutoEval.length, function (done) {
      selfEvalComplete = done;
      updateNextBtn();
    });

    document.getElementById("btn-prev-obs").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
