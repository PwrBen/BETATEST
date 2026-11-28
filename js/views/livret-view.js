window.Arago = window.Arago || {};

window.Arago.LivretView = {
  referentiel: null,
  registry: [],

  init: function () {
    window.Arago.Config.checkProtocol();
    window.Arago.Theme.init();
    if (window.Arago.Auth && !window.Arago.Auth.requireAuthOrRedirect()) return;
    window.Arago.Store.bindNavIO();

    Promise.all([
      window.Arago.Config.fetchJSON("data/referentiel.json"),
      window.Arago.Config.fetchJSON("data/modules-registry.json")
    ]).then(function (res) {
      this.referentiel = res[0];
      this.registry = res[1];
      this.renderStructure();
      this.hydrateFromStore();
      this.renderProcedureSheets();
      this.bindEvents();
      this.recalc();
    }.bind(this)).catch(function (err) {
      console.error(err);
      window.Arago.Config.showToast("Erreur chargement référentiel : " + err.message, 6000);
    });
  },

  renderStructure: function () {
    var root = document.getElementById("livret-fonctions-root");
    if (!root) return;

    root.innerHTML = this.referentiel.fonctions.map(function (fonc) {
      var actsHTML = fonc.activites.map(function (act) {
        var rowsHTML = act.criteres.map(function (c) {
          return (
            '<tr data-comp="' + c.name + '">' +
              '<td class="td-tache">' +
                '<div>' + c.tache + '</div>' +
                '<div class="provenance-line" id="prov_' + c.name + '"></div>' +
              '</td>' +
              '<td class="td-critere">' + c.critere + '</td>' +
              '<td class="td-note" colspan="5">' +
                '<div class="radio-scale">' +
                  '<label><input type="radio" name="' + c.name + '" value="0"><span class="radio-btn radio-btn-mm">- -</span></label>' +
                  '<label><input type="radio" name="' + c.name + '" value="1"><span class="radio-btn radio-btn-mp">- +</span></label>' +
                  '<label><input type="radio" name="' + c.name + '" value="2"><span class="radio-btn radio-btn-p">+</span></label>' +
                  '<label><input type="radio" name="' + c.name + '" value="3"><span class="radio-btn radio-btn-pp">++</span></label>' +
                  '<label><input type="radio" name="' + c.name + '" value="na"><span class="radio-btn radio-btn-na">N/E</span></label>' +
                '</div>' +
              '</td>' +
            '</tr>'
          );
        }).join("");

        return (
          '<div class="activite-block">' +
            '<div class="activite-header">' + act.label + '</div>' +
            '<table class="eval-table"><thead><tr>' +
              '<th>Tâche</th><th>Critères d\'évaluation</th>' +
              '<th>- -</th><th>- +</th><th>+</th><th>++</th><th>N/E</th>' +
            '</tr></thead><tbody>' + rowsHTML + '</tbody></table>' +
          '</div>'
        );
      }).join("");

      return (
        '<div class="fonction-block" id="bloc-' + fonc.id + '">' +
          '<div class="fonction-header">' + fonc.label + '</div>' +
          '<div class="fonction-body">' + actsHTML +
            '<div class="comment-note-row">' +
              '<label>Commentaire &amp; suivi — ' + fonc.shortLabel + '</label>' +
              '<textarea id="comment_' + fonc.id + '" placeholder="Observations, points forts, axes d\'amélioration…"></textarea>' +
              '<div class="note-fonction-wrap">' +
                '<div class="note-fonction-auto">Note automatique ' + fonc.id.toUpperCase() + ' : <span id="noteAuto_' + fonc.id + '" class="note-auto-val">—</span> / 20</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  },

  hydrateFromStore: function () {
    var st = window.Arago.Store.load();

    // Identité
    var idFields = [
      ["nom_eleve", "nom"],
      ["classe_eleve", "classe"],
      ["nom_entreprise", "entreprise"],
      ["nom_tuteur", "tuteur"],
      ["tel_tuteur", "tel_tuteur"]
    ];
    idFields.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el) el.value = st.eleve[pair[1]] || "";
    });

    // Commentaires et note tuteur
    ["f1", "f2", "f3", "f4"].forEach(function (fid) {
      var ta = document.getElementById("comment_" + fid);
      if (ta) ta.value = st.livret.commentaires[fid] || "";
    });
    var nt = document.getElementById("noteTuteur");
    if (nt) nt.value = st.livret.noteTuteur || "";

    // Radios et provenances
    this.syncRadiosAndProvenance(st);
  },

  syncRadiosAndProvenance: function (state) {
    var self = this;
    this.referentiel.fonctions.forEach(function (f) {
      f.activites.forEach(function (a) {
        a.criteres.forEach(function (c) {
          var res = window.Arago.Sync.resolveCompetency(state, c.name);
          var radios = document.querySelectorAll('input[name="' + c.name + '"]');
          radios.forEach(function (r) { r.checked = (res.valeur !== null && r.value === res.valeur); });

          var provEl = document.getElementById("prov_" + c.name);
          if (!provEl) return;
          if (res.source === "auto" && res.autoEntry) {
            var pts = window.Arago.Config.POINTS[res.valeur];
            var vetoHtml = res.autoEntry.veto ? '<span class="prov-badge prov-veto">⚠ Veto légal</span>' : "";
            provEl.innerHTML =
              '<span class="prov-badge prov-auto">Validé via : ' + res.autoEntry.moduleTitre + ' (' + pts + '/20 · ' + res.autoEntry.date + ')</span>' + vetoHtml;
          } else if (res.source === "manual") {
            var resetBtn = res.autoEntry
              ? '<button type="button" class="prov-reset" data-reset="' + c.name + '">Rétablir auto</button>'
              : "";
            provEl.innerHTML = '<span class="prov-badge prov-manual">Positionné manuellement</span>' + resetBtn;
          } else {
            provEl.innerHTML = "";
          }
        });
      });
    });

    // Bind reset buttons
    document.querySelectorAll(".prov-reset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-reset");
        var st = window.Arago.Store.load();
        delete st.livret.surchargesManuelles[key];
        window.Arago.Store.save(st);
        self.syncRadiosAndProvenance(st);
        self.recalc();
        window.Arago.Config.showToast("Note automatique du module rétablie.");
      });
    });
  },

  bindEvents: function () {
    var self = this;

    // Identité -> Store
    var idFields = [
      ["nom_eleve", "nom"],
      ["classe_eleve", "classe"],
      ["nom_entreprise", "entreprise"],
      ["nom_tuteur", "tuteur"],
      ["tel_tuteur", "tel_tuteur"]
    ];
    idFields.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el) return;
      el.addEventListener("input", function () {
        var patch = {};
        patch[pair[1]] = el.value;
        window.Arago.Store.updateEleve(patch);
      });
    });

    // Commentaires -> Store
    ["f1", "f2", "f3", "f4"].forEach(function (fid) {
      var ta = document.getElementById("comment_" + fid);
      if (!ta) return;
      ta.addEventListener("input", function () {
        var st = window.Arago.Store.load();
        st.livret.commentaires[fid] = ta.value;
        window.Arago.Store.save(st);
        self.updateAppreciations(st);
      });
    });

    // Note tuteur -> Store
    var nt = document.getElementById("noteTuteur");
    if (nt) {
      nt.addEventListener("input", function () {
        var st = window.Arago.Store.load();
        st.livret.noteTuteur = nt.value;
        window.Arago.Store.save(st);
      });
    }

    // Radios -> Surcharge manuelle
    document.getElementById("livret-fonctions-root").addEventListener("change", function (e) {
      if (e.target && e.target.type === "radio") {
        var key = e.target.name;
        var val = e.target.value;
        var st = window.Arago.Store.load();
        st.livret.surchargesManuelles[key] = val;
        window.Arago.Store.save(st);
        self.syncRadiosAndProvenance(st);
        self.recalc();
      }
    });

    // Sticky bar au scroll
    window.addEventListener("scroll", function () {
      var bar = document.getElementById("sticky-bar");
      if (!bar) return;
      if (window.scrollY > 170) bar.classList.add("visible");
      else bar.classList.remove("visible");
    });

    // Recalcul couleurs au changement de thème
    document.addEventListener("arago:themechange", function () {
      self.recalc();
    });

    // Modale N/E clic extérieur
    var modal = document.getElementById("modal-ne");
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) self.fermerModal();
      });
    }
  },

  recalc: function () {
    var st = window.Arago.Store.load();
    var stats = window.Arago.Sync.computeStats(this.referentiel, st);
    var mention = window.Arago.Config.getMention(stats.noteGlobale);

    document.getElementById("noteCalc").textContent = stats.noteGlobale !== null ? stats.noteGlobale.toFixed(1) : "—";
    document.getElementById("nbEval").textContent = stats.evaluatedCriteria;

    var mentEl = document.getElementById("mentionCalc");
    var mentDet = document.getElementById("mentionDetail");
    if (mention) {
      mentEl.textContent = mention.label;
      mentEl.style.color = mention.color;
      mentDet.textContent = mention.detail;
    } else {
      mentEl.textContent = "—";
      mentEl.style.color = "var(--text-muted)";
      mentDet.textContent = "Évaluez des critères ou validez un module pour obtenir la proposition";
    }

    ["f1", "f2", "f3", "f4"].forEach(function (fid) {
      var n = stats.byFonction[fid].note;
      var el = document.getElementById("noteAuto_" + fid);
      if (el) el.textContent = n !== null ? n.toFixed(1) : "—";
      var badge = document.getElementById("appBadge_" + fid);
      if (badge) badge.textContent = (n !== null ? n.toFixed(1) : "—") + " / 20";
    });

    document.getElementById("progressBar").style.width = stats.progressPct + "%";
    document.getElementById("progressPct").textContent = stats.progressPct;
    document.getElementById("stickyBar").style.width = stats.progressPct + "%";
    document.getElementById("stickyPct").textContent = stats.progressPct;
    document.getElementById("stickyNote").textContent = stats.noteGlobale !== null ? stats.noteGlobale.toFixed(1) : "—";

    var sm = document.getElementById("stickyMention");
    if (mention) { sm.textContent = mention.label; sm.style.color = mention.color; }
    else { sm.textContent = "—"; sm.style.color = "rgba(255,255,255,0.4)"; }

    this.updateAppreciations(st);
  },

  updateAppreciations: function (st) {
    ["f1", "f2", "f3", "f4"].forEach(function (fid) {
      var txt = (st.livret.commentaires[fid] || "").trim();
      var el = document.getElementById("appText_" + fid);
      if (el) {
        el.textContent = txt || "Aucun commentaire saisi.";
        el.className = "appre-text" + (txt ? "" : " empty");
      }
    });
  },

  renderProcedureSheets: function () {
    var root = document.getElementById("livret-procedures-root");
    var badge = document.getElementById("proc-count-badge");
    if (!root || !window.Arago.ProcedureSheet) return;
    var st = window.Arago.Store.load();
    var sheets = window.Arago.ProcedureSheet.collectAllSheets(this.registry, st);
    if (badge) badge.textContent = sheets.length + " fiche(s) réalisée(s)";

    if (sheets.length === 0) {
      root.innerHTML = '<div style="font-size:13px;color:var(--text-muted);font-style:italic;">Aucune fiche de procédure réalisée pour le moment. Dès que l\'élève réalise un parcours « Livre dont vous êtes le Héros » ou une évaluation de module, sa fiche apparaît ici pour consultation et impression.</div>';
      return;
    }

    var self = this;
    root.innerHTML = sheets.map(function (sh, idx) {
      var ldInfo = sh.ldvelh
        ? (sh.ldvelh.completed ? "Parcours LDVELH validé (" + sh.ldvelh.steps.length + " étapes)" : "Parcours LDVELH en cours")
        : "Productions écrites";
      var evInfo = sh.evaluation ? (" · Éval : " + sh.evaluation.noteSur20.toFixed(1) + "/20") : "";
      return (
        '<div class="proc-card-item">' +
          '<div class="proc-card-top">' +
            '<div>' +
              '<div class="proc-card-title">' + sh.titre + '</div>' +
              '<div class="proc-card-meta">' + ldInfo + evInfo + ' · Mis à jour le ' + sh.date + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="nav-btn" data-toggle-proc="' + idx + '">👁 Consulter la fiche</button>' +
              '<button type="button" class="nav-btn nav-btn-primary" data-print-proc="' + sh.moduleId + '">🖨 Fiche Procédure</button>' +
              (sh.ficheE32 ? '<button type="button" class="nav-btn" data-print-e32="' + sh.moduleId + '">📑 Fiche E32</button>' : '') +
              '<button type="button" class="nav-btn" data-pdf-module="' + sh.moduleId + '" title="Télécharger le dossier PDF complet du module pour validation enseignant">📥 PDF Dossier</button>' +
            '</div>' +
          '</div>' +
          '<div class="proc-inline-body" id="proc-body-' + idx + '">' +
            window.Arago.ProcedureSheet.renderInlinePreviewHTML(sh) +
          '</div>' +
        '</div>'
      );
    }).join("");

    root.querySelectorAll("[data-toggle-proc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = btn.getAttribute("data-toggle-proc");
        var body = document.getElementById("proc-body-" + idx);
        if (!body) return;
        var isOpen = body.classList.toggle("open");
        btn.textContent = isOpen ? "Masquer la fiche" : "👁 Consulter la fiche";
      });
    });

    root.querySelectorAll("[data-print-proc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-print-proc");
        var meta = self.registry.filter(function (m) { return m.id === mid; })[0];
        window.Arago.ProcedureSheet.openPrintableSheet(mid, meta);
      });
    });

    root.querySelectorAll("[data-print-e32]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-print-e32");
        var meta = self.registry.filter(function (m) { return m.id === mid; })[0];
        window.Arago.ProcedureSheet.openPrintableE32Sheet(mid, meta);
      });
    });

    root.querySelectorAll("[data-pdf-module]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mid = btn.getAttribute("data-pdf-module");
        var meta = self.registry.filter(function (m) { return m.id === mid; })[0];
        if (window.Arago.ModulePdfExport) {
          window.Arago.ModulePdfExport.generateModulePdf(mid, meta, self.referentiel);
        }
      });
    });
  },

  collectExportData: function () {
    var st = window.Arago.Store.load();
    var stats = window.Arago.Sync.computeStats(this.referentiel, st);
    var valMap = {};
    Object.keys(stats.resolvedMap).forEach(function (k) {
      valMap[k] = stats.resolvedMap[k].valeur;
    });
    return {
      eleve: st.eleve.nom || "",
      classe: st.eleve.classe || "",
      entreprise: st.eleve.entreprise || "",
      tuteur: st.eleve.tuteur || "",
      tel: st.eleve.tel_tuteur || "",
      comment_f1: st.livret.commentaires.f1 || "",
      comment_f2: st.livret.commentaires.f2 || "",
      comment_f3: st.livret.commentaires.f3 || "",
      comment_f4: st.livret.commentaires.f4 || "",
      noteAuto_f1: stats.byFonction.f1.note !== null ? stats.byFonction.f1.note.toFixed(1) : "—",
      noteAuto_f2: stats.byFonction.f2.note !== null ? stats.byFonction.f2.note.toFixed(1) : "—",
      noteAuto_f3: stats.byFonction.f3.note !== null ? stats.byFonction.f3.note.toFixed(1) : "—",
      noteAuto_f4: stats.byFonction.f4.note !== null ? stats.byFonction.f4.note.toFixed(1) : "—",
      noteCalc: stats.noteGlobale !== null ? stats.noteGlobale.toFixed(1) : "—",
      noteTuteur: st.livret.noteTuteur || "Non renseignée",
      mention: document.getElementById("mentionCalc").textContent,
      valMap: valMap,
      resolvedMap: stats.resolvedMap,
      procedureSheets: window.Arago.ProcedureSheet ? window.Arago.ProcedureSheet.collectAllSheets(this.registry, st) : []
    };
  },

  validateBeforeExport: function () {
    var d = this.collectExportData();
    if (!d.eleve) {
      window.Arago.Config.showToast("⚠ Veuillez saisir le nom de l'élève.");
      return false;
    }
    return true;
  },

  _pendingAction: null,

  triggerExport: function (action) {
    if (!this.validateBeforeExport()) return;
    var st = window.Arago.Store.load();
    var stats = window.Arago.Sync.computeStats(this.referentiel, st);
    var manquants = stats.totalCriteria - stats.answeredCriteria;
    if (manquants > 0) {
      this._pendingAction = action;
      document.getElementById("modal-ne-count").textContent = manquants;
      document.getElementById("modal-ne").classList.add("open");
      return;
    }
    this._executeAction(action);
  },

  completerNE: function () {
    var st = window.Arago.Store.load();
    var stats = window.Arago.Sync.computeStats(this.referentiel, st);
    Object.keys(stats.resolvedMap).forEach(function (k) {
      if (stats.resolvedMap[k].valeur === null) {
        st.livret.surchargesManuelles[k] = "na";
      }
    });
    window.Arago.Store.save(st);
    this.syncRadiosAndProvenance(st);
    this.recalc();
    this.fermerModal();
    this._executeAction(this._pendingAction);
  },

  envoyerDirectement: function () {
    this.fermerModal();
    this._executeAction(this._pendingAction);
  },

  fermerModal: function () {
    document.getElementById("modal-ne").classList.remove("open");
  },

  _executeAction: function (action) {
    var d = this.collectExportData();
    if (action === "pdf") {
      window.Arago.PdfExport.exportPDF(this.referentiel, d);
    } else {
      window.Arago.PdfExport.ouvrirCompteRenduMail(this.referentiel, d);
    }
  }
};
