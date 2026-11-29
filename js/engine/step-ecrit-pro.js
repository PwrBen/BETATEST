window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepEcritPro = {
  render: function (ctx) {
    var data = ctx.runner.guide.ecritPro;
    var st = window.Arago.Store.load();
    var draft = ctx.runner.moduleState.brouillons.mainCourante || {
      date: new Date().toISOString().slice(0, 10),
      heureIncident: "16:00",
      heureRedaction: "16:30",
      lieu: "Magasin d'habillement — Zone caisses",
      agent: st.eleve.nom || "",
      cartePro: st.eleve.cartePro || "",
      faits: "",
      desac: "",
      actions: "",
      suites: "",
      checks: {}
    };

    var checksHtml = data.cochesLegales.map(function (lbl, i) {
      var ck = draft.checks && draft.checks["k" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-mc-chk="k' + i + '" ' + ck + '><span>' + lbl + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>En-tête réglementaire</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Date *</label><input type="date" id="mc_date" value="' + (draft.date || "") + '"></div>' +
          '<div class="field-group"><label>Heure de l\'incident *</label><input type="time" id="mc_hinc" value="' + (draft.heureIncident || "") + '"></div>' +
          '<div class="field-group"><label>Heure de rédaction *</label><input type="time" id="mc_hred" value="' + (draft.heureRedaction || "") + '"></div>' +
          '<div class="field-group"><label>Lieu précis *</label><input type="text" id="mc_lieu" value="' + (draft.lieu || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Nom de l\'agent *</label><input type="text" id="mc_agent" value="' + (draft.agent || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Carte professionnelle CNAPS n° *</label><input type="text" id="mc_carte" value="' + (draft.cartePro || "").replace(/"/g, "&quot;") + '"></div>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Corps de la main courante</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group" style="grid-column:1/-1;"><label>1. Faits observés (chronologie, détection, franchissement de caisse, articles) *</label><textarea id="mc_faits" rows="4" placeholder="Rédigez chronologiquement les faits observés (heures, lieu, comportements, franchissement, articles)...">' + (draft.faits || "") + '</textarea></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>2. Description de la personne (DESAC) *</label><textarea id="mc_desac" rows="3" placeholder="Décrivez factuellement la personne selon la méthode DESAC (sans jugement de valeur)...">' + (draft.desac || "") + '</textarea></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>3. Actions entreprises (interpellation, témoin, alerte hiérarchie &amp; forces de l\'ordre, conservation vidéo) *</label><textarea id="mc_actions" rows="4" placeholder="Détaillez vos actions dans l\'ordre chronologique (approche, vérification, alertes, mesures conservatoires)...">' + (draft.actions || "") + '</textarea></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>4. Mesures légales respectées (cocher les garanties vérifiées) *</label><div class="check-grid">' + checksHtml + '</div></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>5. Suites données &amp; remarques (préjudice, plainte, prise en charge police / n° procédure) *</label><textarea id="mc_suites" rows="3" placeholder="Précisez le bilan matériel, les suites données (plainte, forces de l\'ordre, vidéos) et vos remarques...">' + (draft.suites || "") + '</textarea></div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="btn btn-primary" id="btn-audit-mc">Contrôler ma main courante &amp; voir le modèle</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">Imprimer ma main courante</button>' +
        '</div>' +
        '<div id="mc-audit-result" style="margin-top:14px;"></div>' +
        '<div id="mc-model-zone" style="display:none;margin-top:16px;" class="compare-panel">' + data.modeleHtml + '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("ecritPro", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-mc">← Étape 2</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-mc" disabled>Débloquer l\'Évaluation finale →</button>' +
      '</div>';

    var fieldMap = [
      ["mc_date", "date"], ["mc_hinc", "heureIncident"], ["mc_hred", "heureRedaction"],
      ["mc_lieu", "lieu"], ["mc_agent", "agent"], ["mc_carte", "cartePro"],
      ["mc_faits", "faits"], ["mc_desac", "desac"], ["mc_actions", "actions"], ["mc_suites", "suites"]
    ];
    fieldMap.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("mainCourante", draft);
      });
    });

    draft.checks = draft.checks || {};
    document.querySelectorAll("[data-mc-chk]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.checks[cb.getAttribute("data-mc-chk")] = cb.checked;
        ctx.runner.saveDraft("mainCourante", draft);
      });
    });

    var auditPassed = Boolean(draft.auditPassed);
    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-mc");

    function updateNextBtn() {
      btnNext.disabled = !(auditPassed && selfEvalDone);
    }

    if (auditPassed) {
      document.getElementById("mc-model-zone").style.display = "block";
    }

    document.getElementById("btn-audit-mc").addEventListener("click", function () {
      var errors = [];
      if ((draft.faits || "").trim().length < 40) errors.push("La rubrique « Faits observés » est trop succincte (minimum 40 caractères avec chronologie).");
      if ((draft.desac || "").trim().length < 25) errors.push("La description DESAC est incomplète.");
      if ((draft.actions || "").trim().length < 35) errors.push("Détaillez davantage les actions entreprises (interpellation, témoin, vidéos).");
      if ((draft.suites || "").trim().length < 15) errors.push("Précisez les suites données.");

      var checkedCount = Object.keys(draft.checks).filter(function (k) { return draft.checks[k]; }).length;
      if (checkedCount < 4) errors.push("Cochez les garanties légales respectées lors de votre intervention.");

      var allText = ((draft.faits || "") + " " + (draft.desac || "") + " " + (draft.actions || "") + " " + (draft.suites || "")).toLowerCase();
      var banned = ["mec", "type louche", "louche", "fringues", "chopé", "chope", "piqué", "pique", "voleur", "bizarre"];
      var foundBanned = banned.filter(function (w) { return allText.indexOf(w) !== -1; });
      if (foundBanned.length > 0) {
        errors.push("Vocabulaire familier ou subjectif détecté : « " + foundBanned.join(", ") + " ». Utilisez un langage neutre et juridique.");
      }

      var resEl = document.getElementById("mc-audit-result");
      if (errors.length > 0) {
        resEl.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger avant validation :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return "<li>" + e + "</li>"; }).join("") + '</ul></div>';
        return;
      }

      resEl.innerHTML = '<div class="feedback-banner ok"><strong>Contrôle qualité réussi !</strong> Votre main courante est complète et emploie un registre professionnel. Comparez-la au modèle ci-dessous puis complétez votre auto-évaluation.</div>';
      document.getElementById("mc-model-zone").style.display = "block";
      auditPassed = true;
      draft.auditPassed = true;
      ctx.runner.saveDraft("mainCourante", draft);
      updateNextBtn();
    });

    ctx.runner.bindSelfEvalBox("ecritPro", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNextBtn();
    });

    document.getElementById("btn-prev-mc").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
