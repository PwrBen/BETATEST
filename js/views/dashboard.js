window.Arago = window.Arago || {};

window.Arago.Dashboard = {
  referentiel: null,
  registry: [],
  activeTier: "all",
  activeFilter: "all",

  TIERS: [
    {
      id: "seconde",
      badge: "Palier 1 · Seconde",
      titre: "Arrivée en Seconde → APS · SSIAP 1 · PSC/SST",
      desc: "Acquérir les réflexes de base du terrain : accueil véhicules, surveillance/vol, extinction d'un départ de feu et protection/dégagement d'urgence."
    },
    {
      id: "premiere",
      badge: "Palier 2 · Première",
      titre: "Consolidation → APS Confirmé · SSI · SST / PSE1",
      desc: "Gérer des dispositifs complexes : filtrage rassemblement (> 300 pers.), exploitation tableau SSI & DAS, malaise évolutif (PLS/RCP/DAE), constat 3D et intrusion nocturne."
    },
    {
      id: "terminale",
      badge: "Palier 3 · Terminale",
      titre: "Maîtrise & Prépa Concours → Police · Gendarmerie · Pompier · PSE2 · SSIAP 2",
      desc: "Monter au niveau examen et concours : Vigipirate/colis suspect, rixe armée & légitime défense, Police Municipale (APJA / CPP 2029) et management d'équipe en crise au PCS."
    }
  ],

  init: function () {
    window.Arago.Config.checkProtocol();
    window.Arago.Theme.init();
    var self = this;

    this.bindWelcomePortal();

    var params = new URLSearchParams(window.location.search);
    var forceWelcome = params.get("accueil") === "1";

    if (forceWelcome || !window.Arago.Auth.isAuthenticated()) {
      this.showWelcomePortal();
      return;
    }

    this.bootDashboard();
  },

  showWelcomePortal: function () {
    var wp = document.getElementById("welcome-portal");
    var app = document.getElementById("dashboard-app");
    if (wp) wp.style.display = "block";
    if (app) app.style.display = "none";
  },

  bootDashboard: function () {
    var self = this;
    var wp = document.getElementById("welcome-portal");
    var app = document.getElementById("dashboard-app");
    if (wp) wp.style.display = "none";
    if (app) app.style.display = "block";

    // Nettoyer ?accueil=1 de l'URL si présent
    if (window.history && window.history.replaceState && window.location.search.indexOf("accueil=1") !== -1) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (!this._navBound) {
      window.Arago.Store.bindNavIO(function () {
        self.refreshIdentityFields();
        self.render();
      });
      this._navBound = true;
    }

    if (this.referentiel && this.registry.length > 0) {
      this.refreshIdentityFields();
      this.render();
      return;
    }

    Promise.all([
      window.Arago.Config.fetchJSON("data/referentiel.json"),
      window.Arago.Config.fetchJSON("data/modules-registry.json")
    ]).then(function (results) {
      self.referentiel = results[0];
      self.registry = results[1].slice().sort(function (a, b) { return (a.ordre || 99) - (b.ordre || 99); });
      self.bindIdentity();
      self.bindFilters();
      self.render();
    }).catch(function (err) {
      console.error(err);
      window.Arago.Config.showToast("Erreur de chargement des données : " + err.message, 6000);
    });
  },

  bindWelcomePortal: function () {
    var self = this;
    var wp = document.getElementById("welcome-portal");
    if (!wp || this._welcomeBound) return;
    this._welcomeBound = true;

    window.Arago.Auth._bindPwdToggles(wp);

    var formNew = document.getElementById("welcome-form-new");
    var formLoad = document.getElementById("welcome-form-load");

    wp.querySelectorAll(".welcome-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        wp.querySelectorAll(".welcome-tab").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        var mode = tab.getAttribute("data-wtab");
        formNew.style.display = mode === "new" ? "block" : "none";
        formLoad.style.display = mode === "load" ? "block" : "none";
      });
    });

    formNew.addEventListener("submit", function (e) {
      e.preventDefault();
      var nom = document.getElementById("w_nom").value.trim();
      var prenom = document.getElementById("w_prenom").value.trim();
      var classe = document.getElementById("w_classe").value.trim();
      var mailProf = document.getElementById("w_mail_prof").value.trim();
      var pwd = document.getElementById("w_pwd").value;
      var pwd2 = document.getElementById("w_pwd2").value;
      var errEl = document.getElementById("w_new_err");

      if (!nom || !prenom || !classe) {
        errEl.innerHTML = '<div class="feedback-banner warn" style="margin:0;">Veuillez renseigner votre Nom, votre Prénom et votre Classe.</div>';
        return;
      }
      if (pwd.length < 4) {
        errEl.innerHTML = '<div class="feedback-banner warn" style="margin:0;">Votre mot de passe doit contenir au moins 4 caractères.</div>';
        return;
      }
      if (pwd !== pwd2) {
        errEl.innerHTML = '<div class="feedback-banner veto" style="margin:0;">Les deux mots de passe ne correspondent pas.</div>';
        return;
      }

      errEl.innerHTML = "";
      window.Arago.Auth.createSession(nom, prenom, classe, pwd, mailProf);
      window.Arago.Config.showToast("Bienvenue " + prenom + " " + nom.toUpperCase() + " (" + classe + ") !");
      self.bootDashboard();
    });

    formLoad.addEventListener("submit", function (e) {
      e.preventDefault();
      var fileInput = document.getElementById("w_load_file");
      var nom = document.getElementById("w_load_nom").value;
      var prenom = document.getElementById("w_load_prenom").value;
      var pwd = document.getElementById("w_load_pwd").value;
      var errEl = document.getElementById("w_load_err");

      if (!fileInput.files || !fileInput.files[0]) {
        errEl.innerHTML = '<div class="feedback-banner warn" style="margin:0;">Sélectionnez d\'abord votre fichier de sauvegarde (.json).</div>';
        return;
      }

      var reader = new FileReader();
      reader.onload = function (ev) {
        var parsed = null;
        try {
          parsed = JSON.parse(ev.target.result);
        } catch (err) {
          errEl.innerHTML = '<div class="feedback-banner veto" style="margin:0;">Fichier JSON illisible ou corrompu.</div>';
          return;
        }
        var res = window.Arago.Auth.unsealImport(parsed, nom, prenom, pwd);
        if (!res.ok) {
          errEl.innerHTML = '<div class="feedback-banner veto" style="margin:0;">' + res.error + '</div>';
          return;
        }
        errEl.innerHTML = "";
        window.Arago.Store.save(res.state);
        window.Arago.Config.showToast("Dossier déverrouillé ! Bienvenue " + res.state.eleve.nom + ".");
        self.bootDashboard();
      };
      reader.readAsText(fileInput.files[0]);
    });
  },

  refreshIdentityFields: function () {
    var st = window.Arago.Store.load();
    var map = [
      ["hub_nom", "nom"],
      ["hub_classe", "classe"],
      ["hub_carte", "cartePro"],
      ["hub_mail_prof", "emailEnseignant"]
    ];
    map.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el) el.value = st.eleve[pair[1]] || "";
    });
  },

  bindIdentity: function () {
    this.refreshIdentityFields();
    [["hub_carte", "cartePro"], ["hub_mail_prof", "emailEnseignant"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el) return;
      el.addEventListener("input", function () {
        var patch = {};
        patch[pair[1]] = el.value;
        window.Arago.Store.updateEleve(patch);
      });
    });
  },

  bindFilters: function () {
    var self = this;
    document.querySelectorAll("#parcours-filter-bar .filter-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        self.setTierFilter(btn.getAttribute("data-tier"));
      });
    });
    document.querySelectorAll("#fonction-filter-bar .filter-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("#fonction-filter-bar .filter-chip").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        self.activeFilter = btn.getAttribute("data-filter");
        self.renderModules();
      });
    });
  },

  setTierFilter: function (tierId) {
    this.activeTier = tierId;
    document.querySelectorAll("#parcours-filter-bar .filter-chip").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tier") === tierId);
    });
    document.querySelectorAll(".parcours-card").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-tier-card") === tierId);
    });
    this.renderModules();
  },

  render: function () {
    var st = window.Arago.Store.load();
    var stats = window.Arago.Sync.computeStats(this.referentiel, st);
    var mention = window.Arago.Config.getMention(stats.noteGlobale);

    var kpiPct = document.getElementById("kpi-progress");
    var kpiComp = document.getElementById("kpi-comp-count");
    var kpiNote = document.getElementById("kpi-note");
    var kpiMention = document.getElementById("kpi-mention");
    var kpiMods = document.getElementById("kpi-modules");
    var kpiModsSub = document.getElementById("kpi-modules-sub");

    if (kpiPct) kpiPct.textContent = stats.progressPct + "%";
    if (kpiComp) kpiComp.textContent = stats.evaluatedCriteria + " / " + stats.totalCriteria + " compétences évaluées";
    if (kpiNote) kpiNote.textContent = stats.noteGlobale !== null ? stats.noteGlobale.toFixed(1) + "/20" : "—";
    if (kpiMention) {
      kpiMention.textContent = mention ? mention.label : "En attente";
      kpiMention.style.color = mention ? mention.color : "var(--text-muted)";
    }

    var dispoCount = this.registry.filter(function (m) { return m.statut === "disponible"; }).length;
    var validesCount = this.registry.filter(function (m) {
      return st.modules[m.id] && st.modules[m.id].statut === "valide";
    }).length;
    if (kpiMods) kpiMods.textContent = validesCount + " / " + dispoCount;
    if (kpiModsSub) kpiModsSub.textContent = "Parcours 3 ans : Seconde (4) · Première (5) · Terminale (4)";

    this.renderFonctions(stats);
    this.renderParcoursStepper(st);
    this.renderModules();
  },

  renderFonctions: function (stats) {
    var container = document.getElementById("fonctions-grid");
    if (!container) return;
    container.innerHTML = this.referentiel.fonctions.map(function (f) {
      var fs = stats.byFonction[f.id];
      var noteTxt = fs.note !== null ? fs.note.toFixed(1) + " / 20" : "— / 20";
      return (
        '<div class="f-card">' +
          '<div class="f-card-top">' +
            '<div class="f-card-title">' + f.shortLabel + '</div>' +
            '<div class="f-card-note">' + noteTxt + '</div>' +
          '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + fs.pct + '%"></div></div>' +
          '<div class="f-card-meta">' + fs.evaluated + ' évaluée(s) · ' + fs.answered + ' / ' + fs.total + ' positionnée(s) (' + fs.pct + '%)</div>' +
        '</div>'
      );
    }).join("");
  },

  renderParcoursStepper: function (st) {
    var root = document.getElementById("parcours-stepper");
    if (!root) return;
    var self = this;

    root.innerHTML = this.TIERS.map(function (t) {
      var mods = self.registry.filter(function (m) { return m.parcours === t.id; });
      var done = mods.filter(function (m) { return st.modules[m.id] && st.modules[m.id].statut === "valide"; }).length;
      var pct = mods.length > 0 ? Math.round((done / mods.length) * 100) : 0;
      return (
        '<div class="parcours-card tier-' + t.id + (self.activeTier === t.id ? " active" : "") + '" data-tier-card="' + t.id + '">' +
          '<div class="parcours-card-top">' +
            '<span class="parcours-tag ' + t.id + '">' + t.badge + '</span>' +
            '<strong style="font-family:var(--font-cond);font-size:13px;">' + done + ' / ' + mods.length + ' validé(s)</strong>' +
          '</div>' +
          '<div class="parcours-title">' + t.titre + '</div>' +
          '<div class="parcours-sub">' + t.desc + '</div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        '</div>'
      );
    }).join("");

    root.querySelectorAll("[data-tier-card]").forEach(function (card) {
      card.addEventListener("click", function () {
        var tid = card.getAttribute("data-tier-card");
        self.setTierFilter(self.activeTier === tid ? "all" : tid);
      });
    });
  },

  renderCard: function (m, st) {
    var ms = st.modules[m.id];
    var isDispo = m.statut === "disponible";
    var statusBadge = '<span class="badge badge-soon">À venir</span>';
    var cta = '<button class="btn btn-secondary" disabled>Bientôt disponible</button>';

    if (isDispo) {
      if (ms && ms.statut === "valide") {
        statusBadge = '<span class="badge badge-ok">Validé · ' + ms.evaluation.noteSur20.toFixed(1) + '/20</span>';
        cta = '<a class="btn btn-secondary" href="module.html?id=' + encodeURIComponent(m.id) + '">Ouvrir / E32</a>';
      } else if (ms && ms.statut === "a-revoir") {
        statusBadge = '<span class="badge badge-veto">À reprendre · Veto</span>';
        cta = '<a class="btn btn-danger" href="module.html?id=' + encodeURIComponent(m.id) + '">Reprendre</a>';
      } else if (ms && ms.etapeCourante > 0) {
        var maxStep = (ms.etapesTotal ? ms.etapesTotal - 1 : 5);
        statusBadge = '<span class="badge badge-progress">En cours · Étape ' + ms.etapeCourante + '/' + maxStep + '</span>';
        cta = '<a class="btn btn-primary" href="module.html?id=' + encodeURIComponent(m.id) + '">Reprendre</a>';
      } else {
        statusBadge = '<span class="badge badge-fn">Disponible</span>';
        cta = '<a class="btn btn-primary" href="module.html?id=' + encodeURIComponent(m.id) + '">Démarrer</a>';
      }
    }

    var tags = m.competencesCibles.map(function (c) {
      var code = c.replace(/^c_/, "").replace(/_/g, " ").toUpperCase().replace(/^A(\d)(\d)/, "A$1.$2");
      return '<span class="comp-tag">' + code + '</span>';
    }).join("");

    var numStr = m.ordre ? "#" + (m.ordre < 10 ? "0" : "") + m.ordre : "";
    var hasPdf = Boolean(ms && (ms.evaluation || (ms.brouillons && ms.brouillons.ficheE32 && ms.brouillons.ficheE32.validated)));
    var hasE32 = Boolean(ms && ms.brouillons && ms.brouillons.ficheE32 && ((ms.brouillons.ficheE32.structureIMM || "").trim() || (ms.brouillons.ficheE32.deroulAvant || "").trim()));

    return (
      '<article class="module-card ' + (isDispo ? "" : "coming-soon") + '">' +
        '<div class="module-card-head">' +
          '<div>' + (numStr ? '<span class="mod-num-badge">' + numStr + '</span>' : '') + '<span class="badge badge-fn">' + m.fonctionLabel + '</span></div>' +
          statusBadge +
        '</div>' +
        '<div class="module-card-body">' +
          (m.objectifMetier ? '<div class="mod-cap-tag">🎯 ' + m.objectifMetier + '</div>' : '') +
          '<h3>' + m.titre + '</h3>' +
          '<p>' + m.resume + '</p>' +
          '<div class="comp-tags">' + tags + '</div>' +
        '</div>' +
        '<div class="module-card-foot">' +
          '<span class="module-meta">⏱ ' + m.duree + ' · ' + m.niveau + '</span>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
            (hasE32
              ? '<button type="button" class="nav-btn" data-docx-mod="' + m.id + '" title="Télécharger la Fiche d\'Activité au format Word (.docx) modifiable">📝 Word</button>'
              : '') +
            (hasPdf
              ? '<button type="button" class="nav-btn" data-pdf-mod="' + m.id + '" title="Télécharger le Dossier PDF complet (Évaluation + Fiche E32) pour l\'enseignant">📥 PDF Prof</button>'
              : '') +
            ((ms && ms.brouillons && ms.brouillons.ldvelh && ms.brouillons.ldvelh.completed)
              ? '<button type="button" class="nav-btn" data-open-sheet="' + m.id + '" title="Imprimer la fiche de procédure">📋 Proc.</button>'
              : '') +
            '<button type="button" class="btn-raz-mini" data-raz-mod="' + m.id + '" title="Remise à zéro du module ' + numStr + ' (mot de passe enseignant)">🔄 RAZ</button>' +
            cta +
          '</div>' +
        '</div>' +
      '</article>'
    );
  },

  renderModules: function () {
    var container = document.getElementById("modules-grid");
    if (!container) return;
    var st = window.Arago.Store.load();
    var self = this;

    var tiersToShow = this.TIERS.filter(function (t) {
      return self.activeTier === "all" || self.activeTier === t.id;
    });

    var html = "";
    tiersToShow.forEach(function (t) {
      var list = self.registry.filter(function (m) {
        var okTier = m.parcours === t.id;
        var okFonc = self.activeFilter === "all" || m.fonction === self.activeFilter;
        return okTier && okFonc;
      });
      if (list.length === 0) return;

      html +=
        '<section class="tier-section">' +
          '<div class="tier-section-head ' + t.id + '">' +
            '<h2>' + t.badge.toUpperCase() + ' — ' + t.titre + '</h2>' +
            '<span>' + list.length + ' module' + (list.length > 1 ? 's' : '') + '</span>' +
          '</div>' +
          '<div class="modules-grid">' +
            list.map(function (m) { return self.renderCard(m, st); }).join("") +
          '</div>' +
        '</section>';
    });

    container.innerHTML = html || '<div class="card"><p style="color:var(--text-muted);">Aucun module ne correspond à cette combinaison de filtres.</p></div>';

    container.querySelectorAll("[data-docx-mod]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-docx-mod");
        var meta = self.registry.filter(function (x) { return x.id === mid; })[0];
        if (window.Arago.E32DocxExport) {
          window.Arago.E32DocxExport.downloadDocx(mid, meta);
        }
      });
    });

    container.querySelectorAll("[data-pdf-mod]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-pdf-mod");
        var meta = self.registry.filter(function (x) { return x.id === mid; })[0];
        if (window.Arago.ModulePdfExport) {
          window.Arago.ModulePdfExport.generateModulePdf(mid, meta, self.referentiel);
        }
      });
    });

    container.querySelectorAll("[data-open-sheet]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-open-sheet");
        var meta = self.registry.filter(function (x) { return x.id === mid; })[0];
        if (window.Arago.ProcedureSheet) {
          window.Arago.ProcedureSheet.openPrintableSheet(mid, meta);
        }
      });
    });

    container.querySelectorAll("[data-raz-mod]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-raz-mod");
        var meta = self.registry.filter(function (x) { return x.id === mid; })[0];
        if (window.Arago.Auth) {
          window.Arago.Auth.openModuleResetModal(mid, meta, function () {
            self.render();
          });
        }
      });
    });
  }
};
