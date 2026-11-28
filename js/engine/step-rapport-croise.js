window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepRapportCroise = {
  render: function (ctx) {
    var data = ctx.runner.guide.rapportCroise;
    var st = window.Arago.Store.load();
    var draft = ctx.runner.moduleState.brouillons.rapportCroise || {
      date: new Date().toISOString().slice(0, 10),
      heure: "02:30",
      lieu: "Façade principale (porte vitrée) & accès arrière de l'entreprise",
      agent: st.eleve.nom || "",
      temoinSynth: "",
      croisement: "",
      degatsEstim: "",
      actions: "",
      plainte: "",
      plainteJustif: "",
      validated: false
    };

    var pillsHtml = data.elementsCles.map(function (el, i) {
      return '<span class="ck-pill" id="rc_ck_' + i + '">' + el.label + '</span>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="law-card"><strong>' + data.temoignageTitre + '</strong><p style="margin-top:6px;line-height:1.65;">' + data.temoignageHtml + '</p></div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>Rapport d\'incident croisé — Vandalisme / Dégradation</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);">Les pastilles vérifient en direct le croisement des 3 sources (Constat photo + Vidéo arrière + Témoignage Serge) et les mentions du rapport :</p>' +
        '<div class="checklist-pills">' + pillsHtml + '</div>' +

        '<div class="form-grid">' +
          '<div class="field-group"><label>Date *</label><input type="date" id="rc_date" value="' + (draft.date || "") + '"></div>' +
          '<div class="field-group"><label>Heure présumée des faits *</label><input type="time" id="rc_heure" value="' + (draft.heure || "") + '"></div>' +
          '<div class="field-group"><label>Lieu précis *</label><input type="text" id="rc_lieu" value="' + (draft.lieu || "").replace(/"/g, "&quot;") + '"></div>' +
          '<div class="field-group"><label>Agent rédacteur *</label><input type="text" id="rc_agent" value="' + (draft.agent || "").replace(/"/g, "&quot;") + '"></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">1. Informations clés du témoignage (Serge)</div>' +
          '<div class="field-group"><label>Identité/fonction, heure, observation visuelle/sonore, direction de fuite *</label>' +
          '<textarea id="rc_tem" rows="2" placeholder="Serge (agent d\'entretien), vers 02h30 en sortant les poubelles par la porte du hall : silhouette à capuche sombre devant la porte vitrée principale, bruit de verre brisé, fuite rapide par la cour arrière...">' + (draft.temoinSynth || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">2. Croisement avec le constat photo &amp; la vidéoprotection</div>' +
          '<div class="field-group"><label>Mise en cohérence des 3 ressources (porte vitrée principale + tentative effraction arrière + témoignage 02h30) *</label>' +
          '<textarea id="rc_crois" rows="3" placeholder="La fuite par la cour arrière rapportée par Serge à 02h30 recoupe la tentative d\'effraction filmée à l\'arrière du site et le bris de la façade vitrée constaté à la ronde matinale...">' + (draft.croisement || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">3. Nature, étendue &amp; estimation des dommages</div>' +
          '<div class="field-group"><label>Dégâts constatés, estimation cohérente et impacts (sécurité, fermeture, coût vitrage) *</label>' +
          '<textarea id="rc_deg" rows="2" placeholder="Deux grands panneaux vitrés brisés avec ouverture complète, risque de coupure et défaut de clos/couvert nécessitant un remplacement urgent...">' + (draft.degatsEstim || "") + '</textarea></div>' +
        '</div>' +

        '<div class="je-block"><div class="je-block-head">4. Actions entreprises &amp; suites (Dépôt de plainte)</div>' +
          '<div class="field-group"><label>Actions réalisées (photos, balisage zone, alerte maintenance, extraction vidéo, recueil témoin) *</label>' +
          '<textarea id="rc_act" rows="3" placeholder="Sécurisation et balisage de la zone verre brisé, dossier photographique multi-angles, alerte maintenance pour mise en sécurité provisoire, isolation des enregistrements vidéo...">' + (draft.actions || "") + '</textarea></div>' +
          '<p style="font-size:13px;font-weight:600;margin:12px 0 6px;">Un dépôt de plainte est-il pertinent dans cette situation ?</p>' +
          '<div class="decision-pills">' +
            '<button type="button" class="decision-pill' + (draft.plainte === "oui" ? " active" : "") + '" data-rc-pl="oui">OUI — Plainte fortement recommandée (direction / représentant légal)</button>' +
            '<button type="button" class="decision-pill' + (draft.plainte === "non" ? " active" : "") + '" data-rc-pl="non">NON — Simple nettoyage sans suite judiciaire</button>' +
          '</div>' +
          '<div class="field-group"><label>Justifiez la pertinence de la plainte (infraction pénale, enquête police, assurance) *</label>' +
          '<input type="text" id="rc_pl_just" value="' + (draft.plainteJustif || "").replace(/"/g, "&quot;") + '" placeholder="Ex : Dégradation volontaire (art. 322-1 CP) + tentative d\'effraction, préjudice important, indispensable pour enquête OPJ et prise en charge assurance."></div>' +
        '</div>' +

        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">' +
          '<button type="button" class="btn btn-primary" id="btn-check-rc">Contrôler mon rapport &amp; comparer aux corrigés</button>' +
          '<button type="button" class="btn btn-secondary" onclick="window.print()">Imprimer mon rapport</button>' +
        '</div>' +
        '<div id="rc-fb" style="margin-top:12px;"></div>' +
        '<div id="rc-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="rc-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("rapportCroise", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-rc">← Étape précédente</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-rc" disabled>Débloquer l\'Évaluation finale →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-rc");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    function fullText() {
      return [draft.lieu, draft.heure, draft.temoinSynth, draft.croisement, draft.degatsEstim, draft.actions, draft.plainteJustif].join(" ").toLowerCase();
    }

    function evalPills(markMiss) {
      var txt = fullText();
      var count = 0, missing = [];
      data.elementsCles.forEach(function (el, i) {
        var ok = new RegExp(el.regex, "i").test(txt);
        var node = document.getElementById("rc_ck_" + i);
        if (ok) { count++; if (node) node.className = "ck-pill ok"; }
        else { missing.push(el.label); if (node) node.className = markMiss ? "ck-pill miss" : "ck-pill"; }
      });
      return { count: count, total: data.elementsCles.length, missing: missing };
    }

    [
      ["rc_date", "date"], ["rc_heure", "heure"], ["rc_lieu", "lieu"], ["rc_agent", "agent"],
      ["rc_tem", "temoinSynth"], ["rc_crois", "croisement"], ["rc_deg", "degatsEstim"],
      ["rc_act", "actions"], ["rc_pl_just", "plainteJustif"]
    ].forEach(function (p) {
      var el = document.getElementById(p[0]);
      el.addEventListener("input", function () {
        draft[p[1]] = el.value;
        ctx.runner.saveDraft("rapportCroise", draft);
        evalPills(false);
      });
    });

    document.querySelectorAll("[data-rc-pl]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.plainte = btn.getAttribute("data-rc-pl");
        document.querySelectorAll("[data-rc-pl]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("rapportCroise", draft);
      });
    });

    evalPills(false);

    var corrZone = document.getElementById("rc-compare-zone");
    var corrPanel = document.getElementById("rc-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-rc").addEventListener("click", function () {
      var res = evalPills(true);
      var errors = [];
      if (draft.plainte !== "oui") {
        errors.push("Un dépôt de plainte par la direction est indispensable (dégradation lourde + tentative d'effraction + exigence assurance/enquête).");
      }
      if ((draft.plainteJustif || "").trim().length < 20) {
        errors.push("Justifiez la pertinence du dépôt de plainte.");
      }
      if (res.count < 6) {
        errors.push("Éléments clés manquants dans le rapport croisé (" + res.count + "/" + res.total + ") : " + res.missing.join(", ") + ".");
      }

      var fb = document.getElementById("rc-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à compléter :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Rapport croisé validé (' + res.count + '/' + res.total + ' éléments vérifiés) !</strong> Comparez votre synthèse aux corrigés Maîtrise (+) et Expert (++) ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("rapportCroise", draft);
      corrZone.style.display = "block";
      renderTab("maitrise");
      updateNext();
    });

    corrZone.querySelectorAll(".filter-chip").forEach(function (tab) {
      tab.addEventListener("click", function () {
        corrZone.querySelectorAll(".filter-chip").forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        renderTab(tab.getAttribute("data-ctab"));
      });
    });

    ctx.runner.bindSelfEvalBox("rapportCroise", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-rc").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
