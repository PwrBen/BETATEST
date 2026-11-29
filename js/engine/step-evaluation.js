window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepEvaluation = {
  render: function (ctx) {
    var ev = ctx.runner.evaluation;
    var existing = ctx.runner.moduleState.evaluation;

    if (existing && !ctx.forceRetry) {
      this.renderResults(ctx, existing);
      return;
    }

    var questionsHtml = ev.questions.map(function (q, qi) {
      var opts = q.options.map(function (opt, oi) {
        return (
          '<label class="eval-option">' +
            '<input type="radio" name="eval_q_' + qi + '" value="' + oi + '">' +
            '<span>' + opt.texte + '</span>' +
          '</label>'
        );
      }).join("");

      return (
        '<div class="eval-q-card">' +
          '<div class="eval-q-head">' + q.acte + ' · Question ' + (qi + 1) + ' / ' + ev.questions.length + '</div>' +
          '<p style="font-weight:600;margin-bottom:6px;">' + q.enonce + '</p>' +
          (q.extrait ? '<div class="law-card" style="margin:8px 0;font-style:italic;">' + q.extrait + '</div>' : '') +
          opts +
        '</div>'
      );
    }).join("");

    ctx.stage.innerHTML =
      '<div class="eval-lock-banner">🔒 ÉVALUATION FINALE CERTIFICATIVE — Le mémo protocole et cadre légal est verrouillé. Vos résultats mettront automatiquement à jour votre Livret d\'évaluation Bac Pro.</div>' +

      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + ev.titre + '</div>' +
        '<p>' + ev.scenario + '</p>' +
      '</div>' +

      questionsHtml +

      '<div class="form-block">' +
        '<h3>' + ((ev.redactionConfig && ev.redactionConfig.titre) || "Acte C (suite) — Synthèse factuelle pour la main courante") + '</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">' + ev.redactionConsigne + '</p>' +
        '<div class="field-group">' +
          '<label>' + ((ev.redactionConfig && ev.redactionConfig.label) || "Votre paragraphe de main courante (chronologique, neutre, sans jugement de valeur) *") + '</label>' +
          '<textarea id="eval_redaction" rows="5" placeholder="' + ((ev.redactionConfig && ev.redactionConfig.placeholder) || "Rédigez votre écrit professionnel factuel, chronologique et structuré...") + '"></textarea>' +
        '</div>' +
      '</div>' +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-eval">← Revoir le module</button>' +
        '<button type="button" class="btn btn-primary" id="btn-submit-eval">Soumettre l\'évaluation et mettre à jour mon Livret</button>' +
      '</div>';

    document.getElementById("btn-prev-eval").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });

    document.getElementById("btn-submit-eval").addEventListener("click", function () {
      var answers = [];
      for (var i = 0; i < ev.questions.length; i++) {
        var checked = document.querySelector('input[name="eval_q_' + i + '"]:checked');
        if (!checked) {
          window.Arago.Config.showToast("Veuillez répondre à toutes les questions (" + (i + 1) + " manquante).");
          return;
        }
        answers.push(Number(checked.value));
      }
      var redac = (document.getElementById("eval_redaction").value || "").trim();
      if (redac.length < 60) {
        window.Arago.Config.showToast("Rédigez un paragraphe de main courante d'au moins 60 caractères.");
        return;
      }

      var summary = window.Arago.Engine.StepEvaluation.grade(ev, answers, redac);
      window.Arago.Sync.recordEvaluation(ctx.runner.moduleId, ctx.runner.config, summary);
      ctx.runner.moduleState = window.Arago.Store.getModuleState(ctx.runner.moduleId);
      ctx.runner.renderStepper();
      window.Arago.Config.showToast("Livret d'évaluation mis à jour automatiquement !");
      window.Arago.Engine.StepEvaluation.renderResults(ctx, summary);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  },

  grade: function (ev, answers, redac) {
    var compScores = {};
    var vetos = [];
    var details = [];
    var totalPts = 0;
    var maxPts = 0;

    ev.questions.forEach(function (q, qi) {
      var opt = q.options[answers[qi]];
      var qMax = Math.max.apply(null, q.options.map(function (o) { return o.points; }));
      totalPts += opt.points;
      maxPts += qMax;

      if (opt.vetoJuridique) {
        vetos.push({
          question: q.enonce,
          choix: opt.texte,
          reference: opt.referenceLegale || "Cadre légal sécurité privée",
          feedback: opt.feedback
        });
      }

      details.push({
        acte: q.acte,
        enonce: q.enonce,
        choix: opt.texte,
        points: opt.points,
        max: qMax,
        veto: Boolean(opt.vetoJuridique),
        feedback: opt.feedback
      });

      q.competences.forEach(function (cKey) {
        if (!compScores[cKey]) compScores[cKey] = { pts: 0, max: 0, veto: false };
        compScores[cKey].pts += opt.points;
        compScores[cKey].max += qMax;
        if (opt.vetoJuridique) compScores[cKey].veto = true;
      });
    });

    var rc = ev.redactionConfig || {};
    var redacLower = redac.toLowerCase();
    var redacPts = 0;
    var redacMax = 4;
    var rules = rc.regexRules || [
      "\\d{1,2}\\s*h\\s*\\d{0,2}|\\d{1,2}:\\d{2}",
      "caisse|sortie|franchissement|refus",
      "17|police|forces de l'ordre|vidéo|video|direction"
    ];
    rules.forEach(function (pattern) {
      if (new RegExp(pattern, "i").test(redacLower)) redacPts += 1;
    });
    var hasFam = /(mec|fringues|chop[eé]|piqu[eé]|louche|voleur|baston|embrouille)/.test(redacLower);
    if (!hasFam && redac.length >= 100) redacPts += 1;

    totalPts += redacPts;
    maxPts += redacMax;
    var redacComps = rc.competences || ["c_a41_c6"];
    redacComps.forEach(function (ck) {
      if (!compScores[ck]) compScores[ck] = { pts: 0, max: 0, veto: false };
      compScores[ck].pts += redacPts;
      compScores[ck].max += redacMax;
    });

    var resultatsParCompetence = {};
    var sumLivretPts = 0;
    var nbComp = 0;

    Object.keys(compScores).forEach(function (k) {
      var cs = compScores[k];
      var pct = cs.max > 0 ? Math.round((cs.pts / cs.max) * 100) : 0;
      var val = window.Arago.Config.scoreToValue(pct, cs.veto);
      resultatsParCompetence[k] = {
        scorePct: pct,
        valeur: val,
        veto: cs.veto
      };
      sumLivretPts += window.Arago.Config.POINTS[val];
      nbComp++;
    });

    var scoreGlobal = maxPts > 0 ? Math.round((totalPts / maxPts) * 100) : 0;
    var noteSur20 = nbComp > 0 ? Math.round((sumLivretPts / nbComp) * 10) / 10 : 0;

    return {
      date: new Date().toLocaleDateString("fr-FR"),
      scoreGlobal: scoreGlobal,
      noteSur20: noteSur20,
      vetos: vetos,
      resultatsParCompetence: resultatsParCompetence,
      details: details,
      redaction: redac,
      redactionScore: redacPts + "/" + redacMax
    };
  },

  renderResults: function (ctx, summary) {
    var mention = window.Arago.Config.getMention(summary.noteSur20);
    var refIndex = {};
    ctx.runner.referentiel.fonctions.forEach(function (f) {
      f.activites.forEach(function (a) {
        a.criteres.forEach(function (c) { refIndex[c.name] = c; });
      });
    });

    var rowsHtml = Object.keys(summary.resultatsParCompetence).map(function (k) {
      var r = summary.resultatsParCompetence[k];
      var sc = window.Arago.Config.SCALE[r.valeur];
      var info = refIndex[k] || { tache: k };
      var badgeCls = r.veto ? "badge-veto" : (Number(r.valeur) >= 2 ? "badge-ok" : "badge-progress");
      return (
        '<tr>' +
          '<td><strong>' + info.tache + '</strong></td>' +
          '<td>' + r.scorePct + '%</td>' +
          '<td><span class="badge ' + badgeCls + '">' + sc.short + ' ' + sc.label + ' (' + sc.pts + '/20)</span>' + (r.veto ? ' <span class="badge badge-veto">Veto légal</span>' : '') + '</td>' +
        '</tr>'
      );
    }).join("");

    var vetosHtml = summary.vetos.length > 0
      ? '<div class="feedback-banner veto"><strong>⚠ ' + summary.vetos.length + ' alerte(s) juridique(s) détectée(s) :</strong><ul style="margin-top:8px;padding-left:18px;">'
        + summary.vetos.map(function (v) { return '<li><strong>' + v.reference + ' :</strong> ' + v.feedback + '</li>'; }).join("")
        + '</ul></div>'
      : '<div class="feedback-banner ok"><strong>Aucune faute juridique détectée.</strong> Vos compétences validées ont été inscrites dans votre Livret d\'évaluation Bac Pro.</div>';

    var detailsHtml = summary.details.map(function (d, i) {
      var cls = d.veto ? "veto" : (d.points === d.max ? "ok" : "warn");
      return '<div class="feedback-banner ' + cls + '" style="margin-bottom:8px;"><strong>Q' + (i + 1) + ' (' + d.points + '/' + d.max + ') — ' + d.acte + '</strong><br>Votre choix : <em>' + d.choix + '</em><br>' + d.feedback + '</div>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">Bilan certificatif — ' + ctx.runner.config.titre + '</div>' +
        '<div class="kpi-grid" style="margin-bottom:14px;">' +
          '<div class="kpi-card"><div class="kpi-label">Score global</div><div class="kpi-val">' + summary.scoreGlobal + '%</div><div class="kpi-sub">Évaluation du ' + summary.date + '</div></div>' +
          '<div class="kpi-card"><div class="kpi-label">Note reportée au livret</div><div class="kpi-val">' + summary.noteSur20.toFixed(1) + '/20</div><div class="kpi-sub">Moyenne des compétences cibles</div></div>' +
          '<div class="kpi-card"><div class="kpi-label">Niveau global</div><div class="kpi-val" style="font-size:28px;color:' + (mention ? mention.color : "inherit") + ';">' + (mention ? mention.label : "—") + '</div><div class="kpi-sub">Barème officiel BPMS</div></div>' +
          '<div class="kpi-card"><div class="kpi-label">Rédaction pro</div><div class="kpi-val">' + summary.redactionScore + '</div><div class="kpi-sub">Contrôle automatique</div></div>' +
        '</div>' +
        vetosHtml +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Compétences mises à jour dans votre Livret</h3>' +
        '<table class="eval-result-table"><thead><tr><th>Compétence du référentiel</th><th>Réussite</th><th>Niveau inscrit au livret</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>' + ((ctx.runner.evaluation.redactionConfig && ctx.runner.evaluation.redactionConfig.resultTitre) || 'Votre production écrite d\'évaluation') + '</h3>' +
        '<div class="compare-panel" style="white-space:pre-wrap;">' + summary.redaction.replace(/</g, "&lt;") + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Correction détaillée</h3>' +
        detailsHtml +
      '</div>' +

      '<div class="step-nav-footer">' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-secondary" id="btn-retry-eval">↺ Repasser l\'évaluation</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">🖨 Imprimer l\'attestation</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-eval-pdf-comp" title="Fiche de compétences au format Livret (compétences travaillées uniquement)">📊 PDF Compétences (Format Livret)</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-print-eval-sheet">📋 Imprimer ma Fiche de Procédure</button>' +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          ((ctx.stepIdx + 1 < ctx.runner.config.etapes.length)
            ? '<button type="button" class="btn btn-success" id="btn-go-e32">📑 Étape finale : Rédiger ma Fiche d\'activité (E32) →</button>'
            : '') +
          '<a class="btn btn-primary" href="livret.html">Consulter mon Livret mis à jour →</a>' +
        '</div>' +
      '</div>';

    var btnGoE32 = document.getElementById("btn-go-e32");
    if (btnGoE32) {
      btnGoE32.addEventListener("click", function () {
        ctx.runner.goToStep(ctx.stepIdx + 1);
      });
    }

    var btnCompPdf = document.getElementById("btn-eval-pdf-comp");
    if (btnCompPdf) {
      btnCompPdf.addEventListener("click", function () {
        if (window.Arago.ModulePdfExport && window.Arago.ModulePdfExport.generateCompetenciesOnlyPdf) {
          window.Arago.ModulePdfExport.generateCompetenciesOnlyPdf(ctx.runner.moduleId, ctx.runner.config, ctx.runner.referentiel);
        }
      });
    }

    var btnSheet = document.getElementById("btn-print-eval-sheet");
    if (btnSheet) {
      btnSheet.addEventListener("click", function () {
        if (window.Arago.ProcedureSheet) {
          window.Arago.ProcedureSheet.openPrintableSheet(ctx.runner.moduleId, ctx.runner.config);
        }
      });
    }

    document.getElementById("btn-retry-eval").addEventListener("click", function () {
      window.Arago.Engine.StepEvaluation.render(Object.assign({}, ctx, { forceRetry: true }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
};
