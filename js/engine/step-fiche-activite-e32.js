window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFicheActiviteE32 = {
  render: function (ctx) {
    var cfg = ctx.runner.config;
    var ref = ctx.runner.referentiel;
    var st = window.Arago.Store.load();

    var fonctions = ref.fonctions || [];
    var allActivites = [];
    var allComps = [];
    fonctions.forEach(function (f) {
      f.activites.forEach(function (a) {
        allActivites.push({ fonctionId: f.id, fonctionLabel: f.label, code: a.code, label: a.label, criteres: a.criteres });
        a.criteres.forEach(function (c) {
          allComps.push({ fonctionId: f.id, actCode: a.code, name: c.name, code: c.code, tache: c.tache });
        });
      });
    });

    var defaultCompName = (cfg.competencesCibles && cfg.competencesCibles[0]) || (allComps[0] && allComps[0].name) || "";
    var defaultCompObj = allComps.filter(function (c) { return c.name === defaultCompName; })[0] || allComps[0];

    var draft = ctx.runner.moduleState.brouillons.ficheE32 || {
      session: "2027",
      etablissement: "Lycée François ARAGO — 36 avenue de l'Europe, 94190 Villeneuve-Saint-Georges",
      fonctionId: (defaultCompObj && defaultCompObj.fonctionId) || cfg.fonction || "f1",
      activiteCode: (defaultCompObj && defaultCompObj.actCode) || "",
      competenceName: defaultCompName,
      titreActivite: cfg.titre,
      structureIMM: "",
      contexteQQOQC: "",
      placeRoleSPR: "",
      deroulAvant: "",
      deroulPendantGestes: "",
      deroulPendantComAlea: "",
      deroulApres: "",
      resultats: "",
      analyseIncidents: "",
      difficultes: "",
      competenceAcquise: "",
      validated: false,
      dateValidation: null
    };

    var foncOptions = fonctions.map(function (f) {
      return '<option value="' + f.id + '"' + (draft.fonctionId === f.id ? ' selected' : '') + '>' + f.label + '</option>';
    }).join("");

    var ld = ctx.runner.moduleState.brouillons.ldvelh;
    var ldSummaryHtml = (ld && ld.validatedPath && ld.validatedPath.length > 0)
      ? '<ol style="padding-left:18px;margin-top:6px;">' + ld.validatedPath.map(function (s) {
          return '<li><strong>[' + s.phase + ']</strong> ' + s.etapeProcedure + (s.referenceLegale ? ' <em>(' + s.referenceLegale + ')</em>' : '') + '</li>';
        }).join("") + '</ol>'
      : '<p style="margin-top:4px;color:var(--text-muted);">Complétez les étapes précédentes pour retrouver ici la synthèse de vos actions.</p>';

    var pills = [
      "1. Structure (I.M.M.)",
      "2. Contexte (Q.Q.O.Q.C.)",
      "3. Place & Rôle (S.P.R.)",
      "4. Déroulement (4 §)",
      "5. Résultats & Incidents",
      "6. Difficultés & Compétence"
    ];

    ctx.stage.innerHTML =
      '<div class="card card-accent" style="margin-bottom:16px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
          '<div class="section-title" style="margin:0;">📑 Rédaction de la Fiche d\'Activité (Modèle officiel E32)</div>' +
          '<span class="badge badge-fn" id="e32-word-count">0 mot rédigé</span>' +
        '</div>' +
        '<p style="font-size:13.5px;margin-bottom:10px;">Complétez directement les rubriques ci-dessous selon la mise en page officielle. Vous pourrez ensuite la télécharger au <strong>format Word (.docx)</strong> pour la retravailler ultérieurement, et en <strong>PDF</strong> pour l\'envoyer par mail à votre enseignant.</p>' +
        '<div class="checklist-pills" id="e32-pills" style="margin-bottom:10px;">' +
          pills.map(function (p, i) { return '<span class="ck-pill" id="e32_pill_' + i + '">' + p + '</span>'; }).join("") +
        '</div>' +
        '<details style="background:var(--surface2);padding:9px 12px;border:0.5px solid var(--border-med);">' +
          '<summary style="cursor:pointer;font-family:var(--font-cond);font-weight:700;letter-spacing:1px;text-transform:uppercase;">💡 Aide — Rappel de mon parcours réalisé dans ce module</summary>' +
          '<div style="margin-top:8px;font-size:13px;line-height:1.55;">' +
            '<strong>Contexte du module :</strong> ' + ((ctx.runner.guide.briefing && ctx.runner.guide.briefing.contexte) || "") +
            '<div style="margin-top:8px;"><strong>Étapes validées dans mon LDVELH :</strong></div>' +
            ldSummaryHtml +
          '</div>' +
        '</details>' +
      '</div>' +

      '<!-- ══ TABLEAU MODÈLE EXACT DE LA FICHE D\'ACTIVITÉ ══ -->' +
      '<div class="e32-sheet-box">' +
        '<div class="e32-band-title">' +
          '<span class="e32-fiche-prefix">FICHE «</span>' +
          '<input type="text" id="e32_titre" class="e32-title-input" value="' + (draft.titreActivite || "").replace(/"/g, "&quot;") + '" placeholder="Titre de l\'activité">' +
          '<span class="e32-fiche-prefix">»</span>' +
        '</div>' +

        '<div class="e32-meta-band">' +
          '<div class="e32-meta-row">' +
            '<label for="e32_fonc">Fonction :</label>' +
            '<select id="e32_fonc">' + foncOptions + '</select>' +
          '</div>' +
          '<div class="e32-meta-row">' +
            '<label for="e32_act">Activité :</label>' +
            '<select id="e32_act"></select>' +
          '</div>' +
          '<div class="e32-meta-row">' +
            '<label for="e32_comp">Compétence :</label>' +
            '<select id="e32_comp"></select>' +
          '</div>' +
          '<div class="e32-meta-row" style="margin-top:4px;padding-top:8px;border-top:0.5px solid #b4c6e7;">' +
            '<label for="e32_session" style="font-weight:600;font-size:12px;">Session / Candidat :</label>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input type="text" id="e32_candidat" class="readonly-input" readonly style="flex:2;min-width:160px;font-weight:500;font-size:12.5px;" value="' + (st.eleve.nom || "").replace(/"/g, "&quot;") + (st.eleve.classe ? " (" + st.eleve.classe + ")" : "") + '">' +
              '<input type="text" id="e32_session" style="width:95px;font-weight:500;font-size:12.5px;" value="' + (draft.session || "2027").replace(/"/g, "&quot;") + '" title="Session d\'examen">' +
              '<input type="text" id="e32_etab" style="flex:3;min-width:220px;font-weight:500;font-size:12.5px;" value="' + (draft.etablissement || "").replace(/"/g, "&quot;") + '" title="Établissement">' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="e32-band-sec">Présentation de la structure (Méthode I.M.M. — 8 à 12 lignes)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-inline-hint">Identité &amp; statut (nom, ville, sécurité publique ou privée, cadre légal/tutelle) · Missions principales (3 à 4 missions clés) · Moyens humains (effectifs, qualifications) et moyens matériels/techniques (véhicules, radio, PCS/SSI, équipements).</div>' +
          '<textarea id="e32_s1" rows="4" placeholder="Rédigez la présentation de la structure (Identité, Missions, Moyens)...">' + (draft.structureIMM || "") + '</textarea>' +
        '</div>' +

        '<div class="e32-band-sec">Description du contexte (Méthode Q.Q.O.Q.C. — 5 à 8 lignes)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-inline-hint">Quand ? (date et horaires) — Où ? (lieu précis) — Quoi ? (événement ou situation) — Qui ? (dispositif présent, public estimé, partenaires) — Conditions particulières et risques identifiés.</div>' +
          '<textarea id="e32_s2" rows="4" placeholder="Rédigez le contexte de l\'activité selon la méthode Q.Q.O.Q.C. ...">' + (draft.contexteQQOQC || "") + '</textarea>' +
        '</div>' +

        '<div class="e32-band-sec">Ma place et mon rôle (Méthode S.P.R. — 6 à 10 lignes)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-inline-hint">Statut (élève / stagiaire BPMS sous responsabilité du tuteur, rappel des limites légales) · Positionnement exact dans l\'équipe et sur le terrain · Rôle concret (ce que j\'ai exécuté sous contrôle, assisté et observé).</div>' +
          '<textarea id="e32_s3" rows="4" placeholder="Précisez votre statut, votre positionnement et votre rôle concret...">' + (draft.placeRoleSPR || "") + '</textarea>' +
        '</div>' +

        '<div class="e32-band-sec">Déroulement de l\'activité. (4 paragraphes chronologiques)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s4a">Paragraphe 1 — AVANT : prise de poste, briefing, consignes reçues, vérification/préparation du matériel.</label>' +
            '<textarea id="e32_s4a" rows="3" placeholder="Rédigez le paragraphe 1 (AVANT)...">' + (draft.deroulAvant || "") + '</textarea>' +
          '</div>' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s4b">Paragraphe 2 — PENDANT (Action technique) : déclenchement de l\'activité, mise en œuvre étape par étape des gestes professionnels, procédures et règles de sécurité.</label>' +
            '<textarea id="e32_s4b" rows="3" placeholder="Rédigez le paragraphe 2 (PENDANT — Action technique)...">' + (draft.deroulPendantGestes || "") + '</textarea>' +
          '</div>' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s4c">Paragraphe 3 — PENDANT (Communication &amp; Gestion) : relation au public/victime/usagers, échanges radio/binôme, gestion d\'un moment clé ou d\'un aléa.</label>' +
            '<textarea id="e32_s4c" rows="3" placeholder="Rédigez le paragraphe 3 (PENDANT — Communication &amp; Gestion)...">' + (draft.deroulPendantComAlea || "") + '</textarea>' +
          '</div>' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s4d">Paragraphe 4 — APRÈS : clôture ou levée du dispositif, rangement, traçabilité écrite (main courante/rapport) et débriefing avec le tuteur.</label>' +
            '<textarea id="e32_s4d" rows="3" placeholder="Rédigez le paragraphe 4 (APRÈS)...">' + (draft.deroulApres || "") + '</textarea>' +
          '</div>' +
        '</div>' +

        '<div class="e32-band-sec">Les résultats liés à l\'activité et l\'analyse des incidents engendrés (6 à 10 lignes)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s5a">Paragraphe 1 — Résultats : objectif atteint ? Indicateurs concrets (flux, sécurité assurée, délai, absence d\'incident majeur).</label>' +
            '<textarea id="e32_s5a" rows="3" placeholder="Rédigez les résultats obtenus avec des indicateurs concrets...">' + (draft.resultats || "") + '</textarea>' +
          '</div>' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s5b">Paragraphe 2 — Analyse des incidents/aléas : quel aléa, refus, ralentissement ou risque a été rencontré ? Quelle cause ? Comment a-t-il été résolu ?</label>' +
            '<textarea id="e32_s5b" rows="3" placeholder="Analysez un aléa/incident rencontré (fait, cause, résolution)...">' + (draft.analyseIncidents || "") + '</textarea>' +
          '</div>' +
        '</div>' +

        '<div class="e32-band-sec">Difficultés rencontrées et compétence acquise (6 à 10 lignes)</div>' +
        '<div class="e32-band-body">' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s6a">Paragraphe 1 — Difficulté rencontrée : quelle difficulté professionnelle réelle ai-je rencontrée et comment l\'ai-je surmontée ?</label>' +
            '<textarea id="e32_s6a" rows="3" placeholder="Décrivez une vraie difficulté professionnelle vécue et la manière dont vous l\'avez surmontée...">' + (draft.difficultes || "") + '</textarea>' +
          '</div>' +
          '<div class="e32-para-block">' +
            '<label class="e32-para-label" for="e32_s6b">Paragraphe 2 — Compétence acquise : « Cette activité m\'a permis de développer/consolider la compétence [Code + intitulé] car j\'ai appris à… »</label>' +
            '<textarea id="e32_s6b" rows="3" placeholder="Formulez la compétence développée ou consolidée grâce à cette activité...">' + (draft.competenceAcquise || "") + '</textarea>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<!-- ══ BLOC VALIDATION, EXPORTS WORD (.docx) & PDF, ENVOI MAIL ENSEIGNANT ══ -->' +
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">📤 Exports Word (.docx) &amp; PDF · Transmission officielle à l\'enseignant</div>' +
        '<p style="font-size:13.5px;margin-bottom:12px;">• Téléchargez votre fiche au <strong>format Word (.docx)</strong> pour la retravailler ultérieurement dans Microsoft Word / LibreOffice.<br>• Téléchargez le <strong>PDF complet du module</strong> (Évaluation de compétences + Preuves du travail guidé + Fiche d\'activité au modèle officiel) pour l\'envoyer par mail à votre enseignant.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">' +
          '<button type="button" class="btn btn-primary" id="btn-validate-e32">✓ 1. Valider &amp; Enregistrer</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-docx-e32">📝 Télécharger en Word (.docx)</button>' +
          '<button type="button" class="btn btn-success" id="btn-pdf-module-full">📥 PDF Complet Enseignant (Livret filtré + Fiche)</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-pdf-comp-only" title="Fiche de compétences seule au format Livret pour report Pronote">📊 PDF Compétences (Pronote)</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-pdf-e32-only">📄 PDF Fiche seule</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-print-e32">🖨 Aperçu impression</button>' +
        '</div>' +
        '<div class="form-grid" style="align-items:end;background:var(--surface2);padding:12px 14px;border:0.5px solid var(--border-med);">' +
          '<div class="field-group" style="margin-bottom:0;"><label>Adresse e-mail de votre enseignant (mémorisée) *</label>' +
            '<input type="email" id="e32_mail_prof" value="' + (st.eleve.emailEnseignant || "").replace(/"/g, "&quot;") + '" placeholder="Ex : prenom.nom@ac-creteil.fr"></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary" id="btn-mail-prof">✉ Envoyer le PDF par mail à mon enseignant</button>' +
          '</div>' +
        '</div>' +
        '<div id="e32-fb" style="margin-top:12px;"></div>' +
      '</div>' +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-e32">← Retour à l\'Évaluation finale</button>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<a class="btn btn-secondary" href="index.html">Tableau de bord</a>' +
          '<a class="btn btn-primary" href="livret.html">Consulter mon Livret complet →</a>' +
        '</div>' +
      '</div>';

    var selFonc = document.getElementById("e32_fonc");
    var selAct = document.getElementById("e32_act");
    var selComp = document.getElementById("e32_comp");

    function populateActAndComp() {
      var fid = selFonc.value;
      var acts = allActivites.filter(function (a) { return a.fonctionId === fid; });
      selAct.innerHTML = acts.map(function (a) {
        return '<option value="' + a.code + '"' + (draft.activiteCode === a.code ? ' selected' : '') + '>' + a.label + '</option>';
      }).join("");
      if (!acts.some(function (a) { return a.code === draft.activiteCode; }) && acts[0]) {
        draft.activiteCode = acts[0].code;
        selAct.value = draft.activiteCode;
      }
      populateComps();
    }

    function populateComps() {
      var actObj = allActivites.filter(function (a) { return a.code === selAct.value; })[0];
      var crits = actObj ? actObj.criteres : [];
      selComp.innerHTML = crits.map(function (c) {
        return '<option value="' + c.name + '"' + (draft.competenceName === c.name ? ' selected' : '') + '>' + c.tache + '</option>';
      }).join("");
      if (!crits.some(function (c) { return c.name === draft.competenceName; }) && crits[0]) {
        draft.competenceName = crits[0].name;
        selComp.value = draft.competenceName;
      }
      saveMetaLabels();
    }

    function saveMetaLabels() {
      var fObj = fonctions.filter(function (f) { return f.id === selFonc.value; })[0];
      var aObj = allActivites.filter(function (a) { return a.code === selAct.value; })[0];
      var cObj = allComps.filter(function (c) { return c.name === selComp.value; })[0];
      draft.fonctionId = selFonc.value;
      draft.fonctionLabel = fObj ? fObj.label : "";
      draft.activiteCode = selAct.value;
      draft.activiteLabel = aObj ? aObj.label : "";
      draft.competenceName = selComp.value;
      draft.competenceLabel = cObj ? cObj.tache : "";
      ctx.runner.saveDraft("ficheE32", draft);
    }

    populateActAndComp();
    selFonc.addEventListener("change", function () { draft.fonctionId = selFonc.value; populateActAndComp(); });
    selAct.addEventListener("change", function () { draft.activiteCode = selAct.value; populateComps(); });
    selComp.addEventListener("change", function () { draft.competenceName = selComp.value; saveMetaLabels(); });

    var textMap = [
      ["e32_session", "session"], ["e32_etab", "etablissement"], ["e32_titre", "titreActivite"],
      ["e32_s1", "structureIMM"], ["e32_s2", "contexteQQOQC"], ["e32_s3", "placeRoleSPR"],
      ["e32_s4a", "deroulAvant"], ["e32_s4b", "deroulPendantGestes"],
      ["e32_s4c", "deroulPendantComAlea"], ["e32_s4d", "deroulApres"],
      ["e32_s5a", "resultats"], ["e32_s5b", "analyseIncidents"],
      ["e32_s6a", "difficultes"], ["e32_s6b", "competenceAcquise"]
    ];

    function checkPillsLive(markMiss) {
      var checks = [
        (draft.structureIMM || "").trim().length >= 50,
        (draft.contexteQQOQC || "").trim().length >= 50,
        (draft.placeRoleSPR || "").trim().length >= 45,
        (draft.deroulAvant || "").trim().length >= 25 &&
        (draft.deroulPendantGestes || "").trim().length >= 30 &&
        (draft.deroulPendantComAlea || "").trim().length >= 25 &&
        (draft.deroulApres || "").trim().length >= 25,
        (draft.resultats || "").trim().length >= 25 &&
        (draft.analyseIncidents || "").trim().length >= 25,
        (draft.difficultes || "").trim().length >= 25 &&
        (draft.competenceAcquise || "").trim().length >= 25
      ];
      var doneCount = 0;
      checks.forEach(function (ok, i) {
        if (ok) doneCount++;
        var p = document.getElementById("e32_pill_" + i);
        if (p) p.className = "ck-pill" + (ok ? " ok" : (markMiss ? " miss" : ""));
      });

      var allText = [
        draft.structureIMM, draft.contexteQQOQC, draft.placeRoleSPR,
        draft.deroulAvant, draft.deroulPendantGestes, draft.deroulPendantComAlea, draft.deroulApres,
        draft.resultats, draft.analyseIncidents, draft.difficultes, draft.competenceAcquise
      ].join(" ").trim();
      var words = allText ? allText.split(/\s+/).length : 0;
      var wcEl = document.getElementById("e32-word-count");
      if (wcEl) wcEl.textContent = words + " mot(s) · " + doneCount + "/6 rubriques";
      return { checks: checks, doneCount: doneCount, words: words, allText: allText };
    }

    textMap.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("ficheE32", draft);
        checkPillsLive(false);
      });
    });

    checkPillsLive(false);

    if (draft.validated) {
      document.getElementById("e32-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Fiche d\'Activité E32 validée le ' + (draft.dateValidation || "") + ' !</strong> Vous pouvez la télécharger en Word (.docx) ou générer le PDF complet pour votre enseignant.</div>';
    }

    document.getElementById("btn-validate-e32").addEventListener("click", function () {
      saveMetaLabels();
      var res = checkPillsLive(true);
      var errors = [];
      if (!(draft.titreActivite || "").trim()) errors.push("Renseignez le titre de l'activité dans le bandeau bleu marine.");
      if (/\[[^\]]{3,}\]/.test(res.allText)) errors.push("Des textes entre [crochets] subsistent : remplacez-les par votre propre rédaction.");
      var labels = [
        "1. Présentation de la structure (I.M.M. — min. 50 caractères)",
        "2. Description du contexte (Q.Q.O.Q.C. — min. 50 caractères)",
        "3. Ma place et mon rôle (S.P.R. — min. 45 caractères)",
        "4. Déroulement de l'activité (les 4 paragraphes chronologiques)",
        "5. Résultats & Analyse des incidents (les 2 paragraphes)",
        "6. Difficultés rencontrées & Compétence acquise (les 2 paragraphes)"
      ];
      res.checks.forEach(function (ok, i) {
        if (!ok) errors.push("Rubrique incomplète ou trop succincte : " + labels[i]);
      });

      var fb = document.getElementById("e32-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Complétez votre Fiche d\'Activité avant validation :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      draft.validated = true;
      draft.dateValidation = new Date().toLocaleDateString("fr-FR");
      ctx.runner.saveDraft("ficheE32", draft);
      ctx.runner.completeStep(ctx.stepIdx, false);
      fb.innerHTML = '<div class="feedback-banner ok"><strong>✓ Fiche d\'Activité enregistrée (' + res.words + ' mots) !</strong> Téléchargez-la en <strong>Word (.docx)</strong> pour vos modifications futures ou en <strong>PDF</strong> pour l\'envoyer à votre enseignant.</div>';
      window.Arago.Config.showToast("Fiche d'Activité E32 validée et enregistrée !");
    });

    var mailInput = document.getElementById("e32_mail_prof");
    if (mailInput) {
      mailInput.addEventListener("input", function () {
        window.Arago.Store.updateEleve({ emailEnseignant: mailInput.value.trim() });
      });
    }

    document.getElementById("btn-docx-e32").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.E32DocxExport) {
        window.Arago.E32DocxExport.downloadDocx(ctx.runner.moduleId, ctx.runner.config);
      }
    });

    document.getElementById("btn-pdf-module-full").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.ModulePdfExport) {
        window.Arago.ModulePdfExport.generateModulePdf(ctx.runner.moduleId, ctx.runner.config, ctx.runner.referentiel);
      }
    });

    document.getElementById("btn-pdf-comp-only").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.ModulePdfExport && window.Arago.ModulePdfExport.generateCompetenciesOnlyPdf) {
        window.Arago.ModulePdfExport.generateCompetenciesOnlyPdf(ctx.runner.moduleId, ctx.runner.config, ctx.runner.referentiel);
      }
    });

    document.getElementById("btn-pdf-e32-only").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.ModulePdfExport && window.Arago.ModulePdfExport.generateE32OnlyPdf) {
        window.Arago.ModulePdfExport.generateE32OnlyPdf(ctx.runner.moduleId, ctx.runner.config);
      }
    });

    document.getElementById("btn-mail-prof").addEventListener("click", function () {
      saveMetaLabels();
      var dest = mailInput ? mailInput.value.trim() : "";
      if (!dest) {
        window.Arago.Config.showToast("Saisissez d'abord l'adresse e-mail de votre enseignant.");
        if (mailInput) mailInput.focus();
        return;
      }
      window.Arago.Store.updateEleve({ emailEnseignant: dest });
      if (window.Arago.ModulePdfExport) {
        window.Arago.ModulePdfExport.openTeacherMail(ctx.runner.moduleId, ctx.runner.config, ctx.runner.referentiel, dest);
      }
    });

    document.getElementById("btn-print-e32").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.ProcedureSheet && window.Arago.ProcedureSheet.openPrintableE32Sheet) {
        window.Arago.ProcedureSheet.openPrintableE32Sheet(ctx.runner.moduleId, ctx.runner.config);
      }
    });

    document.getElementById("btn-prev-e32").addEventListener("click", function () {
      ctx.runner.goToStep(ctx.stepIdx - 1);
    });
  }
};
