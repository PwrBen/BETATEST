window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepPerimetreEvacuation = {
  render: function (ctx) {
    var data = ctx.runner.guide.perimetreEvacuation;
    var draft = ctx.runner.moduleState.brouillons.perimetreEvacuation || {
      rayon: 100,
      zones: {},
      ordre: {},
      attitudes: {},
      planAction: "",
      validated: false
    };

    var radiusBtns = [30, 60, 100, 150, 200].map(function (r) {
      return '<button type="button" class="radius-btn' + (draft.rayon === r ? " active" : "") + '" data-rad="' + r + '">' + r + ' m</button>';
    }).join("");

    var zonesHtml = data.zonesACocher.map(function (z, i) {
      var ck = draft.zones["z" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-pe-zone="z' + i + '" ' + ck + '><span><strong>' + z.label + '</strong> — ' + z.detail + '</span></label>';
    }).join("");

    var orderRows = data.sequenceActions.map(function (a, i) {
      var sv = draft.ordre["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="pe_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + a.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + a.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    var attHtml = data.attitudesSecurite.map(function (a, i) {
      var chosen = draft.attitudes["a" + i] || "";
      return (
        '<div class="tri-row" data-att="' + i + '">' +
          '<div class="tri-quote">' + a.enonce + '</div>' +
          '<div class="tri-btns">' +
            '<button type="button" class="tri-btn' + (chosen === "oui" ? " selected" : "") + '" data-v="oui">À faire</button>' +
            '<button type="button" class="tri-btn' + (chosen === "non" ? " selected" : "") + '" data-v="non">Interdit</button>' +
          '</div>' +
          '<div class="tri-feedback" id="pe_att_fb_' + i + '"></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Plan à l\'échelle du Lycée François Arago — Périmètre de sécurité</h3>' +
        '<div class="plan-toolbar">' +
          '<span style="font-size:13px;color:var(--text-muted);">Testez et sélectionnez le rayon du périmètre de sécurité autour du CDI (Salle 104) :</span>' +
          '<div class="radius-btns">' + radiusBtns + '</div>' +
        '</div>' +
        '<div class="plan-svg-wrap" id="plan-svg-box"></div>' +
        '<p style="font-size:13px;font-weight:600;margin-bottom:8px;">Cochez toutes les zones et publics devant être isolés / évacués dans un périmètre réglementaire (100 m minimum, extensible à 200 m) :</p>' +
        '<div class="check-grid">' + zonesHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Séquence réglementaire &amp; attitudes de sécurité</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Remettez les 4 phases de la procédure dans l\'ordre exact :</p>' +
        orderRows +
        '<p style="font-size:13px;font-weight:600;margin:16px 0 8px;">Attitudes de sécurité face au risque explosif :</p>' +
        attHtml +
        '<div class="field-group" style="margin-top:14px;">' +
          '<label>Votre synthèse opérationnelle (ordre des actions + effectif estimé à évacuer) *</label>' +
          '<textarea id="pe_plan_action" rows="3" placeholder="Ex : 1) J\'isole sans toucher le colis, je fais reculer les 3 élèves du couloir, 2) Je m\'éloigne à >100m pour alerter le 17 et la direction, 3) Évacuation CDI (29 pers.), salle des profs (5)...">' + (draft.planAction || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-pe" style="margin-top:12px;">Valider mon dispositif de mise en sécurité</button>' +
        '<div id="pe-fb" style="margin-top:12px;"></div>' +
        '<div id="pe-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="pe-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("perimetreEvacuation", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-pe">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-pe" disabled>Passer au Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-pe");

    function updateNext() {
      btnNext.disabled = !(draft.validated && selfEvalDone);
    }

    // Rendu SVG interactif à l'échelle (1 m = 2.0 px, centre colis x=200, y=185)
    function renderPlanSVG(rayon) {
      var px = rayon * 1.9;
      var circleCol = rayon < 100 ? "#c53030" : (rayon === 100 ? "#2e6e3a" : "#1e5bdc");
      var fillCol = rayon < 100 ? "rgba(197,48,48,0.14)" : (rayon === 100 ? "rgba(46,110,58,0.13)" : "rgba(30,91,220,0.12)");
      var statusTxt = rayon < 100
        ? "⚠ Rayon " + rayon + " m INSUFFISANT (minimum réglementaire : 100 m)"
        : "✓ Périmètre de " + rayon + " m conforme (100 à 200 m selon indications police)";

      document.getElementById("plan-svg-box").innerHTML =
        '<svg viewBox="0 0 700 370" xmlns="http://www.w3.org/2000/svg">' +
          '<rect x="0" y="0" width="700" height="370" fill="#f7f5f0"/>' +
          // Bâtiment principal (CDI, couloir, salle profs, admin)
          '<rect x="60" y="95" width="260" height="175" fill="#e6e2d8" stroke="#444" stroke-width="1.5"/>' +
          '<text x="70" y="114" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1a1a1a">BÂTIMENT PRINCIPAL (RDC + ÉTAGES SUP.)</text>' +
          // CDI
          '<rect x="135" y="130" width="110" height="90" fill="#ffffff" stroke="#555" stroke-width="1"/>' +
          '<text x="190" y="165" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1a1a1a">CDI (Salle 104)</text>' +
          '<text x="190" y="182" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#555">28 élèves + 1 prof</text>' +
          // Sanitaires / couloir 15m
          '<rect x="75" y="140" width="52" height="55" fill="#fdf2e9" stroke="#8a5a20" stroke-width="1"/>' +
          '<text x="101" y="164" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="700" fill="#8a5a20">Sanitaires</text>' +
          '<text x="101" y="177" text-anchor="middle" font-family="Barlow,sans-serif" font-size="9" fill="#555">15 m (3 él.)</text>' +
          // Salle des profs 20m
          '<rect x="252" y="140" width="60" height="70" fill="#fdf2e9" stroke="#8a5a20" stroke-width="1"/>' +
          '<text x="282" y="168" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="700" fill="#8a5a20">Salle profs</text>' +
          '<text x="282" y="182" text-anchor="middle" font-family="Barlow,sans-serif" font-size="9" fill="#555">20 m (5 ens.)</text>' +
          // Administration 45m
          '<rect x="75" y="228" width="160" height="34" fill="#edf2f7" stroke="#4a5568" stroke-width="1"/>' +
          '<text x="155" y="249" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#2d3748">Administration / Vie scolaire (~45 m)</text>' +
          // Bâtiment adjacent 90m
          '<rect x="335" y="45" width="135" height="90" fill="#e6e2d8" stroke="#444" stroke-width="1.5"/>' +
          '<text x="402" y="84" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1a1a1a">BÂTIMENT B (Adjacent)</text>' +
          '<text x="402" y="100" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#555">~90 m · Salles de cours</text>' +
          // Cour centrale 120m
          '<rect x="365" y="170" width="165" height="120" fill="#eef6ee" stroke="#2e6e3a" stroke-width="1.5" stroke-dasharray="5,4"/>' +
          '<text x="447" y="218" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#2e6e3a">COUR CENTRALE</text>' +
          '<text x="447" y="236" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#2e6e3a">120 m du colis</text>' +
          '<text x="447" y="252" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#555">Zone appel 17 / Repli</text>' +
          // Portail / Avenue de l'Europe 165m
          '<rect x="555" y="150" width="125" height="140" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>' +
          '<text x="617" y="206" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1e293b">PORTAIL PRINCIPAL</text>' +
          '<text x="617" y="224" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#475569">~165 m</text>' +
          '<text x="617" y="240" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#475569">36 av. de l\'Europe</text>' +
          // Cercle de périmètre
          '<circle cx="190" cy="212" r="' + px + '" fill="' + fillCol + '" stroke="' + circleCol + '" stroke-width="2.5" stroke-dasharray="8,5"/>' +
          // Point du colis suspect
          '<circle cx="190" cy="212" r="9" fill="#c53030" stroke="#fff" stroke-width="2"/>' +
          '<text x="190" y="216" text-anchor="middle" font-family="Arial" font-size="11" font-weight="bold" fill="#fff">!</text>' +
          '<text x="190" y="200" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#c53030">COLIS SUSPECT</text>' +
          // Échelle graphique
          '<line x1="20" y1="345" x2="210" y2="345" stroke="#1a1a1a" stroke-width="2.5"/>' +
          '<line x1="20" y1="339" x2="20" y2="351" stroke="#1a1a1a" stroke-width="2"/>' +
          '<line x1="115" y1="341" x2="115" y2="349" stroke="#1a1a1a" stroke-width="1.5"/>' +
          '<line x1="210" y1="339" x2="210" y2="351" stroke="#1a1a1a" stroke-width="2"/>' +
          '<text x="20" y="335" font-family="Barlow Condensed,sans-serif" font-size="11" fill="#1a1a1a">0 m</text>' +
          '<text x="108" y="335" font-family="Barlow Condensed,sans-serif" font-size="11" fill="#1a1a1a">50 m</text>' +
          '<text x="198" y="335" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#1a1a1a">100 m</text>' +
          // Bandeau statut
          '<rect x="245" y="328" width="435" height="28" fill="#1a1a1a"/>' +
          '<text x="462" y="346" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#fff">' + statusTxt + '</text>' +
        '</svg>';
    }

    renderPlanSVG(draft.rayon);

    document.querySelectorAll("[data-rad]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.rayon = Number(btn.getAttribute("data-rad"));
        document.querySelectorAll("[data-rad]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        renderPlanSVG(draft.rayon);
        ctx.runner.saveDraft("perimetreEvacuation", draft);
      });
    });

    document.querySelectorAll("[data-pe-zone]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.zones[cb.getAttribute("data-pe-zone")] = cb.checked;
        ctx.runner.saveDraft("perimetreEvacuation", draft);
      });
    });

    data.sequenceActions.forEach(function (_, i) {
      var sel = document.getElementById("pe_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordre["o" + i] = sel.value;
        ctx.runner.saveDraft("perimetreEvacuation", draft);
      });
    });

    document.querySelectorAll("[data-att]").forEach(function (row) {
      var idx = row.getAttribute("data-att");
      row.querySelectorAll(".tri-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          row.querySelectorAll(".tri-btn").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          draft.attitudes["a" + idx] = btn.getAttribute("data-v");
          ctx.runner.saveDraft("perimetreEvacuation", draft);
        });
      });
    });

    var pa = document.getElementById("pe_plan_action");
    pa.addEventListener("input", function () {
      draft.planAction = pa.value;
      ctx.runner.saveDraft("perimetreEvacuation", draft);
    });

    var corrZone = document.getElementById("pe-compare-zone");
    var corrPanel = document.getElementById("pe-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-check-pe").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      if (draft.rayon < 100) {
        errors.push("Périmètre insuffisant (" + draft.rayon + " m) : la procédure impose 100 m minimum (extensible à 200 m selon la police).");
      }

      var missingZones = [];
      data.zonesACocher.forEach(function (z, i) {
        if (z.obligatoire && !draft.zones["z" + i]) missingZones.push(z.label);
      });
      if (missingZones.length > 0) {
        errors.push("Zones prioritaires oubliées : " + missingZones.join(", ") + ".");
      }

      var ordOk = true;
      data.sequenceActions.forEach(function (a, i) {
        if (Number(draft.ordre["o" + i] || 0) !== a.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Ordre de la procédure incorrect : la séquence réglementaire est 1) ISOLER → 2) ALERTER → 3) ÉVACUER → 4) ATTENDRE.");
      }

      data.attitudesSecurite.forEach(function (a, i) {
        var val = draft.attitudes["a" + i];
        var fbA = document.getElementById("pe_att_fb_" + i);
        if (!val) {
          errors.push("Positionnez toutes les attitudes de sécurité.");
          return;
        }
        if (val === a.attendu) {
          fbA.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + a.explication + '</span>';
        } else {
          fbA.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ Danger — ' + a.explication + '</span>';
          if (a.critique) veto = a.explication;
          else errors.push(a.explication);
        }
      });

      if ((draft.planAction || "").trim().length < 30) {
        errors.push("Rédigez une courte synthèse de votre plan d'action (min. 30 caractères).");
      }

      var fb = document.getElementById("pe-fb");
      if (veto) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ CONSIGNE DE SÉCURITÉ CRITIQUE :</strong> ' + veto + ' Corrigez vos choix ci-dessus.</div>';
        return;
      }
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Dispositif d\'isolement et d\'évacuation validé !</strong> Comparez votre stratégie aux corrigés Maîtrise et Expert ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("perimetreEvacuation", draft);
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

    ctx.runner.bindSelfEvalBox("perimetreEvacuation", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-pe").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
