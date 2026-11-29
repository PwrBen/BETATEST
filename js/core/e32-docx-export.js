window.Arago = window.Arago || {};

window.Arago.E32DocxExport = {
  _escXml: function (str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  },

  _utf8Bytes: function (str) {
    if (window.TextEncoder) {
      return Array.from(new TextEncoder().encode(str));
    }
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0xd800 || c >= 0xe000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return bytes;
  },

  _crc32: function (bytes) {
    if (!this._crcTable) {
      var t = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) {
          c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        t[n] = c >>> 0;
      }
      this._crcTable = t;
    }
    var crc = 0xffffffff;
    var tbl = this._crcTable;
    for (var i = 0; i < bytes.length; i++) {
      crc = tbl[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  },

  _u16: function (n) { return [n & 0xff, (n >>> 8) & 0xff]; },
  _u32: function (n) { return [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff]; },

  /**
   * Construit une archive ZIP standard (STORE) en JS pur sans dépendance externe
   */
  _buildZipUint8Array: function (entries) {
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    for (var i = 0; i < entries.length; i++) {
      var nameBytes = this._utf8Bytes(entries[i].name);
      var dataBytes = this._utf8Bytes(entries[i].content);
      var crc = this._crc32(dataBytes);
      var size = dataBytes.length;

      var localHeader = []
        .concat([0x50, 0x4b, 0x03, 0x04]) // Local file header signature
        .concat(this._u16(20))            // Version needed (2.0)
        .concat(this._u16(0x0800))        // UTF-8 filename flag
        .concat(this._u16(0))             // Compression method: STORE
        .concat(this._u16(0), this._u16(0x5421)) // Time/Date
        .concat(this._u32(crc))
        .concat(this._u32(size))
        .concat(this._u32(size))
        .concat(this._u16(nameBytes.length))
        .concat(this._u16(0))             // Extra field len
        .concat(nameBytes)
        .concat(dataBytes);

      var centralHeader = []
        .concat([0x50, 0x4b, 0x01, 0x02]) // Central file header signature
        .concat(this._u16(20))            // Version made by
        .concat(this._u16(20))            // Version needed
        .concat(this._u16(0x0800))        // UTF-8 flag
        .concat(this._u16(0))             // STORE
        .concat(this._u16(0), this._u16(0x5421))
        .concat(this._u32(crc))
        .concat(this._u32(size))
        .concat(this._u32(size))
        .concat(this._u16(nameBytes.length))
        .concat(this._u16(0), this._u16(0), this._u16(0), this._u16(0))
        .concat(this._u32(0))             // External attrs
        .concat(this._u32(offset))        // Relative offset
        .concat(nameBytes);

      localParts.push(localHeader);
      centralParts.push(centralHeader);
      offset += localHeader.length;
    }

    var cdSize = 0;
    for (var j = 0; j < centralParts.length; j++) cdSize += centralParts[j].length;

    var eocd = []
      .concat([0x50, 0x4b, 0x05, 0x06])
      .concat(this._u16(0), this._u16(0))
      .concat(this._u16(entries.length), this._u16(entries.length))
      .concat(this._u32(cdSize))
      .concat(this._u32(offset))
      .concat(this._u16(0));

    var totalLen = offset + cdSize + eocd.length;
    var out = new Uint8Array(totalLen);
    var pos = 0;
    for (var p = 0; p < localParts.length; p++) {
      out.set(localParts[p], pos);
      pos += localParts[p].length;
    }
    for (var q = 0; q < centralParts.length; q++) {
      out.set(centralParts[q], pos);
      pos += centralParts[q].length;
    }
    out.set(eocd, pos);
    return out;
  },

  _makeRun: function (text, opts) {
    opts = opts || {};
    var rPr = '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>';
    if (opts.bold) rPr += '<w:b/>';
    if (opts.italic) rPr += '<w:i/>';
    if (opts.color) rPr += '<w:color w:val="' + opts.color + '"/>';
    rPr += '<w:sz w:val="' + (opts.sz || 20) + '"/><w:szCs w:val="' + (opts.sz || 20) + '"/>';
    rPr += '</w:rPr>';
    return '<w:r>' + rPr + '<w:t xml:space="preserve">' + this._escXml(text) + '</w:t></w:r>';
  },

  _makeParagraph: function (runsXml, spacingBefore, spacingAfter, align) {
    var pPr = '<w:pPr>';
    if (align) pPr += '<w:jc w:val="' + align + '"/>';
    pPr += '<w:spacing w:before="' + (spacingBefore || 0) + '" w:after="' + (spacingAfter !== undefined ? spacingAfter : 80) + '" w:line="264" w:lineRule="auto"/>';
    pPr += '</w:pPr>';
    return '<w:p>' + pPr + runsXml + '</w:p>';
  },

  _makeContentParagraphs: function (blocks) {
    var self = this;
    var html = "";
    blocks.forEach(function (blk, bi) {
      var txt = (blk.text || "").trim();
      var isLast = (bi === blocks.length - 1);
      var after = isLast ? 40 : 120;
      if (txt) {
        var lines = txt.split(/\r?\n/);
        lines.forEach(function (ln, li) {
          var t = ln.trim();
          if (!t) return;
          var spAfter = (li === lines.length - 1) ? after : 60;
          html += self._makeParagraph(self._makeRun(t, { color: "1A1A1A", sz: 20 }), 0, spAfter);
        });
      } else if (blk.hint) {
        html += self._makeParagraph(self._makeRun(blk.hint, { italic: true, color: "595959", sz: 19 }), 0, after);
      }
    });
    return html || this._makeParagraph(this._makeRun(" ", { sz: 20 }), 0, 40);
  },

  _makeTableRow: function (innerParagraphsXml, fillHex, padTop, padBottom, isHeader) {
    var shd = fillHex ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fillHex + '"/>' : '';
    var mar = '<w:tcMar><w:top w:w="' + (padTop || 100) + '" w:type="dxa"/><w:bottom w:w="' + (padBottom || 100) + '" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar>';
    var trPr = '<w:trPr><w:cantSplit/>' + (isHeader ? '<w:tblHeader/>' : '') + '</w:trPr>';
    return '<w:tr>' + trPr + '<w:tc><w:tcPr><w:tcW w:w="10206" w:type="dxa"/>' + shd + mar + '</w:tcPr>' + innerParagraphsXml + '</w:tc></w:tr>';
  },

  buildDocxXmlBundle: function (sheet, moduleMeta) {
    var e = sheet.ficheE32 || {};
    var titre = e.titreActivite || sheet.titre || "Titre de l'activité";
    var fonc = e.fonctionLabel || sheet.fonctionLabel || "[Recopier exactement la Fonction du tableau officiel]";
    var act = e.activiteLabel || "[Recopier exactement le code et l'intitulé de l'Activité]";
    var comp = e.competenceLabel || "[Recopier exactement le code et l'intitulé de la Compétence]";

    var topInfo = this._makeParagraph(
      this._makeRun(
        "Candidat : " + (sheet.eleve.nom || "Non renseigné") +
        (sheet.eleve.classe ? " (" + sheet.eleve.classe + ")" : "") +
        "  |  Session " + (e.session || "2027") +
        "  |  " + (e.etablissement || "Lycée François Arago — Bac Pro Métiers de la Sécurité"),
        { color: "475569", sz: 17 }
      ),
      0, 120, "right"
    );

    var rows = "";
    // Ligne 1 : Bandeau bleu marine foncé #1B365D
    rows += this._makeTableRow(
      this._makeParagraph(this._makeRun("FICHE « " + titre + " »", { bold: true, color: "FFFFFF", sz: 22 }), 20, 20),
      "1B365D", 110, 110, true
    );

    // Ligne 2 : Bloc métadonnées bleu très pâle #EDF2F8
    var metaXml =
      this._makeParagraph(this._makeRun("Fonction : ", { bold: true, color: "1A1A1A", sz: 20 }) + this._makeRun(fonc, { bold: true, color: "1A1A1A", sz: 20 }), 0, 50) +
      this._makeParagraph(this._makeRun("Activité : ", { bold: true, color: "1A1A1A", sz: 20 }) + this._makeRun(act, { bold: true, color: "1A1A1A", sz: 20 }), 0, 50) +
      this._makeParagraph(this._makeRun("Compétence : ", { bold: true, color: "1A1A1A", sz: 20 }) + this._makeRun(comp, { bold: true, color: "1A1A1A", sz: 20 }), 0, 20);
    rows += this._makeTableRow(metaXml, "EDF2F8", 100, 100);

    // 6 sections fidèles au modèle joint (#2B547E + zone blanche)
    var sections = [
      {
        titre: "Présentation de la structure (Méthode I.M.M. — 8 à 12 lignes)",
        blocks: [
          {
            text: e.structureIMM,
            hint: "[Identité & statut : nom, ville, sécurité publique ou privée, cadre légal/tutelle. — Missions principales : 3 à 4 missions clés. — Moyens humains + moyens matériels et techniques.]"
          }
        ]
      },
      {
        titre: "Description du contexte (Méthode Q.Q.O.Q.C. — 5 à 8 lignes)",
        blocks: [
          {
            text: e.contexteQQOQC,
            hint: "[Quand ? Date et horaires — Où ? Lieu précis — Quoi ? Événement ou situation — Qui ? Dispositif présent, public estimé, partenaires — Conditions particulières et risques identifiés.]"
          }
        ]
      },
      {
        titre: "Ma place et mon rôle (Méthode S.P.R. — 6 à 10 lignes)",
        blocks: [
          {
            text: e.placeRoleSPR,
            hint: "[Statut : élève / stagiaire BPMS sous la responsabilité de mon tuteur, rappel de mes limites légales. — Positionnement exact dans l'équipe et sur le terrain. — Rôle concret : exécuté, assisté, observé.]"
          }
        ]
      },
      {
        titre: "Déroulement de l'activité. (4 paragraphes chronologiques)",
        blocks: [
          { text: e.deroulAvant, hint: "[Paragraphe 1 — AVANT : prise de poste, briefing, consignes reçues, vérification/préparation du matériel.]" },
          { text: e.deroulPendantGestes, hint: "[Paragraphe 2 — PENDANT (Action technique) : déclenchement de l'activité, mise en œuvre étape par étape des gestes professionnels, procédures et règles de sécurité.]" },
          { text: e.deroulPendantComAlea, hint: "[Paragraphe 3 — PENDANT (Communication & Gestion) : relation au public/victime/usagers, échanges radio/binôme, gestion d'un moment clé ou d'un aléa.]" },
          { text: e.deroulApres, hint: "[Paragraphe 4 — APRÈS : clôture ou levée du dispositif, rangement, traçabilité écrite (main courante/rapport) et débriefing avec le tuteur.]" }
        ]
      },
      {
        titre: "Les résultats liés à l'activité et l'analyse des incidents engendrés (6 à 10 lignes)",
        blocks: [
          { text: e.resultats, hint: "[Paragraphe 1 — Résultats : objectif atteint ? Indicateurs concrets (flux, sécurité assurée, délai, absence d'incident majeur).]" },
          { text: e.analyseIncidents, hint: "[Paragraphe 2 — Analyse des incidents/aléas : quel aléa, refus, ralentissement ou risque a été rencontré ? Quelle cause ? Comment a-t-il été résolu ?]" }
        ]
      },
      {
        titre: "Difficultés rencontrées et compétence acquise (6 à 10 lignes)",
        blocks: [
          { text: e.difficultes, hint: "[Paragraphe 1 — Difficulté rencontrée : quelle difficulté professionnelle réelle ai-je rencontrée et comment l'ai-je surmontée ?]" },
          { text: e.competenceAcquise, hint: "[Paragraphe 2 — Compétence acquise : « Cette activité m'a permis de développer/consolider la compétence [Code + intitulé] car j'ai appris à… »]" }
        ]
      }
    ];

    var self = this;
    sections.forEach(function (sec) {
      rows += self._makeTableRow(
        self._makeParagraph(self._makeRun(sec.titre, { bold: true, color: "FFFFFF", sz: 20 }), 10, 10),
        "2B547E", 85, 85
      );
      rows += self._makeTableRow(self._makeContentParagraphs(sec.blocks), "FFFFFF", 110, 110);
    });

    var tblXml =
      '<w:tbl>' +
        '<w:tblPr>' +
          '<w:tblW w:w="10206" w:type="dxa"/>' +
          '<w:jc w:val="center"/>' +
          '<w:tblBorders>' +
            '<w:top w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
            '<w:left w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
            '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
            '<w:right w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
            '<w:insideH w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
            '<w:insideV w:val="single" w:sz="6" w:space="0" w:color="B4C6E7"/>' +
          '</w:tblBorders>' +
        '</w:tblPr>' +
        '<w:tblGrid><w:gridCol w:w="10206"/></w:tblGrid>' +
        rows +
      '</w:tbl>';

    var documentXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        '<w:body>' +
          topInfo +
          tblXml +
          '<w:p><w:pPr><w:spacing w:before="60" w:after="0"/></w:pPr></w:p>' +
          '<w:sectPr>' +
            '<w:pgSz w:w="11906" w:h="16838"/>' +
            '<w:pgMar w:top="720" w:right="850" w:bottom="720" w:left="850" w:header="400" w:footer="400" w:gutter="0"/>' +
          '</w:sectPr>' +
        '</w:body>' +
      '</w:document>';

    var contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '</Types>';

    var relsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '</Relationships>';

    var docRelsXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    var stylesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        '<w:docDefaults>' +
          '<w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:rPrDefault>' +
        '</w:docDefaults>' +
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '</w:styles>';

    return [
      { name: "[Content_Types].xml", content: contentTypesXml },
      { name: "_rels/.rels", content: relsXml },
      { name: "word/_rels/document.xml.rels", content: docRelsXml },
      { name: "word/styles.xml", content: stylesXml },
      { name: "word/document.xml", content: documentXml }
    ];
  },

  downloadDocx: function (moduleId, moduleMeta) {
    var sheet = window.Arago.ProcedureSheet.buildSheetData(moduleId, moduleMeta);
    if (!sheet) {
      // Construire une fiche vierge pré-remplie avec l'identité et le module même si rien n'est encore saisi
      var st = window.Arago.Store.load();
      sheet = {
        moduleId: moduleId,
        titre: (moduleMeta && moduleMeta.titre) || moduleId,
        fonctionLabel: (moduleMeta && moduleMeta.fonctionLabel) || "",
        eleve: st.eleve || {},
        ficheE32: (st.modules[moduleId] && st.modules[moduleId].brouillons && st.modules[moduleId].brouillons.ficheE32) || {}
      };
    }

    var entries = this.buildDocxXmlBundle(sheet, moduleMeta);
    var zipBytes = this._buildZipUint8Array(entries);
    var blob = new Blob([zipBytes], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });

    var safeNom = ((sheet.eleve && sheet.eleve.nom) || "Eleve").trim().replace(/[^a-zA-Z0-9_-]+/g, "_");
    var safeMod = (moduleId || "module").replace(/[^a-zA-Z0-9_-]+/g, "_");
    var fileName = "Fiche_Activite_E32_" + safeMod + "_" + safeNom + ".docx";

    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);

    window.Arago.Config.showToast("Fichier Word (.docx) téléchargé : " + fileName);
    return fileName;
  }
};
