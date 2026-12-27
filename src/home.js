(function () {
  if (!window.Forma || !window.FormaSettings) return;
  var tc = FormaSettings.themeColor;

  var ICONS = {
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };
  var PILL_CLASS = "inline-flex min-h-11 items-center rounded-full border border-line bg-panel/80 px-4 text-sm font-semibold text-mute backdrop-blur transition hover:border-accent/50 hover:text-accent-soft active:scale-95";

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function svg(name, size) {
    var px = size || 18;
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  function iconButton(label, name) {
    var button = el("button", "hero-slider__btn");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.innerHTML = svg(name);
    return button;
  }

  function setLink(link, href, newTab) {
    link.href = href;
    if (typeof newTab === "boolean" ? newTab : FormaSettings.isExternal(href)) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  }

  var BADGE_EFFECT_CLASSES = ["hero-badge--glow-soft", "hero-badge--glow-neon", "hero-badge--pulse", "hero-badge--shimmer"];

  function heroMotion(effects) {
    var cat = window.FFEffectsCatalog;
    return cat && typeof cat.motionZoneCfg === "function" ? cat.motionZoneCfg(effects, "hero") : null;
  }

  function paintTexts(hero, effects) {
    if (!hero) return;
    var section = document.querySelector(".hero");
    if (section) {
      section.setAttribute("data-media-layout", hero.mediaLayout || "default");
      section.setAttribute("data-title-placement", hero.titlePlacement || "left");
    }
    var motion = heroMotion(effects);
    var motionOwnsEntrance = Boolean(motion && motion.reveal !== "none" && motion.trigger !== "disabled");
    initHeroEntrance(motionOwnsEntrance ? { preset: "none" } : hero.entrance);
    var copy = document.querySelector("#hero-copy");
    var layout = hero.layout || {};
    var align = layout.textAlign || layout.align || "left";
    var inner = document.querySelector("#hero-inner");
    if (inner) inner.style.maxWidth = hero.maxWidthPx > 0 ? hero.maxWidthPx + "px" : "";
    if (copy) {
      copy.setAttribute("data-align", align);
      copy.setAttribute("data-valign", layout.verticalAlign || "center");
      copy.style.setProperty("--hero-block-y", (layout.offsetYpx || 0) + "px");
      if (hero.title) {
        copy.style.setProperty("--hero-title-size", hero.title.fontSizePx + "px");
        copy.style.setProperty("--hero-title-x", hero.title.offsetXpx + "px");
        copy.style.setProperty("--hero-title-y", hero.title.offsetYpx + "px");
      }
      if (hero.subtitle) {
        copy.style.setProperty("--hero-subtitle-size", hero.subtitle.fontSizePx + "px");
        copy.style.setProperty("--hero-sub-x", hero.subtitle.offsetXpx + "px");
        copy.style.setProperty("--hero-sub-y", hero.subtitle.offsetYpx + "px");
      }
    }

    var badge = hero.badge || {};
    var badgeEl = document.querySelector("#hero-badge");
    if (badgeEl) {
      badgeEl.hidden = badge.visible === false;
      badgeEl.style.color = tc(badge.textColor);
      badgeEl.style.backgroundColor = tc(badge.bgColor);
      badgeEl.style.borderColor = tc(badge.borderColor);
      badgeEl.style.setProperty("--badge-glow", tc(badge.borderColor || badge.dotColor, "#f97316"));
      BADGE_EFFECT_CLASSES.forEach(function (cls) { badgeEl.classList.remove(cls); });
      if (badge.effect && badge.effect !== "none") {
        badgeEl.classList.add("hero-badge--" + badge.effect);
      }
    }
    var dotEl = document.querySelector("#hero-badge-dot");
    if (dotEl && badge.dotColor) {
      dotEl.style.backgroundColor = badge.dotColor;
      dotEl.style.boxShadow = "0 0 10px " + badge.dotColor;
    }
    if (badge.textMode === "custom" && badge.customText) {
      paintBadge(badge.customText);
    }

    var t = hero.title || {};
    var title = document.querySelector("#hero-title");
    if (title) {
      title.replaceChildren();
      if (t.part1Text) {
        var span1 = el("span", "", t.part1Text);
        if (t.part1Color) span1.style.color = tc(t.part1Color);
        title.append(span1);
      }
      if (t.part1Text && t.part2Text) title.append(el("br"));
      if (t.part2Text) {
        var span2 = el("span", "", t.part2Text);
        if (t.part2Color) span2.style.color = tc(t.part2Color);
        title.append(span2);
      }
    }

    var sub = hero.subtitle || {};
    var subtitle = document.querySelector("#hero-subtitle");
    if (subtitle) {
      subtitle.textContent = sub.text || "";
      subtitle.hidden = sub.visible === false || !sub.text;
      if (sub.color) subtitle.style.color = tc(sub.color);
    }

    var srch = hero.search || {};
    var searchForm = document.querySelector("#hero-search-form");
    if (searchForm) {
      searchForm.hidden = srch.visible === false;
    }
    var searchInput = document.querySelector("#hero-q");
    if (searchInput && srch.placeholder) {
      searchInput.placeholder = srch.placeholder;
    }
    var searchBtn = document.querySelector("#hero-search-btn");
    if (searchBtn) {
      if (srch.buttonColor) {
        searchBtn.style.background = tc(srch.buttonColor);
      }
      if (srch.glowColor) {
        searchBtn.style.boxShadow = "0 0 22px color-mix(in srgb, " + tc(srch.glowColor) + " 40%, transparent)";
      }
    }
  }

  function paintBadge(text) {
    var node = document.querySelector("#hero-count");
    if (node) node.textContent = text;
  }

  function paintCount(products, hero) {
    var badge = (hero && hero.badge) || {};
    if (badge.textMode === "custom" && badge.customText) return paintBadge(badge.customText);
    if (!products) return paintBadge("Каталог 3D-моделей");
    var total = products.length;
    paintBadge(total + " " + Forma.plural(total, "модель", "модели", "моделей") + " в каталоге");
  }

  var heroBg = { mode: "default", layers: [], active: 0, url: "" };

  function paintHeroBackground(background) {
    var section = document.querySelector(".hero");
    var layer = document.querySelector("#hero-bg");
    if (!section || !layer) return;
    var bg = background || {};
    var mode = bg.mode || "default";
    heroBg.mode = mode;
    var starsOn = typeof bg.starsEnabled === "boolean" ? bg.starsEnabled : bg.showStars !== false;
    var glowOn = typeof bg.purpleGlow === "boolean" ? bg.purpleGlow : bg.showGlow !== false;
    section.classList.toggle("hero--no-stars", !starsOn);
    section.classList.toggle("hero--no-glow", !glowOn);
    if (window.FFHeroAtmosphere) {
      window.FFHeroAtmosphere.mount(section, {
        effect: bg.overlayEffect || "none",
        intensity: bg.overlayIntensity != null ? bg.overlayIntensity : 65
      });
    }
    layer.hidden = mode === "default";
    layer.style.background = "";
    if (mode === "default") return;

    if (!heroBg.layers.length) {
      heroBg.layers = [el("div", "hero__bg-img"), el("div", "hero__bg-img")];
      layer.replaceChildren(heroBg.layers[0], heroBg.layers[1], el("div", "hero__bg-overlay"));
    }
    var withImage = mode === "image" || mode === "sync-carousel";
    layer.style.setProperty("--hero-bg-blur", (withImage ? bg.blurPx || 0 : 0) + "px");
    layer.style.setProperty("--hero-bg-overlay", withImage ? String((bg.overlayOpacity || 0) / 100) : "0");
    layer.style.setProperty("--hero-bg-overlay-color", tc(bg.overlayColor, "#07070a"));

    if (mode === "solid") {
      layer.style.background = tc(bg.color);
      setHeroBgImage("");
    } else if (mode === "gradient") {
      layer.style.background = "linear-gradient(" + (bg.gradientAngle || 0) + "deg, " + tc(bg.gradientFrom) + ", " + tc(bg.gradientTo) + ")";
      setHeroBgImage("");
    } else if (mode === "image") {
      layer.style.background = tc(bg.overlayColor);
      setHeroBgImage(FormaSettings.safeImage(bg.imageUrl));
    } else {
      layer.style.background = tc(bg.overlayColor);
    }
  }

  function setHeroBgImage(url) {
    if (!heroBg.layers.length || url === heroBg.url) return;
    heroBg.url = url;
    var current = heroBg.layers[heroBg.active];
    if (!url) {
      heroBg.layers.forEach(function (node) { node.classList.remove("is-on"); });
      return;
    }
    var next = heroBg.layers[1 - heroBg.active];
    next.style.backgroundImage = 'url("' + url.replace(/["\\]/g, "") + '")';
    next.classList.add("is-on");
    current.classList.remove("is-on");
    heroBg.active = 1 - heroBg.active;
  }

  function syncHeroBgWithSlide(item) {
    if (heroBg.mode !== "sync-carousel" || !item || !item.image) return;
    setHeroBgImage(item.image);
  }

  var SHAPE_PATHS = {
    hexagon: "M50 0 L100 25 L100 75 L50 100 L0 75 L0 25 Z",
    diamond: "M50 0 L100 50 L50 100 L0 50 Z",
    heart: "M50 94 C24 74 0 56 0 31 C0 14 13 3 28 3 C38 3 46 9 50 17 C54 9 62 3 72 3 C87 3 100 14 100 31 C100 56 76 74 50 94 Z"
  };
  var SHAPE_CLIP_CSS = {
    hexagon: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
    diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
    heart: "url(#ff-clip-heart)"
  };

  function ensureShapeDefs() {
    if (document.querySelector("#ff-shape-defs")) return;
    var ns = "http://www.w3.org/2000/svg";
    var svgNode = document.createElementNS(ns, "svg");
    svgNode.setAttribute("id", "ff-shape-defs");
    svgNode.setAttribute("width", "0");
    svgNode.setAttribute("height", "0");
    svgNode.setAttribute("aria-hidden", "true");
    svgNode.style.position = "absolute";
    var defs = document.createElementNS(ns, "defs");
    Object.keys(SHAPE_PATHS).forEach(function (name) {
      var clip = document.createElementNS(ns, "clipPath");
      clip.setAttribute("id", "ff-clip-" + name);
      clip.setAttribute("clipPathUnits", "objectBoundingBox");
      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", SHAPE_PATHS[name]);
      path.setAttribute("transform", "scale(0.01)");
      clip.append(path);
      defs.append(clip);
    });
    svgNode.append(defs);
    document.body.append(svgNode);
  }

  function shapeRadius(carousel) {
    var r = (carousel.radiusPx || 0) + "px";
    switch (carousel.shape) {
      case "square": return "0px";
      case "circle": return "50%";
      case "arch": return "50% 50% " + r + " " + r + " / 50% 50% " + r + " " + r;
      case "rounded":
      case "card": return r;
      default: return "0px";
    }
  }

  var SHAPE_SAFE_ZONE = {
    square: { scale: 1, y: 0 },
    rounded: { scale: 1, y: 0 },
    circle: { scale: 0.88, y: 0 },
    arch: { scale: 0.90, y: 2 },
    hexagon: { scale: 0.80, y: 0 },
    card: { scale: 1, y: 0 }
  };

  function applyCarouselShape(root, frame, carousel) {
    var c = carousel || {};
    var isPath = Boolean(SHAPE_PATHS[c.shape]);
    if (isPath) ensureShapeDefs();
    var autoFit = c.autoFitShape !== false;
    var safe = autoFit ? (SHAPE_SAFE_ZONE[c.shape] || { scale: 1, y: 0 }) : { scale: 1, y: 0 };
    var sizeDesktop = c.sizeDesktopPct !== undefined ? c.sizeDesktopPct : (c.sizePct || 100);
    var sizeMobile = c.sizeMobilePct !== undefined ? c.sizeMobilePct : (c.sizePct || 100);
    root.classList.toggle("hero-slider--path", isPath);
    root.classList.toggle("hero-slider--hard-edges", c.softEdges === false);
    root.dataset.shape = c.shape || "rounded";
    root.dataset.fit = c.imageFit || "contain-blur";
    root.dataset.autoFit = autoFit ? "true" : "false";
    root.style.setProperty("--carousel-radius", shapeRadius(c));
    root.style.setProperty("--carousel-clip", SHAPE_CLIP_CSS[c.shape] || "none");
    root.style.setProperty("--carousel-size-desktop", sizeDesktop + "%");
    root.style.setProperty("--carousel-size-mobile", sizeMobile + "%");
    root.style.setProperty("--carousel-size", sizeDesktop + "%");
    root.style.setProperty("--carousel-border-width", (c.borderWidthPx || 0) + "px");
    root.style.setProperty("--carousel-border-w", (c.borderWidthPx || 0) + "px");
    root.style.setProperty("--carousel-border-color", c.borderWidthPx ? tc(c.borderColor) : "transparent");
    root.style.setProperty("--carousel-glow", (c.glowSizePx || 0) + "px");
    root.style.setProperty("--carousel-glow-size", (c.glowSizePx || 0) + "px");
    root.style.setProperty("--carousel-glow-color", c.glowSizePx ? tc(c.glowColor) : "transparent");
    var scaleVal = c.imageScale !== undefined ? c.imageScale : (c.mediaScale !== undefined ? c.mediaScale : 100);
    var offsetX = c.imageOffsetX !== undefined ? c.imageOffsetX : (c.mediaOffsetX || 0);
    var offsetY = c.imageOffsetY !== undefined ? c.imageOffsetY : (c.mediaOffsetY || 0);
    root.style.setProperty("--carousel-scale", String(scaleVal / 100));
    root.style.setProperty("--carousel-offset-x", offsetX + "%");
    root.style.setProperty("--carousel-offset-y", offsetY + "%");
    root.style.setProperty("--carousel-media-scale", String(scaleVal / 100));
    root.style.setProperty("--carousel-media-x", offsetX + "%");
    root.style.setProperty("--carousel-media-y", offsetY + "%");
    root.style.setProperty("--carousel-safe-scale", String(safe.scale));
    root.style.setProperty("--carousel-safe-y", safe.y + "%");

    if (c.glowSizePx) {
      var glow = el("div", "hero-slider__glow");
      glow.setAttribute("aria-hidden", "true");
      glow.append(el("span"));
      frame.prepend(glow);
    }
    if (c.borderWidthPx) {
      var outline = el("div", "hero-slider__outline");
      outline.setAttribute("aria-hidden", "true");
      if (isPath) {
        outline.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + SHAPE_PATHS[c.shape] +
          '" fill="none" style="stroke:' + tc(c.borderColor) + '" stroke-width="' + c.borderWidthPx +
          '" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
      }
      frame.append(outline);
    }
  }

  var TAG_ICONS = {
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    flame: '<path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-3.5-2.5-6.5-6-8.5z"/><path d="M12 14a2 2 0 0 0 2-2c0-1-.5-2-2-3-1.5 1-2 2-2 3a2 2 0 0 0 2 2z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };

  function paintTags(hero) {
    var root = document.querySelector("#hero-tags");
    if (!root) return;
    root.replaceChildren();
    var tags = (hero && Array.isArray(hero.quickTags)) ? hero.quickTags : [];
    tags.forEach(function (tag) {
      if (!tag || tag.visible === false || !tag.label) return;
      var href = FormaSettings.resolveQuickTagHref(tag);
      if (!href) return;
      var item = el("li");
      var cls = "hero-tag-btn";
      if (tag.effect && tag.effect !== "none") cls += " hero-tag-btn--" + tag.effect;
      var link = el("a", cls);
      setLink(link, href);

      var radius = typeof tag.radiusPx === "number" ? tag.radiusPx : 999;
      var borderW = typeof tag.borderWidthPx === "number" ? tag.borderWidthPx : 1;
      link.style.borderRadius = radius + "px";
      link.style.color = tc(tag.textColor, "#9ca3af");
      link.style.backgroundColor = tag.bgTransparent ? "transparent" : tc(tag.bgColor, "#121216");
      link.style.borderWidth = borderW + "px";
      link.style.borderColor = borderW > 0 ? (tag.borderColor || "#27272a") : "transparent";
      link.style.setProperty("--tag-glow", tc(tag.glowColor, "#a855f7"));

      if (tag.displayMode === "icon-text" && tag.iconType && TAG_ICONS[tag.iconType]) {
        var iconSpan = el("span", "hero-tag-btn__icon");
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + TAG_ICONS[tag.iconType] + "</svg>";
        link.append(iconSpan);
      }
      link.append(el("span", "", tag.label));
      item.append(link);
      root.append(item);
    });
    root.hidden = !root.children.length;
  }

  function productSlide(product, badge) {
    var number = Forma.productNumber(product);
    return {
      title: product.name,
      badge: badge,
      price: Forma.formatPrice(product.price),
      meta: (number ? number + " · " : "") + Forma.categoryLabel(product.category),
      image: Forma.safeImageUrl(product.image),
      model: Forma.safeModelUrl(product.model),
      href: Forma.productHref(product.id),
      button: "Открыть"
    };
  }

  function slideItems(products, slider) {
    if (slider.mode === "custom") {
      var custom = slider.slides.filter(function (slide) {
        return slide.title || slide.image || slide.video;
      }).map(function (slide) {
        return {
          badge: slide.badge,
          title: slide.title,
          caption: slide.caption,
          image: FormaSettings.safeImage(slide.image),
          video: FormaSettings.safeVideo(slide.video),
          href: FormaSettings.resolveLink(slide),
          newTab: slide.newTab,
          button: slide.button || "Открыть"
        };
      });
      if (custom.length) return custom;
    }
    if (slider.mode === "selected") {
      var picked = slider.selected.map(function (id) {
        return products.find(function (product) { return product.id === id; });
      }).filter(Boolean);
      if (picked.length) return picked.map(function (product) { return productSlide(product, "Выбор мастера"); });
    }
    if (slider.mode === "cheap" || slider.mode === "expensive") {
      var direction = slider.mode === "cheap" ? 1 : -1;
      return products.slice().sort(function (a, b) {
        return ((Number(a.price) || 0) - (Number(b.price) || 0)) * direction;
      }).slice(0, slider.count).map(function (product) {
        return productSlide(product, slider.mode === "cheap" ? "Выгодно" : "Премиум");
      });
    }
    return products.slice(0, slider.count).map(function (product) {
      return productSlide(product, Forma.isNewProduct(product) ? "Новинка" : "");
    });
  }

  function slideImage(img, src, index, priority) {
    if (index === 0) Forma.setImageSource(img, src, { priority: priority });
    else Forma.deferImageSource(img, src);
  }

  function warmSlide(slide) {
    if (!slide) return;
    slide.querySelectorAll("img[data-ff-src]").forEach(Forma.loadDeferredImage);
    var video = slide.querySelector("video[data-ff-poster]");
    if (video) {
      video.poster = video.getAttribute("data-ff-poster");
      video.removeAttribute("data-ff-poster");
    }
  }

  function buildSlide(item, index, total, carousel) {
    var c = carousel || {};
    var showBadge = c.showBadge !== false;
    var showFilename = c.showFilename !== false;
    var showPrice = c.showPrice !== false;
    var label = item.title || ("Слайд " + (index + 1));
    var slide = el("div", "hero-slider__slide");
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "слайд");
    slide.setAttribute("aria-label", (index + 1) + " из " + total + ": " + label);

    var media = el("div", "hero-slider__media");
    var imageFit = c.imageFit || "contain-blur";
    var autoFit = c.autoFitShape !== false;
    var showBlur = imageFit === "contain-blur" || (autoFit && imageFit !== "contain");
    if (item.video) {
      if (item.image && showBlur) {
        var videoBlur = el("img", "hero-slider__blur");
        videoBlur.alt = "";
        videoBlur.setAttribute("aria-hidden", "true");
        slideImage(videoBlur, item.image, index, "high");
        media.append(videoBlur);
      }
      var video = el("video", "hero-slider__media-main");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = index === 0 ? "auto" : "none";
      video.setAttribute("aria-label", label);
      if (item.image) {
        if (index === 0) {
          video.poster = item.image;
          if (!showBlur) {
            var preload = document.createElement("link");
            preload.rel = "preload";
            preload.as = "image";
            preload.href = item.image;
            preload.setAttribute("fetchpriority", "high");
            document.head.append(preload);
          }
        } else {
          video.setAttribute("data-ff-poster", item.image);
        }
      }
      video.src = item.video;
      media.append(video);
    } else if (item.image) {
      if (showBlur) {
        var blurBg = el("img", "hero-slider__blur");
        blurBg.alt = "";
        blurBg.setAttribute("aria-hidden", "true");
        slideImage(blurBg, item.image, index, "eager");
        media.append(blurBg);
      }
      var photo = el("img", "hero-slider__media-main");
      photo.alt = label;
      photo.width = 800;
      photo.height = 800;
      slideImage(photo, item.image, index, "high");
      media.append(photo);
    } else if (item.model) {
      slide.dataset.model = item.model;
      slide.dataset.alt = "Объёмная модель: " + label;
    }
    slide.append(media);

    var caption = el("div", "hero-slider__caption");
    var text = el("div", "min-w-0");
    if (showBadge && item.badge) text.append(el("span", "hero-slider__badge", item.badge));
    if (showFilename && item.title) text.append(el("span", "hero-slider__name", item.title));
    var hasPrice = showPrice && Boolean(item.price);
    var hasMeta = showBadge && Boolean(item.meta);
    if (hasPrice || hasMeta) {
      var meta = el("span", "hero-slider__meta");
      if (hasPrice) meta.append(el("span", "hero-slider__price", item.price));
      if (hasMeta) meta.append(document.createTextNode((hasPrice ? " · " : "") + item.meta));
      text.append(meta);
    } else if (showFilename && item.caption) {
      text.append(el("span", "hero-slider__meta", item.caption));
    }
    if (text.children.length) caption.append(text);

    if (item.href) {
      var open = el("a", "hero-slider__open");
      setLink(open, item.href, item.newTab);
      open.append(el("span", "", item.button));
      open.insertAdjacentHTML("beforeend", svg("arrow", 16));
      open.setAttribute("aria-label", item.button + ": " + label);
      caption.append(open);
    }
    if (caption.children.length) slide.append(caption);
    return slide;
  }

  function mountModel(slide) {
    if (!slide.dataset.model || slide.dataset.mounted) return;
    slide.dataset.mounted = "1";
    Forma.ensureModelViewer();
    var viewer = document.createElement("model-viewer");
    viewer.setAttribute("src", slide.dataset.model);
    viewer.setAttribute("alt", slide.dataset.alt || "");
    viewer.setAttribute("camera-controls", "");
    viewer.setAttribute("touch-action", "pan-y");
    viewer.setAttribute("interaction-prompt", "none");
    viewer.setAttribute("shadow-intensity", "1");
    viewer.setAttribute("environment-image", "neutral");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) viewer.setAttribute("auto-rotate", "");
    slide.querySelector(".hero-slider__media").append(viewer);
  }

  var teardownSlider = null;

  function initSlider(items, slider, carousel, effects) {
    var root = document.querySelector("#hero-slider");
    if (!root) return;
    if (teardownSlider) teardownSlider();
    teardownSlider = null;
    if (!items.length) {
      root.hidden = true;
      return;
    }
    root.hidden = false;
    var interval = slider.interval * 1000;
    var fxCat = window.FFEffectsCatalog;
    var carPlan = fxCat && typeof fxCat.carouselPlan === "function" ? fxCat.carouselPlan(effects, carousel) : null;
    var motion = heroMotion(effects);

    var frame = el("div", "hero-slider__frame ff-car-stage");
    var slides = items.map(function (item, index) {
      var slide = buildSlide(item, index, items.length, carousel);
      slide.classList.add("ff-car-slide");
      frame.append(slide);
      return slide;
    });
    if (carPlan) {
      fxCat.applyCarouselPlan(root, carPlan);
      root.setAttribute("data-ff-transition-requested", carPlan.requested);
    }

    var controls = el("div", "hero-slider__controls");
    var dots = el("div", "hero-slider__dots");
    var dotButtons = items.map(function (item, index) {
      var dot = el("button", "hero-slider__dot");
      dot.type = "button";
      dot.setAttribute("aria-label", "Показать: " + (item.title || "слайд " + (index + 1)));
      dot.addEventListener("click", function () {
        show(index);
        start();
      });
      dots.append(dot);
      return dot;
    });
    var buttons = el("div", "hero-slider__buttons");
    var prev = iconButton("Предыдущий слайд", "prev");
    var pause = iconButton("Остановить автопрокрутку", "pause");
    var next = iconButton("Следующий слайд", "next");
    pause.hidden = !slider.autoplay;
    buttons.append(prev, pause, next);
    controls.append(dots, buttons);

    applyCarouselShape(root, frame, carousel);
    root.replaceChildren(frame, controls);
    root.setAttribute("role", "region");
    root.setAttribute("aria-roledescription", "карусель");
    root.setAttribute("aria-label", slider.mode === "custom" ? "Главные предложения" : "Модели из каталога");
    root.style.setProperty("--hero-interval", interval + "ms");

    var current = 0;
    var timer = null;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var userPaused = reduced || !slider.autoplay;
    var hoverPaused = false;
    var offscreen = false;
    var sliderAlive = true;

    function paintPause() {
      pause.innerHTML = svg(userPaused ? "play" : "pause");
      pause.setAttribute("aria-label", userPaused ? "Включить автопрокрутку" : "Остановить автопрокрутку");
      pause.setAttribute("aria-pressed", userPaused ? "true" : "false");
    }

    function restartProgress() {
      var dot = dotButtons[current];
      dot.removeAttribute("aria-current");
      void dot.offsetWidth;
      dot.setAttribute("aria-current", "true");
    }

    function syncVideos() {
      slides.forEach(function (slide, i) {
        var video = slide.querySelector("video");
        if (!video) return;
        if (i === current && !reduced && !offscreen) {
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () {});
        } else {
          video.pause();
        }
      });
    }

    var shown = false;

    function show(index, dir) {
      var from = shown ? current : -1;
      current = (index + items.length) % items.length;
      warmSlide(slides[current]);
      if (from !== -1) warmSlide(slides[(current + 1) % items.length]);
      if (carPlan) {
        var step = dir || (current >= from ? 1 : -1);
        fxCat.carouselGo(root, slides, from, current, step);
      }
      shown = true;
      if (motion && motion.trigger === "on-change" && from !== -1 && from !== current) {
        var caption = slides[current].querySelector(".hero-slider__caption");
        if (caption) fxCat.replayMotion(caption, "hero");
      }
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle("is-active", active);
        slide.toggleAttribute("inert", !active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        dotButtons[i].setAttribute("aria-current", active ? "true" : "false");
      });
      restartProgress();
      syncHeroBgWithSlide(items[current]);
      mountModel(slides[current]);
      mountModel(slides[(current + 1) % items.length]);
      syncVideos();
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      var playing = !userPaused && !document.hidden && items.length > 1;
      root.classList.toggle("is-playing", playing);
      root.classList.toggle("is-paused", hoverPaused || offscreen);
      frame.setAttribute("aria-live", playing ? "off" : "polite");
      restartProgress();
      if (!playing || hoverPaused || offscreen) return;
      timer = setInterval(function () {
        show(current + 1, 1);
      }, interval);
    }

    function hold(state) {
      hoverPaused = state;
      if (state) {
        stop();
        root.classList.add("is-paused");
        warmSlide(slides[(current + 1) % items.length]);
        warmSlide(slides[(current - 1 + items.length) % items.length]);
      } else {
        root.classList.remove("is-paused");
        start();
      }
    }

    prev.addEventListener("click", function () {
      show(current - 1, -1);
      start();
    });
    next.addEventListener("click", function () {
      show(current + 1, 1);
      start();
    });
    pause.addEventListener("click", function () {
      userPaused = !userPaused;
      paintPause();
      start();
    });

    var listeners = new AbortController();
    var options = { signal: listeners.signal };
    frame.addEventListener("mouseenter", function () { hold(true); });
    frame.addEventListener("mouseleave", function () { hold(false); });
    root.addEventListener("focusin", function (event) {
      if (!buttons.contains(event.target) && !dots.contains(event.target)) hold(true);
    }, options);
    root.addEventListener("focusout", function () {
      if (hoverPaused) hold(false);
    }, options);
    document.addEventListener("visibilitychange", start, options);
    root.addEventListener("touchstart", function () {
      warmSlide(slides[(current + 1) % items.length]);
      warmSlide(slides[(current - 1 + items.length) % items.length]);
    }, { signal: listeners.signal, passive: true });
    var viewObserver = null;
    if ("IntersectionObserver" in window) {
      viewObserver = new IntersectionObserver(function (entries) {
        var next = !entries[entries.length - 1].isIntersecting;
        if (next === offscreen) return;
        offscreen = next;
        start();
        syncVideos();
      }, { rootMargin: "80px 0px" });
      viewObserver.observe(root);
    }
    if (items.length > 1) {
      Forma.afterImageSettled(slides[0].querySelector("img.hero-slider__media-main, img"), function () {
        if (sliderAlive) warmSlide(slides[(current + 1) % items.length]);
      });
    }
    teardownSlider = function () {
      sliderAlive = false;
      if (viewObserver) viewObserver.disconnect();
      listeners.abort();
      stop();
      slides.forEach(function (slide) {
        var video = slide.querySelector("video");
        if (video) video.pause();
      });
    };

    if (items.length < 2) controls.hidden = true;
    paintPause();
    show(0);
    start();
  }

  var COL_RETURN_KEY = "ff-collection-return";
  var pendingScrollRestore = null;

  function readCollectionReturn() {
    try {
      var raw = sessionStorage.getItem(COL_RETURN_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      if (parsed.ts && Date.now() - parsed.ts > 30 * 60 * 1000) {
        sessionStorage.removeItem(COL_RETURN_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearCollectionReturn() {
    try {
      sessionStorage.removeItem(COL_RETURN_KEY);
    } catch (e) {}
  }

  function saveCollectionReturn(colId) {
    var scrollY = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
    var payload = {
      url: location.pathname + location.search + location.hash,
      pathname: location.pathname,
      scrollY: scrollY,
      collection: colId || "",
      ts: Date.now()
    };
    try {
      sessionStorage.setItem(COL_RETURN_KEY, JSON.stringify(payload));
    } catch (e) {}
    try {
      var prevState = history.state && typeof history.state === "object" ? Object.assign({}, history.state) : {};
      prevState.ffScrollY = scrollY;
      prevState.ffCollection = colId || "";
      history.replaceState(prevState, "", location.href);
    } catch (e) {}
  }

  function scrollToInstant(y) {
    var docEl = document.documentElement;
    var prevBehavior = docEl.style.scrollBehavior;
    docEl.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    docEl.style.scrollBehavior = prevBehavior;
  }

  function scheduleCollectionScrollRestore(saved) {
    if (!saved || typeof saved.scrollY !== "number") return;
    var targetY = Math.max(0, saved.scrollY);
    var stopped = false;
    var timers = [];

    function stop() {
      if (stopped) return;
      stopped = true;
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (evt) {
        window.removeEventListener(evt, stop, { passive: true });
      });
      clearCollectionReturn();
      if ("scrollRestoration" in history) {
        try { history.scrollRestoration = "auto"; } catch (e) {}
      }
    }

    function applyScroll() {
      if (stopped) return;
      scrollToInstant(targetY);
    }

    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (evt) {
      window.addEventListener(evt, stop, { passive: true });
    });

    requestAnimationFrame(function () {
      applyScroll();
      requestAnimationFrame(function () {
        applyScroll();
      });
    });

    [120, 320, 650].forEach(function (delay) {
      timers.push(setTimeout(function () {
        if (stopped) return;
        if (Math.abs((window.scrollY || window.pageYOffset || 0) - targetY) > 4) {
          applyScroll();
        }
      }, delay));
    });

    timers.push(setTimeout(stop, 900));
  }

  (function checkPendingReturn() {
    var saved = readCollectionReturn();
    if (!saved) return;
    var samePath = !saved.pathname || saved.pathname === location.pathname;
    if (!samePath) return;
    pendingScrollRestore = saved;
    if ("scrollRestoration" in history) {
      try { history.scrollRestoration = "manual"; } catch (e) {}
    }
  })();

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    var saved = readCollectionReturn();
    if (saved && (!saved.pathname || saved.pathname === location.pathname)) {
      scheduleCollectionScrollRestore(saved);
    }
  });

  var COL_POSITIONS = {
    center: "center center",
    top: "center top",
    bottom: "center bottom",
    left: "left center",
    right: "right center"
  };

  var lastCollectionsKey = "";
  var COL_RATIO_KEY = "ff-col-ratios";

  function readColRatios() {
    try {
      var parsed = JSON.parse(localStorage.getItem(COL_RATIO_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function rememberColRatio(url, ratio) {
    var map = readColRatios();
    if (map[url] === ratio) return;
    delete map[url];
    map[url] = ratio;
    var keys = Object.keys(map);
    while (keys.length > 60) delete map[keys.shift()];
    try { localStorage.setItem(COL_RATIO_KEY, JSON.stringify(map)); } catch (e) {}
  }

  function initCollections(products, settings) {
    var root = document.querySelector("#collections-grid");
    if (!root) return;
    var titleEl = document.querySelector("#collections-title");
    var subEl = document.querySelector("#collections-subtitle");
    if (titleEl && settings && settings.collectionsTitle) {
      titleEl.textContent = settings.collectionsTitle;
    }
    if (subEl && settings) {
      subEl.textContent = settings.collectionsSubtitle || "";
      subEl.hidden = !settings.collectionsSubtitle;
    }

    var list = (settings && Array.isArray(settings.collections))
      ? settings.collections.filter(function (c) { return c && c.id && c.title && c.visible !== false; })
      : [];

    var allProducts = Array.isArray(products) ? products : [];
    var grid = (settings && settings.collectionsGrid) || {};
    var colsDesktop = Math.min(4, Math.max(1, Number(grid.desktop) || 3));
    var colsMobile = Math.min(3, Math.max(1, Number(grid.mobile) || 1));
    var uniformAspect = (grid.uniformAspect && grid.uniformAspect !== "auto") ? String(grid.uniformAspect) : "";

    var colKey = JSON.stringify({
      d: colsDesktop,
      m: colsMobile,
      ua: uniformAspect,
      list: list.map(function (c) {
        var cnt = 0;
        for (var i = 0; i < allProducts.length; i++) {
          if (Forma.productCollections(allProducts[i]).indexOf(c.id) !== -1) cnt++;
        }
        return [
          c.id, c.title, c.description || "", c.coverUrl || "",
          c.cardAspect || "", c.imageFit || "", c.objectPosition || "",
          c.imageZoom || 100, c.cardSpan || 1,
          c.showTitle !== false, c.showDescription !== false, c.showCount !== false,
          c.frameless === true, cnt
        ];
      })
    });
    if (colKey === lastCollectionsKey && root.children.length > 0) return;
    lastCollectionsKey = colKey;

    root.querySelectorAll(".col-card").forEach(Forma.unwatchOffscreen);
    root.replaceChildren();
    if (!list.length) {
      root.append(el("li", "text-mute", "Коллекции пока не добавлены."));
      return;
    }

    root.className = "col-grid mt-8 grid items-stretch gap-4";
    root.style.setProperty("--col-cols-d", String(colsDesktop));
    root.style.setProperty("--col-cols-m", String(colsMobile));
    list.forEach(function (col) {
      var items = allProducts.filter(function (p) {
        return Forma.productCollections(p).indexOf(col.id) !== -1;
      });
      var coverUrl = FormaSettings.safeImage(col.coverUrl);
      if (!coverUrl) {
        var fallbackProd = items.find(function (item) { return Forma.safeImageUrl(item.image); });
        if (fallbackProd) coverUrl = Forma.safeImageUrl(fallbackProd.image);
      }

      var fit = col.imageFit || "contain";
      var aspect = uniformAspect || col.cardAspect || "4/3";
      var isAutoAspect = aspect === "auto";
      var pos = col.objectPosition || "center";
      var span = Math.max(1, Number(col.cardSpan) || 1);
      var zoom = Math.min(200, Math.max(100, Number(col.imageZoom) || 100));
      var frameless = col.frameless === true;
      var showTitle = col.showTitle !== false;

      var linkCls = frameless
        ? "col-card col-card--frameless group flex h-full flex-col overflow-hidden rounded-2xl transition"
        : "col-card group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-accent/50";
      var link = el("a", linkCls);
      link.href = "catalog.html?collection=" + encodeURIComponent(col.id);
      link.setAttribute("data-collection-id", col.id);
      if (!showTitle && col.title) link.setAttribute("aria-label", col.title);
      link.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
        saveCollectionReturn(col.id);
      });

      var mediaCls = frameless
        ? "col-card__media relative w-full shrink-0 overflow-hidden"
        : "col-card__media relative w-full shrink-0 overflow-hidden bg-night/80";
      var media = el("div", mediaCls);
      var knownRatio = isAutoAspect && coverUrl ? readColRatios()[coverUrl] : "";
      media.style.aspectRatio = isAutoAspect ? (/^\d+ \/ \d+$/.test(knownRatio) ? knownRatio : "4 / 3") : aspect;

      if (coverUrl) {
        var img = el("img", "col-card__img");
        img.alt = col.title || "";
        if (isAutoAspect) {
          img.addEventListener("load", function () {
            if (!img.naturalWidth || !img.naturalHeight) return;
            var ratio = img.naturalWidth + " / " + img.naturalHeight;
            media.style.aspectRatio = ratio;
            rememberColRatio(coverUrl, ratio);
          });
        }
        Forma.setImageSource(img, coverUrl, { priority: "lazy" });
        var cssPos = COL_POSITIONS[pos] || COL_POSITIONS.center;
        var resolvedFit = (fit === "natural") ? "contain" : fit;
        img.style.setProperty("--col-zoom", String(zoom / 100));
        img.style.transformOrigin = cssPos;
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.display = "block";
        img.style.objectFit = resolvedFit;
        img.style.objectPosition = cssPos;
        media.append(img);
      } else {
        var ph = el("span", "card-media__placeholder block h-full min-h-44 w-full");
        media.append(ph);
      }
      link.append(media);

      if (showTitle) {
        var body = el("div", "col-card__body flex flex-1 flex-col gap-1 p-3 sm:p-4");
        body.append(el("h3", "col-card__title font-extrabold tracking-tight text-ink", col.title));
        if (col.showDescription !== false && col.description) {
          body.append(el("p", "line-clamp-2 text-xs text-mute/90", col.description));
        }
        if (col.showCount !== false) {
          var metaText = items.length
            ? (items.length + " " + Forma.plural(items.length, "модель", "модели", "моделей"))
            : "Пока пусто";
          body.append(el("p", "mt-0.5 text-sm font-semibold text-mute", metaText));
        }
        link.append(body);
      }

      var item = el("li");
      item.style.setProperty("--col-span-d", String(Math.min(span, colsDesktop)));
      item.style.setProperty("--col-span-m", String(Math.min(span, colsMobile)));
      item.append(link);
      root.append(item);
      Forma.watchOffscreen(link);
    });
  }

  var heroEntranceDone = false;
  function initHeroEntrance(entrance) {
    var section = document.querySelector(".hero");
    if (!section) return;
    var ent = entrance && typeof entrance === "object" ? entrance : {};
    var preset = ent.preset || "none";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.style.setProperty("--hero-ent-dur", (ent.durationMs || 700) + "ms");
    section.style.setProperty("--hero-ent-delay", (ent.delayMs || 80) + "ms");
    if (preset === "none" || reduced) {
      section.removeAttribute("data-entrance");
      section.classList.remove("hero--ent-ready", "hero--entered");
      return;
    }
    section.setAttribute("data-entrance", preset);
    if (heroEntranceDone) {
      section.classList.add("hero--entered");
      return;
    }
    section.classList.add("hero--ent-ready");
    function trigger() {
      if (heroEntranceDone) return;
      heroEntranceDone = true;
      requestAnimationFrame(function () {
        section.classList.add("hero--entered");
      });
    }
    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
          obs.disconnect();
          trigger();
        }
      }, { threshold: 0.08 });
      obs.observe(section);
    } else {
      trigger();
    }
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickShowcaseProducts(products, showcaseCfg) {
    var list = Array.isArray(products) ? products.slice() : [];
    if (!list.length) return [];
    var cfg = showcaseCfg && typeof showcaseCfg === "object" ? showcaseCfg : {};
    var days = Math.max(0, Math.round(Number(cfg.rotationDays) || 0));
    var manualSeed = Math.max(0, Math.round(Number(cfg.rotationSeed) || 0));
    if (days > 0 || manualSeed > 0) {
      var period = days > 0 ? Math.floor(Math.floor(Date.now() / 86400000) / days) : 0;
      var seed = (Math.imul(period + 1, 2654435761) + Math.imul(manualSeed, 1597334677)) >>> 0;
      var rand = mulberry32(seed || 1);
      for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
    }
    var isMobile = window.matchMedia && window.matchMedia("(max-width: 767px)").matches;
    var limit = isMobile
      ? Math.max(1, Math.min(30, Math.round(Number(cfg.mobileCount) || 6)))
      : Math.max(1, Math.min(60, Math.round(Number(cfg.desktopCount) || 15)));
    return list.slice(0, limit);
  }

  var lastShowcaseKey = "";
  var showcaseState = { products: null, settings: null };

  function initHomeShowcase(products, settings) {
    var grid = document.querySelector("#catalog-grid");
    if (!grid) return;
    showcaseState.products = products;
    showcaseState.settings = settings;
    var cfg = (settings && settings.homeShowcase) || {};
    var picked = pickShowcaseProducts(products, cfg);
    var key = (heroHasImage ? "h|" : "c|") + picked.map(function (p) { return p.id; }).join("|");
    if (key === lastShowcaseKey && grid.children.length > 0) return;
    lastShowcaseKey = key;

    var headingLevel = Number(grid.dataset.heading) || 3;
    if (typeof Forma.cleanupCards === "function") Forma.cleanupCards(grid);
    grid.replaceChildren();
    if (!picked.length) {
      var empty = el("p", "col-span-full py-10 text-center text-mute", "Каталог пока пуст. Загляните чуть позже.");
      grid.append(empty);
      return;
    }
    var gridTop = grid.getBoundingClientRect().top;
    var aboveFold = gridTop < (window.innerHeight || 800);
    var eagerCount = aboveFold ? Forma.firstScreenCount(grid) : 0;
    var keyIndex = heroHasImage ? -1 : 0;
    picked.forEach(function (product, index) {
      grid.append(Forma.createProductCard(product, index, headingLevel, {
        isNew: Forma.isNewProduct(product),
        eagerCount: eagerCount,
        keyIndex: keyIndex
      }));
    });
  }

  if (window.matchMedia) {
    var mqMobile = window.matchMedia("(max-width: 767px)");
    var onMqChange = function () {
      if (showcaseState.products && showcaseState.settings) {
        initHomeShowcase(showcaseState.products, showcaseState.settings);
      }
    };
    if (typeof mqMobile.addEventListener === "function") mqMobile.addEventListener("change", onMqChange);
    else if (typeof mqMobile.addListener === "function") mqMobile.addListener(onMqChange);
  }

  var settingsReady = FormaSettings.load();
  var cachedInitial = typeof Forma.getCachedProducts === "function" ? Forma.getCachedProducts() : null;
  var productsReady = Forma.loadProducts().catch(function () { return cachedInitial; });
  var sliderKey = "";
  var heroHasImage = false;

  function paintSlider(products, slider, carousel, hero, effects) {
    var heroMedia = hero && hero.media && hero.media.source === "custom" && hero.media.imageUrl ? hero.media : null;
    var items = heroMedia
      ? [{ type: "custom", image: heroMedia.imageUrl, name: "", title: "" }]
      : slideItems(products || [], slider);
    var key = JSON.stringify([slider, carousel, heroMedia, heroMotion(effects), effects && effects.lowPowerMode, items]);
    if (key === sliderKey) return;
    sliderKey = key;
    heroHasImage = Boolean(items[0] && items[0].image);
    initSlider(items, slider, carousel, effects);
  }

  function paintHomeCta(homeCta) {
    var section = document.querySelector("#order");
    if (!section) return;
    var cfg = homeCta && typeof homeCta === "object" ? homeCta : {};
    if (cfg.enabled === false) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    var titleEl = document.querySelector("#order-title");
    var textEl = document.querySelector("#order-text");
    var btnEl = document.querySelector("#order-btn");
    if (titleEl) {
      titleEl.textContent = cfg.title || "";
      titleEl.hidden = !cfg.title;
    }
    if (textEl) {
      textEl.textContent = cfg.text || "";
      textEl.hidden = !cfg.text;
    }
    if (btnEl) {
      var href = FormaSettings.safeHref(cfg.buttonUrl);
      if (cfg.buttonText && href) {
        btnEl.textContent = cfg.buttonText;
        btnEl.href = href;
        if (cfg.openInNewTab) {
          btnEl.target = "_blank";
          btnEl.rel = "noopener noreferrer";
        } else {
          btnEl.removeAttribute("target");
          btnEl.removeAttribute("rel");
        }
        btnEl.hidden = false;
      } else {
        btnEl.hidden = true;
      }
    }
  }

  settingsReady.then(function (result) {
    var settings = result.settings;
    paintTexts(settings.hero, settings.effects);
    paintHeroBackground(settings.hero.background);
    paintTags(settings.hero);
    paintHomeCta(settings.homeCta);
    if (cachedInitial) {
      paintCount(cachedInitial, settings.hero);
      paintSlider(cachedInitial, settings.slider, settings.carousel, settings.hero, settings.effects);
      document.documentElement.classList.remove("ff-hero-pending");
      initHomeShowcase(cachedInitial, settings);
      initCollections(cachedInitial, settings);
    }
  });

  Promise.all([settingsReady, productsReady]).then(function (values) {
    var settings = values[0].settings;
    var products = values[1];
    paintCount(products, settings.hero);
    paintSlider(products, settings.slider, settings.carousel, settings.hero, settings.effects);
    document.documentElement.classList.remove("ff-hero-pending");
    initHomeShowcase(products, settings);
    initCollections(products, settings);
    if (pendingScrollRestore) {
      var saved = pendingScrollRestore;
      pendingScrollRestore = null;
      scheduleCollectionScrollRestore(saved);
    }
  }).catch(function () {
    document.documentElement.classList.remove("ff-hero-pending");
  });
})();
