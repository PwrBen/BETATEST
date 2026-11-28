window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFeuTechniqueRecond = {
  render: function (ctx) {
    var data = ctx.runner.guide.feuTechnique;
    var draft = ctx.runner.moduleState.brouillons.feuTechnique || {
      ordreExt: {},
      qRia: "",
      qExtVide: "",
      checksMaint: {},
      crOral: "",
      validated: false
    };

    var orderRows = data.etapesExtincteur.map(function (e, i) {
      var sv = draft.ordreExt["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="ft_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
            '<option value="5"' + (sv === "5" ? " selected" : "") + '>5e</option>' +
            '<option value="6"' + (sv === "6" ? " selected" : "") + '>6e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + e.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + e.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    function renderRadioQ(name, qObj, currentVal) {
      return (
        '<div class="case-card">' +
          '<p style="font-weight:600;margin-bottom:6px;">' + qObj.enonce + '</p>' +
          qObj.options.map(function (o, i) {
            var ck = currentVal === String(i) ? "checked" : "";
            return '<label class="eval-option"><input type="radio" name="' + name + '" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
          }).join("") +
          '<div id="fb_' + name + '" style="margin-top:8px;"></div>' +
        '</div>'
      );
    }

    var maintHtml = data.checksMaintien.map(function (c, i) {
      var ck = draft.checksMaint["m" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-ft-m="m' + i + '" ' + ck + '><span>' + c.label + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Technique d\'attaque avec un extincteur portatif (6 gestes dans l\'ordre)</h3>' +
        orderRows +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Utilisation du RIA &amp; Maintien de la capacité opérationnelle (A2.3 C6)</h3>' +
        renderRadioQ("ft_ria", data.qRia, draft.qRia) +
        renderRadioQ("ft_vide", data.qExtVide, draft.qExtVide) +
        '<p style="font-size:13px;font-weight:600;margin:12px 0 8px;">Cochez toutes les actions obligatoires de remise en état opérationnel après intervention :</p>' +
        '<div class="check-grid">' + maintHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Compte rendu oral structuré à votre chef d\'équipe SSIAP 2 (QQOQCP — A2.4 C3)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Vous venez d\'éteindre un départ de feu de multiprise surchargée dans le local de stockage du niveau 1 à 14h20 avec un extincteur CO₂ (courant coupé, niveau évacué, 18 alerté, aucun blessé). Rédigez votre compte rendu oral court (Quand, Où, Quoi, Comment, Pourquoi, Et maintenant ?) :</p>' +
        '<div class="field-group">' +
          '<label>Votre compte rendu oral QQOQCP à la hiérarchie *</label>' +
          '<textarea id="ft_cr" rows="3" placeholder="Ex : Chef, il est 14h20. Départ de feu dans le local de stockage du niveau 1 causé par une multiprise surchargée. J\'ai coupé le courant, éteint au CO₂, évacué le niveau et alerté le 18...">' + (draft.crOral || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-ft" style="margin-top:12px;">Valider la technique &amp; le maintien en état</button>' +
        '<div id="ft-global-fb" style="margin-top:12px;"></div>' +
        '<div id="ft-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="ft-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("feuTechnique", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ft">← Étape 1 : Classes &amp; Extincteurs</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ft" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ft");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    data.etapesExtincteur.forEach(function (_, i) {
      var sel = document.getElementById("ft_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordreExt["o" + i] = sel.value;
        ctx.runner.saveDraft("feuTechnique", draft);
      });
    });

    [["ft_ria", "qRia"], ["ft_vide", "qExtVide"]].forEach(function (pair) {
      document.querySelectorAll('input[name="' + pair[0] + '"]').forEach(function (r) {
        r.addEventListener("change", function () {
          draft[pair[1]] = r.value;
          ctx.runner.saveDraft("feuTechnique", draft);
        });
      });
    });

    document.querySelectorAll("[data-ft-m]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.checksMaint[cb.getAttribute("data-ft-m")] = cb.checked;
        ctx.runner.saveDraft("feuTechnique", draft);
      });
    });

    var crEl = document.getElementById("ft_cr");
    crEl.addEventListener("input", function () {
      draft.crOral = crEl.value;
      ctx.runner.saveDraft("feuTechnique", draft);
    });

    var corrZone = document.getElementById("ft-compare-zone");
    var corrPanel = document.getElementById("ft-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-ft").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var ordOk = true;
      data.etapesExtincteur.forEach(function (e, i) {
        if (Number(draft.ordreExt["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez l'ordre des 6 gestes d'attaque : 1) Choisir appareil → 2) Dos au vent & dos à la sortie → 3) Goupille + bref test → 4) Viser base des flammes → 5) Balayer proche→fond sans traverser → 6) Surveiller reprise.");
      }

      [["ft_ria", data.qRia, draft.qRia], ["ft_vide", data.qExtVide, draft.qExtVide]].forEach(function (tuple) {
        var name = tuple[0], qObj = tuple[1], val = tuple[2];
        var fbQ = document.getElementById("fb_" + name);
        if (val === "") { errors.push("Répondez aux deux questions RIA / Maintien en état."); return; }
        var o = qObj.options[Number(val)];
        if (o.veto) {
          fbQ.innerHTML = '<div class="feedback-banner veto">⚠ VETO : ' + o.feedback + '</div>';
          veto = o.feedback;
        } else if (o.correct) {
          fbQ.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + o.feedback + '</div>';
        } else {
          fbQ.innerHTML = '<div class="feedback-banner warn">✕ À revoir — ' + o.feedback + '</div>';
          errors.push(o.feedback);
        }
      });

      var goodM = 0, expM = 0;
      data.checksMaintien.forEach(function (c, i) {
        var ck = Boolean(draft.checksMaint["m" + i]);
        if (c.exact) { expM++; if (ck) goodM++; }
        else if (ck) errors.push("Action incorrecte cochée : " + c.label);
      });
      if (goodM < expM) errors.push("Cochez toutes les opérations de remise en état opérationnel (" + goodM + "/" + expM + ").");

      var cr = (draft.crOral || "").toLowerCase();
      if (cr.length < 50 || !/14\s*h\s*20|14:20/.test(cr) || !/niveau\s*1|stockage/.test(cr) || !/co2|co₂|extincteur/.test(cr)) {
        errors.push("Complétez votre compte rendu oral QQOQCP (14h20, local stockage niveau 1, multiprise, CO₂, évacuation/18, aucun blessé, suite/proposition).");
      }

      var gfb = document.getElementById("ft-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE CRITIQUE DE SÉCURITÉ INCENDIE :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Gestes techniques, RIA, maintien en état et compte rendu oral validés !</strong> Vous êtes prêt pour le Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("feuTechnique", draft);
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

    ctx.runner.bindSelfEvalBox("feuTechnique", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-ft").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
