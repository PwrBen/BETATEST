window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFeuClassesExtincteurs = {
  render: function (ctx) {
    var data = ctx.runner.guide.feuClasses;
    var draft = ctx.runner.moduleState.brouillons.feuClasses || {
      foyers: {},
      conds: {},
      qElec: "",
      validated: false
    };

    var triangleSvg =
      '<svg viewBox="0 0 640 245" xmlns="http://www.w3.org/2000/svg" style="max-width:620px;">' +
        '<rect width="640" height="245" fill="#faf8f4"/>' +
        '<rect x="10" y="10" width="620" height="225" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="620" height="30" fill="#8a3020"/>' +
        '<text x="320" y="30" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">TRIANGLE / TÉTRAÈDRE DU FEU &amp; MODES D\'EXTINCTION (MANUEL CHAP. 02 &amp; 07)</text>' +
        // Triangle gauche
        '<polygon points="150,62 60,206 240,206" fill="#fef2f2" stroke="#8a3020" stroke-width="3"/>' +
        '<circle cx="150" cy="155" r="28" fill="#8a3020"/>' +
        '<text x="150" y="152" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#fff">RÉACTION</text>' +
        '<text x="150" y="165" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#fff">EN CHAÎNE</text>' +
        '<text x="150" y="55" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1a1a1a">ÉNERGIE D\'ACTIVATION</text>' +
        '<text x="58" y="222" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1a1a1a">COMBUSTIBLE</text>' +
        '<text x="242" y="222" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="#1a1a1a">COMBURANT (O₂)</text>' +
        // 4 modes d'extinction à droite
        '<rect x="295" y="56" width="320" height="36" fill="#eef3fc" stroke="#1e5bdc"/>' +
        '<text x="305" y="79" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1e5bdc">1. REFROIDIR (Enlever la chaleur) → Eau pulvérisée</text>' +
        '<rect x="295" y="99" width="320" height="36" fill="#e8f0e8" stroke="#2e6e3a"/>' +
        '<text x="305" y="122" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#2e6e3a">2. ÉTOUFFER (Enlever l\'O₂) → CO₂, Mousse, Couverture</text>' +
        '<rect x="295" y="142" width="320" height="36" fill="#f5ede0" stroke="#8a5a20"/>' +
        '<text x="305" y="165" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#8a5a20">3. SÉPARER (Enlever combustible) → Fermer vanne gaz</text>' +
        '<rect x="295" y="185" width="320" height="36" fill="#f5e8e5" stroke="#8a3020"/>' +
        '<text x="305" y="208" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#8a3020">4. INHIBER (Casser réaction en chaîne) → Poudre</text>' +
      '</svg>';

    var foyersHtml = data.foyers.map(function (f, i) {
      var cur = draft.foyers["f" + i] || { classe: "", moyen: "" };
      var clsOpts = '<option value="">Classe de feu…</option>' + data.classesOptions.map(function (c) {
        return '<option value="' + c.id + '"' + (cur.classe === c.id ? ' selected' : '') + '>' + c.label + '</option>';
      }).join("");
      var moyOpts = '<option value="">Moyen d\'extinction / Action…</option>' + data.moyensOptions.map(function (m) {
        return '<option value="' + m.id + '"' + (cur.moyen === m.id ? ' selected' : '') + '>' + m.label + '</option>';
      }).join("");
      return (
        '<div class="fire-match-card">' +
          '<strong>Foyer ' + (i + 1) + ' — ' + f.titre + '</strong>' +
          '<div style="font-size:13px;color:var(--text-muted);margin-top:2px;">' + f.contexte + '</div>' +
          '<div class="fire-match-grid">' +
            '<select class="fire-select" data-fi="' + i + '" data-part="classe">' + clsOpts + '</select>' +
            '<select class="fire-select" data-fi="' + i + '" data-part="moyen">' + moyOpts + '</select>' +
          '</div>' +
          '<div id="ff_fb_' + i + '" style="margin-top:6px;font-size:12.5px;"></div>' +
        '</div>'
      );
    }).join("");

    var condsHtml = data.conditionsIntervention.map(function (c, i) {
      var ck = draft.conds["c" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-fc-cond="c' + i + '" ' + ck + '><span>' + c.label + '</span></label>';
    }).join("");

    var elecOpts = data.questionElectrique.options.map(function (o, i) {
      var ck = draft.qElec === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="fc_elec" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          (data.photo ? '<img id="fc_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="Classes de feux et extincteurs"><div id="fc_svg" style="display:none;">' + triangleSvg + '</div>' : triangleSvg) +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Identifier la classe de feu et le moyen d\'extinction adapté (6 foyers réels)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Appuyez-vous sur la Fiche 15 (Classes A, B, C, D, F, L). Attention aux erreurs mortelles (eau sur huile ou électricité sous tension).</p>' +
        foyersHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Quand puis-je intervenir ? (Les 5 conditions du Chap. 07) &amp; Cas du feu électrique</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Cochez uniquement les 5 conditions cumulatives qui autorisent une attaque avec un extincteur :</p>' +
        '<div class="check-grid">' + condsHtml + '</div>' +
        '<div class="case-card" style="margin-top:14px;">' +
          '<p style="font-weight:600;margin-bottom:6px;">' + data.questionElectrique.enonce + '</p>' +
          elecOpts +
          '<div id="fc-elec-fb" style="margin-top:8px;"></div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-fc" style="margin-top:10px;">Valider mes diagnostics &amp; comparer à la Fiche 15</button>' +
        '<div id="fc-global-fb" style="margin-top:12px;"></div>' +
        '<div id="fc-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Fiche 15 — Tableau complet</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Implantation ERP (Art. MS 38) &amp; Pièges</button>' +
          '</div>' +
          '<div class="compare-panel" id="fc-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("feuClasses", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-fc">← Briefing Incendie</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-fc" disabled>Passer à l\'étape 2 : Technique d\'attaque, RIA &amp; Maintien en état →</button>' +
      '</div>';

    var im = document.getElementById("fc_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("fc_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-fc");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll(".fire-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var fi = sel.getAttribute("data-fi");
        var part = sel.getAttribute("data-part");
        draft.foyers["f" + fi] = draft.foyers["f" + fi] || { classe: "", moyen: "" };
        draft.foyers["f" + fi][part] = sel.value;
        ctx.runner.saveDraft("feuClasses", draft);
      });
    });

    document.querySelectorAll("[data-fc-cond]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.conds[cb.getAttribute("data-fc-cond")] = cb.checked;
        ctx.runner.saveDraft("feuClasses", draft);
      });
    });

    document.querySelectorAll('input[name="fc_elec"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.qElec = r.value;
        ctx.runner.saveDraft("feuClasses", draft);
      });
    });

    var corrZone = document.getElementById("fc-compare-zone");
    var corrPanel = document.getElementById("fc-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-fc").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      data.foyers.forEach(function (f, i) {
        var cur = draft.foyers["f" + i] || { classe: "", moyen: "" };
        var fb = document.getElementById("ff_fb_" + i);
        if (!cur.classe || !cur.moyen) {
          fb.innerHTML = '<span style="color:var(--orange);">Sélectionnez la classe et le moyen.</span>';
          errors.push("Foyer " + (i + 1) + " incomplet.");
          return;
        }
        if (f.vetoMoyens && f.vetoMoyens.indexOf(cur.moyen) !== -1) {
          fb.innerHTML = '<span style="color:var(--red);font-weight:700;">⚠ DANGER MORTEL (VETO) : ' + f.vetoMsg + '</span>';
          veto = f.vetoMsg;
          return;
        }
        var clsOk = f.classesValides.indexOf(cur.classe) !== -1;
        var moyOk = f.moyensValides.indexOf(cur.moyen) !== -1;
        if (clsOk && moyOk) {
          fb.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + f.explication + '</span>';
        } else {
          fb.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ À corriger — ' + f.explication + '</span>';
          errors.push("Foyer " + (i + 1) + " (" + f.titre + ") à revoir.");
        }
      });

      var goodConds = 0, expConds = 0;
      data.conditionsIntervention.forEach(function (c, i) {
        var ck = Boolean(draft.conds["c" + i]);
        if (c.exact) { expConds++; if (ck) goodConds++; }
        else if (ck) errors.push("Condition dangereuse cochée : " + c.label);
      });
      if (goodConds < expConds) errors.push("Cochez les 5 conditions obligatoires d'intervention (" + goodConds + "/" + expConds + ").");

      var fbElec = document.getElementById("fc-elec-fb");
      if (draft.qElec === "") {
        errors.push("Répondez à la question sur le feu d'origine électrique.");
      } else {
        var o = data.questionElectrique.options[Number(draft.qElec)];
        if (o.veto) {
          fbElec.innerHTML = '<div class="feedback-banner veto">⚠ VETO : ' + o.feedback + '</div>';
          veto = o.feedback;
        } else if (o.correct) {
          fbElec.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + o.feedback + '</div>';
        } else {
          fbElec.innerHTML = '<div class="feedback-banner warn">✕ À revoir — ' + o.feedback + '</div>';
          errors.push(o.feedback);
        }
      }

      var gfb = document.getElementById("fc-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE DE SÉCURITÉ INCENDIE :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Diagnostic des classes de feux et choix des agents extincteurs validés (6/6) !</strong> Consultez la Fiche 15 ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("feuClasses", draft);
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

    ctx.runner.bindSelfEvalBox("feuClasses", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-fc").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
