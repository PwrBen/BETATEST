window.Arago = window.Arago || {};

window.Arago.Sync = {
  /**
   * Enregistre les résultats d'une évaluation finale de module
   * et met automatiquement à jour le livret d'évaluation de l'élève.
   */
  recordEvaluation: function (moduleId, moduleMeta, evalSummary) {
    var store = window.Arago.Store;
    var st = store.load();
    var today = new Date().toLocaleDateString("fr-FR");

    var totalSteps = (moduleMeta && moduleMeta.etapes) ? moduleMeta.etapes.length : 5;
    var evalIdx = totalSteps - 1;
    if (moduleMeta && moduleMeta.etapes) {
      for (var ei = 0; ei < moduleMeta.etapes.length; ei++) {
        if (moduleMeta.etapes[ei].type === "evaluation") { evalIdx = ei; break; }
      }
    }
    if (!st.modules[moduleId]) {
      st.modules[moduleId] = {
        statut: "valide",
        etapeCourante: evalIdx,
        etapesTotal: totalSteps,
        etapesValidees: [],
        brouillons: {},
        autoEvaluations: {}
      };
    }

    st.modules[moduleId].statut = evalSummary.vetos.length > 0 ? "a-revoir" : "valide";
    st.modules[moduleId].dateValidation = today;
    st.modules[moduleId].etapesTotal = totalSteps;
    st.modules[moduleId].evaluation = evalSummary;
    if (st.modules[moduleId].etapesValidees.indexOf(evalIdx) === -1) {
      st.modules[moduleId].etapesValidees.push(evalIdx);
    }

    // Historiser chaque compétence évaluée
    Object.keys(evalSummary.resultatsParCompetence).forEach(function (compKey) {
      var res = evalSummary.resultatsParCompetence[compKey];
      if (!st.historiqueCompetences[compKey]) st.historiqueCompetences[compKey] = [];
      st.historiqueCompetences[compKey].push({
        moduleId: moduleId,
        moduleTitre: moduleMeta.titre,
        date: today,
        scorePct: res.scorePct,
        valeur: res.valeur,
        veto: Boolean(res.veto)
      });
    });

    // Enrichir le commentaire de la fonction concernée (sans écraser les notes tuteur existantes)
    var fid = moduleMeta.fonction || "f1";
    var marker = "[Module " + moduleMeta.titre + "]";
    var mentionAuto = window.Arago.Config.getMention(evalSummary.noteSur20);
    var ligneAuto = marker + " Évalué le " + today + " — Score : " + evalSummary.scoreGlobal + "% ("
      + evalSummary.noteSur20.toFixed(1) + "/20, " + (mentionAuto ? mentionAuto.label : "") + ")"
      + (evalSummary.vetos.length > 0 ? " — ⚠ " + evalSummary.vetos.length + " alerte(s) juridique(s)" : " — 0 alerte juridique") + ".";

    var currentCom = (st.livret.commentaires[fid] || "").trim();
    var lines = currentCom ? currentCom.split("\n").filter(function (l) { return l.indexOf(marker) === -1; }) : [];
    lines.push(ligneAuto);
    st.livret.commentaires[fid] = lines.join("\n");

    store.save(st);
    return st;
  },

  /**
   * Calcule la valeur effective d'une compétence pour le livret
   * en tenant compte des modules validés et d'une éventuelle surcharge manuelle.
   */
  resolveCompetency: function (state, compKey) {
    var manual = state.livret && state.livret.surchargesManuelles
      ? state.livret.surchargesManuelles[compKey]
      : undefined;
    var history = (state.historiqueCompetences && state.historiqueCompetences[compKey]) || [];

    var autoEntry = null;
    if (history.length > 0) {
      var mode = window.Arago.Config.AGGREGATION_MODE;
      if (mode === "latest") {
        autoEntry = history[history.length - 1];
      } else if (mode === "average") {
        var sum = 0;
        var hasVeto = false;
        history.forEach(function (h) {
          sum += h.scorePct;
          if (h.veto) hasVeto = true;
        });
        var avgPct = Math.round(sum / history.length);
        var last = history[history.length - 1];
        autoEntry = {
          moduleId: last.moduleId,
          moduleTitre: history.length > 1 ? history.length + " modules" : last.moduleTitre,
          date: last.date,
          scorePct: avgPct,
          valeur: window.Arago.Config.scoreToValue(avgPct, hasVeto),
          veto: hasVeto
        };
      } else {
        // "best" : meilleure valeur numérique validée (ou la plus récente à égalité)
        autoEntry = history.reduce(function (best, cur) {
          if (!best) return cur;
          return Number(cur.valeur) >= Number(best.valeur) ? cur : best;
        }, null);
      }
    }

    if (manual !== undefined && manual !== null) {
      return {
        valeur: manual,
        source: "manual",
        autoEntry: autoEntry,
        historyCount: history.length
      };
    }

    if (autoEntry) {
      return {
        valeur: autoEntry.valeur,
        source: "auto",
        autoEntry: autoEntry,
        historyCount: history.length
      };
    }

    return {
      valeur: null,
      source: "none",
      autoEntry: null,
      historyCount: 0
    };
  },

  /**
   * Calcule les statistiques complètes du livret à partir du référentiel
   */
  computeStats: function (referentiel, state) {
    var POINTS = window.Arago.Config.POINTS;
    var allKeys = [];
    var byFonction = {};
    var resolvedMap = {};

    referentiel.fonctions.forEach(function (f) {
      var fKeys = [];
      f.activites.forEach(function (a) {
        a.criteres.forEach(function (c) {
          allKeys.push(c.name);
          fKeys.push(c.name);
          resolvedMap[c.name] = this.resolveCompetency(state, c.name);
        }.bind(this));
      }.bind(this));

      var sumF = 0, countF = 0, answeredF = 0;
      fKeys.forEach(function (k) {
        var v = resolvedMap[k].valeur;
        if (v !== null) answeredF++;
        if (v !== null && v !== "na" && POINTS[v] !== undefined) {
          sumF += POINTS[v];
          countF++;
        }
      });

      byFonction[f.id] = {
        total: fKeys.length,
        answered: answeredF,
        evaluated: countF,
        note: countF > 0 ? Math.round((sumF / countF) * 10) / 10 : null,
        pct: Math.round((answeredF / fKeys.length) * 100)
      };
    }.bind(this));

    var sumAll = 0, countAll = 0, answeredAll = 0;
    allKeys.forEach(function (k) {
      var v = resolvedMap[k].valeur;
      if (v !== null) answeredAll++;
      if (v !== null && v !== "na" && POINTS[v] !== undefined) {
        sumAll += POINTS[v];
        countAll++;
      }
    });

    return {
      totalCriteria: allKeys.length,
      answeredCriteria: answeredAll,
      evaluatedCriteria: countAll,
      progressPct: Math.round((answeredAll / allKeys.length) * 100),
      noteGlobale: countAll > 0 ? Math.round((sumAll / countAll) * 10) / 10 : null,
      byFonction: byFonction,
      resolvedMap: resolvedMap
    };
  }
};
