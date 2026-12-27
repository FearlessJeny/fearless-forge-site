(function (global) {
  "use strict";

  var CATEGORIES = [
    { id: "text", title: "Текст", slotLabel: "Эффект текста" },
    { id: "image", title: "Картинки", slotLabel: "Эффект картинок" },
    { id: "surface", title: "Кнопки и карточки", slotLabel: "Эффект рамок / свечения" },
    { id: "background", title: "Фон и атмосфера", slotLabel: "Эффект фона" }
  ];

  var ZONES = [
    { id: "header", title: "Шапка" },
    { id: "hero", title: "Hero" },
    { id: "search", title: "Поиск / теги" },
    { id: "filters", title: "Фильтры" },
    { id: "cards", title: "Карточки товаров" },
    { id: "collections", title: "Коллекции" },
    { id: "footer", title: "Футер" }
  ];

  var EFFECTS = [
    // Текст (6)
    { id: "neon-text", title: "Неоновое свечение", category: "text", cssClass: "ff-fx-neon-text", cssVars: { "--ff-fx-text-glow": "18px" }, load: "low" },
    { id: "gradient-flow", title: "Текучий градиент", category: "text", cssClass: "ff-fx-gradient-flow", cssVars: { "--ff-fx-flow-speed": "6s" }, load: "medium" },
    { id: "metallic-sheen", title: "Металлический блик", category: "text", cssClass: "ff-fx-metallic-sheen", cssVars: { "--ff-fx-sheen-speed": "4.5s" }, load: "low" },
    { id: "glitch-subtle", title: "Лёгкий глитч", category: "text", cssClass: "ff-fx-glitch-subtle", cssVars: { "--ff-fx-glitch-shift": "2px" }, load: "medium" },
    { id: "extrude-3d", title: "3D-объём", category: "text", cssClass: "ff-fx-extrude-3d", cssVars: { "--ff-fx-extrude-depth": "3px" }, load: "low" },
    { id: "hover-bloom", title: "Свечение при наведении", category: "text", cssClass: "ff-fx-hover-bloom", cssVars: { "--ff-fx-bloom-blur": "16px" }, load: "low" },

    // Картинки (6)
    { id: "cinema-grade", title: "Кино-цветокор", category: "image", cssClass: "ff-fx-cinema-grade", cssVars: { "--ff-fx-contrast": "1.08" }, load: "low" },
    { id: "ken-burns-soft", title: "Мягкий зум", category: "image", cssClass: "ff-fx-ken-burns-soft", cssVars: { "--ff-fx-zoom-scale": "1.06" }, load: "medium" },
    { id: "glass-sweep", title: "Стеклянный блик", category: "image", cssClass: "ff-fx-glass-sweep", cssVars: { "--ff-fx-sweep-alpha": "0.28" }, load: "low" },
    { id: "tilt-depth", title: "Глубина при наведении", category: "image", cssClass: "ff-fx-tilt-depth", cssVars: { "--ff-fx-tilt-lift": "-4px" }, load: "low" },
    { id: "forge-warmth", title: "Тёплая кузница", category: "image", cssClass: "ff-fx-forge-warmth", cssVars: { "--ff-fx-warmth": "0.22" }, load: "low" },
    { id: "mono-to-color", title: "Моно → цвет", category: "image", cssClass: "ff-fx-mono-to-color", cssVars: { "--ff-fx-mono": "0.75" }, load: "low" },

    // Кнопки и карточки (5)
    { id: "border-trace", title: "Бегущая рамка", category: "surface", cssClass: "ff-fx-border-trace", cssVars: { "--ff-fx-trace-speed": "5s" }, load: "heavy" },
    { id: "pulse-glow", title: "Пульсация свечения", category: "surface", cssClass: "ff-fx-pulse-glow", cssVars: { "--ff-fx-pulse-speed": "3.2s" }, load: "medium" },
    { id: "frosted-glass", title: "Матовое стекло", category: "surface", cssClass: "ff-fx-frosted-glass", cssVars: { "--ff-fx-glass-blur": "12px" }, load: "medium" },
    { id: "lift-shadow", title: "Подъём и тень", category: "surface", cssClass: "ff-fx-lift-shadow", cssVars: { "--ff-fx-lift-y": "-5px" }, load: "low" },
    { id: "aurora-ring", title: "Кольцо сияния", category: "surface", cssClass: "ff-fx-aurora-ring", cssVars: { "--ff-fx-aurora-speed": "7s" }, load: "heavy" },

    // Фон и атмосфера (3)
    { id: "ambient-orbs", title: "Атмосферные сферы", category: "background", cssClass: "ff-fx-ambient-orbs", cssVars: { "--ff-fx-orb-alpha": "0.24" }, load: "heavy" },
    { id: "grid-scan", title: "Скан-сетка", category: "background", cssClass: "ff-fx-grid-scan", cssVars: { "--ff-fx-grid-alpha": "0.14" }, load: "medium" },
    { id: "film-grain", title: "Кино-зерно", category: "background", cssClass: "ff-fx-film-grain", cssVars: { "--ff-fx-grain-alpha": "0.08" }, load: "low" }
  ];

  var PRESETS = {
    off: {
      id: "off",
      title: "Выкл",
      enabled: false,
      intensity: 0,
      mode: "global",
      lowPowerMode: false,
      global: { text: "none", image: "none", surface: "none", background: "none" }
    },
    calm: {
      id: "calm",
      title: "Спокойно",
      enabled: true,
      intensity: 45,
      mode: "global",
      lowPowerMode: false,
      global: { text: "hover-bloom", image: "cinema-grade", surface: "lift-shadow", background: "film-grain" }
    },
    neon: {
      id: "neon",
      title: "Фирменный неон",
      enabled: true,
      intensity: 75,
      mode: "global",
      lowPowerMode: false,
      global: { text: "neon-text", image: "glass-sweep", surface: "pulse-glow", background: "grid-scan" }
    },
    max: {
      id: "max",
      title: "Максимум",
      enabled: true,
      intensity: 100,
      mode: "global",
      lowPowerMode: false,
      global: { text: "gradient-flow", image: "ken-burns-soft", surface: "aurora-ring", background: "ambient-orbs" }
    }
  };

  var LOAD_LABELS = {
    low: "лёгкий",
    medium: "средний",
    heavy: "тяжёлый"
  };

  // Storage keys in data/settings.json stay text/image/surface/background.
  var CONTRACT_CATEGORY = {
    text: "text",
    image: "media",
    surface: "surface",
    background: "ambient"
  };

  for (var ci = 0; ci < CATEGORIES.length; ci++) {
    CATEGORIES[ci].contract = CONTRACT_CATEGORY[CATEGORIES[ci].id];
  }

  var BY_ID = {};
  var ALL_CLASSES = [];
  for (var i = 0; i < EFFECTS.length; i++) {
    var fxItem = EFFECTS[i];
    fxItem.contractCategory = CONTRACT_CATEGORY[fxItem.category];
    if (!fxItem.defaultValue) {
      var defaults = {};
      for (var key in fxItem.cssVars) {
        if (Object.prototype.hasOwnProperty.call(fxItem.cssVars, key)) defaults[key] = fxItem.cssVars[key];
      }
      fxItem.defaultValue = defaults;
    }
    if (!fxItem.fallback) fxItem.fallback = "none";
    BY_ID[fxItem.id] = fxItem;
    ALL_CLASSES.push(fxItem.cssClass);
  }

  function byId(id) {
    return id && BY_ID[id] ? BY_ID[id] : null;
  }

  function byCategory(category) {
    return EFFECTS.filter(function (fx) { return fx.category === category; });
  }

  function validEffectFor(category, id, allowInherit) {
    if (allowInherit && (id === "inherit" || id === "" || id == null)) return "inherit";
    if (!id || id === "none") return "none";
    var fx = BY_ID[id];
    return fx && fx.category === category ? fx.id : (allowInherit ? "inherit" : "none");
  }

  // ---------- Motion: AOS-style reveal + Swiper-style carousel, timings in seconds ----------
  var REVEALS = [
    { id: "none", title: "Без появления" },
    { id: "fade", title: "Проявление (fade)" },
    { id: "fade-up", title: "Снизу вверх (fade-up)" },
    { id: "fade-down", title: "Сверху вниз (fade-down)" },
    { id: "fade-left", title: "Справа налево (fade-left)" },
    { id: "fade-right", title: "Слева направо (fade-right)" },
    { id: "zoom-in", title: "Приближение (zoom-in)" },
    { id: "zoom-out", title: "Отдаление (zoom-out)" },
    { id: "flip-up", title: "Переворот вверх (flip-up)", load: "medium", fallback: "fade-up" }
  ];

  var TRIGGERS = [
    { id: "once", title: "Один раз при входе" },
    { id: "on-hover", title: "При наведении" },
    { id: "on-change", title: "При каждом изменении" },
    { id: "disabled", title: "Выключено" }
  ];

  var EASINGS = [
    { id: "ease", title: "ease" },
    { id: "ease-out", title: "ease-out" },
    { id: "ease-in-out", title: "ease-in-out" },
    { id: "ease-in", title: "ease-in" },
    { id: "linear", title: "linear" },
    { id: "cubic-bezier(0.22, 1, 0.36, 1)", title: "Мягкий финиш — cubic-bezier(0.22, 1, 0.36, 1)" },
    { id: "cubic-bezier(0.34, 1.56, 0.64, 1)", title: "Пружина — cubic-bezier(0.34, 1.56, 0.64, 1)" },
    { id: "cubic-bezier(0.65, 0, 0.35, 1)", title: "Симметричная — cubic-bezier(0.65, 0, 0.35, 1)" }
  ];

  // is3d transitions degrade to `fallback` on weak PCs, mobile, low-power and two-layer SVG masks.
  var CAROUSEL_TRANSITIONS = [
    { id: "slide", title: "Сдвиг", load: "low", is3d: false, fallback: "fade" },
    { id: "fade", title: "Растворение", load: "low", is3d: false, fallback: "fade" },
    { id: "circle-wipe", title: "Круг / маска", load: "low", is3d: false, fallback: "fade" },
    { id: "orbit", title: "Орбита / по кругу", load: "low", is3d: false, fallback: "slide" },
    { id: "conic-sweep", title: "Радар / сектор", load: "medium", is3d: false, fallback: "fade" },
    { id: "swirl", title: "Вихрь / воронка", load: "medium", is3d: false, fallback: "fade" },
    { id: "arc-slide", title: "Маятник / дуга", load: "low", is3d: false, fallback: "slide" },
    { id: "ken-burns", title: "Кен Бёрнс", load: "low", is3d: false, fallback: "fade" },
    { id: "blinds", title: "Жалюзи / полосы", load: "medium", is3d: false, fallback: "fade" },
    { id: "curtain", title: "Шторка / раздвиг", load: "low", is3d: false, fallback: "slide" },
    { id: "spring-snap", title: "Пружинный отскок", load: "low", is3d: false, fallback: "slide" },
    { id: "glitch-scan", title: "Глитч / сканлайн", load: "medium", is3d: false, fallback: "fade" },
    { id: "cards", title: "Карты", load: "medium", is3d: false, fallback: "slide" },
    { id: "coverflow", title: "Cover Flow", load: "medium", is3d: true, fallback: "slide" },
    { id: "flip", title: "Переворот", load: "medium", is3d: true, fallback: "fade" },
    { id: "cube", title: "Куб", load: "heavy", is3d: true, fallback: "fade" }
  ];

  var CAROUSEL_SPEEDS = [
    { id: "fast", title: "Быстро", durationMs: 350 },
    { id: "medium", title: "Средне", durationMs: 650 },
    { id: "smooth", title: "Плавно", durationMs: 1100 }
  ];

  var MASKED_SHAPES = ["hexagon", "diamond", "heart"];

  var MOTION_LIMITS = {
    durationMs: { min: 100, max: 5000, stepMs: 50, stepSec: 0.1 },
    delayMs: { min: 0, max: 3000, stepMs: 50, stepSec: 0.1 },
    staggerMs: { min: 0, max: 1000, stepMs: 20, stepSec: 0.02 },
    transitionMs: { min: 100, max: 5000, stepMs: 50, stepSec: 0.1 }
  };

  var QUICK_MS = [300, 600, 1000, 2000, 3000];
  var QUICK_SECONDS = [0.3, 0.6, 1, 2, 3];

  var EASE_SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";

  var MOTION_ZONES = [
    {
      id: "hero", title: "Hero", hint: "Вход блоков, карусель, смена фона/атмосферы",
      defaults: { reveal: "none", trigger: "once", durationMs: 800, delayMs: 100, staggerMs: 80, easing: EASE_SOFT, transitionMs: 1000 },
      carousel: { transition: "fade", durationMs: 600, easing: "ease" }
    },
    {
      id: "header", title: "Шапка сайта", hint: "Появление и реакция кнопок Избранное, Корзина, WhatsApp",
      defaults: { reveal: "fade-down", trigger: "once", durationMs: 600, delayMs: 0, staggerMs: 80, easing: "ease-out", transitionMs: 300 }
    },
    {
      id: "productCards", title: "Карточки товаров", hint: "Появление при скролле + hover/переходы",
      defaults: { reveal: "fade-up", trigger: "once", durationMs: 600, delayMs: 0, staggerMs: 60, easing: EASE_SOFT, transitionMs: 300 }
    },
    {
      id: "favorites", title: "Избранное", hint: "Открытие списка, карточки, сердечко",
      defaults: { reveal: "zoom-in", trigger: "on-change", durationMs: 400, delayMs: 0, staggerMs: 50, easing: "ease-out", transitionMs: 300 }
    },
    {
      id: "filters", title: "Кнопки фильтров", hint: "Появление и смена состояний",
      defaults: { reveal: "fade-up", trigger: "once", durationMs: 400, delayMs: 0, staggerMs: 40, easing: "ease-out", transitionMs: 250 }
    },
    {
      id: "footer", title: "Нижние панели / футер", hint: "Появление при скролле и плавные переходы",
      defaults: { reveal: "fade-up", trigger: "once", durationMs: 800, delayMs: 0, staggerMs: 100, easing: EASE_SOFT, transitionMs: 300 }
    }
  ];

  // Storefront DOM targets per motion zone. `view` splits one grid between zones by data-ff-view.
  var SITE_TARGETS = {
    hero: { items: "#hero-badge, #hero-title, #hero-subtitle, #hero-search-form, #hero-tags, #hero-slider, #catalog-title", extra: "#hero-bg" },
    header: { items: "header[data-fx-zone=\"header\"] [data-header-action]" },
    productCards: { items: "#catalog-grid > article", watch: "#catalog-grid", view: "all" },
    favorites: { items: "#catalog-grid > article", watch: "#catalog-grid", view: "favorites", pulse: ".fav-btn" },
    filters: { items: "#filters > button", watch: "#filters" },
    footer: { items: "#order > div, footer[data-fx-zone=\"footer\"] > div > *, footer[data-fx-zone=\"footer\"] > p" }
  };

  // Zones whose items exist in static HTML: hidden by the early boot script to avoid a flash.
  var BOOT_ZONES = ["hero", "header", "footer"];
  var BOOT_KEY = "ff-motion-boot";

  var REVEAL_BY_ID = {};
  for (var ri = 0; ri < REVEALS.length; ri++) REVEAL_BY_ID[REVEALS[ri].id] = REVEALS[ri];
  var TRIGGER_BY_ID = {};
  for (var ti = 0; ti < TRIGGERS.length; ti++) TRIGGER_BY_ID[TRIGGERS[ti].id] = TRIGGERS[ti];
  var CAR_BY_ID = {};
  for (var cti = 0; cti < CAROUSEL_TRANSITIONS.length; cti++) CAR_BY_ID[CAROUSEL_TRANSITIONS[cti].id] = CAROUSEL_TRANSITIONS[cti];
  var MOTION_ZONE_BY_ID = {};
  for (var mzi = 0; mzi < MOTION_ZONES.length; mzi++) MOTION_ZONE_BY_ID[MOTION_ZONES[mzi].id] = MOTION_ZONES[mzi];

  function millis(msValue, secValue, limit, fallback) {
    var n;
    if (msValue !== undefined && msValue !== null && msValue !== "") {
      n = typeof msValue === "string" ? parseFloat(msValue.replace(",", ".")) : Number(msValue);
    } else if (secValue !== undefined && secValue !== null && secValue !== "") {
      var s = typeof secValue === "string" ? parseFloat(secValue.replace(",", ".")) : Number(secValue);
      n = isFinite(s) ? s * 1000 : NaN;
    }
    if (!isFinite(n)) n = fallback;
    n = Math.max(limit.min, Math.min(limit.max, n));
    return Math.round(n);
  }

  function roundNum(n) {
    return String(Math.round(n * 1000) / 1000);
  }

  function normalizeEasing(value, fallback) {
    var v = typeof value === "string" ? value.trim().toLowerCase() : "";
    if (/^(ease|ease-out|ease-in-out|ease-in|linear)$/.test(v)) return v;
    var m = v.match(/^cubic-bezier\(\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*\)$/);
    if (!m) return fallback;
    var x1 = Math.max(0, Math.min(1, Number(m[1])));
    var y1 = Math.max(-2, Math.min(3, Number(m[2])));
    var x2 = Math.max(0, Math.min(1, Number(m[3])));
    var y2 = Math.max(-2, Math.min(3, Number(m[4])));
    return "cubic-bezier(" + roundNum(x1) + ", " + roundNum(y1) + ", " + roundNum(x2) + ", " + roundNum(y2) + ")";
  }

  function defaultMotionZone(zoneId) {
    var def = MOTION_ZONE_BY_ID[zoneId];
    if (!def) return null;
    var out = {};
    for (var k in def.defaults) {
      if (Object.prototype.hasOwnProperty.call(def.defaults, k)) out[k] = def.defaults[k];
    }
    if (def.carousel) {
      out.carousel = { transition: def.carousel.transition, durationMs: def.carousel.durationMs, easing: def.carousel.easing };
    }
    return out;
  }

  function normalizeMotionZone(zoneId, raw) {
    var def = MOTION_ZONE_BY_ID[zoneId];
    if (!def) return null;
    var d = def.defaults;
    var s = raw && typeof raw === "object" ? raw : {};
    var out = {
      reveal: REVEAL_BY_ID[s.reveal] ? s.reveal : d.reveal,
      trigger: TRIGGER_BY_ID[s.trigger] ? s.trigger : d.trigger,
      durationMs: millis(s.durationMs, s.durationSec, MOTION_LIMITS.durationMs, d.durationMs),
      delayMs: millis(s.delayMs, s.delaySec, MOTION_LIMITS.delayMs, d.delayMs),
      staggerMs: millis(s.staggerMs, s.staggerSec, MOTION_LIMITS.staggerMs, d.staggerMs),
      easing: normalizeEasing(s.easing, d.easing),
      transitionMs: millis(s.transitionMs, s.transitionSec, MOTION_LIMITS.transitionMs, d.transitionMs)
    };
    if (def.carousel) {
      var c = s.carousel && typeof s.carousel === "object" ? s.carousel : {};
      out.carousel = {
        transition: CAR_BY_ID[c.transition] ? c.transition : def.carousel.transition,
        durationMs: millis(c.durationMs, c.durationSec, MOTION_LIMITS.durationMs, def.carousel.durationMs),
        easing: normalizeEasing(c.easing, def.carousel.easing)
      };
    }
    return out;
  }

  function mediaMatches(query) {
    try {
      return Boolean(global.matchMedia && global.matchMedia(query).matches);
    } catch (error) {
      return false;
    }
  }

  function motionEnv(cfg) {
    var nav = global.navigator || {};
    var conn = nav.connection || {};
    var weak = Boolean((nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) ||
      (nav.deviceMemory && nav.deviceMemory <= 2) || conn.saveData === true);
    return {
      reduced: mediaMatches("(prefers-reduced-motion: reduce)"),
      lowPower: Boolean(cfg && cfg.lowPowerMode),
      weak: weak,
      mobile: mediaMatches("(max-width: 767px)") || mediaMatches("(hover: none)")
    };
  }

  function resolveReveal(id, env) {
    var fx = REVEAL_BY_ID[id] || REVEAL_BY_ID.none;
    if (!env) return fx.id;
    if (env.reduced) return "none";
    if (fx.fallback && (env.lowPower || env.weak || env.mobile)) return fx.fallback;
    return fx.id;
  }

  function resolveCarouselTransition(id, ctx) {
    var t = CAR_BY_ID[id] || CAR_BY_ID.fade;
    var c = ctx || {};
    if (c.reduced) return { id: "fade", reason: "reduced-motion" };
    if (t.is3d && c.maskedShape) return { id: t.fallback, reason: "mask" };
    if (t.is3d && (c.lowPower || c.weak || c.mobile)) return { id: t.fallback, reason: c.lowPower ? "low-power" : (c.mobile ? "mobile" : "weak") };
    return { id: t.id, reason: "" };
  }

  // Effective Hero carousel transition for the current device and carousel shape.
  function carouselPlan(rawEffects, carousel) {
    var cfg = normalizeConfig(rawEffects);
    var env = motionEnv(cfg);
    var hero = cfg.hero;
    var shape = carousel && carousel.shape;
    var resolved = resolveCarouselTransition(hero.carousel.transition, {
      reduced: env.reduced,
      lowPower: env.lowPower,
      weak: env.weak,
      mobile: env.mobile,
      maskedShape: MASKED_SHAPES.indexOf(shape) !== -1
    });
    return {
      requested: hero.carousel.transition,
      transition: resolved.id,
      reason: resolved.reason,
      durationMs: env.reduced ? 10 : hero.carousel.durationMs,
      easing: hero.carousel.easing
    };
  }

  function applyCarouselPlan(root, plan) {
    if (!root || !plan) return;
    root.classList.add("ff-car");
    root.setAttribute("data-ff-transition", plan.transition);
    root.style.setProperty("--ff-car-dur", plan.durationMs + "ms");
    root.style.setProperty("--ff-car-ease", plan.easing);
  }

  // Moves a .ff-car carousel from slide `from` to slide `to`; dir is 1 (next) or -1 (prev).
  function carouselGo(root, slides, from, to, dir) {
    if (!root || !slides || !slides.length) return;
    var len = slides.length;
    var stage = root.querySelector(".ff-car-stage") || root;
    var first = from == null || from < 0 || from === to;
    root.style.setProperty("--ff-cube-z", "-" + Math.round((stage.offsetWidth || 320) / 2) + "px");
    for (var i = 0; i < len; i++) {
      if (!first && i === from) continue;
      slides[i].classList.add("ff-car-snap");
      slides[i].classList.remove("is-leaving");
      if (i !== to) slides[i].classList.remove("is-next");
    }
    root.style.setProperty("--ff-dir", dir < 0 ? "-1" : "1");
    void stage.offsetWidth;
    if (first) {
      for (var a = 0; a < len; a++) slides[a].classList.toggle("is-active", a === to);
      void stage.offsetWidth;
    }
    for (var j = 0; j < len; j++) slides[j].classList.remove("ff-car-snap");
    var peek = len > 2 ? (to + (dir < 0 ? len - 1 : 1)) % len : -1;
    for (var k = 0; k < len; k++) {
      slides[k].classList.toggle("is-active", k === to);
      slides[k].classList.toggle("is-leaving", !first && k === from && k !== to);
      slides[k].classList.toggle("is-next", k === peek && k !== to && k !== from);
    }
  }

  var MOTION_KEY = "__ffMotion";
  var ITEM_CLASSES = ["ff-aos-in", "ff-m-timed"];

  function toList(nodes) {
    return Array.prototype.slice.call(nodes || []);
  }

  function itemView(el) {
    var holder = el.parentElement && el.parentElement.closest ? el.parentElement.closest("[data-ff-view]") : null;
    return holder ? holder.getAttribute("data-ff-view") : "all";
  }

  function matchesTarget(el, target) {
    if (!el || el.nodeType !== 1 || !target || !target.items) return false;
    if (typeof el.matches === "function" && !el.matches(target.items)) return false;
    return !target.view || itemView(el) === target.view;
  }

  function computed(el) {
    var view = el.ownerDocument && el.ownerDocument.defaultView ? el.ownerDocument.defaultView : global;
    return view.getComputedStyle(el);
  }

  function clearReveal(el) {
    var meta = el[MOTION_KEY];
    if (meta && meta.timer) clearTimeout(meta.timer);
    el.removeAttribute("data-ff-aos");
    el.classList.remove("ff-aos-in");
    el.style.removeProperty("--ff-aos-dur");
    el.style.removeProperty("--ff-aos-delay");
    el.style.removeProperty("--ff-aos-ease");
    el.style.removeProperty("will-change");
  }

  function teardownMotion(root) {
    var st = root && root[MOTION_KEY];
    if (!st) return;
    if (st.io) st.io.disconnect();
    st.observers.forEach(function (mo) { mo.disconnect(); });
    st.cleanups.forEach(function (fn) { fn(); });
    root[MOTION_KEY] = null;
  }

  function writeBoot(cfg, env) {
    try {
      var zones = env.reduced ? [] : BOOT_ZONES.filter(function (id) {
        var z = cfg[id];
        return z && z.reveal !== "none" && (z.trigger === "once" || z.trigger === "on-change");
      });
      if (zones.length) global.localStorage.setItem(BOOT_KEY, zones.join(","));
      else global.localStorage.removeItem(BOOT_KEY);
    } catch (error) {}
  }

  function releaseBoot() {
    var html = global.document && global.document.documentElement;
    if (!html) return;
    BOOT_ZONES.forEach(function (id) { html.classList.remove("ff-m-boot-" + id); });
  }

  // options: { targets, immediate (play without scrolling, admin preview), force (replay played items),
  //            onlyZone (limit force to one zone), observerRoot, boot (sync the early anti-flash cache, storefront only) }
  function applyMotion(root, rawConfig, options) {
    if (!root || typeof root.querySelectorAll !== "function") return null;
    var opts = options || {};
    var cfg = normalizeConfig(rawConfig);
    var env = motionEnv(cfg);
    var targets = opts.targets || SITE_TARGETS;
    var key = JSON.stringify(MOTION_ZONES.map(function (z) { return cfg[z.id]; })) + "|" + env.lowPower;
    var prev = root[MOTION_KEY];
    if (prev && prev.key === key && !opts.force) return prev;
    teardownMotion(root);

    var st = { key: key, cfg: cfg, env: env, targets: targets, io: null, observers: [], cleanups: [], immediate: Boolean(opts.immediate) };
    root[MOTION_KEY] = st;

    function zoneCfg(zoneId) {
      return cfg[zoneId];
    }

    var armQueue = [];
    var playQueue = [];
    var batching = false;

    function flushBatch() {
      var armed = armQueue;
      var playing = playQueue;
      armQueue = [];
      playQueue = [];
      var probe = armed[0] || playing[0];
      if (!probe) return;
      // A single style read commits the hidden state of the whole batch.
      void computed(probe).opacity;
      for (var a = 0; a < armed.length; a++) armed[a].classList.remove("ff-aos-arming");
      for (var p = 0; p < playing.length; p++) startPlay(playing[p]);
    }

    function batch(fn) {
      if (batching) { fn(); return; }
      batching = true;
      try { fn(); } finally {
        batching = false;
        flushBatch();
      }
    }

    function play(el) {
      var meta = el[MOTION_KEY];
      if (!meta || !el.hasAttribute("data-ff-aos")) return;
      if (playQueue.indexOf(el) === -1) playQueue.push(el);
      if (!batching) flushBatch();
    }

    function startPlay(el) {
      var meta = el[MOTION_KEY];
      if (!meta || !el.hasAttribute("data-ff-aos")) return;
      var z = zoneCfg(meta.zone);
      el.style.setProperty("will-change", "opacity, transform");
      el.classList.add("ff-aos-in");
      meta.played = true;
      var total = z.durationMs + meta.delayMs + 120;
      meta.timer = setTimeout(function () {
        clearReveal(el);
      }, total);
    }

    function arm(el) {
      var meta = el[MOTION_KEY];
      var z = zoneCfg(meta.zone);
      var preset = resolveReveal(z.reveal, env);
      clearReveal(el);
      if (preset === "none") return false;
      el.style.setProperty("--ff-aos-dur", z.durationMs + "ms");
      el.style.setProperty("--ff-aos-delay", meta.delayMs + "ms");
      el.style.setProperty("--ff-aos-ease", z.easing);
      // Commit the hidden state without a transition, otherwise play() only reverses a fade-out.
      el.classList.add("ff-aos-arming");
      el.setAttribute("data-ff-aos", preset);
      var queued = playQueue.indexOf(el);
      if (queued !== -1) playQueue.splice(queued, 1);
      armQueue.push(el);
      if (!batching) flushBatch();
      return true;
    }

    function schedule(el) {
      if (st.io) st.io.observe(el);
      else play(el);
    }

    function setup(el, zoneId, index, isChange) {
      var z = zoneCfg(zoneId);
      var meta = el[MOTION_KEY] || {};
      var forced = opts.force && (!opts.onlyZone || opts.onlyZone === zoneId);
      var keepPlayed = meta.played && !forced && !isChange;
      if (meta.timer) clearTimeout(meta.timer);
      el[MOTION_KEY] = meta;
      meta.zone = zoneId;
      meta.delayMs = Math.round(z.delayMs + Math.min(index, 12) * z.staggerMs);
      meta.timer = null;
      el.removeAttribute("data-ff-hover");
      for (var c = 0; c < ITEM_CLASSES.length; c++) el.classList.remove(ITEM_CLASSES[c]);
      el.style.setProperty("--ff-m-trans", z.transitionMs + "ms");
      el.style.setProperty("--ff-m-ease", z.easing);
      el.style.setProperty("--ff-m-delay", z.delayMs + "ms");
      if (z.trigger === "disabled") {
        clearReveal(el);
        return;
      }
      el.classList.add("ff-m-timed");
      if (z.trigger === "on-hover") {
        clearReveal(el);
        var hover = resolveReveal(z.reveal, env);
        if (hover !== "none") el.setAttribute("data-ff-hover", hover);
        return;
      }
      if (keepPlayed || (z.trigger === "once" && isChange)) {
        clearReveal(el);
        return;
      }
      if (arm(el)) schedule(el);
    }

    if (!st.immediate && typeof global.IntersectionObserver === "function") {
      st.io = new global.IntersectionObserver(function (entries) {
        batch(function () { entries.forEach(function (entry) {
          var el = entry.target;
          var meta = el[MOTION_KEY];
          if (!meta) return;
          var trigger = zoneCfg(meta.zone).trigger;
          if (entry.isIntersecting) {
            if (el.hasAttribute("data-ff-aos") && !el.classList.contains("ff-aos-in")) play(el);
            if (trigger === "once") st.io.unobserve(el);
          } else if (trigger === "on-change" && meta.played && entry.intersectionRatio === 0) {
            arm(el);
          }
        }); });
      }, { root: opts.observerRoot || null, threshold: [0, 0.12], rootMargin: "0px 0px -6% 0px" });
    }

    batch(function () { MOTION_ZONES.forEach(function (zone) {
      var target = targets[zone.id];
      if (!target) return;
      var z = zoneCfg(zone.id);
      toList(root.querySelectorAll(target.items)).filter(function (el) {
        return matchesTarget(el, target);
      }).forEach(function (el, index) {
        setup(el, zone.id, index, false);
      });
      if (target.extra) {
        toList(root.querySelectorAll(target.extra)).forEach(function (el) {
          el.classList.toggle("ff-m-timed", z.trigger !== "disabled");
          el.style.setProperty("--ff-m-trans", z.transitionMs + "ms");
          el.style.setProperty("--ff-m-ease", z.easing);
        });
      }
    }); });

    // Re-rendered containers: first fill counts as entry, later fills are "changes".
    var watched = [];
    MOTION_ZONES.forEach(function (zone) {
      var target = targets[zone.id];
      if (!target || !target.watch) return;
      toList(root.querySelectorAll(target.watch)).forEach(function (box) {
        if (watched.indexOf(box) === -1) watched.push(box);
      });
    });
    if (typeof global.MutationObserver === "function") {
      watched.forEach(function (box) {
        var filled = box.children.length > 0;
        var mo = new global.MutationObserver(function (records) {
          var added = [];
          records.forEach(function (rec) {
            toList(rec.addedNodes).forEach(function (node) {
              if (node.nodeType === 1) added.push(node);
            });
          });
          if (!added.length) return;
          var isChange = filled;
          filled = true;
          batch(function () { MOTION_ZONES.forEach(function (zone) {
            var target = targets[zone.id];
            if (!target || !target.watch || !box.matches(target.watch)) return;
            added.filter(function (el) {
              return matchesTarget(el, target);
            }).forEach(function (el, index) {
              setup(el, zone.id, index, isChange);
            });
          }); });
        });
        mo.observe(box, { childList: true });
        st.observers.push(mo);
      });
    }

    function replayOn(el, zoneId) {
      if (!el || zoneCfg(zoneId).trigger !== "on-change") return;
      setup(el, zoneId, 0, true);
    }

    var doc = root.ownerDocument || global.document;
    var win = doc && doc.defaultView ? doc.defaultView : global;
    if (targets.header) {
      var onFav = function () { replayOn(root.querySelector("[data-header-action=\"favorites\"]"), "header"); };
      var onCart = function () { replayOn(root.querySelector("[data-header-action=\"cart\"]"), "header"); };
      win.addEventListener("forma-favorites", onFav);
      win.addEventListener("forma-cart", onCart);
      st.cleanups.push(function () {
        win.removeEventListener("forma-favorites", onFav);
        win.removeEventListener("forma-cart", onCart);
      });
    }
    if (targets.favorites && targets.favorites.pulse) {
      var onPulse = function (event) {
        var btn = event.target && event.target.closest ? event.target.closest(targets.favorites.pulse) : null;
        if (btn && root.contains(btn)) replayOn(btn, "favorites");
      };
      root.addEventListener("click", onPulse);
      st.cleanups.push(function () { root.removeEventListener("click", onPulse); });
    }

    st.replay = replayOn;
    if (opts.boot) {
      writeBoot(cfg, env);
      releaseBoot();
    }
    return st;
  }

  // Replays the reveal of one element (e.g. the active Hero slide caption) if its zone uses on-change.
  function replayMotion(el, zoneId, root) {
    var host = root || (global.document && global.document.documentElement);
    var st = host && host[MOTION_KEY];
    if (st && st.replay) st.replay(el, zoneId);
  }

  function motionZoneCfg(rawConfig, zoneId) {
    return normalizeConfig(rawConfig)[zoneId] || null;
  }

  function emptyZone() {
    return { text: "inherit", image: "inherit", surface: "inherit", background: "inherit" };
  }

  function defaultConfig() {
    var zones = {};
    for (var z = 0; z < ZONES.length; z++) {
      zones[ZONES[z].id] = emptyZone();
    }
    var out = {
      enabled: true,
      preset: "calm",
      mode: "global",
      intensity: 45,
      lowPowerMode: false,
      global: {
        text: "hover-bloom",
        image: "cinema-grade",
        surface: "lift-shadow",
        background: "film-grain"
      },
      zones: zones
    };
    for (var mz = 0; mz < MOTION_ZONES.length; mz++) {
      out[MOTION_ZONES[mz].id] = defaultMotionZone(MOTION_ZONES[mz].id);
    }
    return out;
  }

  function normalizeConfig(raw) {
    var base = defaultConfig();
    var src = raw && typeof raw === "object" ? raw : {};
    var preset = typeof src.preset === "string" && (PRESETS[src.preset] || src.preset === "custom") ? src.preset : base.preset;
    var intensity = Number(src.intensity);
    if (!isFinite(intensity)) intensity = base.intensity;
    intensity = Math.max(0, Math.min(100, Math.round(intensity)));

    var gSrc = src.global && typeof src.global === "object" ? src.global : {};
    var globalCfg = {
      text: validEffectFor("text", gSrc.text, false),
      image: validEffectFor("image", gSrc.image, false),
      surface: validEffectFor("surface", gSrc.surface, false),
      background: validEffectFor("background", gSrc.background, false)
    };

    var zSrc = src.zones && typeof src.zones === "object" ? src.zones : {};
    var zones = {};
    for (var z = 0; z < ZONES.length; z++) {
      var zid = ZONES[z].id;
      var item = zSrc[zid] && typeof zSrc[zid] === "object" ? zSrc[zid] : {};
      zones[zid] = {
        text: validEffectFor("text", item.text, true),
        image: validEffectFor("image", item.image, true),
        surface: validEffectFor("surface", item.surface, true),
        background: validEffectFor("background", item.background, true)
      };
    }

    var out = {
      enabled: src.enabled !== false,
      preset: preset,
      mode: src.mode === "zones" ? "zones" : "global",
      intensity: intensity,
      lowPowerMode: Boolean(src.lowPowerMode),
      global: globalCfg,
      zones: zones
    };
    for (var mz = 0; mz < MOTION_ZONES.length; mz++) {
      out[MOTION_ZONES[mz].id] = normalizeMotionZone(MOTION_ZONES[mz].id, src[MOTION_ZONES[mz].id]);
    }
    return out;
  }

  function resolveZoneSlot(cfg, zoneId, category) {
    if (!cfg || !cfg.enabled || cfg.intensity <= 0) return "none";
    if (cfg.mode === "zones" && cfg.zones && cfg.zones[zoneId]) {
      var v = cfg.zones[zoneId][category];
      if (v && v !== "inherit") return v;
    }
    return (cfg.global && cfg.global[category]) || "none";
  }

  function applyToRoot(rootEl, rawConfig) {
    if (!rootEl || typeof rootEl.querySelectorAll !== "function") return;
    var cfg = normalizeConfig(rawConfig);
    var scale = cfg.enabled ? (cfg.intensity / 100) : 0;

    if (rootEl.style) {
      rootEl.style.setProperty("--ff-fx-intensity", String(scale));
    }
    if (rootEl.classList) {
      rootEl.classList.toggle("ff-fx-enabled", Boolean(cfg.enabled && cfg.intensity > 0));
      rootEl.classList.toggle("ff-fx-low-power", Boolean(cfg.lowPowerMode));
    }

    var zoneEls = rootEl.querySelectorAll("[data-fx-zone]");
    for (var i = 0; i < zoneEls.length; i++) {
      var el = zoneEls[i];
      var zid = el.getAttribute("data-fx-zone");
      for (var c = 0; c < ALL_CLASSES.length; c++) {
        el.classList.remove(ALL_CLASSES[c]);
      }
      if (!cfg.enabled || cfg.intensity <= 0) continue;
      for (var k = 0; k < CATEGORIES.length; k++) {
        var catId = CATEGORIES[k].id;
        var fxId = resolveZoneSlot(cfg, zid, catId);
        var fx = byId(fxId);
        if (!fx) continue;
        if (cfg.lowPowerMode && fx.load === "heavy") continue;
        el.classList.add(fx.cssClass);
      }
    }
  }

  global.FFEffectsCatalog = {
    VERSION: 3,
    CATEGORIES: CATEGORIES,
    CONTRACT_CATEGORY: CONTRACT_CATEGORY,
    ZONES: ZONES,
    EFFECTS: EFFECTS,
    PRESETS: PRESETS,
    LOAD_LABELS: LOAD_LABELS,
    ALL_CLASSES: ALL_CLASSES,
    byId: byId,
    byCategory: byCategory,
    defaultConfig: defaultConfig,
    normalizeConfig: normalizeConfig,
    resolveZoneSlot: resolveZoneSlot,
    applyToRoot: applyToRoot,
    MOTION: {
      ZONES: MOTION_ZONES,
      REVEALS: REVEALS,
      TRIGGERS: TRIGGERS,
      EASINGS: EASINGS,
      CAROUSEL_TRANSITIONS: CAROUSEL_TRANSITIONS,
      CAROUSEL_SPEEDS: CAROUSEL_SPEEDS,
      MASKED_SHAPES: MASKED_SHAPES,
      LIMITS: MOTION_LIMITS,
      QUICK_MS: QUICK_MS,
      QUICK_SECONDS: QUICK_SECONDS,
      SITE_TARGETS: SITE_TARGETS,
      BOOT_KEY: BOOT_KEY
    },
    defaultMotionZone: defaultMotionZone,
    normalizeMotionZone: normalizeMotionZone,
    normalizeEasing: normalizeEasing,
    motionEnv: motionEnv,
    motionZoneCfg: motionZoneCfg,
    resolveReveal: resolveReveal,
    resolveCarouselTransition: resolveCarouselTransition,
    carouselPlan: carouselPlan,
    applyCarouselPlan: applyCarouselPlan,
    carouselGo: carouselGo,
    applyMotion: applyMotion,
    replayMotion: replayMotion
  };
})(typeof window !== "undefined" ? window : globalThis);
