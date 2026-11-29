window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepVehiculeId = {
  render: function (ctx) {
    var data = ctx.runner.guide.vehiculeId;
    var draft = ctx.runner.moduleState.brouillons.vehiculeId || {
      plaque: "",
      marque: "",
      couleur: "",
      autorise: "",
      suspect: "",
      elementsSuspects: "",
      messageChef: "",
      validated: false
    };

    var fallbackSvg =
      '<svg viewBox="0 0 640 280" xmlns="http://www.w3.org/2000/svg" style="max-width:600px;">' +
        '<rect width="640" height="280" fill="#eef1f5"/>' +
        '<rect x="0" y="195" width="640" height="85" fill="#4a5058"/>' +
        // Zébras stationnement interdit
        '<g stroke="#f6c431" stroke-width="6" opacity="0.85">' +
          '<line x1="30" y1="265" x2="90" y2="205"/><line x1="80" y1="265" x2="140" y2="205"/>' +
          '<line x1="130" y1="265" x2="190" y2="205"/><line x1="450" y1="265" x2="510" y2="205"/>' +
          '<line x1="500" y1="265" x2="560" y2="205"/><line x1="550" y1="265" x2="610" y2="205"/>' +
        '</g>' +
        // Façade entrée principale
        '<rect x="40" y="25" width="560" height="170" fill="#d8dde4" stroke="#8a94a2" stroke-width="1.5"/>' +
        '<rect x="210" y="85" width="220" height="110" fill="#9fb6cc" stroke="#475569" stroke-width="2"/>' +
        '<rect x="225" y="42" width="190" height="28" fill="#1a1a1a"/>' +
        '<text x="320" y="61" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">ENTRÉE PRINCIPALE · ACCÈS INTERDIT AU STATIONNEMENT</text>' +
        // Voiture gris clair (Renault Mégane)
        '<path d="M165 198 L195 148 Q210 132 240 130 L395 130 Q428 132 448 152 L485 198 Z" fill="#b8c0c8" stroke="#334155" stroke-width="2"/>' +
        '<path d="M210 152 L238 137 L390 137 L424 156 L424 172 L210 172 Z" fill="#dbe7f3" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="317" y="160" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#475569">Habitacle vide · Aucun objet suspect visible</text>' +
        '<rect x="152" y="176" width="336" height="44" rx="8" fill="#9aa4b0" stroke="#334155" stroke-width="2"/>' +
        // Phares
        '<rect x="164" y="185" width="36" height="14" rx="4" fill="#fef9c3" stroke="#64748b"/>' +
        '<rect x="440" y="185" width="36" height="14" rx="4" fill="#fef9c3" stroke="#64748b"/>' +
        // Losange Renault stylisé
        '<polygon points="320,179 328,191 320,203 312,191" fill="#1e293b"/>' +
        '<text x="320" y="124" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1e293b">VÉHICULE 1 — RENAULT MÉGANE (GRIS CLAIR)</text>' +
        // Plaque d'immatriculation française
        '<rect x="255" y="205" width="130" height="24" rx="3" fill="#ffffff" stroke="#111" stroke-width="1.5"/>' +
        '<rect x="255" y="205" width="16" height="24" rx="2" fill="#1e40af"/>' +
        '<text x="263" y="222" text-anchor="middle" font-family="Arial" font-size="9" font-weight="bold" fill="#fff">F</text>' +
        '<text x="328" y="222" text-anchor="middle" font-family="Barlow Condensed,monospace" font-size="16" font-weight="700" fill="#111">CD-418-KP</text>' +
        // Roues
        '<circle cx="215" cy="224" r="20" fill="#1f2937"/><circle cx="215" cy="224" r="9" fill="#9ca3af"/>' +
        '<circle cx="425" cy="224" r="20" fill="#1f2937"/><circle cx="425" cy="224" r="9" fill="#9ca3af"/>' +
      '</svg>';

    var imgSources = data.imageSources || [];
    var visualInner = imgSources.length > 0
      ? '<img id="v1-photo" src="' + ctx.runner.modulePath + imgSources[0] + '" alt="Véhicule 1 observé">' +
        '<div id="v1-svg-fallback" style="display:none;">' + fallbackSvg + '</div>'
      : fallbackSvg;

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          visualInner +
          '<p style="font-size:12px;color:var(--text-muted);margin-top:8px;">' + data.legendeVisuel + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Consultation de la Liste blanche des véhicules autorisés (20 véhicules)</h3>' +
        '<input type="text" class="whitelist-search" id="wl-search" placeholder="🔎 Rechercher dans la liste blanche par plaque, marque ou couleur…">' +
        '<div class="ref-table-wrap">' +
          '<table class="ref-table"><thead><tr><th>Marque</th><th>Modèle</th><th>Couleur</th><th>Immatriculation</th></tr></thead><tbody id="wl-tbody"></tbody></table>' +
        '</div>' +
        '<div id="wl-count" style="font-size:12px;color:var(--text-muted);"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Relevé d\'identification &amp; Message au chef de poste</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Plaque d\'immatriculation *</label><input type="text" id="v1_plaque" value="' + (draft.plaque || "").replace(/"/g, "&quot;") + '" placeholder="Format : AA-123-BB"></div>' +
          '<div class="field-group"><label>Marque (et modèle si visible) *</label><input type="text" id="v1_marque" value="' + (draft.marque || "").replace(/"/g, "&quot;") + '" placeholder="Saisissez la marque et le modèle observés..."></div>' +
          '<div class="field-group"><label>Couleur *</label><input type="text" id="v1_couleur" value="' + (draft.couleur || "").replace(/"/g, "&quot;") + '" placeholder="Indiquez la couleur observée..."></div>' +
        '</div>' +

        '<p style="font-size:13px;font-weight:600;margin:10px 0 6px;">Le véhicule figure-t-il sur la liste blanche des véhicules autorisés ?</p>' +
        '<div class="decision-pills">' +
          '<button type="button" class="decision-pill' + (draft.autorise === "non" ? " active" : "") + '" data-v1-aut="non">Non autorisé (absent de la liste blanche)</button>' +
          '<button type="button" class="decision-pill' + (draft.autorise === "oui" ? " active" : "") + '" data-v1-aut="oui">Autorisé (présent sur la liste blanche)</button>' +
        '</div>' +

        '<p style="font-size:13px;font-weight:600;margin:12px 0 6px;">Observez-vous des éléments suspects à bord ou autour du véhicule (colis, fils apparents, odeur) ?</p>' +
        '<div class="decision-pills">' +
          '<button type="button" class="decision-pill' + (draft.suspect === "non" ? " active" : "") + '" data-v1-sus="non">Aucun élément suspect — Véhicule simplement gênant</button>' +
          '<button type="button" class="decision-pill' + (draft.suspect === "oui" ? " active" : "") + '" data-v1-sus="oui">Élément(s) suspect(s) détecté(s)</button>' +
        '</div>' +

        '<div class="field-group" style="margin-top:10px;">' +
          '<label>Message radio / compte rendu au chef de poste *</label>' +
          '<textarea id="v1_msg" rows="3" placeholder="Rédigez votre compte rendu radio réglementaire au chef de poste (indicatifs, localisation, véhicule relevé, vérification liste blanche, suite)...">' + (draft.messageChef || "") + '</textarea>' +
        '</div>' +

        '<button type="button" class="btn btn-primary" id="btn-check-v1" style="margin-top:12px;">Vérifier mon relevé &amp; comparer aux corrigés</button>' +
        '<div id="v1-fb" style="margin-top:12px;"></div>' +
        '<div id="v1-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="v1-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("vehiculeId", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-v1">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-v1" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    // Gestion image locale avec fallback vers 2e source puis SVG
    var photoEl = document.getElementById("v1-photo");
    if (photoEl) {
      var tryIdx = 0;
      photoEl.addEventListener("error", function () {
        tryIdx++;
        if (tryIdx < imgSources.length) {
          photoEl.src = ctx.runner.modulePath + imgSources[tryIdx];
        } else {
          photoEl.style.display = "none";
          var fbSvg = document.getElementById("v1-svg-fallback");
          if (fbSvg) fbSvg.style.display = "block";
        }
      });
    }

    // Liste blanche filtrable
    var tbody = document.getElementById("wl-tbody");
    var wlCount = document.getElementById("wl-count");
    function renderWL(q) {
      var term = (q || "").trim().toLowerCase();
      var rows = data.listeBlanche.filter(function (v) {
        if (!term) return true;
        return (v.marque + " " + v.modele + " " + v.couleur + " " + v.plaque).toLowerCase().indexOf(term) !== -1;
      });
      tbody.innerHTML = rows.length > 0
        ? rows.map(function (v) {
            return '<tr><td><strong>' + v.marque + '</strong></td><td>' + v.modele + '</td><td>' + v.couleur + '</td><td><span class="plate-chip">' + v.plaque + '</span></td></tr>';
          }).join("")
        : '<tr><td colspan="4" style="text-align:center;color:var(--red);font-weight:600;">Aucun véhicule correspondant dans la liste blanche → Véhicule NON autorisé.</td></tr>';
      wlCount.textContent = rows.length + " / " + data.listeBlanche.length + " véhicule(s) affiché(s).";
    }
    renderWL("");
    document.getElementById("wl-search").addEventListener("input", function (e) { renderWL(e.target.value); });

    // Bind champs
    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-v1");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    [["v1_plaque", "plaque"], ["v1_marque", "marque"], ["v1_couleur", "couleur"], ["v1_msg", "messageChef"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("vehiculeId", draft);
      });
    });

    document.querySelectorAll("[data-v1-aut]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.autorise = btn.getAttribute("data-v1-aut");
        document.querySelectorAll("[data-v1-aut]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("vehiculeId", draft);
      });
    });

    document.querySelectorAll("[data-v1-sus]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.suspect = btn.getAttribute("data-v1-sus");
        document.querySelectorAll("[data-v1-sus]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("vehiculeId", draft);
      });
    });

    var corrZone = document.getElementById("v1-compare-zone");
    var corrPanel = document.getElementById("v1-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-v1").addEventListener("click", function () {
      var errors = [];
      var plaqueNorm = (draft.plaque || "").trim().toUpperCase();
      if (!/[A-Z]{2}[-\s]?\d{3}[-\s]?[A-Z]{2}/.test(plaqueNorm)) {
        errors.push("Saisissez une immatriculation valide (format SIV ex. CD-418-KP).");
      }
      if ((draft.marque || "").trim().length < 3) errors.push("Indiquez la marque du véhicule.");
      if ((draft.couleur || "").trim().length < 3) errors.push("Indiquez la couleur du véhicule.");

      // Vérifier cohérence avec la liste blanche
      var inList = data.listeBlanche.some(function (v) {
        return v.plaque.replace(/[-\s]/g, "").toUpperCase() === plaqueNorm.replace(/[-\s]/g, "");
      });
      if (!draft.autorise) {
        errors.push("Indiquez si le véhicule est autorisé ou non après vérification sur la liste blanche.");
      } else if ((inList && draft.autorise === "non") || (!inList && draft.autorise === "oui")) {
        errors.push("Erreur de contrôle liste blanche : vérifiez à nouveau l'immatriculation « " + plaqueNorm + " » dans le tableau ci-dessus.");
      }

      if (!draft.suspect) {
        errors.push("Précisez si vous observez un élément suspect ou s'il s'agit d'un véhicule simplement gênant.");
      }
      if ((draft.messageChef || "").trim().length < 35) {
        errors.push("Rédigez un message complet au chef de poste (lieu, plaque, marque, couleur, statut liste blanche, absence d'élément suspect).");
      }

      var fb = document.getElementById("v1-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à vérifier :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Identification et vérification liste blanche validées !</strong> Comparez votre message au chef de poste aux corrigés Maîtrise et Expert ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("vehiculeId", draft);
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

    ctx.runner.bindSelfEvalBox("vehiculeId", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-v1").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
