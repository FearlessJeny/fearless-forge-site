# AGENTS.md — постоянные правила проекта FearlessForge

Проект: статический интернет-магазин готовых 3D-печатных моделей **FearlessForge** (без бэкенда, публикация на GitHub Pages из корня репозитория).
Стек: HTML5, CSS3, Tailwind CSS, vanilla JS (`window.Forma`, `window.FormaSettings`, `window.FormaGithub`), `<model-viewer>` для 3D.
Ответы и тексты интерфейса — на русском. Код, классы, идентификаторы и имена файлов — на английском (`kebab-case`).

## Базовые источники правил
Правила проекта синтезированы на основе четырёх источников и разложены по модулям в `.cursor/rules/`:
1. [anthropics/skills (frontend-design)](https://github.com/anthropics/skills) — выразительный UI без шаблонных клише, типографика, сдержанность, ясный UX-копирайтинг.
2. [PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) — структура модульных правил `.cursor/rules/*.mdc` с `globs` и краткими проверяемыми требованиями.
3. [W3C WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/) — доступные паттерны кнопок, ссылок, карусели, раскрывающихся меню, форм, ориентиров и статусов.
4. [Tailwind CSS Docs](https://tailwindcss.com/docs) — utility-first, mobile-first брейкпоинты, состояния (`hover:`, `focus-visible:`, `active:`, `disabled:`), сетки и дизайн-токены.

## Карта правил в `.cursor/rules/`
- `ui-buttons-and-borders.mdc` — кнопки, ссылки, состояния, рамки, радиусы, тени, тёмная палитра FearlessForge.
- `typography-and-layout.mdc` — шрифты (`Manrope` / `Inter`), типографическая иерархия, сетки, отступы, адаптив.
- `accessibility-aria.mdc` — семантика HTML5 и паттерны WAI-ARIA APG (клавиатура, фокус, карусель, формы, статусы).
- `admin-panel.mdc` — админка (`admin.html`, `src/admin.js`, `src/admin-hero.js`, `src/github.js`), сохранение локально и в GitHub.
- `effects-registry.mdc` — единый реестр из 20 эффектов (`admin/effects-catalog.js`, `src/effects-catalog.js`, `src/effects.css`): новые эффекты добавляются только через реестр, без дублирования `@keyframes` в разных файлах.

## Обязательные скиллы
- `fearless-web-effects` (`.cursor/skills/fearless-web-effects/SKILL.md`, зеркало `.opencode/skills/fearless-web-effects/SKILL.md`) — **прочитать перед** любой задачей на анимации, эффекты, SVG-маски, карусель/баннеры, фильтры (`filter` / `backdrop-filter`), canvas-атмосферу и цветовую тему.
- `fearless-admin-ui` — при правках админки (`admin/`), `data/settings.json` и рендера витрины.

## Ключевые ограничения проекта
- Продаются **только готовые напечатанные 3D-модели** (без STL), без регистрации и личного кабинета.
- Заказ оформляется в WhatsApp (`WHATSAPP_PHONE` / `WHATSAPP_CHAT_URL` в `src/store.js`).
- Не переименовывай ключи `localStorage`: `forma-cart`, `forma-favorites`, `forma-settings-draft`, `forma-github`.
- Не удаляй `<model-viewer>`, админку и тестовый товар «Граф «Дракула»».
- Данные хранятся в `data/products.json` и `data/settings.json`; секреты и токены в репозиторий не класть.
- Не удаляй и не перезаписывай чужие файлы без явной просьбы.

## Чеклист перед завершением задачи
- Валидный HTML5, один `<h1>` на страницу, нет ошибок в консоли.
- Проверен адаптив на `360 / 768 / 1280 / 1920 px`, нет горизонтального скролла.
- Работает навигация с клавиатуры (`Tab`, `Enter`, `Space`, `Escape`), виден `focus-visible`.
- Анимации короткие (150–300 мс) и отключаются при `prefers-reduced-motion: reduce`.
