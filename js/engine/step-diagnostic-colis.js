window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepDiagnosticColis = {
  render: function (ctx) {
    var data = ctx.runner.guide.diagnosticColis;
    var draft = ctx.runner.moduleState.brouillons.diagnosticColis || {
      criteres: {},
      qualification: "",
      reflexe: "",
      notes: {},
      validated: false
    };

    var critHtml = data.listeCriteres.map(function (c, i) {
      var ck = draft.criteres["k" + i] ? "checked" : "";
      return '<label class="check-item"><input type="checkbox" data-dc-crit="k' + i + '" ' + ck + '><span>' + c.label + '</span></label>';
    }).join("");

    var reflexeOpts = data.questionReflexe.options.map(function (o, i) {
      var ck = draft.reflexe === String(i) ? "checked" : "";
      return '<label class="eval-option"><input type="radio" name="dc_reflexe" value="' + i + '" ' + ck + '><span>' + o.texte + '</span></label>';
    }).join("");

    var notesHtml = data.champsNotes.map(function (f) {
      var val = (draft.notes[f.id] || "").replace(/</g, "&lt;");
      if (f.type === "textarea") {
        return '<div class="field-group" style="grid-column:1/-1;"><label>' + f.label + '</label><textarea id="dc_note_' + f.id + '" rows="2" placeholder="' + f.placeholder + '">' + val + '</textarea></div>';
      }
      return '<div class="field-group"><label>' + f.label + '</label><input type="text" id="dc_note_' + f.id + '" value="' + val.replace(/"/g, "&quot;") + '" placeholder="' + f.placeholder + '"></div>';
    }).join("");

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<div class="law-card" style="margin-bottom:12px;"><strong>Scène observée (' + data.heure + ' — ' + data.lieu + ')</strong><p>' + data.situation + '</p></div>' +
        '<p>' + data.consigne + '</p>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Identification des critères de suspicion présents</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);margin-bottom:10px;">Cochez uniquement les critères réellement constatés sur le colis devant le CDI (attention aux distracteurs absents de la scène).</p>' +
        '<div class="check-grid">' + critHtml + '</div>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>2. Qualification du colis &amp; réflexe immédiat</h3>' +
        '<p style="font-size:13px;font-weight:600;margin-bottom:6px;">Décision de qualification :</p>' +
        '<div class="decision-pills">' +
          '<button type="button" class="decision-pill' + (draft.qualification === "suspect" ? " active" : "") + '" data-qual="suspect">⚠ Colis SUSPECT — Déclencher la procédure</button>' +
          '<button type="button" class="decision-pill' + (draft.qualification === "non_suspect" ? " active" : "") + '" data-qual="non_suspect">Colis banal — Déposer aux objets trouvés</button>' +
        '</div>' +
        '<p style="font-size:13px;font-weight:600;margin:14px 0 4px;">' + data.questionReflexe.enonce + '</p>' +
        reflexeOpts +
      '</div>' +

      '<div class="form-block">' +
        '<h3>3. Relevé d\'observations précis (à distance)</h3>' +
        '<div class="form-grid">' + notesHtml + '</div>' +
        '<button type="button" class="btn btn-primary" id="btn-check-dc">Vérifier mon évaluation &amp; comparer aux corrigés</button>' +
        '<div id="dc-fb" style="margin-top:12px;"></div>' +
        '<div id="dc-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="dc-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("diagnosticColis", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-dc">← Prise de poste</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-dc" disabled>Valider l\'étape 1 et continuer →</button>' +
      '</div>';

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-dc");

    function updateNext() {
      btnNext.disabled = !(draft.validated && selfEvalDone);
    }

    document.querySelectorAll("[data-dc-crit]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        draft.criteres[cb.getAttribute("data-dc-crit")] = cb.checked;
        ctx.runner.saveDraft("diagnosticColis", draft);
      });
    });

    document.querySelectorAll("[data-qual]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.qualification = btn.getAttribute("data-qual");
        document.querySelectorAll("[data-qual]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        ctx.runner.saveDraft("diagnosticColis", draft);
      });
    });

    document.querySelectorAll('input[name="dc_reflexe"]').forEach(function (r) {
      r.addEventListener("change", function () {
        draft.reflexe = r.value;
        ctx.runner.saveDraft("diagnosticColis", draft);
      });
    });

    data.champsNotes.forEach(function (f) {
      var el = document.getElementById("dc_note_" + f.id);
      el.addEventListener("input", function () {
        draft.notes[f.id] = el.value;
        ctx.runner.saveDraft("diagnosticColis", draft);
      });
    });

    var corrZone = document.getElementById("dc-compare-zone");
    var corrPanel = document.getElementById("dc-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) {
      corrZone.style.display = "block";
      renderTab("maitrise");
    }

    document.getElementById("btn-check-dc").addEventListener("click", function () {
      var fb = document.getElementById("dc-fb");
      var warnings = [];
      var vetoMsg = null;

      var goodChecked = 0;
      var totalExpected = 0;
      var falsePositives = [];

      data.listeCriteres.forEach(function (c, i) {
        var checked = Boolean(draft.criteres["k" + i]);
        if (c.present) {
          totalExpected++;
          if (checked) goodChecked++;
        } else if (checked) {
          falsePositives.push(c.label);
        }
      });

      if (draft.qualification !== "suspect") {
        warnings.push("Vous devez qualifier ce colis comme SUSPECT au vu des multiples critères convergents.");
      }

      if (draft.reflexe === "") {
        warnings.push("Répondez à la question sur le réflexe immédiat de sécurité.");
      } else {
        var opt = data.questionReflexe.options[Number(draft.reflexe)];
        if (opt.veto) {
          vetoMsg = opt.feedback;
        } else if (!opt.correct) {
          warnings.push(opt.feedback);
        }
      }

      if (goodChecked < 3) {
        warnings.push("Critères insuffisants : vous avez repéré " + goodChecked + " / " + totalExpected + " critères réellement présents (minimum 3 attendus pour valider).");
      }
      if (falsePositives.length > 0) {
        warnings.push("Attention aux éléments absents de la scène cochés par erreur : " + falsePositives.join(" ; ") + ".");
      }

      var filledNotes = data.champsNotes.filter(function (f) { return (draft.notes[f.id] || "").trim().length >= 4; }).length;
      if (filledNotes < 3) {
        warnings.push("Complétez au moins 3 champs de vos notes d'observation factuelles.");
      }

      if (vetoMsg) {
        fb.innerHTML = '<div class="feedback-banner veto"><strong>⚠ ERREUR CRITIQUE DE SÉCURITÉ :</strong> ' + vetoMsg + '</div>';
        return;
      }
      if (warnings.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à corriger :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + warnings.map(function (w) { return '<li>' + w + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      var nivTxt = goodChecked === totalExpected ? "Niveau Expert (4/4 critères repérés sans erreur !)" : "Niveau Maîtrise (" + goodChecked + "/" + totalExpected + " critères repérés).";
      fb.innerHTML = '<div class="feedback-banner ok"><strong>Évaluation du colis validée — ' + nivTxt + '</strong> Comparez vos notes aux corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("diagnosticColis", draft);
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

    ctx.runner.bindSelfEvalBox("diagnosticColis", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-dc").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
