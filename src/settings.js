(function () {
  var DRAFT_KEY = "forma-settings-draft";
  var MODES = ["new", "cheap", "expensive", "selected", "custom"];
  var ALIGNS = ["left", "center", "right"];
  var LAYOUT_LIMITS = {
    titleSize: [32, 96],
    subtitleSize: [14, 32],
    offsetX: [-80, 80],
    offsetY: [-80, 80]
  };
  var LINK_TYPES = ["none", "new", "catalog", "category", "tag", "search", "product", "url", "whatsapp"];
  var BADGE_EFFECTS = ["none", "glow-soft", "glow-neon", "pulse", "shimmer"];
  var QUICK_TAG_TYPES = ["catalog", "collection", "search", "url"];
  var QUICK_TAG_EFFECTS = ["none", "glow-soft", "glow-neon", "pulse", "shimmer", "scale-hover"];
  var QUICK_TAG_DISPLAY_MODES = ["text", "icon-text"];
  var QUICK_TAG_ICON_TYPES = ["none", "sparkles", "flame", "grid", "layers", "star", "tag", "search", "arrow"];
  var QUICK_TAG_STYLE_DEFAULTS = {
    radiusPx: 999,
    textColor: "#9ca3af",
    bgColor: "#121216",
    bgTransparent: false,
    borderColor: "#27272a",
    borderWidthPx: 1,
    effect: "none",
    glowColor: "#a855f7",
    displayMode: "text",
    iconType: "none"
  };
  var VALIGNS = ["top", "center", "bottom"];
  var HERO_BG_MODES = ["default", "solid", "gradient", "image", "sync-carousel"];
  var CATALOG_BG_MODES = ["inherit", "solid", "image"];
  var HERO_OVERLAY_EFFECTS = ["none", "stars", "snow", "rain", "embers", "fog", "dust"];
  var HERO_MEDIA_LAYOUTS = ["default", "full-top", "full-bottom", "full-bleed"];
  var HERO_TITLE_PLACEMENTS = ["left", "right", "above", "below", "overlay"];
  var HERO_MEDIA_SOURCES = ["carousel", "custom"];
  var HERO_ENTRANCE_PRESETS = ["none", "fade-up", "slide-from-sides", "zoom-reveal", "stagger-rise"];
  var CAROUSEL_SHAPES = ["square", "rounded", "circle", "arch", "hexagon", "card"];
  var THEME_KEYS = {
    night: "night",
    base: "base",
    panel: "panel",
    panelHi: "panel-hi",
    ink: "ink",
    mute: "mute",
    accent: "accent",
    accentSoft: "accent-soft",
    forge: "forge",
    forgeAmber: "forge-amber",
    statusSuccess: "status-success"
  };
  var THEME_CSS_ALIASES = {
    night: "--bg-dark",
    base: "--bg-main",
    panel: "--bg-card",
    panelHi: "--bg-input",
    ink: "--text-main",
    mute: "--text-muted",
    accent: "--accent",
    forge: "--accent-forge",
    accentSoft: "--accent-glow",
    statusSuccess: "--status-success"
  };
  var THEME_KEY_ALIASES = {
    night: "bgDark",
    base: "bgMain",
    panel: "bgCard",
    panelHi: "bgInput",
    ink: "textMain",
    mute: "textMuted",
    accent: "accent",
    forge: "accentForge",
    accentSoft: "accentGlow",
    statusSuccess: "statusSuccess"
  };
  var THEME_CACHE_KEY = "ff-theme-cache";
  // Stock colors of the original purple palette: elements saved with them follow the active theme.
  var THEME_STOCK_COLORS = {
    "#a855f7": "var(--accent)",
    "#c084fc": "var(--accent-soft)",
    "#121216": "var(--panel)",
    "#18181d": "var(--panel-hi)",
    "#18181f": "var(--panel-hi)",
    "#09090b": "var(--base)",
    "#07070a": "var(--night)",
    "#f4f4f5": "var(--ink)",
    "#9ca3af": "var(--mute)",
    "#2a183d": "color-mix(in srgb, var(--accent) 18%, var(--panel))",
    "#1a0b2e": "color-mix(in srgb, var(--accent) 14%, var(--night))"
  };
  var MAX_PILLS = 12;
  var MAX_SLIDES = 10;
  var MAX_MENU_ITEMS = 12;
  var MAX_COLLECTIONS = 30;
  var MAX_FILTER_BUTTONS = 20;

  var FILTER_DISPLAY_MODES = ["text-icon", "icon-text", "text-only", "icon-only"];
  var FILTER_EFFECTS = ["none", "glow-soft", "glow-neon", "gradient", "pulse", "shimmer", "scale-hover"];
  var FILTER_ICON_SCALE = [100, 220];
  var FILTER_ICON_OFFSET = [-50, 50];
  var FILTER_BTN_DEFAULTS = {
    radiusPx: 999,
    displayMode: "text-only",
    icon: "none",
    iconUrl: "",
    iconScale: 100,
    iconOffsetX: 0,
    iconOffsetY: 0,
    iconFit: "cover",
    textColor: "#9ca3af",
    bgColor: "#121216",
    transparentBg: false,
    borderColor: "#27272a",
    borderWidth: 1,
    activeTextColor: "#c084fc",
    activeBgColor: "#2a183d",
    activeBorderColor: "#a855f7",
    activeGlowColor: "#a855f7",
    effect: "none",
    glowColor: "#a855f7"
  };

  var DEFAULTS = {
    version: 1,
    currency: "₪",
    hero: {
      badge: {
        visible: true,
        textMode: "auto",
        customText: "",
        textColor: "#9ca3af",
        bgColor: "#121216",
        borderColor: "#27272a",
        dotColor: "#f97316",
        effect: "none"
      },
      title: {
        part1Text: "Кузнеца",
        part1Color: "#f4f4f5",
        part2Text: "3D-печати",
        part2Color: "#c084fc",
        fontSizePx: 92,
        offsetXpx: 0,
        offsetYpx: 0
      },
      subtitle: {
        visible: true,
        text: "Готовые 3D-модели для заказа",
        color: "#9ca3af",
        fontSizePx: 20,
        offsetXpx: 0,
        offsetYpx: 0
      },
      search: {
        visible: true,
        placeholder: "Найти модель или номер",
        buttonColor: "#a855f7",
        glowColor: "#a855f7"
      },
      quickTags: [
        { id: "tag-new", label: "Новинки", targetType: "catalog", value: "", visible: true },
        { id: "tag-figures", label: "Фигуры", targetType: "search", value: "Фигуры", visible: true },
        { id: "tag-decor", label: "Декор", targetType: "search", value: "Декор", visible: true }
      ],
      layout: {
        titleSize: 92,
        subtitleSize: 20,
        offsetX: 0,
        offsetY: 0,
        align: "left",
        textAlign: "left",
        verticalAlign: "center",
        offsetYpx: 0
      },
      maxWidthPx: 0,
      mediaLayout: "default",
      titlePlacement: "left",
      media: {
        source: "carousel",
        imageUrl: ""
      },
      entrance: {
        preset: "none",
        durationMs: 700,
        delayMs: 80
      },
      background: {
        mode: "default",
        color: "#09090b",
        gradientFrom: "#1a0b2e",
        gradientTo: "#07070a",
        gradientAngle: 135,
        imageUrl: "",
        blurPx: 24,
        overlayOpacity: 55,
        overlayColor: "#07070a",
        showStars: true,
        showGlow: true,
        starsEnabled: true,
        purpleGlow: true,
        overlayEffect: "none",
        overlayIntensity: 65
      }
    },
    carousel: {
      shape: "rounded",
      radiusPx: 32,
      sizePct: 100,
      sizeDesktopPct: 100,
      sizeMobilePct: 100,
      borderWidthPx: 0,
      borderColor: "#a855f7",
      glowSizePx: 0,
      glowColor: "#a855f7",
      softEdges: true,
      autoFitShape: true,
      imageFit: "contain-blur",
      imageScale: 100,
      imageOffsetX: 0,
      imageOffsetY: 0,
      mediaScale: 100,
      mediaOffsetX: 0,
      mediaOffsetY: 0,
      showPrice: true,
      showFilename: true,
      showBadge: true
    },
    theme: {
      preset: "violet-night",
      winterDecor: false,
      colors: {
        night: "#07070a",
        base: "#09090b",
        panel: "#121216",
        panelHi: "#18181d",
        ink: "#f4f4f5",
        mute: "#9ca3af",
        accent: "#a855f7",
        accentSoft: "#c084fc",
        forge: "#f97316",
        forgeAmber: "#f59e0b",
        statusSuccess: "#22c55e"
      }
    },
    slider: {
      mode: "new",
      count: 5,
      selected: [],
      slides: [],
      autoplay: true,
      interval: 5
    },
    whatsapp: {
      phone: "972503318586",
      chatUrl: ""
    },
    header: {
      logoUrl: "assets/logo.jpg",
      brandPart1Text: "Fearless",
      brandPart1Color: "#ffffff",
      brandPart2Text: "Forge",
      brandPart2Color: "#ff6a00",
      mobileLogoSizePx: 30,
      mobileBrandSizePx: 14,
      mobileIconGapPx: 6,
      menuGapPx: 14,
      menuItems: [
        { label: "Каталог", url: "catalog.html", visible: true }
      ],
      actions: {
        favorites: {
          visible: true,
          displayMode: "icon-only",
          label: "Избранное",
          customIcon: "",
          iconSize: 20,
          fontSize: 14,
          height: 44,
          paddingX: 12,
          paddingY: 8,
          square: true,
          transparentBg: false,
          noBorder: false,
          borderWidth: 1,
          borderRadius: 12,
          borderColor: "#27272a",
          iconColor: "#9ca3af",
          textColor: "#f4f4f5",
          bgColor: "#121216",
          hoverColor: "#a855f7"
        },
        cart: {
          visible: true,
          displayMode: "icon-text",
          label: "Корзина",
          customIcon: "",
          iconSize: 18,
          fontSize: 14,
          height: 44,
          paddingX: 14,
          paddingY: 8,
          square: false,
          transparentBg: false,
          noBorder: true,
          borderWidth: 1,
          borderRadius: 12,
          borderColor: "#a855f7",
          iconColor: "#07070a",
          textColor: "#07070a",
          bgColor: "#f4f4f5",
          hoverColor: "#c084fc"
        },
        whatsapp: {
          visible: true,
          displayMode: "icon-text",
          label: "WhatsApp",
          customIcon: "",
          iconSize: 18,
          fontSize: 14,
          height: 44,
          paddingX: 12,
          paddingY: 8,
          square: false,
          transparentBg: false,
          noBorder: false,
          borderWidth: 1,
          borderRadius: 12,
          borderColor: "#22c55e",
          iconColor: "#22c55e",
          textColor: "#22c55e",
          bgColor: "#0d2618",
          hoverColor: "#22c55e"
        }
      }
    },
    collectionsTitle: "Коллекции",
    collectionsSubtitle: "Модели, собранные по коллекциям",
    collectionsGrid: { desktop: 3, mobile: 1, uniformAspect: "" },
    collections: [],
    homeShowcase: {
      desktopCount: 15,
      mobileCount: 6,
      rotationDays: 3,
      rotationSeed: 0
    },
    homeCta: {
      enabled: true,
      title: "Заказ в WhatsApp",
      text: "Соберите корзину и отправьте заявку в WhatsApp одной кнопкой — номера моделей и сумма подставятся сами. Регистрация не нужна, оплаты на сайте нет.",
      buttonText: "Выбрать модель",
      buttonUrl: "catalog.html",
      openInNewTab: false
    },
    catalog: {
      showFilters: true,
      gapPx: 8,
      animate: true,
      fontSizePx: 14,
      heightPx: 38,
      paddingY: 8,
      paddingX: 16,
      filterButtons: [
        { id: "flt-all", label: "Все", filterCategory: "all", visible: true, order: 0 },
        { id: "flt-figures", label: "Фигуры", filterCategory: "figures", visible: true, order: 1 },
        { id: "flt-toys", label: "Игрушки", filterCategory: "toys", visible: true, order: 2 }
      ]
    },
    holidayPromo: {
      enabled: false,
      title: "",
      scope: "all",
      categories: [],
      collections: [],
      percent: {
        enabled: false,
        value: 10
      },
      bulk: {
        enabled: false,
        mode: "percent_from_n",
        minQty: 3,
        percent: 15,
        buyQty: 2,
        freeQty: 1
      },
      combineMode: "best",
      showBadge: true,
      timerEnabled: false,
      endsAt: ""
    },
    catalogBackground: {
      mode: "inherit",
      color: "#09090b",
      imageUrl: "",
      overlayOpacity: 55,
      overlayColor: "#07070a",
      disablePattern: false
    }
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function text(value, max, fallback) {
    if (typeof value !== "string") return fallback == null ? "" : fallback;
    return value.replace(/\s+/g, " ").trim().slice(0, max);
  }

  function clamp(value, min, max, fallback) {
    var n = Math.round(Number(value));
    if (!isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function safeDataImage(value) {
    var raw = String(value || "");
    return /^data:image\/(?:webp|png|jpeg|gif);base64,[a-z0-9+/=]+$/i.test(raw) ? raw : "";
  }

  function safeImage(value) {
    return safeDataImage(value) || Forma.safeImageUrl(value);
  }

  function safeVideo(value) {
    var raw = String(value || "").trim();
    if (!raw || raw.indexOf("..") !== -1) return "";
    if (/^assets\/[a-z0-9/_-]+\.(?:mp4|webm)$/i.test(raw)) return raw;
    try {
      var url = new URL(raw);
      return url.protocol === "https:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function safeHref(value) {
    var raw = String(value || "").trim();
    if (!raw) return "";
    try {
      var url = new URL(raw, location.href);
      if (url.origin === location.origin && /^[a-z0-9_./?=&%#:+-]+$/i.test(raw) && !/^[a-z]+:/i.test(raw)) return raw;
      if (url.protocol === "https:") return url.href;
    } catch (error) {
      return "";
    }
    return "";
  }

  function normalizeLink(source) {
    var type = LINK_TYPES.indexOf(source && source.linkType) !== -1 ? source.linkType : "none";
    return { linkType: type, linkValue: text(source && source.linkValue, 500) };
  }

  function normalizePill(source) {
    var pill = normalizeLink(source);
    pill.label = text(source && source.label, 40);
    return pill;
  }

  function normalizeSlide(source) {
    var slide = normalizeLink(source);
    slide.badge = text(source && source.badge, 24);
    slide.title = text(source && source.title, 80);
    slide.caption = text(source && source.caption, 160);
    slide.button = text(source && source.button, 24);
    slide.image = safeImage(source && source.image);
    slide.video = safeVideo(source && source.video);
    slide.newTab = typeof (source && source.newTab) === "boolean"
      ? source.newTab
      : slide.linkType === "url" || slide.linkType === "whatsapp";
    return slide;
  }

  function normalizeLayout(source) {
    var data = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.hero.layout;
    var layout = {};
    Object.keys(LAYOUT_LIMITS).forEach(function (key) {
      layout[key] = clamp(data[key], LAYOUT_LIMITS[key][0], LAYOUT_LIMITS[key][1], base[key]);
    });
    var textAlign = ALIGNS.indexOf(data.textAlign) !== -1
      ? data.textAlign
      : (ALIGNS.indexOf(data.align) !== -1 ? data.align : base.align);
    layout.align = textAlign;
    layout.textAlign = textAlign;
    layout.verticalAlign = VALIGNS.indexOf(data.verticalAlign) !== -1 ? data.verticalAlign : base.verticalAlign;
    layout.offsetYpx = clamp(data.offsetYpx, -240, 240, base.offsetYpx);
    return layout;
  }

  function normalizeHeroBackground(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.hero.background;
    var starsEnabled = typeof s.starsEnabled === "boolean"
      ? s.starsEnabled
      : (typeof s.showStars === "boolean" ? s.showStars : base.starsEnabled);
    var purpleGlow = typeof s.purpleGlow === "boolean"
      ? s.purpleGlow
      : (typeof s.showGlow === "boolean" ? s.showGlow : base.purpleGlow);
    var overlayEffect = HERO_OVERLAY_EFFECTS.indexOf(s.overlayEffect) !== -1 ? s.overlayEffect : base.overlayEffect;
    var overlayIntensity = clamp(s.overlayIntensity, 0, 100, base.overlayIntensity);
    return {
      mode: HERO_BG_MODES.indexOf(s.mode) !== -1 ? s.mode : base.mode,
      color: color(s.color, base.color),
      gradientFrom: color(s.gradientFrom, base.gradientFrom),
      gradientTo: color(s.gradientTo, base.gradientTo),
      gradientAngle: clamp(s.gradientAngle, 0, 360, base.gradientAngle),
      imageUrl: safeImage(s.imageUrl),
      blurPx: clamp(s.blurPx, 0, 60, base.blurPx),
      overlayOpacity: clamp(s.overlayOpacity, 0, 95, base.overlayOpacity),
      overlayColor: color(s.overlayColor, base.overlayColor),
      showStars: starsEnabled,
      showGlow: purpleGlow,
      starsEnabled: starsEnabled,
      purpleGlow: purpleGlow,
      overlayEffect: overlayEffect,
      overlayIntensity: overlayIntensity
    };
  }

  var CAROUSEL_FITS = ["contain-blur", "contain", "cover"];

  function normalizeCarousel(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.carousel;
    var imageFit = CAROUSEL_FITS.indexOf(s.imageFit) !== -1 ? s.imageFit : base.imageFit;
    var rawScale = s.imageScale !== undefined ? s.imageScale : s.mediaScale;
    var rawX = s.imageOffsetX !== undefined ? s.imageOffsetX : s.mediaOffsetX;
    var rawY = s.imageOffsetY !== undefined ? s.imageOffsetY : s.mediaOffsetY;
    var imageScale = clamp(rawScale, 50, 200, base.imageScale);
    var imageOffsetX = clamp(rawX, -50, 50, base.imageOffsetX);
    var imageOffsetY = clamp(rawY, -50, 50, base.imageOffsetY);
    var legacySize = clamp(s.sizePct, 50, 100, base.sizePct);
    var sizeDesktopPct = s.sizeDesktopPct !== undefined ? clamp(s.sizeDesktopPct, 50, 100, base.sizeDesktopPct) : legacySize;
    var sizeMobilePct = s.sizeMobilePct !== undefined ? clamp(s.sizeMobilePct, 50, 100, base.sizeMobilePct) : legacySize;
    return {
      shape: CAROUSEL_SHAPES.indexOf(s.shape) !== -1 ? s.shape : base.shape,
      radiusPx: clamp(s.radiusPx, 0, 240, base.radiusPx),
      sizePct: sizeDesktopPct,
      sizeDesktopPct: sizeDesktopPct,
      sizeMobilePct: sizeMobilePct,
      borderWidthPx: clamp(s.borderWidthPx, 0, 16, base.borderWidthPx),
      borderColor: color(s.borderColor, base.borderColor),
      glowSizePx: clamp(s.glowSizePx, 0, 80, base.glowSizePx),
      glowColor: color(s.glowColor, base.glowColor),
      softEdges: typeof s.softEdges === "boolean" ? s.softEdges : base.softEdges,
      autoFitShape: typeof s.autoFitShape === "boolean" ? s.autoFitShape : base.autoFitShape,
      imageFit: imageFit,
      imageScale: imageScale,
      imageOffsetX: imageOffsetX,
      imageOffsetY: imageOffsetY,
      mediaScale: imageScale,
      mediaOffsetX: imageOffsetX,
      mediaOffsetY: imageOffsetY,
      showPrice: typeof s.showPrice === "boolean" ? s.showPrice : base.showPrice,
      showFilename: typeof s.showFilename === "boolean" ? s.showFilename : base.showFilename,
      showBadge: typeof s.showBadge === "boolean" ? s.showBadge : base.showBadge
    };
  }

  function normalizeTheme(source) {
    var s = source && typeof source === "object" ? source : {};
    var c = s.colors && typeof s.colors === "object" ? s.colors : {};
    var base = DEFAULTS.theme;
    var colors = {};
    Object.keys(THEME_KEYS).forEach(function (key) {
      var alias = THEME_KEY_ALIASES[key];
      var val = c[key] !== undefined ? c[key] : (alias ? c[alias] : undefined);
      colors[key] = color(val, base.colors[key]);
    });
    return {
      preset: text(s.preset, 40, base.preset) || base.preset,
      winterDecor: Boolean(s.winterDecor),
      colors: colors
    };
  }

  var winterSnowState = null;
  var winterSnowEnabled = false;

  function syncWinterSnowfall(enabled) {
    if (typeof document === "undefined") return;
    winterSnowEnabled = Boolean(enabled);
    if (!winterSnowEnabled) {
      if (winterSnowState) {
        if (winterSnowState.raf) cancelAnimationFrame(winterSnowState.raf);
        if (winterSnowState.onVis) document.removeEventListener("visibilitychange", winterSnowState.onVis);
        if (winterSnowState.onResize) window.removeEventListener("resize", winterSnowState.onResize);
        if (winterSnowState.resizeTimer) clearTimeout(winterSnowState.resizeTimer);
        if (winterSnowState.canvas && winterSnowState.canvas.parentNode) {
          winterSnowState.canvas.parentNode.removeChild(winterSnowState.canvas);
        }
        winterSnowState = null;
      }
      var staleCanvas = document.getElementById("ff-winter-snow");
      if (staleCanvas && staleCanvas.parentNode) {
        staleCanvas.parentNode.removeChild(staleCanvas);
      }
      return;
    }
    if (winterSnowState) return;
    function mountSnow() {
      if (!winterSnowEnabled || winterSnowState || !document.body) return;
      var canvas = document.getElementById("ff-winter-snow");
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = "ff-winter-snow";
        canvas.className = "ff-winter-snow";
        canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas);
      }
      var ctx = canvas.getContext("2d");
      if (!ctx) return;
      var st = { canvas: canvas, ctx: ctx, w: 0, h: 0, flakes: [], raf: 0, last: 0 };
      function buildFlakes() {
        var w = st.w, h = st.h;
        var count = w < 640 ? 24 : (w < 1024 ? 36 : 48);
        var list = [];
        for (var i = 0; i < count; i++) {
          list.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1.2 + Math.random() * 2.4,
            vy: 20 + Math.random() * 34,
            drift: 8 + Math.random() * 18,
            phase: Math.random() * Math.PI * 2,
            freq: 0.4 + Math.random() * 0.9,
            alpha: 0.35 + Math.random() * 0.5
          });
        }
        st.flakes = list;
      }
      function resize() {
        var w = Math.max(1, window.innerWidth || 1);
        var h = Math.max(1, window.innerHeight || 1);
        var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        // Mobile address-bar show/hide only nudges the height; keep the current flakes.
        if (st.flakes.length && w === st.w && dpr === st.dpr && Math.abs(h - st.h) < 160) return;
        st.w = w; st.h = h; st.dpr = dpr;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildFlakes();
      }
      function draw(dt, sec) {
        ctx.clearRect(0, 0, st.w, st.h);
        for (var i = 0; i < st.flakes.length; i++) {
          var f = st.flakes[i];
          f.y += f.vy * dt;
          f.x += Math.sin(sec * f.freq + f.phase) * f.drift * dt;
          if (f.y > st.h + 8) { f.y = -8; f.x = Math.random() * st.w; }
          if (f.x < -8) f.x = st.w + 8;
          if (f.x > st.w + 8) f.x = -8;
          ctx.fillStyle = "rgba(232,244,255," + f.alpha.toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      function start() {
        if (st.raf) cancelAnimationFrame(st.raf);
        st.raf = 0;
        if (document.hidden) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          draw(0, 0);
          return;
        }
        st.last = performance.now();
        function tick(now) {
          st.raf = 0;
          if (!winterSnowState || document.hidden) return;
          var dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
          st.last = now;
          draw(dt, now / 1000);
          st.raf = requestAnimationFrame(tick);
        }
        st.raf = requestAnimationFrame(tick);
      }
      st.onVis = function () {
        if (document.hidden) { if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } }
        else start();
      };
      st.onResize = function () {
        clearTimeout(st.resizeTimer);
        st.resizeTimer = setTimeout(function () {
          if (winterSnowState !== st) return;
          var prevW = st.w, prevH = st.h, prevDpr = st.dpr;
          resize();
          if ((prevW !== st.w || prevH !== st.h || prevDpr !== st.dpr) && !st.raf && !document.hidden) draw(0, 0);
        }, 180);
      };
      document.addEventListener("visibilitychange", st.onVis);
      window.addEventListener("resize", st.onResize);
      winterSnowState = st;
      resize();
      start();
    }
    if (document.body) mountSnow();
    else document.addEventListener("DOMContentLoaded", mountSnow, { once: true });
  }

  function themeColor(value, fallback) {
    var v = typeof value === "string" ? value.trim() : "";
    if (!v) v = fallback || "";
    return THEME_STOCK_COLORS[v.toLowerCase()] || v;
  }

  function hexToChannels(hex) {
    var n = parseInt(String(hex).slice(1), 16);
    return ((n >> 16) & 255) + " " + ((n >> 8) & 255) + " " + (n & 255);
  }

  function applyTheme(source) {
    var theme = normalizeTheme(source);
    var root = document.documentElement;
    var cache = {};
    Object.keys(THEME_KEYS).forEach(function (key) {
      var name = THEME_KEYS[key];
      var hex = theme.colors[key];
      cache["--" + name] = hex;
      cache["--ff-" + name + "-rgb"] = hexToChannels(hex);
      if (THEME_CSS_ALIASES[key]) {
        cache[THEME_CSS_ALIASES[key]] = hex;
      }
    });
    var cssLines = [];
    Object.keys(cache).forEach(function (name) {
      root.style.setProperty(name, cache[name]);
      cssLines.push(name + ":" + cache[name] + ";");
    });
    if (document.head) {
      var styleEl = document.getElementById("ff-theme-runtime");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "ff-theme-runtime";
      }
      styleEl.textContent = ":root{" + cssLines.join("") + "}";
      document.head.appendChild(styleEl);
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.colors.night);
    root.classList.toggle("theme-winter", Boolean(theme.winterDecor));
    syncWinterSnowfall(Boolean(theme.winterDecor));
    try {
      window.dispatchEvent(new CustomEvent("ff:theme-change", { detail: theme }));
    } catch (error) {}
    try { localStorage.setItem(THEME_CACHE_KEY, JSON.stringify(cache)); } catch (error) {}
    return theme;
  }

  function color(value, fallback) {
    var raw = String(value || "").trim();
    return /^#[0-9a-f]{6}$/i.test(raw) ? raw.toLowerCase() : fallback;
  }

  var MENU_SHAPES = ["text", "rounded", "pill"];
  var MENU_EFFECTS = ["none", "glow", "neon", "pulse", "scale"];
  var MENU_DISPLAY_MODES = ["text", "icon-text", "icon-only"];
  var MENU_ICON_TYPES = ["none", "home", "grid", "layers", "cart", "phone", "sparkles", "custom"];

  function normalizeMenuItem(source, index) {
    var s = source && typeof source === "object" ? source : {};
    var shape = MENU_SHAPES.indexOf(s.shape) !== -1 ? s.shape : "text";
    var effect = MENU_EFFECTS.indexOf(s.effect) !== -1 ? s.effect : "none";
    var bgTransparent = typeof s.bgTransparent === "boolean"
      ? s.bgTransparent
      : (typeof s.transparentBg === "boolean"
        ? s.transparentBg
        : (typeof s.transparent === "boolean"
          ? s.transparent
          : (typeof s.noBg === "boolean" ? s.noBg : true)));
    var radiusPx = clamp(s.radiusPx, 0, 999, shape === "pill" ? 999 : 12);
    var iconType = MENU_ICON_TYPES.indexOf(s.iconType) !== -1 ? s.iconType : "none";
    var iconUrl = safeImage(s.iconUrl);
    if (iconType === "custom" && !iconUrl) iconType = "none";
    return {
      id: String(s.id || "").trim().replace(/[^\w:-]/g, "").slice(0, 40) || ("mi-" + (index || 0)),
      label: text(s.label, 40),
      url: safeHref(s.url),
      visible: !(s.visible === false),
      showDesktop: !(s.showDesktop === false),
      showMobile: !(s.showMobile === false),
      mobileOrder: clamp(s.mobileOrder, 0, 999, index || 0),
      shape: radiusPx >= 999 ? "pill" : (radiusPx > 0 ? "rounded" : "text"),
      radiusPx: radiusPx,
      displayMode: MENU_DISPLAY_MODES.indexOf(s.displayMode) !== -1 ? s.displayMode : "text",
      iconType: iconType,
      iconUrl: iconUrl,
      textColor: color(s.textColor, "#f4f4f5"),
      bgColor: color(s.bgColor, "#18181f"),
      bgTransparent: bgTransparent,
      border: Boolean(s.border),
      borderColor: color(s.borderColor, "#a855f7"),
      effect: effect,
      glowColor: color(s.glowColor, "#a855f7")
    };
  }

  var HEADER_ACTION_MODES = ["icon-text", "text-icon", "text-only", "icon-only"];

  function normalizeCustomIcon(val, fallback) {
    var s = String(val == null ? "" : val).trim();
    if (!s) return "";
    if (/^assets\/[A-Za-z0-9_./-]+\.(png|webp|svg)$/i.test(s) && s.indexOf("..") === -1) return s;
    return fallback || "";
  }

  function normalizeHeaderAction(source, fallback) {
    var s = source && typeof source === "object" ? source : {};
    var d = fallback;
    var mode = HEADER_ACTION_MODES.indexOf(s.displayMode) !== -1 ? s.displayMode : d.displayMode;
    return {
      visible: typeof s.visible === "boolean" ? s.visible : d.visible,
      displayMode: mode,
      label: text(s.label, 30, d.label) || d.label,
      customIcon: normalizeCustomIcon(s.customIcon, d.customIcon || ""),
      iconSize: clamp(s.iconSize, 12, 48, d.iconSize),
      fontSize: clamp(s.fontSize, 10, 24, d.fontSize),
      height: clamp(s.height, 28, 64, d.height),
      paddingX: clamp(s.paddingX, 0, 32, d.paddingX),
      paddingY: clamp(s.paddingY, 0, 24, d.paddingY),
      square: typeof s.square === "boolean" ? s.square : d.square,
      transparentBg: typeof s.transparentBg === "boolean"
        ? s.transparentBg
        : (typeof s.bgTransparent === "boolean"
          ? s.bgTransparent
          : (typeof s.transparent === "boolean"
            ? s.transparent
            : (typeof s.noBg === "boolean" ? s.noBg : d.transparentBg))),
      glowOnHover: typeof s.glowOnHover === "boolean"
        ? s.glowOnHover
        : (typeof s.hoverGlow === "boolean"
          ? s.hoverGlow
          : (typeof s.glow === "boolean" ? s.glow : true)),
      noBorder: typeof s.noBorder === "boolean" ? s.noBorder : d.noBorder,
      borderWidth: clamp(s.borderWidth, 0, 6, d.borderWidth),
      borderRadius: clamp(s.borderRadius, 0, 999, d.borderRadius),
      borderColor: color(s.borderColor, d.borderColor),
      iconColor: color(s.iconColor, d.iconColor),
      textColor: color(s.textColor, d.textColor),
      bgColor: color(s.bgColor, d.bgColor),
      hoverColor: color(s.hoverColor, d.hoverColor)
    };
  }

  function normalizeHeaderActions(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.header.actions;
    return {
      favorites: normalizeHeaderAction(s.favorites, base.favorites),
      cart: normalizeHeaderAction(s.cart, base.cart),
      whatsapp: normalizeHeaderAction(s.whatsapp, base.whatsapp)
    };
  }

  var HEADER_SYS_KEYS = ["favorites", "cart", "whatsapp"];
  var HEADER_MOBILE_MODES = ["burger", "compact", "scroll"];

  function defaultHeaderLayout(items, actions, mobileMode) {
    var sys = HEADER_SYS_KEYS.filter(function (key) { return actions[key].visible; })
      .map(function (key) { return "sys:" + key; });
    var deskTop = items.filter(function (item) { return item.visible && item.showDesktop; })
      .map(function (item) { return item.id; }).concat(sys);
    var mobItems = items.filter(function (item) { return item.visible && item.showMobile; })
      .sort(function (a, b) { return a.mobileOrder - b.mobileOrder; })
      .map(function (item) { return item.id; });
    var mobInTop = mobileMode === "compact" || mobileMode === "scroll";
    return {
      desktop: { top: deskTop, burger: [] },
      mobile: { top: sys.concat(mobInTop ? mobItems : []), burger: mobInTop ? [] : mobItems }
    };
  }

  function normalizeHeaderLayout(source, items, actions, mobileMode) {
    var fallback = defaultHeaderLayout(items, actions, mobileMode);
    var valid = {};
    HEADER_SYS_KEYS.forEach(function (key) { valid["sys:" + key] = true; });
    items.forEach(function (item) { valid[item.id] = true; });
    var data = source && typeof source === "object" ? source : null;
    var result = {};
    ["desktop", "mobile"].forEach(function (device) {
      var dev = data && data[device];
      if (!dev || typeof dev !== "object" || (!Array.isArray(dev.top) && !Array.isArray(dev.burger))) {
        result[device] = fallback[device];
        return;
      }
      var seen = {};
      var clean = function (list) {
        return (Array.isArray(list) ? list : []).map(function (id) {
          return String(id || "").trim();
        }).filter(function (id) {
          if (!id || !valid[id] || seen[id]) return false;
          seen[id] = true;
          return true;
        });
      };
      result[device] = { top: clean(dev.top), burger: clean(dev.burger) };
    });
    return result;
  }

  function normalizeBurgerWhatsapp(source) {
    var s = source && typeof source === "object" ? source : {};
    return {
      showDesktop: s.showDesktop === true,
      showMobile: typeof s.showMobile === "boolean" ? s.showMobile : true,
      label: text(s.label, 60, "WhatsApp: новинки и вопросы") || "WhatsApp: новинки и вопросы",
      url: s.url ? safeHref(s.url) : ""
    };
  }

  var BURGER_ICON_TYPES = ["bars", "morph", "grid", "dots", "custom"];
  var BURGER_SHAPES = ["none", "square", "rounded", "pill", "circle"];
  var BURGER_OPEN_ANIMS = ["none", "morph-x", "rotate", "squeeze"];
  var BURGER_PANEL_WIDTHS = ["edge", "half", "full"];
  var MENU_ANIM_PRESETS = ["fade", "stagger", "right-stagger", "snake", "cards", "curtain"];

  var BURGER_DEFAULTS = {
    iconType: "bars",
    iconUrl: "",
    iconSize: 20,
    widthMode: "fixed",
    widthPx: 44,
    heightPx: 44,
    shape: "rounded",
    iconColor: "#f4f4f5",
    bgColor: "#121216",
    transparentBg: false,
    borderColor: "#27272a",
    borderWidth: 1,
    glowColor: "#a855f7",
    glowOnHover: true,
    openAnimation: "none",
    panelWidth: "edge"
  };

  var MENU_ANIMATION_DEFAULTS = {
    preset: "fade",
    durationMs: 280,
    staggerMs: 45,
    respectReducedMotion: true
  };

  function normalizeHeaderBurger(source) {
    var s = source && typeof source === "object" ? source : {};
    var d = BURGER_DEFAULTS;
    return {
      iconType: BURGER_ICON_TYPES.indexOf(s.iconType) !== -1 ? s.iconType : d.iconType,
      iconUrl: s.iconUrl ? safeImage(s.iconUrl) : "",
      iconSize: clamp(s.iconSize, 12, 40, d.iconSize),
      widthMode: s.widthMode === "auto" ? "auto" : "fixed",
      widthPx: clamp(s.widthPx, 32, 140, d.widthPx),
      heightPx: clamp(s.heightPx, 32, 72, d.heightPx),
      shape: BURGER_SHAPES.indexOf(s.shape) !== -1 ? s.shape : d.shape,
      iconColor: color(s.iconColor, d.iconColor),
      bgColor: color(s.bgColor, d.bgColor),
      transparentBg: typeof s.transparentBg === "boolean"
        ? s.transparentBg
        : (typeof s.bgTransparent === "boolean"
          ? s.bgTransparent
          : (typeof s.transparent === "boolean"
            ? s.transparent
            : (typeof s.noBg === "boolean" ? s.noBg : d.transparentBg))),
      borderColor: color(s.borderColor, d.borderColor),
      borderWidth: clamp(s.borderWidth, 0, 4, d.borderWidth),
      glowColor: color(s.glowColor, d.glowColor),
      glowOnHover: typeof s.glowOnHover === "boolean"
        ? s.glowOnHover
        : (typeof s.hoverGlow === "boolean"
          ? s.hoverGlow
          : (typeof s.glow === "boolean" ? s.glow : d.glowOnHover)),
      openAnimation: BURGER_OPEN_ANIMS.indexOf(s.openAnimation) !== -1 ? s.openAnimation : d.openAnimation,
      panelWidth: BURGER_PANEL_WIDTHS.indexOf(s.panelWidth) !== -1 ? s.panelWidth : d.panelWidth
    };
  }

  function normalizeHeaderMenuAnimation(source) {
    var s = source && typeof source === "object" ? source : {};
    var d = MENU_ANIMATION_DEFAULTS;
    return {
      preset: MENU_ANIM_PRESETS.indexOf(s.preset) !== -1 ? s.preset : d.preset,
      durationMs: clamp(s.durationMs, 180, 600, d.durationMs),
      staggerMs: clamp(s.staggerMs, 20, 90, d.staggerMs),
      respectReducedMotion: typeof s.respectReducedMotion === "boolean" ? s.respectReducedMotion : d.respectReducedMotion
    };
  }

  var HEADER_MOBILE_ANCHORS = ["below", "beside-burger"];
  var HEADER_DESKTOP_ANCHORS = ["left", "center", "right", "spread"];
  var HEADER_VALIGNS = ["center", "flex-start", "flex-end"];

  function normalizeHeaderItems(source, menuItems, menuGapPx) {
    var s = source && typeof source === "object" ? source : {};
    var defOrder = ["brand"]
      .concat(menuItems.map(function (it) { return it.id; }))
      .concat(HEADER_SYS_KEYS.map(function (k) { return "sys:" + k; }))
      .concat(["burger"]);
    var valid = {};
    defOrder.forEach(function (id) { valid[id] = true; });
    var order = [];
    var seen = {};
    if (Array.isArray(s.order)) {
      s.order.forEach(function (id) {
        var k = String(id || "").trim();
        if (!k || !valid[k] || seen[k]) return;
        seen[k] = true;
        order.push(k);
      });
    }
    defOrder.forEach(function (id) {
      if (seen[id]) return;
      seen[id] = true;
      var burgerIdx = id !== "burger" ? order.indexOf("burger") : -1;
      if (burgerIdx !== -1) order.splice(burgerIdx, 0, id);
      else order.push(id);
    });
    var rawOffsets = s.offsets && typeof s.offsets === "object" ? s.offsets : {};
    var offsets = {};
    defOrder.forEach(function (id) {
      offsets[id] = clamp(rawOffsets[id], -400, 400, 0);
    });
    var defaultGap = typeof menuGapPx === "number" ? menuGapPx : 8;
    return {
      order: order,
      offsets: offsets,
      desktopAnchor: HEADER_DESKTOP_ANCHORS.indexOf(s.desktopAnchor) !== -1 ? s.desktopAnchor : "center",
      mobileAnchor: HEADER_MOBILE_ANCHORS.indexOf(s.mobileAnchor) !== -1 ? s.mobileAnchor : "below",
      mobileSingleRow: typeof s.mobileSingleRow === "boolean" ? s.mobileSingleRow : false,
      iconGapPx: clamp(s.iconGapPx, 0, 48, defaultGap),
      verticalAlign: HEADER_VALIGNS.indexOf(s.verticalAlign) !== -1 ? s.verticalAlign : "center"
    };
  }

  function normalizeHeader(source) {
    var data = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.header;
    var menuItems = Array.isArray(data.menuItems)
      ? data.menuItems.slice(0, MAX_MENU_ITEMS).map(normalizeMenuItem).filter(function (item) {
        return item.label && item.url;
      })
      : clone(base.menuItems).map(normalizeMenuItem);
    var actions = normalizeHeaderActions(data.actions);
    var mobileMode = HEADER_MOBILE_MODES.indexOf(data.mobileMode) !== -1 ? data.mobileMode : "burger";
    var menuGapPx = clamp(data.menuGapPx, 0, 48, base.menuGapPx);
    return {
      logoUrl: safeImage(data.logoUrl) || base.logoUrl,
      brandPart1Text: text(data.brandPart1Text, 30, base.brandPart1Text),
      brandPart1Color: color(data.brandPart1Color, base.brandPart1Color),
      brandPart2Text: text(data.brandPart2Text, 30, base.brandPart2Text),
      brandPart2Color: color(data.brandPart2Color, base.brandPart2Color),
      mobileLogoSizePx: clamp(data.mobileLogoSizePx, 16, 48, base.mobileLogoSizePx),
      mobileBrandSizePx: clamp(data.mobileBrandSizePx, 9, 24, base.mobileBrandSizePx),
      mobileIconGapPx: clamp(data.mobileIconGapPx, 0, 24, base.mobileIconGapPx),
      menuGapPx: menuGapPx,
      mobileMode: mobileMode,
      menuItems: menuItems,
      actions: actions,
      layout: normalizeHeaderLayout(data.layout, menuItems, actions, mobileMode),
      items: normalizeHeaderItems(data.items, menuItems, menuGapPx),
      burgerWhatsapp: normalizeBurgerWhatsapp(data.burgerWhatsapp),
      burger: normalizeHeaderBurger(data.burger),
      menuAnimation: normalizeHeaderMenuAnimation(data.menuAnimation)
    };
  }

  var COLLECTION_ASPECTS = ["4/3", "16/10", "1/1", "4/5", "3/4", "2/3", "auto"];
  var COLLECTION_FITS = ["contain", "cover", "fill", "natural"];
  var COLLECTION_POSITIONS = ["center", "top", "bottom", "left", "right"];

  function normalizeCollectionsGrid(source) {
    var s = source && typeof source === "object" ? source : {};
    var ua = COLLECTION_ASPECTS.indexOf(s.uniformAspect) !== -1 && s.uniformAspect !== "auto" ? s.uniformAspect : "";
    return {
      desktop: clamp(s.desktop, 1, 4, 3),
      mobile: clamp(s.mobile, 1, 3, 1),
      uniformAspect: ua
    };
  }

  function normalizeCollection(source) {
    var s = source && typeof source === "object" ? source : {};
    var rawId = String(s.id || "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
    var cardAspect = COLLECTION_ASPECTS.indexOf(s.cardAspect) !== -1 ? s.cardAspect : "4/3";
    var imageFit = COLLECTION_FITS.indexOf(s.imageFit) !== -1 ? s.imageFit : "contain";
    var objectPosition = COLLECTION_POSITIONS.indexOf(s.objectPosition) !== -1 ? s.objectPosition : "center";
    return {
      id: rawId,
      title: text(s.title, 60),
      description: text(s.description, 160),
      coverUrl: safeImage(s.coverUrl),
      visible: !(s.visible === false),
      showTitle: !(s.showTitle === false),
      showDescription: !(s.showDescription === false),
      showCount: !(s.showCount === false),
      frameless: s.frameless === true,
      cardAspect: cardAspect,
      cardSpan: clamp(s.cardSpan, 1, 4, 1),
      imageFit: imageFit,
      objectPosition: objectPosition,
      imageZoom: clamp(s.imageZoom, 100, 200, 100)
    };
  }

  function normalizeQuickTag(source, idx) {
    var s = source && typeof source === "object" ? source : {};
    var d = QUICK_TAG_STYLE_DEFAULTS;
    var type = QUICK_TAG_TYPES.indexOf(s.targetType) !== -1 ? s.targetType : "catalog";
    var rawId = String(s.id || ("tag-" + (idx + 1))).replace(/[^a-z0-9_-]+/gi, "-").slice(0, 40) || ("tag-" + (idx + 1));
    var iconType = QUICK_TAG_ICON_TYPES.indexOf(s.iconType) !== -1 ? s.iconType : d.iconType;
    var displayMode = QUICK_TAG_DISPLAY_MODES.indexOf(s.displayMode) !== -1 ? s.displayMode : d.displayMode;
    return {
      id: rawId,
      label: text(s.label, 40),
      targetType: type,
      value: text(s.value, 500),
      visible: !(s.visible === false),
      radiusPx: clamp(s.radiusPx, 0, 999, d.radiusPx),
      textColor: color(s.textColor, d.textColor),
      bgColor: color(s.bgColor, d.bgColor),
      bgTransparent: typeof s.bgTransparent === "boolean" ? s.bgTransparent : d.bgTransparent,
      borderColor: color(s.borderColor, d.borderColor),
      borderWidthPx: clamp(s.borderWidthPx, 0, 4, d.borderWidthPx),
      effect: QUICK_TAG_EFFECTS.indexOf(s.effect) !== -1 ? s.effect : d.effect,
      glowColor: color(s.glowColor, d.glowColor),
      displayMode: displayMode,
      iconType: iconType
    };
  }

  function migrateLegacyPills(pills) {
    return pills.slice(0, MAX_PILLS).map(function (p, i) {
      var lt = p && p.linkType;
      var lv = String(p && p.linkValue || "").trim();
      var targetType = "catalog";
      var value = "";
      if (lt === "search") { targetType = "search"; value = lv; }
      else if (lt === "url") { targetType = "url"; value = lv; }
      else if (lt === "category" && lv) { targetType = "search"; value = text(p.label, 40) || lv; }
      return normalizeQuickTag({ id: "tag-" + (i + 1), label: p && p.label, targetType: targetType, value: value, visible: true }, i);
    }).filter(function (t) { return t.label; });
  }

  function normalizeHero(source) {
    var h = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.hero;
    var oldLayout = normalizeLayout(h.layout);
    var b = h.badge && typeof h.badge === "object" ? h.badge : {};
    var t = h.title && typeof h.title === "object" ? h.title : {};
    var sub = h.subtitle && typeof h.subtitle === "object" ? h.subtitle : {};
    var srch = h.search && typeof h.search === "object" ? h.search : {};

    var badgeTextMode = (b.textMode === "auto" || b.textMode === "custom")
      ? b.textMode
      : (h.badgeAuto === false ? "custom" : base.badge.textMode);
    var badgeCustomText = typeof b.customText === "string"
      ? text(b.customText, 80)
      : text(h.badgeText, 80);

    var titlePart1 = typeof t.part1Text === "string"
      ? text(t.part1Text, 60)
      : (typeof h.titleLine1 === "string" ? text(h.titleLine1, 60) : base.title.part1Text);
    var titlePart2 = typeof t.part2Text === "string"
      ? text(t.part2Text, 60)
      : (typeof h.titleLine2 === "string" ? text(h.titleLine2, 60) : base.title.part2Text);

    var subText = typeof sub.text === "string"
      ? text(sub.text, 160)
      : (typeof h.subtitle === "string" ? text(h.subtitle, 160) : base.subtitle.text);

    var searchPh = typeof srch.placeholder === "string"
      ? text(srch.placeholder, 80)
      : (typeof h.searchPlaceholder === "string" ? text(h.searchPlaceholder, 80) : base.search.placeholder);

    var quickTags;
    if (Array.isArray(h.quickTags)) {
      quickTags = h.quickTags.slice(0, MAX_PILLS).map(normalizeQuickTag);
    } else if (Array.isArray(h.pills)) {
      quickTags = migrateLegacyPills(h.pills);
    } else {
      quickTags = clone(base.quickTags);
    }

    return {
      badge: {
        visible: typeof b.visible === "boolean" ? b.visible : base.badge.visible,
        textMode: badgeTextMode,
        customText: badgeCustomText,
        textColor: color(b.textColor, base.badge.textColor),
        bgColor: color(b.bgColor, base.badge.bgColor),
        borderColor: color(b.borderColor, base.badge.borderColor),
        dotColor: color(b.dotColor, base.badge.dotColor),
        effect: BADGE_EFFECTS.indexOf(b.effect) !== -1 ? b.effect : base.badge.effect
      },
      title: {
        part1Text: titlePart1,
        part1Color: color(t.part1Color, base.title.part1Color),
        part2Text: titlePart2,
        part2Color: color(t.part2Color, base.title.part2Color),
        fontSizePx: clamp(t.fontSizePx, 32, 96, oldLayout.titleSize),
        offsetXpx: clamp(t.offsetXpx, -80, 80, clamp(oldLayout.offsetX, -80, 80, 0)),
        offsetYpx: clamp(t.offsetYpx, -80, 80, clamp(oldLayout.offsetY, -80, 80, 0))
      },
      subtitle: {
        visible: typeof sub.visible === "boolean" ? sub.visible : base.subtitle.visible,
        text: subText,
        color: color(sub.color, base.subtitle.color),
        fontSizePx: clamp(sub.fontSizePx, 14, 32, oldLayout.subtitleSize),
        offsetXpx: clamp(sub.offsetXpx, -80, 80, 0),
        offsetYpx: clamp(sub.offsetYpx, -80, 80, 0)
      },
      search: {
        visible: typeof srch.visible === "boolean" ? srch.visible : base.search.visible,
        placeholder: searchPh,
        buttonColor: color(srch.buttonColor, base.search.buttonColor),
        glowColor: color(srch.glowColor, base.search.glowColor)
      },
      quickTags: quickTags,
      layout: oldLayout,
      maxWidthPx: Number(h.maxWidthPx) > 0 ? clamp(h.maxWidthPx, 960, 2400, 0) : 0,
      mediaLayout: HERO_MEDIA_LAYOUTS.indexOf(h.mediaLayout) !== -1 ? h.mediaLayout : base.mediaLayout,
      titlePlacement: HERO_TITLE_PLACEMENTS.indexOf(h.titlePlacement) !== -1
        ? h.titlePlacement
        : (HERO_TITLE_PLACEMENTS.indexOf(h.titlePosition) !== -1 ? h.titlePosition : base.titlePlacement),
      media: {
        source: h.media && HERO_MEDIA_SOURCES.indexOf(h.media.source) !== -1 ? h.media.source : base.media.source,
        imageUrl: h.media && typeof h.media.imageUrl === "string" ? safeImage(h.media.imageUrl) : ""
      },
      entrance: {
        preset: h.entrance && HERO_ENTRANCE_PRESETS.indexOf(h.entrance.preset) !== -1 ? h.entrance.preset : base.entrance.preset,
        durationMs: h.entrance ? clamp(h.entrance.durationMs, 200, 2000, base.entrance.durationMs) : base.entrance.durationMs,
        delayMs: h.entrance ? clamp(h.entrance.delayMs, 0, 1200, base.entrance.delayMs) : base.entrance.delayMs
      },
      background: normalizeHeroBackground(h.background)
    };
  }

  function resolveQuickTagHref(tag) {
    if (!tag || typeof tag !== "object") return "";
    var val = String(tag.value || "").trim();
    switch (tag.targetType) {
      case "catalog": return "catalog.html";
      case "collection": return val ? "catalog.html?collection=" + encodeURIComponent(val) : "catalog.html";
      case "search": return val ? "catalog.html?q=" + encodeURIComponent(val) : "catalog.html";
      case "url": return safeHref(val);
      default: return "catalog.html";
    }
  }

  function resolveFilterCategory(s) {
    var direct = text(s.filterCategory, 120);
    if (direct) {
      var dLow = direct.toLowerCase();
      return (dLow === "all" || dLow === "все") ? "all" : direct;
    }
    var catalogCat = text(s.catalogCategory, 120);
    if (catalogCat && catalogCat.toLowerCase() !== "all" && catalogCat.toLowerCase() !== "все") {
      return catalogCat;
    }
    var catVal = text(s.category, 120);
    if (catVal && catVal.toLowerCase() !== "all" && catVal.toLowerCase() !== "все") {
      return catVal;
    }
    var rawFt = String(s.filterType || "all").trim().toLowerCase();
    var rawFv = text(s.filterValue, 120);
    if (rawFv && rawFt !== "all" && rawFt !== "new") {
      var fvLow = rawFv.toLowerCase();
      if (fvLow !== "all" && fvLow !== "все" && fvLow !== "новинки" && fvLow !== "new") {
        return rawFv;
      }
    }
    return "all";
  }

  function normalizeFilterButton(source, idx) {
    var s = source && typeof source === "object" ? source : {};
    var d = FILTER_BTN_DEFAULTS;
    var rawId = String(s.id || ("flt-" + (idx + 1))).replace(/[^a-z0-9_-]+/gi, "-").slice(0, 40) || ("flt-" + (idx + 1));
    var rawIcon = String(s.icon || s.iconType || "").toLowerCase();
    var icon = /^[a-z0-9-]{1,24}$/.test(rawIcon) ? rawIcon : d.icon;
    var iconUrl = safeImage(s.iconUrl);
    if (icon === "custom" && !iconUrl) icon = "none";
    var rawMode = s.displayMode === "text" ? "text-only" : s.displayMode;
    var displayMode = FILTER_DISPLAY_MODES.indexOf(rawMode) !== -1 ? rawMode : d.displayMode;
    var filterCategory = resolveFilterCategory(s);
    var filterSubcategory = filterCategory === "all" ? "" : text(s.filterSubcategory, 60);
    return {
      id: rawId,
      label: text(s.label, 40),
      filterCategory: filterCategory,
      filterSubcategory: filterSubcategory,
      visible: !(s.visible === false),
      order: clamp(s.order, 0, 999, idx),
      radiusPx: clamp(s.radiusPx, 0, 999, d.radiusPx),
      displayMode: displayMode,
      icon: icon,
      iconUrl: icon === "custom" ? iconUrl : "",
      iconScale: clamp(s.iconScale, FILTER_ICON_SCALE[0], FILTER_ICON_SCALE[1], d.iconScale),
      iconOffsetX: clamp(s.iconOffsetX, FILTER_ICON_OFFSET[0], FILTER_ICON_OFFSET[1], d.iconOffsetX),
      iconOffsetY: clamp(s.iconOffsetY, FILTER_ICON_OFFSET[0], FILTER_ICON_OFFSET[1], d.iconOffsetY),
      iconFit: s.iconFit === "contain" ? "contain" : d.iconFit,
      textColor: color(s.textColor, d.textColor),
      bgColor: color(s.bgColor, d.bgColor),
      transparentBg: typeof s.transparentBg === "boolean" ? s.transparentBg : d.transparentBg,
      borderColor: color(s.borderColor, d.borderColor),
      borderWidth: clamp(s.borderWidth, 0, 4, d.borderWidth),
      activeTextColor: color(s.activeTextColor, d.activeTextColor),
      activeBgColor: color(s.activeBgColor, d.activeBgColor),
      activeBorderColor: color(s.activeBorderColor, d.activeBorderColor),
      activeGlowColor: color(s.activeGlowColor, d.activeGlowColor),
      effect: FILTER_EFFECTS.indexOf(s.effect) !== -1 ? s.effect : d.effect,
      glowColor: color(s.glowColor, d.glowColor)
    };
  }

  function normalizeHomeShowcase(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.homeShowcase;
    return {
      desktopCount: clamp(s.desktopCount, 1, 60, base.desktopCount),
      mobileCount: clamp(s.mobileCount, 1, 30, base.mobileCount),
      rotationDays: clamp(s.rotationDays, 0, 365, base.rotationDays),
      rotationSeed: clamp(s.rotationSeed, 0, 999999, base.rotationSeed)
    };
  }

  function normalizeHomeCta(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.homeCta;
    var url = typeof s.buttonUrl === "string" ? safeHref(s.buttonUrl) : base.buttonUrl;
    return {
      enabled: typeof s.enabled === "boolean" ? s.enabled : base.enabled,
      title: typeof s.title === "string" ? text(s.title, 120) : base.title,
      text: typeof s.text === "string" ? text(s.text, 500) : base.text,
      buttonText: typeof s.buttonText === "string" ? text(s.buttonText, 60) : base.buttonText,
      buttonUrl: url,
      openInNewTab: typeof s.openInNewTab === "boolean" ? s.openInNewTab : base.openInNewTab
    };
  }

  function normalizeCatalog(source) {
    var data = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.catalog;
    var buttons = Array.isArray(data.filterButtons)
      ? data.filterButtons.slice(0, MAX_FILTER_BUTTONS).map(normalizeFilterButton)
      : base.filterButtons.map(normalizeFilterButton);
    buttons.sort(function (a, b) { return a.order - b.order; });
    return {
      showFilters: typeof data.showFilters === "boolean" ? data.showFilters : base.showFilters,
      gapPx: clamp(data.gapPx, 0, 48, base.gapPx),
      animate: typeof data.animate === "boolean" ? data.animate : base.animate,
      fontSizePx: clamp(data.fontSizePx, 11, 22, base.fontSizePx),
      heightPx: clamp(data.heightPx, 26, 56, base.heightPx),
      paddingY: clamp(data.paddingY, 0, 24, base.paddingY),
      paddingX: clamp(data.paddingX, 6, 36, base.paddingX),
      filterButtons: buttons
    };
  }

  var PROMO_SCOPES = ["all", "categories", "collections"];
  var PROMO_BULK_MODES = ["percent_from_n", "buy_x_get_y"];
  var PROMO_COMBINE_MODES = ["best", "stack"];

  function normalizeHolidayPromo(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.holidayPromo;
    var p = s.percent && typeof s.percent === "object" ? s.percent : {};
    var b = s.bulk && typeof s.bulk === "object" ? s.bulk : {};
    var categories = Array.isArray(s.categories)
      ? s.categories.map(function (c) {
        var raw = text(c, 60);
        return window.Forma && typeof Forma.normalizeCategory === "function"
          ? Forma.normalizeCategory(raw)
          : raw.toLowerCase();
      }).filter(Boolean).slice(0, 40)
      : [];
    var collections = Array.isArray(s.collections)
      ? s.collections.map(function (id) { return text(id, 60); }).filter(Boolean).slice(0, 40)
      : [];
    return {
      enabled: Boolean(s.enabled),
      title: text(s.title, 80),
      scope: PROMO_SCOPES.indexOf(s.scope) !== -1 ? s.scope : base.scope,
      categories: categories,
      collections: collections,
      percent: {
        enabled: Boolean(p.enabled),
        value: clamp(p.value, 1, 90, base.percent.value)
      },
      bulk: {
        enabled: Boolean(b.enabled),
        mode: PROMO_BULK_MODES.indexOf(b.mode) !== -1 ? b.mode : base.bulk.mode,
        minQty: clamp(b.minQty, 2, 99, base.bulk.minQty),
        percent: clamp(b.percent, 1, 90, base.bulk.percent),
        buyQty: clamp(b.buyQty, 1, 50, base.bulk.buyQty),
        freeQty: clamp(b.freeQty, 1, 20, base.bulk.freeQty)
      },
      combineMode: PROMO_COMBINE_MODES.indexOf(s.combineMode) !== -1 ? s.combineMode : base.combineMode,
      showBadge: typeof s.showBadge === "boolean" ? s.showBadge : base.showBadge,
      timerEnabled: Boolean(s.timerEnabled),
      endsAt: normalizePromoEndsAt(s.endsAt)
    };
  }

  function normalizePromoEndsAt(value) {
    var raw = text(value, 40);
    if (!raw) return "";
    var time = Date.parse(raw);
    return isFinite(time) ? raw : "";
  }

  function promoEndTime(promo) {
    if (!promo || !promo.timerEnabled || !promo.endsAt) return null;
    var time = Date.parse(promo.endsAt);
    return isFinite(time) ? time : null;
  }

  function promoRemainingMs(promo, now) {
    var end = promoEndTime(promo);
    if (end === null) return null;
    return Math.max(0, end - (typeof now === "number" ? now : Date.now()));
  }

  function isPromoExpired(promo, now) {
    var left = promoRemainingMs(promo, now);
    return left !== null && left <= 0;
  }

  function isPromoLive(promo) {
    if (!promo || !promo.enabled) return false;
    if (!promo.percent || !promo.bulk) return false;
    if (!promo.percent.enabled && !promo.bulk.enabled) return false;
    return !isPromoExpired(promo);
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function formatPromoCountdown(ms) {
    var total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    var clock = pad2(hours) + ":" + pad2(minutes) + ":" + pad2(seconds);
    return days > 0 ? days + " д " + clock : clock;
  }

  function isProductInPromo(product, promo) {
    if (!product || !isPromoLive(promo)) return false;
    if (promo.scope === "all") return true;
    if (promo.scope === "categories") {
      if (!promo.categories.length) return false;
      var cat = window.Forma && typeof Forma.normalizeCategory === "function"
        ? Forma.normalizeCategory(product.category)
        : String(product.category || "").trim().toLowerCase();
      return Boolean(cat) && promo.categories.indexOf(cat) !== -1;
    }
    if (promo.scope === "collections") {
      if (!promo.collections.length) return false;
      var cols = window.Forma && typeof Forma.productCollections === "function"
        ? Forma.productCollections(product)
        : (Array.isArray(product.collections) ? product.collections : []);
      return cols.some(function (id) { return promo.collections.indexOf(id) !== -1; });
    }
    return false;
  }

  function promoConditionSummary(promo) {
    if (!promo || !promo.enabled) return "";
    var parts = [];
    if (promo.percent.enabled && promo.percent.value > 0) {
      parts.push("−" + promo.percent.value + "%");
    }
    if (promo.bulk.enabled) {
      if (promo.bulk.mode === "buy_x_get_y") {
        parts.push(promo.bulk.buyQty + "+" + promo.bulk.freeQty);
      } else {
        parts.push("от " + promo.bulk.minQty + " шт. −" + promo.bulk.percent + "%");
      }
    }
    return parts.join(" · ");
  }

  function promoBadgeText(promo) {
    if (!isPromoLive(promo)) return "";
    var cond = promoConditionSummary(promo);
    if (!cond) return "";
    var title = promo.title ? promo.title.slice(0, 24) : "Акция";
    return title + " · " + cond;
  }

  function calculatePromoDiscount(entries, rawPromo) {
    var promo = normalizeHolidayPromo(rawPromo);
    var list = Array.isArray(entries) ? entries : [];
    var subtotal = 0;
    var eligibleSubtotal = 0;
    var eligibleQty = 0;
    var unitPrices = [];

    list.forEach(function (entry) {
      if (!entry || !entry.product) return;
      var qty = Math.max(0, Math.round(Number(entry.qty) || 0));
      var price = Math.max(0, Number(entry.product.price) || 0);
      if (!qty) return;
      var line = price * qty;
      subtotal += line;
      if (isProductInPromo(entry.product, promo)) {
        eligibleSubtotal += line;
        eligibleQty += qty;
        for (var i = 0; i < qty; i++) unitPrices.push(price);
      }
    });

    var title = promo.title || "Праздничная скидка";
    if (!isPromoLive(promo) || eligibleSubtotal <= 0) {
      return {
        active: isPromoLive(promo),
        title: title,
        condition: promoConditionSummary(promo),
        subtotal: subtotal,
        eligibleSubtotal: eligibleSubtotal,
        eligibleQty: eligibleQty,
        discount: 0,
        total: subtotal,
        appliedRule: ""
      };
    }

    var percentDiscount = 0;
    var percentLabel = "";
    if (promo.percent.enabled && promo.percent.value > 0) {
      percentDiscount = Math.round(eligibleSubtotal * promo.percent.value / 100);
      percentLabel = "−" + promo.percent.value + "%";
    }

    var bulkDiscount = 0;
    var bulkLabel = "";
    if (promo.bulk.enabled && eligibleQty > 0) {
      if (promo.bulk.mode === "buy_x_get_y") {
        var groupSize = promo.bulk.buyQty + promo.bulk.freeQty;
        var freeCount = groupSize > 0 ? Math.floor(eligibleQty / groupSize) * promo.bulk.freeQty : 0;
        if (freeCount > 0) {
          unitPrices.sort(function (a, b) { return a - b; });
          var freeSum = 0;
          for (var j = 0; j < freeCount && j < unitPrices.length; j++) freeSum += unitPrices[j];
          bulkDiscount = Math.round(freeSum);
          bulkLabel = promo.bulk.buyQty + "+" + promo.bulk.freeQty + " (" + freeCount + " в подарок)";
        }
      } else if (eligibleQty >= promo.bulk.minQty && promo.bulk.percent > 0) {
        bulkDiscount = Math.round(eligibleSubtotal * promo.bulk.percent / 100);
        bulkLabel = "от " + promo.bulk.minQty + " шт. −" + promo.bulk.percent + "%";
      }
    }

    var discount = 0;
    var appliedRule = "";
    if (percentDiscount > 0 && bulkDiscount > 0) {
      if (promo.combineMode === "stack") {
        var factor = (100 - promo.percent.value) / 100;
        var stackedBulk = Math.round(bulkDiscount * factor);
        discount = Math.min(eligibleSubtotal, percentDiscount + stackedBulk);
        appliedRule = percentLabel + " + " + bulkLabel;
      } else if (bulkDiscount > percentDiscount) {
        discount = bulkDiscount;
        appliedRule = bulkLabel;
      } else {
        discount = percentDiscount;
        appliedRule = percentLabel;
      }
    } else if (percentDiscount > 0) {
      discount = percentDiscount;
      appliedRule = percentLabel;
    } else if (bulkDiscount > 0) {
      discount = bulkDiscount;
      appliedRule = bulkLabel;
    }

    discount = Math.min(subtotal, Math.max(0, Math.round(discount)));
    return {
      active: true,
      title: title,
      condition: promoConditionSummary(promo),
      subtotal: subtotal,
      eligibleSubtotal: eligibleSubtotal,
      eligibleQty: eligibleQty,
      discount: discount,
      total: subtotal - discount,
      appliedRule: appliedRule
    };
  }

  function normalize(input) {
    var data = input && typeof input === "object" ? input : {};
    var slider = data.slider && typeof data.slider === "object" ? data.slider : {};
    var whatsapp = data.whatsapp && typeof data.whatsapp === "object" ? data.whatsapp : {};
    var base = DEFAULTS;
    var phoneDigits = String(whatsapp.phone || "").replace(/\D/g, "").slice(0, 15);
    return {
      version: 1,
      currency: text(data.currency, 8, base.currency),
      hero: normalizeHero(data.hero),
      slider: {
        mode: MODES.indexOf(slider.mode) !== -1 ? slider.mode : base.slider.mode,
        count: clamp(slider.count, 1, 10, base.slider.count),
        selected: Array.isArray(slider.selected)
          ? slider.selected.map(function (id) { return text(id, 80); }).filter(Boolean).slice(0, 20)
          : [],
        slides: Array.isArray(slider.slides) ? slider.slides.slice(0, MAX_SLIDES).map(normalizeSlide) : [],
        autoplay: typeof slider.autoplay === "boolean" ? slider.autoplay : base.slider.autoplay,
        interval: clamp(slider.interval, 2, 30, base.slider.interval)
      },
      whatsapp: {
        phone: phoneDigits || base.whatsapp.phone,
        chatUrl: safeHref(data.whatsappGroupUrl || whatsapp.chatUrl)
      },
      whatsappGroupUrl: safeHref(data.whatsappGroupUrl || whatsapp.chatUrl),
      header: normalizeHeader(data.header),
      collectionsTitle: text(data.collectionsTitle, 60, base.collectionsTitle),
      collectionsSubtitle: text(data.collectionsSubtitle, 140, base.collectionsSubtitle),
      collectionsGrid: normalizeCollectionsGrid(data.collectionsGrid),
      collections: Array.isArray(data.collections)
        ? data.collections.slice(0, MAX_COLLECTIONS).map(normalizeCollection).filter(function (c) {
          return c.id && c.title;
        })
        : clone(base.collections),
      homeShowcase: normalizeHomeShowcase(data.homeShowcase),
      homeCta: normalizeHomeCta(data.homeCta),
      catalog: normalizeCatalog(data.catalog),
      carousel: normalizeCarousel(data.carousel),
      theme: normalizeTheme(data.theme),
      effects: normalizeEffects(data.effects),
      holidayPromo: normalizeHolidayPromo(data.holidayPromo),
      mobileBottomBar: normalizeMobileBottomBar(data.mobileBottomBar),
      catalogBackground: normalizeCatalogBackground(data.catalogBackground)
    };
  }

  function normalizeCatalogBackground(source) {
    var s = source && typeof source === "object" ? source : {};
    var base = DEFAULTS.catalogBackground;
    return {
      mode: CATALOG_BG_MODES.indexOf(s.mode) !== -1 ? s.mode : base.mode,
      color: color(s.color, base.color),
      imageUrl: safeImage(s.imageUrl),
      overlayOpacity: clamp(s.overlayOpacity, 0, 100, base.overlayOpacity),
      overlayColor: color(s.overlayColor, base.overlayColor),
      disablePattern: Boolean(s.disablePattern)
    };
  }

  var MBB_MODE_DEFAULTS = {
    home: "scroll",
    catalog: "scroll",
    categories: "scroll",
    favorites: "catalog"
  };

  function normalizeMobileBottomBar(raw) {
    var src = raw && typeof raw === "object" ? raw : {};
    var items = src.items && typeof src.items === "object" ? src.items : {};
    var modes = src.modes && typeof src.modes === "object" ? src.modes : {};
    var normMode = function (key) {
      return modes[key] === "catalog" || modes[key] === "scroll" ? modes[key] : MBB_MODE_DEFAULTS[key];
    };
    return {
      enabled: Boolean(src.enabled),
      style: src.style === "floating" ? "floating" : "docked",
      items: {
        home: typeof items.home === "boolean" ? items.home : true,
        catalog: typeof items.catalog === "boolean" ? items.catalog : true,
        categories: typeof items.categories === "boolean" ? items.categories : true,
        favorites: typeof items.favorites === "boolean" ? items.favorites : true,
        accessibility: typeof items.accessibility === "boolean" ? items.accessibility : false
      },
      modes: {
        home: normMode("home"),
        catalog: normMode("catalog"),
        categories: normMode("categories"),
        favorites: normMode("favorites")
      }
    };
  }

  function normalizeEffects(raw) {
    if (window.FFEffectsCatalog && typeof window.FFEffectsCatalog.normalizeConfig === "function") {
      return window.FFEffectsCatalog.normalizeConfig(raw);
    }
    var src = raw && typeof raw === "object" ? raw : {};
    var intensity = Number(src.intensity);
    if (!isFinite(intensity)) intensity = 45;
    intensity = Math.max(0, Math.min(100, Math.round(intensity)));
    return {
      enabled: src.enabled !== false,
      preset: typeof src.preset === "string" ? src.preset : "calm",
      mode: src.mode === "zones" ? "zones" : "global",
      intensity: intensity,
      lowPowerMode: Boolean(src.lowPowerMode),
      global: src.global && typeof src.global === "object" ? src.global : { text: "hover-bloom", image: "cinema-grade", surface: "lift-shadow", background: "film-grain" },
      zones: src.zones && typeof src.zones === "object" ? src.zones : {}
    };
  }

  function applyEffects(raw) {
    var cfg = normalizeEffects(raw);
    if (window.FFEffectsCatalog && typeof window.FFEffectsCatalog.applyToRoot === "function" && typeof document !== "undefined") {
      window.FFEffectsCatalog.applyToRoot(document.documentElement, cfg);
      if (typeof window.FFEffectsCatalog.applyMotion === "function") {
        window.FFEffectsCatalog.applyMotion(document.documentElement, cfg, { boot: true });
      }
    }
    return cfg;
  }

  function resolveLink(item) {
    var value = String(item && item.linkValue || "").trim();
    switch (item && item.linkType) {
      case "new": return "catalog.html?f=new";
      case "catalog": return "catalog.html";
      case "category": return value ? "catalog.html?f=" + encodeURIComponent("cat:" + value) : "catalog.html";
      case "tag": return value ? "catalog.html?f=" + encodeURIComponent("tag:" + value) : "catalog.html";
      case "search": return value ? "catalog.html?q=" + encodeURIComponent(value) : "catalog.html";
      case "product": return value ? Forma.productHref(value) : "";
      case "whatsapp": return safeHref(value) || Forma.whatsappChatLink();
      case "url": return safeHref(value);
      default: return "";
    }
  }

  function isExternal(href) {
    try {
      return new URL(href, location.href).origin !== location.origin;
    } catch (error) {
      return false;
    }
  }

  function applyLayout(node, source) {
    if (!node) return;
    var layout = normalizeLayout(source);
    node.style.setProperty("--hero-title-size", layout.titleSize + "px");
    node.style.setProperty("--hero-subtitle-size", layout.subtitleSize + "px");
    node.style.setProperty("--hero-x", layout.offsetX + "px");
    node.style.setProperty("--hero-y", layout.offsetY + "px");
    node.setAttribute("data-align", layout.align);
  }

  function readDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      return raw ? normalize(JSON.parse(raw)) : null;
    } catch (error) {
      return null;
    }
  }

  function writeDraft(settings) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(normalize(settings)));
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  var sharedSettingsUsed = false;

  function loadPublished() {
    // GitHub Pages CDN caches JSON for ~10 min regardless of cache: "no-store"; a unique query bypasses it.
    var request;
    if (!sharedSettingsUsed && window.Forma && typeof window.Forma.fetchRawSettings === "function") {
      sharedSettingsUsed = true;
      request = window.Forma.fetchRawSettings().then(clone);
    } else {
      request = fetch("data/settings.json?t=" + Date.now(), { cache: "no-store" }).then(function (response) {
        if (!response.ok) throw new Error("Нет data/settings.json");
        return response.json();
      });
    }
    return request.then(normalize);
  }

  var latestSettings = null;

  function applyCurrency(result) {
    if (window.Forma && result && result.settings) Forma.setCurrency(result.settings.currency);
    if (result && result.settings) {
      latestSettings = result.settings;
      applyTheme(result.settings.theme);
      applyEffects(result.settings.effects);
      startPromoTicker(result.settings.holidayPromo);
    }
    return result;
  }

  function getActivePromo() {
    var promo = latestSettings && latestSettings.holidayPromo;
    return isPromoLive(promo) ? promo : null;
  }

  var promoTickerId = 0;
  var promoExpiredFired = false;

  function paintPromoCountdowns(left) {
    var label = formatPromoCountdown(left);
    var nodes = document.querySelectorAll("[data-promo-countdown]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].textContent !== label) nodes[i].textContent = label;
    }
  }

  function expirePromoUi() {
    var nodes = document.querySelectorAll("[data-promo-badge], [data-promo-timer]");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
    if (promoExpiredFired) return;
    promoExpiredFired = true;
    try {
      window.dispatchEvent(new CustomEvent("forma-promo-expired"));
    } catch (error) {}
  }

  function startPromoTicker(promo) {
    if (promoTickerId) {
      clearInterval(promoTickerId);
      promoTickerId = 0;
    }
    if (!promo || !promo.enabled || promoEndTime(promo) === null) return;
    function tick() {
      var left = promoRemainingMs(promo);
      if (left === null) return;
      if (left <= 0) {
        clearInterval(promoTickerId);
        promoTickerId = 0;
        expirePromoUi();
        return;
      }
      paintPromoCountdowns(left);
    }
    promoTickerId = setInterval(tick, 1000);
    tick();
  }

  var loadPromise = null;

  function load() {
    if (loadPromise) return loadPromise;
    try { clearDraft(); } catch (error) {}
    loadPromise = loadPublished().then(function (settings) {
      return { settings: settings, source: "file" };
    }).catch(function () {
      return { settings: normalize(DEFAULTS), source: "defaults" };
    }).then(applyCurrency);
    return loadPromise;
  }

  function serialize(settings) {
    return JSON.stringify(normalize(settings), null, 2) + "\n";
  }

  window.FormaSettings = {
    DRAFT_KEY: DRAFT_KEY,
    LAYOUT_LIMITS: LAYOUT_LIMITS,
    defaults: function () { return clone(DEFAULTS); },
    normalize: normalize,
    normalizeHero: normalizeHero,
    normalizeLayout: normalizeLayout,
    normalizeHeader: normalizeHeader,
    normalizeHomeShowcase: normalizeHomeShowcase,
    normalizeHomeCta: normalizeHomeCta,
    normalizeCatalog: normalizeCatalog,
    normalizeCarousel: normalizeCarousel,
    normalizeTheme: normalizeTheme,
    normalizeEffects: normalizeEffects,
    normalizeHeroBackground: normalizeHeroBackground,
    normalizeHolidayPromo: normalizeHolidayPromo,
    normalizeMobileBottomBar: normalizeMobileBottomBar,
    normalizeCatalogBackground: normalizeCatalogBackground,
    isProductInPromo: isProductInPromo,
    promoBadgeText: promoBadgeText,
    calculatePromoDiscount: calculatePromoDiscount,
    getActivePromo: getActivePromo,
    isPromoLive: isPromoLive,
    promoRemainingMs: promoRemainingMs,
    formatPromoCountdown: formatPromoCountdown,
    applyTheme: applyTheme,
    themeColor: themeColor,
    applyEffects: applyEffects,
    applyLayout: applyLayout,
    serialize: serialize,
    safeImage: safeImage,
    safeDataImage: safeDataImage,
    safeVideo: safeVideo,
    safeHref: safeHref,
    resolveLink: resolveLink,
    resolveQuickTagHref: resolveQuickTagHref,
    isExternal: isExternal,
    readDraft: readDraft,
    writeDraft: writeDraft,
    clearDraft: clearDraft,
    loadPublished: loadPublished,
    load: load
  };
})();
