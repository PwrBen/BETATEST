window.Arago = window.Arago || {};

window.Arago.ProcedureSheet = {
  /**
   * Construit l'objet structuré "Fiche de Procédure réalisée par l'élève"
   * à partir du store (parcours LDVELH + productions écrites du module + évaluation).
   */
  buildSheetData: function (moduleId, moduleMeta, state) {
    var st = state || window.Arago.Store.load();
    var ms = (st.modules && st.modules[moduleId]) || null;
    if (!ms) return null;

    var br = ms.brouillons || {};
    var ld = br.ldvelh || null;
    var ev = ms.evaluation || null;

    // Étapes de procédure issues du parcours LDVELH validé (ou en cours)
    var ldvelhSteps = [];
    if (ld && Array.isArray(ld.validatedPath) && ld.validatedPath.length > 0) {
      ldvelhSteps = ld.validatedPath;
    } else if (ld && Array.isArray(ld.history) && ld.history.length > 0) {
      ldvelhSteps = ld.history.filter(function (h) { return h.statut !== "veto"; });
    }

    // Productions écrites clés réalisées par l'élève dans le module
    var productions = [];
    function pushProd(titre, contenu) {
      var clean = (contenu || "").trim();
      if (clean) productions.push({ titre: titre, contenu: clean });
    }

    if (br.observation) {
      var o = br.observation;
      var lines = [];
      if (o.heure) lines.push("Heure : " + o.heure);
      if (o.description) lines.push("D — Description : " + o.description);
      if (o.etat) lines.push("E — État/Tenue : " + o.etat);
      if (o.signes) lines.push("S — Signes : " + o.signes);
      if (o.actions) lines.push("A — Actions : " + o.actions);
      if (o.contexte) lines.push("C — Contexte : " + o.contexte);
      pushProd("Relevé d'observation DESAC", lines.join("\n"));
    }
    if (br.mainCourante) {
      var mc = br.mainCourante;
      var mcl = [];
      if (mc.date || mc.heureIncident) mcl.push("Date/Heure : " + (mc.date || "") + " " + (mc.heureIncident || "") + " · Lieu : " + (mc.lieu || ""));
      if (mc.faits) mcl.push("Faits : " + mc.faits);
      if (mc.desac) mcl.push("Description : " + mc.desac);
      if (mc.actions) mcl.push("Actions : " + mc.actions);
      if (mc.suites) mcl.push("Suites : " + mc.suites);
      pushProd("Main courante rédigée", mcl.join("\n"));
    }
    if (br.alerteRadio) {
      var ar = br.alerteRadio;
      var arl = [];
      if (ar.action1Detail) arl.push("Éloignement public (5 m) : " + ar.action1Detail);
      if (ar.appelRadio) arl.push("Appel radio renfort : " + ar.appelRadio);
      if (ar.appelPolice) arl.push("Appel police (17/112) : " + ar.appelPolice);
      pushProd("Protection & Messages d'alerte", arl.join("\n"));
    }
    if (br.checklist && br.checklist.items) {
      var ckl = [];
      for (var ci = 0; ci < 4; ci++) {
        for (var j = 0; j < 2; j++) {
          var v = (br.checklist.items["c" + ci + "_" + j] || "").trim();
          if (v) ckl.push((ci * 2 + j + 1) + ". " + v);
        }
      }
      pushProd("Checklist post-incident (8 actions)", ckl.join("\n"));
    }
    if (br.diagnosticColis && br.diagnosticColis.notes) {
      var dc = br.diagnosticColis.notes;
      var dcl = [];
      if (dc.heureLieu) dcl.push("Heure/Lieu : " + dc.heureLieu);
      if (dc.desc) dcl.push("Description : " + dc.desc);
      if (dc.anomalies) dcl.push("Critères relevés : " + dc.anomalies);
      pushProd("Diagnostic colis suspect", dcl.join("\n"));
    }
    if (br.perimetreEvacuation && br.perimetreEvacuation.planAction) {
      pushProd("Dispositif périmètre (" + (br.perimetreEvacuation.rayon || "?") + " m) & évacuation", br.perimetreEvacuation.planAction);
    }
    if (br.alerte17) {
      var a17 = br.alerte17;
      var a17l = [];
      if (a17.jeSuis) a17l.push("JE SUIS : " + a17.jeSuis);
      if (a17.jeVois) a17l.push("JE VOIS : " + a17.jeVois);
      if (a17.jeFais) a17l.push("JE FAIS : " + a17.jeFais);
      if (a17.jeDemande) a17l.push("JE DEMANDE : " + a17.jeDemande);
      pushProd("Script d'appel au 17 (JE SUIS / JE VOIS / JE FAIS / JE DEMANDE)", a17l.join("\n"));
    }
    if (br.intrusionObs) {
      var io = br.intrusionObs;
      var iol = [];
      if (io.msgResp) iol.push("Alerte responsable : " + io.msgResp);
      if (io.msgPolice) iol.push("Alerte forces de l'ordre : " + io.msgPolice);
      pushProd("Alertes intrusion (Responsable & 17)", iol.join("\n"));
    }
    if (br.mcIntrusion) {
      var mi = br.mcIntrusion;
      var mil = [];
      if (mi.tenue || mi.taille) mil.push("Intrus : " + [mi.sexe, mi.age, mi.taille, mi.tenue].filter(Boolean).join(", "));
      if (mi.fuite) mil.push("Direction fuite : " + mi.fuite);
      if (mi.degradations) mil.push("Dégradations : " + mi.degradations);
      if (mi.vols) mil.push("Objets manquants : " + mi.vols);
      if (mi.actPolice) mil.push("Transmission police : " + mi.actPolice);
      pushProd("Main courante d'intrusion", mil.join("\n"));
    }
    if (br.vehiculeId && br.vehiculeId.messageChef) {
      pushProd("Identification Véhicule 1 (" + (br.vehiculeId.plaque || "—") + ")", br.vehiculeId.messageChef);
    }
    if (br.vehiculeGenant && br.vehiculeGenant.annonceMicro) {
      pushProd("Annonce micro & démarche véhicule gênant", br.vehiculeGenant.annonceMicro + (br.vehiculeGenant.demarche ? "\n\nDémarche : " + br.vehiculeGenant.demarche : ""));
    }
    if (br.vehiculeSuspect && br.vehiculeSuspect.procedure) {
      pushProd("Procédure Véhicule suspect (" + (br.vehiculeSuspect.plaque || "AH-642-TG") + " · " + (br.vehiculeSuspect.rayon || "") + ")", br.vehiculeSuspect.procedure);
    }
    if (br.constatSite) {
      var cs = br.constatSite;
      var csl = [];
      if (cs.degats) csl.push("Dégâts : " + cs.degats);
      if (cs.zone) csl.push("Zone dangereuse : " + cs.zone);
      if (cs.listePhotos) csl.push("Photos prioritaires : " + cs.listePhotos);
      pushProd("Constat sur site (Porte vitrée)", csl.join("\n"));
    }
    if (br.exploitationVideo && br.exploitationVideo.strategie) {
      pushProd("Exploitation vidéoprotection", "Séquence : " + (br.exploitationVideo.sequence || "") + "\nIndices : " + (br.exploitationVideo.indices || "") + "\nStratégie : " + br.exploitationVideo.strategie);
    }
    if (br.rapportCroise && br.rapportCroise.croisement) {
      pushProd("Rapport croisé (Constat + Vidéo + Témoin)", "Témoin : " + (br.rapportCroise.temoinSynth || "") + "\nCroisement : " + br.rapportCroise.croisement + "\nDégâts : " + (br.rapportCroise.degatsEstim || "") + "\nPlainte : " + (br.rapportCroise.plainteJustif || ""));
    }
    if (br.filtrageAccueil && (br.filtrageAccueil.descD || br.filtrageAccueil.descC)) {
      var fa = br.filtrageAccueil;
      pushProd("Poste 1 — Script DESC (Refus d'accès billet contrefait)", "D : " + (fa.descD || "") + "\nE : " + (fa.descE || "") + "\nS : " + (fa.descS || "") + "\nC : " + (fa.descC || ""));
    }
    if (br.filtrageBagages && br.filtrageBagages.phraseConsent) {
      pushProd("Poste 2 — Demande de consentement (Fouille de bagage)", br.filtrageBagages.phraseConsent);
    }
    if (br.filtragePalpation && br.filtragePalpation.phraseDecouverte) {
      pushProd("Poste 3 — Conduite sur détection d'objet rigide (Palpation)", br.filtragePalpation.phraseDecouverte);
    }
    if (br.pmReleveValve && br.pmReleveValve.plaque) {
      var rv = br.pmReleveValve;
      var vl = rv.valves || {};
      pushProd("Fiche 28.4 — 1ère Constatation & Relevé de valves (" + rv.plaque + ")",
        "Date/Heure : " + (rv.date1 || "") + " " + (rv.heure1 || "") + " · Lieu : " + (rv.adresse || "") +
        "\nVéhicule : " + (rv.marque || "") + " " + (rv.modele || "") + " (" + rv.plaque + ") · CT : " + (rv.ct || "") + " · Assurance : " + (rv.assurance || "") +
        "\nPosition des valves : AVD=" + (vl.avd || "?") + "h · AVG=" + (vl.avg || "?") + "h · ARD=" + (vl.ard || "?") + "h · ARG=" + (vl.arg || "?") + "h" +
        (rv.marquageCraie ? " · Marquage craie effectué" : "") +
        (rv.obs ? "\nObservations : " + rv.obs : "")
      );
    }
    if (br.pmEnlevement && br.pmEnlevement.ficheEtat) {
      var ef = br.pmEnlevement;
      pushProd("2ème Constatation (> 7 jours) & Fiche descriptive avant fourrière",
        "Demande fourrière : " + (ef.heureDemande || "") + " · Enlèvement effectif : " + (ef.heureEnlevement || "") +
        "\nÉtat descriptif du véhicule : " + ef.ficheEtat
      );
    }
    if (br.feuTechnique && br.feuTechnique.crOral) {
      pushProd("Compte rendu oral QQOQCP au chef d'équipe SSIAP 2 (Extinction)", br.feuTechnique.crOral);
    }
    if (br.ssiAnalyse && br.ssiAnalyse.ordreRadio) {
      pushProd("Ordre radio PCS — Envoi en levée de doute (DM n° 12 / Zone 04)", br.ssiAnalyse.ordreRadio);
    }
    if (br.ssiRearmement && br.ssiRearmement.mainCourante) {
      pushProd("Main courante PCS — Réarmement DM / SSI & Remise en attente des DAS", br.ssiRearmement.mainCourante);
    }
    if (br.secoursSurveillance && br.secoursSurveillance.crSecours) {
      pushProd("Compte rendu d'intervention Secours (Méthode QQOQCP — Fiche 13)", br.secoursSurveillance.crSecours);
    }
    if (br.secoursMalaisePls && br.secoursMalaisePls.consignesTemoin) {
      pushProd("Consignes données au témoin relais — 1er appel au 15 (Malaise)", br.secoursMalaisePls.consignesTemoin);
    }
    if (br.secoursRcpDae && br.secoursRcpDae.messageRappel15) {
      pushProd("2ème appel au 15 — Signalement aggravation (Arrêt cardiaque, RCP & DAE)", br.secoursRcpDae.messageRappel15);
    }
    if (br.mgmtPrisePoste && (br.mgmtPrisePoste.descD || br.mgmtPrisePoste.descC)) {
      var m1 = br.mgmtPrisePoste;
      pushProd("Entretien de recadrage managérial — Méthode DESC (Alpha 2)", "D : " + (m1.descD || "") + "\nE : " + (m1.descE || "") + "\nS : " + (m1.descS || "") + "\nC : " + (m1.descC || ""));
    }
    if (br.mgmtFormationCrise && br.mgmtFormationCrise.ordreRadioCrise) {
      pushProd("Ordre radio de commandement en crise (Chef PCS → Alpha 1)", br.mgmtFormationCrise.ordreRadioCrise);
    }
    if (ev && ev.redaction) {
      pushProd("Production écrite d'évaluation finale", ev.redaction);
    }

    var ldFullLog = (ld && Array.isArray(ld.fullLog)) ? ld.fullLog : [];
    var ldErreurs = (ld && Array.isArray(ld.erreurs)) ? ld.erreurs : [];
    // Rétrocompatibilité : si fullLog vide mais history présent, en déduire le parcours
    if (ldFullLog.length === 0 && ld && Array.isArray(ld.history) && ld.history.length > 0) {
      ldFullLog = ld.history.map(function (h) {
        return {
          type: "choice",
          horodatage: "",
          tentative: ld.tentatives || 1,
          num: h.num,
          nextNum: h.nextNum || "?",
          phase: h.phase || "",
          titreNoeud: h.titreNoeud || "",
          choixTexte: h.choixTexte || h.etapeProcedure || "",
          etapeProcedure: h.etapeProcedure || h.choixTexte || "",
          statut: h.statut || "ok",
          referenceLegale: h.referenceLegale || "",
          feedback: h.feedback || ""
        };
      });
    }
    var vetoCount = ldErreurs.filter(function (e) { return e.severite === "veto"; }).length;
    var warnCount = ldErreurs.filter(function (e) { return e.severite === "warn"; }).length;

    var ficheE32 = br.ficheE32 || null;
    var hasE32 = Boolean(ficheE32 && ((ficheE32.structureIMM || "").trim().length > 0 || (ficheE32.deroulAvant || "").trim().length > 0));
    var hasContent = ldvelhSteps.length > 0 || ldFullLog.length > 0 || ldErreurs.length > 0 || productions.length > 0 || Boolean(ev) || hasE32;
    if (!hasContent) return null;

    return {
      moduleId: moduleId,
      titre: (moduleMeta && moduleMeta.titre) || moduleId,
      fonctionLabel: (moduleMeta && moduleMeta.fonctionLabel) || "",
      eleve: st.eleve,
      statut: ms.statut,
      date: (ld && ld.dateValidation) || ms.dateValidation || new Date().toLocaleDateString("fr-FR"),
      dateValidation: (ld && ld.dateValidation) || ms.dateValidation || new Date().toLocaleDateString("fr-FR"),
      ldvelh: ld ? {
        completed: Boolean(ld.completed),
        jauge1Label: ld.jauge1Label || "Légalité / Procédure",
        jauge2Label: ld.jauge2Label || "Sécurité / Dignité",
        jauge1: ld.jauge1 !== undefined ? ld.jauge1 : 100,
        jauge2: ld.jauge2 !== undefined ? ld.jauge2 : 100,
        tentatives: ld.tentatives || 1,
        erreursCorrigees: ld.erreursCorrigees || 0,
        vetoCount: vetoCount,
        warnCount: warnCount,
        notesEleve: ld.notesEleve || "",
        steps: ldvelhSteps,
        fullLog: ldFullLog,
        erreurs: ldErreurs
      } : null,
      productions: productions,
      evaluation: ev,
      ficheE32: hasE32 ? ficheE32 : null
    };
  },

  escapeHtml: function (str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  },

  /**
   * Rendu HTML inline (pour prévisualisation dans le module ou dans le Livret enseignant)
   */
  renderInlinePreviewHTML: function (sheet) {
    var esc = this.escapeHtml;
    var html = "";

    if (sheet.ldvelh && (sheet.ldvelh.steps.length > 0 || sheet.ldvelh.fullLog.length > 0 || sheet.ldvelh.erreurs.length > 0)) {
      var ld = sheet.ldvelh;
      var nbErr = ld.erreurs.length;
      html += "<strong>Parcours pratique « Livre dont vous êtes le Héros » ("
        + (ld.completed ? "Validé" : "En cours") + " · "
        + ld.tentatives + " tentative(s) · "
        + nbErr + " erreur(s)" + (ld.vetoCount > 0 ? " dont " + ld.vetoCount + " veto(s)" : "") + " · "
        + esc(ld.jauge1Label) + " : " + ld.jauge1 + "% · "
        + esc(ld.jauge2Label) + " : " + ld.jauge2 + "%) :</strong>";

      if (ld.steps.length > 0) {
        html += "<ol class='proc-inline-list'>";
        ld.steps.forEach(function (s) {
          html += "<li><strong>§" + s.num + " (" + esc(s.phase) + ") —</strong> " + esc(s.etapeProcedure || s.choixTexte)
            + (s.referenceLegale ? " <em style='color:var(--text-muted);'>[" + esc(s.referenceLegale) + "]</em>" : "") + "</li>";
        });
        html += "</ol>";
      }

      if (nbErr > 0) {
        html += "<div class='ld-err-box'><strong>⚠ Erreurs commises par l'élève pendant le LDVELH (" + nbErr + ") :</strong><ol class='ld-err-list'>";
        ld.erreurs.forEach(function (er) {
          var sevCls = er.severite === "veto" ? "ld-sev-veto" : "ld-sev-warn";
          var sevTxt = er.severite === "veto" ? "VETO CRITIQUE" : "ERREUR / DÉTOUR";
          html += "<li><span class='ld-sev-tag " + sevCls + "'>" + sevTxt + "</span>"
            + "<strong>Tentative #" + (er.tentative || 1) + " · §" + er.num + " (" + esc(er.phase) + ")" + (er.horodatage ? " à " + esc(er.horodatage) : "") + " :</strong> "
            + esc(er.choixTexte)
            + (er.feedback ? "<br><em style='color:var(--text-muted);'>Conséquence : " + esc(er.feedback) + (er.referenceLegale ? " [" + esc(er.referenceLegale) + "]" : "") + "</em>" : "")
            + "</li>";
        });
        html += "</ol></div>";
      } else if (ld.completed) {
        html += "<div class='ld-err-box clean'><strong>✓ Parcours sans faute :</strong> aucune erreur commise par l'élève lors de la simulation (" + ld.tentatives + " tentative).</div>";
      }

      if (ld.fullLog.length > 0) {
        html += "<details class='ld-log-details'><summary>🧭 Journal chronologique complet du parcours élève (" + ld.fullLog.length + " action(s))</summary><ol class='ld-log-list'>";
        ld.fullLog.forEach(function (ev) {
          var tStr = ev.horodatage ? "[" + esc(ev.horodatage) + "] " : "";
          if (ev.type === "choice") {
            var cCls = ev.statut === "veto" ? "ld-sev-veto" : (ev.statut === "warn" ? "ld-sev-warn" : "ld-sev-ok");
            var cLbl = ev.statut === "veto" ? "VETO" : (ev.statut === "warn" ? "ERREUR" : "OK");
            html += "<li>" + tStr + "<span class='ld-sev-tag " + cCls + "'>" + cLbl + "</span>"
              + "<strong>§" + ev.num + " → §" + ev.nextNum + "</strong> (" + esc(ev.phase) + ") : " + esc(ev.choixTexte) + "</li>";
          } else if (ev.type === "back") {
            html += "<li>" + tStr + "<span class='ld-sev-tag ld-sev-nav'>↩ RETOUR</span>" + esc(ev.motif || ("Retour §" + ev.toNum)) + "</li>";
          } else if (ev.type === "restart") {
            html += "<li>" + tStr + "<span class='ld-sev-tag ld-sev-nav'>↺ RELANCE</span>" + esc(ev.motif || ("Nouvelle tentative #" + ev.tentative)) + "</li>";
          } else if (ev.type === "success") {
            html += "<li>" + tStr + "<span class='ld-sev-tag ld-sev-ok'>★ SUCCÈS</span><strong>§" + ev.num + "</strong> — " + esc(ev.titreNoeud || "Fin de mission réussie") + "</li>";
          }
        });
        html += "</ol></details>";
      }

      if (ld.notesEleve) {
        html += "<div class='proc-prod-box'><strong>Synthèse personnelle de l'élève :</strong>\n" + esc(ld.notesEleve) + "</div>";
      }
    }

    if (sheet.productions.length > 0) {
      html += "<div style='margin-top:10px;'><strong>Productions écrites de l'élève :</strong></div>";
      sheet.productions.forEach(function (p) {
        html += "<div class='proc-prod-box'><strong>" + esc(p.titre) + " :</strong>\n" + esc(p.contenu) + "</div>";
      });
    }

    if (sheet.ficheE32) {
      var e32 = sheet.ficheE32;
      html += "<div class='proc-prod-box' style='border-left-color:var(--green);margin-top:10px;'><strong>📑 Fiche d'Activité E32 (" + (e32.validated ? "Validée le " + esc(e32.dateValidation || "") : "Brouillon") + ") :</strong>\n"
        + "Fonction : " + esc(e32.fonctionLabel || "") + "\n"
        + "Activité : " + esc(e32.activiteLabel || "") + "\n"
        + "Compétence : " + esc(e32.competenceLabel || "") + "\n"
        + "Structure (I.M.M.) : " + esc(e32.structureIMM || "—") + "\n"
        + "Contexte (Q.Q.O.Q.C.) : " + esc(e32.contexteQQOQC || "—") + "\n"
        + "Place & Rôle (S.P.R.) : " + esc(e32.placeRoleSPR || "—") + "\n"
        + "Compétence acquise : " + esc(e32.competenceAcquise || "—") + "</div>";
    }
    return html || "<em style='color:var(--text-muted);'>Aucune étape de procédure enregistrée pour le moment.</em>";
  },

  /**
   * Génère la page A4 imprimable complète pour une Fiche de Procédure réalisée par l'élève
   */
  generatePrintableHTML: function (sheet) {
    var esc = this.escapeHtml;
    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'>";
    html += "<title>Fiche de procédure — " + esc(sheet.titre) + " — " + esc(sheet.eleve.nom || "Élève") + "</title>";
    html += "<style>";
    html += "body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;margin:0;padding:18px;background:#fff;line-height:1.45;}";
    html += ".hdr{background:#1a1a1a;color:#fff;padding:12px 16px;margin-bottom:14px;}";
    html += ".hdr h1{font-size:14px;margin:0 0 3px;letter-spacing:1px;text-transform:uppercase;}";
    html += ".hdr p{font-size:8.5px;color:#ccc;margin:0;}";
    html += ".id-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;background:#f7f5f0;border-left:3px solid #1a1a1a;padding:9px 12px;margin-bottom:14px;font-size:9.5px;}";
    html += ".sec-hdr{background:#1a1a1a;color:#fff;padding:5px 10px;font-weight:bold;font-size:9.5px;letter-spacing:1px;text-transform:uppercase;margin:14px 0 6px;}";
    html += ".gauges{display:flex;gap:14px;flex-wrap:wrap;background:#f3f1ec;padding:7px 12px;margin-bottom:10px;font-size:9px;border:0.5px solid #ccc;}";
    html += "table{width:100%;border-collapse:collapse;margin-bottom:10px;}";
    html += "th{background:#f3f1ec;text-align:left;padding:6px 8px;font-size:8.5px;border:1px solid #ccc;text-transform:uppercase;}";
    html += "td{padding:6px 8px;border:1px solid #ddd;vertical-align:top;font-size:9.5px;}";
    html += ".prod-card{background:#faf8f4;border:0.5px solid #ccc;border-left:3px solid #1a1a1a;padding:8px 12px;margin-bottom:8px;white-space:pre-wrap;font-size:9.5px;}";
    html += ".prod-card strong{display:block;margin-bottom:3px;font-size:9.5px;text-transform:uppercase;}";
    html += ".sig-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px;}";
    html += ".sig-box{border:1px solid #bbb;padding:10px 12px;min-height:58px;font-size:8.5px;color:#555;}";
    html += ".toolbar{text-align:center;margin:18px 0;}";
    html += "@media print{.no-print{display:none!important;} body{padding:8px;}}";
    html += "</style></head><body>";

    html += "<div class='hdr'><h1>FICHE DE PROCÉDURE RÉALISÉE PAR L'ÉLÈVE — " + esc(sheet.titre) + "</h1>";
    html += "<p>" + esc(window.Arago.Config.SCHOOL) + " · " + esc(window.Arago.Config.PROMO) + "</p></div>";

    html += "<div class='id-grid'>";
    html += "<div><strong>Élève :</strong> " + esc(sheet.eleve.nom || "Non renseigné") + (sheet.eleve.classe ? " (" + esc(sheet.eleve.classe) + ")" : "") + "</div>";
    html += "<div><strong>Date :</strong> " + esc(sheet.date) + "</div>";
    html += "<div><strong>N° Carte pro (exercice) :</strong> " + esc(sheet.eleve.cartePro || "—") + "</div>";
    html += "<div><strong>Module / Fonction :</strong> " + esc(sheet.fonctionLabel || sheet.moduleId) + "</div>";
    html += "</div>";

    if (sheet.ldvelh && (sheet.ldvelh.steps.length > 0 || sheet.ldvelh.fullLog.length > 0 || sheet.ldvelh.erreurs.length > 0)) {
      var ld = sheet.ldvelh;
      html += "<div class='sec-hdr'>1. PROCÉDURE OPÉRATIONNELLE CONSTRUITE (SIMULATION « LIVRE DONT VOUS ÊTES LE HÉROS »)</div>";
      html += "<div class='gauges'>";
      html += "<span><strong>Statut :</strong> " + (ld.completed ? "Parcours validé" : "En cours") + "</span>";
      html += "<span><strong>Tentatives :</strong> " + ld.tentatives + "</span>";
      html += "<span><strong>Erreurs commises :</strong> " + ld.erreurs.length + (ld.vetoCount > 0 ? " (dont " + ld.vetoCount + " veto)" : "") + "</span>";
      html += "<span><strong>" + esc(ld.jauge1Label) + " :</strong> " + ld.jauge1 + "%</span>";
      html += "<span><strong>" + esc(ld.jauge2Label) + " :</strong> " + ld.jauge2 + "%</span>";
      html += "</div>";

      if (ld.steps.length > 0) {
        html += "<table><thead><tr><th style='width:9%;'>Ordre</th><th style='width:21%;'>Phase</th><th style='width:46%;'>Action de procédure validée par l'élève</th><th style='width:24%;'>Référence légale / Règle</th></tr></thead><tbody>";
        ld.steps.forEach(function (s, idx) {
          html += "<tr><td><strong>" + (idx + 1) + "</strong> (§" + s.num + ")</td>"
            + "<td>" + esc(s.phase) + "</td>"
            + "<td><strong>" + esc(s.etapeProcedure || s.choixTexte) + "</strong></td>"
            + "<td>" + esc(s.referenceLegale || "Protocole métier") + "</td></tr>";
        });
        html += "</tbody></table>";
      }

      // Section dédiée Enseignant : Erreurs commises & Parcours chronologique complet
      html += "<div class='sec-hdr' style='background:#8a3020;'>1 BIS. SUIVI ENSEIGNANT — ERREURS COMMISES &amp; PARCOURS COMPLET (LDVELH)</div>";
      if (ld.erreurs.length > 0) {
        html += "<table><thead><tr><th style='width:12%;'>Gravité</th><th style='width:18%;'>Étape / Tentative</th><th style='width:42%;'>Choix erroné effectué par l'élève</th><th style='width:28%;'>Conséquence / Référence</th></tr></thead><tbody>";
        ld.erreurs.forEach(function (er) {
          var bg = er.severite === "veto" ? "#fae8e6" : "#fdf3e3";
          var col = er.severite === "veto" ? "#8a3020" : "#8a5a20";
          html += "<tr style='background:" + bg + ";'>"
            + "<td style='color:" + col + ";font-weight:bold;'>" + (er.severite === "veto" ? "⚠ VETO" : "△ ERREUR") + "</td>"
            + "<td>Tent. #" + (er.tentative || 1) + " · §" + er.num + "<br><span style='font-size:8px;color:#555;'>" + esc(er.phase) + (er.horodatage ? " (" + esc(er.horodatage) + ")" : "") + "</span></td>"
            + "<td>" + esc(er.choixTexte) + "</td>"
            + "<td>" + esc(er.feedback || "") + (er.referenceLegale ? "<br><em>" + esc(er.referenceLegale) + "</em>" : "") + "</td></tr>";
        });
        html += "</tbody></table>";
      } else {
        html += "<div class='prod-card' style='border-left-color:#2e6e3a;background:#eef6ee;'><strong>Parcours sans faute</strong>Aucune erreur ni veto commis pendant la simulation (" + ld.tentatives + " tentative).</div>";
      }

      if (ld.fullLog.length > 0) {
        html += "<table><thead><tr><th style='width:10%;'>Chrono</th><th style='width:12%;'>Statut</th><th style='width:20%;'>Paragraphe / Phase</th><th style='width:58%;'>Décision ou action enregistrée</th></tr></thead><tbody>";
        ld.fullLog.forEach(function (ev, idx) {
          var stLbl = "OK", stCol = "#2e6e3a", paraTxt = "", descTxt = "";
          if (ev.type === "choice") {
            stLbl = ev.statut === "veto" ? "VETO" : (ev.statut === "warn" ? "ERREUR" : "CONFORME");
            stCol = ev.statut === "veto" ? "#8a3020" : (ev.statut === "warn" ? "#8a5a20" : "#2e6e3a");
            paraTxt = "§" + ev.num + " → §" + ev.nextNum + " (" + esc(ev.phase) + ")";
            descTxt = esc(ev.choixTexte);
          } else if (ev.type === "back") {
            stLbl = "RETOUR"; stCol = "#555";
            paraTxt = "§" + ev.fromNum + " → §" + ev.toNum;
            descTxt = esc(ev.motif || "Retour au paragraphe précédent");
          } else if (ev.type === "restart") {
            stLbl = "RELANCE"; stCol = "#1e5bdc";
            paraTxt = "Tentative #" + ev.tentative;
            descTxt = esc(ev.motif || "Reprise depuis le §1");
          } else if (ev.type === "success") {
            stLbl = "SUCCÈS"; stCol = "#1a4a22";
            paraTxt = "§" + ev.num;
            descTxt = "<strong>" + esc(ev.titreNoeud || "Fin de mission réussie") + "</strong>";
          }
          html += "<tr><td>#" + (idx + 1) + (ev.horodatage ? "<br><span style='font-size:8px;color:#666;'>" + esc(ev.horodatage) + "</span>" : "") + "</td>"
            + "<td style='color:" + stCol + ";font-weight:bold;'>" + stLbl + "</td>"
            + "<td>" + paraTxt + "</td>"
            + "<td>" + descTxt + "</td></tr>";
        });
        html += "</tbody></table>";
      }

      if (ld.notesEleve) {
        html += "<div class='prod-card'><strong>Points de vigilance / Synthèse personnelle de l'élève</strong>" + esc(ld.notesEleve) + "</div>";
      }
    }

    if (sheet.productions.length > 0) {
      html += "<div class='sec-hdr'>2. PRODUCTIONS PROFESSIONNELLES RÉDIGÉES PENDANT LE MODULE</div>";
      sheet.productions.forEach(function (p) {
        html += "<div class='prod-card'><strong>" + esc(p.titre) + "</strong>" + esc(p.contenu) + "</div>";
      });
    }

    if (sheet.evaluation) {
      html += "<div class='sec-hdr'>3. RÉSULTAT DE L'ÉVALUATION FINALE CERTIFICATIVE</div>";
      html += "<div class='gauges'>";
      html += "<span><strong>Score global :</strong> " + sheet.evaluation.scoreGlobal + "%</span>";
      html += "<span><strong>Note reportée au livret :</strong> " + sheet.evaluation.noteSur20.toFixed(1) + " / 20</span>";
      html += "<span><strong>Alertes / Vetos :</strong> " + (sheet.evaluation.vetos ? sheet.evaluation.vetos.length : 0) + "</span>";
      html += "</div>";
    }

    html += "<div class='sig-grid'>";
    html += "<div class='sig-box'><strong>Visa de l'élève :</strong><br><br>" + esc(sheet.eleve.nom || "") + "</div>";
    html += "<div class='sig-box'><strong>Consultation &amp; Visa enseignant / tuteur :</strong><br><br>Observations :</div>";
    html += "</div>";

    html += "<div class='toolbar no-print'>";
    html += "<button onclick='window.print()' style='background:#1a1a1a;color:#fff;padding:10px 24px;border:none;cursor:pointer;font-weight:bold;letter-spacing:1px;'>🖨 IMPRIMER / EXPORTER EN PDF</button>";
    html += "</div></body></html>";
    return html;
  },

  openPrintableSheet: function (moduleId, moduleMeta) {
    var sheet = this.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      window.Arago.Config.showToast("Aucune fiche de procédure enregistrée pour ce module.");
      return;
    }
    var w = window.open("", "_blank");
    if (!w) {
      window.Arago.Config.showToast("Veuillez autoriser l'ouverture des fenêtres pop-up pour imprimer la fiche.");
      return;
    }
    w.document.open();
    w.document.write(this.generatePrintableHTML(sheet));
    w.document.close();
  },

  /**
   * Récupère toutes les fiches de procédure existantes (tous modules confondus)
   */

  buildE32BlueTableHTML: function (sheet) {
    var esc = this.escapeHtml;
    var e = sheet.ficheE32 || {};
    var titre = e.titreActivite || sheet.titre || "Titre de l'activité";
    var fonc = e.fonctionLabel || sheet.fonctionLabel || "—";
    var act = e.activiteLabel || "—";
    var comp = e.competenceLabel || "—";

    function fmtParas(list, fallback) {
      var nonEmpty = list.filter(function (p) { return (p || "").trim().length > 0; });
      if (nonEmpty.length === 0) return "<p class='e32-p' style='font-style:italic;color:#666;'>" + esc(fallback || "(Non renseigné)") + "</p>";
      return nonEmpty.map(function (p) {
        return "<p class='e32-p'>" + esc(p.trim()) + "</p>";
      }).join("");
    }

    var h = "<table class='e32-tbl'>";
    h += "<tr><td class='e32-t-hdr'>FICHE « " + esc(titre) + " »</td></tr>";
    h += "<tr><td class='e32-t-meta'>"
      + "<div>Fonction : " + esc(fonc) + "</div>"
      + "<div>Activité : " + esc(act) + "</div>"
      + "<div>Compétence : " + esc(comp) + "</div>"
      + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Présentation de la structure (Méthode I.M.M. — 8 à 12 lignes)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.structureIMM]) + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Description du contexte (Méthode Q.Q.O.Q.C. — 5 à 8 lignes)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.contexteQQOQC]) + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Ma place et mon rôle (Méthode S.P.R. — 6 à 10 lignes)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.placeRoleSPR]) + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Déroulement de l'activité. (4 paragraphes chronologiques)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.deroulAvant, e.deroulPendantGestes, e.deroulPendantComAlea, e.deroulApres]) + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Les résultats liés à l'activité et l'analyse des incidents engendrés (6 à 10 lignes)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.resultats, e.analyseIncidents]) + "</td></tr>";

    h += "<tr><td class='e32-t-sec'>Difficultés rencontrées et compétence acquise (6 à 10 lignes)</td></tr>";
    h += "<tr><td class='e32-t-body'>" + fmtParas([e.difficultes, e.competenceAcquise]) + "</td></tr>";
    h += "</table>";
    return h;
  },

  /**
   * Génère la page A4 officielle imprimable pour la Fiche d'Activité (modèle bleu exact)
   */
  generatePrintableE32HTML: function (sheet) {
    var esc = this.escapeHtml;
    var e = sheet.ficheE32 || {};
    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'>";
    html += "<title>FICHE « " + esc(e.titreActivite || sheet.titre) + " » — " + esc(sheet.eleve.nom || "Candidat") + "</title>";
    html += "<style>";
    html += "body{font-family:Calibri,Arial,sans-serif;font-size:10.5px;color:#111;margin:0;padding:18px 22px;background:#fff;line-height:1.48;}";
    html += ".e32-page-info{display:flex;justify-content:space-between;font-size:8.5px;color:#475569;margin-bottom:8px;}";
    html += ".e32-tbl{width:100%;border-collapse:collapse;}";
    html += ".e32-tbl td{border:1px solid #b4c6e7;padding:7px 11px;vertical-align:top;}";
    html += ".e32-t-hdr{background:#1b365d;color:#fff;font-weight:bold;font-size:12px;letter-spacing:0.4px;}";
    html += ".e32-t-meta{background:#edf2f8;color:#1a1a1a;font-weight:bold;font-size:10px;line-height:1.65;}";
    html += ".e32-t-sec{background:#2b547e;color:#fff;font-weight:bold;font-size:10.5px;}";
    html += ".e32-t-body{background:#fff;color:#1a1a1a;font-size:10px;white-space:pre-wrap;}";
    html += ".e32-p{margin:0 0 8px;}.e32-p:last-child{margin-bottom:0;}";
    html += ".e32-foot{font-size:8px;color:#64748b;border-top:1px solid #cbd5e1;padding-top:6px;margin-top:12px;display:flex;justify-content:space-between;}";
    html += ".toolbar{text-align:center;margin:16px 0;}";
    html += "@media print{.no-print{display:none!important;} body{padding:4px;} *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}";
    html += "</style></head><body>";

    html += "<div class='e32-page-info'><span>Candidat : <strong>" + esc(sheet.eleve.nom || "Non renseigné") + (sheet.eleve.classe ? " (" + esc(sheet.eleve.classe) + ")" : "") + "</strong> · Session " + esc(e.session || "2027") + "</span><span>" + esc(e.etablissement || "Lycée François Arago — Bac Pro Métiers de la Sécurité") + "</span></div>";
    html += this.buildE32BlueTableHTML(sheet);
    html += "<div class='e32-foot'><span>" + esc(sheet.eleve.nom || "Candidat") + " · Fiche d'Activité E32</span><span>Éditée le " + new Date().toLocaleDateString("fr-FR") + " · Arago Sécurité</span></div>";
    html += "<div class='toolbar no-print'><button onclick='window.print()' style='background:#1b365d;color:#fff;padding:10px 24px;border:none;cursor:pointer;font-weight:bold;letter-spacing:1px;'>🖨 IMPRIMER / ENREGISTRER EN PDF (A4)</button></div>";
    html += "</body></html>";
    return html;
  },

  openPrintableE32Sheet: function (moduleId, moduleMeta) {
    var sheet = this.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      var st = window.Arago.Store.load();
      sheet = {
        moduleId: moduleId,
        titre: (moduleMeta && moduleMeta.titre) || moduleId,
        fonctionLabel: (moduleMeta && moduleMeta.fonctionLabel) || "",
        eleve: st.eleve || {},
        ficheE32: (st.modules[moduleId] && st.modules[moduleId].brouillons && st.modules[moduleId].brouillons.ficheE32) || {}
      };
    }
    var w = window.open("", "_blank");
    if (!w) {
      window.Arago.Config.showToast("Veuillez autoriser l'ouverture des fenêtres pop-up pour afficher l'aperçu.");
      return;
    }
    w.document.open();
    w.document.write(this.generatePrintableE32HTML(sheet));
    w.document.close();
  },

  collectAllSheets: function (registry, state) {
    var st = state || window.Arago.Store.load();
    var self = this;
    var sheets = [];
    (registry || []).forEach(function (m) {
      var s = self.buildSheetData(m.id, m, st);
      if (s) sheets.push(s);
    });
    return sheets;
  }
};
