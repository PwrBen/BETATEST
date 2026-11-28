window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepAlerteRadio = {
  render: function (ctx) {
    var data = ctx.runner.guide.alerteRadio;
    var draft = ctx.runner.moduleState.brouillons.alerteRadio || {
      ordre: {},
      action1Detail: "",
      appelRadio: "",
      appelPolice: "",
      orderValidated: false,
      corrViewed: false
    };

    var orderRows = data.actionsPrioritaires.map(function (a, i) {
      var selVal = draft.ordre["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (selVal === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (selVal === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (selVal === "3" ? " selected" : "") + '>3e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + a.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + a.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Ordonner les 3 actions prioritaires des premières secondes</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Attribuez le rang chronologique exact (1er, 2e, 3e) à chaque action.</p>' +
        orderRows +
        '<button type="button" class="btn btn-secondary" id="btn-check-order" style="margin-top:6px;">Vérifier l\'ordre des priorités</button>' +
        '<div id="order-fb" style="margin-top:10px;"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Mettre en œuvre la protection &amp; simuler les appels d\'alerte</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>A. Phrases directives d\'éloignement du public &amp; périmètre de sécurité *</label>' +
            '<textarea id="ar_action1" rows="2" placeholder="Ex : Mesdames, Messieurs, reculez immédiatement à plus de 5 mètres vers la galerie principale...">' + (draft.action1Detail || "") + '</textarea>' +
          '</div>' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>B. Simulation d\'appel RADIO au PCS / renforts (indicatif, code urgence, localisation, nombre, arme, accusé réception) *</label>' +
            '<textarea id="ar_radio" rows="3" placeholder="Ex : PCS de Delta 2, urgence bagarre en cours niveau 2 espace restauration, 2 protagonistes, pas d\'arme visible, parlez ! (Règle n°1 : indicatifs uniquement, jamais de nom de famille)">' + (draft.appelRadio || "") + '</textarea>' +
          '</div>' +
          '<div class="field-group" style="grid-column:1/-1;">' +
            '<label>C. Simulation d\'appel POLICE (17 / 112 : adresse exacte, nature, nombre, blessés/armes, point d\'accueil) *</label>' +
            '<textarea id="ar_police" rows="3" placeholder="Ex : Bonjour, agent de sécurité du centre commercial [Nom], [Adresse]...">' + (draft.appelPolice || "") + '</textarea>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-calls">Contrôler mes messages &amp; comparer aux corrigés</button>' +
        '<div id="calls-fb" style="margin-top:12px;"></div>' +
        '<div id="ar-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
            '<button type="button" class="filter-chip" data-ctab="synthese">Points de vigilance</button>' +
          '</div>' +
          '<div class="compare-panel" id="ar-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("alerteRadio", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ar">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ar" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ar");

    function updateNext() {
      btnNext.disabled = !(draft.orderValidated && draft.corrViewed && selfEvalDone);
    }

    data.actionsPrioritaires.forEach(function (_, i) {
      var sel = document.getElementById("ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordre["o" + i] = sel.value;
        ctx.runner.saveDraft("alerteRadio", draft);
      });
    });

    [["ar_action1", "action1Detail"], ["ar_radio", "appelRadio"], ["ar_police", "appelPolice"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("alerteRadio", draft);
      });
    });

    document.getElementById("btn-check-order").addEventListener("click", function () {
      var ok = true;
      var chosen = [];
      data.actionsPrioritaires.forEach(function (a, i) {
        var v = Number(draft.ordre["o" + i] || 0);
        chosen.push(v);
        if (v !== a.rangAttendu) ok = false;
      });
      var fb = document.getElementById("order-fb");
      if (chosen.indexOf(0) !== -1) {
        fb.innerHTML = '<div class="feedback-banner warn">Sélectionnez un rang (1er, 2e, 3e) pour chaque action.</div>';
        return;
      }
      if (ok) {
        draft.orderValidated = true;
        ctx.runner.saveDraft("alerteRadio", draft);
        fb.innerHTML = '<div class="feedback-banner ok"><strong>Ordre exact !</strong> 1) Protéger et éloigner le public (min. 5 m) → 2) Demander du renfort par radio → 3) Alerter la police (17 / 112).</div>';
        updateNext();
      } else {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>Ordre inadapté.</strong> Rappel : on commence toujours par la protection immédiate des tiers (périmètre 5 m), puis le renfort interne radio, puis l\'alerte police 17/112.</div>';
      }
    });

    var corrZone = document.getElementById("ar-compare-zone");
    var corrPanel = document.getElementById("ar-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }

    if (draft.corrViewed) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-check-calls").addEventListener("click", function () {
      var missing = [];
      var a1 = (draft.action1Detail || "").trim();
      var r = (draft.appelRadio || "").toLowerCase();
      var p = (draft.appelPolice || "").toLowerCase();
      if (a1.length < 20) missing.push("Formulez vos phrases directives pour éloigner les témoins et préciser le périmètre (5 m).");
      if (r.length < 30) missing.push("Complétez votre message radio (localisation niveau 2 restauration, 2 protagonistes, présence/absence d'arme).");
      else {
        if (!/niveau\s*2|restaur/.test(r)) missing.push("Message radio : pensez à préciser la localisation exacte (niveau 2, espace restauration).");
        if (!/2|deux/.test(r)) missing.push("Message radio : indiquez le nombre de protagonistes (2).");
        if (!/arme|couteau/.test(r)) missing.push("Message radio : mentionnez la présence ou l'absence d'arme visible.");
      }
      if (p.length < 30) missing.push("Complétez votre appel police (17/112, adresse/centre commercial, nature de la rixe, nombre de personnes).");
      else {
        if (!/17|112|police|commissariat|centre|adresse/.test(p)) missing.push("Appel police : indiquez clairement le lieu/l'adresse du centre commercial.");
      }

      var fb = document.getElementById("calls-fb");
      if (missing.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Éléments manquants ou à préciser :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + missing.map(function (m) { return '<li>' + m + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Messages opérationnels complets !</strong> Comparez vos formulations aux corrigés Maîtrise et Expert ci-dessous.</div>';
      draft.corrViewed = true;
      ctx.runner.saveDraft("alerteRadio", draft);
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

    ctx.runner.bindSelfEvalBox("alerteRadio", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-ar").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
