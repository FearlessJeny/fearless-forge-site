(function () {
  // Номер WhatsApp мастера: только цифры, с кодом страны, без «+».
  var WHATSAPP_PHONE = "972503318586";
  // Ссылка на группу или канал с новинками. Пустая строка — откроется чат с номером выше.
  var WHATSAPP_CHAT_URL = "";

  var CART_KEY = "forma-cart";
  var FAV_KEY = "forma-favorites";
  var NEW_COUNT = 5;
  var CATEGORIES = {
    light: "Свет",
    decor: "Декор",
    figures: "Фигуры",
    furniture: "Мебель",
    object: "Предметы"
  };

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
    return CATEGORIES[value] || value;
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

  if (typeof fetch === "function") {
    fetch("data/settings.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && (data.whatsapp || typeof data.whatsappGroupUrl === "string")) {
          applyWhatsappConfig(data.whatsapp, data.whatsappGroupUrl);
        }
      })
      .catch(function () {});
  }

  function productOrderText(product, qty) {
    var amount = qty || 1;
    var number = productNumber(product);
    return [
      "Заявка с сайта FearlessForge:",
      "",
      "1. " + (number ? number + " " : "") + product.name + " — " + amount + " шт. × " + formatPrice(product.price) + " = " + formatPrice(product.price * amount),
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

  function loadProducts() {
    var settingsReady = window.FormaSettings
      ? FormaSettings.load().catch(function () { return null; })
      : Promise.resolve(null);
    var request = fetch("data/products.json", { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("Не удалось загрузить каталог");
      return response.json();
    });
    return Promise.all([request, settingsReady]).then(function (values) {
      return values[0];
    }).then(function (data) {
      var list = Array.isArray(data) ? data : (data && data.products) || [];
      return list.filter(function (item) {
        return item && item.id && item.name;
      });
    });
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
      accent: "border border-accent/40 bg-accent/20 text-accent-soft",
      muted: "border border-white/10 bg-night/60 text-ink",
      number: "border border-forge/40 bg-night/70 font-mono text-forge-amber",
      out: "border border-red-400/50 bg-red-950/80 text-red-200"
    };
    return el("span", "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold backdrop-blur-md " + (tones[tone] || tones.muted), text);
  }

  function createProductCard(product, index, headingLevel, options) {
    var settings = options || {};
    var href = productHref(product.id);
    var imageUrl = safeImageUrl(product.image);
    var modelUrl = safeModelUrl(product.model);

    var article = el("article", "group relative flex min-w-0 flex-col");

    var media = el("div", "card-media card-media__placeholder relative aspect-square overflow-hidden rounded-2xl border border-line shadow-card transition duration-300 group-hover:border-accent/40");

    var mediaLink = el("a", "absolute inset-0 block");
    mediaLink.href = href;
    mediaLink.tabIndex = -1;
    mediaLink.setAttribute("aria-hidden", "true");

    var fallback = el("span", "absolute inset-0 flex items-center justify-center text-accent-soft/40");
    fallback.innerHTML = icon("cube", 44);
    mediaLink.append(fallback);

    if (imageUrl) {
      var photo = el("img", "absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" + (product.stock === false ? " opacity-70 grayscale-[25%]" : ""));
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
    if (product.stock === false) badges.append(badge("Нет в наличии", "out"));
    media.append(badges);

    var fav = el("button", "fav-btn absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-night/50 text-ink backdrop-blur-md transition hover:bg-night/80 active:scale-95");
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
    if (product.stock === false) {
      add.disabled = true;
      add.className = "inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-red-400/30 bg-red-950/40 px-3 text-xs font-semibold text-red-200/90 cursor-not-allowed";
      add.textContent = "Нет в наличии";
      add.setAttribute("aria-label", "Нет в наличии: " + product.name);
    } else {
      add.innerHTML = icon("bagPlus", 18);
      add.setAttribute("aria-label", "В корзину: " + product.name);
      add.addEventListener("click", function () {
        cart.add(product.id, 1);
        toast("«" + product.name + "» в корзине");
        add.innerHTML = icon("check", 18);
        setTimeout(function () {
          add.innerHTML = icon("bagPlus", 18);
        }, 1400);
      });
    }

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
    NEW_COUNT: NEW_COUNT,
    formatPrice: formatPrice,
    setCurrency: setCurrency,
    getCurrency: getCurrency,
    categoryLabel: categoryLabel,
    plural: plural,
    normalize: normalize,
    productTags: productTags,
    productCollections: productCollections,
    productNumber: productNumber,
    matchesQuery: matchesQuery,
    whatsappLink: whatsappLink,
    whatsappChatLink: whatsappChatLink,
    productOrderText: productOrderText,
    safeModelUrl: safeModelUrl,
    safeImageUrl: safeImageUrl,
    safeVideoUrl: safeVideoUrl,
    productHref: productHref,
    loadProducts: loadProducts,
    createProductCard: createProductCard,
    paintFavButton: paintFavButton,
    icon: icon,
    toast: toast,
    cart: cart,
    favorites: favorites
  };
})();
