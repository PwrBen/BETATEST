window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepChecklist = {
  render: function (ctx) {
    var data = ctx.runner.guide.checklist;
    var draft = ctx.runner.moduleState.brouillons.checklist || {
      prioriteOk: false,
      items: {},
      auditPassed: false
    };

    var catsHtml = data.categories.map(function (cat, ci) {
      var inputs = [0, 1].map(function (j) {
        var key = "c" + ci + "_" + j;
        var val = (draft.items[key] || "").replace(/"/g, "&quot;");
        return (
          '<div class="field-group">' +
            '<label>Action ' + (ci * 2 + j + 1) + ' + détail pratique *</label>' +
            '<input type="text" data-ck="' + key + '" value="' + val + '" placeholder="' + cat.placeholders[j] + '">' +
          '</div>'
        );
      }).join("");
      return (
        '<div class="checklist-cat">' +
          '<h4>' + cat.titre + '</h4>' +
          '<div class="checklist-cat-hint">' + cat.indice + '</div>' +
          '<div class="checklist-pair">' + inputs + '</div>' +
        '</div>'
      );
    }).join("");

    var prioOpts = data.questionPriorite.options.map(function (opt, i) {
      return '<label class="eval-option"><input type="radio" name="ck_prio" value="' + i + '"><span>' + opt + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Vérification des priorités post-incident</h3>' +
        '<p style="font-weight:600;">' + data.questionPriorite.enonce + '</p>' +
        prioOpts +
        '<div id="ck-prio-fb" style="margin-top:8px;"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Votre checklist de 8 actions concrètes (4 catégories)</h3>' +
        catsHtml +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="btn btn-primary" id="btn-audit-ck">Contrôler ma checklist &amp; afficher les corrigés</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">Imprimer ma checklist</button>' +
        '</div>' +
        '<div id="ck-audit-fb" style="margin-top:12px;"></div>' +
        '<div id="ck-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="ck-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("checklist", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ck">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ck" disabled>Débloquer l\'Évaluation finale →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ck");

    function updateNext() {
      btnNext.disabled = !(draft.auditPassed && selfEvalDone);
    }

    document.querySelectorAll("[data-ck]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        draft.items[inp.getAttribute("data-ck")] = inp.value;
        ctx.runner.saveDraft("checklist", draft);
      });
    });

    var corrZone = document.getElementById("ck-compare-zone");
    var corrPanel = document.getElementById("ck-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.auditPassed) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-audit-ck").addEventListener("click", function () {
      var errors = [];
      var prioSel = document.querySelector('input[name="ck_prio"]:checked');
      var prioFb = document.getElementById("ck-prio-fb");
      if (!prioSel) {
        errors.push("Répondez à la question de priorité post-incident ci-dessus.");
      } else if (Number(prioSel.value) !== data.questionPriorite.bonneReponse) {
        prioFb.innerHTML = '<div class="feedback-banner veto">✕ Erreur de priorité : ' + data.questionPriorite.explication + '</div>';
        errors.push("Corrigez l'ordre de priorité avant de valider.");
      } else {
        prioFb.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + data.questionPriorite.explication + '</div>';
        draft.prioriteOk = true;
      }

      var filled = 0;
      var tooShort = 0;
      for (var ci = 0; ci < 4; ci++) {
        for (var j = 0; j < 2; j++) {
          var v = (draft.items["c" + ci + "_" + j] || "").trim();
          if (v.length > 0) filled++;
          if (v.length < 18) tooShort++;
        }
      }
      if (filled < 8) errors.push("Complétez les 8 actions (actuellement " + filled + "/8 remplies).");
      else if (tooShort > 0) errors.push(tooShort + " action(s) manquent de détail pratique concret (minimum 18 caractères par action).");

      var fb = document.getElementById("ck-audit-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Checklist complète (8/8 actions détaillées) !</strong> Comparez votre production aux corrigés Maîtrise et Expert ci-dessous.</div>';
      draft.auditPassed = true;
      ctx.runner.saveDraft("checklist", draft);
      corrZone.style.display = "block";
      renderTab("maitrise");
      updateNext();
    });

    corrZone.querySelectorAll(".filter-chip").forEach(function (tab) {
      tab.addEventListener("click", function () {
        corrZone.querySelectorAll(".filter-chip").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        renderTab(tab.getAttribute("data-ctab"));
      });
    });

    ctx.runner.bindSelfEvalBox("checklist", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-ck").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
