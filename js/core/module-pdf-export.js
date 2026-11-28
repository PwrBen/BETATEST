window.Arago = window.Arago || {};

window.Arago.ModulePdfExport = {
  _valLabel: function (v) {
    var map = {
      "0": "-- (Débutant · 4/20)",
      "1": "- (Apprenti · 8/20)",
      "2": "+ (Maîtrise · 15/20)",
      "3": "++ (Expert · 20/20)",
      "na": "N/E"
    };
    return map[v] || "Non évalué";
  },

  _cleanPdfText: function (str) {
    return String(str || "")
      .replace(/\r\n/g, "\n")
      .replace(/[«»]/g, '"')
      .replace(/[’‘]/g, "'")
      .replace(/[–—]/g, "-")
      .replace(/→/g, "->")
      .replace(/↔/g, "<->")
      .replace(/≥/g, ">=")
      .replace(/≤/g, "<=")
      .replace(/≠/g, "!=")
      .replace(/₂/g, "2")
      .replace(/·/g, "-")
      .replace(/•/g, "-")
      .replace(/☐/g, "[ ]")
      .replace(/✓/g, "[OK]")
      .replace(/✕/g, "[X]")
      .replace(/⚠/g, "[!]");
  },

  buildFilename: function (moduleId, eleveNom) {
    var safeNom = (eleveNom || "Eleve").trim().replace(/[^a-zA-Z0-9_-]+/g, "_");
    var safeMod = (moduleId || "module").replace(/[^a-zA-Z0-9_-]+/g, "_");
    return "Dossier_Arago_" + safeMod + "_" + safeNom + ".pdf";
  },

  _lookupCompLabel: function (referentiel, compKey) {
    if (!referentiel || !referentiel.fonctions) return compKey;
    for (var i = 0; i < referentiel.fonctions.length; i++) {
      var f = referentiel.fonctions[i];
      for (var j = 0; j < f.activites.length; j++) {
        var a = f.activites[j];
        for (var k = 0; k < a.criteres.length; k++) {
          if (a.criteres[k].name === compKey) return a.criteres[k].tache;
        }
      }
    }
    return compKey;
  },

  /**
   * Génère et télécharge le PDF officiel complet d'un module :
   * 1) Évaluation certificative des compétences
   * 2) Preuves de cohérence du travail guidé (LDVELH + productions)
   * 3) Fiche d'Activité Professionnelle (E32 — 6 rubriques)
   * 4) Cadre de validation officielle de l'enseignant
   */
  generateModulePdf: function (moduleId, moduleMeta, referentiel) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      window.Arago.Config.showToast("Complétez d'abord l'évaluation ou la fiche d'activité de ce module.");
      return null;
    }

    var fileName = this.buildFilename(moduleId, sheet.eleve.nom);

    // Fallback impression A4 HTML si jsPDF indisponible (ex. hors-ligne sans CDN)
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.openPrintableCompleteHTML(sheet, referentiel, fileName);
      window.Arago.Config.showToast("Mode hors-ligne : utilisez 'Enregistrer en PDF' dans la fenêtre d'impression.");
      return fileName;
    }

    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, M = 14, CW = W - 2 * M;
    var y = 0;
    var self = this;
    var cl = this._cleanPdfText;

    function addFooterAllPages() {
      var total = doc.internal.getNumberOfPages();
      for (var p = 1; p <= total; p++) {
        doc.setPage(p);
        doc.setDrawColor(190, 190, 190);
        doc.setLineWidth(0.25);
        doc.line(M, 286, W - M, 286);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(110, 110, 110);
        doc.text(cl("Arago Sécurité · Dossier Module " + (moduleMeta && moduleMeta.ordre ? "#" + String(moduleMeta.ordre).padStart(2, "0") : "") + " · " + (sheet.eleve.nom || "Élève")), M, 291);
        doc.text("Page " + p + " / " + total, W - M, 291, { align: "right" });
      }
    }

    function ensureSpace(need) {
      if (y + need > 278) {
        doc.addPage();
        y = 16;
      }
    }

    function drawSectionTitle(title, accentRGB) {
      ensureSpace(14);
      var rgb = accentRGB || [26, 26, 26];
      doc.setFillColor(rgb[0], rgb[1], rgb[2]);
      doc.rect(M, y, CW, 7.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.text(cl(title), M + 3, y + 5.1);
      y += 10.5;
    }

    function drawTextBlock(subTitle, content) {
      var text = cl(content || "(Non renseigné)");
      var lines = doc.splitTextToSize(text, CW - 6);
      var blockH = (subTitle ? 6 : 0) + lines.length * 4.2 + 5;
      ensureSpace(Math.min(blockH, 36));

      if (subTitle) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(30, 60, 130);
        doc.text(cl(subTitle), M + 2, y);
        y += 4.2;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(25, 25, 25);
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(5);
        doc.text(lines[i], M + 2, y);
        y += 4.1;
      }
      y += 3;
    }

    // ── BANDEAU EN-TÊTE OFFICIEL ──
    doc.setFillColor(20, 26, 36);
    doc.rect(0, 0, W, 30, "F");
    doc.setFillColor(30, 91, 220);
    doc.rect(0, 30, W, 1.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(255, 255, 255);
    doc.text(cl("DOSSIER D'ÉVALUATION & FICHE D'ACTIVITÉ (E32)"), M, 11.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(210, 220, 235);
    doc.text(cl("Bac Pro Métiers de la Sécurité · Lycée François Arago (Villeneuve-Saint-Georges)"), M, 17.5);
    var tierTxt = (moduleMeta && moduleMeta.parcoursLabel) ? moduleMeta.parcoursLabel : (sheet.fonctionLabel || "");
    doc.text(cl(tierTxt), M, 23.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(cl("Édité le " + new Date().toLocaleDateString("fr-FR")), W - M, 11.5, { align: "right" });
    if (moduleMeta && moduleMeta.objectifMetier) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(cl("Cap : " + moduleMeta.objectifMetier), W - M, 17.5, { align: "right" });
    }

    y = 37;

    // ── CARTOUCHE IDENTITÉ & MODULE ──
    doc.setFillColor(246, 244, 239);
    doc.setDrawColor(190, 185, 175);
    doc.rect(M, y, CW, 24, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(20, 20, 20);
    doc.text(cl("Élève : " + (sheet.eleve.nom || "Non renseigné") + (sheet.eleve.classe ? "  (" + sheet.eleve.classe + ")" : "")), M + 3, y + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(cl("Module : " + (moduleMeta && moduleMeta.ordre ? "#" + String(moduleMeta.ordre).padStart(2, "0") + " — " : "") + sheet.titre), M + 3, y + 12);
    doc.text(cl("N° Carte pro (exercice) : " + (sheet.eleve.cartePro || "—") + "   |   Date validation : " + (sheet.dateValidation || "En cours")), M + 3, y + 18);
    y += 29;

    // ── SECTION 1 : ÉVALUATION CERTIFICATIVE DES COMPÉTENCES ──
    drawSectionTitle("1. ÉVALUATION DES COMPÉTENCES DU MODULE", [26, 26, 26]);

    if (sheet.evaluation) {
      var ev = sheet.evaluation;
      var hasVeto = ev.vetos && ev.vetos.length > 0;
      doc.setFillColor(hasVeto ? 250 : 235, hasVeto ? 235 : 246, hasVeto ? 232 : 236);
      doc.setDrawColor(hasVeto ? 160 : 46, hasVeto ? 50 : 110, hasVeto ? 40 : 58);
      doc.rect(M, y, CW, 12, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(hasVeto ? 138 : 30, hasVeto ? 48 : 100, hasVeto ? 32 : 45);
      doc.text(
        cl("Note certificative : " + ev.noteSur20.toFixed(1) + " / 20  (" + ev.scorePct + "%)   |   Statut : " + (hasVeto ? "A REVOIR (" + ev.vetos.length + " veto)" : "VALIDE (0 veto)")),
        M + 3, y + 7.5
      );
      y += 16;

      // Tableau des compétences
      var compKeys = Object.keys(ev.resultatsParCompetence || {});
      if (compKeys.length > 0) {
        ensureSpace(14);
        doc.setFillColor(232, 236, 244);
        doc.setDrawColor(170, 175, 185);
        doc.rect(M, y, CW, 7, "FD");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.8);
        doc.setTextColor(25, 25, 25);
        doc.text("COMPÉTENCE DU RÉFÉRENTIEL", M + 2, y + 4.8);
        doc.text("SCORE", M + 104, y + 4.8);
        doc.text("NIVEAU PROPOSÉ", M + 119, y + 4.8);
        doc.text("VALIDATION PROF.", M + 153, y + 4.8);
        y += 7;

        compKeys.forEach(function (ck, idx) {
          var r = ev.resultatsParCompetence[ck];
          var label = self._lookupCompLabel(referentiel, ck);
          var lblLines = doc.splitTextToSize(cl(label), 98);
          var rowH = Math.max(7.5, lblLines.length * 3.8 + 3);
          ensureSpace(rowH);

          doc.setFillColor(idx % 2 === 0 ? 255 : 249, idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 245);
          doc.setDrawColor(205, 205, 205);
          doc.rect(M, y, CW, rowH, "FD");

          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.6);
          doc.setTextColor(20, 20, 20);
          for (var li = 0; li < lblLines.length; li++) {
            doc.text(lblLines[li], M + 2, y + 4.2 + li * 3.7);
          }

          doc.setFont("helvetica", "bold");
          doc.text(r.scorePct + "%", M + 104, y + 4.5);
          doc.setTextColor(r.veto ? 150 : 25, r.veto ? 40 : 80, r.veto ? 30 : 40);
          doc.text(cl((r.veto ? "[VETO] " : "") + self._valLabel(r.valeur)), M + 119, y + 4.5);
          doc.setTextColor(60, 60, 60);
          doc.setFont("helvetica", "normal");
          doc.text("[ ] Validé  [ ] Revoir", M + 153, y + 4.5);
          y += rowH;
        });
        y += 4;
      }

      if (ev.vetos && ev.vetos.length > 0) {
        drawTextBlock("Alertes Veto relevées :", ev.vetos.map(function (v) { return "- " + v.acte + " : " + v.reference; }).join("\n"));
      }
    } else {
      drawTextBlock(null, "Évaluation finale certificative non encore soumise pour ce module.");
    }

    // ── SECTION 2 : PREUVES DE COHÉRENCE DU TRAVAIL GUIDÉ (LDVELH + PRODUCTIONS) ──
    drawSectionTitle("2. TRAÇABILITÉ DU TRAVAIL GUIDÉ (CONTRÔLE DE COHÉRENCE)", [30, 91, 220]);

    if (sheet.ldvelhSteps && sheet.ldvelhSteps.length > 0) {
      var ldTxt = sheet.ldvelhSteps.map(function (s, i) {
        return (i + 1) + ". [" + s.phase + "] " + s.etapeProcedure + (s.referenceLegale ? " (" + s.referenceLegale + ")" : "");
      }).join("\n");
      drawTextBlock("Parcours décisionnel validé (Livre dont vous êtes le Héros) :", ldTxt);
    } else {
      drawTextBlock("Parcours décisionnel (LDVELH) :", "Non complété.");
    }

    if (sheet.productions && sheet.productions.length > 0) {
      sheet.productions.forEach(function (pr) {
        drawTextBlock(pr.titre + " :", pr.contenu);
      });
    }

    // ── SECTION 3 : FICHE D'ACTIVITÉ PROFESSIONNELLE (FORMAT E32) ──
    doc.addPage();
    y = 16;
    drawSectionTitle("3. FICHE D'ACTIVITÉ PROFESSIONNELLE (DÉROULEMENT — FORMAT E32)", [46, 110, 58]);

    if (sheet.ficheE32) {
      var fe = sheet.ficheE32;
      // Cartouche E32
      doc.setFillColor(246, 244, 239);
      doc.setDrawColor(180, 180, 180);
      doc.rect(M, y, CW, 27, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(20, 20, 20);
      doc.text(cl("Activité / Titre : " + (fe.titreActivite || sheet.titre) + "   (Session " + (fe.session || "2027") + ")"), M + 3, y + 5.5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(cl("Fonction : " + (fe.fonctionLabel || "—")), M + 3, y + 11);
      doc.text(cl("Activité du référentiel : " + (fe.activiteLabel || "—")), M + 3, y + 16.5);
      doc.setFont("helvetica", "bold");
      doc.text(cl("Compétence visée : " + (fe.competenceLabel || "—")), M + 3, y + 22);
      y += 31;

      drawTextBlock("3.1 Présentation de la structure (Méthode I.M.M.)", fe.structureIMM);
      drawTextBlock("3.2 Description du contexte (Méthode Q.Q.O.Q.C.)", fe.contexteQQOQC);
      drawTextBlock("3.3 Ma place et mon rôle (Méthode S.P.R.)", fe.placeRoleSPR);
      drawTextBlock("3.4 Déroulement — AVANT (Préparation & Prise de poste)", fe.deroulAvant);
      drawTextBlock("3.4 Déroulement — PENDANT (Déclenchement & Gestes techniques)", fe.deroulPendantGestes);
      drawTextBlock("3.4 Déroulement — PENDANT (Communication, Gestion & Aléa)", fe.deroulPendantComAlea);
      drawTextBlock("3.4 Déroulement — APRÈS (Clôture, Matériel, Traçabilité & RETEX)", fe.deroulApres);
      drawTextBlock("3.5 Résultats obtenus", fe.resultats);
      drawTextBlock("3.5 Analyse des incidents / aléas engendrés", fe.analyseIncidents);
      drawTextBlock("3.6 Difficulté professionnelle rencontrée", fe.difficultes);
      drawTextBlock("3.6 Compétence acquise / consolidée", fe.competenceAcquise);
    } else {
      drawTextBlock(null, "Fiche d'Activité E32 non encore rédigée pour ce module.");
    }

    // ── SECTION 4 : CADRE OFFICIEL DE VALIDATION ENSEIGNANT ──
    ensureSpace(46);
    drawSectionTitle("4. CADRE DE CONTRÔLE & VALIDATION OFFICIELLE DE L'ENSEIGNANT", [138, 48, 32]);
    doc.setDrawColor(120, 120, 120);
    doc.setFillColor(252, 251, 248);
    doc.rect(M, y, CW, 36, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(25, 25, 25);
    doc.text(cl("1) Cohérence entre le travail guidé et la Fiche d'Activité E32 :"), M + 3, y + 6);
    doc.setFont("helvetica", "normal");
    doc.text("[ ] Cohérent      [ ] Partiellement cohérent      [ ] Incohérent / A reprendre", M + 95, y + 6);

    doc.setFont("helvetica", "bold");
    doc.text(cl("2) Décision officielle de validation des compétences du module :"), M + 3, y + 13);
    doc.setFont("helvetica", "normal");
    doc.text("[ ] Compétences VALIDÉES officiellement      [ ] A consolider", M + 95, y + 13);

    doc.setFont("helvetica", "bold");
    doc.text("Observations de l'enseignant :", M + 3, y + 20);
    doc.setDrawColor(200, 200, 200);
    doc.line(M + 3, y + 26, W - M - 3, y + 26);
    doc.line(M + 3, y + 31, W - M - 65, y + 31);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Date & Signature de l'enseignant :", W - M - 58, y + 32);

    addFooterAllPages();
    doc.save(fileName);
    window.Arago.Config.showToast("PDF généré : " + fileName);
    return fileName;
  },

  /**
   * Fallback HTML imprimable A4 si jsPDF est bloqué hors-ligne
   */
  openPrintableCompleteHTML: function (sheet, referentiel, fileName) {
    var esc = window.Arago.ProcedureSheet.escapeHtml;
    var self = this;
    var w = window.open("", "_blank");
    if (!w) return;
    var ev = sheet.evaluation;
    var fe = sheet.ficheE32;

    var compRows = "";
    if (ev && ev.resultatsParCompetence) {
      compRows = Object.keys(ev.resultatsParCompetence).map(function (ck) {
        var r = ev.resultatsParCompetence[ck];
        return "<tr><td>" + esc(self._lookupCompLabel(referentiel, ck)) + "</td><td><strong>" + r.scorePct + "%</strong></td><td>" + esc(self._valLabel(r.valeur)) + (r.veto ? " (VETO)" : "") + "</td><td>☐ Validé &nbsp; ☐ Revoir</td></tr>";
      }).join("");
    }

    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>" + esc(fileName) + "</title>"
      + "<style>body{font-family:Arial,sans-serif;font-size:10.5px;color:#111;margin:20px;line-height:1.45;}h1{font-size:15px;margin:0 0 4px;}h2{background:#1a1a1a;color:#fff;padding:5px 10px;font-size:11px;margin:14px 0 8px;}table{width:100%;border-collapse:collapse;margin-bottom:10px;}th,td{border:1px solid #bbb;padding:5px 7px;text-align:left;font-size:9.5px;}th{background:#eef1f5;}.box{border:1px solid #bbb;padding:8px 10px;margin-bottom:8px;white-space:pre-wrap;}@media print{.no-print{display:none!important;}}</style></head><body>"
      + "<h1>DOSSIER D'ÉVALUATION &amp; FICHE D'ACTIVITÉ (E32)</h1>"
      + "<p><strong>Élève :</strong> " + esc(sheet.eleve.nom || "—") + " (" + esc(sheet.eleve.classe || "—") + ") · <strong>Module :</strong> " + esc(sheet.titre) + "</p>"
      + "<h2>1. Évaluation des compétences</h2>"
      + (ev ? "<p><strong>Note :</strong> " + ev.noteSur20.toFixed(1) + "/20 (" + ev.scorePct + "%) · <strong>Vetos :</strong> " + ev.vetos.length + "</p><table><thead><tr><th>Compétence</th><th>Score</th><th>Niveau proposé</th><th>Validation Enseignant</th></tr></thead><tbody>" + compRows + "</tbody></table>" : "<p>Évaluation non complétée.</p>")
      + "<h2>2. Travail guidé (Cohérence)</h2>"
      + "<div class='box'>" + (sheet.ldvelhSteps || []).map(function (s, i) { return (i + 1) + ". [" + esc(s.phase) + "] " + esc(s.etapeProcedure); }).join("\n") + "</div>"
      + "<h2>3. Fiche d'Activité E32</h2>"
      + (fe ? "<div class='box'><strong>Compétence :</strong> " + esc(fe.competenceLabel || "") + "\n<strong>Structure (I.M.M.) :</strong> " + esc(fe.structureIMM || "") + "\n<strong>Contexte (Q.Q.O.Q.C.) :</strong> " + esc(fe.contexteQQOQC || "") + "\n<strong>Place &amp; Rôle (S.P.R.) :</strong> " + esc(fe.placeRoleSPR || "") + "\n<strong>Déroulement :</strong>\n- Avant : " + esc(fe.deroulAvant || "") + "\n- Pendant (gestes) : " + esc(fe.deroulPendantGestes || "") + "\n- Pendant (com/aléa) : " + esc(fe.deroulPendantComAlea || "") + "\n- Après : " + esc(fe.deroulApres || "") + "\n<strong>Résultats &amp; Incidents :</strong> " + esc(fe.resultats || "") + " / " + esc(fe.analyseIncidents || "") + "\n<strong>Difficultés &amp; Compétence acquise :</strong> " + esc(fe.difficultes || "") + " / " + esc(fe.competenceAcquise || "") + "</div>" : "<p>Fiche E32 non rédigée.</p>")
      + "<h2>4. Validation officielle de l'enseignant</h2>"
      + "<div class='box'>Cohérence travail guidé / Fiche E32 : ☐ Cohérent   ☐ Partiellement   ☐ À reprendre\nDécision officielle : ☐ Compétences validées   ☐ À consolider\nAppréciation &amp; Signature :</div>"
      + "<div class='no-print' style='text-align:center;margin-top:16px;'><button onclick='window.print()' style='padding:10px 22px;background:#1a1a1a;color:#fff;border:none;cursor:pointer;font-weight:bold;'>🖨 Enregistrer en PDF / Imprimer</button></div>"
      + "</body></html>";

    w.document.open();
    w.document.write(html);
    w.document.close();
  },

  /**
   * Ouvre le client mail de l'élève pré-rempli pour l'envoi officiel du PDF à son enseignant
   */
  openTeacherMail: function (moduleId, moduleMeta, referentiel, customEmail) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
    var st = window.Arago.Store.load();
    var dest = (customEmail || st.eleve.emailEnseignant || "").trim();
    if (!dest) {
      window.Arago.Config.showToast("Saisissez d'abord l'adresse e-mail de votre enseignant.");
      return;
    }

    var nom = sheet ? (sheet.eleve.nom || "Élève") : (st.eleve.nom || "Élève");
    var classe = sheet ? (sheet.eleve.classe || "") : (st.eleve.classe || "");
    var fileName = this.buildFilename(moduleId, nom);
    var ev = sheet ? sheet.evaluation : null;
    var fe = sheet ? sheet.ficheE32 : null;

    var subject = "[Arago Sécurité]" + (classe ? "[" + classe + "]" : "") + "[" + nom + "] Dossier Module " + (moduleMeta && moduleMeta.ordre ? "#" + String(moduleMeta.ordre).padStart(2, "0") + " — " : "") + (moduleMeta ? moduleMeta.titre : moduleId);

    var lines = [
      "Bonjour,",
      "",
      "Veuillez trouver ci-joint mon dossier complet au format PDF (" + fileName + ") pour le module suivant :",
      "- Module : " + (moduleMeta ? moduleMeta.titre : moduleId),
      (moduleMeta && moduleMeta.parcoursLabel ? "- Palier : " + moduleMeta.parcoursLabel : ""),
      "- Élève : " + nom + (classe ? " (" + classe + ")" : ""),
      "- Note d'évaluation certificative : " + (ev ? ev.noteSur20.toFixed(1) + "/20 (" + ev.scorePct + "%, " + ev.vetos.length + " veto)" : "Non évalué"),
      "- Fiche d'Activité E32 : " + (fe ? (fe.validated ? "Validée — " : "Brouillon — ") + (fe.competenceLabel || "") : "Non rédigée"),
      "",
      "Ce PDF regroupe mon évaluation des compétences, la traçabilité de mon parcours guidé (LDVELH et écrits) ainsi que ma Fiche d'Activité E32 afin que vous puissiez vérifier la cohérence de mon travail et procéder à la validation officielle des compétences.",
      "",
      "⚠ RAPPEL ÉLÈVE : n'oubliez pas de JOINDRE en pièce jointe le fichier téléchargé « " + fileName + " » avant de cliquer sur Envoyer !",
      "",
      "Cordialement,",
      nom
    ].filter(function (l) { return l !== ""; });

    var mailtoUrl = "mailto:" + encodeURIComponent(dest)
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(lines.join("\n"));

    window.location.href = mailtoUrl;
  }
};
