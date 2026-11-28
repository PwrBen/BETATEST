window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFiltrageAccueil = {
  render: function (ctx) {
    var data = ctx.runner.guide.filtrageAccueil;
    var draft = ctx.runner.moduleState.brouillons.filtrageAccueil || {
      decisions: {},
      descD: "",
      descE: "",
      descS: "",
      descC: "",
      validated: false
    };

    function makeTicketSVG(t) {
      var bg = t.svgAccent || "#1a1a1a";
      var scanCol = t.scanOk ? "#2e6e3a" : "#8a3020";
      return (
        '<svg viewBox="0 0 380 185" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="380" height="185" fill="#faf8f4" stroke="#333" stroke-width="2"/>' +
          '<rect width="380" height="36" fill="' + bg + '"/>' +
          '<text x="14" y="23" font-family="Barlow Condensed,sans-serif" font-size="15" font-weight="700" fill="#fff">' + t.svgHeader + '</text>' +
          '<text x="366" y="23" text-anchor="end" font-family="Barlow Condensed,sans-serif" font-size="12" fill="#e2e8f0">' + t.svgRef + '</text>' +
          '<text x="14" y="58" font-family="Barlow,sans-serif" font-size="12" font-weight="700" fill="#1a1a1a">Date : ' + t.svgDate + '</text>' +
          '<text x="14" y="76" font-family="Barlow,sans-serif" font-size="12" fill="#333">Accès : ' + t.svgPorte + '</text>' +
          '<text x="14" y="94" font-family="Barlow,sans-serif" font-size="12" fill="#333">Tribune / Place : ' + t.svgPlace + '</text>' +
          '<rect x="14" y="108" width="245" height="32" fill="#eef1f5" stroke="' + scanCol + '" stroke-width="1.5"/>' +
          '<text x="22" y="128" font-family="Barlow Condensed,sans-serif" font-size="12" font-weight="700" fill="' + scanCol + '">SCANNER : ' + t.svgScan + '</text>' +
          // QR stylisé
          '<rect x="280" y="48" width="84" height="84" fill="#fff" stroke="#222" stroke-width="1.5"/>' +
          '<rect x="288" y="56" width="20" height="20" fill="#111"/><rect x="336" y="56" width="20" height="20" fill="#111"/>' +
          '<rect x="288" y="104" width="20" height="20" fill="#111"/><rect x="316" y="80" width="16" height="16" fill="#111"/>' +
          '<rect x="338" y="102" width="14" height="14" fill="#111"/><rect x="314" y="58" width="12" height="12" fill="#111"/>' +
          '<text x="14" y="168" font-family="Barlow Condensed,sans-serif" font-size="11" fill="#666">Note terminal : ' + t.svgNote + '</text>' +
        '</svg>'
      );
    }

    var ticketsHtml = data.billets.map(function (t, i) {
      var chosen = draft.decisions["b" + i] || "";
      var btns = data.decisionsPossibles.map(function (d) {
        return '<button type="button" class="decision-pill' + (chosen === d.id ? " active" : "") + '" style="font-size:11px;padding:6px 10px;" data-bi="' + i + '" data-dec="' + d.id + '">' + d.label + '</button>';
      }).join("");
      var imgHtml = t.photo
        ? '<img id="tk_img_' + i + '" src="' + ctx.runner.modulePath + t.photo + '" alt="' + t.titre + '">' +
          '<div id="tk_svg_' + i + '" style="display:none;">' + makeTicketSVG(t) + '</div>'
        : makeTicketSVG(t);

      return (
        '<div class="ticket-card">' +
          '<div style="font-family:var(--font-title);font-size:19px;letter-spacing:1.5px;">' + t.titre + '</div>' +
          imgHtml +
          '<p style="font-size:13px;">' + t.contexte + '</p>' +
          '<div class="decision-pills" style="margin:4px 0;">' + btns + '</div>' +
          '<div id="tk_fb_' + i + '" style="font-size:12.5px;"></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Contrôle de 3 titres d\'accès à la Porte Nord (Match officiel — 4 500 spectateurs)</h3>' +
        '<div class="ticket-grid">' + ticketsHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Gestion de conflit sur le Billet C (Contrefait) — Méthode DESC</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Le spectateur du Billet C (contrefaçon) s\'énerve et bloque la file d\'attente en affirmant avoir payé sa place. Rédigez votre réponse verbale (vouvoiement obligatoire, calme, sans jugement) selon la méthode <strong>DESC</strong> du manuel (Chap. 03) :</p>' +
        '<div class="je-block"><div class="je-block-head">D — Décrire les faits (Objectivité, sans jugement)</div>' +
          '<div class="field-group"><label>Phrase factuelle sur le résultat du scanner *</label>' +
          '<textarea id="fa_d" rows="2" placeholder="Ex : Monsieur, je viens de scanner votre billet et le terminal indique qu\'il s\'agit d\'une contrefaçon non reconnue par le système officiel...">' + (draft.descD || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">E — Exprimer les conséquences (Impact sur la mission et le flux)</div>' +
          '<div class="field-group"><label>Explication claire de l\'impossibilité d\'accès et de la gêne *</label>' +
          '<textarea id="fa_e" rows="2" placeholder="Ex : Ma mission est de garantir la validité des accès. Je ne peux pas vous laisser entrer et votre insistance bloque le flux des autres spectateurs...">' + (draft.descE || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">S — Spécifier une solution (Action concrète attendue)</div>' +
          '<div class="field-group"><label>Orientation précise (libérer l\'accès, guichet Litiges) *</label>' +
          '<textarea id="fa_s" rows="2" placeholder="Ex : Je vous demande de libérer l\'accès et, si vous souhaitez contester, de vous rendre au guichet Litiges situé à l\'extérieur...">' + (draft.descS || "") + '</textarea></div></div>' +
        '<div class="je-block"><div class="je-block-head">C — Conclure (Cadre légal / issue finale)</div>' +
          '<div class="field-group"><label>Issue si coopération vs appel OPJ présent sur site si blocage persistant *</label>' +
          '<textarea id="fa_c" rows="2" placeholder="Ex : Si vous vous écartez maintenant, l\'incident est clos. Si vous persistez à bloquer l\'accès, je devrai solliciter l\'OPJ présent sur site...">' + (draft.descC || "") + '</textarea></div></div>' +

        '<button type="button" class="btn btn-primary" id="btn-check-fa">Contrôler le Poste 1 &amp; comparer aux corrigés</button>' +
        '<div id="fa-fb" style="margin-top:12px;"></div>' +
        '<div id="fa-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="fa-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("filtrageAccueil", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-fa">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-fa" disabled>Passer au Poste 2 : Inspection bagages →</button>' +
      '</div>';

    // Image fallback -> SVG
    data.billets.forEach(function (t, i) {
      var im = document.getElementById("tk_img_" + i);
      if (im) {
        im.addEventListener("error", function () {
          im.style.display = "none";
          var sv = document.getElementById("tk_svg_" + i);
          if (sv) sv.style.display = "block";
        });
      }
    });

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-fa");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-bi]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var bi = btn.getAttribute("data-bi");
        var dec = btn.getAttribute("data-dec");
        draft.decisions["b" + bi] = dec;
        document.querySelectorAll('[data-bi="' + bi + '"]').forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("filtrageAccueil", draft);
      });
    });

    [["fa_d", "descD"], ["fa_e", "descE"], ["fa_s", "descS"], ["fa_c", "descC"]].forEach(function (p) {
      var el = document.getElementById(p[0]);
      el.addEventListener("input", function () {
        draft[p[1]] = el.value;
        ctx.runner.saveDraft("filtrageAccueil", draft);
      });
    });

    var corrZone = document.getElementById("fa-compare-zone");
    var corrPanel = document.getElementById("fa-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-fa").addEventListener("click", function () {
      var errors = [];
      data.billets.forEach(function (t, i) {
        var ch = draft.decisions["b" + i];
        var tfb = document.getElementById("tk_fb_" + i);
        if (!ch) {
          tfb.innerHTML = '<span style="color:var(--orange);">Décision manquante.</span>';
          errors.push("Choisissez une décision pour : " + t.titre);
        } else if (ch === t.attendu) {
          tfb.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + t.explication + '</span>';
        } else {
          tfb.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ Inadapté — ' + t.explication + '</span>';
          errors.push("Décision erronée sur " + t.titre + ".");
        }
      });

      if ((draft.descD || "").trim().length < 20) errors.push("Complétez l'étape D (Décrire) de votre script DESC.");
      if ((draft.descE || "").trim().length < 20) errors.push("Complétez l'étape E (Exprimer) de votre script DESC.");
      if ((draft.descS || "").trim().length < 20) errors.push("Complétez l'étape S (Spécifier) de votre script DESC.");
      if ((draft.descC || "").trim().length < 20) errors.push("Complétez l'étape C (Conclure) de votre script DESC.");

      var allDesc = (draft.descD + " " + draft.descE + " " + draft.descS + " " + draft.descC).toLowerCase();
      if (/\b(tu|toi|ton|ta|tes|d[eé]gage|arnaqueur|menteur)\b/.test(allDesc)) {
        errors.push("Attention à la posture verbale (Chap. 03) : le vouvoiement est obligatoire et tout jugement ou familiarité est proscrit.");
      }

      var fb = document.getElementById("fa-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Poste 1 (Accueil &amp; Billets) validé !</strong> Comparez votre script DESC aux corrigés Maîtrise (+) et Expert (++) ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("filtrageAccueil", draft);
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

    ctx.runner.bindSelfEvalBox("filtrageAccueil", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-fa").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
