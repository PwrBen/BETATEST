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

    var ficheE32 = br.ficheE32 || null;
    var hasE32 = Boolean(ficheE32 && ((ficheE32.structureIMM || "").trim().length > 0 || (ficheE32.deroulAvant || "").trim().length > 0));
    var hasContent = ldvelhSteps.length > 0 || productions.length > 0 || Boolean(ev) || hasE32;
    if (!hasContent) return null;

    return {
      moduleId: moduleId,
      titre: (moduleMeta && moduleMeta.titre) || moduleId,
      fonctionLabel: (moduleMeta && moduleMeta.fonctionLabel) || "",
      eleve: st.eleve,
      statut: ms.statut,
      date: (ld && ld.dateValidation) || ms.dateValidation || new Date().toLocaleDateString("fr-FR"),
      ldvelh: ld ? {
        completed: Boolean(ld.completed),
        jauge1Label: ld.jauge1Label || "Légalité / Procédure",
        jauge2Label: ld.jauge2Label || "Sécurité / Dignité",
        jauge1: ld.jauge1 !== undefined ? ld.jauge1 : 100,
        jauge2: ld.jauge2 !== undefined ? ld.jauge2 : 100,
        erreursCorrigees: ld.erreursCorrigees || 0,
        notesEleve: ld.notesEleve || "",
        steps: ldvelhSteps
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

    if (sheet.ldvelh && sheet.ldvelh.steps.length > 0) {
      html += "<strong>Parcours pratique « Livre dont vous êtes le Héros » ("
        + (sheet.ldvelh.completed ? "Validé" : "En cours") + " · "
        + esc(sheet.ldvelh.jauge1Label) + " : " + sheet.ldvelh.jauge1 + "% · "
        + esc(sheet.ldvelh.jauge2Label) + " : " + sheet.ldvelh.jauge2 + "%"
        + (sheet.ldvelh.erreursCorrigees > 0 ? " · " + sheet.ldvelh.erreursCorrigees + " détour(s) corrigé(s)" : "")
        + ") :</strong>";
      html += "<ol class='proc-inline-list'>";
      sheet.ldvelh.steps.forEach(function (s) {
        html += "<li><strong>§" + s.num + " (" + esc(s.phase) + ") —</strong> " + esc(s.etapeProcedure || s.choixTexte)
          + (s.referenceLegale ? " <em style='color:var(--text-muted);'>[" + esc(s.referenceLegale) + "]</em>" : "") + "</li>";
      });
      html += "</ol>";
      if (sheet.ldvelh.notesEleve) {
        html += "<div class='proc-prod-box'><strong>Synthèse personnelle de l'élève :</strong>\n" + esc(sheet.ldvelh.notesEleve) + "</div>";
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

    if (sheet.ldvelh && sheet.ldvelh.steps.length > 0) {
      html += "<div class='sec-hdr'>1. PROCÉDURE OPÉRATIONNELLE CONSTRUITE (SIMULATION « LIVRE DONT VOUS ÊTES LE HÉROS »)</div>";
      html += "<div class='gauges'>";
      html += "<span><strong>Statut :</strong> " + (sheet.ldvelh.completed ? "Parcours validé sans veto" : "En cours") + "</span>";
      html += "<span><strong>" + esc(sheet.ldvelh.jauge1Label) + " :</strong> " + sheet.ldvelh.jauge1 + "%</span>";
      html += "<span><strong>" + esc(sheet.ldvelh.jauge2Label) + " :</strong> " + sheet.ldvelh.jauge2 + "%</span>";
      html += "<span><strong>Détours / erreurs corrigées :</strong> " + sheet.ldvelh.erreursCorrigees + "</span>";
      html += "</div>";

      html += "<table><thead><tr><th style='width:8%;'>Ordre</th><th style='width:22%;'>Phase</th><th style='width:46%;'>Action de procédure réalisée par l'élève</th><th style='width:24%;'>Référence légale / Règle</th></tr></thead><tbody>";
      sheet.ldvelh.steps.forEach(function (s, idx) {
        html += "<tr><td><strong>" + (idx + 1) + "</strong> (§" + s.num + ")</td>"
          + "<td>" + esc(s.phase) + "</td>"
          + "<td><strong>" + esc(s.etapeProcedure || s.choixTexte) + "</strong></td>"
          + "<td>" + esc(s.referenceLegale || "Protocole métier") + "</td></tr>";
      });
      html += "</tbody></table>";

      if (sheet.ldvelh.notesEleve) {
        html += "<div class='prod-card'><strong>Points de vigilance / Synthèse personnelle de l'élève</strong>" + esc(sheet.ldvelh.notesEleve) + "</div>";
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

  /**
   * Génère la page A4 officielle imprimable pour la Fiche d'Activité (Épreuve E32)
   * Adaptée à l'ensemble du référentiel Bac Pro Métiers de la Sécurité (F1 à F4)
   */
  generatePrintableE32HTML: function (sheet) {
    var esc = this.escapeHtml;
    var e = sheet.ficheE32 || {};
    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'>";
    html += "<title>Fiche d'Activité E32 — " + esc(e.titreActivite || sheet.titre) + " — " + esc(sheet.eleve.nom || "Candidat") + "</title>";
    html += "<style>";
    html += "body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;margin:0;padding:20px;background:#fff;line-height:1.5;}";
    html += ".e32-top{border:2px solid #1a1a1a;margin-bottom:14px;}";
    html += ".e32-top-band{background:#1a1a1a;color:#fff;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;}";
    html += ".e32-top-band h1{font-size:13.5px;margin:0;letter-spacing:1.2px;text-transform:uppercase;}";
    html += ".e32-top-band span{font-size:9px;color:#cbd5e1;text-transform:uppercase;letter-spacing:1px;}";
    html += ".e32-meta-tbl{width:100%;border-collapse:collapse;}";
    html += ".e32-meta-tbl td{padding:6px 10px;border-top:1px solid #cbd5e1;font-size:9.5px;vertical-align:top;}";
    html += ".e32-meta-tbl td.lbl{width:24%;background:#f3f1ec;font-weight:bold;text-transform:uppercase;font-size:8.5px;letter-spacing:0.8px;color:#333;border-right:1px solid #cbd5e1;}";
    html += ".e32-sec{border:1px solid #bbb;margin-bottom:11px;break-inside:avoid;}";
    html += ".e32-sec-hdr{background:#1a1a1a;color:#fff;padding:5px 10px;font-weight:bold;font-size:9.5px;letter-spacing:0.8px;text-transform:uppercase;}";
    html += ".e32-sec-body{padding:9px 12px;white-space:pre-wrap;font-size:9.8px;}";
    html += ".e32-sub-hdr{font-weight:bold;color:#1a1a1a;font-size:9px;text-transform:uppercase;margin:6px 0 2px;border-bottom:0.5px solid #ddd;padding-bottom:2px;}";
    html += ".e32-sub-hdr:first-child{margin-top:0;}";
    html += ".e32-foot{font-size:8px;color:#666;border-top:1px solid #ccc;padding-top:6px;margin-top:14px;display:flex;justify-content:space-between;}";
    html += ".toolbar{text-align:center;margin:18px 0;}";
    html += "@media print{.no-print{display:none!important;} body{padding:6px;}}";
    html += "</style></head><body>";

    html += "<div class='e32-top'>";
    html += "<div class='e32-top-band'><div><h1>FICHE D'ACTIVITÉ PROFESSIONNELLE — ÉPREUVE E32</h1><span>Baccalauréat Professionnel Métiers de la Sécurité · Académie de Créteil</span></div><span>Session " + esc(e.session || "2027") + "</span></div>";
    html += "<table class='e32-meta-tbl'>";
    html += "<tr><td class='lbl'>Candidat</td><td><strong>" + esc(sheet.eleve.nom || "Non renseigné") + (sheet.eleve.classe ? " (" + esc(sheet.eleve.classe) + ")" : "") + "</strong> — " + esc(e.etablissement || "Lycée François Arago") + "</td></tr>";
    html += "<tr><td class='lbl'>Activité / Module</td><td><strong>" + esc(e.titreActivite || sheet.titre) + "</strong></td></tr>";
    html += "<tr><td class='lbl'>Fonction</td><td>" + esc(e.fonctionLabel || sheet.fonctionLabel || "—") + "</td></tr>";
    html += "<tr><td class='lbl'>Activité du référentiel</td><td>" + esc(e.activiteLabel || "—") + "</td></tr>";
    html += "<tr><td class='lbl'>Compétence visée</td><td><strong>" + esc(e.competenceLabel || "—") + "</strong></td></tr>";
    html += "</table></div>";

    html += "<div class='e32-sec'><div class='e32-sec-hdr'>1. Présentation de la structure (I.M.M.)</div><div class='e32-sec-body'>" + esc(e.structureIMM || "(Non renseigné)") + "</div></div>";
    html += "<div class='e32-sec'><div class='e32-sec-hdr'>2. Description du contexte (Q.Q.O.Q.C.)</div><div class='e32-sec-body'>" + esc(e.contexteQQOQC || "(Non renseigné)") + "</div></div>";
    html += "<div class='e32-sec'><div class='e32-sec-hdr'>3. Ma place et mon rôle (S.P.R.)</div><div class='e32-sec-body'>" + esc(e.placeRoleSPR || "(Non renseigné)") + "</div></div>";

    html += "<div class='e32-sec'><div class='e32-sec-hdr'>4. Déroulement de l'activité</div><div class='e32-sec-body'>";
    html += "<div class='e32-sub-hdr'>AVANT — Préparation &amp; Prise de poste</div>" + esc(e.deroulAvant || "(Non renseigné)");
    html += "<div class='e32-sub-hdr'>PENDANT — Déclenchement &amp; Gestes techniques</div>" + esc(e.deroulPendantGestes || "(Non renseigné)");
    html += "<div class='e32-sub-hdr'>PENDANT — Communication, Gestion &amp; Aléa</div>" + esc(e.deroulPendantComAlea || "(Non renseigné)");
    html += "<div class='e32-sub-hdr'>APRÈS — Clôture, Traçabilité &amp; RETEX</div>" + esc(e.deroulApres || "(Non renseigné)");
    html += "</div></div>";

    html += "<div class='e32-sec'><div class='e32-sec-hdr'>5. Résultats liés à l'activité et analyse des incidents engendrés</div><div class='e32-sec-body'>";
    html += "<div class='e32-sub-hdr'>Résultats obtenus</div>" + esc(e.resultats || "(Non renseigné)");
    html += "<div class='e32-sub-hdr'>Analyse des incidents / aléas</div>" + esc(e.analyseIncidents || "(Non renseigné)");
    html += "</div></div>";

    html += "<div class='e32-sec'><div class='e32-sec-hdr'>6. Difficultés rencontrées et compétence acquise</div><div class='e32-sec-body'>";
    html += "<div class='e32-sub-hdr'>Difficulté rencontrée</div>" + esc(e.difficultes || "(Non renseigné)");
    html += "<div class='e32-sub-hdr'>Compétence acquise / consolidée</div>" + esc(e.competenceAcquise || "(Non renseigné)");
    html += "</div></div>";

    html += "<div class='e32-foot'><span>" + esc(sheet.eleve.nom || "Candidat") + " · Fiche d'Activité E32</span><span>Éditée le " + new Date().toLocaleDateString("fr-FR") + " · Arago Sécurité</span></div>";
    html += "<div class='toolbar no-print'><button onclick='window.print()' style='background:#1a1a1a;color:#fff;padding:10px 24px;border:none;cursor:pointer;font-weight:bold;letter-spacing:1px;'>🖨 IMPRIMER / EXPORTER EN PDF (A4)</button></div>";
    html += "</body></html>";
    return html;
  },

  openPrintableE32Sheet: function (moduleId, moduleMeta) {
    var sheet = this.buildSheetData(moduleId, moduleMeta);
    if (!sheet || !sheet.ficheE32) {
      window.Arago.Config.showToast("Rédigez d'abord au moins une rubrique de votre Fiche d'Activité E32.");
      return;
    }
    var w = window.open("", "_blank");
    if (!w) {
      window.Arago.Config.showToast("Veuillez autoriser l'ouverture des fenêtres pop-up pour imprimer la Fiche E32.");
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
