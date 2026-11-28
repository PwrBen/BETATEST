window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSsiAnalyseLevee = {
  render: function (ctx) {
    var data = ctx.runner.guide.ssiAnalyse;
    var draft = ctx.runner.moduleState.brouillons.ssiAnalyse || {
      acquitte: false,
      diagNature: "",
      diagOrigine: "",
      diagZone: "",
      diagRisqueDm: "",
      ordreRadio: "",
      equipements: {},
      validated: false
    };

    var eqHtml = data.equipementsLevee.map(function (e, i) {
      var ck = draft.equipements["e" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-ssi-eq="e' + i + '" ' + ck + '><span>' + e.label + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="ssi-panel">' +
        '<div class="ssi-panel-head">' +
          '<div class="ssi-panel-title">🖥 TABLEAU SSI CATÉGORIE A — ECS &amp; CMSI (PCS)</div>' +
          '<span class="badge badge-veto" id="ssi-buzzer-badge">🔊 BUZZER ACTIF — ALARME RESTREINTE (TEMPO 04:42)</span>' +
        '</div>' +
        '<div class="ssi-screen" id="ssi-ecs-screen">' +
          '<div><strong>[ECS · ALARME FEU]</strong> ZONE 04 · BOUCLE 2 · <strong>DM N° 12</strong> — NIVEAU 1, COULOIR EST (PRÈS ISSUE B)</div>' +
          '<div style="margin-top:4px;font-size:13px;color:#fde68a;">[CMSI · MISE EN SÉCURITÉ ACTIVÉE ZC-04] Portes CF fermées · Volets désenfumage ouverts · Clapets fermés · CTA arrêtée · Issues déverrouillées · Ascenseurs rappelés au RDC</div>' +
        '</div>' +
        '<div class="ssi-leds-row">' +
          '<span class="ssi-led"><span class="led-dot green"></span>Sous tension</span>' +
          '<span class="ssi-led"><span class="led-dot red"></span>Alarme Feu (Zone 04)</span>' +
          '<span class="ssi-led"><span class="led-dot yellow" id="led-tempo"></span>Temporisation UGA</span>' +
          '<span class="ssi-led"><span class="led-dot"></span>Dérangement</span>' +
          '<span class="ssi-led"><span class="led-dot"></span>Hors service</span>' +
        '</div>' +
        '<div class="ssi-controls">' +
          '<button type="button" class="ssi-ctrl-btn btn-ok" id="btn-ssi-acquitter">1. Acquitter l\'alarme (arrêter le buzzer)</button>' +
          '<button type="button" class="ssi-ctrl-btn btn-danger" id="btn-ssi-rearm-premature">Réarmer immédiatement le SSI</button>' +
          '<button type="button" class="ssi-ctrl-btn btn-warn" id="btn-ssi-hs">Mettre la Zone 04 en Hors Service</button>' +
        '</div>' +
        '<div id="ssi-panel-fb" style="margin-top:10px;"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Analyser et interpréter le signal du tableau ECS (A2.2 C1 &amp; A2.1 C1)</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Nature du signal affiché *</label>' +
            '<select id="sa_nat" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="feu"' + (draft.diagNature === "feu" ? " selected" : "") + '>Alarme Feu (déclenchement confirmé)</option>' +
              '<option value="derangement"' + (draft.diagNature === "derangement" ? " selected" : "") + '>Simple dérangement technique</option>' +
              '<option value="veille"' + (draft.diagNature === "veille" ? " selected" : "") + '>État de veille normale</option>' +
            '</select></div>' +
          '<div class="field-group"><label>Origine exacte du déclenchement *</label>' +
            '<select id="sa_ori" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="dm"' + (draft.diagOrigine === "dm" ? " selected" : "") + '>Déclencheur Manuel (DM n° 12)</option>' +
              '<option value="da"' + (draft.diagOrigine === "da" ? " selected" : "") + '>Détecteur Automatique de fumée</option>' +
              '<option value="intrusion"' + (draft.diagOrigine === "intrusion" ? " selected" : "") + '>Contact d\'alarme intrusion</option>' +
            '</select></div>' +
          '<div class="field-group"><label>Localisation à partir du plan des zones *</label>' +
            '<input type="text" id="sa_zone" value="' + (draft.diagZone || "").replace(/"/g, "&quot;") + '" placeholder="Ex : Zone 04 — Niveau 1, Couloir Est près Issue B"></div>' +
          '<div class="field-group"><label>Signification tactique d\'un DM (Chap. 08) *</label>' +
            '<select id="sa_risque" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="humain"' + (draft.diagRisqueDm === "humain" ? " selected" : "") + '>Une personne a probablement vu un danger réel → levée de doute immédiate obligatoire</option>' +
              '<option value="faux"' + (draft.diagRisqueDm === "faux" ? " selected" : "") + '>C\'est presque toujours une erreur → attendre 10 minutes avant de vérifier</option>' +
            '</select></div>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Équiper et envoyer l\'agent de ronde en levée de doute par radio (A2.2 C2)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Cochez l\'équipement réglementaire que l\'agent (indicatif <strong>Alpha 2</strong>) doit emporter pour sa levée de doute sur le DM n° 12 :</p>' +
        '<div class="check-grid">' + eqHtml + '</div>' +
        '<div class="field-group" style="margin-top:14px;">' +
          '<label>Rédigez votre ordre radio depuis le PCS à Alpha 2 (Règle n°1 : indicatifs uniquement, localisation précise, origine DM 12, consigne porte chaude + retour radio) *</label>' +
          '<textarea id="sa_radio" rows="3" placeholder="Ex : Alpha 2 de PCS, alarme feu Zone 04 sur déclencheur manuel n° 12, niveau 1 couloir Est près issue B. Partez immédiatement en levée de doute avec extincteur et clé de réarmement DM, vérifiez l\'absence de feu/fumée et rendez compte, parlez !">' + (draft.ordreRadio || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-sa" style="margin-top:12px;">Valider l\'analyse &amp; l\'envoi en levée de doute</button>' +
        '<div id="sa-fb" style="margin-top:12px;"></div>' +
        '<div id="sa-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="sa-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("ssiAnalyse", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-sa">← Briefing SSI</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-sa" disabled>Passer à l\'étape 2 : Réarmement DM, SSI &amp; DAS →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-sa");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    function refreshAcqUI() {
      var badge = document.getElementById("ssi-buzzer-badge");
      var btnAcq = document.getElementById("btn-ssi-acquitter");
      if (draft.acquitte) {
        badge.className = "badge badge-progress";
        badge.textContent = "✓ ALARME ACQUITTÉE — LEVÉE DE DOUTE EN COURS (TEMPO ACTIVE)";
        btnAcq.textContent = "✓ Alarme acquittée";
        btnAcq.disabled = true;
      }
    }
    refreshAcqUI();

    document.getElementById("btn-ssi-acquitter").addEventListener("click", function () {
      draft.acquitte = true;
      ctx.runner.saveDraft("ssiAnalyse", draft);
      refreshAcqUI();
      document.getElementById("ssi-panel-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Acquittement effectué :</strong> le buzzer local est coupé, vous avez pris en compte l\'alarme Zone 04 (DM n° 12). La temporisation continue pendant la levée de doute sur place !</div>';
    });

    document.getElementById("btn-ssi-rearm-premature").addEventListener("click", function () {
      document.getElementById("ssi-panel-fb").innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR GRAVE :</strong> on ne réarme JAMAIS un SSI avant la levée de doute sur place ! De plus, tant que la membrane du DM n° 12 n\'est pas réarmée physiquement, l\'ECS restera en alarme.</div>';
    });

    document.getElementById("btn-ssi-hs").addEventListener("click", function () {
      document.getElementById("ssi-panel-fb").innerHTML = '<div class="feedback-banner veto"><strong>⚠ INTERDICTION ABSOLUE (Chap. 06 &amp; Art. 223-1 CP) :</strong> ne jamais neutraliser ni mettre hors service une zone sans accord hiérarchique écrit ni mesures compensatoires !</div>';
    });

    [["sa_nat", "diagNature"], ["sa_ori", "diagOrigine"], ["sa_zone", "diagZone"], ["sa_risque", "diagRisqueDm"], ["sa_radio", "ordreRadio"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("ssiAnalyse", draft); });
      el.addEventListener("change", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("ssiAnalyse", draft); });
    });

    document.querySelectorAll("[data-ssi-eq]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.equipements[cb.getAttribute("data-ssi-eq")] = cb.checked;
        ctx.runner.saveDraft("ssiAnalyse", draft);
      });
    });

    var corrZone = document.getElementById("sa-compare-zone");
    var corrPanel = document.getElementById("sa-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-sa").addEventListener("click", function () {
      var errors = [];
      if (!draft.acquitte) errors.push("Commencez par acquitter l'alarme sur le tableau ECS ci-dessus.");
      if (draft.diagNature !== "feu") errors.push("Nature du signal incorrecte : le tableau indique une Alarme Feu.");
      if (draft.diagOrigine !== "dm") errors.push("Origine incorrecte : il s'agit du Déclencheur Manuel (DM n° 12).");
      if (!/(zone\s*0?4|niveau\s*1|couloir\s*est)/i.test(draft.diagZone || "")) errors.push("Précisez la localisation exacte (Zone 04, Niveau 1, Couloir Est près Issue B).");
      if (draft.diagRisqueDm !== "humain") errors.push("Un DM actionné implique qu'un occupant a probablement vu un danger réel : la levée de doute est immédiate.");

      var goodEq = 0, expEq = 0;
      data.equipementsLevee.forEach(function (e, i) {
        var ck = Boolean(draft.equipements["e" + i]);
        if (e.exact) { expEq++; if (ck) goodEq++; }
        else if (ck) errors.push("Élément inutile ou inadapté coché : " + e.label);
      });
      if (goodEq < expEq) errors.push("Cochez tout l'équipement nécessaire à la levée de doute (" + goodEq + "/" + expEq + "), dont la clé de réarmement DM.");

      var rad = (draft.ordreRadio || "").toLowerCase();
      if (rad.length < 40 || !/(alpha\s*2|pcs)/.test(rad) || !/(dm|12|zone\s*0?4|niveau\s*1|couloir\s*est)/.test(rad)) {
        errors.push("Votre ordre radio doit utiliser les indicatifs (Alpha 2 de PCS), préciser Zone 04 / DM n° 12 / Niveau 1 Couloir Est et demander la levée de doute + retour radio.");
      }

      var fb = document.getElementById("sa-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Analyse ECS et ordre de levée de doute validés !</strong> Alpha 2 vient de confirmer par radio : <em>« PCS de Alpha 2, aucun feu ni fumée Zone 04, un chariot de livraison a heurté et enfoncé le DM n° 12, parlez ! »</em> Passez à l\'étape 2 pour le réarmement complet.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("ssiAnalyse", draft);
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

    ctx.runner.bindSelfEvalBox("ssiAnalyse", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-sa").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
