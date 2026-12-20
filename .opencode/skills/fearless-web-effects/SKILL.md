---
name: fearless-web-effects
description: Canonical rules for visual effects, SVG masks, carousel/hero visuals, filters and theme variables in the FearlessForge storefront and local admin. Use when adding or editing animations, text/image/button effects, weather/atmosphere canvas, shaped frames and masks, backdrop-filter, the effects registry (admin/effects-catalog.js) or theme colors in data/settings.json.
---

# FearlessForge — веб-эффекты, маски и тема

## 1. Главные инварианты
- **Валюта:** только `₪`. Никаких `₽`, `руб`, `RUB`, `ru-RU` — ни в коде, ни в превью, ни в примерах.
- **Единый источник правды:**
  - настройки внешнего вида — `data/settings.json` (блоки `theme`, `effects`, `hero`, `header`, `slider`/`carousel`, `collections`), фронт читает их с безопасным фолбэком (`src/settings.js`, `fetch(..., { cache: "no-store" })`);
  - эффекты — реестр `admin/effects-catalog.js` (`window.FFEffectsCatalog`), побайтно зеркалируется в `src/effects-catalog.js` для GitHub Pages (`admin/` в `.gitignore`).
- **Не дублировать:** `@keyframes ff-fx-*` и классы `.ff-fx-*` живут только в `src/effects.css`. Запрещено копировать keyframes в `src/site.css`, `admin/styles.css` или inline в HTML. Запрещено хардкодить цвета темы по отдельным HTML-файлам — только через `--ff-*-rgb` переменные (`applyTheme()` → `<style id="ff-theme-runtime">`, кэш `localStorage["ff-theme-cache"]`, ранний старт в `src/tailwind-config.js`).
- **Порядок каскада:** переменные темы и эффекты применяются **после** базовых стилей (`site.css` → `effects.css` → runtime-стиль темы). Специфичность повышаем селектором, а не случайным `!important`; `!important` допустим только в блоках reduced-motion / low-power, где эффект обязан гарантированно выключиться.
- **Публикация пораздельно:** сохранение и отправка на GitHub затрагивают только свой блок `data/settings.json` (например, только `effects` или только `theme`), не затирая соседние.

## 2. Выбор инструмента
| Цель | Инструменты |
|---|---|
| Текст | `background-clip: text` (+ `-webkit-background-clip`, `color: transparent` с фолбэк-цветом), `text-shadow`, `mix-blend-mode`, лёгкие градиентные переливы через `background-position` |
| Картинки, карточки, кнопки | `transform` (`scale`, `translate`, `rotate`), `opacity`, `filter` (`brightness`, `contrast`, `drop-shadow`), осторожный `backdrop-filter` (см. §6) |
| Фигурные рамки и маски | двухслойный подход (подложка + основной кадр), проверка `overflow` у родителей, `clip-path` / SVG `<clipPath>` (см. §5) |
| Погода и атмосфера (звёзды, снег, дождь, искры, туман, пыль) | **один** `<canvas>` внутри секции: `position: absolute; inset: 0; pointer-events: none; aria-hidden="true"`, `z-index` ниже интерактивных элементов; меньше частиц на мобильных (`< 480px` → ×0.38, `< 768px` → ×0.55); пауза `requestAnimationFrame` при `document.hidden` (`visibilitychange`); статичный кадр при reduced-motion. Реализация — `src/hero-atmosphere.js` (`window.FFHeroAtmosphere`) |

## 3. Производительность и доступность
- Анимировать в первую очередь compositor-свойства `transform` и `opacity`; не анимировать `width/height/top/left/box-shadow/filter: blur` в цикле.
- `@media (prefers-reduced-motion: reduce)` — отключает анимации и canvas-движение; режим `lowPowerMode` (класс `ff-fx-low-power`) — выключает эффекты с `load: "heavy"` и `backdrop-filter`.
- Каждый эффект управляется тумблером и интенсивностью `0–100%` → `--ff-fx-intensity` (0…1) на корне.
- `will-change` — только на время активной анимации, не глобально.
- Числовые контролы в админке: без системных spinner-стрелок (`appearance: textfield`, скрытые `::-webkit-inner/outer-spin-button`), кнопки `−` / `+` по бокам и внешняя подпись `px`.

