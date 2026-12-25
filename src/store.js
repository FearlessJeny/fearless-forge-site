(function () {
  // Номер WhatsApp мастера: только цифры, с кодом страны, без «+».
  var WHATSAPP_PHONE = "972503318586";
  // Ссылка на группу или канал с новинками. Пустая строка — откроется чат с номером выше.
  var WHATSAPP_CHAT_URL = "";

  var CART_KEY = "forma-cart";
  var FAV_KEY = "forma-favorites";
  var NEW_MAX_DAYS = 5;
  var DAY_MS = 86400000;
  // Ключи совпадают с CATEGORIES в admin/app.js.
  var CATEGORIES = {
    figures: "Фигуры",
    statuettes: "Статуэтки",
    toys: "Игрушки",
    decor: "Декор",
    lamps: "Лампы",
    light: "Свет",
    vases: "Вазы",
    kitchen: "Кухня",
    cutters: "Формы для резки",
    furniture: "Мебель",
    object: "Предметы",
    "keychains-nfc": "Брелоки и NFC",
    "stands-organizers": "Подставки и органайзеры",
    planters: "Кашпо и горшки",
    "cosplay-masks": "Косплей и маски",
    "accessories-gadgets": "Аксессуары и гаджеты",
    "seasonal-gifts": "Сезонное и подарки"
  };

  var CATEGORY_ALIASES = {
    toys: "toys",
    toy: "toys",
    "игрушки": "toys",
    "игрушка": "toys",
    figures: "figures",
    figure: "figures",
    "фигуры": "figures",
    "фигура": "figures",
    "фигурки": "figures",
    "фигурка": "figures",
    decor: "decor",
    "декор": "decor",
    furniture: "furniture",
    "мебель": "furniture",
    light: "light",
    "свет": "light",
    object: "object",
    "предметы": "object",
    "предмет": "object"
  };
  Object.keys(CATEGORIES).forEach(function (key) {
    CATEGORY_ALIASES[key] = key;
    CATEGORY_ALIASES[CATEGORIES[key].toLowerCase().replace(/ё/g, "е")] = key;
  });

  function normalizeCategory(value) {
    var key = String(value == null ? "" : value).trim().toLowerCase().replace(/ё/g, "е");
    if (!key) return "";
    return CATEGORY_ALIASES[key] || key;
  }

  // Товары без newUntil и без пары newDays + дата старта бейдж не получают.
  function newBadgeUntil(product) {
    if (!product) return 0;
    var until = Date.parse(product.newUntil || "");
    if (!isNaN(until)) return until;
    var days = Math.round(Number(product.newDays));
    if (!(days >= 1 && days <= NEW_MAX_DAYS)) return 0;
    var start = Date.parse(product.newSince || product.createdAt || product.addedAt || "");
    return isNaN(start) ? 0 : start + days * DAY_MS;
  }

  function isNewProduct(product) {
    var until = newBadgeUntil(product);
    return until > 0 && Date.now() < until;
  }

  var SVG_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON_PATHS = {
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    bagPlus: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M12 10v6"/><path d="M9 13h6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    cube: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 9.5c.4 1.9 1.6 3.4 3.5 4.3l1.2-1.2 2 1-.5 1.7c-3.6 0-6.9-3.2-7.2-6.8l1.7-.5 1 2Z"/>'
  };

  function icon(name, size) {
    var px = size || 20;
    return '<svg width="' + px + '" height="' + px + '" ' + SVG_ATTRS + ">" + (ICON_PATHS[name] || "") + "</svg>";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  var currencySymbol = "₪";

  function setCurrency(symbol) {
    var next = String(symbol || "").trim().slice(0, 8);
    if (next) currencySymbol = next;
  }

  function getCurrency() {
    return currencySymbol;
  }

  function formatPrice(value) {
    var number = Number(value);
    if (!isFinite(number)) return "—";
    var digits = String(Math.round(Math.abs(number))).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    return (number < 0 ? "−" : "") + digits + "\u00a0" + currencySymbol;
  }

  function categoryLabel(value) {
    if (!value) return "Без категории";
    var norm = normalizeCategory(value);
    return CATEGORIES[norm] || CATEGORIES[value] || value;
  }

  function plural(count, one, few, many) {
    var n = Math.abs(count) % 100;
    var last = n % 10;
    if (n > 10 && n < 20) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
  }

  function normalize(value) {
    return String(value || "").toLowerCase().replace(/ё/g, "е").trim();
  }

  function productTags(product) {
    return Array.isArray(product.tags)
      ? product.tags.map(function (tag) { return String(tag).trim(); }).filter(Boolean)
      : [];
  }

  function productCollections(product) {
    if (product && Array.isArray(product.collections)) {
      return product.collections.map(function (id) { return String(id || "").trim(); }).filter(Boolean);
    }
    if (product && typeof product.collectionId === "string" && product.collectionId.trim()) {
      return [product.collectionId.trim()];
    }
    return [];
  }

  function productSku(product) {
    return String(product && product.sku || "").trim();
  }

  function productNumber(product) {
    var sku = productSku(product);
    return sku ? "№" + sku : "";
  }

  function matchesQuery(product, query) {
    var words = normalize(query).replace(/[№#]/g, " ").split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    var sku = normalize(productSku(product));
    var haystack = normalize([
      product.name,
      product.description,
      product.material,
      categoryLabel(product.category),
      productTags(product).join(" ")
    ].join(" "));
    return words.every(function (word) {
      if (sku && /^\d+$/.test(word) && /^\d+$/.test(sku) && Number(word) === Number(sku)) return true;
      if (sku && sku === word) return true;
      return haystack.indexOf(word) !== -1;
    });
  }

  function whatsappLink(text) {
    var url = "https://wa.me/" + WHATSAPP_PHONE;
    return text ? url + "?text=" + encodeURIComponent(text) : url;
  }

  function whatsappChatLink() {
    return WHATSAPP_CHAT_URL || whatsappLink("");
  }

  function syncWhatsappLinks() {
    var direct = whatsappLink("");
    var group = whatsappChatLink();
    document.querySelectorAll("[data-whatsapp-direct]").forEach(function (link) {
      link.href = direct;
    });
    document.querySelectorAll("[data-whatsapp-group], [data-whatsapp-chat]").forEach(function (link) {
      link.href = group;
    });
  }

  function applyWhatsappConfig(cfg, groupUrl) {
    var wa = cfg && typeof cfg === "object" ? cfg : {};
    var digits = String(wa.phone || "").replace(/\D/g, "");
    if (digits) WHATSAPP_PHONE = digits;
    if (typeof groupUrl === "string" && groupUrl.trim()) {
      WHATSAPP_CHAT_URL = groupUrl.trim();
    } else if (typeof wa.groupUrl === "string" && wa.groupUrl.trim()) {
      WHATSAPP_CHAT_URL = wa.groupUrl.trim();
    } else if (typeof wa.chatUrl === "string") {
      WHATSAPP_CHAT_URL = wa.chatUrl.trim();
    }
    syncWhatsappLinks();
  }

  // Категории из админки (создание/переименование папок). Ключ товара не меняется, меняется только подпись.
  function registerCategories(list) {
    if (!Array.isArray(list)) return;
    list.forEach(function (c) {
      if (!c || c.value == null) return;
      var k = String(c.value).trim();
      if (!k) return;
      var lbl = String(c.label || k).trim() || k;
      CATEGORIES[k] = lbl;
      CATEGORY_ALIASES[k.toLowerCase().replace(/ё/g, "е")] = k;
      CATEGORY_ALIASES[lbl.toLowerCase().replace(/ё/g, "е")] = k;
    });
  }

  var siteSettingsReady = typeof fetch === "function"
    ? fetch("data/settings.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data) registerCategories(data.productCategories);
        if (data && (data.whatsapp || typeof data.whatsappGroupUrl === "string")) {
          applyWhatsappConfig(data.whatsapp, data.whatsappGroupUrl);
        }
        if (data) initAnalytics(data.analytics);
      })
      .catch(function () {})
    : Promise.resolve();

  // GoatCounter: script is injected only when enabled with a valid site code; track() is a no-op otherwise.
  var analyticsState = { enabled: false, ready: false, queue: [] };

  function initAnalytics(cfg) {
    if (analyticsState.enabled || !cfg || cfg.enabled !== true) return;
    var code = String(cfg.goatcounterCode || "").trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,62}$/.test(code)) return;
    analyticsState.enabled = true;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.setAttribute("data-goatcounter", "https://" + code + ".goatcounter.com/count");
    script.addEventListener("load", function () {
      analyticsState.ready = true;
      var pending = analyticsState.queue.splice(0);
      pending.forEach(sendEvent);
    });
    script.addEventListener("error", function () {
      analyticsState.enabled = false;
      analyticsState.queue = [];
    });
    document.head.append(script);
  }

  function sendEvent(evt) {
    try {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({ path: evt.name, title: evt.title, event: true });
      }
    } catch (error) {}
  }

  function track(name, title) {
    if (!analyticsState.enabled) return;
    var evt = { name: String(name), title: String(title || name) };
    if (analyticsState.ready) sendEvent(evt);
    else if (analyticsState.queue.length < 20) analyticsState.queue.push(evt);
  }

  function stockQty(product) {
    var raw = product && product.stockQty;
    if (raw === undefined || raw === null || raw === "") return null;
    var n = Math.floor(Number(raw));
    return isFinite(n) && n >= 0 ? n : null;
  }

  // Ready stock only when the checkbox is on and a positive quantity is set; otherwise the item is printed to order.
  function readyStock(product) {
    if (!product || product.stock === false) return 0;
    return stockQty(product) || 0;
  }

  function isPrintToOrder(product) {
    return readyStock(product) === 0;
  }

  // Explicitly unavailable ready-made: checkbox off or quantity set to 0.
  function isOutOfReadyStock(product) {
    return !!product && (product.stock === false || stockQty(product) === 0);
  }

  function stockStatusText(product) {
    var qty = readyStock(product);
    if (qty) return "В наличии: " + qty + " шт.";
    var lead = String((product && product.leadTime) || "").trim();
    return "Под заказ / печать" + (lead ? " — срок печати " + lead : "");
  }

  function orderStockNote(product, qty) {
    var ready = readyStock(product);
    if (!ready) return " [под заказ / печать]";
    if (qty > ready) return " [в наличии " + ready + " шт., остальное под печать]";
    return "";
  }

  function productOrderText(product, qty) {
    var amount = qty || 1;
    var number = productNumber(product);
    return [
      "Заявка с сайта FearlessForge:",
      "",
      "1. " + (number ? number + " " : "") + product.name + " — " + amount + " шт. × " + formatPrice(product.price) + " = " + formatPrice(product.price * amount) + orderStockNote(product, amount),
      "",
      "Итого: " + formatPrice(product.price * amount)
    ].join("\n");
  }

  function safeModelUrl(value) {
    try {
      var url = new URL(String(value || "").trim());
      if (url.protocol !== "https:") return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function safeImageUrl(value) {
    var raw = String(value || "").trim();
    if (!raw || raw.indexOf("..") !== -1) return "";
    if (/^assets\/[a-z0-9/_-]+\.(?:jpe?g|png|gif|webp)$/i.test(raw)) return raw;
    try {
      var url = new URL(raw);
      if (url.protocol === "https:") return url.href;
    } catch (error) {
      return "";
    }
    return "";
  }

  function safeVideoUrl(value) {
    var raw = String(value || "").trim();
    if (!raw || raw.indexOf("..") !== -1) return "";
    if (/^assets\/[a-z0-9/_-]+\.(?:mp4|webm)$/i.test(raw)) return raw;
    try {
      var url = new URL(raw);
      if (url.protocol === "https:") return url.href;
    } catch (error) {
      return "";
    }
    return "";
  }

  function productHref(id) {
    return "product.html?id=" + encodeURIComponent(id);
  }

  var PRODUCTS_CACHE_KEY = "ff-products-cache-v1";
  var PRODUCTS_CACHE_TTL = 5 * 60 * 1000;
  var cachedProducts = null;
  var productsPromise = null;

  function getCachedProducts() {
    if (Array.isArray(cachedProducts) && cachedProducts.length) return cachedProducts;
    try {
      var raw = sessionStorage.getItem(PRODUCTS_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || !parsed.items.length) return null;
      if (parsed.ts && Date.now() - parsed.ts > PRODUCTS_CACHE_TTL) return null;
      cachedProducts = parsed.items;
      return cachedProducts;
    } catch (e) {
      return null;
    }
  }

  function writeProductsCache(items) {
    cachedProducts = items;
    try {
      sessionStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: items }));
    } catch (e) {}
  }

  function loadProducts() {
    if (productsPromise) return productsPromise;
    var settingsReady = window.FormaSettings
      ? FormaSettings.load().catch(function () { return null; })
      : Promise.resolve(null);
    var request = fetch("data/products.json?t=" + Date.now(), { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("Не удалось загрузить каталог");
      return response.json();
    });
    productsPromise = Promise.all([request, settingsReady, siteSettingsReady]).then(function (values) {
      return values[0];
    }).then(function (data) {
      var list = Array.isArray(data) ? data : (data && data.products) || [];
      var clean = list.filter(function (item) {
        return item && item.id && item.name;
      });
      writeProductsCache(clean);
      return clean;
    }).catch(function (err) {
      productsPromise = null;
      throw err;
    });
    return productsPromise;
  }

  function readIds(key) {
    try {
      var raw = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.map(String).filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function readCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.map(function (item) {
        return {
          id: String(item && item.id || ""),
          qty: Math.min(99, Math.max(0, Math.round(Number(item && item.qty) || 0)))
        };
      }).filter(function (item) {
        return item.id && item.qty >= 1;
      });
    } catch (error) {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("forma-cart"));
  }

  var cart = {
    read: readCart,
    count: function () {
      return readCart().reduce(function (sum, item) {
        return sum + item.qty;
      }, 0);
    },
    add: function (id, qty) {
      var amount = Math.min(99, Math.max(1, Math.round(Number(qty) || 1)));
      var items = readCart();
      var found = null;
      items.forEach(function (item) {
        if (item.id === id) found = item;
      });
      if (found) found.qty = Math.min(99, found.qty + amount);
      else items.push({ id: id, qty: amount });
      writeCart(items);
      track("add_to_cart", "Добавление в корзину");
    },
    setQty: function (id, qty) {
      var amount = Math.round(Number(qty));
      var items = [];
      readCart().forEach(function (item) {
        if (item.id !== id) items.push(item);
        else if (amount >= 1) items.push({ id: id, qty: Math.min(99, amount) });
      });
      writeCart(items);
    },
    clear: function () {
      writeCart([]);
    }
  };

  var favorites = {
    read: function () {
      return readIds(FAV_KEY);
    },
    has: function (id) {
      return readIds(FAV_KEY).indexOf(id) !== -1;
    },
    count: function () {
      return readIds(FAV_KEY).length;
    },
    toggle: function (id) {
      var ids = readIds(FAV_KEY);
      var position = ids.indexOf(id);
      if (position === -1) ids.push(id);
      else ids.splice(position, 1);
      localStorage.setItem(FAV_KEY, JSON.stringify(ids));
      window.dispatchEvent(new CustomEvent("forma-favorites"));
      if (position === -1) track("add_to_favorites", "Добавление в избранное");
      return position === -1;
    }
  };

  var toastTimer = null;
  function toast(message) {
    var box = document.querySelector("#forma-toast");
    if (!box) {
      box = el("div", "toast");
      box.id = "forma-toast";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.append(box);
    }
    box.textContent = message;
    box.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove("is-visible");
    }, 2200);
  }

  function mountModel(container) {
    if (container.dataset.mounted) return;
    container.dataset.mounted = "1";
    var viewer = document.createElement("model-viewer");
    viewer.setAttribute("src", container.dataset.model);
    viewer.setAttribute("alt", container.dataset.alt || "");
    viewer.setAttribute("interaction-prompt", "none");
    viewer.setAttribute("disable-zoom", "");
    viewer.setAttribute("shadow-intensity", "1");
    viewer.setAttribute("environment-image", "neutral");
    container.append(viewer);
  }

  var modelObserver = null;
  function lazyModel(container, url, alt) {
    container.dataset.model = url;
    container.dataset.alt = alt;
    if (!("IntersectionObserver" in window)) {
      mountModel(container);
      return;
    }
    if (!modelObserver) {
      modelObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          modelObserver.unobserve(entry.target);
          mountModel(entry.target);
        });
      }, { rootMargin: "200px" });
    }
    modelObserver.observe(container);
  }

  function paintFavButton(button, active, name) {
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.setAttribute("aria-label", (active ? "Убрать из избранного: " : "В избранное: ") + name);
  }

  function badge(text, tone) {
    var tones = {
      new: "bg-gradient-to-r from-forge-amber to-forge text-night",
      accent: "border border-accent/40 bg-night/85 text-accent-soft",
      muted: "border border-white/10 bg-night/85 text-ink",
      number: "border border-forge/40 bg-night/90 font-mono text-forge-amber",
      out: "border border-red-400/50 bg-red-950/90 text-red-200",
      order: "border border-forge-amber/50 bg-night/90 text-forge-amber"
    };
    return el("span", "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold " + (tones[tone] || tones.muted), text);
  }

  function productImages(product) {
    var out = [];
    if (product && Array.isArray(product.images)) {
      product.images.forEach(function (item) {
        var u = safeImageUrl(item);
        if (u && out.indexOf(u) === -1 && out.length < 8) out.push(u);
      });
    }
    if (!out.length && product && product.image) {
      var single = safeImageUrl(product.image);
      if (single) out.push(single);
    }
    return out;
  }

  function normalizeGalleryConfig(product) {
    var p = product || {};
    var rawMode = p.galleryMode;
    if (rawMode == null || rawMode === "") rawMode = p.photoMode;
    if (rawMode == null || rawMode === "") rawMode = p.cardGalleryMode;
    if (rawMode == null || rawMode === "") rawMode = p.imageMode;
    if (rawMode == null || rawMode === "") rawMode = p.sliderMode;
    var mKey = String(rawMode || "static").trim().toLowerCase().replace(/[\s+-]+/g, "_");
    var mode = "static";
    if (mKey === "auto" || mKey === "autoplay" || mKey === "slideshow") mode = "auto";
    else if (mKey === "hover" || mKey === "swipe" || mKey === "manual") mode = "hover";
    else if (mKey === "auto_hover" || mKey === "hover_auto" || mKey === "both" || mKey === "all") mode = "auto_hover";

    var rawEffect = p.galleryEffect;
    if (rawEffect == null || rawEffect === "") rawEffect = p.transitionEffect;
    if (rawEffect == null || rawEffect === "") rawEffect = p.photoEffect;
    if (rawEffect == null || rawEffect === "") rawEffect = p.cardGalleryEffect;
    if (rawEffect == null || rawEffect === "") rawEffect = p.sliderEffect;
    var eKey = String(rawEffect || "fade").trim().toLowerCase().replace(/[\s_]+/g, "-");
    var effect = "fade";
    if (eKey === "slide" || eKey === "push" || eKey === "shift") effect = "slide";
    else if (eKey === "zoom" || eKey === "scale" || eKey === "zoom-in") effect = "zoom";

    var rawInt = p.galleryInterval;
    if (rawInt == null || rawInt === "") rawInt = p.photoInterval;
    if (rawInt == null || rawInt === "") rawInt = p.slideInterval;
    if (rawInt == null || rawInt === "") rawInt = p.autoInterval;
    if (rawInt == null || rawInt === "") rawInt = p.autoplayInterval;
    var num = Number(rawInt);
    if (!isFinite(num) || num <= 0) num = 4;
    if (num > 100) num = num / 1000;
    var intervalSec = Math.min(8, Math.max(2, Math.round(num)));

    return {
      mode: mode,
      effect: effect,
      intervalMs: intervalSec * 1000
    };
  }

  function cleanupCards(container) {
    if (!container || !container.querySelectorAll) return;
    container.querySelectorAll("[data-ff-card-cleanup]").forEach(function (node) {
      if (typeof node._ffCleanup === "function") {
        node._ffCleanup();
        node._ffCleanup = null;
      }
    });
  }

  function createGallery(opts) {
    var container = opts && opts.container;
    var slides = (opts && opts.slides) || [];
    var dots = (opts && opts.dots) || [];
    var total = slides.length;
    if (!container || total <= 1) {
      return {
        slideTo: function () {},
        next: function () {},
        prev: function () {},
        pause: function () {},
        resume: function () {},
        destroy: function () {}
      };
    }

    var autoplay = !!(opts.autoplay);
    var intervalMs = Math.max(2000, Number(opts.intervalMs) || 4000);
    var hoverScrub = !!(opts.hoverScrub);
    var resetOnLeave = !!(opts.resetOnLeave);
    var swipe = opts.swipe !== false;
    var keyboard = !!(opts.keyboard);
    var onChange = typeof opts.onChange === "function" ? opts.onChange : null;

    var cur = 0;
    var paused = false;
    var inView = true;
    var timer = null;
    var io = null;
    var destroyed = false;

    function isReducedMotion() {
      return (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
        document.documentElement.classList.contains("ff-low-power");
    }

    function slideTo(nextIdx) {
      if (destroyed) return;
      var n = ((nextIdx % total) + total) % total;
      if (n === cur) return;
      slides.forEach(function (s, idx) {
        s.classList.toggle("is-active", idx === n);
        s.classList.toggle("is-prev", idx < n);
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle("is-active", idx === n);
      });
      cur = n;
      if (onChange) onChange(cur, total);
    }

    function next() { slideTo(cur + 1); }
    function prev() { slideTo(cur - 1); }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startAuto() {
      if (destroyed || !autoplay) return;
      if (timer || paused || !inView || document.hidden || isReducedMotion()) return;
      timer = setInterval(function () {
        if (!container.isConnected) {
          destroy();
          return;
        }
        if (document.hidden || paused || !inView || isReducedMotion()) return;
        next();
      }, intervalMs);
    }

    function pause() {
      paused = true;
      stopAuto();
    }

    function resume() {
      paused = false;
      startAuto();
    }

    function onVisibility() {
      if (document.hidden) stopAuto();
      else startAuto();
    }

    function onKeyDown(e) {
      if (!keyboard || destroyed) return;
      var tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    }

    container.addEventListener("mouseenter", pause);
    if (hoverScrub) {
      container.addEventListener("mousemove", function (e) {
        var rect = container.getBoundingClientRect();
        if (!rect.width) return;
        var ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
        slideTo(Math.floor(ratio * total));
      });
    }
    container.addEventListener("mouseleave", function () {
      paused = false;
      if (resetOnLeave) slideTo(0);
      else startAuto();
    });

    if (swipe) {
      var touchStartX = 0;
      var touchStartY = 0;
      var touchHoriz = null;
      var swiped = false;

      container.addEventListener("touchstart", function (e) {
        if (!e.touches || !e.touches[0]) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchHoriz = null;
        swiped = false;
        pause();
      }, { passive: true });

      container.addEventListener("touchmove", function (e) {
        if (!e.touches || !e.touches[0] || touchHoriz !== null) return;
        var dx = e.touches[0].clientX - touchStartX;
        var dy = e.touches[0].clientY - touchStartY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
          touchHoriz = Math.abs(dx) > Math.abs(dy);
        }
      }, { passive: true });

      container.addEventListener("touchend", function (e) {
        if (e.changedTouches && e.changedTouches[0] && touchHoriz !== false) {
          var dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 28) {
            swiped = true;
            if (dx < 0) next();
            else prev();
          }
        }
        touchHoriz = null;
        resume();
      }, { passive: true });

      container.addEventListener("touchcancel", function () {
        touchHoriz = null;
        resume();
      }, { passive: true });

      if (opts.clickGuardEl) {
        opts.clickGuardEl.addEventListener("click", function (e) {
          if (swiped) {
            e.preventDefault();
            swiped = false;
          }
        });
      }
    }

    if (keyboard) {
      document.addEventListener("keydown", onKeyDown);
    }

    if (autoplay) {
      document.addEventListener("visibilitychange", onVisibility);
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            if (inView) startAuto();
            else stopAuto();
          });
        }, { rootMargin: "60px" });
        io.observe(container);
      } else {
        startAuto();
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stopAuto();
      if (io) {
        io.disconnect();
        io = null;
      }
      document.removeEventListener("visibilitychange", onVisibility);
      if (keyboard) document.removeEventListener("keydown", onKeyDown);
    }

    return {
      slideTo: slideTo,
      next: next,
      prev: prev,
      pause: pause,
      resume: resume,
      destroy: destroy
    };
  }

  function createProductCard(product, index, headingLevel, options) {
    var settings = options || {};
    var href = productHref(product.id);
    var images = productImages(product);
    var imageUrl = images[0] || "";
    var modelUrl = safeModelUrl(product.model);

    var article = el("article", "ff-product-card group relative flex min-w-0 flex-col");
    if (product && product.id != null) article.dataset.productId = String(product.id);

    var media = el("div", "card-media card-media__placeholder relative aspect-square overflow-hidden rounded-2xl border border-line shadow-card transition duration-300 group-hover:border-accent/40");

    var mediaLink = el("a", "absolute inset-0 block");
    mediaLink.href = href;
    mediaLink.tabIndex = -1;
    mediaLink.setAttribute("aria-hidden", "true");

    var fallback = el("span", "absolute inset-0 flex items-center justify-center text-accent-soft/40");
    fallback.innerHTML = icon("cube", 44);
    mediaLink.append(fallback);

    var gCfg = normalizeGalleryConfig(product);
    var gMode = gCfg.mode;
    var gEffect = gCfg.effect;
    var gInterval = gCfg.intervalMs;

    if (images.length > 1 && gMode !== "static") {
      var gal = el("span", "card-gal");
      gal.dataset.effect = gEffect;
      var slides = [];
      var dotsWrap = el("span", "card-gal__dots");
      var dots = [];

      images.forEach(function (src, i) {
        var img = el("img", "card-gal__slide" + (i === 0 ? " is-active" : ""));
        img.src = src;
        img.alt = "";
        img.width = 400;
        img.height = 400;
        img.loading = (i === 0 && index < 4) ? "eager" : "lazy";
        img.decoding = "async";
        gal.append(img);
        slides.push(img);

        var dot = el("span", "card-gal__dot" + (i === 0 ? " is-active" : ""));
        dotsWrap.append(dot);
        dots.push(dot);
      });

      mediaLink.append(gal, dotsWrap);

      var cardGallery = createGallery({
        container: media,
        slides: slides,
        dots: dots,
        effect: gEffect,
        autoplay: gMode === "auto" || gMode === "auto_hover",
        intervalMs: gInterval,
        hoverScrub: gMode === "hover" || gMode === "auto_hover",
        resetOnLeave: gMode === "hover",
        swipe: true,
        clickGuardEl: mediaLink
      });

      article.dataset.ffCardCleanup = "1";
      article._ffCleanup = cardGallery.destroy;
    } else if (imageUrl) {
      var photo = el("img", "absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105");
      photo.src = imageUrl;
      photo.alt = "";
      photo.width = 400;
      photo.height = 400;
      photo.loading = index < 4 ? "eager" : "lazy";
      photo.decoding = "async";
      mediaLink.append(photo);
    } else if (modelUrl) {
      var stage = el("span", "absolute inset-0 block transition duration-500 group-hover:scale-105");
      lazyModel(stage, modelUrl, "Объёмная модель: " + product.name);
      mediaLink.append(stage);
    }

    var shade = el("span", "pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/90 via-night/30 to-transparent");
    mediaLink.append(shade);
    media.append(mediaLink);

    var badges = el("div", "pointer-events-none absolute inset-x-2.5 bottom-2.5 flex flex-wrap gap-1.5");
    if (productNumber(product)) badges.append(badge(productNumber(product), "number"));
    if (settings.isNew) badges.append(badge("Новинка", "new"));
    badges.append(badge(categoryLabel(product.category), "muted"));
    if (modelUrl) badges.append(badge("3D", "accent"));
    if (isOutOfReadyStock(product)) badges.append(badge("Под заказ", "order"));
    media.append(badges);

    if (window.FormaSettings && typeof FormaSettings.getActivePromo === "function") {
      var promo = FormaSettings.getActivePromo();
      if (promo && promo.showBadge && FormaSettings.isProductInPromo(product, promo)) {
        var promoText = FormaSettings.promoBadgeText(promo);
        if (promoText) {
          var promoWrap = el("div", "pointer-events-none absolute left-2.5 top-2.5 z-10 flex max-w-[calc(100%-4.25rem)] flex-col items-start gap-1");
          promoWrap.setAttribute("data-promo-badge", "");
          var promoPill = el("span", "max-w-full truncate rounded-full border border-forge/40 bg-night/90 px-2.5 py-1 text-[11px] font-bold text-forge-amber", promoText);
          promoWrap.append(promoPill);
          var promoLeft = FormaSettings.promoRemainingMs(promo);
          if (promoLeft !== null && promoLeft > 0) {
            var promoTimer = el("span", "inline-flex items-center gap-1 rounded-full border border-white/10 bg-night/90 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-ink");
            promoTimer.setAttribute("aria-label", "До конца акции");
            promoTimer.append(el("span", "text-mute", "до конца"));
            var promoClock = el("span", "", FormaSettings.formatPromoCountdown(promoLeft));
            promoClock.setAttribute("data-promo-countdown", "");
            promoTimer.append(promoClock);
            promoWrap.append(promoTimer);
          }
          media.append(promoWrap);
        }
      }
    }

    var fav = el("button", "fav-btn absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-night/80 text-ink transition hover:bg-night/95 active:scale-95");
    fav.type = "button";
    fav.dataset.favId = product.id;
    fav.innerHTML = icon("heart", 18);
    paintFavButton(fav, favorites.has(product.id), product.name);
    fav.addEventListener("click", function () {
      var added = favorites.toggle(product.id);
      toast(added ? "Добавлено в избранное" : "Убрано из избранного");
    });
    media.append(fav);

    var body = el("div", "mt-3 flex flex-1 flex-col px-0.5");
    var title = el(headingLevel === 2 ? "h2" : "h3", "line-clamp-2 text-sm font-semibold leading-snug text-ink");
    var titleLink = el("a", "rounded transition hover:text-accent-soft", product.name);
    titleLink.href = href;
    title.append(titleLink);

    var row = el("div", "mt-auto flex items-center justify-between gap-2 pt-2");
    var price = el("p", "text-base font-extrabold tracking-tight text-forge sm:text-lg", formatPrice(product.price));

    var add = el("button", "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white/5 text-ink transition hover:border-accent/50 hover:bg-accent/20 hover:text-accent-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-40");
    add.type = "button";
    var toOrder = isPrintToOrder(product);
    add.innerHTML = icon("bagPlus", 18);
    add.setAttribute("aria-label", (toOrder ? "Заказать под печать: " : "В корзину: ") + product.name);
    add.addEventListener("click", function () {
      cart.add(product.id, 1);
      toast("«" + product.name + "» в корзине" + (toOrder ? " — под заказ" : ""));
      add.innerHTML = icon("check", 18);
      setTimeout(function () {
        add.innerHTML = icon("bagPlus", 18);
      }, 1400);
    });

    row.append(price, add);
    body.append(title, row);
    article.append(media, body);
    return article;
  }

  window.addEventListener("forma-favorites", function () {
    document.querySelectorAll("[data-fav-id]").forEach(function (button) {
      var label = button.getAttribute("aria-label") || "";
      var name = label.replace(/^(Убрать из избранного|В избранное): /, "");
      paintFavButton(button, favorites.has(button.dataset.favId), name);
    });
  });

  window.Forma = {
    isNewProduct: isNewProduct,
    formatPrice: formatPrice,
    setCurrency: setCurrency,
    getCurrency: getCurrency,
    categoryLabel: categoryLabel,
    normalizeCategory: normalizeCategory,
    registerCategories: registerCategories,
    plural: plural,
    normalize: normalize,
    productTags: productTags,
    productCollections: productCollections,
    productNumber: productNumber,
    matchesQuery: matchesQuery,
    whatsappLink: whatsappLink,
    whatsappChatLink: whatsappChatLink,
    track: track,
    productOrderText: productOrderText,
    stockQty: stockQty,
    readyStock: readyStock,
    isPrintToOrder: isPrintToOrder,
    isOutOfReadyStock: isOutOfReadyStock,
    stockStatusText: stockStatusText,
    orderStockNote: orderStockNote,
    safeModelUrl: safeModelUrl,
    safeImageUrl: safeImageUrl,
    safeVideoUrl: safeVideoUrl,
    productImages: productImages,
    normalizeGalleryConfig: normalizeGalleryConfig,
    createGallery: createGallery,
    productHref: productHref,
    loadProducts: loadProducts,
    getCachedProducts: getCachedProducts,
    createProductCard: createProductCard,
    cleanupCards: cleanupCards,
    paintFavButton: paintFavButton,
    icon: icon,
    toast: toast,
    cart: cart,
    favorites: favorites
  };
})();
