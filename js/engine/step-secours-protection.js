window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSecoursProtection = {
  render: function (ctx) {
    var data = ctx.runner.guide.secoursProtection;
    var draft = ctx.runner.moduleState.brouillons.secoursProtection || {
      scenarios: {},
      conds: {},
      qRoute: "",
      qGaz: "",
      validated: false
    };

    var svgProt =
      '<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg" style="max-width:620px;">' +
        '<rect width="640" height="240" fill="#faf8f4"/>' +
        '<rect x="10" y="10" width="620" height="220" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="620" height="30" fill="#1a1a1a"/>' +
        '<text x="320" y="30" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">PROTECTION (BILAN CIRCONSTANCIEL 360°) — LES 3 ACTIONS PAR ORDRE DE PRIORITÉ</text>' +
        // 3 niveaux
        '<rect x="24" y="54" width="184" height="162" fill="#e8f0e8" stroke="#2e6e3a" stroke-width="1.5"/>' +
        '<text x="116" y="76" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#2e6e3a">1. SUPPRIMER LE DANGER</text>' +
        '<text x="116" y="98" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">De façon permanente</text>' +
        '<text x="116" y="114" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">et SANS RISQUE pour moi</text>' +
        '<text x="116" y="142" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Couper disjoncteur / arrêt d\'urgence</text>' +
        '<text x="116" y="158" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Fermer robinet de gaz</text>' +
        '<text x="116" y="174" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Éteindre un début de feu</text>' +
        '<text x="116" y="198" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#2e6e3a">PRIORITÉ N° 1</text>' +

        '<rect x="228" y="54" width="184" height="162" fill="#f5ede0" stroke="#8a5a20" stroke-width="1.5"/>' +
        '<text x="320" y="76" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#8a5a20">2. ISOLER / ÉCARTER</text>' +
        '<text x="320" y="98" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Si suppression impossible</text>' +
        '<text x="320" y="114" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Empêcher le sur-accident</text>' +
        '<text x="320" y="142" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Baliser (rubalise, barrières)</text>' +
        '<text x="320" y="158" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Route : triangle ≥ 150 m + gilet HV</text>' +
        '<text x="320" y="174" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Éloigner les témoins / curieux</text>' +
        '<text x="320" y="198" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#8a5a20">PRIORITÉ N° 2</text>' +

        '<rect x="432" y="54" width="184" height="162" fill="#f5e8e5" stroke="#8a3020" stroke-width="1.5"/>' +
        '<text x="524" y="76" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#8a3020">3. DÉGAGEMENT D\'URGENCE</text>' +
        '<text x="524" y="98" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#8a3020" font-weight="700">DERNIER RECOURS (4 cond.)</text>' +
        '<text x="524" y="116" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">Réel · Immédiat · Non contrôlable</text>' +
        '<text x="524" y="130" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">+ Victime incapable de bouger</text>' +
        '<text x="524" y="156" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Sol plat/lisse → Chevilles</text>' +
        '<text x="524" y="172" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#334155">• Obstacles/marches → Poignets</text>' +
        '<text x="524" y="198" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#8a3020">DANS L\'AXE TÊTE-COU-TRONC</text>' +
      '</svg>';

    var scHtml = data.scenariosProtection.map(function (s, i) {
      var cur = draft.scenarios["s" + i] || { niveau: "", technique: "" };
      var nivOpts = '<option value="">Niveau de protection…</option>' + data.niveauxOptions.map(function (o) {
        return '<option value="' + o.id + '"' + (cur.niveau === o.id ? ' selected' : '') + '>' + o.label + '</option>';
      }).join("");
      var techOpts = '<option value="">Action / Technique précise…</option>' + data.techniquesOptions.map(function (t) {
        return '<option value="' + t.id + '"' + (cur.technique === t.id ? ' selected' : '') + '>' + t.label + '</option>';
      }).join("");
      return (
        '<div class="fire-match-card">' +
          '<strong>Situation ' + (i + 1) + ' — ' + s.titre + '</strong>' +
          '<div style="font-size:13px;color:var(--text-muted);margin-top:2px;">' + s.enonce + '</div>' +
          '<div class="fire-match-grid">' +
            '<select class="fire-select" data-sp-i="' + i + '" data-part="niveau">' + nivOpts + '</select>' +
            '<select class="fire-select" data-sp-i="' + i + '" data-part="technique">' + techOpts + '</select>' +
          '</div>' +
          '<div id="sp_fb_' + i + '" style="margin-top:6px;font-size:12.5px;"></div>' +
        '</div>'
      );
    }).join("");

    var condHtml = data.conditionsDegagement.map(function (c, i) {
      var ck = draft.conds["c" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-sp-c="c' + i + '" ' + ck + '><span>' + c.label + '</span></label>';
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

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          (data.photo ? '<img id="sp_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="Protection et dégagement d\'urgence"><div id="sp_svg" style="display:none;">' + svgProt + '</div>' : svgProt) +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Analyser 5 situations à risque : Supprimer, Isoler ou Dégager en urgence ?</h3>' +
        scHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Les 4 conditions cumulatives du dégagement d\'urgence &amp; Cas particuliers (Route / Gaz)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Cochez uniquement les 4 conditions obligatoires qui autorisent un dégagement d\'urgence (attention aux pièges) :</p>' +
        '<div class="check-grid">' + condHtml + '</div>' +
        '<div style="margin-top:14px;">' +
          renderRadioQ("sp_route", data.qRoute, draft.qRoute) +
          renderRadioQ("sp_gaz", data.qGaz, draft.qGaz) +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-sp" style="margin-top:10px;">Valider mon analyse de protection &amp; comparer aux corrigés</button>' +
        '<div id="sp-global-fb" style="margin-top:12px;"></div>' +
        '<div id="sp-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="sp-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("secoursProtection", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-sp">← Briefing Secours</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-sp" disabled>Passer à l\'étape 2 : Examen, Alerte &amp; Surveillance →</button>' +
      '</div>';

    var im = document.getElementById("sp_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("sp_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-sp");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-sp-i]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var idx = sel.getAttribute("data-sp-i");
        var part = sel.getAttribute("data-part");
        draft.scenarios["s" + idx] = draft.scenarios["s" + idx] || { niveau: "", technique: "" };
        draft.scenarios["s" + idx][part] = sel.value;
        ctx.runner.saveDraft("secoursProtection", draft);
      });
    });

    document.querySelectorAll("[data-sp-c]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.conds[cb.getAttribute("data-sp-c")] = cb.checked;
        ctx.runner.saveDraft("secoursProtection", draft);
      });
    });

    [["sp_route", "qRoute"], ["sp_gaz", "qGaz"]].forEach(function (p) {
      document.querySelectorAll('input[name="' + p[0] + '"]').forEach(function (r) {
        r.addEventListener("change", function () {
          draft[p[1]] = r.value;
          ctx.runner.saveDraft("secoursProtection", draft);
        });
      });
    });

    var corrZone = document.getElementById("sp-compare-zone");
    var corrPanel = document.getElementById("sp-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-sp").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      data.scenariosProtection.forEach(function (s, i) {
        var cur = draft.scenarios["s" + i] || { niveau: "", technique: "" };
        var fb = document.getElementById("sp_fb_" + i);
        if (!cur.niveau || !cur.technique) {
          fb.innerHTML = '<span style="color:var(--orange);">Sélectionnez le niveau de protection et la technique.</span>';
          errors.push("Situation " + (i + 1) + " incomplète.");
          return;
        }
        if (s.vetoTechniques && s.vetoTechniques.indexOf(cur.technique) !== -1) {
          fb.innerHTML = '<span style="color:var(--red);font-weight:700;">⚠ DANGER / ERREUR CRITIQUE : ' + s.vetoMsg + '</span>';
          veto = s.vetoMsg;
          return;
        }
        if (cur.niveau === s.niveauAttendu && cur.technique === s.techniqueAttendue) {
          fb.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + s.explication + '</span>';
        } else {
          fb.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ À ajuster — ' + s.explication + '</span>';
          errors.push("Situation " + (i + 1) + " (" + s.titre + ") à corriger.");
        }
      });

      var goodC = 0, expC = 0;
      data.conditionsDegagement.forEach(function (c, i) {
        var ck = Boolean(draft.conds["c" + i]);
        if (c.exact) { expC++; if (ck) goodC++; }
        else if (ck) errors.push("Condition inexacte cochée : " + c.label);
      });
      if (goodC < expC) errors.push("Cochez exactement les 4 conditions cumulatives du dégagement d'urgence (" + goodC + "/" + expC + ").");

      [["sp_route", data.qRoute, draft.qRoute], ["sp_gaz", data.qGaz, draft.qGaz]].forEach(function (t) {
        var name = t[0], qObj = t[1], val = t[2];
        var fbQ = document.getElementById("fb_" + name);
        if (val === "") { errors.push("Répondez aux deux cas particuliers (Route & Gaz)."); return; }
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

      var gfb = document.getElementById("sp-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE CRITIQUE DE PROTECTION :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Prévention des risques, protection de zone et dégagement d\'urgence validés !</strong> Consultez les corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("secoursProtection", draft);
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

    ctx.runner.bindSelfEvalBox("secoursProtection", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-sp").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