## 4. Контракт синхронизации эффекта
Каждый эффект в `admin/effects-catalog.js` обязан иметь:
- `id` — `kebab-case`, уникальный;
- `title` — русское название для админки;
- `category` — ключ хранения: `text` | `image` | `surface` | `background` (ключи блока `effects.global` / `effects.zones.*` в `data/settings.json`, не переименовывать);
- `contractCategory` — категория контракта: `text` | `media` | `surface` | `ambient` (`image` → `media`, `background` → `ambient`);
- `cssClass` (`ff-fx-*`) и/или `cssVars` (CSS-переменные с дефолтами);
- `defaultValue` — значения CSS-переменных по умолчанию;
- `fallback` — что остаётся при выключении / reduced-motion / low-power (по умолчанию `"none"`: класс снимается, работают базовые стили);
- `load` — `low` | `medium` | `heavy`.

Новые эффекты добавляются **только** через реестр + стили в `src/effects.css`; после правки `admin/effects-catalog.js` скопировать его в `src/effects-catalog.js`.

**Проверка после изменения:** 1) живое превью в админке; 2) значения записаны в `data/settings.json`; 3) `index.html` и `catalog.html` после перезагрузки (Ctrl+F5) показывают эффект; 4) консоль без ошибок; 5) reduced-motion и low-power выключают эффект.

## 5. Чек-лист SVG-масок (ромб, сердце, арка, шестиугольник)
- Единый `<clipPath id="..." clipPathUnits="objectBoundingBox">` с координатами `0..1` — маска масштабируется под любые пропорции без искажений. Один SVG-defs на страницу, а не копия в каждой карточке.
- Для ромба, сердца и шестиугольника — **2 слоя внутри маски**:
  - нижний `<img>`: `object-fit: cover; filter: blur(18px); transform: scale(1.15); opacity: 0.6;` — заполняет углы и вырезы;
  - верхний `<img>`: `object-fit: contain` (или «умный» `cover` в безопасной центральной зоне ~80–90%, чтобы не срезать голову, лицо, текст).
- Рамку и свечение вешать на **внешнюю обёртку** через `filter: drop-shadow(...)`, а не через `border` внутри `clip-path` (border обрезается маской).
- Ручные ползунки (`scale`, `offsetX`, `offsetY`) применять через CSS-переменные **только к верхнему `<img>`** (`transform: translate(var(--mx), var(--my)) scale(var(--ms))`), не трогая контейнер с маской.
- Проверить `overflow: hidden` у родителей (не должен резать `drop-shadow`) и поведение на 360 / 768 / 1280 / 1920 px.

## 6. Безопасный `backdrop-filter` для слабых ПК и мобильных
- Не ставить `backdrop-filter: blur(...)` на большие полноэкранные контейнеры, на карточки в прокручиваемых сетках (на мобильных/touch — отключать) и внутрь `<canvas>`-анимаций.
- Лимит размытия: `blur(6px–12px)` максимум — для шапки, поповеров и небольших кнопок.
- Не смешивать тяжёлый `backdrop-filter` + `filter: blur()` + `box-shadow` на одном перерисовываемом элементе.
- Всегда задавать фолбэк-фон для слабых GPU и браузеров без поддержки, например:
  ```css
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .glass { background-color: rgba(18, 18, 22, 0.88); }
  }
  ```

