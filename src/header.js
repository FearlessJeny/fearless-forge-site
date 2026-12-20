(function () {
  if (!window.FormaSettings) return;

  var DESKTOP_CLASS = "ff-nav-btn inline-flex min-h-10 items-center gap-2 px-3.5 text-sm font-semibold transition";
  var MOBILE_CLASS = "ff-nav-btn ff-nav-btn--mobile flex min-h-11 items-center px-3.5 text-sm font-semibold transition";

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
    return link;
  }

  var ACTION_ICONS = {
    favorites: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    cart: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 9.5c.4 1.9 1.6 3.4 3.5 4.3l1.2-1.2 2 1-.5 1.7c-3.6 0-6.9-3.2-7.2-6.8l1.7-.5 1 2Z"/>'
  };

  function findActionNode(key) {
    var byAttr = document.querySelector('header [data-header-action="' + key + '"]');
    if (byAttr) return byAttr;
    if (key === "favorites") return document.querySelector('header a[href*="f=fav"]');
    if (key === "cart") return document.querySelector('header a[href="cart.html"]');
    if (key === "whatsapp") return document.querySelector('header > div > div > a[data-whatsapp-direct]');
    return null;
  }

  function applyActionButton(key, cfg) {
    var el = findActionNode(key);
    if (!el || !cfg) return;
    if (!cfg.visible) {
      el.hidden = true;
      el.style.display = "none";
      return;
    }
    el.hidden = false;
    el.style.display = "";

    var badge = el.querySelector("[data-fav-count], [data-cart-count]");
    var mode = cfg.displayMode || "icon-text";
    var classes = [
      "ff-action-btn",
      "ff-action-btn--" + key,
      "ff-action-btn--mode-" + mode
    ];
    if (cfg.square) classes.push("is-square");
    if (cfg.transparentBg) classes.push("is-transparent");
    if (cfg.noBorder) classes.push("is-noborder");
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
      iconWrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ACTION_ICONS[key] + "</svg>";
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
      el.setAttribute("aria-label", cfg.label || key);
      el.title = cfg.label || "";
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

  function applyActions(actions) {
    if (!actions) return;
    ["favorites", "cart", "whatsapp"].forEach(function (key) {
      applyActionButton(key, actions[key]);
    });
  }

  function apply(header) {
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

    var items = header.menuItems.filter(function (item) { return item.visible; });
    var gap = typeof header.menuGapPx === "number" ? header.menuGapPx : 14;

    document.querySelectorAll("[data-header-menu], [data-header-menu-mobile]").forEach(function (nav) {
      nav.style.setProperty("--ff-menu-gap", gap + "px");
    });

    document.querySelectorAll("[data-header-menu]").forEach(function (nav) {
      nav.textContent = "";
      items.forEach(function (item) { nav.append(createLink(item, DESKTOP_CLASS)); });
    });

    document.querySelectorAll("[data-header-menu-mobile]").forEach(function (nav) {
      nav.querySelectorAll("[data-menu-item]").forEach(function (node) { node.remove(); });
      var anchor = nav.firstChild;
      items.forEach(function (item) { nav.insertBefore(createLink(item, MOBILE_CLASS), anchor); });
    });

    if (header.actions) applyActions(header.actions);
  }

  FormaSettings.load().then(function (result) {
    apply(result.settings.header || FormaSettings.normalizeHeader(null));
  });
})();
