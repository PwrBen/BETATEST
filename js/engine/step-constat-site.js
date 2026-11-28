window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepConstatSite = {
  render: function (ctx) {
    var data = ctx.runner.guide.constatSite;
    var draft = ctx.runner.moduleState.brouillons.constatSite || {
      photosChecks: {},
      prioriteSecu: "",
      degats: "",
      zone: "",
      listePhotos: "",
      validated: false
    };

    var camBtns = data.photosSite.map(function (p, i) {
      return '<button type="button" class="cam-btn' + (i === 0 ? ' active' : '') + '" data-cs-img="' + i + '">📷 ' + p.titre + '</button>';
    }).join("");

    var checksHtml = data.elementsAPhotographier.map(function (el, i) {
      var ck = draft.photosChecks["p" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-cs-chk="p' + i + '" ' + ck + '><span>' + el.label + '</span></label>';
    }).join("");

    var prioOpts = data.questionSecurisation.options.map(function (o, i) {
      var ck = draft.prioriteSecu === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="cs_prio" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="cam-switcher">' + camBtns + '</div>' +
        '<div class="vehicle-visual-box">' +
          '<img id="cs-active-photo" src="' + ctx.runner.modulePath + data.photosSite[0].src + '" alt="Constat dégradation">' +
          '<p id="cs-photo-caption" style="font-size:12px;color:var(--text-muted);margin-top:8px;">' + data.photosSite[0].legende + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Repérage des éléments critiques à photographier &amp; documenter</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Cochez tous les éléments visibles sur les deux clichés qui doivent figurer dans votre dossier photographique multi-angles :</p>' +
        '<div class="check-grid">' + checksHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Sécurisation immédiate &amp; alerte maintenance</h3>' +
        '<p style="font-weight:600;margin-bottom:6px;">' + data.questionSecurisation.enonce + '</p>' +
        prioOpts +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Rédaction de votre constat sur site</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>A. Description précise des dégâts constatés (nature, étendue, matériaux, risques) *</label>' +
            '<textarea id="cs_degats" rows="3" placeholder="Ex : Bris important sur deux panneaux vitrés incurvés de la façade près de la porte d\'entrée, ouverture béante, nombreux éclats de verre trempé au sol...">' + (draft.degats || "") + '</textarea>' +
          '</div>' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>B. Délimitation de la zone dangereuse &amp; justification de vos choix *</label>' +
            '<textarea id="cs_zone" rows="3" placeholder="Ex : Mise en place d\'un balisage (rubalise/poteaux) incluant toute la zone de projection d\'éclats de verre et condamnation provisoire de l\'accès voisin...">' + (draft.zone || "") + '</textarea>' +
          '</div>' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>C. Liste prioritaire des prises de vue à réaliser (plan large, plans rapprochés, angles) *</label>' +
            '<textarea id="cs_photos" rows="2" placeholder="Ex : 1) Plan large façade + accès, 2) Gros plan brèche et point d\'impact, 3) Projection verre au sol et objets proches, 4) Caméra dôme au-dessus...">' + (draft.listePhotos || "") + '</textarea>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-cs">Contrôler mon constat &amp; comparer aux corrigés</button>' +
        '<div id="cs-fb" style="margin-top:12px;"></div>' +
        '<div id="cs-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="cs-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("constatSite", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-cs">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-cs" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    // Sélecteur photo
    document.querySelectorAll("[data-cs-img]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = Number(btn.getAttribute("data-cs-img"));
        document.querySelectorAll("[data-cs-img]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        document.getElementById("cs-active-photo").src = ctx.runner.modulePath + data.photosSite[i].src;
        document.getElementById("cs-photo-caption").textContent = data.photosSite[i].legende;
      });
    });

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-cs");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll("[data-cs-chk]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.photosChecks[cb.getAttribute("data-cs-chk")] = cb.checked;
        ctx.runner.saveDraft("constatSite", draft);
      });
    });

    document.querySelectorAll('input[name="cs_prio"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.prioriteSecu = r.value;
        ctx.runner.saveDraft("constatSite", draft);
      });
    });

    [["cs_degats", "degats"], ["cs_zone", "zone"], ["cs_photos", "listePhotos"]].forEach(function (p) {
      var el = document.getElementById(p[0]);
      el.addEventListener("input", function () {
        draft[p[1]] = el.value;
        ctx.runner.saveDraft("constatSite", draft);
      });
    });

    var corrZone = document.getElementById("cs-compare-zone");
    var corrPanel = document.getElementById("cs-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-cs").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var good = 0, expected = 0;
      data.elementsAPhotographier.forEach(function (el, i) {
        var ck = Boolean(draft.photosChecks["p" + i]);
        if (el.present) { expected++; if (ck) good++; }
        else if (ck) errors.push("Élément absent des clichés coché : " + el.label);
      });
      if (good < expected - 1) {
        errors.push("Repérez davantage d'éléments visibles sur les 2 photos (" + good + "/" + expected + " cochés).");
      }

      if (draft.prioriteSecu === "") {
        errors.push("Répondez à la question de sécurisation immédiate.");
      } else {
        var opt = data.questionSecurisation.options[Number(draft.prioriteSecu)];
        if (opt.veto) veto = opt.feedback;
        else if (!opt.correct) errors.push(opt.feedback);
      }

      if ((draft.degats || "").trim().length < 30) errors.push("Décrivez plus précisément les dégâts constatés.");
      if ((draft.zone || "").trim().length < 25) errors.push("Expliquez comment et pourquoi vous délimitez la zone dangereuse.");
      if ((draft.listePhotos || "").trim().length < 25) errors.push("Listez les éléments prioritaires à photographier sous plusieurs angles.");

      var fb = document.getElementById("cs-fb");
      if (veto) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE (PRÉSERVATION / SÉCURITÉ) :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Constat sur site validé (' + good + '/' + expected + ' éléments repérés) !</strong> Comparez vos réponses aux corrigés Maîtrise et Expert ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("constatSite", draft);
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

    ctx.runner.bindSelfEvalBox("constatSite", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-cs").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
