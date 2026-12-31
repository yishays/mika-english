/* Academy line icons · shared by every course built from this template
   24×24 grid, 1.8 stroke, round caps. Uses currentColor for the line and
   --pi-accent (defaults to the brand highlight color) for the soft fill accent.
   Usage: PI.ico('server')  ->  <svg class="pi">…</svg>
          PI.list()         ->  names                                         */
(function () {
  const P = {
    // navigation & ui
    home: '<path class="a" d="M5 11v9h14v-9"/><path d="M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrowL: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    arrowR: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    checkCircle: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.7L16 9.5"/>',
    xCircle: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
    play: '<path class="a" d="M8 5.5v13l10.5-6.5z"/><path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
    volume: '<path class="a" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    copy: '<rect class="a" x="8" y="8" width="12" height="12" rx="2"/><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.4M4 4v4h4M4 13a8 8 0 0 0 14.6 4.4M20 20v-4h-4"/>',
    globe: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    hand: '<path class="a" d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L3.5 14a1.6 1.6 0 0 1 2.4-2.1z"/><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L3.5 14a1.6 1.6 0 0 1 2.4-2.1L8 14"/>',
    // learning
    compass: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    layers: '<path class="a" d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m12 3 9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
    clipboard: '<rect class="a" x="5" y="4.5" width="14" height="16.5" rx="2"/><rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M9 11.5l2 2 4-4M9 17h6"/>',
    gear: '<circle class="a" cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2.1 1.2M17.7 15.3l2.1 1.2M4.2 16.5l2.1-1.2M17.7 8.7l2.1-1.2M6.5 5.2l1.2 2.1M16.3 16.7l1.2 2.1M17.5 5.2l-1.2 2.1M7.7 16.7l-1.2 2.1"/><circle cx="12" cy="12" r="6.6"/>',
    pipeline: '<rect class="a" x="9" y="9" width="6" height="6" rx="1.5"/><path d="M3 12h6M15 12h6"/><rect x="9" y="9" width="6" height="6" rx="1.5"/><circle cx="3.5" cy="12" r="1.5"/><path d="m18 9 3 3-3 3"/>',
    toolbox: '<rect class="a" x="3" y="8" width="18" height="12" rx="2"/><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M8.5 8V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V8M3 13h18M10 13v2h4v-2"/>',
    pulse: '<path class="a" d="M3 12h4l2.5-6 4 12 2.5-6h5v8H3z" opacity=".5"/><path d="M3 12h4l2.5-6 4 12 2.5-6h5"/>',
    flask: '<path class="a" d="M6 20h12l-3.8-7H9.8z"/><path d="M9.5 3h5M10.5 3v6L5 19a1 1 0 0 0 .9 1.5h12.2A1 1 0 0 0 19 19l-5.5-10V3M7.5 14.5h9"/>',
    terminal: '<rect class="a" x="3" y="4.5" width="18" height="15" rx="2"/><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"/>',
    cards: '<rect class="a" x="7" y="3.5" width="13" height="15" rx="2"/><rect x="7" y="3.5" width="13" height="15" rx="2"/><path d="M4 7v11.5A2.5 2.5 0 0 0 6.5 21H15"/><path d="M10.5 9h6M10.5 12.5h4"/>',
    cap: '<path class="a" d="M12 4 2 9l10 5 10-5z"/><path d="M12 4 2 9l10 5 10-5zM6 11.2v4.3c0 1.6 2.7 3.5 6 3.5s6-1.9 6-3.5v-4.3M22 9v6"/>',
    book: '<path class="a" d="M3.5 5.5c3-1 5.8-.8 8.5 1v13c-2.7-1.8-5.5-2-8.5-1z"/><path d="M3.5 5.5c3-1 5.8-.8 8.5 1v13c-2.7-1.8-5.5-2-8.5-1zM20.5 5.5c-3-1-5.8-.8-8.5 1v13c2.7-1.8 5.5-2 8.5-1z"/>',
    video: '<rect class="a" x="3" y="5.5" width="13" height="13" rx="2"/><rect x="3" y="5.5" width="13" height="13" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    target: '<circle class="a" cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    trophy: '<path class="a" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8.5 20.5h7M9.5 17.5h5"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
    starFill: '<path class="f" d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
    bulb: '<path class="a" d="M8.5 15a6 6 0 1 1 7 0c-.7.5-1 1.3-1 2.1V18h-5v-.9c0-.8-.3-1.6-1-2.1z"/><path d="M8.5 15a6 6 0 1 1 7 0c-.7.5-1 1.3-1 2.1V18h-5v-.9c0-.8-.3-1.6-1-2.1zM9.5 21h5"/>',
    alert: '<path class="a" d="M10.3 4 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z"/><path d="M10.3 4 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0zM12 9.5v4.5M12 17.2v.1"/>',
    info: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>',
    // product & data
    server: '<rect class="a" x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.1M8 16.5h.1M12 7.5h5M12 16.5h5"/>',
    cloud: '<path class="a" d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z"/><path d="M7 18.5h10.5a4 4 0 0 0 .6-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z"/>',
    database: '<ellipse class="a" cx="12" cy="6" rx="7.5" ry="2.8"/><ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    bucket: '<path class="a" d="M4.5 7 6.5 19a2 2 0 0 0 2 1.5h7a2 2 0 0 0 2-1.5L19.5 7z"/><path d="M4.5 7 6.5 19a2 2 0 0 0 2 1.5h7a2 2 0 0 0 2-1.5L19.5 7"/><ellipse cx="12" cy="7" rx="7.5" ry="2.5"/>',
    shield: '<path class="a" d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6zM9 12l2.2 2.2L15.5 10"/>',
    lock: '<rect class="a" x="4.5" y="10.5" width="15" height="10" rx="2"/><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5"/>',
    key: '<circle class="a" cx="8" cy="15" r="4"/><circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16.5 6.5l2.5 2.5M14 9l2 2"/>',
    coins: '<ellipse class="a" cx="9" cy="8" rx="5.5" ry="2.5"/><ellipse cx="9" cy="8" rx="5.5" ry="2.5"/><path d="M3.5 8v4c0 1.4 2.5 2.5 5.5 2.5M3.5 12v4c0 1.4 2.5 2.5 5.5 2.5"/><ellipse cx="15" cy="13.5" rx="5.5" ry="2.5"/><path d="M9.5 13.5v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4"/>',
    route: '<circle class="a" cx="6" cy="18" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M6 15.5V12a3 3 0 0 1 3-3h6.5M18 8.5V12a3 3 0 0 1-3 3H8.5"/>',
    split: '<path d="M4 12h5l4-6h7M9 12l4 6h7M17 3l3 3-3 3M17 15l3 3-3 3"/><circle class="a" cx="4" cy="12" r="1.8"/>',
    filter: '<path class="a" d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/><path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
    mask: '<rect class="a" x="3" y="7" width="18" height="10" rx="2"/><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 12h.1M10 12h.1M13 12h.1M16 12h1"/>',
    building: '<path class="a" d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 10h3a1 1 0 0 1 1 1v10M3 21h18M8.5 8h3M8.5 12h3M8.5 16h3"/>',
    puzzle: '<path class="a" d="M5 8h3.5a2 2 0 1 1 4 0H16v3.5a2 2 0 1 1 0 4V19H5z"/><path d="M5 8h3.5a2 2 0 1 1 4 0H16v3.5a2 2 0 1 1 0 4V19H5z"/>',
    eye: '<path class="a" d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    chart: '<path d="M4 20V4M4 20h16"/><rect class="a" x="7.5" y="11" width="3" height="6" rx=".8"/><rect x="7.5" y="11" width="3" height="6" rx=".8"/><rect x="13.5" y="7" width="3" height="10" rx=".8"/>',
    clock: '<circle class="a" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    plug: '<path class="a" d="M7 8h10v4a5 5 0 0 1-10 0z"/><path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',
    download: '<path d="M12 4v11m-5-5 5 5 5-5M4 19.5h16"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    doc: '<path class="a" d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20zM14 3.5V8h4M9 12.5h6M9 16h6"/>',
    search: '<circle class="a" cx="10.5" cy="10.5" r="6"/><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
    sparkle: '<path class="a" d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2z"/><path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2z"/>',
    dot: '<circle class="f" cx="12" cy="12" r="5"/>'
  };
  const SVGNS = 'http://www.w3.org/2000/svg';
  function sprite() {
    if (document.getElementById('pi-sprite')) return;
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('id', 'pi-sprite'); s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = Object.entries(P).map(([k, v]) => `<symbol id="pi-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
    document.body.prepend(s);
  }
  const ico = (n, cls) => `<svg class="pi${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#pi-${n}"/></svg>`;
  window.PI = { ico, list: () => Object.keys(P), sprite };
  if (document.body) sprite(); else document.addEventListener('DOMContentLoaded', sprite);
})();
