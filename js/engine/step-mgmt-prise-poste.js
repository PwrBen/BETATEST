window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepMgmtPrisePoste = {
  render: function (ctx) {
    var data = ctx.runner.guide.mgmtPrisePoste;
    var draft = ctx.runner.moduleState.brouillons.mgmtPrisePoste || {
      auditChecks: {},
      ordres: {},
      descD: "",
      descE: "",
      descS: "",
      descC: "",
      validated: false
    };

    var svgMgmt =
      '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" style="max-width:620px;">' +
        '<rect width="640" height="220" fill="#faf8f4"/>' +
        '<rect x="10" y="10" width="620" height="200" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="620" height="30" fill="#1a1a1a"/>' +
        '<text x="320" y="30" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">LES 3 PILIERS DU CHEF D\'ÉQUIPE (SÛRETÉ · INCENDIE SSIAP 2 · SECOURS)</text>' +
        '<rect x="24" y="54" width="184" height="142" fill="#eef3fc" stroke="#1e5bdc" stroke-width="1.5"/>' +
        '<text x="116" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#1e5bdc">1. SÛRETÉ &amp; DROIT</text>' +
        '<text x="116" y="97" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Cartes CNAPS &amp; Paquetage</text>' +
        '<text x="116" y="114" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Rondes aléatoires (VIDOCQ)</text>' +
        '<text x="116" y="131" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Ordres légaux (Art. 121-1 CP)</text>' +
        '<text x="116" y="148" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Radio (indicatifs) &amp; CPP 2029</text>' +
        '<text x="116" y="178" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#1e5bdc">CADRE &amp; EXEMPLARITÉ</text>' +

        '<rect x="228" y="54" width="184" height="142" fill="#f5e8e5" stroke="#8a3020" stroke-width="1.5"/>' +
        '<text x="320" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#8a3020">2. INCENDIE &amp; PCS</text>' +
        '<text x="320" y="97" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• SSI en veille (0 dérangement)</text>' +
        '<text x="320" y="114" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Planifier, Briefer, Contrôler</text>' +
        '<text x="320" y="131" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Former (4 temps) &amp; RETEX</text>' +
        '<text x="320" y="148" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">• En crise : RESTER AU PCS</text>' +
        '<text x="320" y="178" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#8a3020">DÉCIDER · DÉLÉGUER · CONTRÔLER</text>' +

        '<rect x="432" y="54" width="184" height="142" fill="#e8f0e8" stroke="#2e6e3a" stroke-width="1.5"/>' +
        '<text x="524" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#2e6e3a">3. SECOURS &amp; PROTECTION</text>' +
        '<text x="524" y="97" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• SST/PSC équipe à jour</text>' +
        '<text x="524" y="114" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Trousse conforme &amp; DAE prêt</text>' +
        '<text x="524" y="131" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Relève RCP (toutes les 2 min)</text>' +
        '<text x="524" y="148" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Accueil SAMU &amp; Asepsie</text>' +
        '<text x="524" y="178" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#2e6e3a">PROTÉGER SON ÉQUIPE &amp; LE PUBLIC</text>' +
      '</svg>';

    var auditHtml = data.auditItems.map(function (it, i) {
      var ck = draft.auditChecks["a" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-mg-a="a' + i + '" ' + ck + '><span>' + it.label + '</span></label>';
    }).join("");

    var ordresHtml = data.ordresLitigieux.map(function (o, i) {
      var cur = draft.ordres["o" + i] || "";
      return (
        '<div class="tri-row" data-mg-o="' + i + '">' +
          '<div class="tri-quote"><strong>Demande ' + (i + 1) + ' (' + o.domaine + ') :</strong> « ' + o.enonce + ' »</div>' +
          '<div class="tri-btns">' +
            '<button type="button" class="tri-btn' + (cur === "refuser" ? " selected" : "") + '" data-v="refuser">✕ Refuser &amp; Recadrer (Illégal / Dangereux)</button>' +
            '<button type="button" class="tri-btn' + (cur === "executer" ? " selected" : "") + '" data-v="executer">✓ Exécuter la demande</button>' +
          '</div>' +
          '<div class="tri-feedback" id="mgo_fb_' + i + '"></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          (data.photo ? '<img id="mg1_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="Chef d\'équipe prise de poste PCS"><div id="mg1_svg" style="display:none;">' + svgMgmt + '</div>' : svgMgmt) +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Audit de prise de poste PCS &amp; Équipe (Sûreté · Incendie · Secours)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Cochez toutes les anomalies réelles que vous devez corriger immédiatement à la prise de poste (attention aux pratiques conformes) :</p>' +
        '<div class="check-grid">' + auditHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Responsabilité du chef d\'équipe face aux ordres illégaux (Art. 121-1 CP &amp; Art. 223-1 CP)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Un chef d\'équipe qui donne ou laisse exécuter un ordre manifestement illégal engage sa responsabilité pénale personnelle. Arbitrez ces 4 demandes :</p>' +
        ordresHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Entretien de recadrage constructif — Méthode DESC (Chap. 03 Sûreté &amp; Chap. 12 Incendie)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Votre agent <strong>Alpha 2</strong> est arrivé avec 15 minutes de retard, n\'a pas pris ses gants EPI dans son paquetage et a effectué ses 3 dernières rondes à horaires fixes (21h00, 00h00, 03h00). Rédigez votre entretien individuel de recadrage (calme, respectueux, sans humiliation) selon la méthode <strong>DESC</strong> :</p>' +
        '<div class="je-block"><div class="je-block-head">D — Décrire les faits observés (sans jugement personnel)</div>' +
          '<div class="field-group"><label>Faits précis et objectifs *</label>' +
          '<textarea id="mg_d" rows="2" placeholder="Ex : Alpha 2, je constate ce soir un retard de 15 minutes à la prise de poste, l\'absence de gants EPI et trois rondes réalisées à horaires fixes (21h, 00h, 03h)...">' + (draft.descD || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">E — Exprimer les conséquences (Sécurité de l\'équipe &amp; du site)</div>' +
          '<div class="field-group"><label>Impacts opérationnels (prévisibilité des rondes, risque infectieux/coupure, passation) *</label>' +
          '<textarea id="mg_e" rows="2" placeholder="Ex : Des rondes à horaires fixes nous rendent prévisibles pour un malfaiteur, l\'absence de gants vous expose en secours ou palpation et le retard pénalise la relève...">' + (draft.descE || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">S — Spécifier la solution attendue (Action concrète)</div>' +
          '<div class="field-group"><label>Mesures immédiates attendues *</label>' +
          '<textarea id="mg_s" rows="2" placeholder="Ex : Je vous remets immédiatement une paire de gants du PCS, nous planifions ensemble des horaires de rondes aléatoires dès ce soir et je vous demande d\'être présent 10 min avant la passation...">' + (draft.descS || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">C — Conclure (Suivi constructif et cadre disciplinaire si récidive)</div>' +
          '<div class="field-group"><label>Issue positive et cadre hiérarchique *</label>' +
          '<textarea id="mg_c" rows="2" placeholder="Ex : Si ces points sont corrigés dès cette vacation, nous en restons à cet échange oral et je vous accompagne. En cas de récidive, je devrai rédiger un compte rendu à la hiérarchie...">' + (draft.descC || "") + '</textarea></div></div>' +

        '<button type="button" class="btn btn-primary" id="btn-check-mg1" style="margin-top:10px;">Valider la prise de poste &amp; le recadrage DESC</button>' +
        '<div id="mg1-fb" style="margin-top:12px;"></div>' +
        '<div id="mg1-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="mg1-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("mgmtPrisePoste", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-mg1">← Briefing Chef d\'équipe</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-mg1" disabled>Passer à l\'étape 2 : Former &amp; Piloter une crise au PCS →</button>' +
      '</div>';

    var im = document.getElementById("mg1_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("mg1_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-mg1");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-mg-a]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.auditChecks[cb.getAttribute("data-mg-a")] = cb.checked;
        ctx.runner.saveDraft("mgmtPrisePoste", draft);
      });
    });

    document.querySelectorAll("[data-mg-o]").forEach(function (row) {
      var idx = row.getAttribute("data-mg-o");
      row.querySelectorAll(".tri-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          row.querySelectorAll(".tri-btn").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          draft.ordres["o" + idx] = btn.getAttribute("data-v");
          ctx.runner.saveDraft("mgmtPrisePoste", draft);
        });
      });
    });

    [["mg_d", "descD"], ["mg_e", "descE"], ["mg_s", "descS"], ["mg_c", "descC"]].forEach(function (p) {
      var el = document.getElementById(p[0]);
      el.addEventListener("input", function () { draft[p[1]] = el.value; ctx.runner.saveDraft("mgmtPrisePoste", draft); });
    });

    var corrZone = document.getElementById("mg1-compare-zone");
    var corrPanel = document.getElementById("mg1-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-mg1").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var goodA = 0, expA = 0;
      data.auditItems.forEach(function (it, i) {
        var ck = Boolean(draft.auditChecks["a" + i]);
        if (it.anomalie) { expA++; if (ck) goodA++; }
        else if (ck) errors.push("Élément en réalité conforme coché comme anomalie : " + it.label);
      });
      if (goodA < expA) errors.push("Repérez toutes les anomalies de prise de poste (" + goodA + "/" + expA + ").");

      data.ordresLitigieux.forEach(function (o, i) {
        var val = draft.ordres["o" + i];
        var ofb = document.getElementById("mgo_fb_" + i);
        if (!val) {
          ofb.innerHTML = '<span style="color:var(--orange);">Arbitrage manquant.</span>';
          errors.push("Arbitrez la demande " + (i + 1) + ".");
        } else if (val === o.attendu) {
          ofb.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + o.explication + '</span>';
        } else {
          ofb.innerHTML = '<span style="color:var(--red);font-weight:700;">⚠ VETO JURIDIQUE / SÉCURITÉ : ' + o.explication + '</span>';
          if (o.critique) veto = o.explication;
          else errors.push(o.explication);
        }
      });

      if ((draft.descD || "").trim().length < 20) errors.push("Complétez le D (Décrire) de votre entretien DESC.");
      if ((draft.descE || "").trim().length < 20) errors.push("Complétez le E (Exprimer) de votre entretien DESC.");
      if ((draft.descS || "").trim().length < 20) errors.push("Complétez le S (Spécifier) de votre entretien DESC.");
      if ((draft.descC || "").trim().length < 20) errors.push("Complétez le C (Conclure) de votre entretien DESC.");

      var allD = (draft.descD + " " + draft.descE + " " + draft.descS + " " + draft.descC).toLowerCase();
      if (/\b(nul|incomp[eé]tent|idiot|incapable|vir[eé])\b/.test(allD)) {
        errors.push("Restez factuel et constructif dans votre recadrage DESC : jamais d'attaque personnelle ni d'humiliation.");
      }

      var fb = document.getElementById("mg1-fb");
      if (veto) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ORDRE ILLÉGAL / DANGEREUX ACCEPTÉ (VETO) :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Audit de prise de poste, contrôle de légalité et recadrage DESC validés !</strong> Consultez les corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("mgmtPrisePoste", draft);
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

    ctx.runner.bindSelfEvalBox("mgmtPrisePoste", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-mg1").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
