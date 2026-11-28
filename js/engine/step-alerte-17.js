window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepAlerte17 = {
  render: function (ctx) {
    var data = ctx.runner.guide.alerte17;
    var st = window.Arago.Store.load();
    var draft = ctx.runner.moduleState.brouillons.alerte17 || {
      jeSuis: st.eleve.nom ? "Agent de sûreté stagiaire " + st.eleve.nom + ", au Lycée François Arago, 36 avenue de l'Europe, 94190 Villeneuve-Saint-Georges." : "",
      jeVois: "",
      jeFais: "",
      jeDemande: "",
      validated: false
    };

    var pillsHtml = data.checklist7.map(function (item, i) {
      return '<span class="ck-pill" id="ck7_' + i + '">' + (i + 1) + '. ' + item.label + '</span>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Check-list des 7 informations critiques à transmettre au 17</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);">Les pastilles passent au vert au fur et à mesure que votre message d\'appel couvre les 7 éléments attendus (seuil Maîtrise : 5–6/7 · Expert : 7/7).</p>' +
        '<div class="checklist-pills">' + pillsHtml + '</div>' +

        '<div class="je-block">' +
          '<div class="je-block-head">1. JE SUIS</div>' +
          '<div class="field-group"><label>Identité, fonction, établissement, adresse exacte et position sécurisée (120 m) *</label>' +
          '<textarea id="a17_suis" rows="2" placeholder="Bonjour, je suis [Nom], agent de sûreté au Lycée François Arago, 36 avenue de l\'Europe, 94190 Villeneuve-Saint-Georges, positionné en sécurité à 120 m dans la cour centrale...">' + (draft.jeSuis || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block">' +
          '<div class="je-block-head">2. JE VOIS</div>' +
          '<div class="field-group"><label>Nature (colis suspect), localisation précise (CDI salle 104 RDC), heure (10h17), description (40x30x30 marron), raisons de suspicion, absence d\'odeur/son *</label>' +
          '<textarea id="a17_vois" rows="4" placeholder="À 10h17, j\'ai découvert un colis suspect devant le CDI (salle 104, RDC) : carton marron 40x30x30 cm fermé par plusieurs couches de ruban adhésif...">' + (draft.jeVois || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block">' +
          '<div class="je-block-head">3. JE FAIS</div>' +
          '<div class="field-group"><label>Périmètre 100 m isolé, aucune manipulation, évacuation en cours (détail et nombre de personnes évacuées) *</label>' +
          '<textarea id="a17_fais" rows="3" placeholder="Personne n\'a touché le colis. Périmètre de sécurité de 100 m mis en place, évacuation en cours d\'environ 50 personnes (CDI, couloir, salle des professeurs)...">' + (draft.jeFais || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block">' +
          '<div class="je-block-head">4. JE DEMANDE</div>' +
          '<div class="field-group"><label>Demande d\'intervention police + démineurs, consignes périmètre (100–200 m), point d\'accueil au portail et numéro de rappel *</label>' +
          '<textarea id="a17_demande" rows="2" placeholder="Je demande l\'intervention urgente de la police et du service de déminage. Un agent vous accueille au portail principal...">' + (draft.jeDemande || "") + '</textarea></div>' +
        '</div>' +

        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="btn btn-primary" id="btn-check-a17">Contrôler mon appel 17 &amp; afficher le modèle complet</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">Imprimer mon script d\'appel</button>' +
        '</div>' +
        '<div id="a17-fb" style="margin-top:12px;"></div>' +
        '<div id="a17-model-zone" style="display:none;margin-top:16px;" class="compare-panel">' + data.modeleHtml + '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("alerte17", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-a17">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-a17" disabled>Débloquer l\'Évaluation finale →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-a17");

    function updateNext() {
      btnNext.disabled = !(draft.validated && selfEvalDone);
    }

    function evaluateChecklistLive(showMissingState) {
      var fullText = ((draft.jeSuis || "") + " " + (draft.jeVois || "") + " " + (draft.jeFais || "") + " " + (draft.jeDemande || "")).toLowerCase();
      var count = 0;
      var missingLabels = [];
      data.checklist7.forEach(function (item, i) {
        var matched = new RegExp(item.regex, "i").test(fullText);
        var el = document.getElementById("ck7_" + i);
        if (matched) {
          count++;
          if (el) el.className = "ck-pill ok";
        } else {
          missingLabels.push(item.label);
          if (el) el.className = showMissingState ? "ck-pill miss" : "ck-pill";
        }
      });
      return { count: count, missing: missingLabels };
    }

    [["a17_suis", "jeSuis"], ["a17_vois", "jeVois"], ["a17_fais", "jeFais"], ["a17_demande", "jeDemande"]].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () {
        draft[pair[1]] = el.value;
        ctx.runner.saveDraft("alerte17", draft);
        evaluateChecklistLive(false);
      });
    });

    evaluateChecklistLive(false);
    if (draft.validated) {
      document.getElementById("a17-model-zone").style.display = "block";
    }

    document.getElementById("btn-check-a17").addEventListener("click", function () {
      var res = evaluateChecklistLive(true);
      var fb = document.getElementById("a17-fb");
      var emptyBlocks = [];
      if ((draft.jeSuis || "").trim().length < 20) emptyBlocks.push("JE SUIS");
      if ((draft.jeVois || "").trim().length < 40) emptyBlocks.push("JE VOIS");
      if ((draft.jeFais || "").trim().length < 25) emptyBlocks.push("JE FAIS");
      if ((draft.jeDemande || "").trim().length < 20) emptyBlocks.push("JE DEMANDE");

      if (emptyBlocks.length > 0 || res.count < 5) {
        var msg = [];
        if (emptyBlocks.length > 0) msg.push("Blocs trop courts ou vides : " + emptyBlocks.join(", ") + ".");
        if (res.count < 5) msg.push("Seulement " + res.count + "/7 informations détectées (minimum 5/7 requis). Manquants : " + res.missing.join(", ") + ".");
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Message d\'alerte incomplet :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + msg.map(function (m) { return '<li>' + m + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      var lvl = res.count === 7 ? "Niveau Expert (7/7 informations présentes !)" : "Niveau Maîtrise (" + res.count + "/7 informations présentes — complétez si besoin : " + res.missing.join(", ") + ").";
      fb.innerHTML = '<div class="feedback-banner ok"><strong>Appel 17 validé — ' + lvl + '</strong> Comparez votre script au corrigé de référence ci-dessous.</div>';
      document.getElementById("a17-model-zone").style.display = "block";
      draft.validated = true;
      ctx.runner.saveDraft("alerte17", draft);
      updateNext();
    });

    ctx.runner.bindSelfEvalBox("alerte17", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-a17").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
