(function () {
  var title = document.querySelector("#product-title");
  var status = document.querySelector("#product-status");
  var root = document.querySelector("#product-root");
  var relatedSection = document.querySelector("#related-section");
  var related = document.querySelector("#related");
  if (!title || !root || !window.Forma) return;
  if (relatedSection) relatedSection.hidden = true;

  var id = new URLSearchParams(location.search).get("id");

  var CATALOG_RETURN_KEY = "ff_catalog_return";

  function isCatalogReferrer(ref) {
    if (!ref) return false;
    try {
      var u = new URL(ref, location.href);
      if (u.origin !== location.origin) return false;
      return /(?:^|\/)catalog\.html$/i.test(u.pathname);
    } catch (e) {
      return false;
    }
  }

  function hasSavedCatalogReturn() {
    try {
      return Boolean(sessionStorage.getItem(CATALOG_RETURN_KEY));
    } catch (e) {
      return false;
    }
  }

  var backLink = document.querySelector("[data-back-to-catalog]");
  if (backLink) {
    backLink.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      if (window.history.length > 1 && isCatalogReferrer(document.referrer)) {
        event.preventDefault();
        window.history.back();
        return;
      }
      if (hasSavedCatalogReturn()) {
        event.preventDefault();
        location.href = "catalog.html?restore=1";
      }
    });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function fail(message) {
    root.classList.add("is-failed");
    title.textContent = "Товар не найден";
    document.title = "Товар не найден — FearlessForge";
    if (!status) return;
    status.replaceChildren();
    status.append(document.createTextNode(message + " "));
    var link = el("a", "font-semibold text-accent-soft underline underline-offset-4", "Вернуться в каталог");
    link.href = "catalog.html";
    status.append(link);
  }

  function specRow(term, value) {
    if (!value) return null;
    var row = el("div", "flex items-baseline justify-between gap-4 border-t border-line py-3 first:border-t-0");
    row.append(el("dt", "text-sm text-mute", term), el("dd", "text-right text-sm font-semibold", value));
    return row;
  }

  function chip(text, tone) {
    var tones = {
      new: "bg-gradient-to-r from-forge-amber to-forge text-night",
      accent: "border border-accent/40 bg-accent/15 text-accent-soft",
      muted: "border border-line bg-panel text-mute",
      number: "border border-forge/40 bg-forge/10 font-mono text-forge-amber"
    };
    return el("span", "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold " + (tones[tone] || tones.muted), text);
  }

  // Nonstandard posters are shown whole inside the same square frame.
  function fitProductPhoto(img) {
    function check() {
      if (!img.naturalWidth || !img.naturalHeight) return;
      var ratio = img.naturalWidth / img.naturalHeight;
      img.classList.toggle("is-contain", ratio < 0.9 || ratio > 1.1);
    }
    img.addEventListener("load", check);
    if (img.complete) check();
  }

  Forma.loadProducts()
    .then(function (products) {
      var order = products.findIndex(function (item) {
        return item.id === id;
      });
      var product = products[order];
      if (!product) {
        fail("Такой позиции в каталоге нет.");
        return;
      }

      document.title = (Forma.productNumber(product) ? Forma.productNumber(product) + " " : "") + product.name + " — FearlessForge";
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", product.description || product.name);
      title.textContent = product.name;
      if (status) status.remove();

      var images = Forma.productImages ? Forma.productImages(product) : (Forma.safeImageUrl(product.image) ? [Forma.safeImageUrl(product.image)] : []);
      var imageUrl = images[0] || "";
      var videoUrl = Forma.safeVideoUrl ? Forma.safeVideoUrl(product.video) : "";
      var modelUrl = Forma.safeModelUrl(product.model);

      var mediaSlides = images.map(function (src, i) {
        return { type: "image", src: src, index: i };
      });
      if (videoUrl) {
        mediaSlides.push({ type: "video", src: videoUrl, poster: imageUrl });
      }

      var layout = el("div", "mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-12");

      var mediaCol = el("div", "flex flex-col gap-4");
      var frame = el("div", "viewer-frame shadow-card");
      if (mediaSlides.length) {
        if (mediaSlides.length > 1 && typeof Forma.createGallery === "function") {
          var gCfg = Forma.normalizeGalleryConfig ? Forma.normalizeGalleryConfig(product) : { mode: "static", effect: "fade", intervalMs: 4000 };
          var pgal = el("div", "card-gal");
          pgal.dataset.effect = gCfg.effect || "fade";
          var pSlides = [];
          var galleryVideo = null;

          mediaSlides.forEach(function (item, i) {
            if (item.type === "video") {
              var vid = el("video", "card-gal__slide card-gal__slide--video" + (i === 0 ? " is-active" : ""));
              vid.preload = "none";
              if (item.poster) vid.poster = item.poster;
              vid.src = item.src;
              vid.playsInline = true;
              vid.controls = true;
              vid.setAttribute("playsinline", "");
              vid.setAttribute("controls", "");
              vid.setAttribute("aria-label", "Видеообзор: " + product.name);
              pgal.append(vid);
              pSlides.push(vid);
              galleryVideo = vid;
            } else {
              var img = el("img", "card-gal__slide" + (i === 0 ? " is-active" : ""));
              img.alt = product.name + (item.index > 0 ? " — фото " + (item.index + 1) : "");
              img.width = 800;
              img.height = 800;
              fitProductPhoto(img);
              if (i === 0) Forma.setImageSource(img, item.src, { priority: "high" });
              else Forma.deferImageSource(img, item.src);
              pgal.append(img);
              pSlides.push(img);
            }
          });
          frame.append(pgal);

          var prevBtn = el("button", "pgal-nav pgal-nav--prev", "‹");
          prevBtn.type = "button";
          prevBtn.setAttribute("aria-label", "Предыдущий слайд");
          var nextBtn = el("button", "pgal-nav pgal-nav--next", "›");
          nextBtn.type = "button";
          nextBtn.setAttribute("aria-label", "Следующий слайд");
          var counter = el("span", "pgal-counter", "1 / " + mediaSlides.length);
          frame.append(prevBtn, nextBtn, counter);

          var thumbsWrap = el("div", "pgal-thumbs");
          var thumbBtns = [];

          var productGallery = Forma.createGallery({
            container: frame,
            slides: pSlides,
            dots: thumbBtns,
            effect: gCfg.effect,
            autoplay: gCfg.mode === "auto" || gCfg.mode === "auto_hover",
            intervalMs: gCfg.intervalMs,
            hoverScrub: false,
            resetOnLeave: false,
            swipe: true,
            keyboard: true,
            preloadNext: true,
            onChange: function (idx, total) {
              var isVideoSlide = mediaSlides[idx] && mediaSlides[idx].type === "video";
              frame.classList.toggle("is-video-active", Boolean(isVideoSlide));
              if (galleryVideo && isVideoSlide && galleryVideo.preload === "none") {
                galleryVideo.preload = "metadata";
                galleryVideo.load();
              }
              Forma.loadDeferredImage(pSlides[(idx + 1) % total]);
              if (galleryVideo && !isVideoSlide) {
                galleryVideo.pause();
              }
              counter.textContent = (idx + 1) + " / " + total;
              thumbBtns.forEach(function (b, i) {
                b.setAttribute("aria-current", i === idx ? "true" : "false");
              });
            }
          });

          if (galleryVideo) {
            galleryVideo.addEventListener("play", function () {
              productGallery.pause();
            });
          }

          mediaSlides.forEach(function (item, i) {
            var tb = el("button", "pgal-thumb" + (i === 0 ? " is-active" : "") + (item.type === "video" ? " pgal-thumb--video" : ""));
            tb.type = "button";
            tb.setAttribute("aria-label", item.type === "video" ? "Видеообзор" : ("Фото " + (item.index + 1) + " из " + images.length));
            tb.setAttribute("aria-current", i === 0 ? "true" : "false");
            if (item.type === "video") {
              var tv = el("video");
              tv.preload = "none";
              if (item.poster) tv.poster = item.poster;
              tv.src = item.src;
              tv.muted = true;
              tv.playsInline = true;
              tv.setAttribute("muted", "");
              tv.setAttribute("playsinline", "");
              tv.setAttribute("aria-hidden", "true");
              var playMark = el("span", "pgal-thumb__play", "▶");
              playMark.setAttribute("aria-hidden", "true");
              tb.append(tv, playMark);
            } else {
              var ti = el("img");
              ti.alt = "";
              ti.width = 160;
              ti.height = 160;
              if (i === 0) Forma.setImageSource(ti, item.src, { priority: "low" });
              else Forma.deferImageSource(ti, item.src);
              tb.append(ti);
            }
            var warmThumb = function () { Forma.loadDeferredImage(pSlides[i]); };
            tb.addEventListener("pointerenter", warmThumb);
            tb.addEventListener("focus", warmThumb);
            tb.addEventListener("click", function () { productGallery.slideTo(i); });
            thumbsWrap.append(tb);
            thumbBtns.push(tb);
          });

          Forma.afterImageSettled(pSlides[0], function () {
            thumbsWrap.querySelectorAll("img[data-ff-src]").forEach(function (thumb) {
              Forma.setImageSource(thumb, thumb.getAttribute("data-ff-src"), { priority: "lazy" });
            });
          });
          prevBtn.addEventListener("pointerenter", function () { Forma.loadDeferredImage(pSlides[pSlides.length - 1]); });
          nextBtn.addEventListener("pointerenter", function () { Forma.loadDeferredImage(pSlides[1]); });
          prevBtn.addEventListener("click", function () { productGallery.prev(); });
          nextBtn.addEventListener("click", function () { productGallery.next(); });

          frame.dataset.ffCardCleanup = "1";
          frame._ffCleanup = productGallery.destroy;

          mediaCol.append(frame, thumbsWrap);
        } else if (mediaSlides[0].type === "image") {
          var photo = el("img");
          photo.alt = product.name;
          photo.width = 800;
          photo.height = 800;
          fitProductPhoto(photo);
          Forma.setImageSource(photo, mediaSlides[0].src, { priority: "high" });
          frame.append(photo);
          mediaCol.append(frame);
        } else {
          var mainVideo = el("video", "h-full w-full object-contain bg-black");
          mainVideo.src = mediaSlides[0].src;
          mainVideo.playsInline = true;
          mainVideo.controls = true;
          mainVideo.preload = "metadata";
          mainVideo.setAttribute("playsinline", "");
          mainVideo.setAttribute("controls", "");
          mainVideo.setAttribute("aria-label", "Видеообзор: " + product.name);
          frame.append(mainVideo);
          mediaCol.append(frame);
        }
      } else if (modelUrl) {
        Forma.ensureModelViewer();
        var viewer = document.createElement("model-viewer");
        viewer.setAttribute("src", modelUrl);
        viewer.setAttribute("alt", "Объёмная модель: " + product.name);
        viewer.setAttribute("camera-controls", "");
        viewer.setAttribute("touch-action", "pan-y");
        viewer.setAttribute("interaction-prompt", "none");
        viewer.setAttribute("shadow-intensity", "1");
        viewer.setAttribute("environment-image", "neutral");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          viewer.setAttribute("auto-rotate", "");
        }
        frame.append(viewer);
        mediaCol.append(frame);
      } else {
        var noModel = el("p", "flex h-full items-center justify-center p-6 text-center text-mute", "Для этого товара объёмная модель не указана.");
        frame.append(noModel);
        mediaCol.append(frame);
      }

      var info = el("div", "min-w-0 lg:sticky lg:top-24");
      var chips = el("div", "flex flex-wrap gap-2");
      var number = Forma.productNumber(product);
      if (number) chips.append(chip("Модель " + number, "number"));
      if (Forma.isNewProduct(product)) chips.append(chip("Новинка", "new"));
      chips.append(chip(Forma.categoryLabel(product.category), "muted"));
      if (modelUrl) chips.append(chip("3D-превью", "accent"));
      Forma.productTags(product).forEach(function (tag) {
        chips.append(chip(tag, "muted"));
      });

      info.append(chips, title);

      var price = el("p", "mt-5 text-4xl font-extrabold tracking-tight text-forge", Forma.formatPrice(product.price));
      var toOrder = Forma.isPrintToOrder(product);
      var stockStatus = el("p", "mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold " +
        (toOrder ? "border-forge-amber/40 bg-forge-amber/10 text-forge-amber" : "border-green-400/40 bg-green-500/10 text-green-300"),
        Forma.stockStatusText(product));
      var lead = el("p", "mt-2 text-sm text-mute", toOrder
        ? "Товар напечатаем специально для вас — его можно положить в корзину и оформить заказ."
        : (product.leadTime ? "Срок печати при заказе сверх остатка: " + product.leadTime : ""));
      var description = el("p", "mt-5 max-w-prose leading-relaxed text-ink/85", product.description || "");

      var actions = el("div", "mt-7 flex flex-wrap gap-3");
      var button = el("button", "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-accent to-accent-soft px-6 font-bold text-white shadow-glow transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:flex-none");
      button.type = "button";
      var note = el("p", "mt-3 min-h-6 text-sm text-mute");
      note.setAttribute("role", "status");

      button.innerHTML = Forma.icon("bagPlus", 20) + "<span>" + (toOrder ? "Заказать под печать" : "В корзину") + "</span>";
      button.addEventListener("click", function () {
        Forma.cart.add(product.id, 1);
        note.textContent = toOrder
          ? "Товар в корзине — заказ под печать. Количество меняется в корзине."
          : "Товар в корзине. Количество меняется в корзине.";
        Forma.toast("«" + product.name + "» в корзине" + (toOrder ? " — под заказ" : ""));
      });

      var fav = el("button", "fav-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-panel px-5 font-semibold text-ink transition hover:border-accent/50 active:scale-95");
      fav.type = "button";
      fav.dataset.favId = product.id;
      function paintFav() {
        var active = Forma.favorites.has(product.id);
        fav.innerHTML = Forma.icon("heart", 20) + "<span>" + (active ? "В избранном" : "В избранное") + "</span>";
        Forma.paintFavButton(fav, active, product.name);
      }
      paintFav();
      fav.addEventListener("click", function () {
        var added = Forma.favorites.toggle(product.id);
        Forma.toast(added ? "Добавлено в избранное" : "Убрано из избранного");
      });
      window.addEventListener("forma-favorites", paintFav);
      actions.append(button, fav);

      var quick = el("a", "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#25d366]/40 bg-[#25d366]/10 px-6 font-bold text-[#4ade80] transition hover:bg-[#25d366]/20 active:scale-95");
      quick.href = Forma.whatsappLink(Forma.productOrderText(product, 1));
      quick.target = "_blank";
      quick.rel = "noopener";
      quick.innerHTML = Forma.icon("whatsapp", 20) + "<span>Заказать в WhatsApp</span>";
      quick.addEventListener("click", function () {
        if (Forma.track) Forma.track("whatsapp_order", "Заказ в WhatsApp");
      });
      actions.append(quick);

      var specsBox = el("div", "mt-8 rounded-2xl border border-line bg-panel p-5");
      specsBox.append(el("h2", "text-lg font-bold", "Параметры"));
      var specs = el("dl", "mt-3");
      [specRow("Наличие", Forma.stockStatusText(product)), specRow("Материал", product.material), specRow("Размер", product.size), specRow("Срок", product.leadTime)].forEach(function (row) {
        if (row) specs.append(row);
      });
      specsBox.append(specs);

      info.append(price, stockStatus, lead, description, actions, note);
      if (specs.children.length) info.append(specsBox);
      layout.append(mediaCol, info);
      root.append(layout);

      var siblings = products.filter(function (item) {
        return item.id !== product.id && Forma.normalizeCategory(item.category) === Forma.normalizeCategory(product.category);
      });
      products.forEach(function (item) {
        if (item.id !== product.id && siblings.indexOf(item) === -1) siblings.push(item);
      });
      siblings = siblings.slice(0, 5);
      if (siblings.length && related && relatedSection) {
        relatedSection.hidden = false;
        if (typeof Forma.cleanupCards === "function") Forma.cleanupCards(related);
        related.replaceChildren();
        siblings.forEach(function (item, index) {
          related.append(Forma.createProductCard(item, index, 3, {
            isNew: Forma.isNewProduct(item),
            eagerCount: 0,
            keyIndex: -1
          }));
        });
      }
    })
    .catch(function () {
      fail("Карточка не загрузилась. Откройте сайт через локальный адрес или GitHub Pages.");
    });
})();
