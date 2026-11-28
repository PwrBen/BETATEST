window.Arago = window.Arago || {};

window.Arago.Theme = {
  init: function () {
    var key = window.Arago.Config.THEME_KEY;
    var saved = localStorage.getItem(key);
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var isDark = saved ? saved === "dark" : prefersDark;
    this.apply(isDark, false);
  },

  apply: function (isDark, persist) {
    var html = document.documentElement;
    if (isDark) html.setAttribute("data-theme", "dark");
    else html.removeAttribute("data-theme");
    if (persist) localStorage.setItem(window.Arago.Config.THEME_KEY, isDark ? "dark" : "light");

    var btn = document.getElementById("theme-toggle");
    var lbl = document.getElementById("toggle-label");
    if (btn) btn.setAttribute("aria-checked", String(isDark));
    if (lbl) lbl.textContent = isDark ? "Mode sombre" : "Mode clair";
  },

  toggle: function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    this.apply(!isDark, true);
    document.dispatchEvent(new CustomEvent("arago:themechange"));
  }
};

window.toggleTheme = function () {
  window.Arago.Theme.toggle();
};
