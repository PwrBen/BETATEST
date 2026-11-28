window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepIntrusionObs = {
  render: function (ctx) {
    var data = ctx.runner.guide.intrusionObs;
    var draft = ctx.runner.moduleState.brouillons.intrusionObs || {
      obs: {},
      decisionRisque: "",
      msgResp: "",
      msgPolice: "",
      validated: false
    };

    var videoBlock = data.storyboard
      ? '<div id="io-storyboard-root"></div>'
      : '';

    var obsFieldsHtml = data.champsObservation.map(function (f) {
      var val = (draft.obs[f.id] || "").replace(/</g, "&lt;");
      if (f.type === "textarea") {
        return '<div class="field-group" style="grid-column:1/-1;"><label>' + f.label + '</label><textarea id="io_' + f.id + '" rows="2" placeholder="' + f.placeholder + '">' + val + '</textarea></div>';
      }
      return '<div class="field-group"><label>' + f.label + '</label><input type="text" id="io_' + f.id + '" value="' + val.replace(/"/g, "&quot;") + '" placeholder="' + f.placeholder + '"></div>';
    }).join("");

    var riskOpts = data.questionRisque.options.map(function (o, i) {
      var ck = draft.decisionRisque === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="io_risk" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        videoBlock +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Localisation &amp; Observation caméra de l\'intrus</h3>' +
        '<div class="form-grid">' + obsFieldsHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Décision face au risque (seul de nuit sur site industriel)</h3>' +
        '<p style="font-weight:600;margin-bottom:6px;">' + data.questionRisque.enonce + '</p>' +
        riskOpts +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Messages d\'alerte (Responsable du site &amp; Forces de l\'ordre)</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>A. Message d\'alerte au responsable de sécurité du site *</label>' +
            '<textarea id="io_msg_resp" rows="3" placeholder="Bonjour, agent de sûreté en poste sur l\'entrepôt. Déclenchement d\'alarme périmétrique, présence confirmée sur caméra...">' + (draft.msgResp || "") + '</textarea>' +
          '</div>' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>B. Message d\'alerte aux forces de l\'ordre (17 / 112) *</label>' +
            '<textarea id="io_msg_police" rows="3" placeholder="Bonjour, agent de sécurité de l\'entrepôt industriel [Nom / Adresse]. Intrusion confirmée par alarme et vidéoprotection...">' + (draft.msgPolice || "") + '</textarea>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-io">Contrôler mon analyse &amp; comparer aux corrigés</button>' +
        '<div id="io-fb" style="margin-top:12px;"></div>' +
        '<div id="io-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="io-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("intrusionObs", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-io">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-io" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-io");

    function updateNext() {
      btnNext.disabled = !(draft.validated && selfEvalDone);
    }

    if (data.storyboard && window.Arago.StoryboardPlayer) {
      window.Arago.StoryboardPlayer.mount("io-storyboard-root", ctx.runner.modulePath, data.storyboard);
    }

    data.champsObservation.forEach(function (f) {
      var el = document.getElementById("io_" + f.id);
      el.addEventListener("input", function () {
        draft.obs[f.id] = el.value;
        ctx.runner.saveDraft("intrusionObs", draft);
      });
    });

    document.querySelectorAll('input[name="io_risk"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.decisionRisque = r.value;
        ctx.runner.saveDraft("intrusionObs", draft);
      });
    });

    [["io_msg_resp", "msgResp"], ["io_msg_police", "msgPolice"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("intrusionObs", draft);
      });
    });

    var corrZone = document.getElementById("io-compare-zone");
    var corrPanel = document.getElementById("io-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-check-io").addEventListener("click", function () {
      var fb = document.getElementById("io-fb");
      var warnings = [];
      var vetoMsg = null;

      var filledObs = data.champsObservation.filter(function (f) { return (draft.obs[f.id] || "").trim().length >= 4; }).length;
      if (filledObs < 3) warnings.push("Complétez au moins 3 rubriques de votre relevé d'observation caméra.");

      if (draft.decisionRisque === "") {
        warnings.push("Positionnez-vous sur la décision face au risque.");
      } else {
        var opt = data.questionRisque.options[Number(draft.decisionRisque)];
        if (opt.veto) vetoMsg = opt.feedback;
        else if (!opt.correct) warnings.push(opt.feedback);
      }

      if ((draft.msgResp || "").trim().length < 30) {
        warnings.push("Complétez votre message d'alerte au responsable du site (localisation, nombre/description, consignes en attente).");
      }
      if ((draft.msgPolice || "").trim().length < 35) {
        warnings.push("Complétez votre appel aux forces de l'ordre (adresse site, intrusion en cours, nombre/description, point d'accès).");
      }

      if (vetoMsg) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE DE SÉCURITÉ :</strong> ' + vetoMsg + '</div>';
        return;
      }
      if (warnings.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + warnings.map(function (w) { return '<li>' + w + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Observation et alertes validées !</strong> Comparez vos messages aux corrigés Maîtrise (+) et Expert (++) ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("intrusionObs", draft);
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

    ctx.runner.bindSelfEvalBox("intrusionObs", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-io").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
