window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSecoursRcpDae = {
  render: function (ctx) {
    var data = ctx.runner.guide.secoursRcpDae;
    var draft = ctx.runner.moduleState.brouillons.secoursRcpDae || {
      cycle: "",
      profondeur: "",
      frequence: "",
      zoneMains: "",
      ordreDae: {},
      precautions: {},
      messageRappel15: "",
      validated: false
    };

    var svgDae =
      '<svg viewBox="0 0 640 245" xmlns="http://www.w3.org/2000/svg" style="max-width:620px;">' +
        '<rect width="640" height="245" fill="#faf8f4"/>' +
        '<rect x="10" y="10" width="620" height="225" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="620" height="30" fill="#2e6e3a"/>' +
        '<text x="320" y="30" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">ARRÊT CARDIAQUE ADULTE — RCP (30 / 2) &amp; POSITIONNEMENT DES ÉLECTRODES DU DAE</text>' +
        // Schéma torse à gauche
        '<g transform="translate(26,52)">' +
          '<rect x="0" y="0" width="230" height="170" fill="#f1f5f9" stroke="#94a3b8"/>' +
          '<ellipse cx="115" cy="24" rx="18" ry="18" fill="#cbd5e1" stroke="#475569"/>' +
          '<path d="M58,48 Q115,40 172,48 L164,158 L66,158 Z" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
          // Zone mains RCP
          '<circle cx="115" cy="96" r="15" fill="#dc2626" opacity="0.28" stroke="#dc2626" stroke-width="2" stroke-dasharray="3,2"/>' +
          '<text x="115" y="100" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="700" fill="#991b1b">RCP</text>' +
          // Électrode 1 : sous clavicule droite (gauche du schéma vu de face)
          '<rect x="66" y="56" width="32" height="24" rx="3" fill="#2e6e3a" stroke="#14532d"/>' +
          '<text x="82" y="72" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="700" fill="#fff">E1</text>' +
          // Électrode 2 : sous aisselle gauche (droite du schéma vu de face)
          '<rect x="136" y="108" width="26" height="36" rx="3" fill="#2e6e3a" stroke="#14532d"/>' +
          '<text x="149" y="130" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="700" fill="#fff">E2</text>' +
          '<text x="115" y="166" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="10.5" font-weight="700" fill="#1e293b">E1 : Sous clavicule D · E2 : Sous aisselle G</text>' +
        '</g>' +
        // Paramètres à droite
        '<rect x="274" y="52" width="342" height="78" fill="#f5e8e5" stroke="#8a3020"/>' +
        '<text x="286" y="72" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#8a3020">PARAMÈTRES RCP ADULTE (PLAN DUR)</text>' +
        '<text x="286" y="90" font-family="Barlow,sans-serif" font-size="11.5" fill="#1a1a1a">• Alternance : 30 compressions / 2 insufflations</text>' +
        '<text x="286" y="106" font-family="Barlow,sans-serif" font-size="11.5" fill="#1a1a1a">• Profondeur : 5 à 6 cm · Fréquence : 100 à 120 / min</text>' +
        '<text x="286" y="122" font-family="Barlow,sans-serif" font-size="11" fill="#475569">• Si bouche-à-bouche impossible : compressions continues</text>' +

        '<rect x="274" y="140" width="342" height="82" fill="#e8f0e8" stroke="#2e6e3a"/>' +
        '<text x="286" y="160" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#2e6e3a">RÈGLES D\'OR DU DAE</text>' +
        '<text x="286" y="178" font-family="Barlow,sans-serif" font-size="11.5" fill="#1a1a1a">• Peau nue &amp; sèche · Hors métal · 8 cm du pacemaker</text>' +
        '<text x="286" y="194" font-family="Barlow,sans-serif" font-size="11.5" fill="#1a1a1a">• « Écartez-vous ! » pendant l\'analyse et le choc</text>' +
        '<text x="286" y="210" font-family="Barlow,sans-serif" font-size="11.5" font-weight="700" fill="#1a4a22">• REPRENDRE LA RCP IMMÉDIATEMENT APRÈS LE CHOC</text>' +
      '</svg>';

    var daeRows = data.etapesDae.map(function (e, i) {
      var sv = draft.ordreDae["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="rd_ord_' + i + '">' +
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

    var precHtml = data.precautionsDae.map(function (p, i) {
      var cur = draft.precautions["p" + i] || "";
      var opts = '<option value="">Choisir la précaution adaptée…</option>' + data.precautionsOptions.map(function (o) {
        return '<option value="' + o.id + '"' + (cur === o.id ? ' selected' : '') + '>' + o.label + '</option>';
      }).join("");
      return (
        '<div class="fire-match-card">' +
          '<strong>Cas ' + (i + 1) + ' — ' + p.situation + '</strong>' +
          '<div style="margin-top:6px;"><select class="fire-select" data-rd-p="' + i + '">' + opts + '</select></div>' +
          '<div id="rd_pfb_' + i + '" style="margin-top:6px;font-size:12.5px;"></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          (data.photo ? '<img id="rd_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="RCP et DAE"><div id="rd_svg" style="display:none;">' + svgDae + '</div>' : svgDae) +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Paramètres techniques de la RCP Adulte (Chap. 11)</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Cycle Compressions / Insufflations (Adulte) *</label>' +
            '<select id="rd_cycle" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="30_2"' + (draft.cycle === "30_2" ? " selected" : "") + '>30 compressions / 2 insufflations</option>' +
              '<option value="15_2"' + (draft.cycle === "15_2" ? " selected" : "") + '>15 compressions / 2 insufflations</option>' +
              '<option value="5_1"' + (draft.cycle === "5_1" ? " selected" : "") + '>5 compressions / 1 insufflation</option>' +
            '</select></div>' +
          '<div class="field-group"><label>Profondeur d\'enfoncement (Adulte) *</label>' +
            '<select id="rd_prof" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="2_3"' + (draft.profondeur === "2_3" ? " selected" : "") + '>2 à 3 cm</option>' +
              '<option value="5_6"' + (draft.profondeur === "5_6" ? " selected" : "") + '>5 à 6 cm (sans dépasser 6 cm)</option>' +
              '<option value="9_10"' + (draft.profondeur === "9_10" ? " selected" : "") + '>9 à 10 cm</option>' +
            '</select></div>' +
          '<div class="field-group"><label>Fréquence des compressions *</label>' +
            '<select id="rd_freq" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="60_80"' + (draft.frequence === "60_80" ? " selected" : "") + '>60 à 80 compressions / minute</option>' +
              '<option value="100_120"' + (draft.frequence === "100_120" ? " selected" : "") + '>100 à 120 compressions / minute</option>' +
              '<option value="150_180"' + (draft.frequence === "150_180" ? " selected" : "") + '>150 à 180 compressions / minute</option>' +
            '</select></div>' +
          '<div class="field-group"><label>Emplacement exact du talon de la main *</label>' +
            '<select id="rd_zone" class="fire-select">' +
              '<option value="">Sélectionner…</option>' +
              '<option value="sternum"' + (draft.zoneMains === "sternum" ? " selected" : "") + '>Au centre de la poitrine, sur la moitié inférieure du sternum (doigts relevés)</option>' +
              '<option value="gauche"' + (draft.zoneMains === "gauche" ? " selected" : "") + '>Sur les côtes gauches au-dessus du cœur</option>' +
              '<option value="ventre"' + (draft.zoneMains === "ventre" ? " selected" : "") + '>Au creux de l\'estomac au-dessus du nombril</option>' +
            '</select></div>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Protocole de mise en œuvre du DAE (5 étapes) &amp; 4 Précautions de sécurité</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Ordonnez les 5 étapes d\'utilisation du Défibrillateur Automatisé Externe :</p>' +
        daeRows +
        '<p style="font-size:13px;font-weight:600;margin:16px 0 8px;">Associez la bonne précaution de sécurité à chaque situation particulière du DAE :</p>' +
        precHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Nouvel appel au 15 (Aggravation) &amp; Mission du témoin (DAE + Accueil secours)</h3>' +
        '<div class="field-group">' +
          '<label>Rédigez le message du NOUVEL appel au 15 (ou consigne au témoin en haut-parleur) pour signaler que la victime en PLS ne respire plus, que vous débutez la RCP 30/2, qu\'un DAE est en cours d\'acheminement et que l\'accueil des secours est assuré *</label>' +
          '<textarea id="rd_msg15" rows="3" placeholder="Ex : Bonjour, je vous rappelle concernant M. Bernard (58 ans) au hall d\'accueil du [site]. Son état vient de s\'aggraver à 14h16 : il ne respire plus (arrêt cardiaque). Je l\'ai remis sur le dos sur plan dur, je débute immédiatement la RCP 30/2 et le témoin va chercher le DAE puis ira accueillir votre équipe à l\'entrée principale...">' + (draft.messageRappel15 || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-rd" style="margin-top:12px;">Valider la RCP, le DAE &amp; le rappel au 15</button>' +
        '<div id="rd-global-fb" style="margin-top:12px;"></div>' +
        '<div id="rd-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="rd-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("secoursRcpDae", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-rd">← Étape 1 : Malaise &amp; PLS</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-rd" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var im = document.getElementById("rd_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("rd_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-rd");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    [["rd_cycle", "cycle"], ["rd_prof", "profondeur"], ["rd_freq", "frequence"], ["rd_zone", "zoneMains"], ["rd_msg15", "messageRappel15"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("secoursRcpDae", draft); });
      el.addEventListener("change", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("secoursRcpDae", draft); });
    });

    data.etapesDae.forEach(function (_, i) {
      var sel = document.getElementById("rd_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordreDae["o" + i] = sel.value;
        ctx.runner.saveDraft("secoursRcpDae", draft);
      });
    });

    document.querySelectorAll("[data-rd-p]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        draft.precautions["p" + sel.getAttribute("data-rd-p")] = sel.value;
        ctx.runner.saveDraft("secoursRcpDae", draft);
      });
    });

    var corrZone = document.getElementById("rd-compare-zone");
    var corrPanel = document.getElementById("rd-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-rd").addEventListener("click", function () {
      var errors = [];
      if (draft.cycle !== "30_2") errors.push("Cycle adulte inexact : 30 compressions pour 2 insufflations (15/2 concerne l'enfant/nourrisson).");
      if (draft.profondeur !== "5_6") errors.push("Profondeur adulte inexacte : 5 à 6 cm (sans dépasser 6 cm).");
      if (draft.frequence !== "100_120") errors.push("Fréquence inexacte : 100 à 120 compressions par minute.");
      if (draft.zoneMains !== "sternum") errors.push("Position des mains inexacte : au centre de la poitrine, sur la moitié inférieure du sternum, doigts relevés.");

      var ordOk = true;
      data.etapesDae.forEach(function (e, i) {
        if (Number(draft.ordreDae["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez l'ordre des 5 étapes du DAE : 1) Allumer & écouter → 2) Dénuder/sécher la poitrine → 3) Coller les 2 électrodes → 4) S'écarter pendant analyse et choc → 5) Reprendre immédiatement les 30 compressions.");
      }

      data.precautionsDae.forEach(function (p, i) {
        var val = draft.precautions["p" + i];
        var fbP = document.getElementById("rd_pfb_" + i);
        if (!val) {
          fbP.innerHTML = '<span style="color:var(--orange);">Non renseigné.</span>';
          errors.push("Précaution DAE manquante : " + p.situation);
        } else if (val === p.attendu) {
          fbP.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + p.explication + '</span>';
        } else {
          fbP.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ À corriger — ' + p.explication + '</span>';
          errors.push("Erreur précaution DAE : " + p.situation);
        }
      });

      var m15 = (draft.messageRappel15 || "").toLowerCase();
      if (m15.length < 45 || !/(respire plus|arr[êe]t|aggrav)/.test(m15) || !/(rcp|massage|30|compression)/.test(m15) || !/(dae|d[eé]fibrillateur)/.test(m15)) {
        errors.push("Votre message de rappel au 15 doit signaler explicitement l'aggravation (ne respire plus / arrêt cardiaque), le début de la RCP et la recherche/pose du DAE.");
      }

      var gfb = document.getElementById("rd-global-fb");
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Protocole RCP Adulte, mise en œuvre sécurisée du DAE et rappel au 15 validés !</strong> Vous êtes prêt pour l\'aventure complète en Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("secoursRcpDae", draft);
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

    ctx.runner.bindSelfEvalBox("secoursRcpDae", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-rd").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
