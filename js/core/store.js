window.Arago = window.Arago || {};

window.Arago.Store = {
  defaultState: function () {
    return {
      version: "2.0",
      updatedAt: new Date().toISOString(),
      eleve: {
        nomFamille: "",
        prenom: "",
        nom: "",
        classe: "",
        cartePro: "",
        entreprise: "",
        tuteur: "",
        tel_tuteur: "",
        emailEnseignant: ""
      },
      auth: {
        authenticated: false,
        keyDigest: "",
        createdAt: null
      },
      modules: {},
      historiqueCompetences: {},
      livret: {
        surchargesManuelles: {},
        commentaires: { f1: "", f2: "", f3: "", f4: "" },
        noteTuteur: ""
      }
    };
  },

  load: function () {
    try {
      var raw = localStorage.getItem(window.Arago.Config.STORAGE_KEY);
      if (!raw) return this.defaultState();
      var parsed = JSON.parse(raw);
      var def = this.defaultState();
      var eleve = Object.assign({}, def.eleve, parsed.eleve || {});
      if (eleve.nomFamille || eleve.prenom) {
        eleve.nom = window.Arago.Auth
          ? window.Arago.Auth.formatFullName(eleve.nomFamille, eleve.prenom)
          : (eleve.nomFamille + " " + eleve.prenom).trim();
      }
      return {
        version: parsed.version || def.version,
        updatedAt: parsed.updatedAt || def.updatedAt,
        eleve: eleve,
        auth: Object.assign({}, def.auth, parsed.auth || {}),
        modules: parsed.modules || {},
        historiqueCompetences: parsed.historiqueCompetences || {},
        livret: {
          surchargesManuelles: (parsed.livret && parsed.livret.surchargesManuelles) || {},
          commentaires: Object.assign({}, def.livret.commentaires, (parsed.livret && parsed.livret.commentaires) || {}),
          noteTuteur: (parsed.livret && parsed.livret.noteTuteur) || ""
        }
      };
    } catch (e) {
      console.warn("Erreur lecture localStorage, réinitialisation:", e);
      return this.defaultState();
    }
  },

  save: function (state) {
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(window.Arago.Config.STORAGE_KEY, JSON.stringify(state));
    return state;
  },

  updateEleve: function (patch) {
    var st = this.load();
    Object.assign(st.eleve, patch);
    if (st.eleve.nomFamille || st.eleve.prenom) {
      st.eleve.nom = window.Arago.Auth
        ? window.Arago.Auth.formatFullName(st.eleve.nomFamille, st.eleve.prenom)
        : (st.eleve.nomFamille + " " + st.eleve.prenom).trim();
    }
    return this.save(st);
  },

  getModuleState: function (moduleId) {
    var st = this.load();
    if (!st.modules[moduleId]) {
      st.modules[moduleId] = {
        statut: "non-commence",
        etapeCourante: 0,
        etapesValidees: [],
        brouillons: {},
        autoEvaluations: {},
        evaluation: null,
        dateValidation: null
      };
      this.save(st);
    }
    return st.modules[moduleId];
  },

  saveModuleState: function (moduleId, moduleState) {
    var st = this.load();
    st.modules[moduleId] = moduleState;
    return this.save(st);
  },

  /**
   * Remise à 0 globale : efface l'ensemble des modules effectués et la fiche de compétences
   * tout en conservant le compte élève connecté.
   */
  resetAllProgress: function () {
    var st = this.load();
    st.modules = {};
    st.historiqueCompetences = {};
    st.livret = {
      surchargesManuelles: {},
      commentaires: { f1: "", f2: "", f3: "", f4: "" },
      noteTuteur: ""
    };
    return this.save(st);
  },

  /**
   * Remise à 0 d'un seul module : supprime sa progression et purge son historique dans le livret.
   */
  resetModule: function (moduleId) {
    var st = this.load();
    if (st.modules && st.modules[moduleId]) {
      delete st.modules[moduleId];
    }
    if (st.historiqueCompetences) {
      Object.keys(st.historiqueCompetences).forEach(function (compKey) {
        var list = st.historiqueCompetences[compKey];
        if (Array.isArray(list)) {
          var filtered = list.filter(function (entry) { return entry.moduleId !== moduleId; });
          if (filtered.length > 0) st.historiqueCompetences[compKey] = filtered;
          else delete st.historiqueCompetences[compKey];
        }
      });
    }
    return this.save(st);
  },

  /**
   * Efface complètement la session locale (pour changer d'élève sur un poste partagé).
   */
  clearFullSession: function () {
    localStorage.removeItem(window.Arago.Config.STORAGE_KEY);
  },

  /**
   * Exporte un fichier .json protégé par Nom + Prénom + Mot de passe
   */
  exportJSON: function () {
    var st = this.load();
    if (!window.Arago.Auth || !window.Arago.Auth.isAuthenticated(st)) {
      window.Arago.Config.showToast("Veuillez d'abord vous identifier sur la page d'accueil.");
      return;
    }
    var sealed = window.Arago.Auth.sealExport(st);
    var blob = new Blob([JSON.stringify(sealed, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    var safeName = (st.eleve.nom || "eleve").trim().replace(/[^a-zA-Z0-9_-]+/g, "_");
    a.href = URL.createObjectURL(blob);
    a.download = "dossier_arago_" + safeName + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    window.Arago.Config.showToast("Sauvegarde sécurisée téléchargée (.json) !");
  },

  bindNavIO: function (onDataChanged) {
    var btnExport = document.getElementById("btn-export-json");
    var btnImport = document.getElementById("btn-import-json");
    var btnResetAll = document.getElementById("btn-reset-all");
    var btnLogout = document.getElementById("btn-logout-home");
    var fileInput = document.getElementById("input-import-json");

    if (btnExport) {
      btnExport.addEventListener("click", function () {
        window.Arago.Store.exportJSON();
      });
    }
    if (btnImport && fileInput) {
      btnImport.addEventListener("click", function () { fileInput.click(); });
      fileInput.addEventListener("change", function () {
        if (fileInput.files && fileInput.files[0]) {
          window.Arago.Auth.openImportModal(fileInput.files[0], function () {
            if (onDataChanged) onDataChanged();
            else window.location.reload();
          });
          fileInput.value = "";
        }
      });
    }
    if (btnResetAll) {
      btnResetAll.addEventListener("click", function () {
        window.Arago.Auth.openGlobalResetModal(function () {
          if (onDataChanged) onDataChanged();
          else window.location.reload();
        });
      });
    }
    if (btnLogout) {
      btnLogout.addEventListener("click", function () {
        window.Arago.Auth.openLogoutModal();
      });
    }
  }
};
