window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepPmEnlevementFourriere = {
  render: function (ctx) {
    var data = ctx.runner.guide.pmEnlevement;
    var draft = ctx.runner.moduleState.brouillons.pmEnlevement || {
      statutValves: "",
      infraction: "",
      ordre: {},
      ficheEtat: "",
      heureDemande: "09:40",
      heureEnlevement: "10:12",
      validated: false
    };

    var dialFn = window.Arago.Engine.StepPmReleveValve.buildDialSVG;
    var wheelsB = [
      { label: "AVD · J0 = 2h / J+9 = 2h", h: 2 },
      { label: "AVG · J0 = 10h / J+9 = 10h", h: 10 },
      { label: "ARD · J0 = 5h / J+9 = 5h", h: 5 },
      { label: "ARG · J0 = 7h / J+9 = 7h", h: 7 }
    ];
    var compareDials = wheelsB.map(function (w) {
      return '<div class="valve-mini-card"><strong>' + w.label + '</strong>' + dialFn(w.h, "#8a3020") + '<span style="color:var(--red);font-weight:700;">IDENTIQUE</span></div>';
    }).join("");

    var orderRows = data.etapesFourriere.map(function (e, i) {
      var sv = draft.ordre["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="ef_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
            '<option value="5"' + (sv === "5" ? " selected" : "") + '>5e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + e.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + e.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="law-card"><strong>Dossier Véhicule B — 2ème Constatation à J+9</strong><p style="margin-top:4px;">' + data.dossierVehiculeB + '</p></div>' +
        '<div class="valve-compare-grid">' + compareDials + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Qualification de la 2ème constatation (Fiche 28.4)</h3>' +
        '<p style="font-size:13px;font-weight:600;margin-bottom:6px;">Constat sur la position des valves et la marque à la craie à J+9 :</p>' +
        '<div class="decision-pills">' +
          '<button type="button" class="decision-pill' + (draft.statutValves === "identique" ? " active" : "") + '" data-ef-val="identique">Position IDENTIQUE (craie intacte) → Poursuivre (PVe + Fourrière)</button>' +
          '<button type="button" class="decision-pill' + (draft.statutValves === "deplace" ? " active" : "") + '" data-ef-val="deplace">Le véhicule a été déplacé → Fin de la procédure</button>' +
        '</div>' +

        '<p style="font-size:13px;font-weight:600;margin:12px 0 6px;">Quelle infraction du Code de la route est caractérisée après 9 jours ininterrompus ?</p>' +
        '<div class="decision-pills">' +
          '<button type="button" class="decision-pill' + (draft.infraction === "r417_12" ? " active" : "") + '" data-ef-inf="r417_12">Stationnement abusif > 7 jours (Art. R417-12 Code de la route)</button>' +
          '<button type="button" class="decision-pill' + (draft.infraction === "r417_3" ? " active" : "") + '" data-ef-inf="r417_3">Stationnement en Zone Bleue (Art. R417-3)</button>' +
          '<button type="button" class="decision-pill' + (draft.infraction === "r634_2" ? " active" : "") + '" data-ef-inf="r634_2">Dépôt sauvage d\'ordures (Art. R634-2 CP)</button>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Chronologie réglementaire de l\'enlèvement en fourrière (5 étapes)</h3>' +
        orderRows +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Fiche descriptive d\'état du véhicule &amp; Horodatage d\'enlèvement</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Heure de demande de mise en fourrière *</label><input type="time" id="ef_hdem" value="' + (draft.heureDemande || "") + '"></div>' +
          '<div class="field-group"><label>Heure d\'enlèvement effectif par la dépanneuse *</label><input type="time" id="ef_henl" value="' + (draft.heureEnlevement || "") + '"></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>Fiche descriptive d\'état du véhicule B avant chargement (rayures, rétroviseur, pneu, photos — prévention litiges Art. 1240 CC) *</label>' +
          '<textarea id="ef_etat" rows="3" placeholder="Ex : Renault Clio bleue DM-309-PR, carrosserie globalement intacte sauf rayure aile avant droite (20 cm) et enjoliveur arrière gauche manquant, pneu arrière droit sous-gonflé, vitres fermées. 4 photos horodatées réalisées avant chargement...">' + (draft.ficheEtat || "") + '</textarea></div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-ef" style="margin-top:10px;">Valider la procédure d\'enlèvement &amp; voir les corrigés</button>' +
        '<div id="ef-fb" style="margin-top:12px;"></div>' +
        '<div id="ef-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="ef-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("pmEnlevement", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ef">← Étape 1 : Relevé de valves</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ef" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ef");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-ef-val]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.statutValves = btn.getAttribute("data-ef-val");
        document.querySelectorAll("[data-ef-val]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("pmEnlevement", draft);
      });
    });

    document.querySelectorAll("[data-ef-inf]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.infraction = btn.getAttribute("data-ef-inf");
        document.querySelectorAll("[data-ef-inf]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("pmEnlevement", draft);
      });
    });

    data.etapesFourriere.forEach(function (_, i) {
      var sel = document.getElementById("ef_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordre["o" + i] = sel.value;
        ctx.runner.saveDraft("pmEnlevement", draft);
      });
    });

    [["ef_hdem", "heureDemande"], ["ef_henl", "heureEnlevement"], ["ef_etat", "ficheEtat"]].forEach(function (p) {
      var el = document.getElementById(p[0]);
      el.addEventListener("input", function () { draft[p[1]] = el.value; ctx.runner.saveDraft("pmEnlevement", draft); });
    });

    var corrZone = document.getElementById("ef-compare-zone");
    var corrPanel = document.getElementById("ef-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-ef").addEventListener("click", function () {
      var errors = [];
      if (draft.statutValves !== "identique") errors.push("Les 4 valves et la marque à la craie sont strictement identiques à J+9 : le véhicule n'a pas bougé.");
      if (draft.infraction !== "r417_12") errors.push("L'infraction caractérisée après > 7 jours consécutifs est le stationnement abusif (Art. R417-12 Code de la route).");

      var ordOk = true;
      data.etapesFourriere.forEach(function (e, i) {
        if (Number(draft.ordre["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) errors.push("Vérifiez l'ordre chronologique des 5 étapes de mise en fourrière (1. 2e constat & FVV → 2. PVe & Fiche descriptive/photos → 3. Prescription fourrière OPJ/Chef PM → 4. Sécurisation jusqu'à enlèvement effectif → 5. Compte rendu OPJ Art. 21-2 / L2224-2 CPP).");

      var et = (draft.ficheEtat || "").toLowerCase();
      if (et.length < 40 || !/(rayure|aile|enjoliveur|pneu|photo)/.test(et)) {
        errors.push("Complétez la fiche descriptive d'état du véhicule B en mentionnant les défauts observés (rayure aile AVD, enjoliveur manquant, pneu sous-gonflé) et les photos prises.");
      }

      var fb = document.getElementById("ef-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Procédure de 2ème constatation et d\'enlèvement en fourrière validée !</strong> Comparez votre travail aux corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("pmEnlevement", draft);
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

    ctx.runner.bindSelfEvalBox("pmEnlevement", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-ef").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
