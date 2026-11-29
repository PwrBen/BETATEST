window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepMcIntrusion = {
  render: function (ctx) {
    var data = ctx.runner.guide.mcIntrusion;
    var st = window.Arago.Store.load();
    var draft = ctx.runner.moduleState.brouillons.mcIntrusion || {
      date: "2025-10-21",
      heure: "02:35",
      lieu: "Entrepôt industriel — Bâtiment C / Zone Sud",
      agent: st.eleve.nom || "",
      detections: { alarme: true, visuel: true, tiers: false },
      sexe: "",
      age: "",
      taille: "",
      tenue: "",
      signes: "",
      fuite: "",
      degradations: "",
      vols: "",
      actObs: "",
      actResp: "",
      actPolice: "",
      actVideo: "",
      remarques: "",
      validated: false
    };

    var pillsHtml = data.elementsCles.map(function (el, i) {
      return '<span class="ck-pill" id="mci_ck_' + i + '">' + el.label + '</span>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="law-card"><strong>' + data.temoignageTitre + '</strong><div style="margin-top:6px;line-height:1.65;">' + data.temoignageHtml + '</div></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Trame officielle — Main courante : Intrusion / Violation de périmètre</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);">Les pastilles vérifient en direct que tous les faits essentiels du témoignage sont fidèlement consignés :</p>' +
        '<div class="checklist-pills">' + pillsHtml + '</div>' +

        '<div class="form-grid">' +
          '<div class="field-group"><label>Date *</label><input type="date" id="mci_date" value="' + (draft.date || "") + '"></div>' +
          '<div class="field-group"><label>Heure *</label><input type="time" id="mci_heure" value="' + (draft.heure || "") + '"></div>' +
          '<div class="field-group"><label>Lieu de l\'incident *</label><input type="text" id="mci_lieu" value="' + (draft.lieu || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Nom de l\'agent *</label><input type="text" id="mci_agent" value="' + (draft.agent || "").replace(/"/g, "&quot;") + '"></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">1. Détection</div>' +
          '<div class="check-grid">' +
            '<label class="check-item"><input type="checkbox" id="mci_det_alarme" ' + (draft.detections.alarme ? "checked" : "") + '><span>Alarme périmétrique déclenchée</span></label>' +
            '<label class="check-item"><input type="checkbox" id="mci_det_visuel" ' + (draft.detections.visuel ? "checked" : "") + '><span>Présence constatée visuellement</span></label>' +
            '<label class="check-item"><input type="checkbox" id="mci_det_tiers" ' + (draft.detections.tiers ? "checked" : "") + '><span>Signalement d\'un tiers</span></label>' +
          '</div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">2. Description de l\'intrus</div>' +
          '<div class="form-grid">' +
            '<div class="field-group"><label>Sexe *</label><input type="text" id="mci_sexe" value="' + (draft.sexe || "").replace(/"/g, "&quot;") + '" placeholder="Sexe observé..."></div>' +
            '<div class="field-group"><label>Âge approximatif *</label><input type="text" id="mci_age" value="' + (draft.age || "").replace(/"/g, "&quot;") + '" placeholder="Tranche d\'âge estimée..."></div>' +
            '<div class="field-group"><label>Taille *</label><input type="text" id="mci_taille" value="' + (draft.taille || "").replace(/"/g, "&quot;") + '" placeholder="Taille estimée..."></div>' +
            '<div class="field-group" style="grid-column:1/-1;"><label>Tenue / vêtements *</label><input type="text" id="mci_tenue" value="' + (draft.tenue || "").replace(/"/g, "&quot;") + '" placeholder="Décrivez la tenue vestimentaire (du bas vers le haut)..."></div>' +
            '<div class="field-group" style="grid-column:1/-1;"><label>Autres signes distinctifs / attitude</label><input type="text" id="mci_signes" value="' + (draft.signes || "").replace(/"/g, "&quot;") + '" placeholder="Signes particuliers, objets portés ou attitude observée..."></div>' +
          '</div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">3. Direction de fuite</div>' +
          '<div class="field-group"><label>Direction précise et corrélation caméras *</label><input type="text" id="mci_fuite" value="' + (draft.fuite || "").replace(/"/g, "&quot;") + '" placeholder="Indiquez le sens de fuite, le moyen utilisé et les caméras concernées..."></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">4. Constat matériel</div>' +
          '<div class="form-grid">' +
            '<div class="field-group"><label>Dégradations constatées *</label><textarea id="mci_deg" rows="2" placeholder="Décrivez factuellement les effractions ou dégradations constatées...">' + (draft.degradations || "") + '</textarea></div>' +
            '<div class="field-group"><label>Objets volés / manquants *</label><textarea id="mci_vols" rows="2" placeholder="Indiquez les biens manquants apparents sans faire de supposition...">' + (draft.vols || "") + '</textarea></div>' +
          '</div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">5. Actions menées</div>' +
          '<div class="form-grid">' +
            '<div class="field-group"><label>Observation de la zone &amp; non-poursuite *</label><input type="text" id="mci_act_obs" value="' + (draft.actObs || "").replace(/"/g, "&quot;") + '" placeholder="Précisez vos mesures de surveillance, sécurité et non-poursuite..."></div>' +
            '<div class="field-group"><label>Alerte du responsable *</label><input type="text" id="mci_act_resp" value="' + (draft.actResp || "").replace(/"/g, "&quot;") + '" placeholder="Précisez si le responsable a été alerté, l\'heure et les consignes reçues..."></div>' +
            '<div class="field-group"><label>Transmission aux forces de l\'ordre *</label><input type="text" id="mci_act_pol" value="' + (draft.actPolice || "").replace(/"/g, "&quot;") + '" placeholder="Indiquez l\'heure d\'appel aux forces de l\'ordre et les éléments transmis..."></div>' +
            '<div class="field-group"><label>Photos ou vidéos prises / conservées</label><input type="text" id="mci_act_vid" value="' + (draft.actVideo || "").replace(/"/g, "&quot;") + '" placeholder="Références des caméras et plages horaires sauvegardées au PCS..."></div>' +
          '</div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">6. Remarques complémentaires</div>' +
          '<div class="field-group"><label>Mesures conservatoires / impacts opérationnels</label><textarea id="mci_rem" rows="2" placeholder="Indiquez les mesures conservatoires prises pour préserver les traces et la sécurité du site...">' + (draft.remarques || "") + '</textarea></div>' +
        '</div>' +

        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="btn btn-primary" id="btn-check-mci">Contrôler ma main courante &amp; comparer aux corrigés</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">Imprimer ma main courante</button>' +
        '</div>' +
        '<div id="mci-fb" style="margin-top:12px;"></div>' +
        '<div id="mci-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="mci-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("mcIntrusion", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-mci">← Étape 2</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-mci" disabled>Débloquer l\'Évaluation finale →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-mci");

    function updateNext() {
      btnNext.disabled = !(draft.validated && selfEvalDone);
    }

    function getAllText() {
      return [
        draft.lieu, draft.sexe, draft.age, draft.taille, draft.tenue, draft.signes,
        draft.fuite, draft.degradations, draft.vols, draft.actObs, draft.actResp,
        draft.actPolice, draft.actVideo, draft.remarques
      ].join(" ").toLowerCase();
    }

    function evalPills(markMiss) {
      var txt = getAllText();
      var count = 0;
      var missing = [];
      data.elementsCles.forEach(function (el, i) {
        var ok = new RegExp(el.regex, "i").test(txt);
        var node = document.getElementById("mci_ck_" + i);
        if (ok) { count++; if (node) node.className = "ck-pill ok"; }
        else { missing.push(el.label); if (node) node.className = markMiss ? "ck-pill miss" : "ck-pill"; }
      });
      return { count: count, total: data.elementsCles.length, missing: missing };
    }

    var map = [
      ["mci_date", "date"], ["mci_heure", "heure"], ["mci_lieu", "lieu"], ["mci_agent", "agent"],
      ["mci_sexe", "sexe"], ["mci_age", "age"], ["mci_taille", "taille"], ["mci_tenue", "tenue"],
      ["mci_signes", "signes"], ["mci_fuite", "fuite"], ["mci_deg", "degradations"], ["mci_vols", "vols"],
      ["mci_act_obs", "actObs"], ["mci_act_resp", "actResp"], ["mci_act_pol", "actPolice"],
      ["mci_act_vid", "actVideo"], ["mci_rem", "remarques"]
    ];
    map.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("mcIntrusion", draft);
        evalPills(false);
      });
    });

    [["mci_det_alarme", "alarme"], ["mci_det_visuel", "visuel"], ["mci_det_tiers", "tiers"]].forEach(function (p) {
      var cb = document.getElementById(p[0]);
      cb.addEventListener("change", function () {
        draft.detections[p[1]] = cb.checked;
        ctx.runner.saveDraft("mcIntrusion", draft);
      });
    });

    evalPills(false);

    var corrZone = document.getElementById("mci-compare-zone");
    var corrPanel = document.getElementById("mci-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-check-mci").addEventListener("click", function () {
      var res = evalPills(true);
      var errors = [];
      if (!draft.detections.alarme || !draft.detections.visuel) {
        errors.push("Section 1 (Détection) : cochez « Alarme périmétrique déclenchée » ET « Présence constatée visuellement » (conformément au témoignage).");
      }
      if (res.count < 6) {
        errors.push("Éléments factuels insuffisants (" + res.count + "/" + res.total + "). Manquants : " + res.missing.join(", ") + ".");
      }
      var all = getAllText();
      var banned = ["mec", "type", "cambrioleur", "piqué", "pique", "barré", "barre", "louche"];
      var found = banned.filter(function (w) { return new RegExp("\\b" + w + "\\b", "i").test(all); });
      if (found.length > 0) {
        errors.push("Vocabulaire familier ou non factuel détecté : « " + found.join(", ") + " ». Employez un style administratif neutre.");
      }

      var fb = document.getElementById("mci-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Main courante conforme (' + res.count + '/' + res.total + ' faits clés vérifiés) !</strong> Comparez votre rédaction aux corrigés Maîtrise (+) et Expert (++) ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("mcIntrusion", draft);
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

    ctx.runner.bindSelfEvalBox("mcIntrusion", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-mci").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
