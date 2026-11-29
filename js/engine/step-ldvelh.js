window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepLdvelh = {
  _nowTime: function () {
    var d = new Date();
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  },

  render: function (ctx) {
    var self = this;
    var book = ctx.runner.dialogue;
    var guideMeta = (ctx.runner.guide && (ctx.runner.guide.ldvelh || ctx.runner.guide.simulation)) || {};
    var startId = (book && book.startNode) || "p1";
    var nodes = (book && book.nodes) || {};

    var g1Label = (book && book.jauge1Label) || guideMeta.jauge1Label || "Légalité & Procédure";
    var g2Label = (book && book.jauge2Label) || guideMeta.jauge2Label || "Sécurité & Dignité";

    var draft = ctx.runner.moduleState.brouillons.ldvelh || {
      currentNode: startId,
      jauge1: 100,
      jauge2: 100,
      jauge1Label: g1Label,
      jauge2Label: g2Label,
      history: [],
      validatedPath: [],
      fullLog: [],
      erreurs: [],
      tentatives: 1,
      erreursCorrigees: 0,
      completed: false,
      notesEleve: "",
      dateValidation: null
    };

    // Rétrocompatibilité pour les dossiers déjà commencés
    if (!Array.isArray(draft.history)) draft.history = [];
    if (!Array.isArray(draft.validatedPath)) draft.validatedPath = [];
    if (!Array.isArray(draft.fullLog)) draft.fullLog = [];
    if (!Array.isArray(draft.erreurs)) draft.erreurs = [];
    if (!draft.tentatives || draft.tentatives < 1) draft.tentatives = 1;

    // Synchroniser les libellés
    draft.jauge1Label = g1Label;
    draft.jauge2Label = g2Label;
    if (!nodes[draft.currentNode]) draft.currentNode = startId;

    var prevStep = ctx.runner.config.etapes[ctx.stepIdx - 1];
    var nextStep = ctx.runner.config.etapes[ctx.stepIdx + 1];
    var prevLabel = prevStep ? ("← " + prevStep.titre) : "← Étape précédente";
    var nextLabel = nextStep ? ("Valider et passer à : " + nextStep.titre + " →") : "Valider cette étape →";

    var temoignageHtml = guideMeta.temoignageHtml
      ? '<details style="background:var(--surface2);padding:12px 16px;border:0.5px solid var(--border-med);margin-top:8px;">' +
          '<summary style="cursor:pointer;font-family:var(--font-cond);font-weight:700;letter-spacing:1px;text-transform:uppercase;">Lire le témoignage de référence (' + (guideMeta.temoinNom || "Agent") + ')</summary>' +
          '<div style="margin-top:10px;font-size:14px;line-height:1.65;">' + guideMeta.temoignageHtml + '</div>' +
        '</details>'
      : '';

    var autoCriteria = (book && book.criteresAutoEval) || guideMeta.criteresAutoEval || [
      { code: "Procédure", label: "Exécuter l'ensemble de la procédure sans faute juridique ni mise en danger" },
      { code: "Autonomie", label: "Construire une fiche de procédure claire, chronologique et exploitable" }
    ];

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">📖 Livre dont vous êtes le Héros — ' + ((book && book.titre) || ctx.etape.titre) + '</div>' +
        '<p>' + ((book && book.intro) || "Chaque décision vous conduit vers un paragraphe numéroté (§). Votre parcours complet — y compris les erreurs et corrections — est enregistré sur votre Fiche de Procédure consultable par l'enseignant.") + '</p>' +
        temoignageHtml +
      '</div>' +

      '<div class="gauges-bar">' +
        '<div>' +
          '<div class="gauge-label"><span>' + g1Label + '</span><span id="ld-g1-val">100%</span></div>' +
          '<div class="bar-track"><div class="bar-fill" id="ld-g1-bar" style="width:100%;"></div></div>' +
        '</div>' +
        '<div>' +
          '<div class="gauge-label"><span>' + g2Label + '</span><span id="ld-g2-val">100%</span></div>' +
          '<div class="bar-track"><div class="bar-fill" id="ld-g2-bar" style="width:100%;"></div></div>' +
        '</div>' +
      '</div>' +

      '<div class="ldvelh-book" id="ldvelh-book-root"></div>' +

      '<div id="ldvelh-sheet-zone" style="display:none;"></div>' +

      ctx.runner.renderSelfEvalBox("ldvelh", autoCriteria) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ld">' + prevLabel + '</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ld" disabled>' + nextLabel + '</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ld");

    function updateNextBtn() {
      btnNext.disabled = !(draft.completed && selfEvalDone);
    }

    function updateGauges() {
      var v1 = Math.max(0, Math.min(100, draft.jauge1));
      var v2 = Math.max(0, Math.min(100, draft.jauge2));
      document.getElementById("ld-g1-val").textContent = v1 + "%";
      document.getElementById("ld-g1-bar").style.width = v1 + "%";
      document.getElementById("ld-g2-val").textContent = v2 + "%";
      document.getElementById("ld-g2-bar").style.width = v2 + "%";
    }

    function renderProcedureSheetBox() {
      var zone = document.getElementById("ldvelh-sheet-zone");
      if (!zone) return;
      if (!draft.completed) {
        zone.style.display = "none";
        return;
      }
      zone.style.display = "block";

      var stepsHtml = draft.validatedPath.map(function (stItem, idx) {
        return (
          '<li>' +
            '<span class="proc-step-num">' + (idx + 1) + '.</span>' +
            '<div>' +
              '<strong>[§' + stItem.num + ' · ' + stItem.phase + ']</strong> ' + stItem.etapeProcedure +
              (stItem.referenceLegale ? '<div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Référence : ' + stItem.referenceLegale + '</div>' : '') +
            '</div>' +
          '</li>'
        );
      }).join("");

      var nbErr = draft.erreurs.length;
      var nbVetos = draft.erreurs.filter(function (e) { return e.severite === "veto"; }).length;
      var errNoticeHtml = nbErr === 0
        ? '<div class="feedback-banner ok" style="margin:10px 0;"><strong>✓ Parcours sans faute :</strong> aucune erreur enregistrée (' + draft.tentatives + ' tentative).</div>'
        : '<div class="feedback-banner warn" style="margin:10px 0;"><strong>📊 Suivi pédagogique enregistré :</strong> ' + nbErr + ' erreur(s) commise(s)' + (nbVetos > 0 ? ' (dont ' + nbVetos + ' veto critique)' : '') + ' sur ' + draft.tentatives + ' tentative(s). Ce parcours détaillé apparaîtra sur la fiche consultable par votre enseignant.</div>';

      zone.innerHTML =
        '<div class="proc-sheet-preview">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<h3 style="font-family:var(--font-title);font-size:22px;letter-spacing:2px;margin:0;">📋 Fiche de procédure construite par l\'élève</h3>' +
            '<button type="button" class="btn btn-primary" id="btn-print-ld-sheet">🖨 Imprimer ma Fiche de Procédure (A4)</button>' +
          '</div>' +
          '<p style="font-size:13px;color:var(--text-muted);">Cette fiche (incluant votre parcours complet et vos éventuelles erreurs corrigées) est enregistrée dans votre dossier et consultable par l\'enseignant.</p>' +
          errNoticeHtml +
          '<ol class="proc-step-list">' + stepsHtml + '</ol>' +
          '<div class="field-group" style="margin-top:12px;">' +
            '<label>Ma synthèse personnelle / règle d\'or à retenir (imprimée sur ma fiche de procédure)</label>' +
            '<textarea id="ld-notes-eleve" rows="2" placeholder="Notez librement le point clé ou le réflexe professionnel que vous retenez de cette simulation...">' + (draft.notesEleve || "") + '</textarea>' +
          '</div>' +
          (guideMeta.syntheseHtml ? '<div class="compare-panel" style="margin-top:14px;">' + guideMeta.syntheseHtml + '</div>' : '') +
        '</div>';

      document.getElementById("ld-notes-eleve").addEventListener("input", function (e) {
        draft.notesEleve = e.target.value;
        ctx.runner.saveDraft("ldvelh", draft);
      });

      document.getElementById("btn-print-ld-sheet").addEventListener("click", function () {
        ctx.runner.saveDraft("ldvelh", draft);
        window.Arago.ProcedureSheet.openPrintableSheet(ctx.runner.moduleId, ctx.runner.config);
      });
    }

    function renderNode() {
      updateGauges();
      var node = nodes[draft.currentNode];
      var root = document.getElementById("ldvelh-book-root");
      if (!node) {
        root.innerHTML = '<div class="feedback-banner veto">Paragraphe introuvable (' + draft.currentNode + ').</div>';
        return;
      }

      // Breadcrumb trail
      var trailParts = draft.history.map(function (h) {
        var cls = h.statut === "veto" ? "trail-node err" : "trail-node";
        return '<span class="' + cls + '">§ ' + h.num + '</span>';
      });
      trailParts.push('<span class="trail-node current">§ ' + node.num + '</span>');

      var badgeCls = "ldvelh-para-badge";
      var narrCls = "ldvelh-narrative";
      if (node.endType === "veto" || node.tone === "veto") { badgeCls += " veto"; narrCls += " veto"; }
      else if (node.endType === "warn" || node.tone === "warn") { badgeCls += " warn"; narrCls += " warn"; }
      else if (node.endType === "success") { badgeCls += " success"; narrCls += " success"; }

      var lastEntry = draft.history.length > 0 ? draft.history[draft.history.length - 1] : null;
      var lastFbHtml = (lastEntry && lastEntry.feedback)
        ? '<div class="feedback-banner ' + (lastEntry.statut === "veto" ? "veto" : (lastEntry.statut === "ok" ? "ok" : "warn")) + '" style="margin-bottom:14px;">' +
            '<strong>Décision précédente (§' + lastEntry.num + ') :</strong> ' + lastEntry.feedback +
            (lastEntry.referenceLegale ? '<div style="margin-top:4px;font-size:12px;opacity:0.85;">Référence : ' + lastEntry.referenceLegale + '</div>' : '') +
          '</div>'
        : '';

      var bodyActionsHtml = "";
      if (node.isEnd) {
        if (node.endType === "success") {
          bodyActionsHtml =
            '<div class="feedback-banner ok"><strong>✓ Fin de mission réussie !</strong> ' + (node.bilan || "Vous avez mené l'intervention jusqu'au bout dans le respect strict des procédures.") + '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">' +
              '<button type="button" class="btn btn-secondary" id="btn-ld-restart">↺ Rejouer l\'aventure depuis le § 1</button>' +
            '</div>';
        } else {
          bodyActionsHtml =
            '<div class="feedback-banner veto"><strong>⚠ FIN CRITIQUE — ÉCHEC DE LA PROCÉDURE :</strong> ' + (node.bilan || "Une faute grave a interrompu la mission. Revenez en arrière pour corriger votre décision.") + '</div>' +
            '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">' +
              (draft.history.length > 0 ? '<button type="button" class="btn btn-primary" id="btn-ld-back">↩ Revenir au paragraphe précédent (§ ' + draft.history[draft.history.length - 1].num + ')</button>' : '') +
              '<button type="button" class="btn btn-secondary" id="btn-ld-restart">↺ Recommencer depuis le § 1</button>' +
            '</div>';
        }
      } else {
        var choices = node.choix || [];
        bodyActionsHtml = '<div style="font-family:var(--font-cond);font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px;">Que décidez-vous de faire ?</div>' +
          '<div class="choice-list">' +
          choices.map(function (c, i) {
            var targetNode = nodes[c.next];
            var targetNum = targetNode ? targetNode.num : "?";
            return (
              '<button type="button" class="ldvelh-choice-btn" data-ld-choice="' + i + '">' +
                '<span>' + c.texte + '</span>' +
                '<span class="ldvelh-goto">Rendez-vous au § ' + targetNum + ' →</span>' +
              '</button>'
            );
          }).join("") +
          '</div>';
        if (draft.history.length > 0 && node.tone === "warn") {
          bodyActionsHtml += '<div style="margin-top:12px;"><button type="button" class="btn btn-secondary" id="btn-ld-back">↩ Revenir au paragraphe précédent (§ ' + draft.history[draft.history.length - 1].num + ')</button></div>';
        }
      }

      root.innerHTML =
        '<div class="ldvelh-trail"><span>Parcours :</span> ' + trailParts.join(' <span>→</span> ') + '</div>' +
        lastFbHtml +
        '<div class="ldvelh-node-header">' +
          '<span class="' + badgeCls + '">§ ' + node.num + '</span>' +
          '<div>' +
            '<div class="eval-q-head" style="margin:0;">' + (node.phase || "Intervention") + '</div>' +
            '<h3 style="font-family:var(--font-title);font-size:23px;letter-spacing:1.5px;margin:0;">' + node.titre + '</h3>' +
          '</div>' +
        '</div>' +
        '<div class="' + narrCls + '">' + node.texte + '</div>' +
        bodyActionsHtml;

      // Bind choices
      root.querySelectorAll("[data-ld-choice]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ci = Number(btn.getAttribute("data-ld-choice"));
          var ch = node.choix[ci];
          var prevJ1 = draft.jauge1;
          var prevJ2 = draft.jauge2;
          var nextN = nodes[ch.next];
          var statut = ch.statut || "ok";
          var now = self._nowTime();

          var stepEntry = {
            nodeId: draft.currentNode,
            num: node.num,
            nextNum: nextN ? nextN.num : "?",
            phase: node.phase || node.titre,
            titreNoeud: node.titre || "",
            choixTexte: ch.texte,
            etapeProcedure: ch.etapeProcedure || ch.texte,
            statut: statut,
            referenceLegale: ch.referenceLegale || "",
            feedback: ch.feedback || "",
            prevJ1: prevJ1,
            prevJ2: prevJ2
          };

          draft.history.push(stepEntry);

          // Enregistrement permanent dans le journal chronologique complet (non effacé par retour arrière/restart)
          draft.fullLog.push({
            type: "choice",
            horodatage: now,
            tentative: draft.tentatives,
            nodeId: draft.currentNode,
            num: node.num,
            nextNum: nextN ? nextN.num : "?",
            phase: node.phase || node.titre,
            titreNoeud: node.titre || "",
            choixTexte: ch.texte,
            etapeProcedure: ch.etapeProcedure || ch.texte,
            statut: statut,
            referenceLegale: ch.referenceLegale || "",
            feedback: ch.feedback || ""
          });

          // Enregistrement permanent de toute erreur (veto ou avertissement/détour)
          if (statut === "veto" || statut === "warn") {
            draft.erreurs.push({
              horodatage: now,
              tentative: draft.tentatives,
              num: node.num,
              nextNum: nextN ? nextN.num : "?",
              phase: node.phase || node.titre,
              titreNoeud: node.titre || "",
              choixTexte: ch.texte,
              etapeProcedure: ch.etapeProcedure || ch.texte,
              severite: statut,
              referenceLegale: ch.referenceLegale || "",
              feedback: ch.feedback || (nextN && nextN.bilan) || ""
            });
          }

          draft.jauge1 = Math.max(0, Math.min(100, draft.jauge1 + (ch.deltaJ1 || 0)));
          draft.jauge2 = Math.max(0, Math.min(100, draft.jauge2 + (ch.deltaJ2 || 0)));
          draft.currentNode = ch.next;

          if (nextN && nextN.isEnd && nextN.endType === "success") {
            draft.completed = true;
            draft.dateValidation = new Date().toLocaleDateString("fr-FR");
            draft.validatedPath = draft.history.filter(function (h) {
              return h.statut === "ok" && h.etapeProcedure;
            });
            draft.fullLog.push({
              type: "success",
              horodatage: now,
              tentative: draft.tentatives,
              num: nextN.num,
              phase: nextN.phase || "Mission accomplie",
              titreNoeud: nextN.titre || "Fin de mission réussie"
            });
          }

          ctx.runner.saveDraft("ldvelh", draft);
          renderNode();
          renderProcedureSheetBox();
          updateNextBtn();
        });
      });

      var btnBack = document.getElementById("btn-ld-back");
      if (btnBack) {
        btnBack.addEventListener("click", function () {
          if (draft.history.length === 0) return;
          var fromNode = nodes[draft.currentNode];
          var popped = draft.history.pop();
          draft.currentNode = popped.nodeId;
          draft.jauge1 = popped.prevJ1 !== undefined ? popped.prevJ1 : 100;
          draft.jauge2 = popped.prevJ2 !== undefined ? popped.prevJ2 : 100;
          draft.erreursCorrigees = (draft.erreursCorrigees || 0) + 1;

          // Consigner le retour arrière dans le journal permanent (sans effacer l'erreur précédente !)
          draft.fullLog.push({
            type: "back",
            horodatage: self._nowTime(),
            tentative: draft.tentatives,
            fromNum: fromNode ? fromNode.num : "?",
            toNum: popped.num,
            motif: "Retour au paragraphe §" + popped.num + " pour corriger la décision"
          });

          ctx.runner.saveDraft("ldvelh", draft);
          renderNode();
          renderProcedureSheetBox();
          updateNextBtn();
        });
      }

      var btnRestart = document.getElementById("btn-ld-restart");
      if (btnRestart) {
        btnRestart.addEventListener("click", function () {
          draft.tentatives = (draft.tentatives || 1) + 1;
          draft.currentNode = startId;
          draft.jauge1 = 100;
          draft.jauge2 = 100;
          draft.history = [];

          // Consigner la nouvelle tentative dans le journal permanent (sans effacer les erreurs antérieures !)
          draft.fullLog.push({
            type: "restart",
            horodatage: self._nowTime(),
            tentative: draft.tentatives,
            motif: "Nouvelle tentative #" + draft.tentatives + " depuis le § 1"
          });

          ctx.runner.saveDraft("ldvelh", draft);
          renderNode();
          renderProcedureSheetBox();
          updateNextBtn();
        });
      }
    }

    renderNode();
    renderProcedureSheetBox();

    ctx.runner.bindSelfEvalBox("ldvelh", autoCriteria.length, function (done) {
      selfEvalDone = done;
      updateNextBtn();
    });

    document.getElementById("btn-prev-ld").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
