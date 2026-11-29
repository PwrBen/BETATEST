window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepMgmtFormationCrise = {
  render: function (ctx) {
    var data = ctx.runner.guide.mgmtFormationCrise;
    var draft = ctx.runner.moduleState.brouillons.mgmtFormationCrise || {
      ordrePedago: {},
      rolesCrise: {},
      qPositionChef: "",
      ordreRadioCrise: "",
      validated: false
    };

    var pedagoRows = data.etapesPedago.map(function (e, i) {
      var sv = draft.ordrePedago["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="mf_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + e.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + e.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    var dispatchHtml = data.agentsCrise.map(function (ag, i) {
      var cur = draft.rolesCrise["r" + i] || "";
      var opts = '<option value="">Attribuer une mission…</option>' + data.missionsOptions.map(function (m) {
        return '<option value="' + m.id + '"' + (cur === m.id ? ' selected' : '') + '>' + m.label + '</option>';
      }).join("");
      return (
        '<div class="fire-match-card">' +
          '<strong>' + ag.nom + '</strong> — <span style="font-size:13px;color:var(--text-muted);">' + ag.profil + '</span>' +
          '<div style="margin-top:6px;"><select class="fire-select" data-mf-r="' + i + '">' + opts + '</select></div>' +
          '<div id="mf_rfb_' + i + '" style="margin-top:6px;font-size:12.5px;"></div>' +
        '</div>'
      );
    }).join("");

    var chefOpts = data.qPositionChef.options.map(function (o, i) {
      var ck = draft.qPositionChef === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="mf_chef" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Transmettre les connaissances à son équipe — Méthode pédagogique en 4 temps (A4.1 C4)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Vous animez une séquence courte (15–20 min) sur la mise en œuvre du DAE et la procédure radio. Ordonnez les 4 temps de la méthode pédagogique (Manuel Incendie Chap. 12) :</p>' +
        pedagoRows +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Tableau de commandement en crise mixte (Incendie + Secours + Sûreté)</h3>' +
        '<div class="law-card" style="margin-bottom:12px;"><strong>Situation de crise simultanée (15h10 — ERP 1ère catégorie)</strong><p style="margin-top:4px;">' + data.situationCrise + '</p></div>' +
        '<p style="font-size:13px;font-weight:600;margin-bottom:8px;">Répartissez les missions entre vos 3 agents selon leurs compétences et leur position :</p>' +
        dispatchHtml +
        '<div class="case-card" style="margin-top:12px;">' +
          '<p style="font-weight:600;margin-bottom:6px;">' + data.qPositionChef.enonce + '</p>' +
          chefOpts +
          '<div id="fb_mf_chef" style="margin-top:8px;"></div>' +
        '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Donner un ordre radio clair de commandement (Mission · Lieu · Moyens · Compte rendu)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Rédigez l\'ordre radio que vous transmettez depuis le PCS à <strong>Alpha 1</strong> (levée de doute + attaque éventuelle début de feu Niveau 2 réserve) en appliquant les 3 règles d\'or radio (indicatifs uniquement, jamais de nom patronymique, terminé par un terme de procédure : « Parlez » ou « Terminé ») :</p>' +
        '<div class="field-group">' +
          '<label>Votre ordre radio de chef de poste à Alpha 1 *</label>' +
          '<textarea id="mf_radio" rows="3" placeholder="Rédigez votre ordre radio de commandement (indicatifs uniquement, mission précise, lieu, moyens/consignes de sécurité, demande de compte rendu et collationnement)...">' + (draft.ordreRadioCrise || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-mf" style="margin-top:12px;">Valider la pédagogie &amp; le commandement de crise</button>' +
        '<div id="mf-global-fb" style="margin-top:12px;"></div>' +
        '<div id="mf-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="mf-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("mgmtFormationCrise", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-mf">← Étape 1 : Prise de poste &amp; DESC</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-mf" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-mf");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    data.etapesPedago.forEach(function (_, i) {
      var sel = document.getElementById("mf_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordrePedago["o" + i] = sel.value;
        ctx.runner.saveDraft("mgmtFormationCrise", draft);
      });
    });

    document.querySelectorAll("[data-mf-r]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        draft.rolesCrise["r" + sel.getAttribute("data-mf-r")] = sel.value;
        ctx.runner.saveDraft("mgmtFormationCrise", draft);
      });
    });

    document.querySelectorAll('input[name="mf_chef"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.qPositionChef = r.value;
        ctx.runner.saveDraft("mgmtFormationCrise", draft);
      });
    });

    var radEl = document.getElementById("mf_radio");
    radEl.addEventListener("input", function () {
      draft.ordreRadioCrise = radEl.value;
      ctx.runner.saveDraft("mgmtFormationCrise", draft);
    });

    var corrZone = document.getElementById("mf-compare-zone");
    var corrPanel = document.getElementById("mf-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-mf").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var ordOk = true;
      data.etapesPedago.forEach(function (e, i) {
        if (Number(draft.ordrePedago["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez les 4 temps de la méthode pédagogique : 1) Expliquer l'objectif → 2) Démontrer → 3) Faire pratiquer → 4) Évaluer et corriger (RETEX).");
      }

      data.agentsCrise.forEach(function (ag, i) {
        var val = draft.rolesCrise["r" + i];
        var fbR = document.getElementById("mf_rfb_" + i);
        if (!val) {
          fbR.innerHTML = '<span style="color:var(--orange);">Mission non attribuée.</span>';
          errors.push("Attribuez une mission à " + ag.nom + ".");
        } else if (val === ag.attendu) {
          fbR.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Affectation optimale — ' + ag.explication + '</span>';
        } else {
          fbR.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ À ajuster — ' + ag.explication + '</span>';
          errors.push("Réaffectez " + ag.nom + " selon sa position et ses compétences.");
        }
      });

      var fbChef = document.getElementById("fb_mf_chef");
      if (draft.qPositionChef === "") {
        errors.push("Précisez votre positionnement personnel de chef de poste en crise.");
      } else {
        var o = data.qPositionChef.options[Number(draft.qPositionChef)];
        if (o.veto) {
          fbChef.innerHTML = '<div class="feedback-banner veto">⚠ VETO COMMANDEMENT : ' + o.feedback + '</div>';
          veto = o.feedback;
        } else if (o.correct) {
          fbChef.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + o.feedback + '</div>';
        } else {
          fbChef.innerHTML = '<div class="feedback-banner warn">✕ À revoir — ' + o.feedback + '</div>';
          errors.push(o.feedback);
        }
      }

      var radRaw = (draft.ordreRadioCrise || "").trim();
      var radNorm = radRaw;
      if (radNorm.normalize) {
        radNorm = radNorm.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      }
      radNorm = radNorm
        .toLowerCase()
        .replace(/[\s.!?;:,\-'"«»()\[\]]+$/g, "");
      var lastWordMatch = radNorm.match(/([a-z]+)$/);
      var lastWord = lastWordMatch ? lastWordMatch[1] : "";
      var endsWithRadioTerm = Boolean(
        lastWord &&
        (/^p+a+r+l+[a-z]{0,4}$/.test(lastWord) ||
         /^t+[ae]+r+m+[iy]*n*[a-z]{0,4}$/.test(lastWord) ||
         /^t+[ae]+m+[iy]+n+[a-z]{0,4}$/.test(lastWord))
      );
      if (!radNorm || !endsWithRadioTerm) {
        errors.push("Votre ordre radio doit se terminer par un terme de procédure radio (« Parlez » ou « Terminé »).");
      }

      var gfb = document.getElementById("mf-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE CRITIQUE DE COMMANDEMENT :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Méthode pédagogique en 4 temps et commandement tactique de crise validés !</strong> Lancez maintenant votre quart complet en Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("mgmtFormationCrise", draft);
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

    ctx.runner.bindSelfEvalBox("mgmtFormationCrise", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-mf").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
