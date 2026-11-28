window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepVehiculeGenant = {
  render: function (ctx) {
    var data = ctx.runner.guide.vehiculeGenant;
    var draft = ctx.runner.moduleState.brouillons.vehiculeGenant || {
      methode: "",
      annonceMicro: "",
      ordre: {},
      demarche: "",
      validated: false
    };

    var planRows = data.planSite.map(function (z) {
      return '<tr><td><strong>' + z.zone + '</strong></td><td>' + z.fonction + '</td><td>' + z.points + '</td></tr>';
    }).join("");

    var methOpts = data.choixMethode.options.map(function (o, i) {
      var ck = draft.methode === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="vg_meth" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    var orderRows = data.etapesFourriere.map(function (e, i) {
      var sv = draft.ordre["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="vg_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + e.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + e.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Ressource 2 — Plan du site (format tableau)</h3>' +
        '<div class="ref-table-wrap" style="max-height:320px;">' +
          '<table class="ref-table"><thead><tr><th>Zone</th><th>Fonction</th><th>Points stratégiques</th></tr></thead><tbody>' + planRows + '</tbody></table>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Contacter le propriétaire selon le plan du site</h3>' +
        '<p style="font-weight:600;margin-bottom:6px;">' + data.choixMethode.enonce + '</p>' +
        methOpts +
        '<div class="field-group" style="margin-top:14px;">' +
          '<label>Rédigez votre annonce micro exacte (courtoise, claire, mentionnant marque, couleur, plaque et demande de déplacement immédiat) *</label>' +
          '<textarea id="vg_micro" rows="3" placeholder="Mesdames, Messieurs, votre attention s\'il vous plaît. Le propriétaire du véhicule...">' + (draft.annonceMicro || "") + '</textarea>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Procédure graduée jusqu\'à la mise en fourrière (si non-déplacement)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Classez dans l\'ordre chronologique les 4 étapes de gestion d\'un véhicule gênant jusqu\'à la fourrière :</p>' +
        orderRows +
        '<div class="field-group" style="margin-top:12px;">' +
          '<label>Justifiez votre démarche globale et les précautions juridiques avant enlèvement *</label>' +
          '<textarea id="vg_demarche" rows="3" placeholder="Ex : Le véhicule est absent de la liste blanche et gêne l\'entrée principale sans élément suspect. Je tente d\'abord un contact amiable via le micro de l\'accueil...">' + (draft.demarche || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-vg" style="margin-top:12px;">Valider ma démarche &amp; comparer aux corrigés</button>' +
        '<div id="vg-fb" style="margin-top:12px;"></div>' +
        '<div id="vg-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="vg-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("vehiculeGenant", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-vg">← Étape 1</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-vg" disabled>Valider l\'étape 2 et continuer →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-vg");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    document.querySelectorAll('input[name="vg_meth"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.methode = r.value;
        ctx.runner.saveDraft("vehiculeGenant", draft);
      });
    });

    [["vg_micro", "annonceMicro"], ["vg_demarche", "demarche"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("vehiculeGenant", draft);
      });
    });

    data.etapesFourriere.forEach(function (_, i) {
      var sel = document.getElementById("vg_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordre["o" + i] = sel.value;
        ctx.runner.saveDraft("vehiculeGenant", draft);
      });
    });

    var corrZone = document.getElementById("vg-compare-zone");
    var corrPanel = document.getElementById("vg-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-vg").addEventListener("click", function () {
      var errors = [];
      if (draft.methode === "") {
        errors.push("Sélectionnez le moyen de contact adapté selon le plan du site.");
      } else {
        var opt = data.choixMethode.options[Number(draft.methode)];
        if (!opt.correct) errors.push(opt.feedback);
      }

      var micro = (draft.annonceMicro || "").trim();
      if (micro.length < 35) {
        errors.push("Rédigez une annonce micro complète (formule polie, description véhicule/plaque, emplacement, demande de déplacement immédiat).");
      }

      var ordOk = true;
      data.etapesFourriere.forEach(function (e, i) {
        if (Number(draft.ordre["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Ordre de la procédure fourrière inexact : 1) Contrôle & constat → 2) Annonce micro / recherche propriétaire → 3) Délai & validation responsable / forces de l'ordre → 4) Enlèvement fourrière & main courante.");
      }

      if ((draft.demarche || "").trim().length < 30) {
        errors.push("Justifiez votre démarche en au moins 30 caractères.");
      }

      var fb = document.getElementById("vg-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Démarche de gestion d\'un véhicule gênant validée !</strong> Comparez vos formulations aux corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("vehiculeGenant", draft);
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

    ctx.runner.bindSelfEvalBox("vehiculeGenant", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-vg").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
