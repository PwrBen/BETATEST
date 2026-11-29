window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepVehiculeSuspect = {
  render: function (ctx) {
    var data = ctx.runner.guide.vehiculeSuspect;
    var draft = ctx.runner.moduleState.brouillons.vehiculeSuspect || {
      plaque: "",
      marqueCouleur: "",
      indices: {},
      approche: "",
      rayon: "",
      procedure: "",
      validated: false
    };

    var indicesHtml = data.indicesObservables.map(function (item, i) {
      var ck = draft.indices["i" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-vs-ind="i' + i + '" ' + ck + '><span>' + item.label + '</span></label>';
    }).join("");

    var appOpts = data.questionApproche.options.map(function (o, i) {
      var ck = draft.approche === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="vs_app" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    var radBtns = ["20 m", "50 m", "100 m minimum", "100 à 200 m (selon police)"].map(function (lbl) {
      return '<button type="button" class="radius-btn' + (draft.rayon === lbl ? " active" : "") + '" data-vs-rad="' + lbl + '">' + lbl + '</button>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          '<img src="' + ctx.runner.modulePath + data.photo + '" alt="Véhicule 2 suspect">' +
          '<p style="font-size:12px;color:var(--text-muted);margin-top:8px;">Ressource 3 — Photographie prise lors de la levée de doute à distance.</p>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Relevé d\'observation à distance sur le Véhicule 2</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Immatriculation relevée *</label><input type="text" id="vs_plaque" value="' + (draft.plaque || "").replace(/"/g, "&quot;") + '" placeholder="Format : AA-123-BB"></div>' +
          '<div class="field-group"><label>Marque &amp; couleur *</label><input type="text" id="vs_mc" value="' + (draft.marqueCouleur || "").replace(/"/g, "&quot;") + '" placeholder="Saisissez la marque et la couleur relevées à distance..."></div>' +
        '</div>' +
        '<p style="font-size:13px;font-weight:600;margin:10px 0 8px;">Cochez tous les critères de suspicion visibles sur la photographie :</p>' +
        '<div class="check-grid">' + indicesHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Décision immédiate &amp; Bascule en procédure « Colis suspect »</h3>' +
        '<p style="font-weight:600;margin-bottom:6px;">' + data.questionApproche.enonce + '</p>' +
        appOpts +
        '<p style="font-weight:600;margin:14px 0 8px;">Quel périmètre de sécurité devez-vous instaurer autour du véhicule suspect ?</p>' +
        '<div class="radius-btns">' + radBtns + '</div>' +
        '<div class="field-group" style="margin-top:14px;">' +
          '<label>Rédigez la procédure complète que vous mettez en place (ISOLER, ALERTER 17 à distance, ÉVACUER, ATTENDRE démineurs + attitudes) *</label>' +
          '<textarea id="vs_proc" rows="4" placeholder="Listez dans l\'ordre chronologique les mesures de mise en sécurité, d\'alerte, d\'évacuation et d\'attente des secours...">' + (draft.procedure || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-vs" style="margin-top:12px;">Valider la procédure Véhicule suspect</button>' +
        '<div id="vs-fb" style="margin-top:12px;"></div>' +
        '<div id="vs-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="vs-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("vehiculeSuspect", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-vs">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-vs" disabled>Passer au Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-vs");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    [["vs_plaque", "plaque"], ["vs_mc", "marqueCouleur"], ["vs_proc", "procedure"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("vehiculeSuspect", draft);
      });
    });

    document.querySelectorAll("[data-vs-ind]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.indices[cb.getAttribute("data-vs-ind")] = cb.checked;
        ctx.runner.saveDraft("vehiculeSuspect", draft);
      });
    });

    document.querySelectorAll('input[name="vs_app"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.approche = r.value;
        ctx.runner.saveDraft("vehiculeSuspect", draft);
      });
    });

    document.querySelectorAll("[data-vs-rad]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.rayon = btn.getAttribute("data-vs-rad");
        document.querySelectorAll("[data-vs-rad]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("vehiculeSuspect", draft);
      });
    });

    var corrZone = document.getElementById("vs-compare-zone");
    var corrPanel = document.getElementById("vs-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-vs").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var pl = (draft.plaque || "").toUpperCase().replace(/\s+/g, "");
      if (pl !== "AH-642-TG" && pl !== "AH642TG") {
        errors.push("Vérifiez la plaque visible sur la photo du Véhicule 2 (AH-642-TG).");
      }
      if (!/peugeot/i.test(draft.marqueCouleur || "")) {
        errors.push("Identifiez la marque du véhicule visible sur la calandre (Peugeot, gris foncé).");
      }

      var goodInd = 0;
      var expectedInd = 0;
      data.indicesObservables.forEach(function (it, i) {
        var ck = Boolean(draft.indices["i" + i]);
        if (it.present) { expectedInd++; if (ck) goodInd++; }
        else if (ck) errors.push("Élément non visible sur la photo coché : " + it.label);
      });
      if (goodInd < expectedInd) {
        errors.push("Relevez tous les éléments suspects visibles sur le tableau de bord (" + goodInd + "/" + expectedInd + " cochés).");
      }

      if (draft.approche === "") {
        errors.push("Choisissez la conduite immédiate face au véhicule suspect.");
      } else {
        var opt = data.questionApproche.options[Number(draft.approche)];
        if (opt.veto) veto = opt.feedback;
        else if (!opt.correct) errors.push(opt.feedback);
      }

      if (!draft.rayon || draft.rayon.indexOf("100") === -1) {
        errors.push("Le périmètre de sécurité autour d'un véhicule suspect doit être de 100 m minimum (extensible à 200 m selon la police).");
      }

      var procTxt = (draft.procedure || "").toLowerCase();
      if (procTxt.length < 50 || !/(17|police)/.test(procTxt) || !/(isol|p[eé]rim[eè]tre|100)/.test(procTxt) || !/[eé]vacu/.test(procTxt)) {
        errors.push("Votre procédure rédigée doit mentionner l'isolement (≥ 100 m), l'alerte au 17 à distance, l'évacuation et l'attente des démineurs.");
      }

      var fb = document.getElementById("vs-fb");
      if (veto) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE (VETO SÉCURITÉ) :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Procédure Véhicule suspect validée !</strong> Comparez votre plan d\'action aux corrigés Maîtrise (+) et Expert (++) ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("vehiculeSuspect", draft);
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

    ctx.runner.bindSelfEvalBox("vehiculeSuspect", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-vs").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
