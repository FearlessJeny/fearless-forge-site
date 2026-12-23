(function () {
  var root = document.documentElement;
  root.classList.add("ff-header-pending", "ff-hero-pending");
  setTimeout(function () {
    root.classList.remove("ff-header-pending", "ff-hero-pending");
  }, 3000);
})();

(function () {
  try {
    var cached = JSON.parse(localStorage.getItem("ff-theme-cache") || "null");
    if (cached && typeof cached === "object") {
      var root = document.documentElement;
      Object.keys(cached).forEach(function (name) {
        if (/^--[a-z0-9-]+$/.test(name) && /^[#0-9a-f ]+$/i.test(String(cached[name]))) {
          root.style.setProperty(name, cached[name]);
        }
      });
    }
  } catch (error) {}
})();

(function () {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var zones = String(localStorage.getItem("ff-motion-boot") || "").split(",");
    var root = document.documentElement;
    var added = [];
    zones.forEach(function (id) {
      if (id === "hero" || id === "header" || id === "footer") {
        root.classList.add("ff-m-boot-" + id);
        added.push("ff-m-boot-" + id);
      }
    });
    if (added.length) {
      setTimeout(function () {
        added.forEach(function (cls) { root.classList.remove(cls); });
      }, 2500);
    }
  } catch (error) {}
})();

function ffThemeColor(name) {
  return "rgb(var(--ff-" + name + "-rgb) / <alpha-value>)";
}

window.FORMA_TW = {
  theme: {
    extend: {
      colors: {
        night: ffThemeColor("night"),
        base: ffThemeColor("base"),
        panel: ffThemeColor("panel"),
        "panel-hi": ffThemeColor("panel-hi"),
        line: "rgb(255 255 255 / 0.08)",
        ink: ffThemeColor("ink"),
        mute: ffThemeColor("mute"),
        accent: { DEFAULT: ffThemeColor("accent"), soft: ffThemeColor("accent-soft") },
        forge: { DEFAULT: ffThemeColor("forge"), amber: ffThemeColor("forge-amber") },
        success: ffThemeColor("status-success"),
        paper: ffThemeColor("base"),
        clay: ffThemeColor("forge"),
        moss: ffThemeColor("accent"),
        sand: ffThemeColor("panel"),
        "sand-deep": ffThemeColor("panel-hi"),
        mist: ffThemeColor("panel"),
      },
      fontFamily: {
        display: ["Manrope", "Inter", "system-ui", "sans-serif"],
        sans: ["Manrope", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 32px rgb(var(--ff-accent-rgb) / 0.45)",
        "glow-forge": "0 0 18px rgb(var(--ff-forge-rgb) / 0.55)",
        card: "0 18px 40px -20px rgb(0 0 0 / 0.8)",
      },
    },
  },
};
tailwind.config = window.FORMA_TW;
