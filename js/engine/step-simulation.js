window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSimulation = {
  render: function (ctx) {
    var data = ctx.runner.guide.simulation;
    var scenes = ctx.runner.dialogue.scenes;
    var draft = ctx.runner.moduleState.brouillons.simulation || { legalite: 100, dignite: 100, index: 0, finished: false, hadVeto: false };

    var videoHtml = data.videoLocale
      ? '<video controls onerror="this.style.display=\'none\'" style="width:100%;max-height:360px;background:#000;margin-bottom:12px;" src="' + ctx.runner.modulePath + data.videoLocale + '"></video>'
      : '';

    var temoignageBlock = data.temoignageHtml
      ? '<details style="background:var(--surface2);padding:12px 16px;border:0.5px solid var(--border-med);">' +
          '<summary style="cursor:pointer;font-family:var(--font-cond);font-weight:700;letter-spacing:1px;text-transform:uppercase;">Lire le témoignage complet de référence (' + (data.temoinNom || "Agent") + ')</summary>' +
          '<div style="margin-top:10px;font-size:14px;line-height:1.65;">' + data.temoignageHtml + '</div>' +
        '</details>'
      : '';

    var g1Label = data.jauge1Label || "Jauge Légalité";
    var g2Label = data.jauge2Label || "Jauge Dignité & Posture";
    var simTitle = data.simTitre || "Simulateur d'interpellation et gestion du refus";
    var synthTitle = data.syntheseTitre || "Fiche Synthèse — Points clés d'intervention";

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        videoHtml +
        temoignageBlock +
      '</div>' +

      '<div class="form-block">' +
        '<h3>' + simTitle + '</h3>' +
        '<div class="gauges-bar">' +
          '<div>' +
            '<div class="gauge-label"><span>' + g1Label + '</span><span id="g-leg-val">100%</span></div>' +
            '<div class="bar-track"><div class="bar-fill" id="g-leg-bar" style="width:100%;"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="gauge-label"><span>' + g2Label + '</span><span id="g-dig-val">100%</span></div>' +
            '<div class="bar-track"><div class="bar-fill" id="g-dig-bar" style="width:100%;"></div></div>' +
          '</div>' +
        '</div>' +
        '<div id="sim-scene-container"></div>' +
      '</div>' +

      '<div id="sim-synthesis-zone" style="display:none;" class="form-block">' +
        '<h3>' + synthTitle + '</h3>' +
        '<div>' + data.syntheseHtml + '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("simulation", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-sim">← Étape 1</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-sim" disabled>Valider l\'étape 2 et continuer →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-sim");

    function updateNextBtn() {
      btnNext.disabled = !(draft.finished && !draft.hadVeto && selfEvalDone);
    }

    function updateGauges() {
      var leg = Math.max(0, Math.min(100, draft.legalite));
      var dig = Math.max(0, Math.min(100, draft.dignite));
      document.getElementById("g-leg-val").textContent = leg + "%";
      document.getElementById("g-leg-bar").style.width = leg + "%";
      document.getElementById("g-dig-val").textContent = dig + "%";
      document.getElementById("g-dig-bar").style.width = dig + "%";
    }

    function renderScene() {
      updateGauges();
      var box = document.getElementById("sim-scene-container");

      if (draft.finished) {
        document.getElementById("sim-synthesis-zone").style.display = "block";
        var bannerCls = draft.hadVeto ? "veto" : "ok";
        var msg = draft.hadVeto
          ? '<strong>Simulation terminée avec au moins une faute critique (veto).</strong> Vous devez recommencer la simulation sans faute grave pour valider cette étape.'
          : '<strong>Simulation réussie sans faute critique !</strong> ' + g1Label + ' : ' + draft.legalite + '% · ' + g2Label + ' : ' + draft.dignite + '%. Complétez votre auto-évaluation ci-dessous.';
        box.innerHTML =
          '<div class="feedback-banner ' + bannerCls + '">' + msg + '</div>' +
          '<button type="button" class="btn btn-secondary" id="btn-restart-sim" style="margin-top:12px;">↺ Rejouer la simulation</button>';
        document.getElementById("btn-restart-sim").addEventListener("click", function () {
          draft = { legalite: 100, dignite: 100, index: 0, finished: false, hadVeto: false };
          ctx.runner.saveDraft("simulation", draft);
          renderScene();
          updateNextBtn();
        });
        updateNextBtn();
        return;
      }

      var sc = scenes[draft.index];
      var choicesHtml = sc.choix.map(function (c, i) {
        return '<button type="button" class="choice-btn" data-ci="' + i + '">' + c.texte + '</button>';
      }).join("");

      box.innerHTML =
        '<div class="scene-box">' +
          '<div class="eval-q-head">Séquence ' + (draft.index + 1) + ' / ' + scenes.length + ' · ' + sc.phase + '</div>' +
          '<div class="scene-situation">' + sc.contexte + '</div>' +
          '<div class="choice-list">' + choicesHtml + '</div>' +
          '<div id="sim-fb-zone"></div>' +
        '</div>';

      box.querySelectorAll(".choice-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ci = Number(btn.getAttribute("data-ci"));
          var ch = sc.choix[ci];

          box.querySelectorAll(".choice-btn").forEach(function (b) { b.disabled = true; });
          if (ch.vetoJuridique) {
            btn.classList.add("is-veto");
            draft.hadVeto = true;
          } else if (ch.points >= 2) {
            btn.classList.add("is-correct");
          } else {
            btn.classList.add("is-warn");
          }

          draft.legalite = Math.max(0, Math.min(100, draft.legalite + (ch.deltaLegalite || 0)));
          draft.dignite = Math.max(0, Math.min(100, draft.dignite + (ch.deltaDignite || 0)));
          updateGauges();

          var fbCls = ch.vetoJuridique ? "veto" : (ch.points >= 2 ? "ok" : "warn");
          var nextLbl = (draft.index + 1 < scenes.length) ? "Séquence suivante →" : "Voir le bilan de la simulation";
          document.getElementById("sim-fb-zone").innerHTML =
            '<div class="feedback-banner ' + fbCls + '">' +
              '<strong>' + (ch.vetoJuridique ? "⚠ ALERTE CRITIQUE (VETO) : " : "Retour formateur : ") + '</strong>' + ch.feedback +
              (ch.referenceLegale ? '<div style="margin-top:6px;font-size:12px;opacity:0.85;">Référence : ' + ch.referenceLegale + '</div>' : '') +
            '</div>' +
            '<button type="button" class="btn btn-primary" id="btn-sim-continue" style="margin-top:12px;">' + nextLbl + '</button>';

          document.getElementById("btn-sim-continue").addEventListener("click", function () {
            if (draft.index + 1 < scenes.length) {
              draft.index++;
            } else {
              draft.finished = true;
            }
            ctx.runner.saveDraft("simulation", draft);
            renderScene();
          });
        });
      });
    }

    renderScene();
    ctx.runner.bindSelfEvalBox("simulation", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNextBtn();
    });

    document.getElementById("btn-prev-sim").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
