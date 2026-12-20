(function () {
  var grid = document.querySelector("#catalog-grid");
  if (!grid || !window.Forma) return;

  var filters = document.querySelector("#filters");
  var count = document.querySelector("#catalog-count");
  var search = document.querySelector("#catalog-q");
  var sortSelect = document.querySelector("#catalog-sort");
  var section = document.querySelector("#catalog");
  var catalogTitle = document.querySelector("#catalog-title");
  var collectionBar = document.querySelector("#collection-bar");
  var collectionBack = document.querySelector("#collection-back");
  var collectionDesc = document.querySelector("#collection-desc");
  var headingLevel = Number(grid.dataset.heading) || 2;
  var SORTS = ["new", "cheap", "expensive"];
  var isCatalogPage = location.pathname.indexOf("catalog.html") !== -1;

  var params = new URLSearchParams(location.search);
  var state = {
    q: params.get("q") || "",
    sort: SORTS.indexOf(params.get("sort")) !== -1 ? params.get("sort") : "new",
    filter: params.get("f") || "all",
    collection: params.get("collection") || ""
  };
  var products = [];
  var collections = [];
  var catalogConfig = {
    showFilters: true,
    gapPx: 8,
    filterButtons: [
      { id: "flt-all", label: "Все", filterType: "all", filterValue: "", visible: true, order: 0 },
      { id: "flt-new", label: "Новинки", filterType: "tag", filterValue: "Новинки", visible: true, order: 1 },
      { id: "flt-figures", label: "Фигуры", filterType: "collection", filterValue: "figures", visible: true, order: 2 }
    ]
  };
  var loaded = false;

  var FILTER_ICONS = window.FFFilterIcons || null;

  function findFilterButtonById(btnId) {
    var list = catalogConfig.filterButtons || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === btnId) return list[i];
    }
    return null;
  }

  function filterKeyForButton(btn) {
    if (!btn) return "all";
    if (btn.filterType === "all") return "all";
    return "btn:" + btn.id;
  }

  function isButtonActive(btn) {
    var f = state.filter;
    if (btn.filterType === "all") return f === "all" || f === "btn:" + btn.id;
    if (f === "btn:" + btn.id) return true;
    if (f === "new" && btn.filterType === "tag" && String(btn.filterValue || "").toLowerCase() === "новинки") return true;
    if (f.indexOf("tag:") === 0 && btn.filterType === "tag" && f.slice(4).toLowerCase() === String(btn.filterValue || "").toLowerCase()) return true;
    if (f.indexOf("cat:") === 0 && btn.filterType === "collection" && f.slice(4) === String(btn.filterValue || "")) return true;
    return false;
  }

  function matchesConfiguredButton(btn, product, order) {
    var val = String(btn.filterValue || "").trim();
    var valLow = val.toLowerCase();
    if (btn.filterType === "all") return true;
    if (btn.filterType === "tag") {
      if (!val) return true;
      var hasTag = Forma.productTags(product).some(function (t) { return String(t).toLowerCase() === valLow; });
      if (hasTag) return true;
      if (valLow === "новинки" || valLow === "new") return order < Forma.NEW_COUNT;
      if (String(product.category || "").toLowerCase() === valLow) return true;
      if (String(Forma.categoryLabel(product.category) || "").toLowerCase() === valLow) return true;
      return false;
    }
    if (btn.filterType === "collection") {
      if (!val) return true;
      if (Forma.productCollections(product).indexOf(val) !== -1) return true;
      if ((product.category || "") === val) return true;
      return false;
    }
    if (btn.filterType === "search") {
      return val ? Forma.matchesQuery(product, val) : true;
    }
    return true;
  }

  function matchesFilter(product, order) {
    if (state.collection) {
      if (Forma.productCollections(product).indexOf(state.collection) === -1) return false;
    }
    var id = state.filter;
    if (id === "all") return true;
    if (id === "new") return order < Forma.NEW_COUNT;
    if (id === "fav") return Forma.favorites.has(product.id);
    if (id.indexOf("btn:") === 0) {
      var btn = findFilterButtonById(id.slice(4));
      return btn ? matchesConfiguredButton(btn, product, order) : true;
    }
    if (id.indexOf("cat:") === 0) return (product.category || "") === id.slice(4);
    if (id.indexOf("tag:") === 0) return Forma.productTags(product).indexOf(id.slice(4)) !== -1;
    return true;
  }

  function syncUrl() {
    var next = new URLSearchParams(location.search);
    ["q", "sort", "f", "collection"].forEach(function (key) {
      next.delete(key);
    });
    if (state.q.trim()) next.set("q", state.q.trim());
    if (state.sort !== "new") next.set("sort", state.sort);
    if (state.filter !== "all") next.set("f", state.filter);
    if (state.collection) next.set("collection", state.collection);
    var query = next.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  }

  function findCollection(id) {
    if (!id) return null;
    for (var i = 0; i < collections.length; i++) {
      if (collections[i] && collections[i].id === id) return collections[i];
    }
    return null;
  }

  function paintCollectionHeader() {
    if (!isCatalogPage) return;
    var active = findCollection(state.collection);
    if (state.collection) {
      var titleText = active ? active.title : state.collection;
      if (catalogTitle) catalogTitle.textContent = titleText;
      document.title = titleText + " — Коллекция — FearlessForge";
      if (collectionBar) collectionBar.hidden = false;
      if (collectionDesc) {
        var showDesc = active && active.showDescription !== false && active.description;
        collectionDesc.textContent = showDesc ? active.description : "";
        collectionDesc.hidden = !showDesc;
      }
    } else {
      if (catalogTitle) catalogTitle.textContent = "Каталог моделей";
      document.title = "Каталог моделей — FearlessForge";
      if (collectionBar) collectionBar.hidden = true;
      if (collectionDesc) {
        collectionDesc.textContent = "";
        collectionDesc.hidden = true;
      }
    }
  }

  function buildFilterIcon(btn) {
    var icon = btn && (btn.icon || btn.iconType);
    if (!icon || icon === "none") return null;
    var wrap = document.createElement("span");
    wrap.className = "cat-filter-btn__icon";
    wrap.setAttribute("aria-hidden", "true");
    if (icon === "custom" && btn.iconUrl) {
      wrap.className += " cat-filter-btn__media";
      var img = document.createElement("img");
      img.className = "cat-filter-btn__icon--img";
      img.src = btn.iconUrl;
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      wrap.append(img);
      return wrap;
    }
    if (FILTER_ICONS && FILTER_ICONS.has(icon)) {
      wrap.innerHTML = FILTER_ICONS.svg(icon);
      return wrap;
    }
    return null;
  }

  function paintFilters() {
    if (!filters) return;
    filters.replaceChildren();
    if (catalogConfig.showFilters === false && state.filter !== "fav") {
      filters.hidden = true;
      return;
    }
    filters.hidden = false;
    var gap = typeof catalogConfig.gapPx === "number" ? catalogConfig.gapPx : 8;
    filters.style.gap = gap + "px";

    var list = (catalogConfig.filterButtons || [])
      .filter(function (b) { return b && b.visible !== false && (b.label || buildFilterIcon(b)); })
      .slice()
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    list.forEach(function (btn) {
      var button = document.createElement("button");
      var active = isButtonActive(btn);
      var mode = btn.displayMode === "text" ? "text-only" : (btn.displayMode || "text-only");
      var iconNode = mode !== "text-only" ? buildFilterIcon(btn) : null;
      var effectiveMode = iconNode ? mode : "text-only";
      if (effectiveMode !== "icon-only" && !btn.label && iconNode) effectiveMode = "icon-only";

      var customMedia = Boolean(iconNode && btn.icon === "custom");
      var cls = "cat-filter-btn";
      if (effectiveMode === "icon-only") cls += " cat-filter-btn--icon-only";
      if (customMedia) cls += " cat-filter-btn--custom-media";
      if (btn.effect && btn.effect !== "none") cls += " cat-filter-btn--" + btn.effect;

      button.type = "button";
      button.className = cls;
      button.setAttribute("aria-pressed", active ? "true" : "false");

      var radius = typeof btn.radiusPx === "number" ? btn.radiusPx : 999;
      var bw = typeof btn.borderWidth === "number" ? btn.borderWidth : 1;
      button.style.borderRadius = radius + "px";
      button.style.borderWidth = bw + "px";
      if (typeof catalogConfig.fontSizePx === "number") button.style.fontSize = catalogConfig.fontSizePx + "px";
      if (typeof catalogConfig.heightPx === "number") {
        button.style.minHeight = catalogConfig.heightPx + "px";
        if (effectiveMode === "icon-only") {
          button.style.width = catalogConfig.heightPx + "px";
          button.style.height = catalogConfig.heightPx + "px";
        }
      }
      if (effectiveMode !== "icon-only" && typeof catalogConfig.paddingY === "number" && typeof catalogConfig.paddingX === "number") {
        button.style.padding = catalogConfig.paddingY + "px " + catalogConfig.paddingX + "px";
      }
      if (customMedia) {
        button.style.setProperty("--flt-radius", radius + "px");
        button.style.setProperty("--flt-bw", bw + "px");
        if (typeof catalogConfig.heightPx === "number") button.style.setProperty("--flt-h", catalogConfig.heightPx + "px");
        button.style.setProperty("--icon-scale", String((btn.iconScale || 100) / 100));
        button.style.setProperty("--icon-x", (btn.iconOffsetX || 0) + "%");
        button.style.setProperty("--icon-y", (btn.iconOffsetY || 0) + "%");
        button.style.setProperty("--icon-fit", btn.iconFit === "contain" ? "contain" : "cover");
        if (effectiveMode !== "icon-only") {
          button.style.paddingTop = "4px";
          button.style.paddingBottom = "4px";
          if (effectiveMode === "icon-text") button.style.paddingLeft = "4px";
          if (effectiveMode === "text-icon") button.style.paddingRight = "4px";
        }
      }
      if (catalogConfig.animate === false) button.style.transition = "none";

      if (active) {
        button.style.color = FormaSettings.themeColor(btn.activeTextColor, "#c084fc");
        button.style.backgroundColor = FormaSettings.themeColor(btn.activeBgColor, "#2a183d");
        button.style.borderColor = bw > 0 ? FormaSettings.themeColor(btn.activeBorderColor, "#a855f7") : "transparent";
        button.style.setProperty("--flt-glow", FormaSettings.themeColor(btn.activeGlowColor || btn.glowColor, "#a855f7"));
        if (btn.effect === "none" && btn.activeGlowColor) {
          button.style.boxShadow = "0 0 14px color-mix(in srgb, " + FormaSettings.themeColor(btn.activeGlowColor) + " 40%, transparent)";
        }
      } else {
        button.style.color = FormaSettings.themeColor(btn.textColor, "#9ca3af");
        button.style.backgroundColor = btn.transparentBg ? "transparent" : FormaSettings.themeColor(btn.bgColor, "#121216");
        button.style.borderColor = bw > 0 ? (btn.borderColor || "#27272a") : "transparent";
        button.style.setProperty("--flt-glow", FormaSettings.themeColor(btn.glowColor, "#a855f7"));
      }

      if (effectiveMode === "icon-only") {
        var labelText = btn.label || "Фильтр";
        button.setAttribute("aria-label", labelText);
        button.title = labelText;
        button.append(iconNode);
      } else {
        var span = document.createElement("span");
        span.textContent = btn.label || "";
        if (effectiveMode === "icon-text") button.append(iconNode, span);
        else if (effectiveMode === "text-icon") button.append(span, iconNode);
        else button.append(span);
      }

      button.addEventListener("click", function () {
        apply({ filter: filterKeyForButton(btn) });
      });
      filters.append(button);
    });

    if (Forma.favorites.count() > 0 || state.filter === "fav") {
      var favBtn = document.createElement("button");
      var favActive = state.filter === "fav";
      favBtn.type = "button";
      favBtn.textContent = "Избранное";
      favBtn.setAttribute("aria-pressed", favActive ? "true" : "false");
      favBtn.className = "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition active:scale-95 " +
        (favActive
          ? "border-accent/60 bg-accent/15 text-accent-soft"
          : "border-line bg-panel text-mute hover:border-white/20 hover:text-ink");
      favBtn.addEventListener("click", function () {
        apply({ filter: "fav" });
      });
      filters.append(favBtn);
    }

    if (!filters.children.length) filters.hidden = true;
  }

  function emptyState() {
    var box = document.createElement("div");
    box.className = "col-span-full flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-panel/60 px-6 py-14 text-center";
    var text = document.createElement("p");
    text.className = "text-mute";
    if (!products.length) {
      text.textContent = "Каталог пока пуст. Загляните чуть позже.";
      box.append(text);
      return box;
    }
    text.textContent = state.filter === "fav" && !state.q.trim()
      ? "В избранном пока пусто. Нажмите на сердечко у модели, чтобы сохранить её."
      : (state.collection && !state.q.trim() && state.filter === "all"
        ? "В этой коллекции пока нет моделей."
        : "Ничего не нашлось. Попробуйте другое название или сбросьте фильтры.");
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "inline-flex min-h-11 items-center rounded-xl border border-line bg-white/5 px-5 text-sm font-semibold text-ink transition hover:border-accent/50 hover:text-accent-soft";
    reset.textContent = state.collection ? "Показать весь каталог" : "Сбросить фильтры";
    reset.addEventListener("click", function () {
      apply({ q: "", filter: "all", collection: "" });
      if (search) search.focus();
    });
    box.append(text, reset);
    return box;
  }

  function paintGrid() {
    var list = products
      .map(function (product, order) {
        return { product: product, order: order };
      })
      .filter(function (entry) {
        return matchesFilter(entry.product, entry.order) && Forma.matchesQuery(entry.product, state.q);
      });

    if (state.sort === "cheap" || state.sort === "expensive") {
      var direction = state.sort === "cheap" ? 1 : -1;
      list.sort(function (a, b) {
        return direction * ((Number(a.product.price) || 0) - (Number(b.product.price) || 0)) || a.order - b.order;
      });
    }

    grid.setAttribute("data-ff-view", state.filter === "fav" ? "favorites" : "all");
    grid.replaceChildren();
    list.forEach(function (entry, index) {
      grid.append(Forma.createProductCard(entry.product, index, headingLevel, {
        isNew: entry.order < Forma.NEW_COUNT
      }));
    });
    if (!list.length) grid.append(emptyState());

    if (count) {
      var total = state.collection
        ? products.filter(function (product) {
            return Forma.productCollections(product).indexOf(state.collection) !== -1;
          }).length
        : products.length;
      count.textContent = "Показано " + list.length + " из " + total + " " + Forma.plural(total, "модели", "моделей", "моделей");
    }
  }

  function paint() {
    if (!loaded) return;
    if (search && search.value !== state.q) search.value = state.q;
    if (sortSelect) sortSelect.value = state.sort;
    paintCollectionHeader();
    paintFilters();
    paintGrid();
  }

  function apply(next) {
    if (typeof next.q === "string") state.q = next.q;
    if (next.sort && SORTS.indexOf(next.sort) !== -1) state.sort = next.sort;
    if (typeof next.filter === "string") state.filter = next.filter || "all";
    if (typeof next.collection === "string") state.collection = next.collection;
    syncUrl();
    paint();
  }

  function scrollToCatalog() {
    if (!section) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  if (search) {
    search.value = state.q;
    search.addEventListener("input", function () {
      apply({ q: search.value });
    });
  }

  if (sortSelect) {
    sortSelect.value = state.sort;
    sortSelect.addEventListener("change", function () {
      apply({ sort: sortSelect.value });
    });
  }

  var catalogForm = search && search.form;
  if (catalogForm) {
    catalogForm.addEventListener("submit", function (event) {
      event.preventDefault();
      apply({ q: search.value });
    });
  }

  document.querySelectorAll("form[data-catalog-search]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var field = form.querySelector('input[name="q"]');
      apply({ q: field ? field.value : "", filter: "all" });
      scrollToCatalog();
    });
  });

  if (collectionBack) {
    collectionBack.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      apply({ collection: "", filter: "all", q: "" });
    });
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest('a[href^="catalog.html?"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    var linkParams = new URLSearchParams(link.getAttribute("href").split("?")[1] || "");
    if (linkParams.has("collection") && !isCatalogPage) return;
    event.preventDefault();
    apply({
      q: linkParams.get("q") || "",
      sort: linkParams.get("sort") || state.sort,
      filter: linkParams.get("f") || "all",
      collection: linkParams.get("collection") || ""
    });
    scrollToCatalog();
  });

  window.addEventListener("forma-favorites", function () {
    if (!loaded) return;
    paintFilters();
    if (state.filter === "fav") paintGrid();
  });

  window.FormaCatalog = { apply: apply };

  var settingsPromise = window.FormaSettings
    ? FormaSettings.load().then(function (res) { return res && res.settings ? res.settings : null; }).catch(function () { return null; })
    : Promise.resolve(null);

  Promise.all([Forma.loadProducts(), settingsPromise])
    .then(function (values) {
      products = values[0];
      collections = (values[1] && Array.isArray(values[1].collections)) ? values[1].collections : [];
      if (values[1] && values[1].catalog) {
        catalogConfig = values[1].catalog;
      } else if (window.FormaSettings && FormaSettings.normalizeCatalog) {
        catalogConfig = FormaSettings.normalizeCatalog(null);
      }
      loaded = true;
      paint();
      if (params.has("q") || params.has("f") || params.has("collection")) {
        if (!isCatalogPage) scrollToCatalog();
      }
    })
    .catch(function () {
      if (count) count.textContent = "Каталог не загрузился. Откройте сайт через локальный адрес или GitHub Pages.";
    });
})();
