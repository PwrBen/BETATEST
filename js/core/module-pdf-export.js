window.Arago = window.Arago || {};

window.Arago.ModulePdfExport = {
  _valLabel: function (v) {
    var map = {
      "0": "- - (Débutant · 4/20)",
      "1": "- + (Fonctionnel · 8/20)",
      "2": "+ (Maîtrise · 15/20)",
      "3": "++ (Expert · 20/20)",
      "na": "N/E (Non Évalué)"
    };
    return map[v] || "Non évalué";
  },

  _cleanPdfText: function (str) {
    return String(str || "")
      .replace(/\r\n/g, "\n")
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

  buildFilename: function (moduleId, eleveNom, prefix) {
    var safeNom = (eleveNom || "Eleve").trim().replace(/[^a-zA-Z0-9_-]+/g, "_");
    var safeMod = (moduleId || "module").replace(/[^a-zA-Z0-9_-]+/g, "_");
    return (prefix || "Dossier_Arago_") + safeMod + "_" + safeNom + ".pdf";
  },

  /**
   * Filtre le référentiel officiel pour ne conserver QUE les Fonctions, Activités
   * et Compétences travaillées dans ce module (dans l'ordre officiel du Livret / Pronote).
   */
  _buildFilteredLivretStructure: function (sheet, moduleMeta, referentiel) {
    var ev = sheet.evaluation || null;
    var evalMap = (ev && ev.resultatsParCompetence) ? ev.resultatsParCompetence : {};
    var st = window.Arago.Store.load();

    var workedSet = {};
    Object.keys(evalMap).forEach(function (k) { workedSet[k] = true; });
    if (moduleMeta && Array.isArray(moduleMeta.competencesCibles)) {
      moduleMeta.competencesCibles.forEach(function (k) { workedSet[k] = true; });
    }

    var filteredFonctions = [];
    var totalWorked = 0;

    if (referentiel && Array.isArray(referentiel.fonctions)) {
      referentiel.fonctions.forEach(function (fonc) {
        var fActs = [];
        fonc.activites.forEach(function (act) {
          var aCrits = [];
          act.criteres.forEach(function (c) {
            if (!workedSet[c.name]) return;
            var res = evalMap[c.name] || null;
            var val = res ? res.valeur : null;
            if (val === null && window.Arago.Sync) {
              var resolved = window.Arago.Sync.resolveCompetency(st, c.name);
              if (resolved && resolved.valeur !== null) val = resolved.valeur;
            }
            aCrits.push({
              name: c.name,
              tache: c.tache,
              critere: c.critere,
              valeur: val,
              scorePct: res ? res.scorePct : null,
              veto: Boolean(res && res.veto)
            });
            totalWorked++;
          });
          if (aCrits.length > 0) {
            fActs.push({ code: act.code, label: act.label, criteres: aCrits });
          }
        });
        if (fActs.length > 0) {
          filteredFonctions.push({ id: fonc.id, label: fonc.label, shortLabel: fonc.shortLabel, activites: fActs });
        }
      });
    }

    return { fonctions: filteredFonctions, totalWorked: totalWorked };
  },

  /**
   * Dessine la grille de compétences filtrée dans la MISE EN FORME EXACTE DU LIVRET
   * (en-tête noir, bandeau identification bleu, légende, bandeaux Fonctions/Activités,
   * 3 colonnes Tâche | Critère | Échelle 5 cases colorées - - / - + / + / ++ / N/E,
   * et pavés de synthèse).
   */
  _drawLivretCompetenciesBlock: function (doc, sheet, moduleMeta, referentiel) {
    var cl = this._cleanPdfText;
    var W = 210, M = 10;
    var CW = W - 2 * M;
    var colT = 62, colC = 68, colS = CW - colT - colC;
    var ev = sheet.evaluation || null;
    var filtered = this._buildFilteredLivretStructure(sheet, moduleMeta, referentiel);
    var numStr = (moduleMeta && moduleMeta.ordre) ? ("#" + (moduleMeta.ordre < 10 ? "0" : "") + moduleMeta.ordre + " - ") : "";

    function drawLivretPageHeader() {
      doc.setFillColor(26, 26, 26);
      doc.rect(0, 0, W, 16, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10.2);
      doc.setFont("helvetica", "bold");
      doc.text(cl("FICHE DE COMPETENCES (FORMAT LIVRET) - BAC PRO METIERS DE LA SECURITE"), M, 8);
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text(cl("Lycee Francois Arago - Arago Securite - Suivi & Transfert PRONOTE (" + filtered.totalWorked + " competence(s) travaillee(s))"), M, 13.5);
      doc.setTextColor(0, 0, 0);
      return 20;
    }

    function checkY(curY, needed) {
      if (curY + needed > 280) {
        doc.addPage();
        return drawLivretPageHeader();
      }
      return curY;
    }

    function drawScale(x, y2, h, val, totalW) {
      var scales = [
        { short: "- -", long: "Debutant", v: "0", col: [138, 48, 32] },
        { short: "- +", long: "Fonctionnel", v: "1", col: [138, 90, 32] },
        { short: "+", long: "Maitrise", v: "2", col: [46, 110, 58] },
        { short: "++", long: "Expert", v: "3", col: [26, 74, 34] },
        { short: "N/E", long: "Non ev.", v: "na", col: [176, 173, 168] }
      ];
      var cw = totalW / 5;
      scales.forEach(function (s, i) {
        var cx = x + i * cw;
        var active = val === s.v;
        if (active) doc.setFillColor(s.col[0], s.col[1], s.col[2]);
        else doc.setFillColor(243, 241, 236);
        doc.rect(cx, y2, cw, h, "F");
        doc.setDrawColor(200, 205, 220);
        doc.setLineWidth(0.15);
        doc.rect(cx, y2, cw, h);
        doc.setFontSize(5.5);
        doc.setFont("helvetica", active ? "bold" : "normal");
        doc.setTextColor(active ? 255 : 150, active ? 255 : 150, active ? 255 : 150);
        doc.text(s.short, cx + (cw - doc.getTextWidth(s.short)) / 2, y2 + h * 0.38);
        doc.setFontSize(4.4);
        doc.text(s.long, cx + (cw - doc.getTextWidth(s.long)) / 2, y2 + h * 0.72);
      });
      doc.setTextColor(0, 0, 0);
    }

    var y = drawLivretPageHeader();

    // Bandeau IDENTIFICATION bleu du Livret
    doc.setFillColor(30, 91, 220);
    doc.rect(M, y, CW, 6, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("IDENTIFICATION & MODULE EVALUE", M + 2, y + 4.2);
    y += 7;

    doc.setFillColor(248, 246, 242);
    doc.setDrawColor(205, 210, 225);
    doc.rect(M, y, CW, 12, "FD");
    var hw = CW / 2;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(7.8);
    doc.setFont("helvetica", "bold"); doc.text("Eleve :", M + 2, y + 4.5);
    doc.setFont("helvetica", "normal"); doc.text(cl(sheet.eleve.nom || "-"), M + 16, y + 4.5);
    doc.setFont("helvetica", "bold"); doc.text("Classe :", M + hw, y + 4.5);
    doc.setFont("helvetica", "normal"); doc.text(cl(sheet.eleve.classe || "-"), M + hw + 16, y + 4.5);
    doc.setFont("helvetica", "bold"); doc.text("Module :", M + 2, y + 9.5);
    doc.setFont("helvetica", "normal"); doc.text(cl(numStr + sheet.titre), M + 18, y + 9.5);
    doc.setFont("helvetica", "bold"); doc.text("Date :", M + hw + 55, y + 9.5);
    doc.setFont("helvetica", "normal"); doc.text(cl(sheet.dateValidation || new Date().toLocaleDateString("fr-FR")), M + hw + 66, y + 9.5);
    y += 14;

    // Barre de légende officielle du Livret
    doc.setFillColor(243, 241, 236);
    doc.setDrawColor(215, 212, 205);
    doc.rect(M, y, CW, 5.5, "FD");
    doc.setFontSize(6.2);
    var legItems = [
      { txt: "- - Debutant (4)", col: [138, 48, 32], x: M + 3 },
      { txt: "- + Fonctionnel (8)", col: [138, 90, 32], x: M + 37 },
      { txt: "+ Maitrise (15)", col: [46, 110, 58], x: M + 77 },
      { txt: "++ Expert (20)", col: [26, 74, 34], x: M + 112 },
      { txt: "N/E Non Evalue", col: [120, 118, 114], x: M + 145 }
    ];
    legItems.forEach(function (lg) {
      doc.setFillColor(lg.col[0], lg.col[1], lg.col[2]);
      doc.rect(lg.x, y + 1.5, 2.5, 2.5, "F");
      doc.setTextColor(lg.col[0], lg.col[1], lg.col[2]);
      doc.setFont("helvetica", "bold");
      doc.text(lg.txt, lg.x + 3.8, y + 3.8);
    });
    doc.setTextColor(0, 0, 0);
    y += 7.5;

    // Tableau filtré par Fonction -> Activité -> Compétences travaillées uniquement
    filtered.fonctions.forEach(function (fonc) {
      y = checkY(y, 14);
      doc.setFillColor(26, 26, 26);
      doc.rect(M, y, CW, 6.8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.text(cl(fonc.label.toUpperCase()), M + 2, y + 4.7);
      y += 6.8;

      fonc.activites.forEach(function (act) {
        y = checkY(y, 11);
        doc.setFillColor(232, 228, 222);
        doc.rect(M, y, CW, 5.8, "F");
        doc.setTextColor(70, 68, 64);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6.8);
        doc.text(doc.splitTextToSize(cl(act.label), CW - 4)[0], M + 2, y + 4);
        y += 5.8;

        act.criteres.forEach(function (c, ci) {
          var tacheText = cl(c.tache) + (c.veto ? " [VETO]" : (c.scorePct !== null ? " (" + c.scorePct + "%)" : ""));
          var tLines = doc.splitTextToSize(tacheText, colT - 2);
          var crLines = doc.splitTextToSize(cl(c.critere), colC - 2);
          var rowH = Math.max(tLines.length * 3.7, crLines.length * 3.7, 9.6) + 2.8;
          y = checkY(y, rowH + 1);

          doc.setFillColor(ci % 2 === 0 ? 255 : 248, ci % 2 === 0 ? 255 : 246, ci % 2 === 0 ? 255 : 242);
          doc.rect(M, y, CW, rowH, "F");

          doc.setFont("helvetica", "bold");
          doc.setFontSize(6.7);
          doc.setTextColor(c.veto ? 138 : 26, c.veto ? 48 : 26, c.veto ? 32 : 26);
          doc.text(tLines, M + 1.2, y + 3.8);

          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 98, 92);
          doc.text(crLines, M + colT + 1.2, y + 3.8);

          drawScale(M + colT + colC, y + 0.8, rowH - 1.6, c.valeur, colS);

          doc.setDrawColor(205, 210, 228);
          doc.setLineWidth(0.18);
          doc.rect(M, y, CW, rowH);
          y += rowH;
        });
      });
      y += 2.5;
    });

    // Pavés de synthèse (exactement dans le style du Livret)
    y = checkY(y, 18);
    var boxW = (CW - 6) / 3;
    var noteTxt = ev ? (ev.noteSur20.toFixed(1) + " / 20") : "- / 20";
    var mentionObj = ev ? window.Arago.Config.getMention(ev.noteSur20) : null;
    var mentionTxt = mentionObj ? mentionObj.label : "En attente";
    var hasVeto = Boolean(ev && ev.vetos && ev.vetos.length > 0);
    var statusTxt = ev ? (hasVeto ? ("A revoir (" + ev.vetos.length + " veto)") : "Valide (0 veto)") : "Non soumis";

    // Box 1 : Note module
    doc.setFillColor(30, 91, 220);
    doc.rect(M, y, boxW, 13, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
    doc.text("NOTE PROPOSEE (MODULE)", M + boxW / 2, y + 4.2, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text(cl(noteTxt), M + boxW / 2, y + 10.2, { align: "center" });

    // Box 2 : Mention
    doc.setFillColor(51, 51, 51);
    doc.rect(M + boxW + 3, y, boxW, 13, "F");
    doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
    doc.text("NIVEAU / MENTION", M + boxW + 3 + boxW / 2, y + 4.2, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(10.5);
    doc.text(cl(mentionTxt), M + boxW + 3 + boxW / 2, y + 10.2, { align: "center" });

    // Box 3 : Statut & Pronote
    doc.setFillColor(hasVeto ? 138 : 26, hasVeto ? 48 : 26, hasVeto ? 32 : 26);
    doc.rect(M + (boxW + 3) * 2, y, boxW, 13, "F");
    doc.setFont("helvetica", "normal"); doc.setFontSize(6.5);
    doc.text("STATUT (" + filtered.totalWorked + " COMP.)", M + (boxW + 3) * 2 + boxW / 2, y + 4.2, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5);
    doc.text(cl(statusTxt), M + (boxW + 3) * 2 + boxW / 2, y + 10.2, { align: "center" });

    doc.setTextColor(0, 0, 0);
    y += 16;

    // Alertes Veto éventuelles
    if (hasVeto) {
      var vetoLines = doc.splitTextToSize(cl("Alertes Veto : " + ev.vetos.map(function (v) { return v.acte + " (" + v.reference + ")"; }).join(" ; ")), CW - 6);
      var vh = vetoLines.length * 3.8 + 5;
      y = checkY(y, vh);
      doc.setFillColor(250, 235, 232);
      doc.setDrawColor(160, 50, 40);
      doc.rect(M, y, CW, vh, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(138, 48, 32);
      doc.text(vetoLines, M + 3, y + 4.2);
      doc.setTextColor(0, 0, 0);
      y += vh + 3;
    }

    return y;
  },

  /**
   * Génère et télécharge le PDF de la Fiche de Compétences seule au format Livret (transfert Pronote)
   */
  generateCompetenciesOnlyPdf: function (moduleId, moduleMeta, referentiel) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      var st = window.Arago.Store.load();
      sheet = {
        moduleId: moduleId,
        titre: (moduleMeta && moduleMeta.titre) || moduleId,
        fonctionLabel: (moduleMeta && moduleMeta.fonctionLabel) || "",
        eleve: st.eleve || {},
        evaluation: null,
        dateValidation: new Date().toLocaleDateString("fr-FR")
      };
    }

    var fileName = this.buildFilename(moduleId, sheet.eleve.nom, "Fiche_Competences_Pronote_");
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.openPrintableCompetenciesHTML(sheet, moduleMeta, referentiel, fileName);
      return fileName;
    }

    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, M = 10, CW = W - 2 * M;
    var cl = this._cleanPdfText;

    var y = this._drawLivretCompetenciesBlock(doc, sheet, moduleMeta, referentiel);

    // Mini cadre report Pronote & validation professeur
    if (y + 24 > 280) { doc.addPage(); y = 16; }
    doc.setFillColor(248, 246, 242);
    doc.setDrawColor(170, 175, 185);
    doc.rect(M, y, CW, 21, "FD");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(26, 26, 26);
    doc.text("VALIDATION ENSEIGNANT & REPORT PRONOTE", M + 3, y + 5.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.8);
    doc.text("[ ] Competences validees officiellement      [ ] Reporte dans Pronote      [ ] A consolider", M + 3, y + 11.5);
    doc.text("Observations / Signature :", M + 3, y + 17.5);
    doc.setDrawColor(200, 200, 200);
    doc.line(M + 40, y + 18, W - M - 4, y + 18);

    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setDrawColor(190, 190, 190);
      doc.setLineWidth(0.25);
      doc.line(M, 286, W - M, 286);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(110, 110, 110);
      doc.text(cl("Arago Securite - Fiche Competences (Format Livret / Pronote) - " + (sheet.eleve.nom || "Eleve")), M, 291);
      doc.text("Page " + p + " / " + total, W - M, 291, { align: "right" });
    }

    doc.save(fileName);
    window.Arago.Config.showToast("Fiche Compétences (Format Livret) générée : " + fileName);
    return fileName;
  },

  /**
   * Dessine le tableau officiel de la Fiche d'Activité E32 selon le modèle bleu marine :
   * #1B365D (titre) / #EDF2F8 (métadonnées) / #2B547E (6 bandeaux) / #FFFFFF bordé #B4C6E7
   */
  _drawE32BlueModel: function (doc, sheet, M, CW, startY) {
    var cl = this._cleanPdfText;
    var y = startY;
    var fe = sheet.ficheE32 || {};
    var titre = fe.titreActivite || sheet.titre || "Titre de l'activité";
    var fonc = fe.fonctionLabel || sheet.fonctionLabel || "-";
    var act = fe.activiteLabel || "-";
    var comp = fe.competenceLabel || "-";

    function checkBreak(need) {
      if (y + need > 278) {
        doc.addPage();
        y = 16;
      }
    }

    checkBreak(12);
    doc.setFillColor(27, 54, 93);
    doc.setDrawColor(180, 198, 231);
    doc.setLineWidth(0.3);
    doc.rect(M, y, CW, 9, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    var titleLines = doc.splitTextToSize(cl("FICHE « " + titre + " »"), CW - 6);
    if (titleLines.length > 1) {
      doc.setFillColor(27, 54, 93);
      doc.rect(M, y, CW, 5 + titleLines.length * 4.5, "FD");
      for (var tl = 0; tl < titleLines.length; tl++) {
        doc.text(titleLines[tl], M + 3, y + 6 + tl * 4.5);
      }
      y += 5 + titleLines.length * 4.5;
    } else {
      doc.text(titleLines[0], M + 3, y + 6.2);
      y += 9;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    var m1 = doc.splitTextToSize(cl("Fonction : " + fonc), CW - 6);
    var m2 = doc.splitTextToSize(cl("Activité : " + act), CW - 6);
    var m3 = doc.splitTextToSize(cl("Compétence : " + comp), CW - 6);
    var metaH = 5 + (m1.length + m2.length + m3.length) * 4.3 + 3;
    checkBreak(metaH);
    doc.setFillColor(237, 242, 248);
    doc.setDrawColor(180, 198, 231);
    doc.rect(M, y, CW, metaH, "FD");
    doc.setTextColor(22, 26, 34);
    var my = y + 5.2;
    [m1, m2, m3].forEach(function (arr) {
      for (var i = 0; i < arr.length; i++) {
        doc.text(arr[i], M + 3, my);
        my += 4.3;
      }
      my += 0.6;
    });
    y += metaH;

    var sections = [
      { titre: "Présentation de la structure (Méthode I.M.M. - 8 à 12 lignes)", paras: [fe.structureIMM] },
      { titre: "Description du contexte (Méthode Q.Q.O.Q.C. - 5 à 8 lignes)", paras: [fe.contexteQQOQC] },
      { titre: "Ma place et mon rôle (Méthode S.P.R. - 6 à 10 lignes)", paras: [fe.placeRoleSPR] },
      { titre: "Déroulement de l'activité. (4 paragraphes chronologiques)", paras: [fe.deroulAvant, fe.deroulPendantGestes, fe.deroulPendantComAlea, fe.deroulApres] },
      { titre: "Les résultats liés à l'activité et l'analyse des incidents engendrés (6 à 10 lignes)", paras: [fe.resultats, fe.analyseIncidents] },
      { titre: "Difficultés rencontrées et compétence acquise (6 à 10 lignes)", paras: [fe.difficultes, fe.competenceAcquise] }
    ];

    sections.forEach(function (sec) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.8);
      var allLines = [];
      var nonEmpty = sec.paras.filter(function (p) { return (p || "").trim().length > 0; });
      if (nonEmpty.length === 0) {
        allLines.push({ txt: "(Non renseigné)", italic: true });
      } else {
        nonEmpty.forEach(function (p, pi) {
          var subLines = doc.splitTextToSize(cl(p.trim()), CW - 6);
          subLines.forEach(function (sl) { allLines.push({ txt: sl, italic: false }); });
          if (pi < nonEmpty.length - 1) allLines.push({ txt: "", gap: true });
        });
      }

      checkBreak(7.5 + Math.min(allLines.length * 4.2 + 5, 22));
      doc.setFillColor(43, 84, 126);
      doc.setDrawColor(180, 198, 231);
      doc.rect(M, y, CW, 7.2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(cl(sec.titre), M + 3, y + 5);
      y += 7.2;

      var idx = 0;
      while (idx < allLines.length) {
        var availH = 278 - y - 4;
        var maxLinesPage = Math.max(2, Math.floor(availH / 4.2));
        var chunk = allLines.slice(idx, idx + maxLinesPage);
        var chunkH = Math.max(10, chunk.length * 4.2 + 5);

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(180, 198, 231);
        doc.rect(M, y, CW, chunkH, "FD");

        var ty = y + 4.8;
        chunk.forEach(function (item) {
          if (!item.gap) {
            doc.setFont("helvetica", item.italic ? "italic" : "normal");
            doc.setFontSize(8.8);
            doc.setTextColor(item.italic ? 110 : 25, item.italic ? 110 : 25, item.italic ? 110 : 25);
            doc.text(item.txt, M + 3, ty);
          }
          ty += 4.2;
        });

        y += chunkH;
        idx += chunk.length;
        if (idx < allLines.length) {
          doc.addPage();
          y = 16;
        }
      }
    });

    return y;
  },

  /**
   * Génère et télécharge le PDF de la Fiche d'Activité seule (modèle bleu exact)
   */
  generateE32OnlyPdf: function (moduleId, moduleMeta) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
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

    var fileName = this.buildFilename(moduleId, sheet.eleve.nom, "Fiche_Activite_E32_");
    if (!window.jspdf || !window.jspdf.jsPDF) {
      window.Arago.ProcedureSheet.openPrintableE32Sheet(moduleId, moduleMeta);
      return fileName;
    }

    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, M = 14, CW = W - 2 * M;
    var cl = this._cleanPdfText;
    var fe = sheet.ficheE32 || {};

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(80, 95, 115);
    doc.text(
      cl("Candidat : " + (sheet.eleve.nom || "Non renseigné") + (sheet.eleve.classe ? " (" + sheet.eleve.classe + ")" : "") + "  |  Session " + (fe.session || "2027")),
      M, 11
    );
    doc.text(cl("Lycée François Arago - Bac Pro Métiers de la Sécurité"), W - M, 11, { align: "right" });

    this._drawE32BlueModel(doc, sheet, M, CW, 14);

    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setDrawColor(190, 200, 215);
      doc.setLineWidth(0.25);
      doc.line(M, 286, W - M, 286);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(110, 110, 110);
      doc.text(cl((sheet.eleve.nom || "Candidat") + " - Fiche d'Activité E32 - Éditée le " + new Date().toLocaleDateString("fr-FR")), M, 291);
      doc.text("Page " + p + " / " + total, W - M, 291, { align: "right" });
    }

    doc.save(fileName);
    window.Arago.Config.showToast("PDF Fiche d'Activité téléchargé : " + fileName);
    return fileName;
  },

  /**
   * Génère et télécharge le Dossier PDF complet du module pour l'enseignant :
   * 1) Fiche de compétences AU FORMAT EXACT DU LIVRET (uniquement les compétences travaillées -> Pronote)
   * 2) Traçabilité du travail guidé (LDVELH + écrits intermédiaires pour contrôle de cohérence)
   * 3) Fiche d'Activité E32 (modèle bleu exact sur nouvelle page)
   * 4) Cadre officiel de validation enseignant & report Pronote
   */
  generateModulePdf: function (moduleId, moduleMeta, referentiel) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      window.Arago.Config.showToast("Complétez d'abord l'évaluation ou la fiche d'activité de ce module.");
      return null;
    }

    var fileName = this.buildFilename(moduleId, sheet.eleve.nom, "Dossier_Arago_");

    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.openPrintableCompleteHTML(sheet, moduleMeta, referentiel, fileName);
      window.Arago.Config.showToast("Mode hors-ligne : utilisez 'Enregistrer en PDF' dans la fenêtre d'impression.");
      return fileName;
    }

    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, M = 10, CW = W - 2 * M;
    var cl = this._cleanPdfText;

    // ── PAGE 1 : FICHE DE COMPÉTENCES AU FORMAT EXACT DU LIVRET (FILTRÉE SUR LE MODULE) ──
    var y = this._drawLivretCompetenciesBlock(doc, sheet, moduleMeta, referentiel);

    function ensureSpace(need) {
      if (y + need > 278) {
        doc.addPage();
        y = 16;
      }
    }

    function drawSectionTitle(title, accentRGB) {
      ensureSpace(14);
      var rgb = accentRGB || [43, 84, 126];
      doc.setFillColor(rgb[0], rgb[1], rgb[2]);
      doc.rect(M, y, CW, 7.2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(cl(title), M + 3, y + 4.9);
      y += 10;
    }

    function drawTextBlock(subTitle, content) {
      var text = cl(content || "(Non renseigné)");
      var lines = doc.splitTextToSize(text, CW - 6);
      var blockH = (subTitle ? 6 : 0) + lines.length * 4.1 + 4;
      ensureSpace(Math.min(blockH, 34));

      if (subTitle) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        doc.setTextColor(27, 54, 93);
        doc.text(cl(subTitle), M + 2, y);
        y += 4;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(25, 25, 25);
      for (var i = 0; i < lines.length; i++) {
        ensureSpace(5);
        doc.text(lines[i], M + 2, y);
        y += 4;
      }
      y += 2.5;
    }

    // ── SECTION 2 : TRAÇABILITÉ DU TRAVAIL GUIDÉ (CONTRÔLE DE COHÉRENCE) ──
    drawSectionTitle("TRAÇABILITÉ DU TRAVAIL GUIDÉ — PARCOURS LDVELH & ERREURS COMMISES", [43, 84, 126]);

    var ldData = sheet.ldvelh || null;
    if (ldData && (ldData.steps.length > 0 || ldData.fullLog.length > 0 || ldData.erreurs.length > 0)) {
      var resumeLd = "Statut : " + (ldData.completed ? "Valide" : "En cours")
        + "  |  Tentatives : " + ldData.tentatives
        + "  |  Erreurs commises : " + ldData.erreurs.length + (ldData.vetoCount > 0 ? " (dont " + ldData.vetoCount + " veto)" : "")
        + "  |  " + ldData.jauge1Label + " : " + ldData.jauge1 + "%  |  " + ldData.jauge2Label + " : " + ldData.jauge2 + "%";
      drawTextBlock("Bilan de la simulation « Livre dont vous êtes le Héros » :", resumeLd);

      if (ldData.steps.length > 0) {
        var ldTxt = ldData.steps.map(function (s, i) {
          return (i + 1) + ". [§" + s.num + " - " + s.phase + "] " + (s.etapeProcedure || s.choixTexte) + (s.referenceLegale ? " (" + s.referenceLegale + ")" : "");
        }).join("\n");
        drawTextBlock("Procédure finale validée par l'élève :", ldTxt);
      }

      if (ldData.erreurs.length > 0) {
        var errTxt = ldData.erreurs.map(function (er, i) {
          var sev = er.severite === "veto" ? "[VETO CRITIQUE]" : "[ERREUR / DETOUR]";
          return (i + 1) + ". " + sev + " Tent. #" + (er.tentative || 1) + " - §" + er.num + " (" + er.phase + ")" + (er.horodatage ? " a " + er.horodatage : "")
            + " : " + er.choixTexte
            + (er.feedback ? " -> " + er.feedback : "")
            + (er.referenceLegale ? " [" + er.referenceLegale + "]" : "");
        }).join("\n");
        // Encadré rouge pâle dédié aux erreurs commises
        var errLines = doc.splitTextToSize(cl(errTxt), CW - 8);
        ensureSpace(Math.min(errLines.length * 4 + 12, 42));
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.2);
        doc.setTextColor(138, 48, 32);
        doc.text(cl("Erreurs commises par l'eleve pendant le LDVELH (" + ldData.erreurs.length + ") :"), M + 2, y);
        y += 4.2;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.9);
        doc.setTextColor(95, 25, 20);
        for (var ei = 0; ei < errLines.length; ei++) {
          ensureSpace(5);
          doc.text(errLines[ei], M + 3, y);
          y += 3.9;
        }
        doc.setTextColor(25, 25, 25);
        y += 2.5;
      } else if (ldData.completed) {
        drawTextBlock("Erreurs commises dans le LDVELH :", "[OK] Parcours sans faute — aucune erreur commise (" + ldData.tentatives + " tentative).");
      }

      if (ldData.fullLog.length > 0) {
        var logTxt = ldData.fullLog.map(function (ev, i) {
          var t = ev.horodatage ? "[" + ev.horodatage + "] " : "";
          if (ev.type === "choice") {
            var tag = ev.statut === "veto" ? "[VETO]" : (ev.statut === "warn" ? "[ERREUR]" : "[OK]");
            return (i + 1) + ". " + t + tag + " §" + ev.num + " -> §" + ev.nextNum + " (" + ev.phase + ") : " + ev.choixTexte;
          }
          if (ev.type === "back") return (i + 1) + ". " + t + "[RETOUR] §" + ev.fromNum + " -> §" + ev.toNum;
          if (ev.type === "restart") return (i + 1) + ". " + t + "[RELANCE] Tentative #" + ev.tentative + " depuis §1";
          if (ev.type === "success") return (i + 1) + ". " + t + "[SUCCES] §" + ev.num + " - " + (ev.titreNoeud || "Fin de mission reussie");
          return "";
        }).filter(Boolean).join("\n");
        drawTextBlock("Parcours chronologique complet de l'élève (" + ldData.fullLog.length + " actions) :", logTxt);
      }

      if (ldData.notesEleve) {
        drawTextBlock("Synthèse personnelle de l'élève (LDVELH) :", ldData.notesEleve);
      }
    } else {
      drawTextBlock("Parcours décisionnel (LDVELH) :", "Non complété.");
    }

    if (sheet.productions && sheet.productions.length > 0) {
      sheet.productions.forEach(function (pr) {
        drawTextBlock(pr.titre + " :", pr.contenu);
      });
    }

    // ── SECTION 3 : FICHE D'ACTIVITÉ AU MODÈLE BLEU EXACT (NOUVELLE PAGE PROPRE) ──
    doc.addPage();
    y = 14;
    y = this._drawE32BlueModel(doc, sheet, 14, W - 28, y);
    y += 6;

    // ── SECTION 4 : CADRE OFFICIEL DE VALIDATION ENSEIGNANT & REPORT PRONOTE ──
    ensureSpace(46);
    var M2 = 14, CW2 = W - 28;
    doc.setFillColor(138, 48, 32);
    doc.rect(M2, y, CW2, 7.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(cl("VALIDATION OFFICIELLE DE L'ENSEIGNANT & REPORT PRONOTE"), M2 + 3, y + 4.9);
    y += 9;

    doc.setDrawColor(140, 155, 175);
    doc.setFillColor(250, 251, 253);
    doc.rect(M2, y, CW2, 36, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(25, 25, 25);
    doc.text(cl("1) Cohérence entre le travail guidé et la Fiche d'Activité :"), M2 + 3, y + 6);
    doc.setFont("helvetica", "normal");
    doc.text("[ ] Cohérent      [ ] Partiellement      [ ] Incohérent / A reprendre", M2 + 92, y + 6);

    doc.setFont("helvetica", "bold");
    doc.text(cl("2) Validation officielle & suivi Pronote :"), M2 + 3, y + 13);
    doc.setFont("helvetica", "normal");
    doc.text("[ ] Compétences VALIDÉES      [ ] Reporté dans Pronote      [ ] A consolider", M2 + 65, y + 13);

    doc.setFont("helvetica", "bold");
    doc.text("Observations de l'enseignant :", M2 + 3, y + 20);
    doc.setDrawColor(200, 205, 215);
    doc.line(M2 + 3, y + 26, W - M2 - 3, y + 26);
    doc.line(M2 + 3, y + 31, W - M2 - 65, y + 31);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.text("Date & Signature de l'enseignant :", W - M2 - 58, y + 32);

    // Pied de page sur toutes les pages
    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setDrawColor(190, 190, 190);
      doc.setLineWidth(0.25);
      doc.line(10, 286, W - 10, 286);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(110, 110, 110);
      doc.text(cl("Arago Securite - Dossier Module " + (moduleMeta && moduleMeta.ordre ? "#" + String(moduleMeta.ordre).padStart(2, "0") : "") + " - " + (sheet.eleve.nom || "Eleve")), 10, 291);
      doc.text("Page " + p + " / " + total, W - 10, 291, { align: "right" });
    }

    doc.save(fileName);
    window.Arago.Config.showToast("PDF complet généré : " + fileName);
    return fileName;
  },

  /**
   * Construit le tableau HTML au format Livret (5 cases colorées) filtré sur les compétences travaillées
   */
  _buildLivretFilteredHTML: function (sheet, moduleMeta, referentiel) {
    var esc = window.Arago.ProcedureSheet.escapeHtml;
    var filtered = this._buildFilteredLivretStructure(sheet, moduleMeta, referentiel);
    var scaleConfig = [
      { v: "0", label: "- -<br>Débutant", bg: "#8a3020" },
      { v: "1", label: "- +<br>Fonctionnel", bg: "#8a5a20" },
      { v: "2", label: "+<br>Maîtrise", bg: "#2e6e3a" },
      { v: "3", label: "++<br>Expert", bg: "#1a4a22" },
      { v: "na", label: "N/E<br>Non év.", bg: "#b0ada8" }
    ];

    var html = "";
    filtered.fonctions.forEach(function (fonc) {
      html += "<div class='fonc-hdr'>" + esc(fonc.label).toUpperCase() + "</div>";
      fonc.activites.forEach(function (act) {
        html += "<div class='act-hdr'>" + esc(act.label) + "</div>";
        html += "<table class='liv-tbl'><thead><tr><th>TÂCHE</th><th>CRITÈRE D'ÉVALUATION</th><th style='text-align:center;'>ÉVALUATION</th></tr></thead><tbody>";
        act.criteres.forEach(function (c) {
          var badge = c.veto ? " <span style='color:#8a3020;font-weight:bold;'>[VETO]</span>" : (c.scorePct !== null ? " <span style='color:#666;font-weight:normal;'>(" + c.scorePct + "%)</span>" : "");
          html += "<tr><td class='td-tache'>" + esc(c.tache) + badge + "</td><td class='td-critere'>" + esc(c.critere) + "</td><td class='td-scale'><div class='scale-cells'>";
          scaleConfig.forEach(function (s) {
            var active = c.valeur === s.v;
            html += "<div class='sc' style='background:" + (active ? s.bg : "#eceef5") + ";color:" + (active ? "#fff" : "#aaa") + ";'>" + s.label + "</div>";
          });
          html += "</div></td></tr>";
        });
        html += "</tbody></table>";
      });
    });
    return html;
  },

  openPrintableCompetenciesHTML: function (sheet, moduleMeta, referentiel, fileName) {
    var esc = window.Arago.ProcedureSheet.escapeHtml;
    var w = window.open("", "_blank");
    if (!w) return;
    var ev = sheet.evaluation;
    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>" + esc(fileName) + "</title>"
      + "<style>body{font-family:Arial,sans-serif;font-size:10px;color:#111;margin:0;padding:16px;background:#fff;}"
      + ".page-header{background:#1a1a1a;color:#fff;padding:10px 14px;margin-bottom:10px;}.page-header h1{font-size:13px;margin:0 0 3px;}.page-header p{font-size:8px;color:#ccc;margin:0;}"
      + ".id-bar{background:#f3f1ec;padding:7px 10px;border-left:4px solid #1e5bdc;margin-bottom:10px;font-size:9.5px;}"
      + ".fonc-hdr{background:#1a1a1a;color:#fff;padding:6px 8px;font-weight:bold;font-size:9.5px;margin-top:10px;}"
      + ".act-hdr{background:#e8e4de;color:#444;padding:4px 8px;font-size:8.5px;font-weight:bold;margin-top:2px;}"
      + ".liv-tbl{width:100%;border-collapse:collapse;margin-top:2px;}.liv-tbl th{background:#f3f1ec;color:#555;font-size:7px;padding:4px 5px;text-align:left;border:1px solid #ddd;}"
      + ".liv-tbl td{padding:4px 5px;vertical-align:top;border:1px solid #dde2f0;font-size:8px;}.td-tache{width:34%;font-weight:600;}.td-critere{width:36%;color:#444;font-style:italic;}.td-scale{width:30%;}"
      + ".scale-cells{display:flex;gap:2px;}.sc{flex:1;text-align:center;padding:3px 1px;font-size:7px;font-weight:bold;border-radius:2px;}"
      + ".box{border:1px solid #bbb;padding:8px 10px;margin-top:12px;}@media print{.no-print{display:none!important;}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style></head><body>"
      + "<div class='page-header'><h1>FICHE DE COMPÉTENCES (FORMAT LIVRET) — BAC PRO MÉTIERS DE LA SÉCURITÉ</h1><p>Lycée François Arago · Suivi &amp; Transfert PRONOTE</p></div>"
      + "<div class='id-bar'><strong>Élève :</strong> " + esc(sheet.eleve.nom || "-") + " · <strong>Classe :</strong> " + esc(sheet.eleve.classe || "-") + " · <strong>Module :</strong> " + esc(sheet.titre) + (ev ? " · <strong>Note :</strong> " + ev.noteSur20.toFixed(1) + "/20" : "") + "</div>"
      + this._buildLivretFilteredHTML(sheet, moduleMeta, referentiel)
      + "<div class='box'><strong>Validation Enseignant &amp; Pronote :</strong> ☐ Validé officiellement &nbsp; ☐ Reporté dans Pronote &nbsp; ☐ À consolider</div>"
      + "<div class='no-print' style='text-align:center;margin-top:16px;'><button onclick='window.print()' style='padding:10px 22px;background:#1a1a1a;color:#fff;border:none;cursor:pointer;font-weight:bold;'>🖨 Enregistrer en PDF / Imprimer</button></div>"
      + "</body></html>";
    w.document.open();
    w.document.write(html);
    w.document.close();
  },

  /**
   * Fallback HTML imprimable A4 complet (Livret filtré + Travail guidé + Fiche E32 bleue)
   */
  openPrintableCompleteHTML: function (sheet, moduleMeta, referentiel, fileName) {
    var esc = window.Arago.ProcedureSheet.escapeHtml;
    var w = window.open("", "_blank");
    if (!w) return;
    var ev = sheet.evaluation;
    var livretHtml = this._buildLivretFilteredHTML(sheet, moduleMeta, referentiel);
    var e32TableHtml = window.Arago.ProcedureSheet.buildE32BlueTableHTML(sheet);

    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>" + esc(fileName) + "</title>"
      + "<style>body{font-family:Calibri,Arial,sans-serif;font-size:10px;color:#111;margin:16px;line-height:1.45;}"
      + ".page-header{background:#1a1a1a;color:#fff;padding:10px 14px;margin-bottom:10px;}.page-header h1{font-size:13px;margin:0 0 3px;}.page-header p{font-size:8px;color:#ccc;margin:0;}"
      + "h2{background:#2b547e;color:#fff;padding:5px 10px;font-size:10.5px;margin:14px 0 6px;}"
      + ".fonc-hdr{background:#1a1a1a;color:#fff;padding:6px 8px;font-weight:bold;font-size:9.5px;margin-top:10px;}"
      + ".act-hdr{background:#e8e4de;color:#444;padding:4px 8px;font-size:8.5px;font-weight:bold;margin-top:2px;}"
      + ".liv-tbl{width:100%;border-collapse:collapse;margin-top:2px;}.liv-tbl th{background:#f3f1ec;color:#555;font-size:7px;padding:4px 5px;text-align:left;border:1px solid #ddd;}"
      + ".liv-tbl td{padding:4px 5px;vertical-align:top;border:1px solid #dde2f0;font-size:8px;}.td-tache{width:34%;font-weight:600;}.td-critere{width:36%;color:#444;font-style:italic;}.td-scale{width:30%;}"
      + ".scale-cells{display:flex;gap:2px;}.sc{flex:1;text-align:center;padding:3px 1px;font-size:7px;font-weight:bold;border-radius:2px;}"
      + ".box{border:1px solid #b4c6e7;padding:8px 10px;margin-bottom:8px;white-space:pre-wrap;}"
      + ".e32-tbl{width:100%;border-collapse:collapse;margin:10px 0;}.e32-tbl td{border:1px solid #b4c6e7;padding:7px 10px;font-size:10px;vertical-align:top;}"
      + ".e32-t-hdr{background:#1b365d;color:#fff;font-weight:bold;font-size:11.5px;}.e32-t-meta{background:#edf2f8;font-weight:bold;line-height:1.6;}.e32-t-sec{background:#2b547e;color:#fff;font-weight:bold;font-size:10px;}.e32-t-body{background:#fff;white-space:pre-wrap;line-height:1.5;}"
      + ".e32-p{margin:0 0 7px;}.e32-p:last-child{margin-bottom:0;}.page-break{page-break-before:always;}"
      + "@media print{.no-print{display:none!important;}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style></head><body>"
      + "<div class='page-header'><h1>FICHE DE COMPÉTENCES (FORMAT LIVRET) &amp; FICHE D'ACTIVITÉ E32</h1><p>Élève : " + esc(sheet.eleve.nom || "-") + " (" + esc(sheet.eleve.classe || "-") + ") · Module : " + esc(sheet.titre) + (ev ? " · Note : " + ev.noteSur20.toFixed(1) + "/20" : "") + "</p></div>"
      + livretHtml
      + "<h2>Traçabilité du travail guidé — Parcours LDVELH &amp; Erreurs commises</h2>"
      + (function () {
          var ld = sheet.ldvelh;
          if (!ld) return "<div class='box'>Parcours LDVELH non complété.</div>";
          var out = "<div class='box'><strong>Bilan LDVELH :</strong> " + (ld.completed ? "Validé" : "En cours") + " · " + ld.tentatives + " tentative(s) · " + ld.erreurs.length + " erreur(s)" + (ld.vetoCount > 0 ? " (dont " + ld.vetoCount + " veto)" : "") + "\n\n";
          out += "<strong>Procédure validée :</strong>\n" + (ld.steps || []).map(function (s, i) { return (i + 1) + ". [§" + s.num + " · " + esc(s.phase) + "] " + esc(s.etapeProcedure || s.choixTexte); }).join("\n");
          if (ld.erreurs.length > 0) {
            out += "\n\n<strong style='color:#8a3020;'>Erreurs commises (" + ld.erreurs.length + ") :</strong>\n" + ld.erreurs.map(function (er, i) {
              return (i + 1) + ". [" + (er.severite === "veto" ? "VETO" : "ERREUR") + " · Tent. #" + (er.tentative || 1) + " · §" + er.num + "] " + esc(er.choixTexte) + (er.feedback ? " → " + esc(er.feedback) : "");
            }).join("\n");
          } else {
            out += "\n\n<strong style='color:#2e6e3a;'>Aucune erreur commise (parcours sans faute).</strong>";
          }
          if (ld.fullLog.length > 0) {
            out += "\n\n<strong>Journal complet (" + ld.fullLog.length + " actions) :</strong>\n" + ld.fullLog.map(function (ev, i) {
              if (ev.type === "choice") return (i + 1) + ". [" + ev.statut.toUpperCase() + "] §" + ev.num + " → §" + ev.nextNum + " : " + esc(ev.choixTexte);
              if (ev.type === "back") return (i + 1) + ". [RETOUR] §" + ev.fromNum + " → §" + ev.toNum;
              if (ev.type === "restart") return (i + 1) + ". [RELANCE] Tentative #" + ev.tentative;
              if (ev.type === "success") return (i + 1) + ". [SUCCÈS] §" + ev.num;
              return "";
            }).filter(Boolean).join("\n");
          }
          return out + "</div>";
        })()
      + "<div class='page-break'></div>"
      + e32TableHtml
      + "<h2 style='background:#8a3020;'>Validation officielle de l'enseignant &amp; Report Pronote</h2>"
      + "<div class='box'>Cohérence travail guidé / Fiche d'activité : ☐ Cohérent   ☐ Partiellement   ☐ À reprendre\nValidation &amp; Pronote : ☐ Compétences validées   ☐ Reporté dans Pronote   ☐ À consolider\nAppréciation &amp; Signature :</div>"
      + "<div class='no-print' style='text-align:center;margin-top:16px;'><button onclick='window.print()' style='padding:10px 22px;background:#1b365d;color:#fff;border:none;cursor:pointer;font-weight:bold;'>🖨 Enregistrer en PDF / Imprimer</button></div>"
      + "</body></html>";

    w.document.open();
    w.document.write(html);
    w.document.close();
  },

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
    var fileName = this.buildFilename(moduleId, nom, "Dossier_Arago_");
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
      "Ce PDF comprend ma Fiche de Compétences au format Livret (uniquement les compétences travaillées dans ce module, prête pour le report Pronote), la traçabilité de mon travail guidé et ma Fiche d'Activité E32.",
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
