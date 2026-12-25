(function () {
  var root = document.querySelector("#cart-root");
  if (!root) return;

  var products = [];
  var activePromo = null;
  var draft = { name: "", comment: "" };
  var PRIMARY = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-accent to-accent-soft px-6 font-bold text-white shadow-glow transition hover:brightness-110 active:scale-95";
  var WHATSAPP = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 font-bold text-night shadow-[0_10px_30px_-10px_rgba(37,211,102,0.6)] transition hover:brightness-110 active:scale-95";
  var FIELD = "min-h-11 w-full rounded-xl border border-line bg-night px-4 py-2.5 text-ink transition hover:border-white/20 focus:border-accent/60";

  sessionStorage.removeItem("forma-last-order");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function orderLine(product, qty, index) {
    var number = Forma.productNumber(product);
    return (index + 1) + ". " + (number ? number + " " : "") + product.name +
      " — " + qty + " шт. × " + Forma.formatPrice(product.price) +
      " = " + Forma.formatPrice(product.price * qty) + Forma.orderStockNote(product, qty);
  }

  function orderText(lines, promoResult, name, comment) {
    var summary = [];
    if (promoResult && promoResult.discount > 0) {
      summary.push("Сумма до скидки: " + Forma.formatPrice(promoResult.subtotal));
      var ruleNote = promoResult.appliedRule ? " (" + promoResult.appliedRule + ")" : "";
      summary.push("Акция «" + promoResult.title + "»" + ruleNote + ": −" + Forma.formatPrice(promoResult.discount));
      summary.push("Итого: " + Forma.formatPrice(promoResult.total));
    } else {
      summary.push("Итого: " + Forma.formatPrice(promoResult ? promoResult.total : 0));
    }
    var parts = ["Заявка с сайта FearlessForge:", ""].concat(lines, [""], summary);
    if (name) parts.push("Имя: " + name);
    if (comment) parts.push("Комментарий: " + comment);
    return parts.join("\n");
  }

  function thumb(product) {
    var box = el("a", "card-media__placeholder relative block h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line sm:h-24 sm:w-24");
    box.href = Forma.productHref(product.id);
    box.tabIndex = -1;
    box.setAttribute("aria-hidden", "true");
    var imageUrl = Forma.safeImageUrl(product.image);
    if (imageUrl) {
      var img = el("img", "h-full w-full object-cover");
      img.src = imageUrl;
      img.alt = "";
      img.width = 96;
      img.height = 96;
      box.append(img);
    } else {
      var icon = el("span", "absolute inset-0 flex items-center justify-center text-accent-soft/50");
      icon.innerHTML = Forma.icon("cube", 28);
      box.append(icon);
    }
    return box;
  }

  function field(id, labelText, type, autocomplete) {
    var wrap = el("div", "flex flex-col gap-1.5");
    var label = el("label", "text-sm font-semibold text-mute", labelText);
    label.htmlFor = id;
    var input = type === "textarea" ? document.createElement("textarea") : document.createElement("input");
    input.id = id;
    input.name = id;
    if (type !== "textarea") input.type = type;
    input.autocomplete = autocomplete;
    input.className = FIELD;
    if (type === "textarea") input.rows = 3;
    wrap.append(label, input);
    return { wrap: wrap, input: input };
  }

  function render() {
    var items = Forma.cart.read();
    root.replaceChildren();
    if (!items.length) {
      var empty = el("div", "flex flex-col items-start gap-5 rounded-2xl border border-dashed border-line bg-panel/60 p-8");
      empty.append(el("p", "text-lg font-semibold", "Корзина пустая."));
      empty.append(el("p", "-mt-3 text-mute", "Добавьте модель из каталога — кнопкой с сумкой на карточке."));
      var link = el("a", PRIMARY, "Перейти в каталог");
      link.href = "catalog.html";
      empty.append(link);
      root.append(empty);
      return;
    }

    var layout = el("div", "grid items-start gap-8 lg:grid-cols-[1fr_22rem]");
    var list = el("ul", "flex flex-col gap-3");
    var total = 0;
    var lines = [];
    var promoEntries = [];

    items.forEach(function (item) {
      var product = products.find(function (entry) {
        return entry.id === item.id;
      });
      var row = el("li", "flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4 sm:flex-row sm:items-center sm:justify-between");

      var about = el("div", "flex min-w-0 items-center gap-4");
      var text = el("div", "min-w-0");
      var name = el("p", "font-bold leading-snug");
      var sum = el("p", "mt-1 text-sm text-mute");

      if (!product) {
        name.textContent = "Товар удалён из каталога";
        sum.textContent = "Уберите его из корзины.";
        text.append(name, sum);
        about.append(text);
      } else {
        var number = Forma.productNumber(product);
        if (number) text.append(el("p", "font-mono text-xs font-bold text-forge-amber", number));
        var open = el("a", "transition hover:text-accent-soft", product.name);
        open.href = Forma.productHref(product.id);
        name.append(open);
        sum.textContent = Forma.formatPrice(product.price) + " за штуку";
        var lineTotal = el("p", "mt-1 font-extrabold text-forge", Forma.formatPrice(product.price * item.qty));
        total += product.price * item.qty;
        lines.push(orderLine(product, item.qty, lines.length));
        promoEntries.push({ product: product, qty: item.qty });
        text.append(name, sum, lineTotal);
        var ready = Forma.readyStock(product);
        if (!ready || item.qty > ready) {
          text.append(el("p", "mt-1 text-xs font-semibold text-forge-amber", !ready
            ? Forma.stockStatusText(product)
            : "В наличии " + ready + " шт., остальное — под заказ / печать"));
        }
        about.append(thumb(product), text);
      }

      var controls = el("div", "flex items-center gap-2");
      var stepper = el("div", "flex items-center rounded-xl border border-line bg-night");
      var minus = el("button", "inline-flex h-11 w-11 items-center justify-center rounded-l-xl text-lg transition hover:bg-white/5", "−");
      minus.type = "button";
      minus.setAttribute("aria-label", "Уменьшить количество" + (product ? ": " + product.name : ""));
      minus.addEventListener("click", function () {
        Forma.cart.setQty(item.id, item.qty - 1);
      });
      var qty = el("span", "min-w-8 text-center font-bold", String(item.qty));
      var plus = el("button", "inline-flex h-11 w-11 items-center justify-center rounded-r-xl text-lg transition hover:bg-white/5", "+");
      plus.type = "button";
      plus.setAttribute("aria-label", "Увеличить количество" + (product ? ": " + product.name : ""));
      plus.addEventListener("click", function () {
        Forma.cart.setQty(item.id, item.qty + 1);
      });
      stepper.append(minus, qty, plus);

      var remove = el("button", "inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-mute transition hover:text-ink", "Удалить");
      remove.type = "button";
      if (product) remove.setAttribute("aria-label", "Удалить: " + product.name);
      remove.addEventListener("click", function () {
        Forma.cart.setQty(item.id, 0);
      });
      controls.append(stepper, remove);
      row.append(about, controls);
      list.append(row);
    });

    var promoResult = window.FormaSettings && typeof FormaSettings.calculatePromoDiscount === "function"
      ? FormaSettings.calculatePromoDiscount(promoEntries, activePromo)
      : { active: false, title: "", condition: "", subtotal: total, discount: 0, total: total, appliedRule: "" };

    var aside = el("aside", "rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24");
    aside.setAttribute("aria-labelledby", "order-title");

    function promoTimerLine() {
      if (!promoResult.active || !window.FormaSettings || typeof FormaSettings.promoRemainingMs !== "function") return null;
      var left = FormaSettings.promoRemainingMs(activePromo);
      if (left === null || left <= 0) return null;
      var line = el("p", "mt-1 flex items-baseline gap-1.5 text-xs text-mute");
      line.setAttribute("data-promo-timer", "");
      line.append(el("span", "", "До конца акции:"));
      var clock = el("span", "font-bold tabular-nums text-ink", FormaSettings.formatPromoCountdown(left));
      clock.setAttribute("data-promo-countdown", "");
      line.append(clock);
      return line;
    }

    if (promoResult.discount > 0) {
      var promoBanner = el("div", "mb-4 rounded-xl border border-forge/30 bg-forge/10 px-3.5 py-2.5");
      promoBanner.append(el("p", "text-xs font-bold uppercase tracking-wider text-forge-amber", "Акция «" + promoResult.title + "»"));
      if (promoResult.appliedRule) {
        promoBanner.append(el("p", "mt-0.5 text-xs text-mute", "Применено: " + promoResult.appliedRule));
      }
      var bannerTimer = promoTimerLine();
      if (bannerTimer) promoBanner.append(bannerTimer);
      aside.append(promoBanner);

      var subLine = el("p", "flex items-baseline justify-between gap-4 text-sm");
      subLine.append(el("span", "text-mute", "Сумма до скидки"), el("span", "font-semibold text-ink line-through opacity-75", Forma.formatPrice(promoResult.subtotal)));
      var discLine = el("p", "mt-1.5 flex items-baseline justify-between gap-4 text-sm");
      discLine.append(el("span", "text-mute", "Скидка"), el("span", "font-bold text-[#4ade80]", "−" + Forma.formatPrice(promoResult.discount)));
      aside.append(subLine, discLine);
    } else if (promoResult.active && promoResult.condition) {
      var promoHint = el("div", "mb-4 rounded-xl border border-line bg-night/60 px-3.5 py-2.5 text-xs text-mute");
      promoHint.append(el("p", "", "Акция «" + promoResult.title + "»: " + promoResult.condition));
      var hintTimer = promoTimerLine();
      if (hintTimer) promoHint.append(hintTimer);
      aside.append(promoHint);
    }

    var totalLine = el("p", "flex items-baseline justify-between gap-4" + (promoResult.discount > 0 ? " mt-3 border-t border-line pt-3" : ""));
    totalLine.append(el("span", "text-mute", "Итого"), el("span", "text-3xl font-extrabold tracking-tight text-forge", Forma.formatPrice(promoResult.total)));

    var formTitle = el("h2", "mt-6 text-lg font-bold", "Заказ через WhatsApp");
    formTitle.id = "order-title";
    var fields = el("div", "mt-4 grid gap-4");
    var nameField = field("order-name", "Имя (необязательно)", "text", "name");
    var commentField = field("order-comment", "Комментарий: цвет, срок (необязательно)", "textarea", "off");
    fields.append(nameField.wrap, commentField.wrap);

    var send = el("a", WHATSAPP + " mt-5 w-full");
    send.target = "_blank";
    send.rel = "noopener";
    send.innerHTML = Forma.icon("whatsapp", 20) + "<span>Оформить заказ в WhatsApp</span>";

    nameField.input.value = draft.name;
    commentField.input.value = draft.comment;

    function paintLink() {
      draft.name = nameField.input.value;
      draft.comment = commentField.input.value;
      send.href = Forma.whatsappLink(orderText(lines, promoResult, nameField.input.value.trim(), commentField.input.value.trim()));
    }
    nameField.input.addEventListener("input", paintLink);
    commentField.input.addEventListener("input", paintLink);
    paintLink();
    send.addEventListener("click", function () {
      if (send.hasAttribute("href") && Forma.track) Forma.track("whatsapp_order", "Заказ в WhatsApp");
    });

    if (!lines.length) {
      send.removeAttribute("href");
      send.setAttribute("aria-disabled", "true");
      send.classList.add("pointer-events-none", "opacity-40");
    }

    var hint = el("p", "mt-3 text-xs text-mute", "Откроется WhatsApp с готовым сообщением: номера моделей, количество и сумма. Мастер ответит и подтвердит срок. Регистрация не нужна, оплаты на сайте нет.");

    aside.append(totalLine, formTitle, fields, send, hint);
    layout.append(list, aside);
    root.append(layout);
  }

  window.addEventListener("forma-cart", render);
  window.addEventListener("forma-promo-expired", function () {
    if (products.length) render();
  });

  Promise.all([
    Forma.loadProducts().catch(function () { return []; }),
    window.FormaSettings && typeof FormaSettings.load === "function"
      ? FormaSettings.load().catch(function () { return null; })
      : Promise.resolve(null)
  ]).then(function (results) {
    products = results[0] || [];
    activePromo = results[1] && results[1].settings ? results[1].settings.holidayPromo : null;
    render();
  });
})();
