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

  if (window.FormaSettings && window.FFHeroAtmosphere) {
    var heroSection = document.querySelector("section.hero");
    if (heroSection && !document.querySelector("#hero-bg")) {
      window.FormaSettings.load().then(function (settings) {
        var bg = settings && settings.hero && settings.hero.background;
        if (!bg) return;
        var starsOn = typeof bg.starsEnabled === "boolean" ? bg.starsEnabled : bg.showStars !== false;
        var glowOn = typeof bg.purpleGlow === "boolean" ? bg.purpleGlow : bg.showGlow !== false;
        heroSection.classList.toggle("hero--no-stars", !starsOn);
        heroSection.classList.toggle("hero--no-glow", !glowOn);
        window.FFHeroAtmosphere.mount(heroSection, {
          effect: bg.overlayEffect || "none",
          intensity: bg.overlayIntensity != null ? bg.overlayIntensity : 65
        });
      });
    }
  }
})();
