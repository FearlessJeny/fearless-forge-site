(function () {
  var grid = document.querySelector("#catalog-grid");
  if (!grid || !window.Forma) return;

  var filters = document.querySelector("#filters");
  var count = document.querySelector("#catalog-count");
  var search = document.querySelector("#catalog-q");
  var catalogForm = search && search.form;
  var sortSelect = document.querySelector("#catalog-sort");
  var sortWrap = sortSelect ? sortSelect.parentElement : null;
  var section = document.querySelector("#catalog");
  var catalogTitle = document.querySelector("#catalog-title");
  var collectionDesc = document.querySelector("#collection-desc");
  var headingLevel = Number(grid.dataset.heading) || 2;
  var SORTS = ["new", "cheap", "expensive"];
  var isCatalogPage = location.pathname.indexOf("catalog.html") !== -1;

  var CATALOG_RETURN_KEY = "ff_catalog_return";

  function readSavedReturn() {
    if (!isCatalogPage) return null;
    try {
      var raw = sessionStorage.getItem(CATALOG_RETURN_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function clearSavedReturn() {
    try {
      sessionStorage.removeItem(CATALOG_RETURN_KEY);
    } catch (e) {}
  }

  function saveCatalogReturn(productId) {
    if (!isCatalogPage) return;
    try {
      var payload = {
        scrollY: Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0)),
        productId: productId ? String(productId) : "",
        q: state.q || "",
        sort: state.sort || "new",
        filter: state.filter || "all",
        sub: state.sub || "",
        collection: state.collection || "",
        ts: Date.now()
      };
      sessionStorage.setItem(CATALOG_RETURN_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  function isBackForwardNav() {
    try {
      var entries = window.performance && typeof performance.getEntriesByType === "function"
        ? performance.getEntriesByType("navigation")
        : null;
      if (entries && entries.length && entries[0].type === "back_forward") return true;
      if (window.performance && performance.navigation && performance.navigation.type === 2) return true;
    } catch (e) {}
    return false;
  }

  function setScrollRestoration(mode) {
    if ("scrollRestoration" in history) {
      try { history.scrollRestoration = mode; } catch (e) {}
    }
  }

  var params = new URLSearchParams(location.search);
  var hasRestoreParam = params.get("restore") === "1";
  var pendingReturn = null;
  if (isCatalogPage) {
    var savedReturn = readSavedReturn();
    if (savedReturn && (hasRestoreParam || isBackForwardNav())) {
      pendingReturn = savedReturn;
      setScrollRestoration("manual");
    } else if (savedReturn) {
      clearSavedReturn();
    }
  }

  var initialCollection = params.get("collection") || (pendingReturn && !params.has("f") ? (pendingReturn.collection || "") : "");
  var initialSort = SORTS.indexOf(params.get("sort")) !== -1
    ? params.get("sort")
    : (pendingReturn && SORTS.indexOf(pendingReturn.sort) !== -1 ? pendingReturn.sort : "new");
  var initialQ = params.has("q") ? (params.get("q") || "") : (pendingReturn ? (pendingReturn.q || "") : "");
  var initialFilter = initialCollection
    ? "all"
    : (params.has("f") ? (params.get("f") || "all") : (pendingReturn ? (pendingReturn.filter || "all") : "all"));
  var initialSub = initialCollection
    ? ""
    : (params.has("sub") ? (params.get("sub") || "") : (pendingReturn ? (pendingReturn.sub || "") : ""));

  var state = {
    q: initialQ,
    sort: initialSort,
    filter: initialFilter,
    sub: initialSub,
    collection: initialCollection
  };
  if (pendingReturn || hasRestoreParam) {
    syncUrl();
  }
  var products = [];
  var collections = [];
  var catalogConfig = {
    showFilters: true,
    gapPx: 8,
    filterButtons: [
      { id: "flt-all", label: "Все", filterCategory: "all", visible: true, order: 0 },
      { id: "flt-figures", label: "Фигуры", filterCategory: "figures", visible: true, order: 1 },
      { id: "flt-toys", label: "Игрушки", filterCategory: "toys", visible: true, order: 2 }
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

  function normCat(value) {
    if (window.Forma && typeof Forma.normalizeCategory === "function") {
      return Forma.normalizeCategory(value);
    }
    return String(value == null ? "" : value).trim().toLowerCase().replace(/ё/g, "е");
  }

  function buttonCategory(btn) {
    if (!btn) return "all";
    var raw = btn.filterCategory != null && String(btn.filterCategory).trim() !== ""
      ? String(btn.filterCategory).trim()
      : String(btn.catalogCategory || btn.category || "").trim();
    if (!raw) return "all";
    var low = normCat(raw);
    if (!low || low === "all" || low === "все") return "all";
    return raw;
  }

  function isAllButton(btn) {
    return Boolean(btn && buttonCategory(btn) === "all");
  }

  function filterKeyForButton(btn) {
    if (!btn) return "all";
    if (isAllButton(btn)) return "all";
    return "btn:" + btn.id;
  }

  function resolveActiveButtonId(list) {
    if (!Array.isArray(list) || !list.length) return null;
    var f = state.filter || "all";
    if (f === "fav") return null;

    if (f.indexOf("btn:") === 0) {
      var targetId = f.slice(4);
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === targetId) return list[i].id;
      }
      return null;
    }

    if (f === "all") {
      for (var j = 0; j < list.length; j++) {
        if (isAllButton(list[j])) return list[j].id;
      }
      return null;
    }

    if (f.indexOf("cat:") === 0) {
      var catKey = normCat(f.slice(4));
      for (var n = 0; n < list.length; n++) {
        var bCat = list[n];
        if (bCat && !isAllButton(bCat) && normCat(buttonCategory(bCat)) === catKey) {
          return bCat.id;
        }
      }
      return null;
    }

    return null;
  }

  function normSub(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim().toLowerCase().replace(/ё/g, "е");
  }

  function branchesForCategory(catKey) {
    var target = normCat(catKey);
    if (!target || target === "all") return [];
    var seen = {};
    var out = [];
    function addBranch(rawVal) {
      var raw = String(rawVal == null ? "" : rawVal).replace(/\s+/g, " ").trim();
      if (!raw) return;
      var low = normSub(raw);
      if (seen[low]) return;
      seen[low] = true;
      out.push(raw);
    }
    for (var i = 0; i < products.length; i++) {
      var p = products[i];
      if (!p || normCat(p.category) !== target) continue;
      addBranch(p.subcategory);
    }
    var btns = catalogConfig.filterButtons || [];
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (!b || isAllButton(b) || normCat(buttonCategory(b)) !== target) continue;
      addBranch(b.filterSubcategory);
    }
    return out.sort(function (a, b) { return a.localeCompare(b, "ru"); });
  }

  function matchesConfiguredButton(btn, product) {
    var cat = buttonCategory(btn);
    if (cat === "all") return true;
    if (normCat(product.category) !== normCat(cat)) return false;
    var sub = state.sub ? normSub(state.sub) : "";
    if (sub) return normSub(product.subcategory) === sub;
    return true;
  }

  function matchesFilter(product, order) {
    if (state.collection) {
      if (Forma.productCollections(product).indexOf(state.collection) === -1) return false;
    }
    var id = state.filter;
    if (id === "all") return true;
    if (id === "new") return Forma.isNewProduct(product);
    if (id === "fav") return Forma.favorites.has(product.id);
    if (id.indexOf("btn:") === 0) {
      var btn = findFilterButtonById(id.slice(4));
      return btn ? matchesConfiguredButton(btn, product) : true;
    }
    if (id.indexOf("cat:") === 0) {
      if (normCat(product.category) !== normCat(id.slice(4))) return false;
      return state.sub ? normSub(product.subcategory) === normSub(state.sub) : true;
    }
    if (id.indexOf("tag:") === 0) return Forma.productTags(product).indexOf(id.slice(4)) !== -1;
    return true;
  }

  function syncUrl() {
    var next = new URLSearchParams(location.search);
    ["q", "sort", "f", "sub", "collection", "restore"].forEach(function (key) {
      next.delete(key);
    });
    if (state.q.trim()) next.set("q", state.q.trim());
    if (state.sort !== "new") next.set("sort", state.sort);
    if (state.filter !== "all") next.set("f", state.filter);
    if (state.sub && state.filter !== "all" && state.filter !== "fav" && state.filter !== "new") {
      next.set("sub", state.sub);
    }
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

  function syncCollectionControls() {
    if (!isCatalogPage) return;
    var isCol = Boolean(state.collection);
    if (sortWrap) sortWrap.hidden = isCol;
    if (catalogForm) catalogForm.hidden = isCol;
    if (filters && isCol) filters.hidden = true;
  }

  function paintCollectionHeader() {
    if (!isCatalogPage) return;
    syncCollectionControls();
    var active = findCollection(state.collection);
    if (state.collection) {
      var titleText = active ? active.title : state.collection;
      if (catalogTitle) catalogTitle.textContent = titleText;
      document.title = titleText + " — Коллекция — FearlessForge";
      if (collectionDesc) {
        var showDesc = active && active.showDescription !== false && active.description;
        collectionDesc.textContent = showDesc ? active.description : "";
        collectionDesc.hidden = !showDesc;
      }
    } else {
      if (catalogTitle) catalogTitle.textContent = "Каталог моделей";
      document.title = "Каталог моделей — FearlessForge";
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
    if (isCatalogPage && state.collection) {
      filters.hidden = true;
      paintSubfilters(null);
      return;
    }
    if (catalogConfig.showFilters === false && state.filter !== "fav") {
      filters.hidden = true;
      paintSubfilters(null);
      return;
    }
    filters.hidden = false;
    var gap = typeof catalogConfig.gapPx === "number" ? catalogConfig.gapPx : 8;
    filters.style.gap = gap + "px";

    var list = (catalogConfig.filterButtons || [])
      .filter(function (b) { return b && b.visible !== false && (b.label || buildFilterIcon(b)); })
      .slice()
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    var activeBtnId = resolveActiveButtonId(list);

    list.forEach(function (btn) {
      var button = document.createElement("button");
      var active = Boolean(activeBtnId && btn.id === activeBtnId);
      var mode = btn.displayMode === "text" ? "text-only" : (btn.displayMode || "text-only");
      var iconNode = mode !== "text-only" ? buildFilterIcon(btn) : null;
      var effectiveMode = iconNode ? mode : "text-only";
      if (effectiveMode !== "icon-only" && !btn.label && iconNode) effectiveMode = "icon-only";

      var customMedia = Boolean(iconNode && btn.icon === "custom");
      var cls = "cat-filter-btn";
      if (active) cls += " is-active";
      if (effectiveMode === "icon-only") cls += " cat-filter-btn--icon-only";
      if (customMedia) cls += " cat-filter-btn--custom-media";
      if (btn.effect && btn.effect !== "none") cls += " cat-filter-btn--" + btn.effect;

      button.type = "button";
      button.className = cls;
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.setAttribute("data-active", active ? "true" : "false");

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
        if (btn.activeGlowColor && btn.effect !== "glow-soft" && btn.effect !== "glow-neon" && btn.effect !== "pulse") {
          button.style.boxShadow = "0 0 14px color-mix(in srgb, " + FormaSettings.themeColor(btn.activeGlowColor) + " 40%, transparent)";
        }
      } else {
        button.style.color = FormaSettings.themeColor(btn.textColor, "#9ca3af");
        button.style.backgroundColor = btn.transparentBg ? "transparent" : FormaSettings.themeColor(btn.bgColor, "#121216");
        button.style.borderColor = bw > 0 ? FormaSettings.themeColor(btn.borderColor, "#27272a") : "transparent";
        button.style.setProperty("--flt-glow", FormaSettings.themeColor(btn.glowColor, "#a855f7"));
        button.style.boxShadow = "";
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
        apply({
          filter: filterKeyForButton(btn),
          sub: isAllButton(btn) ? "" : String(btn.filterSubcategory || "").trim()
        });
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
        apply({ filter: "fav", sub: "" });
      });
      filters.append(favBtn);
    }

    if (!filters.children.length) filters.hidden = true;
    paintSubfilters(activeBtnId ? findFilterButtonById(activeBtnId) : null);
  }

  function ensureSubfiltersEl() {
    if (!filters || !filters.parentNode) return null;
    var el = document.querySelector("#subfilters");
    if (el) return el;
    el = document.createElement("div");
    el.id = "subfilters";
    el.className = "cat-subfilters";
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Подкатегории");
    el.setAttribute("aria-hidden", "true");
    var track = document.createElement("div");
    track.className = "cat-subfilters__track";
    var inner = document.createElement("div");
    inner.className = "cat-subfilters__inner";
    track.append(inner);
    el.append(track);
    filters.insertAdjacentElement("afterend", el);
    return el;
  }

  function resolveActiveCategoryForSubfilters(activeBtn) {
    if (activeBtn && !isAllButton(activeBtn)) {
      return {
        cat: buttonCategory(activeBtn),
        label: activeBtn.label || (Forma.categoryLabel ? Forma.categoryLabel(buttonCategory(activeBtn)) : buttonCategory(activeBtn))
      };
    }
    var f = state.filter || "all";
    if (f.indexOf("cat:") === 0) {
      var catKey = f.slice(4);
      if (catKey && normCat(catKey) !== "all") {
        return {
          cat: catKey,
          label: Forma.categoryLabel ? Forma.categoryLabel(catKey) : catKey
        };
      }
    }
    return null;
  }

  function paintSubfilters(activeBtn) {
    var box = ensureSubfiltersEl();
    if (!box) return;
    var inner = box.querySelector(".cat-subfilters__inner");
    if (!inner) return;

    if ((isCatalogPage && state.collection) || catalogConfig.showFilters === false) {
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      return;
    }

    var ctx = resolveActiveCategoryForSubfilters(activeBtn);
    var branches = ctx ? branchesForCategory(ctx.cat) : [];
    if (!ctx || !branches.length) {
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      return;
    }

    var curSub = normSub(state.sub);
    inner.replaceChildren();

    var makeSubBtn = function (label, subVal, isActive) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "cat-subfilter-btn" + (isActive ? " is-active" : "");
      b.textContent = label;
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
      b.addEventListener("click", function () {
        apply({ sub: subVal });
      });
      return b;
    };

    var allLabel = "Все " + String(ctx.label || "").toLowerCase();
    inner.append(makeSubBtn(allLabel, "", !curSub));
    branches.forEach(function (br) {
      inner.append(makeSubBtn(br, br, curSub === normSub(br)));
    });

    box.setAttribute("aria-hidden", "false");
    if (restoring && !box.classList.contains("is-open")) {
      box.classList.add("is-instant", "is-open");
      void box.offsetHeight;
      box.classList.remove("is-instant");
      return;
    }
    box.classList.add("is-open");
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

  var lastGridKey = "";
  var restoring = Boolean(pendingReturn);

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

    var viewMode = state.filter === "fav" ? "favorites" : "all";
    var gridKey = viewMode + "|" + state.collection + "|" + state.filter + "|" + list.map(function (e) { return e.product.id; }).join(",");
    if (gridKey !== lastGridKey || !grid.children.length) {
      lastGridKey = gridKey;
      grid.setAttribute("data-ff-view", viewMode);
      if (typeof Forma.cleanupCards === "function") Forma.cleanupCards(grid);
      grid.replaceChildren();
      var eagerFrom = 0;
      var eagerCount = Forma.firstScreenCount(grid);
      var keyIndex = 0;
      if (pendingReturn && pendingReturn.productId) {
        var savedIndex = -1;
        for (var s = 0; s < list.length; s++) {
          if (String(list[s].product.id) === String(pendingReturn.productId)) { savedIndex = s; break; }
        }
        if (savedIndex !== -1) {
          var cols = Forma.gridColumns(grid);
          var row = Math.floor(savedIndex / cols);
          eagerFrom = Math.max(0, (row - 1) * cols);
          eagerCount = cols * 3;
          keyIndex = savedIndex;
        }
      }
      list.forEach(function (entry, index) {
        grid.append(Forma.createProductCard(entry.product, index, headingLevel, {
          isNew: Forma.isNewProduct(entry.product),
          eagerFrom: eagerFrom,
          eagerCount: eagerCount,
          keyIndex: keyIndex
        }));
      });
      if (!list.length) grid.append(emptyState());
    }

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
    if (typeof next.filter === "string") {
      var prevFilter = state.filter;
      state.filter = next.filter || "all";
      if (state.filter === "all" || state.filter === "fav" || state.filter === "new" || state.filter.indexOf("tag:") === 0) {
        state.sub = "";
      } else if (typeof next.sub !== "string" && state.filter !== prevFilter) {
        state.sub = "";
      }
    }
    if (typeof next.sub === "string") state.sub = next.sub.trim();
    if (typeof next.collection === "string") state.collection = next.collection;
    if (state.collection) {
      state.filter = "all";
      state.sub = "";
    }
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

  syncCollectionControls();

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
      sub: linkParams.get("sub") || "",
      collection: linkParams.get("collection") || ""
    });
    scrollToCatalog();
  });

  window.addEventListener("forma-favorites", function () {
    if (!loaded) return;
    paintFilters();
    if (state.filter === "fav") paintGrid();
  });

  function findCardByProductId(productId) {
    if (!productId || !grid) return null;
    var cards = grid.children;
    for (var i = 0; i < cards.length; i++) {
      if (cards[i] && cards[i].dataset && cards[i].dataset.productId === productId) {
        return cards[i];
      }
    }
    return null;
  }

  var restoreSession = null;
  var RESTORE_INPUTS = ["wheel", "touchstart", "pointerdown", "keydown"];

  function restoreScrollPosition(saved, finalize) {
    if (!isCatalogPage || !saved) return;
    if (restoreSession && restoreSession.saved === saved) {
      if (finalize) restoreSession.finalize();
      else restoreSession.apply();
      return;
    }
    if (restoreSession) restoreSession.stop();
    setScrollRestoration("manual");

    var targetY = typeof saved.scrollY === "number" && saved.scrollY >= 0 ? saved.scrollY : 0;
    var timers = [];
    var stopped = false;
    var finalized = false;

    function apply() {
      if (stopped) return;
      var current = window.scrollY || window.pageYOffset || 0;
      var card = findCardByProductId(saved.productId);
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      var nextY = targetY;
      if (card) {
        var rect = card.getBoundingClientRect();
        var top = rect.top + current;
        var bottom = rect.bottom + current;
        if (!(bottom > targetY && top < targetY + vh)) {
          nextY = Math.max(0, Math.round(top - (vh - rect.height) / 2));
        }
      }
      if (Math.abs(current - nextY) > 1) window.scrollTo(0, nextY);
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      timers.forEach(clearTimeout);
      RESTORE_INPUTS.forEach(function (evt) { window.removeEventListener(evt, stop, true); });
      pendingReturn = null;
      restoring = false;
      restoreSession = null;
      clearSavedReturn();
      setScrollRestoration("auto");
    }

    function finish() {
      if (stopped || finalized) return;
      finalized = true;
      apply();
      requestAnimationFrame(apply);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
      [100, 250, 450, 650].forEach(function (delay) { timers.push(setTimeout(apply, delay)); });
      timers.push(setTimeout(function () { apply(); stop(); }, 800));
    }

    RESTORE_INPUTS.forEach(function (evt) { window.addEventListener(evt, stop, { capture: true, passive: true }); });
    restoreSession = { saved: saved, apply: apply, stop: stop, finalize: finish };
    apply();
    requestAnimationFrame(apply);
    if (finalize) finish();
  }

  if (isCatalogPage) {
    grid.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      var link = event.target.closest && event.target.closest('a[href^="product.html"]');
      if (!link) return;
      var card = link.closest && link.closest("article[data-product-id]");
      var pid = card && card.dataset ? card.dataset.productId : "";
      if (!pid) {
        try {
          pid = new URLSearchParams((link.getAttribute("href") || "").split("?")[1] || "").get("id") || "";
        } catch (e) {}
      }
      saveCatalogReturn(pid);
    });

    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      var saved = readSavedReturn();
      if (!saved) return;
      restoreScrollPosition(saved, true);
    });
  }

  window.FormaCatalog = { apply: apply };

  var settingsPromise = window.FormaSettings
    ? FormaSettings.load().then(function (res) { return res && res.settings ? res.settings : null; }).catch(function () { return null; })
    : Promise.resolve(null);

  function applyCatalogSettings(settings) {
    collections = (settings && Array.isArray(settings.collections)) ? settings.collections : [];
    if (settings && settings.catalog) {
      catalogConfig = settings.catalog;
    } else if (window.FormaSettings && FormaSettings.normalizeCatalog) {
      catalogConfig = FormaSettings.normalizeCatalog(null);
    }
  }

  var cachedInitial = typeof Forma.getCachedProducts === "function" ? Forma.getCachedProducts() : null;
  if (cachedInitial && cachedInitial.length) {
    settingsPromise.then(function (settings) {
      if (loaded) return;
      applyCatalogSettings(settings);
      products = cachedInitial;
      loaded = true;
      paint();
      if (pendingReturn) restoreScrollPosition(pendingReturn, false);
    });
  }

  Promise.all([Forma.loadProducts(), settingsPromise])
    .then(function (values) {
      products = values[0];
      applyCatalogSettings(values[1]);
      loaded = true;
      paint();
      if (pendingReturn) {
        restoreScrollPosition(pendingReturn, true);
      } else if (params.has("q") || params.has("f") || params.has("collection")) {
        if (!isCatalogPage) scrollToCatalog();
      }
    })
    .catch(function () {
      if (pendingReturn) {
        if (loaded) restoreScrollPosition(pendingReturn, true);
        else {
          pendingReturn = null;
          restoring = false;
          clearSavedReturn();
          setScrollRestoration("auto");
        }
      }
      if (!loaded) {
        grid.style.minHeight = "0";
        if (filters) filters.hidden = true;
        if (count) count.textContent = "Каталог не загрузился. Откройте сайт через локальный адрес или GitHub Pages.";
      }
    });
})();
