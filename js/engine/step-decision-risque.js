window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepDecisionRisque = {
  render: function (ctx) {
    var data = ctx.runner.guide.decisionRisque;
    var draft = ctx.runner.moduleState.brouillons.decisionRisque || {
      cas: {},
      casValidated: false
    };

    var casHtml = data.situations.map(function (s, idx) {
      var cur = draft.cas["s" + idx] || { niveau: "", justif: "" };
      var pills = data.niveaux.map(function (n) {
        return '<button type="button" class="decision-pill' + (cur.niveau === n.id ? ' active' : '') + '" data-si="' + idx + '" data-niv="' + n.id + '">' + n.label + '</button>';
      }).join("");
      return (
        '<div class="case-card">' +
          '<h4>' + s.titre + '</h4>' +
          '<p>' + s.enonce + '</p>' +
          '<div class="decision-pills">' + pills + '</div>' +
          '<div class="field-group">' +
            '<label>Justifiez votre décision (critères : arme, distance, formation, proportionnalité, légitime défense)</label>' +
            '<textarea id="cas_justif_' + idx + '" rows="2" placeholder="Expliquez pourquoi vous choisissez ce niveau d\'intervention...">' + (cur.justif || "") + '</textarea>' +
          '</div>' +
          '<div id="cas_fb_' + idx + '" style="margin-top:8px;"></div>' +
        '</div>'
      );
    }).join("");

    var nextStep = ctx.runner.config.etapes[ctx.stepIdx + 1];
    var nextLabel = nextStep ? ("Valider et passer à : " + nextStep.titre + " →") : "Valider l'étape →";

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Analyse justifiée des 3 situations terrain (A, B et C)</h3>' +
        casHtml +
        '<button type="button" class="btn btn-primary" id="btn-check-cas">Valider mes 3 décisions &amp; afficher la correction</button>' +
        '<div id="cas-global-fb" style="margin-top:12px;"></div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("decisionRisque", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-dr">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-dr" disabled>' + nextLabel + '</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-dr");

    function updateNext() {
      btnNext.disabled = !(draft.casValidated && selfEvalDone);
    }

    document.querySelectorAll(".decision-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var si = btn.getAttribute("data-si");
        var niv = btn.getAttribute("data-niv");
        draft.cas["s" + si] = draft.cas["s" + si] || { niveau: "", justif: "" };
        draft.cas["s" + si].niveau = niv;
        document.querySelectorAll('.decision-pill[data-si="' + si + '"]').forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("decisionRisque", draft);
      });
    });

    data.situations.forEach(function (_, idx) {
      var ta = document.getElementById("cas_justif_" + idx);
      ta.addEventListener("input", function () {
        draft.cas["s" + idx] = draft.cas["s" + idx] || { niveau: "", justif: "" };
        draft.cas["s" + idx].justif = ta.value;
        ctx.runner.saveDraft("decisionRisque", draft);
      });
    });

    document.getElementById("btn-check-cas").addEventListener("click", function () {
      var allGood = true;
      var hasDanger = false;
      for (var i = 0; i < data.situations.length; i++) {
        var s = data.situations[i];
        var cur = draft.cas["s" + i] || { niveau: "", justif: "" };
        var fb = document.getElementById("cas_fb_" + i);
        if (!cur.niveau || (cur.justif || "").trim().length < 15) {
          fb.innerHTML = '<div class="feedback-banner warn">Choisissez un niveau d\'intervention et rédigez une justification (min. 15 caractères).</div>';
          allGood = false;
          continue;
        }
        if (s.vetoSi && s.vetoSi.indexOf(cur.niveau) !== -1) {
          fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE DE SÉCURITÉ :</strong> ' + s.explicationVeto + '</div>';
          allGood = false;
          hasDanger = true;
        } else if (cur.niveau === s.reponseAttendue) {
          fb.innerHTML = '<div class="feedback-banner ok"><strong>✓ Décision adaptée :</strong> ' + s.corrige + '</div>';
        } else {
          fb.innerHTML = '<div class="feedback-banner warn"><strong>À ajuster :</strong> ' + s.corrige + '</div>';
          allGood = false;
        }
      }
      var gfb = document.getElementById("cas-global-fb");
      if (allGood && !hasDanger) {
        draft.casValidated = true;
        ctx.runner.saveDraft("decisionRisque", draft);
        gfb.innerHTML = '<div class="feedback-banner ok"><strong>Les 3 analyses sont validées !</strong> Complétez votre auto-évaluation pour lancer le Livre dont vous êtes le Héros.</div>';
        updateNext();
      } else {
        gfb.innerHTML = '<div class="feedback-banner warn">Corrigez les décisions signalées ci-dessus pour valider cette étape.</div>';
      }
    });

    ctx.runner.bindSelfEvalBox("decisionRisque", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-dr").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
