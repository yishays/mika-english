/* Academy template · engine
   Loads brand.js + course/config.js, then the course files listed in COURSE.scripts,
   and renders a mobile-first learning site: modules, quizzes, extra pages, videos,
   read-aloud (recorded audio), terminal simulator, flashcards, final exam, progress.
   Course-specific widgets and practice pages are added through Academy.widget / Academy.page. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => window.PI.ico(n, c);

  // ---------------------------------------------------------------- authoring helpers (used by course files)
  const H = {
    ico: (n, c) => (window.PI ? window.PI.ico(n, c) : ''),
    code: (s, label) => `<div class="code"><button class="copy" type="button">${label || 'Copy'}</button><pre dir="ltr"><code>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre></div>`,
    tip: (s, kind) => `<div class="callout ${kind || ''}">${s}</div>`,
    yt: (id, title, mins) => `<div class="yt" data-id="${id}" data-title="${String(title).replace(/"/g, '&quot;')}" data-mins="${mins || ''}"></div>`,
    en: s => `<span class="en">${s}</span>`
  };

  // ---------------------------------------------------------------- plugin registry
  const WIDGETS = {}, PAGES = {};
  window.Academy = {
    H,
    widget(name, fn) { WIDGETS[name] = fn; },
    page(id, def) { PAGES[id] = Object.assign({ id, nav: 'practice' }, def); }
  };
  window.COURSE_CONTENT = window.COURSE_CONTENT || {};

  // ---------------------------------------------------------------- theme from brand.js
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r) { return '#' + r.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''); }
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
  function hsl(hex) { const [r, g, b] = hex2rgb(hex).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function fromHsl(h, s, l) { const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return rgb2hex([f(0), f(8), f(4)].map(v => v * 255)); }
  const shade = (hex, sat, light) => { const [h, s] = hsl(hex); return fromHsl(h, Math.max(s, sat), light); };
  function applyBrand(B) {
    const c = (B && B.colors) || {};
    const P = c.primary || '#014122', A = c.accent || shade(P, 0.55, 0.42), HI = c.highlight || shade(P, 0.6, 0.74);
    const derived = {
      '--brand': P, '--brand-2': mix(P, '#ffffff', 0.12), '--brand-3': mix(P, A, 0.45), '--accent': A, '--hi': HI, '--hi-2': mix(HI, '#888888', 0.35),
      '--soft': mix(A, '#ffffff', 0.9), '--soft-2': mix(A, '#ffffff', 0.82), '--bg': mix(P, '#ffffff', 0.96), '--line': mix(P, '#ffffff', 0.87),
      '--ink': mix('#111111', P, 0.12), '--ink-2': mix('#3d3d3d', P, 0.22), '--ink-3': mix('#757575', P, 0.18), '--ink-4': mix('#a0a0a0', P, 0.1),
      '--code-bg': mix(P, '#000000', 0.72), '--code-ink': mix(HI, '#ffffff', 0.6),
      '--brand-deep': mix(P, '#000000', 0.25), '--brand-ink': mix(P, '#000000', 0.8), '--brand-ink-2': mix(P, '#000000', 0.62), '--brand-ink-3': mix(P, '#000000', 0.45)
    };
    const vars = Object.assign(derived, c.vars || {});
    const root = document.documentElement.style;
    for (const k in vars) root.setProperty(k, vars[k]);
    if (B && B.fonts) {
      if (B.fonts.body) root.setProperty('--font', B.fonts.body);
      if (B.fonts.mono) root.setProperty('--font-mono', B.fonts.mono);
      if (B.fonts.googleFonts) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + B.fonts.googleFonts + '&display=swap'; document.head.appendChild(l); }
    }
    const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = P;
    const L = (B && B.logo) || {};
    const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${P}"/><text x="50" y="68" font-size="56" text-anchor="middle" fill="${HI}" font-family="Arial" font-weight="bold">${esc(L.favicon || (L.text || 'A').slice(0, 1) + (L.dot || ''))}</text></svg>`;
    const link = document.querySelector('link[rel=icon]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }));
    link.href = 'data:image/svg+xml,' + encodeURIComponent(fav);
    $('#logo').innerHTML = L.html || `<b dir="ltr">${esc(L.text || 'academy')}<i>${esc(L.dot || '')}</i></b><span>${esc(L.sub || '')}</span>`;
  }

  // ---------------------------------------------------------------- boot: load course scripts in order
  function loadScript(src) { return new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { console.warn('Could not load', src); res(); }; document.body.appendChild(s); }); }
  async function boot() {
    const C = window.COURSE;
    if (!C) { $('#app').innerHTML = '<p style="padding:20px">Missing course/config.js</p>'; return; }
    applyBrand(window.BRAND || {});
    for (const src of C.scripts || []) await loadScript(src);
    for (const lang of Object.keys(C.audio || {})) { const n = lang==='he'?5:3; for(let i=1;i<=n;i++) await loadScript(C.audio[lang]+'manifest-'+i+'.js'); }
    if (C.tracking && C.tracking.enabled) for (const src of C.tracking.scripts || []) await loadScript(src);
    init();
  }

  // ---------------------------------------------------------------- state
  let C, LANG, A, S, P, KEY;
  const T = (type, section, item, correct, score, detail) => { try { if (window.BPT) window.BPT.event(type, section, item, correct, score, Object.assign({ lang: LANG }, detail || {})); } catch (e) {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} updateTop(); };
  function toast(msg, ms) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms || 2600); }
  const exCfg = () => Object.assign({ count: 15, pass: 80 }, C.exam || {});
  const examPool = () => A.EXAM || [...A.MODULES.flatMap(m => (m.quiz || []).map(q => Object.assign({ m: m.id }, q))), ...(A.EXAM_EXTRA || [])];
  const termScen = () => (A.TERMINAL && A.TERMINAL.scenarios) || [];
  const pluginPages = () => Object.values(PAGES).filter(p => !p.langs || p.langs.includes(LANG));
  const txt = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[LANG] != null ? v[LANG] : v[C.defaultLang]) : v);

  function setLang(l) {
    LANG = (C.languages || ['he']).includes(l) ? l : (C.defaultLang || C.languages[0]);
    A = window.COURSE_CONTENT[LANG] || {};
    A.MODULES = A.MODULES || []; A.PAGES = A.PAGES || [];
    S = Object.assign({}, window.ACADEMY_STR[LANG] || window.ACADEMY_STR.en, A.STR || {});
    document.documentElement.lang = LANG; document.documentElement.dir = S.dir;
    document.title = (A.meta && A.meta.docTitle) || ((window.BRAND && window.BRAND.name ? window.BRAND.name + ' · ' : '') + ((A.meta && A.meta.title) || 'Academy'));
    const langs = C.languages || [];
    const btn = $('#lang-btn');
    if (langs.length < 2) btn.classList.add('hidden');
    else { const other = langs[(langs.indexOf(LANG) + 1) % langs.length]; $('#lang-lbl').textContent = (window.ACADEMY_STR[other] || {}).short || other.toUpperCase(); btn.title = (window.ACADEMY_STR[other] || {}).langName || other; }
    $('#menu-btn').setAttribute('aria-label', S.menu);
    $('#top-progress').title = S.progress;
  }

  function progressParts() {
    let done = 0, total = 0;
    A.MODULES.forEach(m => { total++; if (P.modules[m.id]) done++; });
    termScen().forEach(s => { total++; if (P.terminal[s.id]) done++; });
    pluginPages().forEach(p => { if (p.progress) { const r = p.progress(ctx()); done += r.done; total += r.total; } });
    return { done, total };
  }
  function pct() {
    const { done, total } = progressParts();
    const ex = examPool().length ? (P.examBest != null && P.examBest >= exCfg().pass ? 1 : (P.examBest || 0) / 100 * 0.8) : 0;
    const wEx = examPool().length ? 0.2 : 0;
    return Math.round(100 * ((total ? done / total : 0) * (1 - wEx) + ex * wEx));
  }
  function updateTop() { const p = pct(); $('#top-pct').textContent = p + '%'; $('#top-bar').style.width = p + '%'; }

  // context handed to plugins
  const ctx = () => ({ lang: LANG, A, S, P, save, toast, ico: ic, esc, T, H, footer, crumb, txt, $, $$ });

  // ---------------------------------------------------------------- layout bits
  function footer() {
    const f = txt((A.meta && A.meta.footer) || (window.BRAND && window.BRAND.footer)) || '';
    return `<footer>${f}${A.SOURCES ? ` <a href="#sources">${S.sources}</a>` : ''}</footer>`;
  }
  const crumb = extra => `<div class="crumb"><a href="#home">${S.home}</a>${extra ? ' · ' + extra : ''}</div>`;
  const head = (icon, title, extra) => `<div class="mod-head"><span class="ic">${ic(icon)}</span><div><h2 class="page-title">${esc(title)}</h2>${extra || ''}</div></div>`;

  function renderDrawer() {
    const cur = location.hash || '#home';
    const a = (href, icon, label, st) => `<a href="${href}" class="${cur === href || cur.startsWith(href + '?') ? 'active' : ''}">${ic(icon)}${label}<span class="st">${st || ''}</span></a>`;
    const pp = pluginPages();
    let h = a('#home', 'home', S.home);
    h += `<h4>${S.modules}</h4>` + A.MODULES.map((m, i) => a('#' + m.id, m.icon || 'book', `${i + 1}. ${esc(m.title)}`, P.modules[m.id] ? ic('checkCircle', 'ok') : '')).join('');
    const practice = pp.filter(p => p.nav === 'practice').map(p => { const r = p.progress ? p.progress(ctx()) : null; return a('#' + p.id, p.icon || 'flask', esc(txt(p.title)), r ? `${r.done}/${r.total}` : ''); });
    if (termScen().length) practice.push(a('#terminal', 'terminal', esc((A.TERMINAL && A.TERMINAL.title) || S.terminalLink), `${termScen().filter(s => P.terminal[s.id]).length}/${termScen().length}`));
    if ((A.GLOSSARY || []).length) practice.push(a('#glossary', 'cards', S.glossLink));
    if (examPool().length) practice.push(a('#exam', 'cap', S.examLink, P.examBest != null ? P.examBest + '%' : ''));
    if (practice.length) h += `<h4>${S.practice}</h4>` + practice.join('');
    const info = A.PAGES.map(p => a('#' + p.id, p.icon || 'doc', esc(p.title))).concat(pp.filter(p => p.nav === 'info').map(p => a('#' + p.id, p.icon || 'doc', esc(txt(p.title)))));
    if (A.SOURCES) info.push(a('#sources', 'book', S.sourcesLink));
    if (info.length) h += `<h4>${S.info}</h4>` + info.join('');
    $('#drawer-panel').innerHTML = h;
  }

  // ---------------------------------------------------------------- router
  function route() {
    Speech.stop();
    const h = (location.hash || '#home').slice(1);
    const [page, query] = h.split('?');
    const app = $('#app');
    window.scrollTo(0, 0);
    const mod = A.MODULES.find(m => m.id === page);
    const xp = A.PAGES.find(p => p.id === page);
    if (mod) renderModule(app, mod);
    else if (xp) renderPage(app, xp);
    else if (PAGES[page] && pluginPages().includes(PAGES[page])) { PAGES[page].render(app, ctx(), new URLSearchParams(query || '')); }
    else if (page === 'terminal' && termScen().length) renderTerminal(app);
    else if (page === 'glossary' && (A.GLOSSARY || []).length) renderGlossary(app);
    else if (page === 'exam' && examPool().length) renderExam(app);
    else if (page === 'sources' && A.SOURCES) renderSources(app);
    else renderHome(app);
    enhance(app);
    updateTop();
    T('view', 'page', page || 'home');
  }
  function enhance(root) {
    $$('.code .copy', root).forEach(b => {
      b.textContent = S.copy;
      b.onclick = async () => {
        const t = b.parentElement.querySelector('pre').innerText;
        try { await navigator.clipboard.writeText(t); b.textContent = S.copied; } catch (e) { b.textContent = S.copyManual; }
        setTimeout(() => (b.textContent = S.copy), 1800);
      };
    });
    renderVideos(root);
  }

  // ---------------------------------------------------------------- widgets
  function runWidgets(root) {
    for (const name in WIDGETS) {
      $$(`[data-widget="${name}"], #${CSS.escape(name)}`, root).forEach(el => { try { WIDGETS[name](el, ctx(), root); } catch (e) { console.error('widget', name, e); } });
    }
  }
  function renderVideos(root) {
    const list = $('#videos', root);
    if (list && A.VIDEOS) list.innerHTML = `<div class="vid-list">${A.VIDEOS.map(v => `<div>${H.yt(v.id, v.title, v.mins)}${v.about ? `<p>${esc(v.about)}</p>` : ''}</div>`).join('')}</div>`;
    $$('.yt', root).forEach(el => {
      if (el.dataset.ready) return; el.dataset.ready = '1';
      const id = el.dataset.id;
      const label = (A.meta && A.meta.videoLabel) || S.vidOfficial;
      el.innerHTML = `<button type="button" class="poster" aria-label="Play: ${esc(el.dataset.title)}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"><span class="play">${ic('play')}</span><span class="cap"><b>${esc(el.dataset.title)}</b>${label}${el.dataset.mins ? ' · ' + S.vidMins(el.dataset.mins) : ''}</span></button>`;
      $('.poster', el).onclick = () => {
        Speech.stop();
        el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" title="${esc(el.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        T('video_play', 'video', id);
      };
    });
  }

  // ---------------------------------------------------------------- home
  function renderHome(app) {
    const M = A.meta || {};
    const done = A.MODULES.filter(m => P.modules[m.id]).length;
    const next = A.MODULES.find(m => !P.modules[m.id]) || A.MODULES[0];
    const card = (href, icon, title, sub, isDone) => `<a class="card mod ${isDone ? 'done' : ''}" href="${href}"><span class="ic">${ic(isDone ? 'check' : icon)}</span><span><span class="t">${title}</span><br><span class="s">${sub}</span></span></a>`;
    const pp = pluginPages();
    const stats = [`<div class="stat"><b>${done}/${A.MODULES.length}</b><span>${S.stMods}</span></div>`];
    pp.filter(p => p.progress && p.stat).forEach(p => { const r = p.progress(ctx()); stats.push(`<div class="stat"><b>${r.done}/${r.total}</b><span>${esc(txt(p.stat))}</span></div>`); });
    if (termScen().length) stats.push(`<div class="stat"><b>${termScen().filter(s => P.terminal[s.id]).length}/${termScen().length}</b><span>${S.stTerm}</span></div>`);
    if (examPool().length) stats.push(`<div class="stat"><b>${P.examBest != null ? P.examBest + '%' : '–'}</b><span>${S.stExam}</span></div>`);
    const practice = pp.filter(p => p.card).map(p => { const r = p.progress ? p.progress(ctx()) : null; const cd = txt(p.card); return card('#' + p.id, p.icon || 'flask', esc(cd[0]), esc(cd[1]), r && r.total && r.done === r.total); });
    if (termScen().length) practice.push(card('#terminal', 'terminal', esc((A.TERMINAL.card || S.cardTerm)[0]), esc((A.TERMINAL.card || S.cardTerm)[1]), termScen().every(s => P.terminal[s.id])));
    if ((A.GLOSSARY || []).length) practice.push(card('#glossary', 'cards', S.cardGl[0], S.cardGl[1](A.GLOSSARY.length)));
    if (examPool().length) { const e = S.cardEx(Math.min(exCfg().count, examPool().length), exCfg().pass); practice.push(card('#exam', 'cap', e[0], e[1], P.examBest >= exCfg().pass)); }
    const quick = pp.find(p => p.heroButton);
    app.innerHTML = `
      <section class="hero">
        ${M.kicker ? `<span class="kicker">${esc(M.kicker)}</span>` : ''}
        <h1>${M.titleHtml || esc(M.title || '')}</h1>
        ${M.hero ? `<p>${M.hero}</p>` : ''}
        <div class="cta">
          ${next ? `<a class="btn btn-primary" href="#${next.id}">${done ? S.cont : S.start} ${ic(S.fwd)}</a>` : ''}
          ${quick ? `<a class="btn btn-light" href="#${quick.id}">${ic(quick.icon || 'flask')} ${esc(txt(quick.heroButton))}</a>` : ''}
        </div>
        <div class="stats">${stats.join('')}</div>
      </section>
      <div class="section-label">${ic('book')} ${S.track}</div>
      <div class="grid">${A.MODULES.map((m, i) => card('#' + m.id, m.icon || 'book', `${i + 1}. ${esc(m.title)}`, `${esc(m.lead || '')}${m.time ? ` · ${m.time} ${S.mins}` : ''}`, P.modules[m.id])).join('')}
        ${A.PAGES.filter(p => p.card !== false).map(p => card('#' + p.id, p.icon || 'doc', esc(p.title), esc(p.lead || ''))).join('')}
      </div>
      ${practice.length ? `<div class="section-label">${ic('toolbox')} ${S.hands}</div><div class="grid">${practice.join('')}</div>` : ''}
      ${footer()}`;
  }

  // ---------------------------------------------------------------- module + extra page
  function renderModule(app, m) {
    const i = A.MODULES.indexOf(m);
    const prev = A.MODULES[i - 1], next = A.MODULES[i + 1];
    app.innerHTML = `
      <section class="page">
        ${crumb(S.modOf(i + 1, A.MODULES.length))}
        ${head(m.icon || 'book', m.title, `<span class="pill ${P.modules[m.id] ? 'done' : ''}">${P.modules[m.id] ? S.doneTag : (m.time ? m.time + ' ' + S.minutes : '')}</span>`)}
        <p class="lead">${esc(m.lead || '')}</p>
        <div class="listen-slot"></div>
        <div class="content">${m.html || ''}</div>
        ${(m.quiz || []).length ? '<div class="quiz" id="quiz"></div>' : ''}
        <div class="pager">
          ${prev ? `<a class="btn btn-soft" href="#${prev.id}">${ic(S.back)} ${esc(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="btn btn-dark" href="#${next.id}">${esc(next.title)} ${ic(S.fwd)}</a>` : (examPool().length ? `<a class="btn btn-primary" href="#exam">${S.toExam} ${ic(S.fwd)}</a>` : '')}
        </div>
      </section>${footer()}`;
    runWidgets(app);
    if ((m.quiz || []).length) renderQuiz($('#quiz', app), m);
    Speech.attach(app, { title: m.title, lead: m.lead || '' });
  }
  function renderPage(app, p) {
    app.innerHTML = `<section class="page">${crumb()}${head(p.icon || 'doc', p.title)}
      ${p.lead ? `<p class="lead">${esc(p.lead)}</p>` : ''}<div class="listen-slot"></div>
      <div class="content">${p.html || ''}</div></section>${footer()}`;
    runWidgets(app);
    Speech.attach(app, { title: p.title, lead: p.lead || '' });
  }

  function renderQuiz(box, m) {
    const ans = {};
    const n = m.quiz.length, need = n > 1 ? n - 1 : 1;
    box.innerHTML = `<h3>${ic('target')} ${S.quizH}</h3><p class="muted" style="margin:0">${S.quizP(n)}</p>
      ${m.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><div class="qt">${qi + 1}. ${esc(q.q)}</div><div class="opts">${q.o.map((o, oi) => `<button type="button" class="opt" data-o="${oi}">${esc(o)}</button>`).join('')}</div><div class="exp hidden"></div></div>`).join('')}
      <div id="qres"></div>`;
    $$('.q', box).forEach(qel => {
      const qi = +qel.dataset.q, q = m.quiz[qi];
      $$('.opt', qel).forEach(b => b.onclick = () => {
        const ok = +b.dataset.o === q.a; ans[qi] = ok;
        $$('.opt', qel).forEach(x => { x.disabled = true; if (+x.dataset.o === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        const e = $('.exp', qel); e.classList.remove('hidden'); e.innerHTML = ic(ok ? 'checkCircle' : 'xCircle', ok ? 'ok' : 'bad') + ' ' + (ok ? S.right : S.wrong) + ' ' + esc(q.e || '');
        T('answer', 'quiz_' + m.id, String(qi), ok, null, { prompt: q.q });
        if (Object.keys(ans).length === n) {
          const right = Object.values(ans).filter(Boolean).length, pass = right >= need;
          P.quiz[m.id] = Math.max(P.quiz[m.id] || 0, right);
          if (pass && !P.modules[m.id]) { P.modules[m.id] = true; toast(S.modDone); T('module_complete', m.id, null, null, right); }
          save();
          $('#qres', box).innerHTML = `<div class="quiz-result ${pass ? 'pass' : 'fail'}">${S.qRes(right, n)} ${pass ? S.qPass : S.qFail}</div>
            ${pass ? '' : `<button class="btn btn-soft btn-sm" type="button" id="retry" style="margin-top:8px">${ic('refresh')} ${S.retry}</button>`}`;
          const r = $('#retry', box); if (r) r.onclick = () => renderQuiz(box, m);
        }
      });
    });
  }

  // ---------------------------------------------------------------- read aloud (recorded audio only, per language)
  const Speech = (function () {
    let secs = [], idx = -1, playing = false, paused = false, audio = null, rate = 1, ui = null, token = 0;
    const RATES = [1, 1.25, 0.85];
    function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
    function textOf(el) {
      const c = el.cloneNode(true);
      $$('.code, .visual, .calc, .flow, svg, .yt, .btn, button, .say-btn, .arch-info, .scroll-hint, .listen, [data-noread], [data-widget-interactive]', c).forEach(x => x.remove());
      $$('tr', c).forEach(tr => { const cells = $$('th,td', tr).map(td => td.textContent.trim()).filter(Boolean); tr.textContent = cells.join(', ') + '. '; });
      $$('li, h3, h4, p, .mini b, .mini span, .recipe h4', c).forEach(x => { const t = x.textContent.trim(); if (t && !/[.!?:;]$/.test(t)) x.append('. '); else x.append(' '); });
      return c.textContent.replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').replace(/\.\s*\./g, '.').trim();
    }
    function build(content, title, lead) {
      const groups = [[]];
      Array.from(content.childNodes).forEach(n => { if (n.nodeType === 1 && n.tagName === 'H3') groups.push([n]); else groups[groups.length - 1].push(n); });
      const out = [];
      groups.forEach((g, gi) => {
        if (!g.length) return;
        const sec = document.createElement('section'); sec.className = 'rd';
        content.insertBefore(sec, g[0]); g.forEach(n => sec.appendChild(n));
        let text = textOf(sec);
        if (gi === 0) text = (title + '. ' + lead + '. ' + text).replace(/\.\s*\./g, '.').replace(/\s+/g, ' ').trim();
        if (text.replace(/[\s.]/g, '').length < 3) return;
        const item = { el: sec, text, hash: fnv(text) };
        out.push(item);
      });
      return out;
    }
    const manifest = () => (window.ACADEMY_AUDIO || {})[LANG] || {};
    const audioBase = () => (C.audio || {})[LANG] || '';
    function setUI() {
      if (!ui) return;
      $('.st', ui).textContent = idx >= 0 ? S.secOf(idx + 1, secs.length) : S.ready(secs.length);
      $('[data-a=play]', ui).innerHTML = ic(playing ? 'pause' : 'play');
      secs.forEach((s, i) => s.el.classList.toggle('reading', i === idx && (playing || paused)));
    }
    function speakSection(i) {
      const my = ++token; idx = i; playing = true; paused = false; setUI();
      const s = secs[i];
      s.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      T('listen', 'speech', s.hash, null, null, { sec: i });
      const next = () => { if (my !== token) return; if (idx + 1 < secs.length) speakSection(idx + 1); else { playing = false; idx = -1; setUI(); } };
      const file = manifest()[s.hash];
      if (!file) return deviceMode() ? speakDevice(s.text, my, next, 0) : next();
      audio = new Audio(file.startsWith('data:') ? file : audioBase() + file); audio.playbackRate = rate; audio.onended = next;
      audio.play().catch(() => { playing = false; setUI(); });
    }
    // Device voice: used for languages in COURSE.deviceVoice when a section has no recording.
    const TTS = window.speechSynthesis;
    const deviceMode = () => !!(TTS && window.SpeechSynthesisUtterance && (C.deviceVoice || []).includes(LANG));
    const LOCALE = { he: 'he-IL', en: 'en-US' };
    let devPos = null;
    function deviceVoice() {
      const re = LANG === 'he' ? /^(he|iw)\b/i : new RegExp('^' + LANG + '\\b', 'i');
      const v = TTS.getVoices().filter(x => re.test(x.lang));
      return v.find(x => /natural|enhanced|premium|google/i.test(x.name)) || v[0] || null;
    }
    function spoken(t) { ((C.pronounce || {})[LANG] || []).forEach(([a, b]) => { t = t.replace(new RegExp(a, 'g'), b); }); return t; }
    function speakDevice(text, my, next, from) {
      const parts = (spoken(text).match(/[^.!?:]+[.!?:]*/g) || [text]).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x));
      const voice = deviceVoice();
      if (!voice && TTS.getVoices().length) { playing = false; paused = false; idx = -1; setUI(); toast(S.noVoice, 5000); return; }
      const step = k => {
        if (my !== token) return;
        if (k >= parts.length) { devPos = null; return next(); }
        devPos = { text, next, k };
        const u = new SpeechSynthesisUtterance(parts[k]);
        u.lang = LOCALE[LANG] || LANG; if (voice) u.voice = voice; u.rate = rate;
        u.onend = () => step(k + 1);
        u.onerror = e => { if (my !== token || e.error === 'interrupted' || e.error === 'canceled') return; playing = false; idx = -1; setUI(); toast(S.noVoice, 5000); };
        TTS.speak(u);
      };
      step(from);
    }
    function stopMedia() { token++; if (TTS) TTS.cancel(); devPos = null; if (audio) { audio.onended = null; audio.pause(); audio = null; } }
    function playFrom(i) { stopMedia(); speakSection(Math.max(0, i)); }
    function toggle() {
      if (playing && devPos) { const d = devPos; token++; TTS.cancel(); devPos = d; playing = false; paused = true; setUI(); return; }
      if (paused && devPos) { const d = devPos; const my = ++token; playing = true; paused = false; setUI(); speakDevice(d.text, my, () => { if (my !== token) return; if (idx + 1 < secs.length) speakSection(idx + 1); else { playing = false; idx = -1; setUI(); } }, d.k); return; }
      if (playing) { if (audio) audio.pause(); playing = false; paused = true; setUI(); return; }
      if (paused && audio) { audio.play(); playing = true; paused = false; setUI(); return; }
      playFrom(idx >= 0 ? idx : 0);
    }
    function stop() { stopMedia(); playing = false; paused = false; idx = -1; setUI(); }
    function attach(root, meta) {
      stop(); ui = null;
      const content = $('.content', root), slot = $('.listen-slot', root);
      if (!content || !slot) return;
      secs = build(content, meta.title, meta.lead); idx = -1;
      window.__readTexts = () => secs.map(s => ({ hash: s.hash, text: s.text }));
      const man = manifest();
      const playable = deviceMode() ? secs : secs.filter(s => man[s.hash]);
      if (!playable.length) { slot.remove(); return; } // no recording and no device voice: hide read-aloud
      secs = playable;
      secs.forEach((item, n) => {
        const h = $('h3', item.el);
        if (h) { const b = document.createElement('button'); b.type = 'button'; b.className = 'say-btn'; b.innerHTML = ic('volume') + S.say; b.onclick = () => playFrom(n); h.appendChild(b); }
      });
      slot.outerHTML = `<div class="listen" role="region" aria-label="${S.listen}"><span class="lb">${ic('volume')} ${S.listen}</span><span class="st"></span>
        <span class="ctl"><button class="ibtn" type="button" data-a="prev" aria-label="Previous">${ic(S.back)}</button><button class="ibtn primary" type="button" data-a="play" aria-label="Play"></button><button class="ibtn" type="button" data-a="next" aria-label="Next">${ic(S.fwd)}</button><button class="ibtn" type="button" data-a="stop" aria-label="Stop">${ic('stop')}</button><button class="spd" type="button" data-a="rate" dir="ltr" title="${S.speed}">1×</button></span></div>`;
      ui = $('.listen', root);
      $('[data-a=play]', ui).onclick = toggle;
      $('[data-a=stop]', ui).onclick = stop;
      $('[data-a=prev]', ui).onclick = () => playFrom((idx < 0 ? 0 : idx) - 1);
      $('[data-a=next]', ui).onclick = () => playFrom(Math.min(secs.length - 1, idx < 0 ? 0 : idx + 1));
      $('[data-a=rate]', ui).onclick = e => { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; e.currentTarget.textContent = rate + '×'; if (audio) audio.playbackRate = rate; };
      setUI();
    }
    return { attach, stop };
  })();

  // ---------------------------------------------------------------- terminal simulator (data driven)
  const INS = { scen: null, i: 0, status: 'none', prompt: '' };
  function renderTerminal(app) {
    const TM = A.TERMINAL, list = termScen();
    if (!INS.scen || !list.find(s => s.id === INS.scen)) INS.scen = list[0].id;
    app.innerHTML = `
      <section class="page">
        ${crumb(S.practice)}
        ${head('terminal', TM.title || S.terminalLink)}
        <p class="lead">${esc(TM.lead || S.termLead)}</p>
        ${list.length > 1 ? `<div class="tabs">${list.map(s => `<button class="tab" data-s="${s.id}" type="button">${ic(s.icon || 'terminal')} ${esc(s.label)}</button>`).join('')}</div>` : ''}
        <div class="term-wrap">
          <div class="task">
            <b style="color:var(--brand)">${S.curTask}</b>
            <div class="now" id="now"></div>
            <div class="stepdots" id="dots"></div>
            <div class="ep-status"><span class="dot" id="st-dot"></span><span id="st-txt"></span></div>
            <div class="row-btns"><button class="btn btn-soft btn-sm" type="button" id="t-hint">${ic('bulb')} ${S.hint}</button><button class="btn btn-soft btn-sm" type="button" id="t-type">${ic('terminal')} ${S.typeForMe}</button><button class="btn btn-ghost btn-sm" type="button" id="t-reset">${ic('refresh')} ${S.restart}</button></div>
          </div>
          <div class="terminal" dir="ltr">
            <div class="term-bar"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i>&nbsp; <span id="t-host"></span></div>
            <div class="term-out" id="tout"></div>
            <form class="term-in" id="tform" autocomplete="off"><span class="p" id="tprompt"></span><input id="tin" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="command"></form>
          </div>
        </div>
      </section>${footer()}`;
    $$('.tab', app).forEach(t => t.onclick = () => startScen(t.dataset.s));
    $('#t-hint').onclick = () => { const s = cur().steps[INS.i]; if (s) termLine(S.hintP + s.cmd, 'h'); };
    $('#t-type').onclick = () => { const s = cur().steps[INS.i]; if (s) { $('#tin').value = s.cmd; $('#tin').focus(); } };
    $('#t-reset').onclick = () => startScen(INS.scen);
    $('#tform').onsubmit = e => { e.preventDefault(); execCmd($('#tin').value); $('#tin').value = ''; };
    startScen(INS.scen);
  }
  const cur = () => termScen().find(s => s.id === INS.scen);
  const reOf = s => (s.re instanceof RegExp ? s.re : new RegExp(s.re || ('^' + s.cmd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '$')));
  function termLine(t, cls) { const o = $('#tout'); const d = document.createElement('div'); if (cls) d.className = cls; d.dir = 'auto'; d.textContent = t; o.appendChild(d); o.scrollTop = o.scrollHeight; }
  function startScen(id) {
    INS.scen = id; INS.i = 0; const s = cur();
    INS.prompt = s.prompt || 'user@server:~$ '; INS.status = s.startStatus || 'none';
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.s === id));
    $('#t-host').textContent = s.host || 'bash';
    $('#tout').innerHTML = '';
    if (s.intro) termLine(s.intro, 'h');
    drawIns();
  }
  function drawIns() {
    const sc = cur(), steps = sc.steps, s = steps[INS.i];
    $('#now').innerHTML = s ? `${INS.i + 1}/${steps.length} · ${s.say}` : `${ic('trophy')} ${S.scenDone}`;
    $('#dots').innerHTML = steps.map((_, k) => `<i class="${k < INS.i ? 'd' : k === INS.i ? 'c' : ''}"></i>`).join('');
    $('#tprompt').textContent = INS.prompt;
    const st = Object.assign({ none: '', busy: '', ok: '', fail: '' }, (A.TERMINAL && A.TERMINAL.status) || {}, sc.status || {});
    const cls = { none: '', busy: 'busy', ok: 'ok', fail: 'bad' }[INS.status];
    $('#st-dot').className = 'dot ' + cls; $('#st-txt').textContent = st[INS.status] || '';
    $('.ep-status').classList.toggle('hidden', !st[INS.status]);
  }
  function execCmd(raw) {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    const sc = cur(), s = sc.steps[INS.i];
    termLine(INS.prompt + raw, 'p');
    if (!cmd) return;
    if (cmd === 'clear') { $('#tout').innerHTML = ''; return; }
    if (!s) { termLine(S.endScen, 'h'); return; }
    if (reOf(s).test(cmd)) {
      if (s.out) termLine(s.out);
      if (s.prompt) INS.prompt = s.prompt;
      if (s.status) INS.status = s.status;
      INS.i++;
      if (s.done || INS.i >= sc.steps.length) {
        INS.status = 'ok';
        P.terminal[sc.id] = true; save();
        if (sc.doneMsg) termLine(sc.doneMsg, 'h');
        toast(S.scenToast); T('terminal_done', 'terminal', sc.id, true);
      }
    } else {
      const known = (A.TERMINAL.knownCommands || /^(sudo |ls|pwd|whoami|cd|cat|tail|systemctl|timedatectl|useradd|groupadd|git|npm|pip|docker|kubectl)/).test(cmd);
      termLine(known ? S.notNow + s.say.replace(/<[^>]+>/g, '') : `bash: ${cmd.split(' ')[0]}: command not found`, 'e');
    }
    drawIns();
  }

  // ---------------------------------------------------------------- glossary
  function renderGlossary(app) {
    app.innerHTML = `<section class="page">${crumb(S.practice)}${head('cards', S.glossLink)}<p class="lead">${S.glLead}</p>
      <div class="grid" style="margin-top:12px">${A.GLOSSARY.map(([t, d]) => `<div class="flash" tabindex="0" role="button" aria-label="${esc(t)}"><div class="in"><div class="fc">${esc(t)}</div><div class="bc">${esc(d)}</div></div></div>`).join('')}</div>
      </section>${footer()}`;
    $$('.flash', app).forEach(f => { const flip = () => f.classList.toggle('flip'); f.onclick = flip; f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; });
  }

  // ---------------------------------------------------------------- exam
  function renderExam(app) {
    const cfg = exCfg();
    const qs = examPool().slice().sort(() => Math.random() - 0.5).slice(0, cfg.count);
    let i = 0, right = 0;
    app.innerHTML = `<section class="page">${crumb(S.examLink)}${head('cap', S.examLink)}<p class="lead">${S.exLead(cfg.pass)}${P.examBest != null ? S.best(P.examBest) : ''}</p>
      <div id="exam"></div></section>${footer()}`;
    const box = $('#exam');
    const show = () => {
      if (i >= qs.length) return finish();
      const q = qs[i];
      box.innerHTML = `<div class="exam-card"><div class="exam-top"><span>${S.qOf(i + 1, qs.length)}</span><span>${ic('checkCircle', 'ok')} ${right}</span></div>
        <div class="exam-bar"><i style="width:${100 * i / qs.length}%"></i></div>
        <div class="qt" style="font-weight:800;font-size:1.08rem">${esc(q.q)}</div>
        <div class="opts" style="margin-top:12px">${q.o.map((o, oi) => `<button class="opt" type="button" data-o="${oi}">${esc(o)}</button>`).join('')}</div>
        <div class="exp hidden" id="ex"></div><div id="nx"></div></div>`;
      $$('.opt', box).forEach(b => b.onclick = () => {
        const ok = +b.dataset.o === q.a; if (ok) right++;
        $$('.opt', box).forEach(x => { x.disabled = true; if (+x.dataset.o === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        const ex = $('#ex'); ex.classList.remove('hidden'); ex.innerHTML = ic(ok ? 'checkCircle' : 'xCircle', ok ? 'ok' : 'bad') + ' ' + esc(q.e || '');
        T('answer', 'exam', q.q.slice(0, 60), ok);
        $('#nx').innerHTML = `<button class="btn btn-dark" type="button" style="margin-top:12px;width:100%">${i + 1 < qs.length ? S.nextQ : S.toRes} ${ic(S.fwd)}</button>`;
        $('#nx button').onclick = () => { i++; show(); };
      });
    };
    const finish = () => {
      const score = Math.round(100 * right / qs.length);
      P.examBest = Math.max(P.examBest || 0, score); save();
      T('exam_finish', 'exam', null, score >= cfg.pass, score);
      const cert = (A.meta && A.meta.certificate) || 'Certified';
      box.innerHTML = score >= cfg.pass ? `<div class="badge"><div class="seal">${ic('cap')}</div><div class="score-big">${score}%</div><h3>${esc(cert)}</h3><p style="opacity:.9;margin:0">${S.certP}</p>
        <div class="row-btns" style="justify-content:center"><button class="btn btn-light" type="button" id="again">${S.again}</button></div></div>`
        : `<div class="exam-card" style="text-align:center"><div class="score-big" style="color:var(--warn)">${score}%</div><h3 style="margin:8px 0">${S.almost}</h3><p class="muted">${S.needP(cfg.pass)}</p><button class="btn btn-dark" type="button" id="again">${ic('refresh')} ${S.retry}</button></div>`;
      $('#again').onclick = () => renderExam(app);
    };
    show();
  }

  // ---------------------------------------------------------------- sources
  function renderSources(app) {
    const SR = A.SOURCES;
    app.innerHTML = `<section class="page">${crumb()}${head('book', S.sourcesLink)}
      ${(SR.notes || []).map((n, i) => `<div class="callout ${i ? '' : 'info'}">${n}</div>`).join('')}
      ${(SR.links || []).length ? `<div class="card"><ul style="margin:0;padding-inline-start:20px">${SR.links.map(([t, u]) => `<li style="margin-bottom:6px"><a href="${u}" target="_blank" rel="noopener" dir="ltr">${esc(t)}</a></li>`).join('')}</ul></div>` : ''}
      <div class="row-btns"><button class="btn btn-ghost btn-sm" type="button" id="wipe">${ic('trash')} ${S.wipe}</button></div>
      </section>${footer()}`;
    $('#wipe').onclick = e => {
      const b = e.currentTarget;
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = S.wipeSure; return; }
      P = blank(); save(); toast(S.wiped); location.hash = '#home';
    };
  }

  // ---------------------------------------------------------------- init
  const blank = () => ({ modules: {}, quiz: {}, terminal: {}, examBest: null, plugin: {} });
  function init() {
    C = window.COURSE;
    window.ACADEMY_AUDIO = window.ACADEMY_AUDIO || {};
    KEY = C.storageKey || ('academy-' + C.id);
    P = blank();
    try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    const LKEY = KEY + '-lang';
    let l = new URLSearchParams(location.search).get('lang');
    try { l = l || localStorage.getItem(LKEY); } catch (e) {}
    setLang(l || C.defaultLang);
    $('#lang-btn').onclick = () => {
      const langs = C.languages; const nl = langs[(langs.indexOf(LANG) + 1) % langs.length];
      try { localStorage.setItem(LKEY, nl); } catch (e) {}
      setLang(nl); T('lang', 'ui', nl); route();
    };
    $('#menu-btn').onclick = () => { renderDrawer(); $('#drawer').classList.add('open'); };
    $('#drawer').onclick = e => { if (e.target.id === 'drawer' || e.target.closest('a')) $('#drawer').classList.remove('open'); };
    window.addEventListener('hashchange', route);
    window.Academy.ready = true;
    route();
  }
  // expose for tools/tests
  window.Academy.debug = { get lang() { return LANG; }, get content() { return A; }, route: () => route() };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
