(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("model-viewer").forEach(function (viewer) {
      viewer.removeAttribute("auto-rotate");
    });
  }

  function paintCounter(selector, count) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = String(count);
      if (count > 0) node.removeAttribute("hidden");
      else node.setAttribute("hidden", "");
    });
  }

  function paintCartCount() {
    if (window.Forma) paintCounter("[data-cart-count]", Forma.cart.count());
  }

  function paintFavCount() {
    if (window.Forma) paintCounter("[data-fav-count]", Forma.favorites.count());
  }

  if (window.Forma) {
    document.querySelectorAll("[data-whatsapp-direct]").forEach(function (link) {
      link.href = Forma.whatsappLink("");
    });
    document.querySelectorAll("[data-whatsapp-group], [data-whatsapp-chat]").forEach(function (link) {
      link.href = Forma.whatsappChatLink();
    });
  }

  paintCartCount();
  paintFavCount();
  window.addEventListener("forma-cart", paintCartCount);
  window.addEventListener("forma-favorites", paintFavCount);

  window.addEventListener("storage", function (event) {
    if (event.key === "forma-cart") window.dispatchEvent(new CustomEvent("forma-cart"));
    if (event.key === "forma-favorites") window.dispatchEvent(new CustomEvent("forma-favorites"));
  });

  var menus = document.querySelectorAll("details[data-menu]");

  menus.forEach(function (menu) {
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) menu.open = false;
    });
  });

  document.addEventListener("click", function (event) {
    menus.forEach(function (menu) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    menus.forEach(function (menu) {
      if (!menu.open) return;
      menu.open = false;
      var summary = menu.querySelector("summary");
      if (summary) summary.focus();
    });
  });

  function applyCatalogBackground(cfg) {
    var root = document.documentElement;
    var existing = document.getElementById("ff-catalog-bg-layer");
    var mode = (cfg && cfg.mode) || "inherit";
    var disablePattern = Boolean(cfg && cfg.disablePattern);
    var hasImage = mode === "image" && Boolean(cfg && cfg.imageUrl);

    root.classList.toggle("ff-catalog-no-pattern", disablePattern || mode === "solid" || hasImage);
    root.classList.toggle("ff-catalog-bg-solid", mode === "solid");
    root.classList.toggle("ff-catalog-bg-image", hasImage);

    if (mode === "solid" && cfg && cfg.color) {
      root.style.setProperty("--ff-catalog-bg-color", cfg.color);
    } else {
      root.style.removeProperty("--ff-catalog-bg-color");
    }

    if (hasImage) {
      if (!existing) {
        existing = document.createElement("div");
        existing.id = "ff-catalog-bg-layer";
        existing.className = "ff-catalog-bg-layer";
        existing.setAttribute("aria-hidden", "true");
        existing.innerHTML = '<div class="ff-catalog-bg-img"></div><div class="ff-catalog-bg-overlay"></div>';
        document.body.insertBefore(existing, document.body.firstChild);
      }
      var imgEl = existing.querySelector(".ff-catalog-bg-img");
      var ovEl = existing.querySelector(".ff-catalog-bg-overlay");
      if (imgEl) imgEl.style.backgroundImage = 'url("' + String(cfg.imageUrl).replace(/"/g, '\\"') + '")';
      if (ovEl) {
        var op = Math.max(0, Math.min(100, Number(cfg.overlayOpacity != null ? cfg.overlayOpacity : 55))) / 100;
        ovEl.style.backgroundColor = (cfg && cfg.overlayColor) || "#07070a";
        ovEl.style.opacity = String(op);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  if (window.FormaSettings) {
    var heroSection = document.querySelector("section.hero");
    var isCatalogPage = Boolean(document.querySelector("section#catalog.hero")) && !document.querySelector("#hero-bg");
    if (heroSection && !document.querySelector("#hero-bg")) {
      window.FormaSettings.load().then(function (result) {
        var settings = result && result.settings ? result.settings : result;
        var catBg = isCatalogPage ? (settings && settings.catalogBackground) : null;
        if (isCatalogPage && catBg) {
          applyCatalogBackground(catBg);
        }
        var suppressHeroDecor = Boolean(isCatalogPage && catBg && (catBg.disablePattern || catBg.mode === "solid" || (catBg.mode === "image" && catBg.imageUrl)));
        if (suppressHeroDecor) {
          heroSection.classList.add("hero--no-stars", "hero--no-glow");
          return;
        }
        var bg = settings && settings.hero && settings.hero.background;
        if (!bg || !window.FFHeroAtmosphere) return;
        var starsOn = typeof bg.starsEnabled === "boolean" ? bg.starsEnabled : bg.showStars !== false;
        var glowOn = typeof bg.purpleGlow === "boolean" ? bg.purpleGlow : bg.showGlow !== false;
        heroSection.classList.toggle("hero--no-stars", !starsOn);
        heroSection.classList.toggle("hero--no-glow", !glowOn);
        window.FFHeroAtmosphere.mount(heroSection, {
          effect: bg.overlayEffect || "none",
          intensity: bg.overlayIntensity != null ? bg.overlayIntensity : 65,
          viewportHeight: isCatalogPage
        });
      });
    }
  }
})();
