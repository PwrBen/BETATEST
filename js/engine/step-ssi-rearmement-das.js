window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSsiRearmementDas = {
  render: function (ctx) {
    var data = ctx.runner.guide.ssiRearmement;
    var draft = ctx.runner.moduleState.brouillons.ssiRearmement || {
      dmRearme: false,
      ecsRearme: false,
      cmsiRearme: false,
      dasReset: {},
      ordre: {},
      mainCourante: "",
      validated: false
    };

    var orderRows = data.sequenceRearmement.map(function (e, i) {
      var sv = draft.ordre["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="sr_ord_' + i + '">' +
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
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="ssi-panel">' +
        '<div class="ssi-panel-head">' +
          '<div class="ssi-panel-title">🔧 CONSOLE DE RÉARMEMENT — DM → ECS → CMSI → DAS</div>' +
          '<span class="badge badge-veto" id="sr-global-badge">MISE EN SÉCURITÉ ACTIVE</span>' +
        '</div>' +
        '<div class="ssi-screen" id="sr-console-screen"></div>' +
        '<div class="ssi-controls">' +
          '<button type="button" class="ssi-ctrl-btn" id="btn-act-dm">A. Faire réarmer le DM n° 12 sur place (clé DM)</button>' +
          '<button type="button" class="ssi-ctrl-btn" id="btn-act-ecs">B. Réarmer l\'ECS (SDI)</button>' +
          '<button type="button" class="ssi-ctrl-btn" id="btn-act-cmsi">C. Réarmer l\'UGA / CMSI</button>' +
        '</div>' +
        '<div id="sr-console-fb" style="margin-top:10px;"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Remettre en position d\'attente les Portes Coupe-Feu et tous les DAS du bâtiment</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);">Une fois le DM, l\'ECS et le CMSI réarmés, contrôlez et remettez en position d\'attente chacun des 6 DAS déclenchés en Zone 04 :</p>' +
        '<div class="das-grid" id="sr-das-grid"></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Valider l\'ordre réglementaire de remise en veille (6 étapes)</h3>' +
        orderRows +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Traçabilité au PCS — Entrée de main courante (QQOQCP)</h3>' +
        '<div class="field-group">' +
          '<label>Rédigez la consignation complète sur la main courante du PCS (heures, Zone 04 / DM 12, levée de doute par Alpha 2, cause chariot, réarmement DM/ECS/CMSI, remise en attente de tous les DAS, retour en veille) *</label>' +
          '<textarea id="sr_mc" rows="4" placeholder="Ex : 14h05 : Alarme feu Zone 04 (DM n° 12, niveau 1 couloir Est). Acquittement 14h05, envoi Alpha 2 en levée de doute. 14h08 : Levée de doute négative (chariot de livraison ayant heurté le DM 12). Réarmement physique du DM 12 à la clé, réarmement ECS puis CMSI, remise en position d\'attente des portes coupe-feu et de tous les DAS (désenfumage, clapets, CTA, ascenseurs, accès). 14h15 : SSI en veille (0 dérangement).">' + (draft.mainCourante || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-sr" style="margin-top:12px;">Contrôler la remise en sécurité &amp; voir les corrigés</button>' +
        '<div id="sr-fb" style="margin-top:12px;"></div>' +
        '<div id="sr-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="sr-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("ssiRearmement", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-sr">← Étape 1 : Analyse &amp; Levée de doute</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-sr" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-sr");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    function allDasReady() {
      return data.dasListe.every(function (d) { return Boolean(draft.dasReset[d.id]); });
    }

    function renderConsoleAndDas() {
      var screen = document.getElementById("sr-console-screen");
      var badge = document.getElementById("sr-global-badge");
      var btnDm = document.getElementById("btn-act-dm");
      var btnEcs = document.getElementById("btn-act-ecs");
      var btnCmsi = document.getElementById("btn-act-cmsi");

      btnDm.className = "ssi-ctrl-btn" + (draft.dmRearme ? " btn-ok" : "");
      btnDm.textContent = draft.dmRearme ? "✓ DM n° 12 réarmé à la clé" : "A. Faire réarmer le DM n° 12 sur place (clé DM)";
      btnEcs.className = "ssi-ctrl-btn" + (draft.ecsRearme ? " btn-ok" : "");
      btnEcs.textContent = draft.ecsRearme ? "✓ ECS (SDI) réarmé" : "B. Réarmer l'ECS (SDI)";
      btnCmsi.className = "ssi-ctrl-btn" + (draft.cmsiRearme ? " btn-ok" : "");
      btnCmsi.textContent = draft.cmsiRearme ? "✓ UGA / CMSI réarmé" : "C. Réarmer l'UGA / CMSI";

      var fullVeille = draft.dmRearme && draft.ecsRearme && draft.cmsiRearme && allDasReady();
      if (fullVeille) {
        screen.className = "ssi-screen veille";
        screen.innerHTML = '<strong>[SSI EN VEILLE NORMALE — TOUT VERT]</strong> DM n° 12 réarmé · ECS réarmé · CMSI/UGA réarmé · Tous les DAS (6/6) en position d\'attente · 0 dérangement · 0 hors service.';
        badge.className = "badge badge-ok";
        badge.textContent = "✓ SSI EN VEILLE NORMALE (6/6 DAS OK)";
      } else {
        screen.className = "ssi-screen";
        screen.innerHTML =
          '<div><strong>DM n° 12 :</strong> ' + (draft.dmRearme ? '✓ Réarmé' : '✕ Enfoncé (alarme active)') +
          ' &nbsp;|&nbsp; <strong>ECS :</strong> ' + (draft.ecsRearme ? '✓ Réarmé' : '✕ En alarme') +
          ' &nbsp;|&nbsp; <strong>CMSI :</strong> ' + (draft.cmsiRearme ? '✓ Réarmé' : '✕ Sécurité active') + '</div>' +
          '<div style="margin-top:4px;font-size:13px;color:#fde68a;">DAS remis en position d\'attente : ' +
          data.dasListe.filter(function (d) { return draft.dasReset[d.id]; }).length + ' / ' + data.dasListe.length + '</div>';
        badge.className = "badge badge-progress";
        badge.textContent = "REMISE EN VEILLE EN COURS";
      }

      var grid = document.getElementById("sr-das-grid");
      grid.innerHTML = data.dasListe.map(function (d) {
        var ready = Boolean(draft.dasReset[d.id]);
        return (
          '<div class="das-card' + (ready ? ' is-ready' : '') + '">' +
            '<strong>' + d.nom + '</strong>' +
            '<span class="das-status ' + (ready ? 'attente' : 'secu') + '">' + (ready ? '✓ Position d\'attente (Veille)' : '⚠ Position de sécurité') + '</span>' +
            '<div style="font-size:12.5px;color:var(--text-muted);">' + (ready ? d.etatAttente : d.etatSecurite) + '</div>' +
            '<button type="button" class="nav-btn ' + (ready ? '' : 'nav-btn-primary') + '" data-das-btn="' + d.id + '" ' + (ready ? 'disabled' : '') + '>' + (ready ? '✓ Vérifié &amp; remis en attente' : d.actionLabel) + '</button>' +
          '</div>'
        );
      }).join("");

      grid.querySelectorAll("[data-das-btn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!draft.cmsiRearme) {
            document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner warn"><strong>Ordre à respecter :</strong> réarmez d\'abord dans l\'ordre le <strong>DM n° 12</strong>, puis l\'<strong>ECS</strong>, puis le <strong>CMSI</strong> avant de remettre les DAS en position d\'attente (sinon les ventouses des portes CF ne tiendront pas !).</div>';
            return;
          }
          var id = btn.getAttribute("data-das-btn");
          draft.dasReset[id] = true;
          ctx.runner.saveDraft("ssiRearmement", draft);
          renderConsoleAndDas();
        });
      });
    }

    renderConsoleAndDas();

    document.getElementById("btn-act-dm").addEventListener("click", function () {
      draft.dmRearme = true;
      ctx.runner.saveDraft("ssiRearmement", draft);
      document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Étape A réussie :</strong> Alpha 2 a réarmé la membrane du DM n° 12 avec la clé dédiée (sans dommage). Vous pouvez maintenant réarmer l\'ECS au PCS.</div>';
      renderConsoleAndDas();
    });

    document.getElementById("btn-act-ecs").addEventListener("click", function () {
      if (!draft.dmRearme) {
        document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner veto"><strong>✕ IMPOSSIBLE :</strong> le DM n° 12 est toujours enfoncé sur place ! L\'ECS repasse immédiatement en alarme tant que le DM n\'a pas été réarmé physiquement avec sa clé.</div>';
        return;
      }
      draft.ecsRearme = true;
      ctx.runner.saveDraft("ssiRearmement", draft);
      document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Étape B réussie :</strong> l\'ECS (SDI) est réarmé. Vous pouvez maintenant réarmer l\'UGA / CMSI.</div>';
      renderConsoleAndDas();
    });

    document.getElementById("btn-act-cmsi").addEventListener("click", function () {
      if (!draft.ecsRearme) {
        document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner warn"><strong>Ordre incorrect :</strong> réarmez d\'abord l\'ECS (SDI) avant de réarmer l\'UGA / CMSI.</div>';
        return;
      }
      draft.cmsiRearme = true;
      ctx.runner.saveDraft("ssiRearmement", draft);
      document.getElementById("sr-console-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Étape C réussie :</strong> le CMSI est réarmé. Remettez maintenant en position d\'attente les portes coupe-feu et tous les DAS ci-dessous.</div>';
      renderConsoleAndDas();
    });

    data.sequenceRearmement.forEach(function (_, i) {
      var sel = document.getElementById("sr_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordre["o" + i] = sel.value;
        ctx.runner.saveDraft("ssiRearmement", draft);
      });
    });

    var mcEl = document.getElementById("sr_mc");
    mcEl.addEventListener("input", function () {
      draft.mainCourante = mcEl.value;
      ctx.runner.saveDraft("ssiRearmement", draft);
    });

    var corrZone = document.getElementById("sr-compare-zone");
    var corrPanel = document.getElementById("sr-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-sr").addEventListener("click", function () {
      var errors = [];
      if (!draft.dmRearme || !draft.ecsRearme || !draft.cmsiRearme) {
        errors.push("Exécutez toute la séquence de réarmement sur la console (A. DM → B. ECS → C. CMSI).");
      }
      if (!allDasReady()) {
        errors.push("Remettez en position d'attente les 6 DAS du bâtiment (portes CF, désenfumage, clapets, ventilation, ascenseurs, contrôle d'accès).");
      }

      var ordOk = true;
      data.sequenceRearmement.forEach(function (e, i) {
        if (Number(draft.ordre["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez l'ordre des 6 étapes : 1) Levée de doute négative confirmée → 2) Réarmement physique DM → 3) Réarmement ECS → 4) Réarmement UGA/CMSI → 5) Remise en attente portes CF & tous les DAS → 6) Vérification veille finale + main courante.");
      }

      var mc = (draft.mainCourante || "").toLowerCase();
      if (mc.length < 55 || !/(dm|12|zone\s*0?4)/.test(mc) || !/(r[eé]arm|ecs|cmsi|ssi)/.test(mc) || !/(porte|das|attente|veille)/.test(mc)) {
        errors.push("Complétez votre entrée de main courante (horodatage, DM 12 / Zone 04, levée de doute négative, réarmement DM/ECS/CMSI, remise en attente portes CF et DAS, retour en veille).");
      }

      var fb = document.getElementById("sr-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Remise en sécurité et retour en veille du bâtiment validés (6/6 DAS OK) !</strong> Vous pouvez lancer l\'aventure Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("ssiRearmement", draft);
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

    ctx.runner.bindSelfEvalBox("ssiRearmement", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-sr").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
