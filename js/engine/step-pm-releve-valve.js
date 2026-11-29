window.Arago = window.Arago || {};
window.Arago.Engine = window.Arago.Engine || {};

window.Arago.Engine.StepPmReleveValve = {
  buildDialSVG: function (hourVal, accentColor) {
    var col = accentColor || "#1e5bdc";
    var marks = "";
    for (var h = 1; h <= 12; h++) {
      var ang = (h * 30 - 90) * Math.PI / 180;
      var x1 = 85 + Math.cos(ang) * 58;
      var y1 = 85 + Math.sin(ang) * 58;
      var x2 = 85 + Math.cos(ang) * 66;
      var y2 = 85 + Math.sin(ang) * 66;
      var tx = 85 + Math.cos(ang) * 47;
      var ty = 85 + Math.sin(ang) * 47 + 4;
      marks += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#475569" stroke-width="' + (h % 3 === 0 ? 2.5 : 1.2) + '"/>';
      if (h % 3 === 0) {
        marks += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1e293b">' + h + 'h</text>';
      }
    }
    var arrow = "";
    if (hourVal) {
      var ha = (Number(hourVal) * 30 - 90) * Math.PI / 180;
      var ax = 85 + Math.cos(ha) * 54;
      var ay = 85 + Math.sin(ha) * 54;
      arrow =
        '<line x1="85" y1="85" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="6" fill="' + col + '"/>';
    }
    return (
      '<svg class="valve-dial-svg" viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="85" cy="85" r="76" fill="#2d3748" stroke="#111" stroke-width="3"/>' +
        '<circle cx="85" cy="85" r="66" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>' +
        marks +
        '<circle cx="85" cy="85" r="7" fill="#1a1a1a"/>' +
        arrow +
      '</svg>'
    );
  },

  render: function (ctx) {
    var data = ctx.runner.guide.pmReleveValve;
    var draft = ctx.runner.moduleState.brouillons.pmReleveValve || {
      date1: "2026-11-28",
      heure1: "09:15",
      adresse: "",
      marque: "",
      modele: "",
      plaque: "",
      ct: "",
      assurance: "",
      valves: { avd: "", avg: "", ard: "", arg: "" },
      marquageCraie: false,
      verifFvv: false,
      obs: "",
      validated: false
    };

    var wheels = [
      { id: "avd", label: "Roue Avant Droite (AVD)", attendu: data.vehiculeA.valves.avd },
      { id: "avg", label: "Roue Avant Gauche (AVG)", attendu: data.vehiculeA.valves.avg },
      { id: "ard", label: "Roue Arrière Droite (ARD)", attendu: data.vehiculeA.valves.ard },
      { id: "arg", label: "Roue Arrière Gauche (ARG)", attendu: data.vehiculeA.valves.arg }
    ];

    var wheelsHtml = wheels.map(function (w) {
      var cur = draft.valves[w.id] || "";
      var btns = "";
      for (var h = 1; h <= 12; h++) {
        btns += '<button type="button" class="valve-hr-btn' + (String(cur) === String(h) ? ' active' : '') + '" data-w="' + w.id + '" data-h="' + h + '">' + h + 'h</button>';
      }
      return (
        '<div class="valve-card">' +
          '<h4>' + w.label + '</h4>' +
          '<div id="dial_' + w.id + '">' + window.Arago.Engine.StepPmReleveValve.buildDialSVG(cur) + '</div>' +
          '<div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">Position sélectionnée : <strong id="lbl_' + w.id + '">' + (cur ? cur + 'h' : 'Non pointée') + '</strong></div>' +
          '<div class="valve-hours-grid">' + btns + '</div>' +
        '</div>'
      );
    }).join("");

    var vehASvg =
      '<svg viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" style="max-width:600px;">' +
        '<rect width="640" height="230" fill="#eef2f6"/>' +
        '<rect x="0" y="168" width="640" height="62" fill="#475569"/>' +
        '<rect x="20" y="16" width="600" height="32" fill="#1a1a1a"/>' +
        '<text x="320" y="37" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" fill="#fff">VÉHICULE A — 1ère CONSTATATION · RUE DE LA RÉPUBLIQUE (FACE AU N° 14)</text>' +
        '<path d="M125 162 L155 112 Q185 88 260 86 L415 86 Q465 92 492 122 L522 130 L526 164 L118 164 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>' +
        '<path d="M180 116 L248 94 L398 94 L452 118 Z" fill="#dbeafe" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="320" y="143" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="15" font-weight="700" fill="#0f172a">PEUGEOT 208 · GRIS · FG-714-KM</text>' +
        '<text x="320" y="159" text-anchor="middle" font-family="Barlow,sans-serif" font-size="11" fill="#1e293b">Vignette CT : Valide (08/2027) · Assurance : Valide (Fichier FVA)</text>' +
        '<circle cx="195" cy="168" r="26" fill="#1e293b"/><circle cx="195" cy="168" r="14" fill="#cbd5e1"/>' +
        '<circle cx="445" cy="168" r="26" fill="#1e293b"/><circle cx="445" cy="168" r="14" fill="#cbd5e1"/>' +
        '<rect x="18" y="198" width="604" height="24" fill="#1e293b"/>' +
        '<text x="320" y="214" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#f8fafc">OBSERVATION TERRAIN DES VALVES : AVD = 3h · AVG = 9h · ARD = 6h · ARG = 12h</text>' +
      '</svg>';

    ctx.stage.innerHTML =
      '<div class="card card-accent">' +
        '<div class="section-title" style="margin-top:0;">' + data.titre + '</div>' +
        '<p style="margin-bottom:12px;">' + data.consigne + '</p>' +
        '<div class="vehicle-visual-box">' +
          (data.photoVehiculeA ? '<img id="pm_va_photo" src="' + ctx.runner.modulePath + data.photoVehiculeA + '" alt="Véhicule A"><div id="pm_va_svg" style="display:none;">' + vehASvg + '</div>' : vehASvg) +
          '<p style="font-size:12px;color:var(--text-muted);margin-top:6px;">Observation terrain : <strong>Peugeot 208 grise · FG-714-KM · 14 rue de la République</strong> — CT valide (08/2027), Assurance valide — Valves relevées : <strong>AVD = 3h · AVG = 9h · ARD = 6h · ARG = 12h</strong>.</p>' +
        '</div>' +
        '<details style="background:var(--surface2);padding:10px 14px;border:0.5px solid var(--border-med);">' +
          '<summary style="cursor:pointer;font-family:var(--font-cond);font-weight:700;letter-spacing:1px;text-transform:uppercase;">📄 Consulter le modèle officiel « 28.4 — Fiche de relevé de valves » (Police Municipale)</summary>' +
          '<div style="text-align:center;margin-top:10px;"><img src="' + ctx.runner.modulePath + 'media/fiche-releve-valve.png" alt="Fiche officielle relevé de valves" style="max-width:100%;max-height:520px;border:1px solid var(--border-med);"></div>' +
        '</details>' +
      '</div>' +

      '<div class="form-block">' +
        '<h3>1. Remplir la Fiche de relevé de valves — 1ère Constatation</h3>' +
        '<div class="form-grid">' +
          '<div class="field-group"><label>Date de 1ère constatation *</label><input type="date" id="rv_date1" value="' + (draft.date1 || "") + '"></div>' +
          '<div class="field-group"><label>Heure *</label><input type="time" id="rv_heure1" value="' + (draft.heure1 || "") + '"></div>' +
          '<div class="field-group"><label>Adresse précise du stationnement *</label><input type="text" id="rv_adr" value="' + (draft.adresse || "").replace(/"/g, "&quot;") + '" placeholder="Saisissez le numéro et le nom de la rue..."></div>' +
          '<div class="field-group"><label>Marque *</label><input type="text" id="rv_marque" value="' + (draft.marque || "").replace(/"/g, "&quot;") + '" placeholder="Saisissez la marque du véhicule..."></div>' +
          '<div class="field-group"><label>Modèle *</label><input type="text" id="rv_modele" value="' + (draft.modele || "").replace(/"/g, "&quot;") + '" placeholder="Saisissez le modèle du véhicule..."></div>' +
          '<div class="field-group"><label>Immatriculation *</label><input type="text" id="rv_plaque" value="' + (draft.plaque || "").replace(/"/g, "&quot;") + '" placeholder="Format : AA-123-BB"></div>' +
          '<div class="field-group"><label>Contrôle technique *</label><select id="rv_ct"><option value="">Sélectionner…</option><option value="valide"' + (draft.ct === "valide" ? " selected" : "") + '>Présent / Valide</option><option value="perime"' + (draft.ct === "perime" ? " selected" : "") + '>Périmé / Absent</option></select></div>' +
          '<div class="field-group"><label>Assurance (FVA) *</label><select id="rv_ass"><option value="">Sélectionner…</option><option value="valide"' + (draft.assurance === "valide" ? " selected" : "") + '>Valide</option><option value="non_valide"' + (draft.assurance === "non_valide" ? " selected" : "") + '>Non valide</option></select></div>' +
        '</div>' +

        '<h3 style="margin-top:16px;">2. Pointer la position des 4 valves sur les cadrans horaires</h3>' +
        '<p style="font-size:13px;color:var(--text-muted);">Cliquez sur l\'heure correspondant à la valve de chaque roue (exactement comme sur la fiche officielle 28.4) :</p>' +
        '<div class="valves-grid">' + wheelsHtml + '</div>' +

        '<div class="check-grid" style="margin-top:12px;">' +
          '<label class="check-item"><input type="checkbox" id="rv_craie" ' + (draft.marquageCraie ? "checked" : "") + '><span>Tracer un repère à la craie aligné pneu + chaussée (preuve complémentaire de non-déplacement)</span></label>' +
          '<label class="check-item"><input type="checkbox" id="rv_fvv" ' + (draft.verifFvv ? "checked" : "") + '><span>Vérifier via le PC/CSU que le véhicule n\'est pas signalé volé (FVV)</span></label>' +
        '</div>' +

        '<div class="field-group" style="margin-top:12px;">' +
          '<label>Observations &amp; date de retour prévue pour la 2ème constatation (Art. R417-12 Code de la route) *</label>' +
          '<textarea id="rv_obs" rows="2" placeholder="Consignez vos observations de terrain et le délai réglementaire avant la 2ème constatation...">' + (draft.obs || "") + '</textarea>' +
        '</div>' +

        '<button type="button" class="btn btn-primary" id="btn-check-rv" style="margin-top:12px;">Valider ma Fiche de relevé de valves</button>' +
        '<div id="rv-fb" style="margin-top:12px;"></div>' +
        '<div id="rv-compare-zone" style="display:none;margin-top:16px;">' +
          '<div class="compare-tabs">' +
            '<button type="button" class="filter-chip active" data-ctab="maitrise">Corrigé Maîtrise (+)</button>' +
            '<button type="button" class="filter-chip" data-ctab="expert">Corrigé Expert (++)</button>' +
          '</div>' +
          '<div class="compare-panel" id="rv-compare-panel"></div>' +
        '</div>' +
      '</div>' +

      ctx.runner.renderSelfEvalBox("pmReleveValve", data.criteresAutoEval) +

      '<div class="step-nav-footer">' +
        '<button type="button" class="btn btn-secondary" id="btn-prev-rv">← Prise de poste APJA</button>' +
        '<button type="button" class="btn btn-success" id="btn-next-rv" disabled>Passer à l\'étape 2 : Enlèvement en fourrière →</button>' +
      '</div>';

    var im = document.getElementById("pm_va_photo");
    if (im) {
      im.addEventListener("error", function () {
        im.style.display = "none";
        document.getElementById("pm_va_svg").style.display = "block";
      });
    }

    var selfEvalDone = false;
    var btnNext = document.getElementById("btn-next-rv");
    function updateNext() { btnNext.disabled = !(draft.validated && selfEvalDone); }

    [
      ["rv_date1", "date1"], ["rv_heure1", "heure1"], ["rv_adr", "adresse"],
      ["rv_marque", "marque"], ["rv_modele", "modele"], ["rv_plaque", "plaque"],
      ["rv_ct", "ct"], ["rv_ass", "assurance"], ["rv_obs", "obs"]
    ].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      el.addEventListener("input", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("pmReleveValve", draft); });
      el.addEventListener("change", function () { draft[pair[1]] = el.value; ctx.runner.saveDraft("pmReleveValve", draft); });
    });

    document.getElementById("rv_craie").addEventListener("change", function (e) { draft.marquageCraie = e.target.checked; ctx.runner.saveDraft("pmReleveValve", draft); });
    document.getElementById("rv_fvv").addEventListener("change", function (e) { draft.verifFvv = e.target.checked; ctx.runner.saveDraft("pmReleveValve", draft); });

    document.querySelectorAll(".valve-hr-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var w = btn.getAttribute("data-w");
        var h = btn.getAttribute("data-h");
        draft.valves[w] = h;
        document.querySelectorAll('.valve-hr-btn[data-w="' + w + '"]').forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        document.getElementById("dial_" + w).innerHTML = window.Arago.Engine.StepPmReleveValve.buildDialSVG(h);
        document.getElementById("lbl_" + w).textContent = h + "h";
        ctx.runner.saveDraft("pmReleveValve", draft);
      });
    });

    var corrZone = document.getElementById("rv-compare-zone");
    var corrPanel = document.getElementById("rv-compare-panel");
    function renderTab(k) { corrPanel.innerHTML = data.corriges[k] || ""; }
    if (draft.validated) { corrZone.style.display = "block"; renderTab("maitrise"); }

    document.getElementById("btn-check-rv").addEventListener("click", function () {
      var errors = [];
      if (!/r[eé]publique|14/i.test(draft.adresse || "")) errors.push("Précisez l'adresse exacte (14 rue de la République).");
      if (!/peugeot/i.test(draft.marque || "")) errors.push("Indiquez la marque exacte (Peugeot).");
      if (!/208/i.test(draft.modele || "")) errors.push("Indiquez le modèle exact (208).");
      var pl = (draft.plaque || "").toUpperCase().replace(/\s+/g, "");
      if (pl !== "FG-714-KM" && pl !== "FG714KM") errors.push("Vérifiez l'immatriculation du véhicule A (FG-714-KM).");
      if (draft.ct !== "valide" || draft.assurance !== "valide") errors.push("Vérifiez le contrôle technique et l'assurance (tous deux valides sur le véhicule A).");

      wheels.forEach(function (w) {
        if (String(draft.valves[w.id]) !== String(w.attendu)) {
          errors.push(w.label + " : position attendue = " + w.attendu + "h (actuellement " + (draft.valves[w.id] || "non pointée") + ").");
        }
      });

      if (!draft.marquageCraie) errors.push("Cochez le marquage à la craie (pneu/chaussée), indispensable en complément du relevé de valves.");
      if (!draft.verifFvv) errors.push("Pensez à vérifier que le véhicule n'est pas inscrit au fichier des véhicules volés (FVV).");
      if ((draft.obs || "").trim().length < 20 || !/(7\s*jours|j\+7|sept|05\/12|5\s*d[eé]c)/i.test(draft.obs || "")) {
        errors.push("Indiquez dans vos observations le délai légal de 7 jours (Art. R417-12) avant la 2ème constatation.");
      }

      var fb = document.getElementById("rv-fb");
      if (errors.length > 0) {
        fb.innerHTML = '<div class="feedback-banner warn"><strong>Points à vérifier sur votre fiche 28.4 :</strong><ul style="margin-top:6px;padding-left:18px;">'
          + errors.map(function (e) { return '<li>' + e + '</li>'; }).join("") + '</ul></div>';
        return;
      }

      fb.innerHTML = '<div class="feedback-banner ok"><strong>Fiche de relevé de valves (1ère constatation) parfaitement complétée !</strong> Comparez vos notes aux corrigés ci-dessous.</div>';
      draft.validated = true;
      ctx.runner.saveDraft("pmReleveValve", draft);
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

    ctx.runner.bindSelfEvalBox("pmReleveValve", data.criteresAutoEval.length, function (done) {
      selfEvalDone = done;
      updateNext();
    });

    document.getElementById("btn-prev-rv").addEventListener("click", function () { ctx.runner.goToStep(ctx.stepIdx - 1); });
    btnNext.addEventListener("click", function () { ctx.runner.completeStep(ctx.stepIdx, true); });
  }
};
