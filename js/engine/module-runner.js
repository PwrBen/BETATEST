window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.Runner = {
  moduleId: null,
  modulePath: null,
  config: null,
  guide: null,
  dialogue: null,
  evaluation: null,
  referentiel: null,
  cadreLegal: [],
  glossaire: [],
  currentStepIdx: 0,
  moduleState: null,

  init: function () {
    window.Arago.Config.checkProtocol();
    window.Arago.Theme.init();
    if (window.Arago.Auth && !window.Arago.Auth.requireAuthOrRedirect()) return;
    window.Arago.Store.bindNavIO();

    var params = new URLSearchParams(window.location.search);
    this.moduleId = params.get("id") || "f1-vol-etalage";
    this.modulePath = "modules/" + this.moduleId + "/";

    Promise.all([
      window.Arago.Config.fetchJSON("data/referentiel.json"),
      window.Arago.Config.fetchJSON("data/annexes/cadre-legal.json"),
      window.Arago.Config.fetchJSON("data/annexes/glossaire.json"),
      window.Arago.Config.fetchJSON(this.modulePath + "config.json"),
      window.Arago.Config.fetchJSON(this.modulePath + "guide.json"),
      window.Arago.Config.fetchJSON(this.modulePath + "dialogue.json"),
      window.Arago.Config.fetchJSON(this.modulePath + "evaluation.json")
    ]).then(function (res) {
      this.referentiel = res[0];
      this.cadreLegal = res[1];
      this.glossaire = res[2];
      this.config = res[3];
      this.guide = res[4];
      this.dialogue = res[5];
      this.evaluation = res[6];

      this.moduleState = window.Arago.Store.getModuleState(this.moduleId);
      this.currentStepIdx = Math.min(this.moduleState.etapeCourante || 0, this.config.etapes.length - 1);

      document.title = this.config.titre + " — Arago Sécurité";
      this.renderHeader();
      this.initMemoDrawer();
      this.renderStepper();
      this.renderCurrentStep();
    }.bind(this)).catch(function (err) {
      console.error(err);
      var stage = document.getElementById("module-stage");
      if (stage) {
        stage.innerHTML = '<div class="card"><h3>Impossible de charger le module</h3><p style="margin-top:8px;color:var(--red)">'
          + err.message + '</p><p style="margin-top:12px;"><a class="btn btn-primary" href="index.html">Retour au tableau de bord</a></p></div>';
      }
    });
  },

  renderHeader: function () {
    var titleEl = document.getElementById("mod-title");
    var metaEl = document.getElementById("mod-meta");
    if (titleEl) titleEl.textContent = this.config.titre;
    var numTag = this.config.ordre ? ("Module #" + (this.config.ordre < 10 ? "0" : "") + this.config.ordre + " · ") : "";
    if (metaEl) metaEl.textContent = numTag + this.config.fonctionLabel + " · Durée estimée : " + this.config.duree + " · " + this.config.niveau;
    var btnRaz = document.getElementById("btn-raz-module");
    if (btnRaz && !btnRaz._razBound) {
      btnRaz._razBound = true;
      var self = this;
      btnRaz.textContent = "🔄 RAZ " + (this.config.ordre ? "Module #" + (this.config.ordre < 10 ? "0" : "") + this.config.ordre : "Module");
      btnRaz.addEventListener("click", function () {
        if (window.Arago.Auth) {
          window.Arago.Auth.openModuleResetModal(self.moduleId, self.config, function () {
            window.location.reload();
          });
        }
      });
    }
  },

  initMemoDrawer: function () {
    var self = this;
    var btnOpen = document.getElementById("btn-open-memo");
    var btnClose = document.getElementById("btn-close-memo");
    var drawer = document.getElementById("memo-drawer");
    if (btnOpen) {
      btnOpen.addEventListener("click", function () {
        if (btnOpen.disabled) return;
        drawer.classList.add("open");
      });
    }
    if (btnClose) {
      btnClose.addEventListener("click", function () { drawer.classList.remove("open"); });
    }
    document.querySelectorAll(".drawer-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll(".drawer-tab").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        self.renderMemoTab(tab.getAttribute("data-tab"));
      });
    });
    this.renderMemoTab("protocole");
  },

  renderMemoTab: function (tabName) {
    var body = document.getElementById("memo-drawer-body");
    if (!body) return;
    if (tabName === "protocole") {
      var phases = (this.guide.briefing && this.guide.briefing.protocole) || [];
      body.innerHTML = phases.map(function (p) {
        return '<div class="law-card"><strong>' + p.titre + '</strong><ul>'
          + p.points.map(function (pt) { return "<li>" + pt + "</li>"; }).join("")
          + '</ul></div>';
      }).join("");
    } else if (tabName === "legal") {
      var groups = [
        { key: "CPP", label: "Code de Procédure Pénale (Actuel & 2029)" },
        { key: "CSI", label: "Code de la Sécurité Intérieure (CSI)" },
        { key: "CP", label: "Code Pénal (CP)" },
        { key: "Civil & Route", label: "Code Civil & Code de la Route" },
        { key: "Incendie", label: "Sécurité Incendie (ERP / IGH / SSIAP / Travail)" },
        { key: "Secours", label: "Premiers Secours (PSC / SST & Protection)" },
        { key: "Vigipirate", label: "Vigipirate / PPMS" }
      ];
      var html = "";
      groups.forEach(function (g) {
        var items = this.cadreLegal.filter(function (l) { return (l.categorie || "Autres") === g.key; });
        if (items.length === 0) return;
        html += '<div class="cpp2029-cat-hdr">' + g.label + '</div>';
        html += items.map(function (l) {
          var badge = l.code2029 ? '<span class="cpp2029-badge">2029 : ' + l.code2029.replace(" CPP (2029)", "") + '</span>' : '';
          return '<div class="law-card"><strong>' + l.code + badge + '<br><span style="font-weight:500;opacity:0.85;">' + l.titre + '</span></strong><p style="margin-top:4px;">' + l.texte + '</p></div>';
        }).join("");
      }.bind(this));
      body.innerHTML = html;
    } else if (tabName === "cpp2029") {
      var cppItems = this.cadreLegal.filter(function (l) { return l.categorie === "CPP" && l.code2029; });
      body.innerHTML =
        '<div class="law-card" style="border-left-color:var(--blue);">' +
          '<strong>Réforme du Code de Procédure Pénale (applicable dès janvier 2029)</strong>' +
          '<p style="margin-top:4px;">Conformément au <em>Manuel de Sûreté Arago</em>, vos modules affichent la double référence <strong>CPP actuel / CPP 2029</strong> pour vous préparer aux examens et à la pratique de terrain.</p>' +
        '</div>' +
        '<table class="cpp2029-table"><thead><tr><th>CPP Actuel</th><th>CPP 2029</th><th>Objet &amp; Évolution clé</th></tr></thead><tbody>' +
        cppItems.map(function (l) {
          return '<tr><td><strong>' + l.code + '</strong></td><td><strong style="color:var(--blue);">' + l.code2029 + '</strong></td><td>' + l.titre + '</td></tr>';
        }).join("") +
        '</tbody></table>' +
        '<div class="law-card" style="margin-top:12px;">' +
          '<strong>Zoom évolution majeure : Art. 73 CPP → Art. L1511-1 CPP (2029)</strong>' +
          '<ul style="padding-left:16px;margin-top:4px;">' +
            '<li>Consacre la présomption d\'innocence : « <strong>auteur supposé</strong> ».</li>' +
            '<li>Légalise le maintien sur place : « <strong>ou le retenir jusqu\'à remise à l\'OPJ avisé dans le meilleur délai</strong> ».</li>' +
            '<li>Inscrit explicitement : « <strong>contrainte nécessaire et proportionnée</strong> ».</li>' +
          '</ul>' +
        '</div>';
    } else {
      body.innerHTML = this.glossaire.map(function (g) {
        return '<div class="law-card"><strong>' + g.terme + '</strong><p>' + g.definition + '</p></div>';
      }).join("");
    }
  },

  isStepUnlocked: function (idx) {
    if (idx === 0) return true;
    return this.moduleState.etapesValidees.indexOf(idx - 1) !== -1 || this.moduleState.etapesValidees.indexOf(idx) !== -1;
  },

  completeStep: function (idx, autoAdvance) {
    if (this.moduleState.etapesValidees.indexOf(idx) === -1) {
      this.moduleState.etapesValidees.push(idx);
    }
    if (this.moduleState.statut === "non-commence") {
      this.moduleState.statut = "en-cours";
    }
    var nextIdx = Math.min(idx + 1, this.config.etapes.length - 1);
    this.moduleState.etapesTotal = this.config.etapes.length;
    this.moduleState.etapeCourante = Math.max(this.moduleState.etapeCourante || 0, nextIdx);
    window.Arago.Store.saveModuleState(this.moduleId, this.moduleState);
    this.renderStepper();
    if (autoAdvance && idx < this.config.etapes.length - 1) {
      this.goToStep(idx + 1);
    }
  },

  saveDraft: function (key, value) {
    this.moduleState.brouillons[key] = value;
    window.Arago.Store.saveModuleState(this.moduleId, this.moduleState);
  },

  saveSelfEval: function (stepId, data) {
    this.moduleState.autoEvaluations[stepId] = data;
    window.Arago.Store.saveModuleState(this.moduleId, this.moduleState);
  },

  goToStep: function (idx) {
    if (!this.isStepUnlocked(idx)) {
      window.Arago.Config.showToast("Validez d'abord l'étape précédente pour débloquer celle-ci.");
      return;
    }
    this.currentStepIdx = idx;
    this.moduleState.etapeCourante = idx;
    window.Arago.Store.saveModuleState(this.moduleId, this.moduleState);
    this.renderStepper();
    this.renderCurrentStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  renderStepper: function () {
    var self = this;
    var el = document.getElementById("module-stepper");
    if (!el) return;
    el.innerHTML = this.config.etapes.map(function (etape, idx) {
      var done = self.moduleState.etapesValidees.indexOf(idx) !== -1;
      var unlocked = self.isStepUnlocked(idx);
      var active = idx === self.currentStepIdx;
      var cls = "step-tab" + (active ? " active" : "") + (done ? " done" : "") + (!unlocked ? " locked" : "");
      var icon = done ? "✓" : (!unlocked ? "🔒" : "●");
      return (
        '<button type="button" class="' + cls + '" data-step="' + idx + '">' +
          '<div class="step-num"><span>Étape ' + idx + '</span><span>' + icon + '</span></div>' +
          '<div class="step-name">' + etape.titre + '</div>' +
        '</button>'
      );
    }).join("");

    el.querySelectorAll(".step-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        self.goToStep(Number(btn.getAttribute("data-step")));
      });
    });
  },

  renderCurrentStep: function () {
    var etape = this.config.etapes[this.currentStepIdx];
    var stage = document.getElementById("module-stage");
    var btnMemo = document.getElementById("btn-open-memo");
    var drawer = document.getElementById("memo-drawer");

    var isEval = etape.type === "evaluation";
    if (btnMemo) {
      btnMemo.disabled = isEval;
      btnMemo.textContent = isEval ? "🔒 Mémo verrouillé (Évaluation)" : "📖 Mémo Protocole & Cadre légal";
    }
    if (isEval && drawer) drawer.classList.remove("open");

    stage.innerHTML = "";
    var ctx = {
      runner: this,
      stepIdx: this.currentStepIdx,
      etape: etape,
      stage: stage
    };

    var map = {
      briefing: window.Arago.Engine.StepBriefing,
      observation: window.Arago.Engine.StepObservation,
      simulation: window.Arago.Engine.StepSimulation,
      ldvelh: window.Arago.Engine.StepLdvelh,
      ecrit_pro: window.Arago.Engine.StepEcritPro,
      alerte_radio: window.Arago.Engine.StepAlerteRadio,
      decision_risque: window.Arago.Engine.StepDecisionRisque,
      checklist: window.Arago.Engine.StepChecklist,
      diagnostic_colis: window.Arago.Engine.StepDiagnosticColis,
      perimetre_evacuation: window.Arago.Engine.StepPerimetreEvacuation,
      alerte_17: window.Arago.Engine.StepAlerte17,
      intrusion_obs: window.Arago.Engine.StepIntrusionObs,
      mc_intrusion: window.Arago.Engine.StepMcIntrusion,
      vehicule_id: window.Arago.Engine.StepVehiculeId,
      vehicule_genant: window.Arago.Engine.StepVehiculeGenant,
      vehicule_suspect: window.Arago.Engine.StepVehiculeSuspect,
      constat_site: window.Arago.Engine.StepConstatSite,
      exploitation_video: window.Arago.Engine.StepExploitationVideo,
      rapport_croise: window.Arago.Engine.StepRapportCroise,
      filtrage_accueil: window.Arago.Engine.StepFiltrageAccueil,
      filtrage_bagages: window.Arago.Engine.StepFiltrageBagages,
      filtrage_palpation: window.Arago.Engine.StepFiltragePalpation,
      pm_releve_valve: window.Arago.Engine.StepPmReleveValve,
      pm_enlevement_fourriere: window.Arago.Engine.StepPmEnlevementFourriere,
      feu_classes_extincteurs: window.Arago.Engine.StepFeuClassesExtincteurs,
      feu_technique_recond: window.Arago.Engine.StepFeuTechniqueRecond,
      ssi_analyse_levee: window.Arago.Engine.StepSsiAnalyseLevee,
      ssi_rearmement_das: window.Arago.Engine.StepSsiRearmementDas,
      secours_protection: window.Arago.Engine.StepSecoursProtection,
      secours_surveillance: window.Arago.Engine.StepSecoursSurveillance,
      secours_malaise_pls: window.Arago.Engine.StepSecoursMalaisePls,
      secours_rcp_dae: window.Arago.Engine.StepSecoursRcpDae,
      mgmt_prise_poste: window.Arago.Engine.StepMgmtPrisePoste,
      mgmt_formation_crise: window.Arago.Engine.StepMgmtFormationCrise,
      evaluation: window.Arago.Engine.StepEvaluation,
      fiche_activite_e32: window.Arago.Engine.StepFicheActiviteE32
    };

    var handler = map[etape.type];
    if (handler && handler.render) {
      handler.render(ctx);
    } else {
      stage.innerHTML = '<div class="card">Type d\'étape non supporté : ' + etape.type + '</div>';
    }
  },

  renderSelfEvalBox: function (stepId, criteriaList) {
    var saved = this.moduleState.autoEvaluations[stepId] || {};
    var levels = [
      { v: "0", lbl: "- - Débutant" },
      { v: "1", lbl: "- + Fonctionnel" },
      { v: "2", lbl: "+ Maîtrise" },
      { v: "3", lbl: "++ Expert" }
    ];
    var rows = criteriaList.map(function (c, i) {
      var cur = saved["c" + i] || "";
      var pills = levels.map(function (l) {
        return '<button type="button" class="level-pill' + (cur === l.v ? " active" : "") + '" data-c="c' + i + '" data-v="' + l.v + '">' + l.lbl + '</button>';
      }).join("");
      return '<div class="self-eval-row"><div><strong>' + c.code + '</strong> — ' + c.label + '</div><div class="level-pills">' + pills + '</div></div>';
    }).join("");

    return (
      '<div class="self-eval-box" id="self-eval-' + stepId + '">' +
        '<div class="section-title" style="margin-top:0;">Auto-évaluation de l\'étape</div>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Positionnez-vous honnêtement après comparaison avec les corrigés pour débloquer l\'étape suivante.</p>' +
        rows +
        '<div class="field-group" style="margin-top:12px;">' +
          '<label>Mes points à améliorer sur cette étape</label>' +
          '<input type="text" id="self-eval-note-' + stepId + '" value="' + (saved.note || "").replace(/"/g, "&quot;") + '" placeholder="Notez librement votre point de vigilance ou axe d\'amélioration personnel..." />' +
        '</div>' +
      '</div>'
    );
  },

  bindSelfEvalBox: function (stepId, criteriaCount, onCompleteChange) {
    var self = this;
    var box = document.getElementById("self-eval-" + stepId);
    if (!box) return;
    var data = Object.assign({}, this.moduleState.autoEvaluations[stepId] || {});

    function checkDone() {
      var count = 0;
      for (var i = 0; i < criteriaCount; i++) {
        if (data["c" + i]) count++;
      }
      if (onCompleteChange) onCompleteChange(count === criteriaCount);
    }

    box.querySelectorAll(".level-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var c = btn.getAttribute("data-c");
        var v = btn.getAttribute("data-v");
        data[c] = v;
        box.querySelectorAll('.level-pill[data-c="' + c + '"]').forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        self.saveSelfEval(stepId, data);
        checkDone();
      });
    });

    var noteEl = document.getElementById("self-eval-note-" + stepId);
    if (noteEl) {
      noteEl.addEventListener("input", function () {
        data.note = noteEl.value;
        self.saveSelfEval(stepId, data);
      });
    }
    checkDone();
  }
};
