window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepFicheActiviteE32 = {
  render: function (ctx) {
    var cfg = ctx.runner.config;
    var ref = ctx.runner.referentiel;
    var st = window.Arago.Store.load();

    // Index activités et compétences depuis referentiel.json (toutes fonctions F1 à F4)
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

    // Compétence par défaut = 1ère compétence cible du module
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

    // Rappel des traces du module (LDVELH + contexte) pour aider l'élève à rédiger sans copier-coller générique
    var ld = ctx.runner.moduleState.brouillons.ldvelh;
    var ldSummaryHtml = (ld && ld.validatedPath && ld.validatedPath.length > 0)
      ? '<ol style="padding-left:18px;margin-top:6px;">' + ld.validatedPath.map(function (s) {
          return '<li><strong>[' + s.phase + ']</strong> ' + s.etapeProcedure + (s.referenceLegale ? ' <em>(' + s.referenceLegale + ')</em>' : '') + '</li>';
        }).join("") + '</ol>'
      : '<p style="margin-top:4px;color:var(--text-muted);">Complétez ou consultez les étapes précédentes du module pour retrouver le détail de vos actions.</p>';

    var pills = [
      "1. Structure (I.M.M.)",
      "2. Contexte (Q.Q.O.Q.C.)",
      "3. Place & Rôle (S.P.R.)",
      "4. Déroulement (4 temps)",
      "5. Résultats & Incidents",
      "6. Difficulté & Compétence"
    ];

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">📑 Fiche d\'Activité Professionnelle — Format Épreuve E32 (Bac Pro Métiers de la Sécurité)</div>' +
        '<p>Pour clôturer ce module, rédigez votre <strong>Fiche d\'Activité E32</strong> structurée selon les 6 rubriques officielles du référentiel d\'examen (adaptable à l\'ensemble des 4 Fonctions : F1, F2, F3 et F4). Une fois validée, elle est imprimable au format A4 officiel et consultable par votre enseignant dans votre livret.</p>' +
        '<details style="background:var(--surface2);padding:10px 14px;border:0.5px solid var(--border-med);margin-top:12px;">' +
          '<summary style="cursor:pointer;font-family:var(--font-cond);font-weight:700;letter-spacing:1px;text-transform:uppercase;">💡 Rappel de mon parcours réalisé dans ce module (aide à la rédaction)</summary>' +
          '<div style="margin-top:8px;font-size:13px;line-height:1.55;">' +
            '<strong>Contexte du module :</strong> ' + ((ctx.runner.guide.briefing && ctx.runner.guide.briefing.contexte) || "") +
            '<div style="margin-top:8px;"><strong>Étapes de procédure validées dans mon LDVELH :</strong></div>' +
            ldSummaryHtml +
          '</div>' +
        '</details>' +
      '</div>' +

      '<div class="e32-header-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div style="font-family:var(--font-title);font-size:21px;letter-spacing:2px;">EN-TÊTE OFFICIEL DE LA FICHE D\'ACTIVITÉ</div>' +
          '<span class="badge badge-fn" id="e32-word-count">0 mot rédigé</span>' +
        '</div>' +
        '<div class="checklist-pills" id="e32-pills">' +
          pills.map(function (p, i) { return '<span class="ck-pill" id="e32_pill_' + i + '">' + p + '</span>'; }).join("") +
        '</div>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Candidat (depuis votre profil)</label><input type="text" id="e32_candidat" value="' + (st.eleve.nom || "").replace(/"/g, "&quot;") + '" placeholder="NOM Prénom"></div>' +
          '<div class="field-group"><label>Session d\'examen</label><input type="text" id="e32_session" value="' + (draft.session || "2027").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>Établissement</label><input type="text" id="e32_etab" value="' + (draft.etablissement || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Fonction du référentiel (F1 à F4) *</label><select id="e32_fonc" class="fire-select">' + foncOptions + '</select></div>' +
          '<div class="field-group"><label>Activité officielle *</label><select id="e32_act" class="fire-select"></select></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>Compétence professionnelle visée *</label><select id="e32_comp" class="fire-select"></select></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label>Titre court de l\'activité vécue / simulée *</label><input type="text" id="e32_titre" value="' + (draft.titreActivite || "").replace(/"/g, "&quot;") + '" placeholder="Ex : Gestion d\'une alarme incendie sur DM et remise en sécurité SSI"></div>' +
        '</div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>1. Présentation de la structure</h3>' +
        '<div class="e32-method-tip"><strong>Méthode I.M.M. :</strong> 1) <strong>Identité &amp; statut</strong> (nom, ville, secteur public ou privé, type d\'ERP / site industriel / service). 2) <strong>Missions principales</strong> (3 à 4 missions clés). 3) <strong>Moyens</strong> : moyens HUMAINS (effectifs, qualifications CNAPS / SSIAP / SST / APJA) + moyens MATÉRIELS et TECHNIQUES (PCS, SSI, radios, DAE, véhicules, équipements).</div>' +
        '<div class="field-group"><textarea id="e32_s1" rows="4" placeholder="Présentez la structure (Identité, Missions, Moyens humains et matériels)...">' + (draft.structureIMM || "") + '</textarea></div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>2. Description du contexte</h3>' +
        '<div class="e32-method-tip"><strong>Méthode Q.Q.O.Q.C. :</strong> <strong>Quand</strong> (date et horaires) ? <strong>Où</strong> (lieu exact) ? <strong>Quoi</strong> (événement ou situation déclenchante) ? <strong>Qui</strong> (dispositif présent, public/victime/usagers, partenaires) ? <strong>Conditions particulières</strong> et risques identifiés (affluence, météo, nuit, Vigipirate, risques techniques…).</div>' +
        '<div class="field-group"><textarea id="e32_s2" rows="4" placeholder="Situez précisément le contexte selon Q.Q.O.Q.C. et les risques présents...">' + (draft.contexteQQOQC || "") + '</textarea></div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>3. Ma place et mon rôle</h3>' +
        '<div class="e32-method-tip"><strong>Méthode S.P.R. :</strong> 1) <strong>Statut</strong> (élève / stagiaire Bac Pro Métiers de la Sécurité, cadre réglementaire et limites d\'action). 2) <strong>Positionnement</strong> exact dans l\'équipe et sur le terrain (poste fixe, PCS, ronde, binôme). 3) <strong>Rôle concret</strong> : ce que vous avez exécuté, assisté et observé.</div>' +
        '<div class="field-group"><textarea id="e32_s3" rows="4" placeholder="Précisez votre statut, votre positionnement et votre rôle concret...">' + (draft.placeRoleSPR || "") + '</textarea></div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>4. Déroulement de l\'activité (Chronologie en 4 temps)</h3>' +
        '<div class="e32-method-tip">Utilisez des connecteurs chronologiques et des verbes d\'action précis à la 1ère personne (<em>« J\'ai vérifié… », « J\'ai balisé… », « J\'ai transmis… »</em>).</div>' +
        '<div class="e32-sub-grid">' +
          '<div class="field-group"><label>Paragraphe 1 — AVANT (Préparation &amp; Prise de poste : briefing, consignes, matériel/EPI) *</label><textarea id="e32_s4a" rows="3" placeholder="Heure de prise de service, briefing reçu, vérification du matériel/EPI...">' + (draft.deroulAvant || "") + '</textarea></div>' +
          '<div class="field-group"><label>Paragraphe 2 — PENDANT (Déclenchement &amp; Gestes techniques étape par étape) *</label><textarea id="e32_s4b" rows="3" placeholder="Déclenchement de la situation, procédures et gestes professionnels appliqués...">' + (draft.deroulPendantGestes || "") + '</textarea></div>' +
          '<div class="field-group"><label>Paragraphe 3 — PENDANT (Communication, Coordination &amp; Gestion d\'un aléa) *</label><textarea id="e32_s4c" rows="3" placeholder="Communication avec le public/la victime/l\'équipe, échanges radio, gestion d\'un imprévu...">' + (draft.deroulPendantComAlea || "") + '</textarea></div>' +
          '<div class="field-group"><label>Paragraphe 4 — APRÈS (Clôture, Matériel, Traçabilité &amp; RETEX) *</label><textarea id="e32_s4d" rows="3" placeholder="Fin de mission, remise en conformité du matériel, main courante / compte rendu, débriefing...">' + (draft.deroulApres || "") + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>5. Les résultats liés à l\'activité et l\'analyse des incidents engendrés</h3>' +
        '<div class="e32-method-tip">Appuyez-vous sur des <strong>indicateurs concrets ou chiffrés</strong> (délais, effectifs évacués/contrôlés, 0 incident majeur, prise en charge secours…) puis analysez au moins un <strong>aléa / incident</strong> (fait, cause, solution apportée).</div>' +
        '<div class="e32-sub-grid">' +
          '<div class="field-group"><label>Paragraphe 1 — Résultats obtenus (indicateurs concrets / atteinte de l\'objectif) *</label><textarea id="e32_s5a" rows="3" placeholder="L\'objectif a été atteint : délais, effectifs, sécurité préservée, dossier transmis...">' + (draft.resultats || "") + '</textarea></div>' +
          '<div class="field-group"><label>Paragraphe 2 — Analyse des incidents ou aléas maîtrisés (fait, cause, résolution) *</label><textarea id="e32_s5b" rows="3" placeholder="Aléa survenu (refus, tension, défaut matériel, aggravation...), cause identifiée et résolution...">' + (draft.analyseIncidents || "") + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="e32-section-card">' +
        '<h3>6. Difficultés rencontrées et compétence acquise</h3>' +
        '<div class="e32-method-tip">Montrez votre recul réflexif (qualité très valorisée à l\'oral E32) : identifiez une <strong>vraie difficulté professionnelle</strong> vécue et expliquez comment vous l\'avez surmontée, puis reliez explicitement à la compétence travaillée.</div>' +
        '<div class="e32-sub-grid">' +
          '<div class="field-group"><label>Paragraphe 1 — Difficulté rencontrée &amp; façon de la surmonter *</label><textarea id="e32_s6a" rows="3" placeholder="Ex : Gestion du stress face à la montée de tension / complexité de la chronologie, surmontée grâce à...">' + (draft.difficultes || "") + '</textarea></div>' +
          '<div class="field-group"><label>Paragraphe 2 — Compétence acquise / consolidée *</label><textarea id="e32_s6b" rows="3" placeholder="Cette activité m\'a permis de développer et consolider la compétence..., notamment en apprenant à...">' + (draft.competenceAcquise || "") + '</textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">📤 Validation &amp; Transmission officielle à l\'enseignant (PDF + Mail)</div>' +
        '<p style="font-size:13.5px;margin-bottom:12px;">Générez votre <strong>Dossier PDF complet du module</strong> (évaluation de compétences + preuves du travail guidé + Fiche d\'Activité E32 + cadre de validation professeur) puis envoyez-le par mail à votre enseignant pour validation officielle.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">' +
          '<button type="button" class="btn btn-primary" id="btn-validate-e32">✓ 1. Valider &amp; Enregistrer ma Fiche E32</button>' +
          '<button type="button" class="btn btn-success" id="btn-pdf-module-full">📥 2. Télécharger le PDF complet (Évaluation + Fiche E32)</button>' +
          '<button type="button" class="btn btn-secondary" id="btn-print-e32">🖨 Aperçu Fiche E32 seule</button>' +
        '</div>' +
        '<div class="form-grid" style="align-items:end;background:var(--surface2);padding:12px 14px;border:0.5px solid var(--border-med);">' +
          '<div class="field-group" style="margin-bottom:0;"><label>Adresse e-mail de votre enseignant (mémorisée) *</label>' +
            '<input type="email" id="e32_mail_prof" value="' + (st.eleve.emailEnseignant || "").replace(/"/g, "&quot;") + '" placeholder="Ex : prenom.nom@ac-creteil.fr"></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary" id="btn-mail-prof">✉ 3. Envoyer par mail à mon enseignant</button>' +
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

    // Peupler dynamiquement Activité & Compétence selon la Fonction sélectionnée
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

    // Candidat sync
    document.getElementById("e32_candidat").addEventListener("input", function (e) {
      window.Arago.Store.updateEleve({ nom: e.target.value });
    });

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
      if (wcEl) wcEl.textContent = words + " mot(s) rédigé(s) · " + doneCount + "/6 rubriques complètes";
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
      document.getElementById("e32-fb").innerHTML = '<div class="feedback-banner ok"><strong>✓ Fiche d\'Activité E32 validée le ' + (draft.dateValidation || "") + ' !</strong> Vous pouvez l\'imprimer en A4 officiel ou la retrouver dans votre Livret.</div>';
    }

    document.getElementById("btn-validate-e32").addEventListener("click", function () {
      saveMetaLabels();
      var res = checkPillsLive(true);
      var errors = [];
      if (!(draft.titreActivite || "").trim()) errors.push("Renseignez un titre court de l'activité dans l'en-tête.");
      if (/\[[^\]]{3,}\]/.test(res.allText)) errors.push("Des textes d'exemple entre [crochets] subsistent : remplacez-les par votre propre rédaction.");
      var labels = [
        "1. Présentation de la structure (I.M.M. — min. 50 caractères)",
        "2. Description du contexte (Q.Q.O.Q.C. — min. 50 caractères)",
        "3. Ma place et mon rôle (S.P.R. — min. 45 caractères)",
        "4. Déroulement de l'activité (les 4 paragraphes AVANT / PENDANT / APRÈS)",
        "5. Résultats & Analyse des incidents (les 2 paragraphes)",
        "6. Difficulté rencontrée & Compétence acquise (les 2 paragraphes)"
      ];
      res.checks.forEach(function (ok, i) {
        if (!ok) errors.push("Rubrique incomplète ou trop succincte : " + labels[i]);
      });

      var fb = document.getElementById("e32-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Complétez votre Fiche d\'Activité E32 avant validation :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      draft.validated = true;
      draft.dateValidation = new Date().toLocaleDateString("fr-FR");
      ctx.runner.saveDraft("ficheE32", draft);
      ctx.runner.completeStep(ctx.stepIdx, false);
      fb.innerHTML = '<div class="feedback-banner ok"><strong>✓ Fiche d\'Activité E32 enregistrée (' + res.words + ' mots) !</strong> Elle est désormais accessible à l\'impression officielle A4 ci-dessus et consultable par votre enseignant dans <strong>Livret d\'évaluation</strong>.</div>';
      window.Arago.Config.showToast("Fiche d'Activité E32 validée et enregistrée !");
    });

    var mailInput = document.getElementById("e32_mail_prof");
    if (mailInput) {
      mailInput.addEventListener("input", function () {
        window.Arago.Store.updateEleve({ emailEnseignant: mailInput.value.trim() });
      });
    }

    document.getElementById("btn-pdf-module-full").addEventListener("click", function () {
      saveMetaLabels();
      if (window.Arago.ModulePdfExport) {
        window.Arago.ModulePdfExport.generateModulePdf(ctx.runner.moduleId, ctx.runner.config, ctx.runner.referentiel);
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
