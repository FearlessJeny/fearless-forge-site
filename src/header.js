(function () {
  if (!window.FormaSettings) return;

  var DESKTOP_CLASS = "ff-nav-btn inline-flex min-h-10 items-center gap-2 px-3.5 text-sm font-semibold transition";
  var MOBILE_CLASS = "ff-nav-btn ff-nav-btn--mobile flex min-h-11 items-center gap-2 px-3.5 text-sm font-semibold transition";

  function pageName(pathname) {
    var name = String(pathname || "").split("/").pop();
    return name || "index.html";
  }

  function isCurrent(href) {
    try {
      var url = new URL(href, location.href);
      return url.origin === location.origin && !url.hash && !url.search &&
        pageName(url.pathname) === pageName(location.pathname);
    } catch (error) {
      return false;
    }
  }

  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/><path d="M5 3l.6 1.4L7 5l-1.4.6L5 7l-.6-1.4L3 5l1.4-.6z"/>'
  };

  function createIcon(item) {
    if (item.iconType === "custom" && item.iconUrl) {
      var img = document.createElement("img");
      img.className = "ff-nav-btn__icon ff-nav-btn__icon--img";
      img.src = item.iconUrl;
      img.alt = "";
      img.width = 20;
      img.height = 20;
      img.decoding = "async";
      return img;
    }
    if (!ICONS[item.iconType]) return null;
    var wrap = document.createElement("span");
    wrap.className = "ff-nav-btn__icon";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[item.iconType] + "</svg>";
    return wrap;
  }

  function createLink(item, className) {
    var link = document.createElement("a");
    var effect = item.effect || "none";
    var radius = typeof item.radiusPx === "number" ? item.radiusPx : (item.shape === "pill" ? 999 : 12);
    var icon = item.displayMode === "text" ? null : createIcon(item);
    var mode = icon ? item.displayMode : "text";
    var classes = [
      className,
      "ff-nav-btn--mode-" + mode,
      "ff-nav-btn--effect-" + effect
    ];
    if (item.border) classes.push("ff-nav-btn--bordered");
    if (!item.bgTransparent) classes.push("ff-nav-btn--filled");
    link.className = classes.join(" ");
    link.href = item.url;
    link.setAttribute("data-menu-item", "");
    if (icon) link.append(icon);
    if (mode === "icon-only") {
      link.setAttribute("aria-label", item.label);
      link.title = item.label;
    } else {
      var label = document.createElement("span");
      label.textContent = item.label;
      link.append(label);
    }
    link.style.setProperty("--ff-btn-radius", Math.min(radius, 999) + "px");
    link.style.setProperty("--ff-btn-text", FormaSettings.themeColor(item.textColor, "#f4f4f5"));
    link.style.setProperty("--ff-btn-bg", item.bgTransparent ? "transparent" : FormaSettings.themeColor(item.bgColor, "#18181f"));
    link.style.setProperty("--ff-btn-border", FormaSettings.themeColor(item.borderColor, "#a855f7"));
    link.style.setProperty("--ff-btn-glow", FormaSettings.themeColor(item.glowColor, "#a855f7"));
    if (FormaSettings.isExternal(item.url)) {
      link.target = "_blank";
      link.rel = "noopener";
    } else if (isCurrent(item.url)) {
      link.setAttribute("aria-current", "page");
    }
    link.addEventListener("click", function (event) {
      var details = document.querySelector("header details[data-menu]");
      if (details && details.open) details.open = false;
      handleAnchorClick(item.url, event, updateBottomBarActiveState);
    });
    return link;
  }

  function handleAnchorClick(href, event, onHandled) {
    if (FormaSettings.isExternal(href)) return false;
    try {
      var targetUrl = new URL(href, location.href);
      if (targetUrl.origin !== location.origin || !targetUrl.hash) return false;
      var samePage = pageName(targetUrl.pathname) === pageName(location.pathname);
      var id = targetUrl.hash.replace(/^#/, "");
      var canScrollHere = samePage || (id === "catalog" && Boolean(document.getElementById("catalog")));
      if (!canScrollHere) return false;
      if (id === "catalog" && window.FormaCatalog && typeof window.FormaCatalog.apply === "function") {
        var curParams = new URLSearchParams(location.search || "");
        if (curParams.get("f") === "fav") {
          window.FormaCatalog.apply({ filter: "all" });
        }
      }
      if (scrollToAnchor(targetUrl.hash, true)) {
        event.preventDefault();
        if (history.replaceState) {
          var nextUrl = samePage
            ? (targetUrl.pathname + targetUrl.search + targetUrl.hash)
            : (location.pathname + location.search + targetUrl.hash);
          history.replaceState(null, "", nextUrl);
        }
        if (onHandled) onHandled();
        return true;
      }
    } catch (error) {}
    return false;
  }

  function scrollToAnchor(hash, smooth) {
    var id = String(hash || "").replace(/^#/, "");
    if (!id) return false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (id === "home" || id === "top") {
      window.scrollTo({ top: 0, behavior: (smooth && !reduced) ? "smooth" : "auto" });
      return true;
    }
    var target = document.getElementById(id);
    if (!target) return false;
    var header = document.querySelector("header");
    var headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    var top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerHeight - 8);
    window.scrollTo({ top: top, behavior: (smooth && !reduced) ? "smooth" : "auto" });
    return true;
  }

  function handleInitialHash() {
    var hash = location.hash;
    if (hash !== "#home" && hash !== "#catalog" && hash !== "#collections") return;
    var cancelled = false;
    var timers = [];
    var cancelEvents = ["wheel", "touchstart", "pointerdown", "keydown"];
    function cancel() {
      if (cancelled) return;
      cancelled = true;
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      cancelEvents.forEach(function (evt) {
        window.removeEventListener(evt, cancel, { passive: true });
      });
    }
    cancelEvents.forEach(function (evt) {
      window.addEventListener(evt, cancel, { passive: true });
    });
    var run = function () {
      if (cancelled) return;
      scrollToAnchor(hash, false);
    };
    requestAnimationFrame(function () {
      if (cancelled) return;
      requestAnimationFrame(run);
    });
    timers.push(setTimeout(function () {
      run();
      cancel();
    }, 180));
  }

  var ACTION_ICONS = {
    favorites: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    cart: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 9.5c.4 1.9 1.6 3.4 3.5 4.3l1.2-1.2 2 1-.5 1.7c-3.6 0-6.9-3.2-7.2-6.8l1.7-.5 1 2Z"/>'
  };

  var SYS_KEYS = ["favorites", "cart", "whatsapp"];
  var DESKTOP_QUERY = "(min-width: 1024px)";

  function findActionNode(key) {
    var byAttr = document.querySelector('header [data-header-action="' + key + '"]');
    if (byAttr) return byAttr;
    if (key === "favorites") return document.querySelector('header a[href*="f=fav"]');
    if (key === "cart") return document.querySelector('header a[href="cart.html"]');
    if (key === "whatsapp") return document.querySelector('header > div > div > a[data-whatsapp-direct]');
    return null;
  }

  function hideNode(el) {
    el.hidden = true;
    el.style.display = "none";
  }

  function applyActionButton(key, cfg, el, inBurger) {
    if (!el || !cfg) return;
    el.hidden = false;
    el.style.display = "";

    var badge = el.querySelector("[data-fav-count], [data-cart-count]");
    var mode = inBurger
      ? (cfg.displayMode === "icon-only" ? "icon-only" : "icon-text")
      : (cfg.displayMode || "icon-text");
    var classes = [
      "ff-action-btn",
      "ff-action-btn--" + key,
      "ff-action-btn--mode-" + mode
    ];
    if (inBurger) classes.push("ff-action-btn--in-burger");
    else if (cfg.square) classes.push("is-square");
    if (cfg.transparentBg) classes.push("is-transparent");
    if (cfg.noBorder) classes.push("is-noborder");
    if (cfg.glowOnHover !== false) classes.push("has-glow");
    ["ff-m-timed", "ff-aos-in"].forEach(function (motionClass) {
      if (el.classList.contains(motionClass)) classes.push(motionClass);
    });
    el.className = classes.join(" ");

    el.textContent = "";
    var iconWrap = null;
    if (mode !== "text-only") {
      iconWrap = document.createElement("span");
      iconWrap.className = "ff-action-btn__icon";
      iconWrap.setAttribute("aria-hidden", "true");
      if (cfg.customIcon) {
        var iconImg = document.createElement("img");
        iconImg.className = "ff-action-btn__img";
        iconImg.src = cfg.customIcon;
        iconImg.alt = "";
        iconImg.decoding = "async";
        iconWrap.append(iconImg);
      } else {
        iconWrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ACTION_ICONS[key] + "</svg>";
      }
    }
    var labelEl = null;
    if (mode !== "icon-only") {
      labelEl = document.createElement("span");
      labelEl.className = "ff-action-btn__label";
      labelEl.textContent = cfg.label || "";
    }

    if (mode === "text-icon") {
      if (labelEl) el.append(labelEl);
      if (iconWrap) el.append(iconWrap);
    } else {
      if (iconWrap) el.append(iconWrap);
      if (labelEl) el.append(labelEl);
    }

    if (badge) el.append(badge);

    if (mode === "icon-only") {
      var accessibleLabel = cfg.label || (key === "whatsapp" ? "WhatsApp" : key);
      el.setAttribute("aria-label", accessibleLabel);
      el.title = accessibleLabel;
    } else {
      el.removeAttribute("aria-label");
      el.removeAttribute("title");
    }

    el.style.setProperty("--ffa-icon-size", cfg.iconSize + "px");
    el.style.setProperty("--ffa-font-size", cfg.fontSize + "px");
    el.style.setProperty("--ffa-height", cfg.height + "px");
    el.style.setProperty("--ffa-px", cfg.paddingX + "px");
    el.style.setProperty("--ffa-py", cfg.paddingY + "px");
    el.style.setProperty("--ffa-bw", (cfg.noBorder ? 0 : cfg.borderWidth) + "px");
    el.style.setProperty("--ffa-radius", Math.min(cfg.borderRadius, 999) + "px");
    el.style.setProperty("--ffa-border", cfg.noBorder ? "transparent" : FormaSettings.themeColor(cfg.borderColor, "#27272a"));
    el.style.setProperty("--ffa-icon", FormaSettings.themeColor(cfg.iconColor, "#f4f4f5"));
    el.style.setProperty("--ffa-text", FormaSettings.themeColor(cfg.textColor, "#f4f4f5"));
    el.style.setProperty("--ffa-bg", cfg.transparentBg ? "transparent" : FormaSettings.themeColor(cfg.bgColor, "#121216"));
    el.style.setProperty("--ffa-hover", FormaSettings.themeColor(cfg.hoverColor, "#a855f7"));
  }

  var BURGER_SVG = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>'
  };

  function burgerRadiusFor(shape) {
    if (shape === "square" || shape === "none") return "0px";
    if (shape === "pill") return "999px";
    if (shape === "circle") return "50%";
    return "12px";
  }

  function applyBurgerButton(cfg, parts) {
    if (!parts.details || !cfg) return;
    var summary = parts.details.querySelector("summary");
    if (!summary) return;

    var openAnim = cfg.iconType === "morph" && cfg.openAnimation === "none" ? "morph-x" : cfg.openAnimation;
    var classes = [
      "ff-burger-btn",
      "ff-burger-btn--shape-" + cfg.shape,
      "ff-burger-btn--anim-" + openAnim
    ];
    if (cfg.transparentBg || cfg.shape === "none") classes.push("is-transparent");
    if (cfg.shape === "none" || cfg.borderWidth === 0) classes.push("is-noborder");
    if (cfg.glowOnHover) classes.push("has-glow");
    summary.className = classes.join(" ");

    var widthVal = cfg.widthMode === "auto"
      ? "auto"
      : (cfg.shape === "circle" ? cfg.heightPx + "px" : cfg.widthPx + "px");
    summary.style.setProperty("--ffb-icon-size", cfg.iconSize + "px");
    summary.style.setProperty("--ffb-width", widthVal);
    summary.style.setProperty("--ffb-height", cfg.heightPx + "px");
    summary.style.setProperty("--ffb-radius", burgerRadiusFor(cfg.shape));
    summary.style.setProperty("--ffb-bw", (cfg.shape === "none" ? 0 : cfg.borderWidth) + "px");
    summary.style.setProperty("--ffb-icon", FormaSettings.themeColor(cfg.iconColor, "#f4f4f5"));
    summary.style.setProperty("--ffb-bg", cfg.transparentBg || cfg.shape === "none" ? "transparent" : FormaSettings.themeColor(cfg.bgColor, "#121216"));
    summary.style.setProperty("--ffb-border", cfg.shape === "none" ? "transparent" : FormaSettings.themeColor(cfg.borderColor, "#27272a"));
    summary.style.setProperty("--ffb-glow", FormaSettings.themeColor(cfg.glowColor, "#a855f7"));

    summary.innerHTML = '<span class="sr-only">Меню</span>';
    var iconWrap = document.createElement("span");
    iconWrap.className = "ff-burger-btn__icon";
    iconWrap.setAttribute("aria-hidden", "true");
    if (cfg.iconType === "custom" && cfg.iconUrl) {
      var img = document.createElement("img");
      img.className = "ff-burger-btn__img";
      img.src = cfg.iconUrl;
      img.alt = "";
      img.decoding = "async";
      iconWrap.append(img);
    } else if (cfg.iconType === "grid" || cfg.iconType === "dots") {
      iconWrap.innerHTML = BURGER_SVG[cfg.iconType];
    } else {
      iconWrap.innerHTML = '<span class="ff-burger-bars"><i></i><i></i><i></i></span>';
    }
    summary.append(iconWrap);
  }

  function computeSnakeVars(idx, total, staggerMs) {
    var cols = total <= 2 ? 2 : (total <= 4 ? 2 : 3);
    var row = Math.floor(idx / cols);
    var colInRow = idx % cols;
    var dir = row % 2 === 0 ? -1 : 1;
    var x = 0;
    var y = -24;
    if (idx === 0) {
      x = 0;
      y = -24;
    } else if (colInRow === 0 && row > 0) {
      x = -dir * 10;
      y = -24;
    } else {
      x = -dir * 28;
      y = -6;
    }
    return {
      x: x + "px",
      y: y + "px",
      delay: (idx * staggerMs) + "ms",
      closeDelay: (Math.max(0, total - 1 - idx) * staggerMs) + "ms"
    };
  }

  function applyMenuAnimation(animCfg, parts, burgerCfg) {
    if (!parts.burger || !parts.details || !animCfg) return;
    var nav = parts.burger;
    var durMs = animCfg.durationMs || 280;
    var staggerMs = animCfg.staggerStepMs || animCfg.staggerMs || 45;
    nav.setAttribute("data-menu-anim", animCfg.preset || "fade");
    nav.setAttribute("data-menu-width", (burgerCfg && burgerCfg.panelWidth) || "edge");
    nav.style.setProperty("--ff-menu-dur", durMs + "ms");
    nav.style.setProperty("--ff-menu-stagger", staggerMs + "ms");
    parts.details._ffAnimCfg = animCfg;

    function indexItems() {
      var visible = [];
      var iconsOnlyCount = 0;
      Array.prototype.forEach.call(nav.children, function (child) {
        if (child.hidden || child.style.display === "none") return;
        visible.push(child);
        if (
          child.classList.contains("ff-action-btn--mode-icon-only") ||
          child.classList.contains("ff-nav-btn--mode-icon-only") ||
          child.classList.contains("ff-action-btn--icon-only") ||
          child.classList.contains("ff-nav-btn--icon-only")
        ) {
          iconsOnlyCount++;
        }
      });
      var total = visible.length;
      var curCfg = parts.details._ffAnimCfg || animCfg;
      var step = curCfg.staggerStepMs || curCfg.staggerMs || 45;
      visible.forEach(function (child, idx) {
        child.style.setProperty("--ff-item-i", String(idx));
        var sv = computeSnakeVars(idx, total, step);
        child.style.setProperty("--snake-x", sv.x);
        child.style.setProperty("--snake-y", sv.y);
        child.style.setProperty("--snake-delay", sv.delay);
        child.style.setProperty("--snake-close-delay", sv.closeDelay);
      });
      nav.classList.toggle("ff-burger-panel--icons-only", total > 0 && total === iconsOnlyCount);
      return total;
    }

    indexItems();
    if (parts.details.dataset.ffAnimBound) return;
    parts.details.dataset.ffAnimBound = "1";
    var closeTimer = null;
    var summary = parts.details.querySelector("summary");
    if (summary) {
      summary.addEventListener("click", function (e) {
        var curCfg = parts.details._ffAnimCfg || animCfg;
        var reduced = curCfg.respectReducedMotion && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!parts.details.open || nav.getAttribute("data-menu-anim") !== "snake" || reduced) return;
        if (nav.classList.contains("ff-menu-anim--closing")) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        var total = indexItems();
        var d = curCfg.durationMs || 280;
        var step = curCfg.staggerStepMs || curCfg.staggerMs || 45;
        nav.classList.remove("ff-menu-anim--run");
        void nav.offsetWidth;
        nav.classList.add("ff-menu-anim--closing");
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(function () {
          closeTimer = null;
          nav.classList.remove("ff-menu-anim--closing");
          parts.details.open = false;
        }, d + Math.max(0, total - 1) * step);
      });
    }
    parts.details.addEventListener("toggle", function () {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      nav.classList.remove("ff-menu-anim--closing");
      if (!parts.details.open) {
        nav.classList.remove("ff-menu-anim--run");
        return;
      }
      var curCfg = parts.details._ffAnimCfg || animCfg;
      var reduced = curCfg.respectReducedMotion && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      indexItems();
      nav.classList.remove("ff-menu-anim--run");
      if (reduced) return;
      void nav.offsetWidth;
      nav.classList.add("ff-menu-anim--run");
    });
  }

  function collectParts() {
    var root = document.querySelector("header");
    if (!root) return null;
    var inner = root.firstElementChild;
    var brand = inner ? inner.querySelector("a") : null;
    var nodes = {};
    SYS_KEYS.forEach(function (key) {
      var el = findActionNode(key);
      if (!el) return;
      el.setAttribute("data-header-action", key);
      nodes[key] = el;
    });
    var details = root.querySelector("details[data-menu]");
    var burger = root.querySelector("[data-header-menu-mobile]");
    var anyNode = nodes.cart || nodes.favorites || nodes.whatsapp;
    return {
      root: root,
      inner: inner,
      brand: brand,
      mobileBar: null,
      nodes: nodes,
      nav: root.querySelector("[data-header-menu]"),
      row: details ? details.parentNode : (anyNode ? anyNode.parentNode : null),
      details: details,
      burger: burger,
      burgerWa: burger ? burger.querySelector("a[data-whatsapp-direct]:not([data-header-action])") : null
    };
  }

  function ensureMobileBar(parts) {
    if (!parts.mobileBar) {
      var bar = document.createElement("nav");
      bar.setAttribute("aria-label", "Меню");
      bar.setAttribute("data-header-mobile-bar", "");
      bar.hidden = true;
      parts.root.append(bar);
      parts.mobileBar = bar;
    }
    return parts.mobileBar;
  }

  var MOBILE_GAP_DEFAULT = 6;
  var PANEL_EDGE_PX = 8;

  // Burger offsets or a wide panel can push the absolutely positioned menu past the screen edge.
  function fitBurgerPanel(parts) {
    var panel = parts.burger;
    if (!panel || !parts.details || !parts.details.open) return;
    panel.style.right = "";
    if (window.getComputedStyle(panel).position !== "absolute") return;
    var viewportW = document.documentElement.clientWidth || window.innerWidth;
    // Measured from the anchor, not the panel: open animations transform the panel mid-flight.
    var right = parts.details.getBoundingClientRect().right;
    var left = right - panel.offsetWidth;
    var shift = 0;
    if (right > viewportW - PANEL_EDGE_PX) shift = right - (viewportW - PANEL_EDGE_PX);
    if (left - shift < PANEL_EDGE_PX) shift = left - PANEL_EDGE_PX;
    if (Math.abs(shift) >= 1) panel.style.right = Math.round(shift) + "px";
  }

  function headerOverflows(parts) {
    if (!parts.inner) return false;
    if (parts.inner.scrollWidth > parts.inner.clientWidth + 1) return true;
    var summary = parts.details && parts.details.style.display !== "none" ? parts.details.querySelector("summary") : null;
    if (!summary) return false;
    var viewportW = document.documentElement.clientWidth || window.innerWidth;
    return summary.getBoundingClientRect().right > viewportW + 1;
  }

  function renderFitted(header, parts) {
    var isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    var placedTop = renderLayout(header, parts, 0);
    if (isDesktop) return;
    var demote = 0;
    while (demote < placedTop && headerOverflows(parts)) {
      demote++;
      renderLayout(header, parts, demote);
    }
  }

  function renderLayout(header, parts, demoteCount) {
    var isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
    var layout = header.layout[isDesktop ? "desktop" : "mobile"];
    var actions = header.actions;
    var itemMap = {};
    header.menuItems.forEach(function (item) { if (item.visible) itemMap[item.id] = item; });

    function isRenderable(id) {
      if (id.indexOf("sys:") === 0) {
        var key = id.slice(4);
        return Boolean(parts.nodes[key] && actions[key] && actions[key].visible);
      }
      return Boolean(itemMap[id]);
    }

    var topIds = layout.top.filter(isRenderable);
    var burgerIds = layout.burger.filter(isRenderable);
    var bottomBarActive = !isDesktop && isBottomBarActive(currentBottomBar);
    if (bottomBarActive) {
      topIds = ["sys:whatsapp", "sys:cart"].filter(isRenderable);
      burgerIds = [];
    }
    var inTopRow = function (id) {
      return id.indexOf("sys:") === 0 || (header.items && header.items.mobileAnchor === "beside-burger");
    };
    var topTotal = isDesktop ? 0 : topIds.filter(inTopRow).length;
    if (!isDesktop && !bottomBarActive && demoteCount > 0) {
      var demoted = topIds.filter(inTopRow).slice(-demoteCount);
      topIds = topIds.filter(function (id) { return demoted.indexOf(id) === -1; });
      burgerIds = demoted.concat(burgerIds);
    }

    document.querySelectorAll("header [data-menu-item]").forEach(function (node) { node.remove(); });
    SYS_KEYS.forEach(function (key) {
      var el = parts.nodes[key];
      if (!el) return;
      if (parts.row) parts.row.insertBefore(el, parts.details && parts.details.parentNode === parts.row ? parts.details : null);
      hideNode(el);
    });

    var itemsCfg = header.items && typeof header.items === "object" ? header.items : {};
    var offsets = itemsCfg.offsets && typeof itemsCfg.offsets === "object" ? itemsCfg.offsets : {};
    var itemOrder = Array.isArray(itemsCfg.order) ? itemsCfg.order : [];
    var iconGapPx = typeof itemsCfg.iconGapPx === "number" ? itemsCfg.iconGapPx : header.menuGapPx;
    if (!isDesktop) iconGapPx = typeof header.mobileIconGapPx === "number" ? header.mobileIconGapPx : MOBILE_GAP_DEFAULT;
    var vAlign = itemsCfg.verticalAlign || "center";
    var desktopAnchor = itemsCfg.desktopAnchor || "center";
    var mobileBesideBurger = !isDesktop && itemsCfg.mobileAnchor === "beside-burger";

    function applyOffset(el, id) {
      if (!el) return;
      var ox = Number(offsets[id]) || 0;
      if (!isDesktop) ox = Math.max(-120, Math.min(120, ox));
      el.style.setProperty("--ff-item-ox", ox + "px");
      el.style.translate = ox ? (ox + "px 0") : "";
    }

    function orderOf(id, fallback) {
      var idx = itemOrder.indexOf(id);
      return idx !== -1 ? idx : fallback;
    }

    // Icons follow layout.mobile.top (edited with ↑/↓); burger always stays last (rightmost) on mobile.
    function besideOrder(id) {
      if (id === "burger") return topIds.length + 1;
      var pos = topIds.indexOf(id);
      return pos !== -1 ? pos + 1 : topIds.length;
    }

    if (parts.root) {
      parts.root.setAttribute("data-desktop-anchor", desktopAnchor);
      parts.root.classList.toggle("ff-header--single-row", !isDesktop && Boolean(itemsCfg.mobileSingleRow));
      parts.root.classList.toggle("ff-header--beside-burger", mobileBesideBurger);
    }
    if (parts.inner) parts.inner.style.alignItems = vAlign;
    if (parts.nav) {
      parts.nav.style.alignItems = vAlign;
      parts.nav.style.gap = iconGapPx + "px";
    }
    if (parts.row) {
      parts.row.style.alignItems = vAlign;
      parts.row.style.gap = iconGapPx + "px";
    }
    applyOffset(parts.brand, "brand");
    if (parts.details) {
      applyOffset(parts.details, "burger");
      parts.details.style.order = mobileBesideBurger ? String(besideOrder("burger")) : "";
    }

    function place(id, container, before, inBurger) {
      var node;
      if (id.indexOf("sys:") === 0) {
        var key = id.slice(4);
        node = parts.nodes[key];
        applyActionButton(key, actions[key], node, inBurger);
      } else {
        node = createLink(itemMap[id], inBurger ? MOBILE_CLASS : DESKTOP_CLASS);
      }
      if (!inBurger) {
        applyOffset(node, id);
        node.style.order = mobileBesideBurger ? String(besideOrder(id)) : "";
      } else {
        node.style.translate = "";
        node.style.order = "";
        node.style.marginLeft = "";
        node.style.marginRight = "";
        node.style.removeProperty("--ff-item-ox");
      }
      container.insertBefore(node, before);
    }

    var rowBefore = parts.details && parts.details.parentNode === parts.row ? parts.details : null;
    var bar = ensureMobileBar(parts);
    if (isDesktop) {
      bar.hidden = true;
      var leadingInNav = 0;
      if (parts.nav) {
        while (leadingInNav < topIds.length && topIds[leadingInNav].indexOf("sys:") !== 0) leadingInNav++;
        topIds.slice(0, leadingInNav).forEach(function (id) { place(id, parts.nav, null, false); });
        parts.nav.style.display = leadingInNav > 0 ? "" : "none";
      }
      if (parts.row) {
        parts.row.style.marginLeft = (leadingInNav === 0 && desktopAnchor !== "left") ? "auto" : "";
        topIds.slice(leadingInNav).forEach(function (id) { place(id, parts.row, rowBefore, false); });
      }
    } else if (mobileBesideBurger) {
      bar.hidden = true;
      if (parts.nav) parts.nav.style.display = "";
      if (parts.row) {
        parts.row.style.marginLeft = "";
        topIds.forEach(function (id) { place(id, parts.row, rowBefore, false); });
      }
    } else {
      if (parts.nav) parts.nav.style.display = "";
      var barIds = topIds.filter(function (id) { return id.indexOf("sys:") !== 0; });
      if (parts.row) {
        parts.row.style.marginLeft = "";
        topIds.filter(function (id) { return id.indexOf("sys:") === 0; }).forEach(function (id) { place(id, parts.row, rowBefore, false); });
      }
      barIds.forEach(function (id) { place(id, bar, null, false); });
      bar.className = "ff-header-mobile-bar" + (header.mobileMode === "scroll" ? " ff-header-mobile-bar--scroll" : "");
      bar.style.setProperty("--ff-menu-gap", iconGapPx + "px");
      bar.hidden = barIds.length === 0;
    }

    var wa = header.burgerWhatsapp;
    var showWa = Boolean(parts.burgerWa && (isDesktop ? wa.showDesktop : (!bottomBarActive && wa.showMobile)));
    if (parts.burgerWa) {
      if (showWa) {
        parts.burgerWa.hidden = false;
        parts.burgerWa.style.display = "";
        parts.burgerWa.textContent = wa.label;
        if (wa.url) {
          // Without this, store.js/site.js overwrite every [data-whatsapp-direct] href with the default chat link.
          parts.burgerWa.removeAttribute("data-whatsapp-direct");
          parts.burgerWa.href = wa.url;
        }
      } else {
        hideNode(parts.burgerWa);
      }
    }
    if (parts.burger) {
      burgerIds.forEach(function (id) { place(id, parts.burger, parts.burgerWa, true); });
    }
    if (parts.details) {
      var hasBurger = burgerIds.length > 0 || showWa;
      parts.details.style.display = hasBurger ? (isDesktop ? "block" : "") : "none";
      if (!hasBurger) parts.details.open = false;
    }
    applyBurgerButton(header.burger, parts);
    applyMenuAnimation(header.menuAnimation, parts, header.burger);
    return topTotal;
  }

  var currentBottomBar = null;

  var MBB_ITEMS = [
    {
      key: "home",
      label: "Главная",
      hrefScroll: "index.html#home",
      hrefCatalog: "catalog.html",
      defaultMode: "scroll",
      icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'
    },
    {
      key: "catalog",
      label: "Каталог",
      hrefScroll: "index.html#catalog",
      hrefCatalog: "catalog.html",
      defaultMode: "scroll",
      icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
    },
    {
      key: "categories",
      label: "Коллекции",
      hrefScroll: "index.html#collections",
      hrefCatalog: "catalog.html",
      defaultMode: "scroll",
      icon: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'
    },
    {
      key: "favorites",
      label: "Избранное",
      hrefScroll: "index.html?f=fav#catalog",
      hrefCatalog: "catalog.html?f=fav",
      defaultMode: "catalog",
      icon: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      hasFavBadge: true
    },
    {
      key: "accessibility",
      label: "Доступность",
      isButton: true,
      icon: '<circle cx="12" cy="4.5" r="2"/><path d="m5 9 7 1.5L19 9"/><path d="M12 10.5V15"/><path d="m9 21 3-6 3 6"/>'
    }
  ];

  function getBottomBarItemMode(cfg, item) {
    var m = cfg && cfg.modes && cfg.modes[item.key];
    return (m === "scroll" || m === "catalog") ? m : (item.defaultMode || "scroll");
  }

  function isBottomBarActive(cfg) {
    if (!cfg || !cfg.enabled || !cfg.items) return false;
    return MBB_ITEMS.some(function (it) { return Boolean(cfg.items[it.key]); });
  }

  function activeBottomBarKey() {
    var page = pageName(location.pathname);
    var params = new URLSearchParams(location.search || "");
    var f = params.get("f") || "";
    var hash = location.hash || "";
    if (f === "fav") return "favorites";
    if (page === "index.html") {
      if (hash === "#collections") return "categories";
      if (hash === "#catalog") return "catalog";
      return "home";
    }
    if (page === "catalog.html") {
      if (f.indexOf("cat:") === 0 || f.indexOf("col:") === 0) return "categories";
      return "catalog";
    }
    if (page === "product.html") return "catalog";
    return "";
  }

  function updateBottomBarActiveState() {
    var nav = document.getElementById("ff-mobile-bottom-bar");
    if (!nav) return;
    var active = activeBottomBarKey();
    nav.querySelectorAll("[data-mbb-key]").forEach(function (el) {
      var isAct = el.getAttribute("data-mbb-key") === active;
      el.classList.toggle("is-active", isAct);
      if (isAct) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  function renderMobileBottomBar(cfg) {
    var existing = document.getElementById("ff-mobile-bottom-bar");
    if (existing) existing.remove();

    var active = isBottomBarActive(cfg);
    document.body.classList.toggle("ff-has-mbb", active);
    document.body.classList.toggle("ff-has-mbb--floating", active && cfg.style === "floating");
    if (!active) return;

    var nav = document.createElement("nav");
    nav.id = "ff-mobile-bottom-bar";
    nav.className = "ff-mbb ff-mbb--" + (cfg.style === "floating" ? "floating" : "docked");
    nav.setAttribute("aria-label", "Мобильная навигация");

    var activeKey = activeBottomBarKey();
    var favCount = window.Forma && Forma.favorites ? Forma.favorites.count() : 0;

    MBB_ITEMS.forEach(function (item) {
      if (!cfg.items[item.key]) return;
      var el = document.createElement(item.isButton ? "button" : "a");
      el.className = "ff-mbb__item" + (item.key === activeKey ? " is-active" : "");
      el.setAttribute("data-mbb-key", item.key);
      if (item.isButton) {
        el.type = "button";
        el.setAttribute("data-accessibility-trigger", "");
        el.setAttribute("aria-label", item.label);
        el.addEventListener("click", function () {
          try { window.dispatchEvent(new CustomEvent("ff-accessibility-toggle")); } catch (error) {}
        });
      } else {
        var mode = getBottomBarItemMode(cfg, item);
        var href = mode === "catalog" ? item.hrefCatalog : item.hrefScroll;
        el.href = href;
        el.setAttribute("data-mbb-mode", mode);
        if (item.key === activeKey) el.setAttribute("aria-current", "page");
        el.addEventListener("click", function (event) {
          if (mode === "catalog") {
            if (item.key === "favorites" && pageName(location.pathname) !== "catalog.html") {
              event.stopPropagation();
              return;
            }
            if (item.key === "favorites") {
              setTimeout(updateBottomBarActiveState, 0);
            }
            return;
          }
          if (item.key === "favorites" && document.getElementById("catalog") && window.FormaCatalog && typeof window.FormaCatalog.apply === "function") {
            event.preventDefault();
            window.FormaCatalog.apply({ filter: "fav" });
            scrollToAnchor("#catalog", true);
            updateBottomBarActiveState();
            return;
          }
          handleAnchorClick(href, event, updateBottomBarActiveState);
        });
      }

      var iconWrap = document.createElement("span");
      iconWrap.className = "ff-mbb__icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + item.icon + "</svg>";
      if (item.hasFavBadge) {
        var badge = document.createElement("span");
        badge.className = "ff-mbb__badge";
        badge.setAttribute("data-fav-count", "");
        badge.textContent = String(favCount);
        badge.hidden = favCount <= 0;
        iconWrap.appendChild(badge);
      }

      var label = document.createElement("span");
      label.className = "ff-mbb__label";
      label.textContent = item.label;

      el.appendChild(iconWrap);
      el.appendChild(label);
      nav.appendChild(el);
    });

    document.body.appendChild(nav);
  }

  window.addEventListener("hashchange", updateBottomBarActiveState);

  function apply(header, mobileBottomBar) {
    currentBottomBar = mobileBottomBar || FormaSettings.normalizeMobileBottomBar(null);
    renderMobileBottomBar(currentBottomBar);
    document.querySelectorAll("[data-header-logo]").forEach(function (img) {
      img.src = header.logoUrl;
    });
    document.querySelectorAll("[data-brand-part1]").forEach(function (node) {
      node.textContent = header.brandPart1Text;
      node.style.color = FormaSettings.themeColor(header.brandPart1Color);
    });
    document.querySelectorAll("[data-brand-part2]").forEach(function (node) {
      node.textContent = header.brandPart2Text;
      node.style.color = FormaSettings.themeColor(header.brandPart2Color);
    });

    var gap = typeof header.menuGapPx === "number" ? header.menuGapPx : 14;

    document.querySelectorAll("[data-header-menu], [data-header-menu-mobile]").forEach(function (nav) {
      nav.style.setProperty("--ff-menu-gap", gap + "px");
    });

    var parts = collectParts();
    if (!parts) return;
    if (parts.root) {
      parts.root.style.setProperty("--ff-mobile-logo-size", (typeof header.mobileLogoSizePx === "number" ? header.mobileLogoSizePx : 30) + "px");
      parts.root.style.setProperty("--ff-mobile-brand-size", (typeof header.mobileBrandSizePx === "number" ? header.mobileBrandSizePx : 14) + "px");
    }
    renderFitted(header, parts);
    if (parts.details) {
      parts.details.addEventListener("toggle", function () { fitBurgerPanel(parts); });
    }

    var query = window.matchMedia(DESKTOP_QUERY);
    var rerender = function () { renderFitted(header, parts); };
    if (query.addEventListener) query.addEventListener("change", rerender);
    else if (query.addListener) query.addListener(rerender);

    // Mobile browsers fire resize on URL-bar show/hide; only width changes affect the top row.
    var lastWidth = window.innerWidth;
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (parts.details && parts.details.open) parts.details.open = false;
        rerender();
      }, 150);
    }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rerender);
  }

  FormaSettings.load().then(function (result) {
    apply(
      result.settings.header || FormaSettings.normalizeHeader(null),
      result.settings.mobileBottomBar || FormaSettings.normalizeMobileBottomBar(null)
    );
    document.documentElement.classList.remove("ff-header-pending");
    handleInitialHash();
  }).catch(function () {
    document.documentElement.classList.remove("ff-header-pending");
  });
})();
