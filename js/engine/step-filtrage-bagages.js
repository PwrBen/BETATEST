window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFiltrageBagages = {
  render: function (ctx) {
    var data = ctx.runner.guide.filtrageBagages;
    var draft = ctx.runner.moduleState.brouillons.filtrageBagages || {
      triObjets: {},
      qRefus: "",
      phraseConsent: "",
      validated: false
    };

    var svgSac1 =
      '<svg viewBox="0 0 380 190" xmlns="http://www.w3.org/2000/svg">' +
        '<rect width="380" height="190" fill="#eef1f5"/>' +
        '<rect x="30" y="20" width="320" height="150" rx="14" fill="#334155" stroke="#1e293b" stroke-width="2"/>' +
        '<rect x="46" y="34" width="288" height="122" rx="8" fill="#e2e8f0"/>' +
        '<rect x="64" y="52" width="82" height="36" rx="4" fill="#3b82f6"/><text x="105" y="74" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#fff">Écharpe club</text>' +
        '<rect x="160" y="52" width="76" height="36" rx="4" fill="#64748b"/><text x="198" y="74" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#fff">Gourde vide</text>' +
        '<rect x="248" y="52" width="72" height="84" rx="4" fill="#16a34a" opacity="0.85"/><text x="284" y="92" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#fff">Bouteille</text><text x="284" y="106" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#fff">en VERRE</text>' +
        '<rect x="64" y="102" width="172" height="34" rx="4" fill="#f8fafc" stroke="#94a3b8"/><text x="150" y="123" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#334155">Portefeuille + Clés + Casquette</text>' +
      '</svg>';

    var svgSac2 =
      '<svg viewBox="0 0 380 190" xmlns="http://www.w3.org/2000/svg">' +
        '<rect width="380" height="190" fill="#f5e8e5"/>' +
        '<rect x="30" y="20" width="320" height="150" rx="14" fill="#1f2937" stroke="#111" stroke-width="2"/>' +
        '<rect x="46" y="34" width="288" height="122" rx="8" fill="#f1f5f9"/>' +
        '<rect x="60" y="48" width="120" height="44" rx="6" fill="#dc2626"/><text x="120" y="68" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#fff">FUMIGÈNE</text><text x="120" y="83" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#fee2e2">Engin pyrotechnique</text>' +
        '<rect x="195" y="48" width="125" height="44" rx="6" fill="#991b1b"/><text x="257" y="68" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#fff">COUTEAU / POIGNARD</text><text x="257" y="83" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10" fill="#fee2e2">Arme Cat. D (132-75 CP)</text>' +
        '<rect x="60" y="106" width="260" height="34" rx="4" fill="#cbd5e1"/><text x="190" y="127" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1e293b">Dissimulés au fond du sac sous un sweat-shirt épais</text>' +
      '</svg>';

    var triHtml = data.objetsATrier.map(function (obj, i) {
      var cur = draft.triObjets["o" + i] || "";
      return (
        '<div class="tri-row" data-bag-o="' + i + '">' +
          '<div class="tri-quote"><strong>' + obj.nom + '</strong> — <span style="color:var(--text-muted);font-size:13px;">' + obj.precision + '</span></div>' +
          '<div class="tri-btns">' +
            '<button type="button" class="tri-btn' + (cur === "autorise" ? " selected" : "") + '" data-v="autorise">Autorisé</button>' +
            '<button type="button" class="tri-btn' + (cur === "consigne" ? " selected" : "") + '" data-v="consigne">Interdit (Refus / Consigne)</button>' +
            '<button type="button" class="tri-btn' + (cur === "delit" ? " selected" : "") + '" data-v="delit">Danger / Délit (Alerte OPJ)</button>' +
          '</div>' +
          '<div class="tri-feedback" id="bag_fb_' + i + '"></div>' +
        '</div>'
      );
    }).join("");

    var refusOpts = data.questionRefus.options.map(function (o, i) {
      var ck = draft.qRefus === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="bag_refus" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Supports visuels — Poste 2 (Inspection visuelle &amp; Fouille de bagages)</h3>' +
        '<div class="bag-grid">' +
          '<div class="bag-card">' +
            (data.photos[0].src ? '<img id="bag_img_1" src="' + ctx.runner.modulePath + data.photos[0].src + '" alt="Sac 1"><div id="bag_svg_1" style="display:none;">' + svgSac1 + '</div>' : svgSac1) +
            '<div style="font-size:12px;color:var(--text-muted);"><strong>' + data.photos[0].titre + ' :</strong> ' + data.photos[0].legende + '</div>' +
          '</div>' +
          '<div class="bag-card">' +
            (data.photos[1].src ? '<img id="bag_img_2" src="' + ctx.runner.modulePath + data.photos[1].src + '" alt="Sac 2"><div id="bag_svg_2" style="display:none;">' + svgSac2 + '</div>' : svgSac2) +
            '<div style="font-size:12px;color:var(--text-muted);"><strong>' + data.photos[1].titre + ' :</strong> ' + data.photos[1].legende + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Qualifier les objets découverts au Poste 2 (Art. L613-3 CSI &amp; Art. 132-75 CP)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Classez chaque objet selon la conduite réglementaire à adopter :</p>' +
        triHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Consentement exprès &amp; Gestion d\'un refus de fouille de bagage</h3>' +
        '<p style="font-weight:600;margin-bottom:6px;">' + data.questionRefus.enonce + '</p>' +
        refusOpts +
        '<div class="field-group" style="margin-top:14px;">' +
          '<label>Formule professionnelle pour passer de l\'inspection visuelle à la fouille du fond du sac (consentement exprès obligatoire) *</label>' +
          '<textarea id="bag_phrase" rows="2" placeholder="Ex : Bonjour Monsieur, dans le cadre de la sécurisation du match (Art. L613-3 CSI), m\'autorisez-vous à déplacer votre sweat-shirt pour vérifier le fond de votre sac à dos, s\'il vous plaît ?">' + (draft.phraseConsent || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-bag" style="margin-top:12px;">Valider le Poste 2 &amp; comparer aux corrigés</button>' +
        '<div id="bag-global-fb" style="margin-top:12px;"></div>' +
        '<div id="bag-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="bag-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("filtrageBagages", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-bag">← Poste 1 : Accueil &amp; Billets</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-bag" disabled>Passer au Poste 3 : Palpation de sécurité →</button>' +
      '</div>';

    [["bag_img_1", "bag_svg_1"], ["bag_img_2", "bag_svg_2"]].forEach(function (pair) {
      var im = document.getElementById(pair[0]);
      if (im) {
        im.addEventListener("error", function () {
          im.style.display = "none";
          var sv = document.getElementById(pair[1]);
          if (sv) sv.style.display = "block";
        });
      }
    });

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-bag");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-bag-o]").forEach(function (row) {
      var idx = row.getAttribute("data-bag-o");
      row.querySelectorAll(".tri-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          row.querySelectorAll(".tri-btn").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          draft.triObjets["o" + idx] = btn.getAttribute("data-v");
          ctx.runner.saveDraft("filtrageBagages", draft);
        });
      });
    });

    document.querySelectorAll('input[name="bag_refus"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.qRefus = r.value;
        ctx.runner.saveDraft("filtrageBagages", draft);
      });
    });

    var phEl = document.getElementById("bag_phrase");
    phEl.addEventListener("input", function () {
      draft.phraseConsent = phEl.value;
      ctx.runner.saveDraft("filtrageBagages", draft);
    });

    var corrZone = document.getElementById("bag-compare-zone");
    var corrPanel = document.getElementById("bag-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-bag").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      data.objetsATrier.forEach(function (obj, i) {
        var val = draft.triObjets["o" + i];
        var ofb = document.getElementById("bag_fb_" + i);
        if (!val) {
          ofb.innerHTML = '<span style="color:var(--orange);">Non classé.</span>';
          errors.push("Classez l'objet : " + obj.nom);
        } else if (val === obj.attendu) {
          ofb.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + obj.explication + '</span>';
        } else {
          ofb.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ À corriger — ' + obj.explication + '</span>';
          errors.push("Erreur de qualification sur : " + obj.nom);
        }
      });

      if (draft.qRefus === "") {
        errors.push("Répondez à la question sur le refus de fouille de bagage.");
      } else {
        var opt = data.questionRefus.options[Number(draft.qRefus)];
        if (opt.veto) veto = opt.feedback;
        else if (!opt.correct) errors.push(opt.feedback);
      }

      var ph = (draft.phraseConsent || "").trim();
      if (ph.length < 30 || !/vous|votre|accord|autoris|permett|s'il vous pla/i.test(ph)) {
        errors.push("Votre phrase doit utiliser le vouvoiement et solliciter explicitement l'accord/autorisation du spectateur.");
      }

      var gfb = document.getElementById("bag-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE JURIDIQUE (VETO) :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Poste 2 (Inspection &amp; Fouille de bagages) validé !</strong> Comparez votre approche aux corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("filtrageBagages", draft);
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

    ctx.runner.bindSelfEvalBox("filtrageBagages", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-bag").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
