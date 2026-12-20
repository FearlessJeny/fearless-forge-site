(function () {
  var ICONS = {
    printer: '<path d="M4 3h16v4H4z"/><path d="M6 7v11"/><path d="M18 7v11"/><path d="M12 7v3"/><path d="m10 10 2 2.5 2-2.5z"/><path d="M9 16h6"/><path d="M3 18h18v3H3z"/>',
    cube: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/><path d="m7.5 4.3 9 5.2"/>',
    figure: '<circle cx="12" cy="5" r="2.5"/><path d="M8 14v-2.5A3.5 3.5 0 0 1 11.5 8h1a3.5 3.5 0 0 1 3.5 3.5V14"/><path d="M10 14v3"/><path d="M14 14v3"/><path d="M5 17h14v4H5z"/>',
    box: '<path d="M3 8l2-4h14l2 4"/><rect x="3" y="8" width="18" height="12" rx="1.5"/><path d="M10 12h4"/>',
    diorama: '<path d="m3 17 5-7 4 5 3-3 6 5"/><circle cx="16" cy="7" r="2"/><path d="M2 17h20v4H2z"/>',
    collection: '<rect x="7" y="7" width="14" height="14" rx="2"/><path d="M4 17V6a2 2 0 0 1 2-2h11"/>',
    gamepad: '<path d="M6 11h4"/><path d="M8 9v4"/><path d="M15 12h.01"/><path d="M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.3a4 4 0 0 0-4-3.7z"/>',
    sword: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    crown: '<path d="m2 6 4 11h12l4-11-6 5-4-7-4 7z"/><path d="M5 21h14"/>',
    skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1z"/><path d="M16 20a2 2 0 0 0 1.6-3.2 8 8 0 1 0-11.2 0A2 2 0 0 0 8 20"/>',
    mask: '<path d="M4 4h16v7a8 8 0 0 1-16 0z"/><path d="M7.5 9.5 10 9"/><path d="m14 9 2.5.5"/><path d="M9 15c1.6 1.2 4.4 1.2 6 0"/>',
    monster: '<path d="M6 5 4 2"/><path d="m18 5 2-3"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 3a8 8 0 0 0-8 8v11l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V11a8 8 0 0 0-8-8z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    clapper: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18"/><path d="M17 3v18"/><path d="M3 12h18"/><path d="M3 7.5h4"/><path d="M3 16.5h4"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
    flame: '<path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-3.5-2.5-6.5-6-8.5z"/><path d="M12 14a2 2 0 0 0 2-2c0-1-.5-2-2-3-1.5 1-2 2-2 3a2 2 0 0 0 2 2z"/>',
    space: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0"/><path d="M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>'
  };

  var GROUPS = [
    {
      title: "3D-печать и модели",
      items: [
        { id: "printer", label: "3D-принтер" },
        { id: "cube", label: "Куб / сетка" },
        { id: "figure", label: "Фигурка" },
        { id: "box", label: "Коробка" },
        { id: "diorama", label: "Диорама" },
        { id: "collection", label: "Коллекция" }
      ]
    },
    {
      title: "Игры",
      items: [
        { id: "gamepad", label: "Геймпад" },
        { id: "sword", label: "Меч" },
        { id: "shield", label: "Щит" },
        { id: "crown", label: "Корона" },
        { id: "skull", label: "Череп" },
        { id: "mask", label: "Маска" },
        { id: "monster", label: "Монстр" },
        { id: "star", label: "Звезда" }
      ]
    },
    {
      title: "Кино и тренды",
      items: [
        { id: "clapper", label: "Хлопушка" },
        { id: "film", label: "Плёнка / кино" },
        { id: "flame", label: "Огонь / тренды" },
        { id: "space", label: "Космос" }
      ]
    },
    {
      title: "Прочее",
      items: [
        { id: "sparkles", label: "Искры" },
        { id: "grid", label: "Сетка" },
        { id: "layers", label: "Слои" },
        { id: "tag", label: "Метка" }
      ]
    }
  ];

  var DISPLAY_MODES = [
    { id: "text-icon", label: "Текст + Иконка" },
    { id: "icon-text", label: "Иконка + Текст" },
    { id: "text-only", label: "Только текст" },
    { id: "icon-only", label: "Только иконка" }
  ];

  function has(id) {
    return Object.prototype.hasOwnProperty.call(ICONS, id);
  }

  function svg(id) {
    if (!has(id)) return "";
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[id] + "</svg>";
  }

  function label(id) {
    for (var g = 0; g < GROUPS.length; g++) {
      for (var i = 0; i < GROUPS[g].items.length; i++) {
        if (GROUPS[g].items[i].id === id) return GROUPS[g].items[i].label;
      }
    }
    return "";
  }

  window.FFFilterIcons = {
    icons: ICONS,
    groups: GROUPS,
    displayModes: DISPLAY_MODES,
    ids: Object.keys(ICONS),
    has: has,
    svg: svg,
    label: label
  };
})();