## 7. Карта файлов проекта
- `admin/effects-catalog.js` ⇄ `src/effects-catalog.js` — реестр 20 эффектов (6 текст, 6 картинки, 5 кнопки/карточки, 3 фон), пресеты `off` / `calm` / `neon` / `max`, `normalizeConfig`, `applyToRoot`.
- `src/effects.css` — все `.ff-fx-*` и `@keyframes ff-fx-*`, блоки low-power и reduced-motion.
- `src/hero-atmosphere.js` — canvas-атмосфера Hero.
- `src/settings.js` — `DEFAULTS`, нормализация, `applyTheme()`, `themeColor()`, применение `effects` к `[data-fx-zone]`.
- `index.html`, `catalog.html` — подключают `effects.css`, `effects-catalog.js`, `hero-atmosphere.js`, `settings.js` (cache-busting `?v=`).
- `admin/index.html` → вкладка «Эффекты» (`/repo/src/effects.css`, `effects-catalog.js`).

## 8. Анимации зон: AOS-появление и Swiper-карусель (секунды)
- **Где хранится:** `data/settings.json` → `effects.hero`, `effects.header`, `effects.productCards`, `effects.favorites`, `effects.filters`, `effects.footer`. Поля зоны: `reveal`, `trigger`, `durationSec` (0.1–5), `delaySec` (0–3), `staggerSec` (0–1), `easing`, `transitionSec` (0.1–5); у Hero ещё `carousel: { transition, durationSec, easing }`. Нормализация и дефолты — `FFEffectsCatalog.normalizeMotionZone` / `defaultMotionZone` (реестр, раздел `MOTION`).
- **AOS-пресеты (`reveal`):** `none`, `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `zoom-in`, `zoom-out`, `flip-up` (`flip-up` → `fade-up` на мобильных / слабых / low-power). Применять для появления блоков при скролле: Hero (вход заголовка, поиска, тегов, карусели; при `none` работает старый `hero.entrance`), кнопки шапки, карточки, избранное, фильтры, нижние панели.
- **Режим (`trigger`):** `once` — один раз при первом входе в экран; `on-hover` — без появления, реакция при наведении (только `@media (hover: hover)`); `on-change` — повтор при перерисовке (фильтр, сортировка, избранное, смена слайда) и при повторном входе в экран; `disabled` — без анимаций.
- **Swiper-переходы (`effects.hero.carousel.transition`):** `slide`, `fade`, `cards` (2D) и `coverflow`, `flip`, `cube` (3D). Только для карусели Hero (`.ff-car` / `.ff-car-slide` / `.ff-car-stage`). 3D автоматически заменяется на 2D (`coverflow` → `slide`, `flip`/`cube` → `fade`) при масках `hexagon` / `diamond` / `heart`, на мобильных/тач, слабых ПК (`hardwareConcurrency ≤ 2`, `deviceMemory ≤ 2`, `saveData`) и в `lowPowerMode`; при reduced-motion — `fade` за `0.01s`. Решение — `FFEffectsCatalog.carouselPlan()`.
- **Как секунды попадают в CSS:** runtime `FFEffectsCatalog.applyMotion()` пишет inline-переменные `--ff-aos-dur` / `--ff-aos-delay` / `--ff-aos-ease` (появление), `--ff-m-trans` / `--ff-m-ease` / `--ff-m-delay` (hover и переходы, класс `.ff-m-timed`), `--ff-car-dur` / `--ff-car-ease` (карусель). Скрытое состояние фиксируется без transition (класс `ff-aos-arming`), после проигрыша атрибут `data-ff-aos` снимается.
- **Анимируем только `opacity` и `transform`;** `will-change` — только на время проигрыша. Ранний анти-флэш: `src/tailwind-config.js` читает `localStorage["ff-motion-boot"]` и временно скрывает статичные элементы Hero / шапки / футера (страховка 2.5 s).
- **Новые цели анимаций** добавлять в `SITE_TARGETS` реестра (селекторы `items` / `watch` / `view`), стили — только в `src/effects.css`; в админке — в `FX_PREVIEW_TARGETS` для превью.
