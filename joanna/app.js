/* Joanna · JET 2 Unit 1 · app */
(function () {
  'use strict';
  const J = window.JO;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (arr, n, not) => shuffle(arr.filter(x => !not || !not(x))).slice(0, n);
  const COURSE_ID = 'joanna-english-unit1', STORAGE_KEY = 'joanna-unit1-v1';

  // ---------------------------------------------------------------- state
  const blank = () => ({ sounds: 0, words: { known: {}, best: 0 }, sentences: 0, reading: { houses: false, kids: 0, pics: false }, test: 0, game: 0 });
  let S = blank();
  function readLocal(key) { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(key) || 'null') || {}); } catch (e) { return blank(); } }
  function save() {
    const key = window.BP && BP.storageKey ? BP.storageKey() : STORAGE_KEY;
    try { localStorage.setItem(key, JSON.stringify(S)); } catch (e) {}
    try { if (window.BP && BP.saveProgress) BP.saveProgress(S); } catch (e) {}
  }
  const track = (type, section, item, correct, score) => { try { if (window.BP) BP.track(type, section, item, correct, score); } catch (e) {} };
  const answer = (section, item, value, correct) => { try { if (window.BP) BP.trackAnswer(section, item, value, correct); } catch (e) {} };

  // ---------------------------------------------------------------- audio
  const player = $('#player');
  let rate = 1, token = 0, activeBtn = null;
  const norm = t => String(t).replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  function key(t) { t = norm(t).toLowerCase(); let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  let voice = null;
  function pickVoice() {
    if (voice || !('speechSynthesis' in window)) return voice;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const sc = v => (/natural|neural|online/i.test(v.name) ? 50 : 0) + (/google/i.test(v.name) ? 30 : 0) + (/samantha|aria|jenny|ava/i.test(v.name) ? 25 : 0) + (/en-us/i.test(v.lang) ? 10 : 0);
    voice = vs.sort((a, b) => sc(b) - sc(a))[0] || null; return voice;
  }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { voice = null; };
  function sayOne(text, done) {
    const my = token;
    const fin = () => { if (my === token && done) done(); };
    const data = window.JO_AUDIO && window.JO_AUDIO[key(text)];
    if (data) {
      player.onended = fin; player.onerror = () => device(text, fin);
      player.src = 'data:audio/mpeg;base64,' + data; player.playbackRate = rate;
      try { player.preservesPitch = true; } catch (e) {}
      const p = player.play(); if (p && p.catch) p.catch(() => device(text, fin));
    } else device(text, fin);
  }
  function device(text, done) {
    if (!('speechSynthesis' in window)) return done && done();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate * 0.95;
    const v = pickVoice(); if (v) u.voice = v;
    u.onend = () => done && done(); u.onerror = () => done && done();
    speechSynthesis.speak(u);
  }
  function stop() { token++; player.onended = null; player.pause(); try { speechSynthesis.cancel(); } catch (e) {} if (activeBtn) activeBtn.classList.remove('is-speaking'); activeBtn = null; $$('.line.playing').forEach(l => l.classList.remove('playing')); }
  function say(texts, btn, onEach) {
    const again = btn && btn === activeBtn; stop(); if (again) return;
    texts = [].concat(texts); let i = 0;
    if (btn) { activeBtn = btn; btn.classList.add('is-speaking'); }
    const next = () => {
      if (i >= texts.length) { if (btn) btn.classList.remove('is-speaking'); activeBtn = null; if (onEach) onEach(-1); return; }
      if (onEach) onEach(i);
      const t = texts[i++]; sayOne(t, () => setTimeout(next, 280));
    };
    next();
  }
  window.__speechTexts = () => {
    const out = new Set();
    const add = t => t && out.add(norm(t));
    J.SOUNDS.forEach(s => s.words.forEach(w => add(w[0]))); J.SOUND_TASKS.forEach(t => add(t.w));
    J.WORDS.forEach(w => add(w[0])); J.BONUS.forEach(w => add(w[0]));
    J.FILL.forEach(f => add(f[0].replace('___', f[1])));
    J.QA.forEach(q => { add(q.q); add(q.a); }); J.SENTENCES.forEach(s => add(s[0])); J.BUILD.forEach(add);
    J.READ_HOUSES.lines.forEach(l => add(l[1])); J.READ_KIDS.kids.forEach(k => k.lines.forEach(add)); J.READ_KIDS.questions.forEach(q => add(q.q));
    J.READ_PICS.forEach(p => add(p.s)); J.TEST_TEXT.lines.forEach(add); J.TEST_TEXT.questions.forEach(q => add(q.q));
    return [...out];
  };
  $('#spd').onclick = e => { rate = rate === 1 ? 0.75 : 1; e.currentTarget.textContent = rate === 1 ? '🐇 רגיל' : '🐢 לאט'; e.currentTarget.classList.toggle('slow', rate !== 1); };
  const sayBtn = (text, cls) => `<button class="say ${cls || ''}" type="button" data-say="${esc(text)}" aria-label="השמעה: ${esc(text)}">🔊</button>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); say(b.dataset.say, b); } }, true);

  // ---------------------------------------------------------------- small UI helpers
  function confetti() {
    const c = document.createElement('div'); c.className = 'confetti';
    const cols = ['#0D9488', '#F97316', '#7C3AED', '#FACC15', '#EC4899', '#22C55E'];
    for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cols[i % cols.length]; s.style.animationDelay = Math.random() * 0.5 + 's'; c.appendChild(s); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 2400);
  }
  function tone(ok) {
    try { const C = window.AudioContext || window.webkitAudioContext; const ctx = new C(); const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination);
      o.frequency.value = ok ? 880 : 220; g.gain.setValueAtTime(0.12, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25); o.start(); o.stop(ctx.currentTime + 0.26); } catch (e) {}
  }
  const bidi = t => String(t).split(/([A-Za-z][A-Za-z' ,\-]*[A-Za-z][.]?)/).map((part, i) => i % 2 ? `<span class="en">${esc(part)}</span>` : esc(part)).join('');
  const stars = pct => { const n = pct >= 90 ? 3 : pct >= 70 ? 2 : pct > 0 ? 1 : 0; return `<span class="stars" aria-label="${n} כוכבים">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`; };
  const praise = pct => pct >= 90 ? 'מדהים! את אלופה! 🏆' : pct >= 70 ? 'כל הכבוד! עוד קצת ומושלם 💪' : pct >= 50 ? 'יפה! כדאי לתרגל עוד פעם 🙂' : 'זה בסדר, מתרגלים ומשתפרים! 🌱';
  function highlight(word, dg, color) {
    const i = word.toLowerCase().indexOf(dg);
    if (i < 0) return esc(word);
    return esc(word.slice(0, i)) + `<mark style="--c:${color}">${esc(word.slice(i, i + dg.length))}</mark>` + esc(word.slice(i + dg.length));
  }
  function houseSVG(color, size, label, kid) {
    const s = size || 1, w = Math.round(70 * s), h = Math.round(70 * s);
    return `<svg width="${w}" height="${h}" viewBox="0 0 70 70" aria-hidden="true"><polygon points="35,4 66,30 4,30" fill="#B45309"/><rect x="10" y="30" width="50" height="36" rx="3" fill="${color}" stroke="#334155" stroke-width="1.5"/><rect x="29" y="44" width="12" height="22" fill="#7C2D12"/><rect x="15" y="36" width="10" height="9" fill="#BAE6FD" stroke="#334155"/><rect x="45" y="36" width="10" height="9" fill="#BAE6FD" stroke="#334155"/>${kid ? `<text x="35" y="26" font-size="16" text-anchor="middle">${kid}</text>` : ''}</svg>${label ? `<div style="font-size:.8rem;font-weight:800">${label}</div>` : ''}`;
  }
  function tapText(sentence) {
    return sentence.split(/(\s+)/).map(tok => {
      const clean = tok.toLowerCase().replace(/[^a-z']/g, '');
      if (!clean) return esc(tok);
      const wv = J.WORDS.concat(J.BONUS).find(w => w[0].toLowerCase() === clean || w[0].toLowerCase() + 's' === clean);
      const he = (wv && wv[1]) || J.DICT[clean];
      return he ? `<span class="tw" data-tr="${esc(he)}" data-w="${esc(clean)}">${esc(tok)}</span>` : esc(tok);
    }).join('');
  }
  let tipEl = null;
  document.addEventListener('click', e => {
    const t = e.target.closest('.tw');
    if (tipEl) { tipEl.remove(); tipEl = null; }
    if (!t) return;
    tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.textContent = t.dataset.tr; document.body.appendChild(tipEl);
    const r = t.getBoundingClientRect(); tipEl.style.top = Math.max(8, r.top - 44) + 'px'; tipEl.style.left = Math.min(innerWidth - tipEl.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tipEl.offsetWidth / 2)) + 'px';
    say(t.dataset.w); setTimeout(() => { if (tipEl) { tipEl.remove(); tipEl = null; } }, 2200);
  });

  // generic multiple-choice runner
  // items: [{ prompt: html, opts: [text], a: index, en: bool (options in English), sayFirst: text, fb: html, id }]
  function runQuiz(box, items, opts) {
    let i = 0, right = 0; const wrong = [];
    const one = opts && opts.one;
    function show() {
      if (i >= items.length) return finish();
      const it = items[i];
      box.innerHTML = `<div class="ex"><div class="ex-top"><span>${i + 1} / ${items.length}</span><span>✅ ${right}</span></div><div class="bar"><i style="width:${100 * i / items.length}%"></i></div>
        <div class="prompt">${it.prompt}</div>
        <div class="opts ${one || it.opts.some(o => o.length > 18) ? 'one' : ''}">${it.opts.map((o, k) => `<button class="opt ${it.en ? 'en' : ''}" type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div>
        <div id="fb"></div></div>`;
      if (it.sayFirst) setTimeout(() => say(it.sayFirst, $('.prompt .say', box)), 150);
      $$('.opt', box).forEach(b => b.onclick = () => {
        const k = +b.dataset.k, ok = k === it.a;
        $$('.opt', box).forEach(x => { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        if (ok) right++; else wrong.push(it);
        tone(ok); answer(opts.section, it.id || String(i), it.opts[k], ok);
        if (opts.onAnswer) opts.onAnswer(it, ok);
        $('#fb', box).innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✅ נכון!' : '❌ התשובה: <b class="' + (it.en ? 'en' : '') + '">' + esc(it.opts[it.a]) + '</b>'} ${it.fb || ''}</div>
          <div class="row" style="margin-top:10px;justify-content:center"><button class="btn btn-p" type="button" id="nx">${i + 1 < items.length ? 'הבא ⬅' : 'לתוצאה 🏁'}</button></div>`;
        if (it.sayAfter) say(it.sayAfter);
        $('#nx', box).onclick = () => { stop(); i++; show(); };
      });
    }
    function finish() {
      const pct = Math.round(100 * right / items.length);
      if (pct >= 80) confetti();
      track('quiz_done', opts.section, null, pct >= 80, pct);
      if (opts.onDone) opts.onDone(pct);
      box.innerHTML = `<div class="ex done-box"><div class="score">${pct}%</div>${stars(pct)}<p style="font-weight:800;font-size:1.1rem">${praise(pct)}</p>
        <p class="muted">${right} תשובות נכונות מתוך ${items.length}</p>
        ${wrong.length ? `<div class="card" style="text-align:start;margin:10px 0"><b>כדאי לחזור על:</b><ul style="margin:6px 0 0">${wrong.map(w => `<li>${w.review || esc(w.opts[w.a])}</li>`).join('')}</ul></div>` : ''}
        <div class="row" style="justify-content:center"><button class="btn btn-p" type="button" id="again">🔁 עוד סבב</button><button class="btn btn-g" type="button" id="back">חזרה</button></div></div>`;
      $('#again', box).onclick = () => opts.restart();
      $('#back', box).onclick = () => opts.back();
    }
    show();
  }

  // ---------------------------------------------------------------- router
  const app = $('#app');
  function route() {
    stop();
    const page = (location.hash || '#home').slice(1);
    $$('#tabs a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + page));
    const on = $('#tabs a.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    window.scrollTo(0, 0);
    ({ home, guide, sounds, words, sentences, reading, test, game }[page] || home)();
    track('view', page);
  }
  window.addEventListener('hashchange', route);
  const daysLeft = () => { const d = new Date(J.examDate + 'T08:00:00+02:00') - new Date(); return Math.max(0, Math.ceil(d / 86400000)); };
  const footer = '<footer>תרגול אישי לג׳ואנה · JET 2 יחידה 1 · קטעי הקריאה נכתבו במיוחד לתרגול, בסגנון החוברת.</footer>';
  const head = (emoji, title, lead) => `<h2><span>${emoji}</span>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}`;

  // ---------------------------------------------------------------- home
  function home() {
    const d = daysLeft();
    const wk = Object.keys(S.words.known).length;
    const readPct = Math.round(((S.reading.houses ? 1 : 0) + (S.reading.pics ? 1 : 0) + S.reading.kids / 100) / 3 * 100);
    const sec = (href, emoji, bg, t, s, pct) => `<a class="card sec" href="${href}"><span class="ic" style="background:${bg}">${emoji}</span><span style="flex:1"><span class="t">${t}</span><br><span class="s">${s}</span></span>${pct != null ? stars(pct) : ''}</a>`;
    app.innerHTML = `
      <section class="hero"><h1>היי ג׳ואנה! 👋</h1><p>מתכוננות למשימת ההערכה באנגלית, יחידה 1. כל יום קצת, ומגיעים מוכנות!</p>
        <span class="count">📅 ${d > 0 ? `עוד <b>${d}</b> ימים` : '<b>היום!</b> בהצלחה'} · ${J.GUIDE.date}</span></section>
      <h3>מה מתרגלים?</h3>
      <div class="grid">
        ${sec('#sounds', '🔊', 'var(--purple-soft)', 'צלילים מיוחדים', 'sh, th, ph, ch, all, ee, ea, oo, ay', S.sounds)}
        ${sec('#words', '📖', 'var(--primary-soft)', 'אוצר מילים', `${wk} מתוך ${J.WORDS.length} מילים סימנת שאת יודעת`, Math.max(S.words.best, Math.round(100 * wk / J.WORDS.length)))}
        ${sec('#sentences', '💬', 'var(--orange-soft)', 'מבני משפט', 'שאלות ותשובות, תרגום ובניית משפטים', S.sentences)}
        ${sec('#reading', '📚', 'var(--yellow-soft)', 'הבנת הנקרא', 'קוראים, מתאימים לתמונה ועונים', readPct)}
        ${sec('#test', '📝', '#FCE7F3', 'מבחן לדוגמה', 'כמו משימת ההערכה, מכל הנושאים', S.test)}
        ${sec('#game', '🎮', '#E0F2FE', 'משחק זיכרון', 'מוצאים זוגות של מילה ותמונה', S.game ? 100 : null)}
        ${sec('#guide', '📋', '#F1F5F9', 'הנחיות המורה ותוכנית לימוד', 'מה יהיה במשימה ומה לתרגל כל יום')}
      </div>
      <div class="card" style="margin-top:14px"><b>💡 טיפ:</b> כל כפתור 🔊 משמיע את המילה באנגלית. הכפתור 🐢 למעלה מאט את ההקראה.</div>
      ${footer}`;
  }

  // ---------------------------------------------------------------- guide
  function guide() {
    const G = J.GUIDE, d = daysLeft();
    const plan = [
      ['יום 1', '🔊 צלילים: לומדים את 9 הצירופים ועושים תרגול שמיעה'],
      ['יום 2', '📖 מילים: כרטיסיות לכל המילים, מסמנים מה יודעים'],
      ['יום 3', '📖 מילים: חידון "תמונה ומילה" ו"השלמת משפט"'],
      ['יום 4', '💬 משפטים: שאלה ותשובה, תרגום, בניית משפטים'],
      ['יום 5', '📚 קריאה: שלושת התרגילים'],
      ['יום 6', '📝 מבחן לדוגמה, וחוזרים על מה שהיה קשה'],
      ['יום לפני', '🎮 משחק זיכרון ועוד סבב של מבחן לדוגמה']
    ];
    app.innerHTML = `${head('📋', 'הנחיות המורה', `משימת הערכה מסכמת באנגלית על יחידה 1 בתאריך <b>${G.date}</b> ${d > 0 ? `(עוד ${d} ימים)` : ''}. החומר: ${G.pages}.`)}
      <div class="grid">${G.topics.map((t, i) => `<div class="card topic"><span class="n">${i + 1}</span><div><b>${t[0]}</b><br><span class="muted" style="font-size:.95rem">${bidi(t[1])}</span></div></div>`).join('')}</div>
      <div class="card" style="margin-top:12px">📚 ${G.practice}</div>
      ${G.links.length ? `<h3>🔗 קישורים מהמורה</h3><div class="card"><ul style="margin:0">${G.links.map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener" dir="ltr">${esc(l[0])}</a></li>`).join('')}</ul></div>` : ''}
      <h3>🗓️ תוכנית לימוד (15 דקות ביום)</h3>
      <div class="plan">${plan.map(p => `<div><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')}</div>
      <h3>👨‍👩‍👧 להורים</h3>
      <div class="card"><ul style="margin:0;padding-inline-start:20px">
        <li>אין צורך לכתוב את המילים בעל פה. צריך לדעת לקרוא ולהבין אותן.</li>
        <li>בחלק של הצלילים המורה מקריאה מילה, והילדים כותבים את הצירוף מתחת לתמונה. בתרגול כאן שומעים מילה ובוחרים את הצירוף החסר.</li>
        <li>קטעי הקריאה באתר נכתבו במיוחד לתרגול, עם המילים והמבנים של היחידה. כדאי לקרוא גם את הקטעים בספרים לפי העמודים שהמורה ציינה.</li>
      </ul></div>${footer}`;
  }

  // ---------------------------------------------------------------- sounds
  function sounds() {
    app.innerHTML = `${head('🔊', 'צלילים מיוחדים', 'שתי אותיות (או שלוש) שיחד עושות צליל אחד. לוחצים על מילה כדי לשמוע אותה.')}
      <div class="row" style="margin-bottom:12px"><button class="btn btn-o" type="button" id="go">🎧 תרגול שמיעה, כמו במשימה</button></div>
      <div id="ex"></div>
      <div class="grid" id="cards">${J.SOUNDS.map(s => `<div class="card snd" style="--c:${s.color}">
        <div class="row" style="justify-content:space-between"><span class="dg">${s.d}</span><span class="muted">נשמע כמו: <b>${s.he}</b></span></div>
        <div class="chips">${s.words.map(w => `<button class="chip" type="button" data-say="${esc(w[0])}" style="--c:${s.color}"><span>${w[2]}</span><span>${highlight(w[0], s.d, s.color)}</span><span style="font-family:Heebo;font-weight:600;color:var(--ink-3);direction:rtl">${w[1]}</span></button>`).join('')}</div></div>`).join('')}</div>${footer}`;
    $('#go').onclick = startSounds;
  }
  function startSounds() {
    const all = J.SOUNDS.map(s => s.d);
    const items = pick(J.SOUND_TASKS, 10).map(t => {
      const opts = shuffle([t.a, ...pick(all, 3, x => x === t.a)]);
      const color = J.SOUNDS.find(s => s.d === t.a).color;
      return { id: t.w, prompt: `<div class="emoji">${t.e}</div><div class="row" style="justify-content:center;margin:6px 0">${sayBtn(t.w)}<span class="big-word">${esc(t.b)}</span></div><div class="muted">הקשיבי למילה, ובחרי את האותיות החסרות</div>`,
        opts, a: opts.indexOf(t.a), en: true, sayFirst: t.w, fb: `<span class="big-word" style="font-size:1.3rem;margin-inline-start:8px;--c:${color}">${highlight(t.w, t.a, color)}</span>`, review: `<span class="en">${esc(t.w)}</span> (${t.a})` };
    });
    $('#cards').classList.add('hidden');
    runQuiz($('#ex'), items, { section: 'sounds', restart: startSounds, back: sounds, onDone: pct => { S.sounds = Math.max(S.sounds, pct); save(); } });
  }

  // ---------------------------------------------------------------- words
  let wordView = 'all';
  function words() {
    const list = J.WORDS.filter(w => wordView === 'all' || (wordView === 'todo' ? !S.words.known[w[0]] : false));
    const shown = wordView === 'bonus' ? J.BONUS : list;
    const wk = Object.keys(S.words.known).length;
    app.innerHTML = `${head('📖', 'אוצר מילים', 'כל המילים מעמוד 76 בחוברת הירוקה. לוחצים על כרטיס כדי לראות פירוש, ומסמנים ✓ כשיודעים.')}
      <div class="mode-pick" style="margin-bottom:14px">
        <button type="button" data-m="pic"><b>🖼️ תמונה ומילה</b><span>רואים תמונה, בוחרים מילה (כמו במשימה)</span></button>
        <button type="button" data-m="he"><b>🔤 מה הפירוש?</b><span>רואים מילה באנגלית, בוחרים פירוש</span></button>
        <button type="button" data-m="ear"><b>👂 שומעים ובוחרים</b><span>שומעים מילה, מוצאים אותה</span></button>
        <button type="button" data-m="fill"><b>✏️ השלמת משפט</b><span>בוחרים את המילה שחסרה במשפט</span></button>
      </div>
      <div id="ex"></div>
      <div id="list">
        <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="seg" role="tablist">
          <button type="button" data-v="all" class="${wordView === 'all' ? 'on' : ''}">כל המילים (${J.WORDS.length})</button>
          <button type="button" data-v="todo" class="${wordView === 'todo' ? 'on' : ''}">עוד לא יודעת (${J.WORDS.length - wk})</button>
          <button type="button" data-v="bonus" class="${wordView === 'bonus' ? 'on' : ''}">⭐ מילים נוספות</button></div>
          <span class="muted">✓ ${wk} / ${J.WORDS.length}</span></div>
        <div class="wgrid">${shown.map(w => `<div class="wcard ${S.words.known[w[0]] ? 'known' : ''}" data-w="${esc(w[0])}" role="button" tabindex="0">
          ${sayBtn(w[0])}<span class="w">${esc(w[0])}</span><span class="e hidden">${w[2]}</span><span class="h hidden">${esc(w[1])}</span>
          ${wordView !== 'bonus' ? `<span class="row hidden kn" style="justify-content:center;gap:6px;margin-top:4px"><button class="btn btn-s" style="min-height:34px;padding:4px 10px;font-size:.85rem" type="button" data-k="1">✓ יודעת</button><button class="btn btn-g" style="min-height:34px;padding:4px 10px;font-size:.85rem" type="button" data-k="0">עוד לא</button></span>` : ''}
        </div>`).join('') || '<p class="muted">כל הכבוד! סימנת את כל המילים 🎉</p>'}</div>
      </div>${footer}`;
    $$('.seg button').forEach(b => b.onclick = () => { wordView = b.dataset.v; words(); });
    $$('.wcard').forEach(c => {
      const flip = e => {
        const k = e.target.closest('[data-k]');
        if (k) { e.stopPropagation(); const w = c.dataset.w; if (k.dataset.k === '1') S.words.known[w] = true; else delete S.words.known[w]; save(); c.classList.toggle('known', !!S.words.known[w]); $('.muted', $('#list')).textContent = `✓ ${Object.keys(S.words.known).length} / ${J.WORDS.length}`; return; }
        $$('.e,.h,.kn', c).forEach(x => x.classList.toggle('hidden'));
      };
      c.onclick = flip; c.onkeydown = e => { if (e.key === 'Enter') flip(e); };
    });
    $$('.mode-pick button').forEach(b => b.onclick = () => startWords(b.dataset.m));
  }
  function startWords(mode) {
    const W = J.WORDS;
    let items;
    if (mode === 'fill') {
      items = pick(J.FILL, 10).map(f => { const opts = shuffle([f[1], ...pick(W.map(w => w[0]), 3, x => x === f[1])]); const full = f[0].replace('___', f[1]);
        return { id: f[1], prompt: `<div class="big-word" style="font-size:1.35rem;line-height:1.5">${esc(f[0]).replace('___', '<span style="color:var(--orange)">_____</span>')}</div>`, opts, a: opts.indexOf(f[1]), en: true, sayAfter: full, review: `<span class="en">${esc(full)}</span>` }; });
    } else {
      items = pick(W, 10).map(w => {
        if (mode === 'he') { const opts = shuffle([w[1], ...pick(W, 3, x => x[0] === w[0]).map(x => x[1])]);
          return { id: w[0], prompt: `<div class="row" style="justify-content:center">${sayBtn(w[0])}<span class="big-word">${esc(w[0])}</span></div>`, opts, a: opts.indexOf(w[1]), review: `<span class="en">${esc(w[0])}</span> = ${esc(w[1])}`, sayFirst: w[0] }; }
        const opts = shuffle([w[0], ...pick(W, 3, x => x[0] === w[0] || x[2] === w[2]).map(x => x[0])]);
        if (mode === 'ear') return { id: w[0], prompt: `<div class="emoji">👂</div>${sayBtn(w[0])}<div class="muted">הקשיבי ובחרי את המילה ששמעת</div>`, opts, a: opts.indexOf(w[0]), en: true, sayFirst: w[0], fb: `${w[2]} ${esc(w[1])}`, review: `<span class="en">${esc(w[0])}</span> = ${esc(w[1])}` };
        return { id: w[0], prompt: `<div class="emoji">${w[2]}</div><div class="he-big">${esc(w[1])}</div><div class="muted">איזו מילה מתאימה לתמונה?</div>`, opts, a: opts.indexOf(w[0]), en: true, sayAfter: w[0], review: `${w[2]} <span class="en">${esc(w[0])}</span> = ${esc(w[1])}` };
      });
    }
    $('#list').classList.add('hidden'); $('.mode-pick').classList.add('hidden');
    runQuiz($('#ex'), items, { section: 'words_' + mode, restart: () => startWords(mode), back: words,
      onAnswer: (it, ok) => { if (ok && mode !== 'fill') S.words.known[it.id] = S.words.known[it.id] || false; },
      onDone: pct => { S.words.best = Math.max(S.words.best, pct); Object.keys(S.words.known).forEach(k => { if (S.words.known[k] === false) delete S.words.known[k]; }); save(); } });
  }

  // ---------------------------------------------------------------- sentences
  function sentences() {
    app.innerHTML = `${head('💬', 'מבני משפט', 'קוראים, מבינים ומחברים שאלה לתשובה. לוחצים על 🔊 כדי לשמוע.')}
      <div class="mode-pick" style="margin-bottom:14px">
        <button type="button" data-m="qa"><b>🔗 שאלה ותשובה</b><span>מחברים כל שאלה לתשובה שלה</span></button>
        <button type="button" data-m="tr"><b>🔁 מה זה אומר?</b><span>קוראים משפט ובוחרים תרגום</span></button>
        <button type="button" data-m="build"><b>🧩 בונים משפט</b><span>מסדרים מילים למשפט נכון</span></button>
      </div>
      <div id="ex"></div>
      <div id="learn"><h3>❓ שאלות ותשובות</h3><div class="qa">${J.QA.map(q => `<div class="card" style="padding:12px">
          <div class="line">${sayBtn(q.q, 'sm')}<span class="txt">${esc(q.q)}<span class="tr">${esc(q.qh)}</span></span></div>
          <div class="line" style="margin-top:6px;background:var(--primary-soft)">${sayBtn(q.a, 'sm')}<span class="txt">${esc(q.a)}<span class="tr">${esc(q.ah)}</span></span></div></div>`).join('')}</div>
        <h3>📝 משפטים לתרגול</h3><div class="qa">${J.SENTENCES.map(s => `<div class="line">${sayBtn(s[0], 'sm')}<span class="txt">${esc(s[0])}<span class="tr">${esc(s[1])}</span></span></div>`).join('')}</div></div>${footer}`;
    $$('.mode-pick button').forEach(b => b.onclick = () => ({ qa: startQA, tr: startTr, build: startBuild })[b.dataset.m]());
  }
  const sentDone = pct => { S.sentences = Math.max(S.sentences, pct); save(); };
  const hideLearn = () => { $('#learn').classList.add('hidden'); $('.mode-pick').classList.add('hidden'); };
  function startQA() {
    hideLearn();
    const extra = [['I am in grade four.', 'What grade are you in?'], ['Ben is in grade five.', 'What grade is Ben in?'], ['Shira is eleven years old.', 'How old is Shira?'], ['Dana lives in a big town.', 'Where does Dana live?'], ["I don't have sisters.", 'Do you have sisters?']];
    const pairs = J.QA.map(q => [q.q, q.a]).concat(extra.map(e => [e[1], e[0]]));
    const items = shuffle(pairs).slice(0, 8).map(([q, a]) => { const opts = shuffle([a, ...pick(pairs.map(p => p[1]), 2, x => x === a)]);
      return { id: q, prompt: `<div class="row" style="justify-content:center">${sayBtn(q)}<span class="big-word" style="font-size:1.4rem">${esc(q)}</span></div><div class="muted">בחרי את התשובה המתאימה</div>`, opts, a: opts.indexOf(a), en: true, sayFirst: q, sayAfter: a, review: `<span class="en">${esc(q)} ${esc(a)}</span>` }; });
    runQuiz($('#ex'), items, { section: 'sent_qa', one: true, restart: startQA, back: sentences, onDone: sentDone });
  }
  function startTr() {
    hideLearn();
    const items = pick(J.SENTENCES, 8).map(s => { const opts = shuffle([s[1], ...pick(J.SENTENCES, 2, x => x[0] === s[0]).map(x => x[1])]);
      return { id: s[0], prompt: `<div class="row" style="justify-content:center">${sayBtn(s[0])}<span class="big-word" style="font-size:1.35rem">${esc(s[0])}</span></div>`, opts, a: opts.indexOf(s[1]), sayFirst: s[0], review: `<span class="en">${esc(s[0])}</span> = ${esc(s[1])}` }; });
    runQuiz($('#ex'), items, { section: 'sent_tr', one: true, restart: startTr, back: sentences, onDone: sentDone });
  }
  function startBuild() {
    hideLearn();
    const list = shuffle(J.BUILD).slice(0, 6); let i = 0, right = 0;
    const box = $('#ex');
    const show = () => {
      if (i >= list.length) { const pct = Math.round(100 * right / list.length); sentDone(pct); if (pct >= 80) confetti();
        box.innerHTML = `<div class="ex done-box"><div class="score">${pct}%</div>${stars(pct)}<p style="font-weight:800">${praise(pct)}</p><div class="row" style="justify-content:center"><button class="btn btn-p" id="again" type="button">🔁 עוד סבב</button><button class="btn btn-g" id="back" type="button">חזרה</button></div></div>`;
        $('#again').onclick = startBuild; $('#back').onclick = sentences; return; }
      const target = list[i], toks = target.split(' ');
      let order = shuffle(toks.map((t, k) => k)); if (order.every((v, k) => v === k)) order = order.reverse();
      const he = (J.SENTENCES.find(s => s[0] === target) || [])[1];
      box.innerHTML = `<div class="ex"><div class="ex-top"><span>${i + 1} / ${list.length}</span><span>✅ ${right}</span></div><div class="bar"><i style="width:${100 * i / list.length}%"></i></div>
        <p style="text-align:center;font-weight:800">סדרי את המילים למשפט ${he ? `<br><span class="muted">${esc(he)}</span>` : ''}</p>
        <div class="build-out" id="out"></div><div class="build-in" id="in">${order.map(k => `<button class="tok" type="button" data-k="${k}">${esc(toks[k])}</button>`).join('')}</div>
        <div class="row" style="justify-content:center;margin-top:12px"><button class="btn btn-g" type="button" id="clr">↺ מחיקה</button><button class="btn btn-p" type="button" id="chk">בדיקה ✓</button></div><div id="fb"></div></div>`;
      const moveTok = b => { (b.parentElement.id === 'in' ? $('#out') : $('#in')).appendChild(b); };
      $$('.tok', box).forEach(b => b.onclick = () => moveTok(b));
      $('#clr').onclick = () => $$('#out .tok').forEach(b => $('#in').appendChild(b));
      $('#chk').onclick = () => {
        const got = $$('#out .tok').map(b => b.textContent).join(' ');
        const ok = got === target; tone(ok); answer('sent_build', target, got, ok); if (ok) right++;
        $$('.tok', box).forEach(b => b.disabled = true);
        $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✅ נכון!' : '❌ המשפט הנכון:'} <span class="en">${esc(target)}</span></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn btn-p" id="nx" type="button">הבא ⬅</button></div>`;
        $('#chk').disabled = true; say(target); $('#nx').onclick = () => { stop(); i++; show(); };
      };
    };
    show();
  }

  // ---------------------------------------------------------------- reading
  function reading() {
    const R = J.READ_HOUSES, K = J.READ_KIDS;
    app.innerHTML = `${head('📚', 'הבנת הנקרא', 'קוראים לבד, ואז אפשר לשמוע. לוחצים על מילה מקווקוות כדי לראות מה היא אומרת.')}
      <div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0" class="en">1. ${esc(R.title)}</h3><button class="btn btn-s" type="button" id="playD">🔊 להשמיע הכל</button></div>
        <div class="qa" style="margin-top:10px" id="dlg">${R.lines.map((l, k) => `<div class="line" data-i="${k}">${sayBtn(l[1], 'sm')}<span class="who">${esc(l[0])}:</span><span class="txt">${tapText(l[1])}</span></div>`).join('')}</div>
        <h3>🏠 מי גר באיזה בית? לוחצים על הבית הנכון לכל אחד</h3><div id="houses"></div></div>
      <div class="card" style="margin-top:14px"><h3 style="margin-top:0" class="en">2. ${esc(K.title)}</h3>
        <div class="kids">${K.kids.map(k => `<div class="card kid" style="box-shadow:none"><h4><span>${k.emoji}</span>${esc(k.name)} ${sayBtn(k.lines.join(' '), 'sm')}</h4>${k.lines.map(l => `<div class="line" style="padding:4px 8px;background:none"><span class="txt">${tapText(l)}</span></div>`).join('')}</div>`).join('')}</div>
        <div class="row" style="margin-top:12px"><button class="btn btn-o" type="button" id="kq">✍️ לענות על השאלות ${S.reading.kids ? `(${S.reading.kids}%)` : ''}</button></div><div id="kidsEx"></div></div>
      <div class="card" style="margin-top:14px"><h3 style="margin-top:0">3. התאימי משפט לתמונה</h3><div id="pics"></div></div>${footer}`;
    $('#playD').onclick = e => say(R.lines.map(l => l[1]), e.currentTarget, k => { $$('#dlg .line').forEach((l, j) => l.classList.toggle('playing', j === k)); });
    // houses matching
    const sel = {};
    const hb = $('#houses');
    hb.innerHTML = R.who.map(w => `<div class="who-row"><span class="nm">${esc(w === 'the teacher' ? 'The teacher' : w)}</span><div class="houses" style="margin:0;justify-content:flex-start">${R.houses.map(h => `<button class="hbtn" type="button" data-w="${esc(w)}" data-h="${h.id}" aria-label="${h.he}">${houseSVG(h.color, 0.52)}</button>`).join('')}</div></div>`).join('') +
      `<div class="row" style="justify-content:center;margin-top:12px"><button class="btn btn-p" type="button" id="hchk">בדיקה ✓</button></div><div id="hfb"></div>`;
    $$('.hbtn', hb).forEach(b => b.onclick = () => { $$(`.hbtn[data-w="${b.dataset.w}"]`, hb).forEach(x => x.classList.remove('on', 'ok', 'no')); b.classList.add('on'); sel[b.dataset.w] = b.dataset.h; });
    $('#hchk').onclick = () => {
      let good = 0;
      R.who.forEach(w => { const b = $(`.hbtn.on[data-w="${w}"]`, hb); const ok = sel[w] === R.answer[w]; if (ok) good++; if (b) b.classList.add(ok ? 'ok' : 'no'); if (!ok) { const c = $(`.hbtn[data-w="${w}"][data-h="${R.answer[w]}"]`, hb); if (c && Object.keys(sel).length === R.who.length) c.classList.add('ok'); } });
      const all = good === R.who.length; tone(all); answer('read_houses', 'all', good, all);
      if (all) { S.reading.houses = true; save(); confetti(); }
      $('#hfb').innerHTML = `<div class="fb ${all ? 'ok' : 'no'}">${all ? '✅ מושלם! כל הבתים נכונים.' : `${good} מתוך ${R.who.length} נכונים. ${Object.keys(sel).length < R.who.length ? 'בחרי בית לכל אחד.' : 'קראי שוב את השיחה ונסי שוב.'}`}</div>`;
    };
    $('#kq').onclick = startKids;
    // pictures
    const pb = $('#pics'), P = J.READ_PICS, letters = ['A', 'B', 'C', 'D'];
    const order = shuffle(P.map((p, k) => k));
    pb.innerHTML = `<div class="houses">${order.map((k, j) => `<div style="text-align:center">${houseSVG(P[k].color, P[k].size, '', P[k].kid)}<div class="en" style="font-weight:900">${letters[j]}</div></div>`).join('')}</div>` +
      P.map((p, k) => `<div class="who-row"><span style="flex:1;min-width:200px" class="en">${sayBtn(p.s, 'sm')} ${esc(p.s)}</span><span class="pic-opts">${letters.map((L, j) => `<button class="hbtn en" type="button" style="min-width:46px;font-weight:900" data-s="${k}" data-j="${j}">${L}</button>`).join('')}</span></div>`).join('') +
      `<div class="row" style="justify-content:center;margin-top:12px"><button class="btn btn-p" type="button" id="pchk">בדיקה ✓</button></div><div id="pfb"></div>`;
    const psel = {};
    $$('.hbtn[data-s]', pb).forEach(b => b.onclick = () => { $$(`.hbtn[data-s="${b.dataset.s}"]`, pb).forEach(x => x.classList.remove('on', 'ok', 'no')); b.classList.add('on'); psel[b.dataset.s] = +b.dataset.j; });
    $('#pchk').onclick = () => {
      let good = 0;
      P.forEach((p, k) => { const ok = order[psel[k]] === k; if (ok) good++; const b = $(`.hbtn.on[data-s="${k}"]`, pb); if (b) b.classList.add(ok ? 'ok' : 'no'); });
      const all = good === P.length; tone(all); answer('read_pics', 'all', good, all);
      if (all) { S.reading.pics = true; save(); confetti(); }
      $('#pfb').innerHTML = `<div class="fb ${all ? 'ok' : 'no'}">${all ? '✅ כל הכבוד! הכל נכון.' : `${good} מתוך ${P.length} נכונים. שימי לב לצבע ולגודל: big או small.`}</div>`;
    };
  }
  function startKids() {
    const K = J.READ_KIDS;
    const items = K.questions.map(q => ({ id: q.q, prompt: `<div class="row" style="justify-content:center">${sayBtn(q.q, 'sm')}<span class="big-word" style="font-size:1.3rem">${esc(q.q)}</span></div><div class="muted">${esc(q.qh)}</div>`, opts: q.o, a: q.a, en: true, review: `<span class="en">${esc(q.q)} ${esc(q.o[q.a])}</span>` }));
    runQuiz($('#kidsEx'), items, { section: 'read_kids', restart: startKids, back: reading, onDone: pct => { S.reading.kids = Math.max(S.reading.kids, pct); save(); } });
    $('#kidsEx').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------------------------------------------------------------- practice test
  function test() {
    app.innerHTML = `${head('📝', 'מבחן לדוגמה', 'בנוי כמו משימת ההערכה: צלילים, מילים, שאלה ותשובה, וקטע קריאה חדש. בכל פעם השאלות מתחלפות.')}
      <div class="card"><ul style="margin:0;padding-inline-start:20px"><li>🔊 6 שאלות צלילים: שומעים מילה ובוחרים צירוף</li><li>📖 8 שאלות מילים: תמונה, פירוש והשלמת משפט</li><li>💬 4 שאלות: מחברים שאלה לתשובה</li><li>📚 קטע קריאה עם 5 שאלות</li></ul>
      ${S.test ? `<p style="margin:10px 0 0">השיא שלך: <b>${S.test}%</b> ${stars(S.test)}</p>` : ''}
      <div class="row" style="margin-top:12px"><button class="btn btn-o" type="button" id="start">🚀 מתחילות!</button></div></div><div id="ex"></div>${footer}`;
    $('#start').onclick = startTest;
  }
  function startTest() {
    const all = J.SOUNDS.map(s => s.d), W = J.WORDS, T = J.TEST_TEXT;
    const items = [];
    pick(J.SOUND_TASKS, 6).forEach(t => { const opts = shuffle([t.a, ...pick(all, 3, x => x === t.a)]); items.push({ id: 's_' + t.w, prompt: `<div class="muted">חלק א׳ · צלילים</div><div class="emoji">${t.e}</div><div class="row" style="justify-content:center">${sayBtn(t.w)}<span class="big-word">${esc(t.b)}</span></div>`, opts, a: opts.indexOf(t.a), en: true, sayFirst: t.w, review: `<span class="en">${esc(t.w)}</span> (${t.a})` }); });
    pick(W, 4).forEach(w => { const opts = shuffle([w[0], ...pick(W, 3, x => x[0] === w[0] || x[2] === w[2]).map(x => x[0])]); items.push({ id: 'p_' + w[0], prompt: `<div class="muted">חלק ב׳ · מילים</div><div class="emoji">${w[2]}</div><div class="he-big">${esc(w[1])}</div>`, opts, a: opts.indexOf(w[0]), en: true, review: `${w[2]} <span class="en">${esc(w[0])}</span>` }); });
    pick(W, 2).forEach(w => { const opts = shuffle([w[1], ...pick(W, 3, x => x[0] === w[0]).map(x => x[1])]); items.push({ id: 'h_' + w[0], prompt: `<div class="muted">חלק ב׳ · מילים</div><div class="big-word">${esc(w[0])}</div>`, opts, a: opts.indexOf(w[1]), review: `<span class="en">${esc(w[0])}</span> = ${esc(w[1])}` }); });
    pick(J.FILL, 2).forEach(f => { const opts = shuffle([f[1], ...pick(W.map(w => w[0]), 3, x => x === f[1])]); items.push({ id: 'f_' + f[1], prompt: `<div class="muted">חלק ב׳ · השלמת משפט</div><div class="big-word" style="font-size:1.3rem">${esc(f[0]).replace('___', '_____')}</div>`, opts, a: opts.indexOf(f[1]), en: true, review: `<span class="en">${esc(f[0].replace('___', f[1]))}</span>` }); });
    const ans = J.QA.map(q => q.a);
    pick(J.QA, 4).forEach(q => { const opts = shuffle([q.a, ...pick(ans, 2, x => x === q.a)]); items.push({ id: 'q_' + q.q, prompt: `<div class="muted">חלק ג׳ · שאלה ותשובה</div><div class="big-word" style="font-size:1.3rem">${esc(q.q)}</div>`, opts, a: opts.indexOf(q.a), en: true, review: `<span class="en">${esc(q.q)} ${esc(q.a)}</span>` }); });
    const textHtml = `<div class="card" style="box-shadow:none;text-align:left;margin-bottom:10px"><b class="en">${esc(T.title)}</b>${T.lines.map(l => `<div class="en" style="font-size:1rem">${esc(l)}</div>`).join('')}</div>`;
    T.questions.forEach(q => items.push({ id: 'r_' + q.q, prompt: `<div class="muted">חלק ד׳ · קריאה</div>${textHtml}<div class="big-word" style="font-size:1.25rem">${esc(q.q)}</div>`, opts: q.o, a: q.a, en: true, review: `<span class="en">${esc(q.q)} ${esc(q.o[q.a])}</span>` }));
    $('.card', app).classList.add('hidden');
    runQuiz($('#ex'), items, { section: 'test', restart: startTest, back: test, onDone: pct => { S.test = Math.max(S.test, pct); save(); } });
  }

  // ---------------------------------------------------------------- memory game
  function game() {
    app.innerHTML = `${head('🎮', 'משחק זיכרון', 'הופכים שני קלפים. מצאי את המילה באנגלית ואת התמונה שלה!')}
      <div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="muted" id="moves">מהלכים: 0</span><span class="muted">${S.game ? `שיא: ${S.game} מהלכים` : ''}</span><button class="btn btn-s" type="button" id="new">🔀 משחק חדש</button></div>
      <div class="mem" id="mem"></div>${footer}`;
    const ws = pick(J.WORDS.filter(w => w[0].length < 11), 6);
    const cards = shuffle(ws.flatMap(w => [{ k: w[0], t: 'en', w }, { k: w[0], t: 'pic', w }]));
    let open = [], moves = 0, got = 0, lock = false;
    $('#mem').innerHTML = cards.map((c, i) => `<button class="mc" type="button" data-i="${i}" aria-label="קלף"><span class="in"><span class="f">?</span><span class="b">${c.t === 'en' ? `<span class="w">${esc(c.w[0])}</span>` : `<span><span class="e">${c.w[2]}</span><span style="font-size:.85rem">${esc(c.w[1])}</span></span>`}</span></span></button>`).join('');
    $$('.mc').forEach(b => b.onclick = () => {
      const c = cards[+b.dataset.i];
      if (lock || b.classList.contains('flip') || b.classList.contains('got')) return;
      b.classList.add('flip'); if (c.t === 'en') say(c.w[0]);
      open.push(b);
      if (open.length === 2) {
        moves++; $('#moves').textContent = 'מהלכים: ' + moves;
        const [a, d] = open.map(x => cards[+x.dataset.i]);
        if (a.k === d.k) { open.forEach(x => { x.classList.add('got'); x.classList.remove('flip'); }); open = []; got++; tone(true);
          if (got === ws.length) { confetti(); S.game = S.game ? Math.min(S.game, moves) : moves; save(); track('game_done', 'game', null, true, moves); setTimeout(() => { $('#moves').innerHTML = `🏆 ניצחת ב־${moves} מהלכים!`; }, 300); } }
        else { lock = true; setTimeout(() => { open.forEach(x => x.classList.remove('flip')); open = []; lock = false; }, 950); }
      }
    });
    $('#new').onclick = game;
  }

  // ---------------------------------------------------------------- start
  S = readLocal(STORAGE_KEY);
  route();
  window.JO_APP = {
    state: () => S,
    initPlatform() {
      if (!window.BP) return;
      BP.init({
        courseId: COURSE_ID, title: 'אנגלית · ג׳ואנה · JET 2 יחידה 1', storageKey: STORAGE_KEY,
        readGuestState: () => readLocal(STORAGE_KEY),
        hasProgress: st => !!st && (st.sounds || st.test || st.sentences || Object.keys((st.words || {}).known || {}).length),
        onReady: ({ mode, state, serverOk }) => { S = mode === 'user' ? Object.assign(blank(), (serverOk ? state : state || readLocal(BP.storageKey())) || {}) : readLocal(STORAGE_KEY); route(); },
        onLogout: () => { S = readLocal(STORAGE_KEY); route(); }
      });
    }
  };
})();
