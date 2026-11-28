window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepSecoursSurveillance = {
  render: function (ctx) {
    var data = ctx.runner.guide.secoursSurveillance;
    var draft = ctx.runner.moduleState.brouillons.secoursSurveillance || {
      ordrePeas: {},
      qCouverture: "",
      qAggravation: "",
      triTrousse: {},
      hygieneChecks: {},
      crSecours: "",
      validated: false
    };

    var orderRows = data.etapesExamen.map(function (e, i) {
      var sv = draft.ordrePeas["o" + i] || "";
      return (
        '<div class="order-row">' +
          '<select class="order-select" id="ss_ord_' + i + '">' +
            '<option value="">Rang…</option>' +
            '<option value="1"' + (sv === "1" ? " selected" : "") + '>1er</option>' +
            '<option value="2"' + (sv === "2" ? " selected" : "") + '>2e</option>' +
            '<option value="3"' + (sv === "3" ? " selected" : "") + '>3e</option>' +
            '<option value="4"' + (sv === "4" ? " selected" : "") + '>4e</option>' +
            '<option value="5"' + (sv === "5" ? " selected" : "") + '>5e</option>' +
          '</select>' +
          '<div style="flex:1;"><strong>' + e.label + '</strong><div style="font-size:12px;color:var(--text-muted);">' + e.detail + '</div></div>' +
        '</div>'
      );
    }).join("");

    function renderRadioQ(name, qObj, currentVal) {
      return (
        '<div class="case-card">' +
          '<p style="font-weight:600;margin-bottom:6px;">' + qObj.enonce + '</p>' +
          qObj.options.map(function (o, i) {
            var ck = currentVal === String(i) ? "checked" : "";
            return '<label class="eval-option"><input type="radio" name="' + name + '" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
          }).join("") +
          '<div id="fb_' + name + '" style="margin-top:8px;"></div>' +
        '</div>'
      );
    }

    var triHtml = data.trousseItems.map(function (it, i) {
      var cur = draft.triTrousse["t" + i] || "";
      return (
        '<div class="tri-row" data-ss-t="' + i + '">' +
          '<div class="tri-quote"><strong>' + it.nom + '</strong> — <span style="color:var(--text-muted);font-size:13px;">' + it.detail + '</span></div>' +
          '<div class="tri-btns">' +
            '<button type="button" class="tri-btn' + (cur === "autorise" ? " selected" : "") + '" data-v="autorise">Réglementaire</button>' +
            '<button type="button" class="tri-btn' + (cur === "interdit" ? " selected" : "") + '" data-v="interdit">Strictement interdit</button>' +
          '</div>' +
          '<div class="tri-feedback" id="sst_fb_' + i + '"></div>' +
        '</div>'
      );
    }).join("");

    var hygHtml = data.hygieneRecond.map(function (h, i) {
      var ck = draft.hygieneChecks["h" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-ss-h="h' + i + '" ' + ck + '><span>' + h.label + '</span></label>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Chronologie de l\'examen vital &amp; de la surveillance (P-E-A-S — Chap. 05)</h3>' +
        orderRows +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Surveillance continue en attendant les secours (Couverture de survie &amp; Aggravation)</h3>' +
        renderRadioQ("ss_couv", data.qCouverture, draft.qCouverture) +
        renderRadioQ("ss_aggr", data.qAggravation, draft.qAggravation) +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Trousse de secours, Hygiène &amp; Remise en conformité du matériel (A3.2 C1 &amp; C2 — Fiche 12)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Classez chaque élément selon la Fiche 12 du manuel (Réglementaire vs Strictement interdit) :</p>' +
        triHtml +
        '<p style="font-size:13px;font-weight:600;margin:14px 0 8px;">Cochez toutes les règles d\'hygiène, d\'asepsie et de réapprovisionnement obligatoires après l\'intervention :</p>' +
        '<div class="check-grid">' + hygHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>4. Compte rendu secours QQOQCP &amp; Transmission aux secours organisés (Fiche 13 — A3.1 C5)</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">Vous venez de dégager en urgence un technicien (M. Martin, 42 ans) d\'un atelier enfumé à 10h12 (traction par les poignets), de vérifier qu\'il était inconscient mais respirait normalement après LVA, de le couvrir (face dorée dehors), d\'alerter le 15 à 10h14 et d\'envoyer un collègue accueillir les pompiers au portail Nord. Rédigez votre compte rendu factuel (Fiche 13 — <strong>jamais de diagnostic médical</strong>) :</p>' +
        '<div class="field-group">' +
          '<label>Votre Compte Rendu Secours QQOQCP (factuel, horodaté, sans diagnostic médical) *</label>' +
          '<textarea id="ss_cr" rows="4" placeholder="Ex : Le [Date] à 10h12, dans l\'atelier technique, découverte de M. Martin (42 ans) inconscient face à un départ de feu non contrôlable...">' + (draft.crSecours || "") + '</textarea>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-ss" style="margin-top:12px;">Valider la surveillance, l\'hygiène &amp; le compte rendu</button>' +
        '<div id="ss-global-fb" style="margin-top:12px;"></div>' +
        '<div id="ss-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="ss-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("secoursSurveillance", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-ss">← Étape 1 : Protection &amp; Dégagement</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-ss" disabled>Lancer le Livre dont vous êtes le Héros →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-ss");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    data.etapesExamen.forEach(function (_, i) {
      var sel = document.getElementById("ss_ord_" + i);
      sel.addEventListener("change", function () {
        draft.ordrePeas["o" + i] = sel.value;
        ctx.runner.saveDraft("secoursSurveillance", draft);
      });
    });

    [["ss_couv", "qCouverture"], ["ss_aggr", "qAggravation"]].forEach(function (p) {
      document.querySelectorAll('input[name="' + p[0] + '"]').forEach(function (r) {
        r.addEventListener("change", function () {
          draft[p[1]] = r.value;
          ctx.runner.saveDraft("secoursSurveillance", draft);
        });
      });
    });

    document.querySelectorAll("[data-ss-t]").forEach(function (row) {
      var idx = row.getAttribute("data-ss-t");
      row.querySelectorAll(".tri-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          row.querySelectorAll(".tri-btn").forEach(function (b) { b.classList.remove("selected"); });
          btn.classList.add("selected");
          draft.triTrousse["t" + idx] = btn.getAttribute("data-v");
          ctx.runner.saveDraft("secoursSurveillance", draft);
        });
      });
    });

    document.querySelectorAll("[data-ss-h]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.hygieneChecks[cb.getAttribute("data-ss-h")] = cb.checked;
        ctx.runner.saveDraft("secoursSurveillance", draft);
      });
    });

    var crEl = document.getElementById("ss_cr");
    crEl.addEventListener("input", function () {
      draft.crSecours = crEl.value;
      ctx.runner.saveDraft("secoursSurveillance", draft);
    });

    var corrZone = document.getElementById("ss-compare-zone");
    var corrPanel = document.getElementById("ss-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-ss").addEventListener("click", function () {
      var errors = [];
      var veto = null;

      var ordOk = true;
      data.etapesExamen.forEach(function (e, i) {
        if (Number(draft.ordrePeas["o" + i] || 0) !== e.rangAttendu) ordOk = false;
      });
      if (!ordOk) {
        errors.push("Vérifiez la chronologie P-E-A-S : 1) Protéger (360°) → 2) Saignement/étouffement + Conscience → 3) LVA + Respiration (10 s max) → 4) Alerter 15/112 + Geste adapté → 5) Couvrir, rassurer & surveiller en continu.");
      }

      [["ss_couv", data.qCouverture, draft.qCouverture], ["ss_aggr", data.qAggravation, draft.qAggravation]].forEach(function (t) {
        var name = t[0], qObj = t[1], val = t[2];
        var fbQ = document.getElementById("fb_" + name);
        if (val === "") { errors.push("Répondez aux questions Couverture de survie & Aggravation."); return; }
        var o = qObj.options[Number(val)];
        if (o.veto) {
          fbQ.innerHTML = '<div class="feedback-banner veto">⚠ VETO : ' + o.feedback + '</div>';
          veto = o.feedback;
        } else if (o.correct) {
          fbQ.innerHTML = '<div class="feedback-banner ok">✓ Exact — ' + o.feedback + '</div>';
        } else {
          fbQ.innerHTML = '<div class="feedback-banner warn">✕ À revoir — ' + o.feedback + '</div>';
          errors.push(o.feedback);
        }
      });

      data.trousseItems.forEach(function (it, i) {
        var val = draft.triTrousse["t" + i];
        var fbT = document.getElementById("sst_fb_" + i);
        if (!val) {
          fbT.innerHTML = '<span style="color:var(--orange);">Non classé.</span>';
          errors.push("Classez : " + it.nom);
        } else if (val === it.attendu) {
          fbT.innerHTML = '<span style="color:var(--green);font-weight:600;">✓ Exact — ' + it.explication + '</span>';
        } else {
          fbT.innerHTML = '<span style="color:var(--red);font-weight:600;">✕ Attention — ' + it.explication + '</span>';
          errors.push("Erreur trousse sur : " + it.nom);
        }
      });

      var goodH = 0, expH = 0;
      data.hygieneRecond.forEach(function (h, i) {
        var ck = Boolean(draft.hygieneChecks["h" + i]);
        if (h.exact) { expH++; if (ck) goodH++; }
        else if (ck) errors.push("Pratique non hygiénique cochée : " + h.label);
      });
      if (goodH < expH) errors.push("Cochez toutes les règles d'hygiène et de remise en conformité (" + goodH + "/" + expH + ").");

      var cr = (draft.crSecours || "").toLowerCase();
      if (cr.length < 55 || !/(10\s*h\s*12|10:12|martin|atelier)/.test(cr) || !/(d[eé]gagement|poignets|lva|respir)/.test(cr) || !/(15|samu|112|pompier|portail)/.test(cr)) {
        errors.push("Complétez votre compte rendu secours QQOQCP (10h12, atelier, M. Martin, dégagement par les poignets, inconscient qui respire après LVA, couverture, appel 15 à 10h14, accueil portail Nord).");
      }
      if (/\b(infarctus|avc|intoxication au monoxyde diagnostiqu|diagnostic)\b/.test(cr)) {
        errors.push("Fiche 13 : un secouriste ne pose jamais de diagnostic médical dans un compte rendu — restez strictement factuel.");
      }

      var gfb = document.getElementById("ss-global-fb");
      if (veto) {
        gfb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ FAUTE CRITIQUE DE SECOURISME :</strong> ' + veto + '</div>';
        return;
      }
      if (errors.length > 0) {
        gfb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      gfb.innerHTML = '<div class="feedback-banner ok"><strong>Surveillance continue, hygiène/asepsie et compte rendu QQOQCP validés !</strong> Lancez maintenant l\'aventure Livre dont vous êtes le Héros.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("secoursSurveillance", draft);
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

    ctx.runner.bindSelfEvalBox("secoursSurveillance", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-ss").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
