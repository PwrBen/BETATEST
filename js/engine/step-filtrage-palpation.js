window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFiltragePalpation = {
  render: function (ctx) {
    var data = ctx.runner.guide.filtragePalpation;
    var draft = ctx.runner.moduleState.brouillons.filtragePalpation || {
      conditions: {},
      qMixite: "",
      qMillimetrique: "",
      qObjetRigide: "",
      phraseDecouverte: "",
      validated: false
    };

    var svgPalp =
      '<svg viewBox="0 0 640 240" xmlns="http://www.w3.org/2000/svg">' +
        '<rect width="640" height="240" fill="#f7f5f0"/>' +
        '<rect x="14" y="14" width="612" height="212" fill="#fff" stroke="#1a1a1a" stroke-width="1.5"/>' +
        '<rect x="14" y="14" width="612" height="32" fill="#1a1a1a"/>' +
        '<text x="320" y="35" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">POSTE 3 — PALPATION DE SÉCURITÉ (ART. L613-3 CSI) : 4 RÈGLES IMPÉRATIVES</text>' +
        // 4 colonnes
        '<rect x="28" y="60" width="136" height="148" fill="#eef3fc" stroke="#1e5bdc"/>' +
        '<text x="96" y="84" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1e5bdc">1. CADRE LÉGAL</text>' +
        '<text x="96" y="108" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">&gt; 300 spectateurs</text>' +
        '<text x="96" y="126" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Agrément CNAPS</text>' +
        '<text x="96" y="144" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Sous contrôle OPJ</text>' +
        '<text x="96" y="170" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="11" font-weight="700" fill="#1e5bdc">Art. L613-3 CSI</text>' +

        '<rect x="178" y="60" width="136" height="148" fill="#e8f0e8" stroke="#2e6e3a"/>' +
        '<text x="246" y="84" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#2e6e3a">2. CONSENTEMENT</text>' +
        '<text x="246" y="108" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Accord exprès</text>' +
        '<text x="246" y="126" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Jamais de force</text>' +
        '<text x="246" y="144" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Refus = Interdiction</text>' +
        '<text x="246" y="160" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">d\'accès au stade</text>' +

        '<rect x="328" y="60" width="136" height="148" fill="#f5ede0" stroke="#8a5a20"/>' +
        '<text x="396" y="84" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#8a5a20">3. MIXITÉ STRICTE</text>' +
        '<text x="396" y="108" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Même sexe</text>' +
        '<text x="396" y="126" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">OBLIGATOIRE</text>' +
        '<text x="396" y="146" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">Même si la personne</text>' +
        '<text x="396" y="160" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">se dit d\'accord !</text>' +

        '<rect x="478" y="60" width="136" height="148" fill="#f5e8e5" stroke="#8a3020"/>' +
        '<text x="546" y="84" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#8a3020">4. GESTE TECHNIQUE</text>' +
        '<text x="546" y="108" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">Au-dessus des</text>' +
        '<text x="546" y="124" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1a1a1a">vêtements (gants)</text>' +
        '<text x="546" y="144" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">Jamais dans les poches</text>' +
        '<text x="546" y="160" text-anchor="middle" font-family="Barlow,sans-serif" font-size="10.5" fill="#8a3020">(Fouille = OPJ 63-7)</text>' +
      '</svg>';

    var condHtml = data.conditionsLegales.map(function (c, i) {
      var ck = draft.conditions["c" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-fp-cond="c' + i + '" ' + ck + '><span>' + c.label + '</span></label>';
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
          (data.photo ? '<img id="fp_photo" src="' + ctx.runner.modulePath + data.photo + '" alt="Poste palpation de sécurité"><div id="fp_svg" style="display:none;">' + svgPalp + '</div>' : svgPalp) +
          '<p style="font-size:12px;color:var(--text-muted);margin-top:8px;">' + data.legendePhoto + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Conditions réglementaires de la palpation de sécurité (Art. L613-3 CSI)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Cochez uniquement les conditions légalement exactes (attention aux pièges) :</p>' +
        '<div class="check-grid">' + condHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Trois situations critiques au Poste 3 (Mixité, Imagerie millimétrique, Objet détecté)</h3>' +
        renderRadioQ("fp_mix", data.qMixite, draft.qMixite) +
        renderRadioQ("fp_mil", data.qMillimetrique, draft.qMillimetrique) +
        renderRadioQ("fp_obj", data.qObjetRigide, draft.qObjetRigide) +
        '<div class="field-group" style="margin-top:12px;">' +
          '<label>Rédigez la phrase exacte que vous prononcez en sentant un objet rigide sous le blouson du spectateur *</label>' +
          '<textarea id="fp_phrase" rows="2" placeholder="Ex : Monsieur, je sens un objet rigide sous votre veste. Je ne vais pas y toucher ; veuillez reculer d\'un pas et me présenter vous-même cet objet, s\'il vous plaît.">' + (draft.phraseDecouverte || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-fp" style="margin-top:12px;">Valider le Poste 3 &amp; comparer aux corrigés</button>' +
        '<div id="fp-global-fb" style="margin-top:12px;"></div>' +
        '<div id="fp-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="fp-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("filtragePalpation", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-fp">← Poste 2 : Inspection bagages</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-fp" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var im = document.getElementById("fp_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        var sv = document.getElementById("fp_svg");
        if (sv) sv.style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-fp");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-fp-cond]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.conditions[cb.getAttribute("data-fp-cond")] = cb.checked;
        ctx.runner.saveDraft("filtragePalpation", draft);
      });
    });

    [["fp_mix", "qMixite"], ["fp_mil", "qMillimetrique"], ["fp_obj", "qObjetRigide"]].forEach(function (pair) {
      document.querySelectorAll('input[name="' + pair[0] + '"]').forEach(function (r) {
        r.addEventListener("change", function () {
          draft[pair[1]] = r.value;
          ctx.runner.saveDraft("filtragePalpation", draft);
        });
      });
    });

    var phEl = document.getElementById("fp_phrase");
    phEl.addEventListener("input", function () {
      draft.phraseDecouverte = phEl.value;
      ctx.runner.saveDraft("filtragePalpation", draft);
    });

    var corrZone = document.getElementById("fp-compare-zone");
    var corrPanel = document.getElementById("fp-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-fp").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var goodC = 0, expC = 0;
      data.conditionsLegales.forEach(function (c, i) {
        var ck = Boolean(draft.conditions["c" + i]);
        if (c.exact) { expC++; if (ck) goodC++; }
        else if (ck) errors.push("Condition inexacte cochée : " + c.label);
      });
      if (goodC < expC) errors.push("Cochez toutes les conditions légales exactes (" + goodC + "/" + expC + ").");

      [["fp_mix", data.qMixite, draft.qMixite], ["fp_mil", data.qMillimetrique, draft.qMillimetrique], ["fp_obj", data.qObjetRigide, draft.qObjetRigide]].forEach(function (tuple) {
        var name = tuple[0], qObj = tuple[1], val = tuple[2];
        var fbQ = document.getElementById("fb_" + name);
        if (val === "") {
          errors.push("Répondez aux 3 situations du Poste 3.");
          return;
        }
        var opt = qObj.options[Number(val)];
        if (opt.veto) {
          fbQ.innerHTML = '<div class="feedback-banner veto">⚠ VETO : ' + opt.feedback + '</div>';
          veto = opt.feedback;
        } else if (opt.correct) {
          fbQ.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + opt.feedback + '</div>';
        } else {
          fbQ.innerHTML = '<div class="feedback-banner warn">✕ À revoir — ' + opt.feedback + '</div>';
          errors.push(opt.feedback);
        }
      });

      var ph = (draft.phraseDecouverte || "").trim();
      if (ph.length < 25 || !/vous|pr[eé]senter|montrer|sortir/i.test(ph)) {
        errors.push("Votre phrase doit utiliser le vouvoiement et demander à la personne de présenter elle-même l'objet (sans y mettre la main).");
      }

      var gfb = document.getElementById("fp-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE JURIDIQUE / TECHNIQUE (VETO) :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Poste 3 (Palpation de sécurité) validé !</strong> Vous maîtrisez les 3 postes : vous pouvez lancer le scénario évolutif en Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("filtragePalpation", draft);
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

    ctx.runner.bindSelfEvalBox("filtragePalpation", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-fp").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
