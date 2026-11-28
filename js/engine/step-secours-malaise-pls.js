window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSecoursMalaisePls = {
  render: function (ctx) {
    var data = ctx.runner.guide.secoursMalaisePls;
    var draft = ctx.runner.moduleState.brouillons.secoursMalaisePls || {
      questionsChecks: {},
      qMedicament: "",
      qPosition: "",
      ordrePls: {},
      consignesTemoin: "",
      validated: false
    };

    var svgMalaise =
      '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" style="max-width:620px;">' +
        '<rect width="640" height="220" fill="#faf8f4"/>' +
        '<rect x="10" y="10" width="620" height="200" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="620" height="30" fill="#1a1a1a"/>' +
        '<text x="320" y="30" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">CHAÎNE ÉVOLUTIVE — DU MALAISE CONSCIENT À LA PERTE DE CONNAISSANCE (PLS)</text>' +
        '<rect x="24" y="54" width="184" height="142" fill="#f5ede0" stroke="#8a5a20" stroke-width="1.5"/>' +
        '<text x="116" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#8a5a20">1. MALAISE CONSCIENT</text>' +
        '<text x="116" y="96" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Mettre au repos (assise si gêne resp.)</text>' +
        '<text x="116" y="113" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Poser les 4 questions clés</text>' +
        '<text x="116" y="130" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Repérer signes graves (Cœur / VITE)</text>' +
        '<text x="116" y="147" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">• Jamais de médicament sans avis 15</text>' +
        '<text x="116" y="176" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#8a5a20">TÉMOIN → APPEL 15</text>' +

        '<rect x="228" y="54" width="184" height="142" fill="#eef3fc" stroke="#1e5bdc" stroke-width="1.5"/>' +
        '<text x="320" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#1e5bdc">2. PERTE DE CONNAISSANCE</text>' +
        '<text x="320" y="96" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Ne répond plus / ne serre plus la main</text>' +
        '<text x="320" y="113" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Desserrer col + LVA (pointe menton)</text>' +
        '<text x="320" y="130" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Apprécier respiration (10 s max)</text>' +
        '<text x="320" y="147" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#2e6e3a">• Respire normalement → PLS !</text>' +
        '<text x="320" y="176" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#1e5bdc">BOUCHE OUVERTE · JAMBE 90°</text>' +

        '<rect x="432" y="54" width="184" height="142" fill="#e8f0e8" stroke="#2e6e3a" stroke-width="1.5"/>' +
        '<text x="524" y="75" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13.5" font-weight="700" fill="#2e6e3a">3. SURVEILLANCE ACTIVE</text>' +
        '<text x="524" y="96" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Couvrir (face dorée dehors)</text>' +
        '<text x="524" y="113" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Parler &amp; rassurer en continu</text>' +
        '<text x="524" y="130" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#1a1a1a">• Main sur le ventre / thorax</text>' +
        '<text x="524" y="147" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">• Si arrêt resp. → Dos + RCP + DAE</text>' +
        '<text x="524" y="176" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#2e6e3a">RAPPEL 15 SI AGGRAVATION</text>' +
      '</svg>';

    var qChecksHtml = data.questionnaireMalaise.map(function (q, i) {
      var ck = draft.questionsChecks["q" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-mp-q="q' + i + '" ' + ck + '><span>' + q.label + '</span></label>';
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

    var plsRows = data.etapesPls.map(function (e, i) {
      var sv = draft.ordrePls["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="mp_ord_' + i + '">' +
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

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="law-card" style="margin-bottom:12px;"><strong>Scène initiale (Hall d\'accueil — 14h10)</strong><p style="margin-top:4px;">' + data.sceneInitiale + '</p></div>' +
        '<div class="vehicle-visual-box">' +
          (data.photo ? '<img id="mp_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="Malaise et PLS"><div id="mp_svg" style="display:none;">' + svgMalaise + '</div>' : svgMalaise) +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Bilan du malaise conscient &amp; Consignes au témoin relais (Chap. 04 &amp; 09)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Cochez les 4 questions indispensables du secouriste à poser à la victime (attention aux distracteurs) :</p>' +
        '<div class="check-grid">' + qChecksHtml + '</div>' +
        '<div style="margin-top:14px;">' +
          renderRadioQ("mp_pos", data.qPosition, draft.qPosition) +
          renderRadioQ("mp_med", data.qMedicament, draft.qMedicament) +
        '</div>' +
        '<div class="field-group" style="margin-top:12px;">' +
          '<label>Consignes exactes données au témoin présent pour passer l\'alerte au 15 (bilan, ne pas raccrocher le premier, revenir confirmer, préparer l\'accueil) *</label>' +
          '<textarea id="mp_temoin" rows="3" placeholder="Ex : Monsieur, appelez immédiatement le 15 (SAMU). Dites que nous sommes au hall d\'accueil du [site], qu\'un homme de 58 ans présente une forte douleur thoracique depuis 10 min... Ne raccrochez pas le premier et revenez me confirmer !">' + (draft.consignesTemoin || "") + '</textarea>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. La victime perd connaissance mais respire — Technique de la PLS en 6 temps (Chap. 10)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Après LVA (pointe osseuse du menton) et examen respiratoire sur 10 secondes, M. Bernard respire normalement (événement non traumatique). Remettez dans l\'ordre exact les 6 gestes de la Position Latérale de Sécurité :</p>' +
        plsRows +
        '<button type="button" class="btn btn-primary" id="btn-check-mp" style="margin-top:12px;">Valider le bilan Malaise &amp; la PLS</button>' +
        '<div id="mp-global-fb" style="margin-top:12px;"></div>' +
        '<div id="mp-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="mp-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("secoursMalaisePls", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-mp">← Briefing Malaise / RCP</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-mp" disabled>Passer à l\'étape 2 : Aggravation (RCP &amp; DAE) →</button>' +
      '</div>';

    var im = document.getElementById("mp_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("mp_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-mp");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-mp-q]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.questionsChecks[cb.getAttribute("data-mp-q")] = cb.checked;
        ctx.runner.saveDraft("secoursMalaisePls", draft);
      });
    });

    [["mp_pos", "qPosition"], ["mp_med", "qMedicament"]].forEach(function (p) {
      document.querySelectorAll('input[name="' + p[0] + '"]').forEach(function (r) {
        r.addEventListener("change", function () {
          draft[p[1]] = r.value;
          ctx.runner.saveDraft("secoursMalaisePls", draft);
        });
      });
    });

    data.etapesPls.forEach(function (_, i) {
      var sel = document.getElementById("mp_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordrePls["o" + i] = sel.value;
        ctx.runner.saveDraft("secoursMalaisePls", draft);
      });
    });

    var temEl = document.getElementById("mp_temoin");
    temEl.addEventListener("input", function () {
      draft.consignesTemoin = temEl.value;
      ctx.runner.saveDraft("secoursMalaisePls", draft);
    });

    var corrZone = document.getElementById("mp-compare-zone");
    var corrPanel = document.getElementById("mp-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-mp").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var goodQ = 0, expQ = 0;
      data.questionnaireMalaise.forEach(function (q, i) {
        var ck = Boolean(draft.questionsChecks["q" + i]);
        if (q.exact) { expQ++; if (ck) goodQ++; }
        else if (ck) errors.push("Question inadaptée cochée : " + q.label);
      });
      if (goodQ < expQ) errors.push("Cochez les 4 questions indispensables du secouriste (" + goodQ + "/" + expQ + ").");

      [["mp_pos", data.qPosition, draft.qPosition], ["mp_med", data.qMedicament, draft.qMedicament]].forEach(function (t) {
        var name = t[0], qObj = t[1], val = t[2];
        var fbQ = document.getElementById("fb_" + name);
        if (val === "") { errors.push("Répondez aux deux questions Position d'attente & Médicament."); return; }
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

      var ordOk = true;
      data.etapesPls.forEach(function (e, i) {
        if (Number(draft.ordrePls["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez l'ordre des 6 gestes de la PLS : 1) Retirer lunettes & aligner jambes → 2) Bras côté sauveteur à 90° → 3) Main opposée contre oreille & relever genou opposé → 4) Faire rouler vers soi → 5) Dégager main sous tête en tenant le coude → 6) Ajuster jambe du dessus à 90° & ouvrir la bouche.");
      }

      var ct = (draft.consignesTemoin || "").toLowerCase();
      if (ct.length < 40 || !/(15|samu|112)/.test(ct) || !/(raccroch|confirm|revenir|reviens|revenez|retour)/.test(ct)) {
        errors.push("Vos consignes au témoin doivent préciser l'appel au 15/112, l'interdiction de raccrocher le premier et le retour de confirmation (collationnement).");
      }

      var gfb = document.getElementById("mp-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE CRITIQUE DE SECOURISME :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Bilan du malaise conscient, missionnement du témoin et technique de la PLS validés !</strong> Passez à l\'étape 2 pour gérer l\'arrêt respiratoire (RCP &amp; DAE).</div>';
      draft.validated = true;
      ctx.runner.saveDraft("secoursMalaisePls", draft);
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

    ctx.runner.bindSelfEvalBox("secoursMalaisePls", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-mp").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
