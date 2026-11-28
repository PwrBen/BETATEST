window.Arago = window.Arago || {};

window.Arago.Config = {
  APP_NAME: "Arago Sécurité — Plateforme de Formation",
  SCHOOL: "Lycée François Arago · Bac Pro Métiers de la Sécurité",
  PROMO: "B.Dol – Promotion « Prévoir ou Subir »",
  STORAGE_KEY: "arago_securite_plateforme_v1",
  THEME_KEY: "pfmp-theme",
  MAIL_DEST: "benoit.dol@monlycee.net",
  // Stratégie d'agrégation multi-modules : "best" (meilleur niveau), "latest" (plus récent), "average" (moyenne)
  AGGREGATION_MODE: "best",
  POINTS: { "0": 4, "1": 8, "2": 15, "3": 20 },
  SCALE: {
    "0":  { short: "- -", label: "Débutant",    pts: 4,    minPct: 0,  col: [138, 48, 32] },
    "1":  { short: "- +", label: "Fonctionnel", pts: 8,    minPct: 40, col: [138, 90, 32] },
    "2":  { short: "+",   label: "Maîtrise",    pts: 15,   minPct: 65, col: [46, 110, 58] },
    "3":  { short: "++",  label: "Expert",      pts: 20,   minPct: 85, col: [26, 74, 34] },
    "na": { short: "N/E", label: "Non Évalué",  pts: null, minPct: null, col: [176, 173, 168] }
  },

  scoreToValue: function (pct, hasVeto) {
    if (hasVeto) return "0";
    if (pct >= 85) return "3";
    if (pct >= 65) return "2";
    if (pct >= 40) return "1";
    return "0";
  },

  getMention: function (note) {
    if (note === null || note === undefined || isNaN(note)) return null;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (note >= 18) return { label: "Expert", color: dark ? "#86efac" : "#1a4a22", detail: "Niveau expert atteint sur l'ensemble des critères" };
    if (note >= 15) return { label: "Maîtrise", color: dark ? "#4ade80" : "#2e6e3a", detail: "Bonne maîtrise des compétences professionnelles" };
    if (note >= 8)  return { label: "Fonctionnel", color: dark ? "#fb923c" : "#8a5a20", detail: "Maîtrise fonctionnelle des compétences" };
    return { label: "Débutant", color: dark ? "#f87171" : "#8a3020", detail: "Niveau débutant — accompagnement recommandé" };
  },

  showToast: function (msg, duration) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(window.Arago._toastTimer);
    window.Arago._toastTimer = setTimeout(function () {
      t.style.display = "none";
    }, duration || 3400);
  },

  checkProtocol: function () {
    if (window.location.protocol === "file:") {
      var banner = document.getElementById("file-protocol-warning");
      if (banner) {
        banner.style.display = "block";
        banner.innerHTML = "⚠ Ouverture locale en <strong>file://</strong> détectée : le chargement des fichiers JSON nécessite GitHub Pages ou un serveur local (<code>python3 -m http.server</code>).";
      }
    }
  },

  fetchJSON: function (path) {
    return fetch(path, { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("Impossible de charger " + path + " (" + res.status + ")");
      return res.json();
    });
  }
};
