window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepBriefing = {
  render: function (ctx) {
    var data = ctx.runner.guide.briefing;
    var st = window.Arago.Store.load();

    var defisHTML = data.defis.map(function (d) {
      return '<li><strong>' + d.titre + ' :</strong> ' + d.texte + '</li>';
    }).join("");

    var protoHTML = data.protocole.map(function (p) {
      return '<div class="proto-card"><h4>' + p.titre + '</h4><ul>'
        + p.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join("")
        + '</ul></div>';
    }).join("");

    var storyboardBlock = data.storyboard
      ? '<div class="form-block">' +
          '<h3>' + (data.storyboard.titre || "Séquencier visuel d'accroche (SVG)") + '</h3>' +
          (data.storyboard.description ? '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">' + data.storyboard.description + '</p>' : '') +
          '<div id="briefing-storyboard-root"></div>' +
        '</div>'
      : '';

    var quizHTML = data.quizFlash.map(function (q, idx) {
      var opts = q.options.map(function (opt, oi) {
        return '<label class="eval-option"><input type="radio" name="flash_q_' + idx + '" value="' + oi + '"><span>' + opt + '</span></label>';
      }).join("");
      return '<div class="eval-q-card"><div class="eval-q-head">Vérification ' + (idx + 1) + ' / ' + data.quizFlash.length + '</div><strong>' + q.question + '</strong>' + opts + '<div class="tri-feedback" id="flash_fb_' + idx + '"></div></div>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">Prise de poste &amp; Identification</div>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Élève identifié</label><input id="bf_nom" class="readonly-input" readonly value="' + (st.eleve.nom || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Classe</label><input id="bf_classe" class="readonly-input" readonly value="' + (st.eleve.classe || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>N° Carte pro (fictif d\'exercice)</label><input id="bf_carte" value="' + (st.eleve.cartePro || "").replace(/"/g, "&quot;") + '" placeholder="Ex : CAR-077-2026-0042"></div>' +
        '</div>' +
        '<p style="margin-top:8px;">' + data.contexte + '</p>' +
        '<div class="feedback-banner" style="margin-top:14px;"><strong>Problématique professionnelle :</strong> ' + data.problematique + '<ul style="margin-top:8px;padding-left:20px;">' + defisHTML + '</ul></div>' +
      '</div>' +

      storyboardBlock +

      '<div class="section-title">Protocole de référence à maîtriser</div>' +
      '<div class="protocol-grid">' + protoHTML + '</div>' +

      '<div class="section-title">Quiz flash de prise de poste (seuil : ' + Math.max(3, data.quizFlash.length - 1) + ' / ' + data.quizFlash.length + ')</div>' +
      quizHTML +
      '<div id="flash-summary"></div>' +

      '<div class="step-nav-footer">' +
        '<a class="btn btn-secondary" href="index.html">← Retour au Hub</a>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" id="btn-check-flash">Valider la prise de poste</button>' +
          '<button type="button" class="btn btn-success" id="btn-next-briefing" style="display:none;">Accéder à l\'étape 1 →</button>' +
        '</div>' +
      '</div>';

    if (data.storyboard && window.Arago.StoryboardPlayer) {
      window.Arago.StoryboardPlayer.mount("briefing-storyboard-root", ctx.runner.modulePath, data.storyboard);
    }

    [["bf_nom", "nom"], ["bf_classe", "classe"], ["bf_carte", "cartePro"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        var patch = {};
        patch[pair[1]] = el.value;
        window.Arago.Store.updateEleve(patch);
      });
    });

    var btnNext = document.getElementById("btn-next-briefing");
    if (ctx.runner.moduleState.etapesValidees.indexOf(ctx.stepIdx) !== -1) {
      btnNext.style.display = "inline-flex";
    }
    btnNext.addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx + 1); });

    document.getElementById("btn-check-flash").addEventListener("click", function () {
      var nom = document.getElementById("bf_nom").value.trim();
      if (!nom) {
        window.Arago.Config.showToast("Veuillez saisir votre nom et prénom avant de continuer.");
        return;
      }
      var score = 0;
      var missing = false;
      data.quizFlash.forEach(function (q, idx) {
        var checked = document.querySelector('input[name="flash_q_' + idx + '"]:checked');
        var fb = document.getElementById("flash_fb_" + idx);
        if (!checked) { missing = true; return; }
        var ok = Number(checked.value) === q.bonneReponse;
        if (ok) score++;
        fb.innerHTML = ok
          ? '<span style="color:var(--green);font-weight:600;">✓ Correct — ' + q.explication + '</span>'
          : '<span style="color:var(--red);font-weight:600;">✕ À revoir — ' + q.explication + '</span>';
      });
      if (missing) {
        window.Arago.Config.showToast("Répondez à toutes les questions du quiz flash.");
        return;
      }
      var sumEl = document.getElementById("flash-summary");
      if (score >= Math.max(3, data.quizFlash.length - 1)) {
        sumEl.innerHTML = '<div class="feedback-banner ok"><strong>Prise de poste validée (' + score + '/' + data.quizFlash.length + ') !</strong> Vous pouvez passer à l\'étape 1.</div>';
        ctx.runner.completeStep(ctx.stepIdx, false);
        btnNext.style.display = "inline-flex";
      } else {
        sumEl.innerHTML = '<div class="feedback-banner warn"><strong>Score insuffisant (' + score + '/' + data.quizFlash.length + ').</strong> Relisez le protocole ci-dessus et corrigez vos réponses.</div>';
      }
    });
  }
};
