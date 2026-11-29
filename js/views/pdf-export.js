window.Arago = window.Arago || {};

window.Arago.PdfExport = {
  genererHTMLCompteRendu: function (referentiel, d) {
    var date = new Date().toLocaleDateString("fr-FR");
    var html = "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'><title>Compte rendu Livret - " + (d.eleve || "Élève") + "</title><style>";
    html += "body{font-family:Arial,sans-serif;font-size:10px;color:#111;margin:0;padding:16px;background:#fff;}";
    html += ".page-header{background:#1a1a1a;color:#fff;padding:10px 14px;margin-bottom:12px;}";
    html += ".page-header h1{font-size:13px;font-weight:bold;margin:0 0 3px;}";
    html += ".page-header p{font-size:8px;color:#ccc;margin:0;}";
    html += ".section-hdr{background:#1a1a1a;color:#fff;padding:5px 8px;font-weight:bold;font-size:9px;margin:10px 0 4px;}";
    html += ".id-grid{display:grid;grid-template-columns:1fr 1fr;gap:3px 20px;margin-bottom:8px;font-size:9px;}";
    html += ".id-grid span{color:#6e6b66;} .id-grid strong{color:#111;}";
    html += ".legend-bar{display:flex;gap:10px;flex-wrap:wrap;background:#f3f1ec;padding:5px 8px;margin-bottom:8px;font-size:8px;border:0.5px solid #ddd;}";
    html += ".leg-item{display:flex;align-items:center;gap:4px;} .leg-dot{width:10px;height:10px;border-radius:2px;}";
    html += ".fonc-hdr{background:#1a1a1a;color:#fff;padding:6px 8px;font-weight:bold;font-size:9.5px;margin-top:14px;}";
    html += ".act-hdr{background:#f3f1ec;color:#555;padding:4px 8px;font-size:8.5px;font-weight:bold;margin-top:2px;border-left:3px solid #999;}";
    html += "table{width:100%;border-collapse:collapse;margin-top:2px;}";
    html += "thead th{background:#f3f1ec;color:#555;font-size:7px;padding:4px 5px;text-align:left;border:1px solid #ddd;}";
    html += "td{padding:4px 5px;vertical-align:top;border:1px solid #dde2f0;font-size:8px;}";
    html += ".td-tache{width:34%;font-weight:600;} .td-critere{width:36%;color:#444;font-style:italic;} .td-scale{width:30%;}";
    html += ".scale-cells{display:flex;gap:2px;} .sc{flex:1;text-align:center;padding:3px 1px;font-size:7px;font-weight:bold;border-radius:2px;}";
    html += ".comment-block{background:#f8f6f2;border-left:3px solid #1a1a1a;padding:6px 10px;margin-top:4px;font-size:8.5px;}";
    html += ".note-auto-bar{background:#1a1a1a;color:#fff;padding:5px 8px;font-size:9px;font-weight:bold;margin-top:4px;}";
    html += ".synthese{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px;}";
    html += ".synth-box{padding:10px;text-align:center;color:#fff;} .synth-box .label{font-size:7.5px;opacity:.85;margin-bottom:4px;} .synth-box .val{font-size:16px;font-weight:bold;}";
    html += ".footer{font-size:7px;color:#888;margin-top:16px;border-top:1px solid #ddd;padding-top:6px;text-align:center;}";
    html += "@media print{ .no-print{display:none!important;} }";
    html += "</style></head><body>";

    html += "<div class='page-header'><h1>LIVRET D'ÉVALUATION — BAC PRO MÉTIERS DE LA SÉCURITÉ</h1>";
    html += "<p>" + window.Arago.Config.SCHOOL + " · " + window.Arago.Config.PROMO + "</p></div>";

    html += "<div class='section-hdr'>IDENTIFICATION</div><div class='id-grid'>";
    html += "<div><span>Élève : </span><strong>" + (d.eleve || "—") + "</strong></div>";
    html += "<div><span>Classe : </span><strong>" + (d.classe || "—") + "</strong></div></div>";

    var scaleConfig = [
      { v: "0", label: "- -<br>Débutant", bg: "#8a3020" },
      { v: "1", label: "- +<br>Fonctionnel", bg: "#8a5a20" },
      { v: "2", label: "+<br>Maîtrise", bg: "#2e6e3a" },
      { v: "3", label: "++<br>Expert", bg: "#1a4a22" },
      { v: "na", label: "N/E<br>Non év.", bg: "#b0ada8" }
    ];

    referentiel.fonctions.forEach(function (fonc) {
      html += "<div class='fonc-hdr'>" + fonc.label.toUpperCase() + "</div>";
      fonc.activites.forEach(function (act) {
        html += "<div class='act-hdr'>" + act.label + "</div>";
        html += "<table><thead><tr><th>TÂCHE</th><th>CRITÈRE D'ÉVALUATION</th><th style='text-align:center;'>ÉVALUATION</th></tr></thead><tbody>";
        act.criteres.forEach(function (c) {
          var val = d.valMap[c.name] || null;
          html += "<tr><td class='td-tache'>" + c.tache + "</td><td class='td-critere'>" + c.critere + "</td><td class='td-scale'><div class='scale-cells'>";
          scaleConfig.forEach(function (s) {
            var active = val === s.v;
            html += "<div class='sc' style='background:" + (active ? s.bg : "#eceef5") + ";color:" + (active ? "#fff" : "#aaa") + ";'>" + s.label + "</div>";
          });
          html += "</div></td></tr>";
        });
        html += "</tbody></table>";
      });
      var com = d["comment_" + fonc.id] || "(aucun commentaire)";
      html += "<div class='comment-block'><strong>Commentaire / Suivi :</strong><br>" + com.replace(/\n/g, "<br>") + "</div>";
      html += "<div class='note-auto-bar'>Note automatique " + fonc.id.toUpperCase() + " : " + d["noteAuto_" + fonc.id] + " / 20</div>";
    });

    html += "<div class='section-hdr' style='margin-top:16px;'>SYNTHÈSE FINALE</div><div class='synthese'>";
    var nt = d.noteTuteur !== "Non renseignée" ? d.noteTuteur + " / 20" : "Non renseignée";
    html += "<div class='synth-box' style='background:#1e5bdc'><div class='label'>Note proposée par le livret</div><div class='val'>" + d.noteCalc + " / 20</div></div>";
    html += "<div class='synth-box' style='background:#333'><div class='label'>Mention correspondante</div><div class='val'>" + d.mention + "</div></div>";
    html += "<div class='synth-box' style='background:#1a1a1a'><div class='label'>Note attribuée par l'évaluateur</div><div class='val'>" + nt + "</div></div>";
    html += "</div>";
    if (d.procedureSheets && d.procedureSheets.length > 0) {
      var esc = window.Arago.ProcedureSheet ? window.Arago.ProcedureSheet.escapeHtml : function (s) { return String(s || ""); };
      html += "<div class='section-hdr' style='margin-top:18px;page-break-before:always;'>ANNEXES — FICHES DE PROCÉDURE RÉALISÉES PAR L'ÉLÈVE (" + d.procedureSheets.length + ")</div>";
      d.procedureSheets.forEach(function (sh) {
        html += "<div class='fonc-hdr' style='margin-top:10px;'>" + esc(sh.titre).toUpperCase() + " — " + esc(sh.date) + "</div>";
        if (sh.ldvelh && (sh.ldvelh.steps.length > 0 || sh.ldvelh.fullLog.length > 0 || sh.ldvelh.erreurs.length > 0)) {
          var ld = sh.ldvelh;
          html += "<div class='act-hdr'>Parcours « Livre dont vous êtes le Héros » — " + ld.tentatives + " tentative(s) · " + ld.erreurs.length + " erreur(s)" + (ld.vetoCount > 0 ? " (dont " + ld.vetoCount + " veto)" : "") + " · " + esc(ld.jauge1Label) + " : " + ld.jauge1 + "% · " + esc(ld.jauge2Label) + " : " + ld.jauge2 + "%</div>";
          if (ld.steps.length > 0) {
            html += "<table><thead><tr><th style='width:10%;'>Étape</th><th style='width:24%;'>Phase</th><th style='width:42%;'>Procédure validée par l'élève</th><th style='width:24%;'>Référence</th></tr></thead><tbody>";
            ld.steps.forEach(function (stItem, idx) {
              html += "<tr><td><strong>" + (idx + 1) + "</strong> (§" + stItem.num + ")</td><td>" + esc(stItem.phase) + "</td><td><strong>" + esc(stItem.etapeProcedure || stItem.choixTexte) + "</strong></td><td>" + esc(stItem.referenceLegale || "Protocole") + "</td></tr>";
            });
            html += "</tbody></table>";
          }
          if (ld.erreurs.length > 0) {
            html += "<div class='comment-block' style='border-left-color:#8a3020;background:#fae8e6;'><strong>⚠ Erreurs commises dans le LDVELH (" + ld.erreurs.length + ") :</strong><br>"
              + ld.erreurs.map(function (er, idx) {
                  return (idx + 1) + ". [" + (er.severite === "veto" ? "VETO" : "ERREUR") + " · Tent. #" + (er.tentative || 1) + " · §" + er.num + " · " + esc(er.phase) + "] " + esc(er.choixTexte)
                    + (er.feedback ? " <em>(" + esc(er.feedback) + ")</em>" : "");
                }).join("<br>")
              + "</div>";
          } else if (ld.completed) {
            html += "<div class='comment-block' style='border-left-color:#2e6e3a;background:#eef6ee;'><strong>✓ Parcours sans faute :</strong> aucune erreur commise dans le LDVELH.</div>";
          }
          if (ld.fullLog.length > 0) {
            html += "<div class='comment-block'><strong>Parcours chronologique complet (" + ld.fullLog.length + " actions) :</strong><br>"
              + ld.fullLog.map(function (ev, idx) {
                  if (ev.type === "choice") return (idx + 1) + ". [" + ev.statut.toUpperCase() + "] §" + ev.num + " → §" + ev.nextNum + " : " + esc(ev.choixTexte);
                  if (ev.type === "back") return (idx + 1) + ". [RETOUR] §" + ev.fromNum + " → §" + ev.toNum;
                  if (ev.type === "restart") return (idx + 1) + ". [RELANCE] Tentative #" + ev.tentative;
                  if (ev.type === "success") return (idx + 1) + ". [SUCCÈS] §" + ev.num;
                  return "";
                }).filter(Boolean).join("<br>")
              + "</div>";
          }
          if (ld.notesEleve) {
            html += "<div class='comment-block'><strong>Synthèse élève :</strong><br>" + esc(ld.notesEleve).replace(/\n/g, "<br>") + "</div>";
          }
        }
        if (sh.productions && sh.productions.length > 0) {
          sh.productions.forEach(function (pr) {
            html += "<div class='comment-block'><strong>" + esc(pr.titre) + " :</strong><br>" + esc(pr.contenu).replace(/\n/g, "<br>") + "</div>";
          });
        }
        if (sh.ficheE32) {
          var fe = sh.ficheE32;
          html += "<div class='comment-block' style='border-left-color:#2e6e3a;'><strong>FICHE D'ACTIVITÉ E32 — " + esc(fe.competenceLabel || "") + "</strong><br>"
            + "<strong>Structure (I.M.M.) :</strong> " + esc(fe.structureIMM || "") + "<br>"
            + "<strong>Contexte (Q.Q.O.Q.C.) :</strong> " + esc(fe.contexteQQOQC || "") + "<br>"
            + "<strong>Place &amp; Rôle (S.P.R.) :</strong> " + esc(fe.placeRoleSPR || "") + "<br>"
            + "<strong>Déroulement :</strong> " + esc([fe.deroulAvant, fe.deroulPendantGestes, fe.deroulPendantComAlea, fe.deroulApres].filter(Boolean).join(" / ")) + "<br>"
            + "<strong>Résultats &amp; Incidents :</strong> " + esc([fe.resultats, fe.analyseIncidents].filter(Boolean).join(" / ")) + "<br>"
            + "<strong>Difficulté &amp; Compétence acquise :</strong> " + esc([fe.difficultes, fe.competenceAcquise].filter(Boolean).join(" / ")) + "</div>";
        }
      });
    }
    html += "<div class='footer'>Document généré le " + date + " · " + window.Arago.Config.SCHOOL + "</div>";
    html += "</body></html>";
    return html;
  },

  ouvrirCompteRenduMail: function (referentiel, d) {
    var htmlCR = this.genererHTMLCompteRendu(referentiel, d);
    var subj = encodeURIComponent("Livret d'évaluation BPMS - " + (d.eleve || "Élève") + (d.classe ? " (" + d.classe + ")" : ""));
    var body = encodeURIComponent(
      "Bonjour,\n\nVeuillez trouver ci-joint le compte rendu du livret d'évaluation pour " + (d.eleve || "l'élève")
      + ".\nNote proposée : " + d.noteCalc + "/20 (" + d.mention + ")\nNote tuteur : " + d.noteTuteur + "\n\nCordialement."
    );
    var controls = "<div class='no-print' style='text-align:center;margin:20px 0;'>"
      + "<a href='mailto:" + window.Arago.Config.MAIL_DEST + "?subject=" + subj + "&body=" + body + "' style='background:#1e5bdc;color:#fff;padding:10px 22px;text-decoration:none;font-weight:bold;margin-right:10px;display:inline-block;'>ENVOYER PAR MAIL</a>"
      + "<button onclick='window.print()' style='background:#1a1a1a;color:#fff;padding:10px 22px;border:none;cursor:pointer;font-weight:bold;'>IMPRIMER / PDF</button>"
      + "</div>";
    htmlCR = htmlCR.replace("</body>", controls + "</body>");

    var w = window.open("", "_blank");
    if (!w) {
      window.Arago.Config.showToast("Veuillez autoriser l'ouverture des fenêtres pop-up.");
      return;
    }
    w.document.open();
    w.document.write(htmlCR);
    w.document.close();
    window.Arago.Config.showToast("Compte rendu ouvert dans un nouvel onglet !");
  },

  exportPDF: function (referentiel, d) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      this.ouvrirCompteRenduMail(referentiel, d);
      return;
    }
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    var W = 210, M = 10;
    var colT = 62, colC = 68, colS = W - 2 * M - colT - colC;

    function pageHeader() {
      doc.setFillColor(26, 26, 26);
      doc.rect(0, 0, W, 16, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10.5); doc.setFont("helvetica", "bold");
      doc.text("LIVRET D'EVALUATION — BAC PRO METIERS DE LA SECURITE", M, 8);
      doc.setFontSize(7); doc.setFont("helvetica", "normal");
      doc.text("Lycee Francois Arago · Arago Securite · B.Dol - Promotion Prevoir ou Subir", M, 13.5);
      doc.setTextColor(0, 0, 0);
      return 20;
    }

    function checkY(y2, needed) {
      if (y2 + needed > 282) { doc.addPage(); return pageHeader(); }
      return y2;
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
        doc.setDrawColor(200, 205, 220); doc.setLineWidth(0.15);
        doc.rect(cx, y2, cw, h);
        doc.setFontSize(5.5); doc.setFont("helvetica", active ? "bold" : "normal");
        doc.setTextColor(active ? 255 : 150, active ? 255 : 150, active ? 255 : 150);
        doc.text(s.short, cx + (cw - doc.getTextWidth(s.short)) / 2, y2 + h * 0.38);
        doc.setFontSize(4.4);
        doc.text(s.long, cx + (cw - doc.getTextWidth(s.long)) / 2, y2 + h * 0.72);
      });
      doc.setTextColor(0, 0, 0);
    }

    var y = pageHeader();
    doc.setFillColor(30, 91, 220);
    doc.rect(M, y, W - 2 * M, 6, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8);
    doc.text("IDENTIFICATION", M + 2, y + 4.2);
    y += 7;
    doc.setTextColor(0, 0, 0); doc.setFontSize(8);
    var hw = (W - 2 * M) / 2;
    doc.setFont("helvetica", "bold"); doc.text("Eleve :", M, y + 4);
    doc.setFont("helvetica", "normal"); doc.text(d.eleve || "-", M + 18, y + 4);
    doc.setFont("helvetica", "bold"); doc.text("Classe :", M + hw, y + 4);
    doc.setFont("helvetica", "normal"); doc.text(d.classe || "-", M + hw + 18, y + 4);
    y += 9;

    referentiel.fonctions.forEach(function (fonc) {
      y = checkY(y, 12);
      doc.setFillColor(26, 26, 26);
      doc.rect(M, y, W - 2 * M, 7, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      doc.text(fonc.label.toUpperCase(), M + 2, y + 4.8);
      y += 7;

      fonc.activites.forEach(function (act) {
        y = checkY(y, 10);
        doc.setFillColor(232, 228, 222);
        doc.rect(M, y, W - 2 * M, 6, "F");
        doc.setTextColor(70, 68, 64); doc.setFont("helvetica", "bold"); doc.setFontSize(6.8);
        doc.text(doc.splitTextToSize(act.label, W - 2 * M - 4), M + 2, y + 4.2);
        y += 6;

        act.criteres.forEach(function (c, ci) {
          var val = d.valMap[c.name] || null;
          var tLines = doc.splitTextToSize(c.tache, colT - 2);
          var crLines = doc.splitTextToSize(c.critere, colC - 2);
          var rowH = Math.max(tLines.length * 3.8, crLines.length * 3.8, 10) + 3;
          y = checkY(y, rowH + 1);
          doc.setFillColor(ci % 2 === 0 ? 255 : 248, ci % 2 === 0 ? 255 : 246, ci % 2 === 0 ? 255 : 242);
          doc.rect(M, y, W - 2 * M, rowH, "F");
          doc.setFont("helvetica", "bold"); doc.setFontSize(6.8); doc.setTextColor(26, 26, 26);
          doc.text(tLines, M + 1, y + 3.8);
          doc.setFont("helvetica", "normal"); doc.setTextColor(100, 98, 92);
          doc.text(crLines, M + colT + 1, y + 3.8);
          drawScale(M + colT + colC, y + 0.8, rowH - 1.6, val, colS);
          doc.setDrawColor(205, 210, 228); doc.setLineWidth(0.18);
          doc.rect(M, y, W - 2 * M, rowH);
          y += rowH;
        });
      });

      var comText = d["comment_" + fonc.id] || "Aucun commentaire.";
      var comLines = doc.splitTextToSize(comText, W - 2 * M - 8);
      var blockH = comLines.length * 3.8 + 18;
      y = checkY(y, blockH);
      doc.setFillColor(248, 246, 242);
      doc.rect(M, y, W - 2 * M, blockH, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(26, 26, 26);
      doc.text("Suivi & commentaires :", M + 3, y + 4.8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.8);
      doc.text(comLines, M + 3, y + 9.5);
      var noteY = y + blockH - 7;
      doc.setFillColor(26, 26, 26);
      doc.rect(M, noteY, W - 2 * M, 7, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(7.8);
      doc.text("Note automatique " + fonc.id.toUpperCase() + " : " + d["noteAuto_" + fonc.id] + " / 20", M + 4, noteY + 4.8);
      doc.setTextColor(0, 0, 0);
      y += blockH + 5;
    });

    y = checkY(y, 34);
    doc.setFillColor(26, 26, 26);
    doc.rect(M, y, W - 2 * M, 7, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
    doc.text("SYNTHESE FINALE DE L'EVALUATION", M + 2, y + 4.8);
    y += 9;
    var bW = (W - 2 * M - 8) / 3;
    var nt = d.noteTuteur !== "Non renseignée" ? d.noteTuteur + " / 20" : "Non renseignee";
    [
      { label: "Note proposee par le livret", val: d.noteCalc + " / 20", col: [30, 91, 220] },
      { label: "Mention correspondante", val: d.mention, col: [51, 51, 51] },
      { label: "Note attribuee evaluateur", val: nt, col: [26, 26, 26] }
    ].forEach(function (b, i) {
      var bx = M + i * (bW + 4);
      doc.setFillColor(b.col[0], b.col[1], b.col[2]);
      doc.rect(bx, y, bW, 20, "F");
      doc.setTextColor(215, 215, 215); doc.setFontSize(6.5); doc.setFont("helvetica", "normal");
      doc.text(b.label, bx + 2, y + 5);
      doc.setTextColor(255, 255, 255); doc.setFontSize(12); doc.setFont("helvetica", "bold");
      doc.text(b.val, bx + (bW - doc.getTextWidth(b.val)) / 2, y + 15);
    });

    if (d.procedureSheets && d.procedureSheets.length > 0) {
      doc.addPage();
      y = pageHeader();
      doc.setFillColor(30, 91, 220);
      doc.rect(M, y, W - 2 * M, 7, "F");
      doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      doc.text("ANNEXES — FICHES DE PROCEDURE REALISEES PAR L'ELEVE (" + d.procedureSheets.length + ")", M + 2, y + 4.8);
      y += 10;

      d.procedureSheets.forEach(function (sh) {
        y = checkY(y, 18);
        doc.setFillColor(26, 26, 26);
        doc.rect(M, y, W - 2 * M, 7, "F");
        doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSize(8);
        doc.text(sh.titre.toUpperCase() + " (" + sh.date + ")", M + 2, y + 4.8);
        y += 8;

        if (sh.ldvelh && (sh.ldvelh.steps.length > 0 || sh.ldvelh.fullLog.length > 0 || sh.ldvelh.erreurs.length > 0)) {
          var ld = sh.ldvelh;
          doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(60, 60, 60);
          doc.text("Parcours LDVELH : " + ld.tentatives + " tent. | " + ld.erreurs.length + " erreur(s)" + (ld.vetoCount > 0 ? " (" + ld.vetoCount + " veto)" : "") + " | " + ld.jauge1Label + " " + ld.jauge1 + "% | " + ld.jauge2Label + " " + ld.jauge2 + "%", M + 1, y + 3.5);
          y += 6;
          ld.steps.forEach(function (stItem, idx) {
            var line = (idx + 1) + ". [§" + stItem.num + " - " + stItem.phase + "] " + (stItem.etapeProcedure || stItem.choixTexte) + (stItem.referenceLegale ? " (" + stItem.referenceLegale + ")" : "");
            var wrapped = doc.splitTextToSize(line, W - 2 * M - 4);
            var h = wrapped.length * 3.6 + 1.8;
            y = checkY(y, h);
            doc.setFont("helvetica", "normal"); doc.setFontSize(6.9); doc.setTextColor(20, 20, 20);
            doc.text(wrapped, M + 2, y + 3.2);
            y += h;
          });
          if (ld.erreurs.length > 0) {
            y = checkY(y, 8);
            doc.setFont("helvetica", "bold"); doc.setFontSize(7); doc.setTextColor(138, 48, 32);
            doc.text("Erreurs commises par l'eleve (" + ld.erreurs.length + ") :", M + 2, y + 3.5);
            y += 5;
            ld.erreurs.forEach(function (er, idx) {
              var eLine = (idx + 1) + ". [" + (er.severite === "veto" ? "VETO" : "ERREUR") + " - Tent. #" + (er.tentative || 1) + " - §" + er.num + "] " + er.choixTexte + (er.feedback ? " -> " + er.feedback : "");
              var eWrap = doc.splitTextToSize(eLine, W - 2 * M - 6);
              var eh = eWrap.length * 3.5 + 2.5;
              y = checkY(y, eh);
              doc.setFillColor(250, 235, 232);
              doc.rect(M, y, W - 2 * M, eh, "F");
              doc.setFont("helvetica", "normal"); doc.setFontSize(6.6); doc.setTextColor(110, 30, 20);
              doc.text(eWrap, M + 3, y + 3.2);
              y += eh + 1;
            });
            doc.setTextColor(20, 20, 20);
          } else if (ld.completed) {
            y = checkY(y, 6);
            doc.setFont("helvetica", "bold"); doc.setFontSize(6.8); doc.setTextColor(46, 110, 58);
            doc.text("[OK] Parcours LDVELH sans faute (0 erreur).", M + 2, y + 3.5);
            doc.setTextColor(20, 20, 20);
            y += 5.5;
          }
          if (ld.fullLog.length > 0) {
            var trailSummary = ld.fullLog.map(function (ev) {
              if (ev.type === "choice") return "§" + ev.num + "->§" + ev.nextNum + "(" + ev.statut.toUpperCase() + ")";
              if (ev.type === "back") return "[RETOUR §" + ev.toNum + "]";
              if (ev.type === "restart") return "[RELANCE #" + ev.tentative + "]";
              if (ev.type === "success") return "[SUCCES §" + ev.num + "]";
              return "";
            }).filter(Boolean).join(" -> ");
            var tWrap = doc.splitTextToSize("Journal du parcours : " + trailSummary, W - 2 * M - 6);
            var th = tWrap.length * 3.4 + 3;
            y = checkY(y, th);
            doc.setFont("helvetica", "italic"); doc.setFontSize(6.5); doc.setTextColor(70, 70, 70);
            doc.text(tWrap, M + 2, y + 3);
            doc.setTextColor(20, 20, 20);
            y += th + 1;
          }
          if (ld.notesEleve) {
            var nWrap = doc.splitTextToSize("Synthese eleve : " + ld.notesEleve, W - 2 * M - 6);
            y = checkY(y, nWrap.length * 3.6 + 5);
            doc.setFillColor(248, 246, 242);
            doc.rect(M, y, W - 2 * M, nWrap.length * 3.6 + 4, "F");
            doc.setFont("helvetica", "italic"); doc.setFontSize(6.8);
            doc.text(nWrap, M + 3, y + 3.5);
            y += nWrap.length * 3.6 + 6;
          }
        }

        if (sh.productions && sh.productions.length > 0) {
          sh.productions.forEach(function (pr) {
            var excerpt = pr.contenu.length > 520 ? pr.contenu.slice(0, 520) + "..." : pr.contenu;
            var pWrap = doc.splitTextToSize(pr.titre + " : " + excerpt, W - 2 * M - 6);
            var ph = pWrap.length * 3.5 + 4;
            y = checkY(y, ph + 2);
            doc.setFillColor(245, 244, 240);
            doc.rect(M, y, W - 2 * M, ph, "F");
            doc.setFont("helvetica", "normal"); doc.setFontSize(6.7); doc.setTextColor(30, 30, 30);
            doc.text(pWrap, M + 3, y + 3.4);
            y += ph + 2;
          });
        }
        y += 4;
      });
    }

    var fname = "livret_bpms_" + ((d.eleve || "eleve").replace(/\s+/g, "_")) + ".pdf";
    doc.save(fname);
    window.Arago.Config.showToast("PDF du livret généré avec succès !");
  }
};
