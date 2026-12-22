(() => {
'use strict';
const T = window.T6, COURSE_ID = 'tanach6-yehoshua', KEY = 'tanach6-yehoshua-v1', TITLE = 'תנ״ך כיתה ו׳ · יהושע א, ב, ג, ו';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const app = $('#app'), CHS = ['1', '2', '3', '6'], CN = { 1: 'א׳', 2: 'ב׳', 3: 'ג׳', 6: 'ו׳' };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const he = n => { const t = ['', 'י', 'כ'], u = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט']; const s = n === 15 ? 'טו' : n === 16 ? 'טז' : t[Math.floor(n / 10)] + u[n % 10]; return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳'; };
const ref = (c, v) => `פרק ${CN[c]}, פסוק ${he(v)}`;
const strip = s => s.replace(/[\u05B0-\u05BD\u05BF-\u05C7:]/g, '');
const toks = (c, v) => T.TXT[c][v - 1].split(/(?<=[ \u05BE])/);
const clean = t => strip(t).replace(/[ \u05BE]/g, '');
function at(c, v, p) { const t = toks(c, v).map(clean), w = p.split(' '); for (let i = 0; i <= t.length - w.length; i++) if (w.every((x, k) => t[i + k] === x)) return [i, i + w.length]; return null; }
function say(c, v, p) { const r = at(c, v, p); return toks(c, v).slice(r[0], r[1]).join('').replace(/[\u05BE :]+$/, ''); }
const WID = T.W.map((w, i) => ({ i, c: String(w[0]), v: w[1], p: w[2], m: w[3], d: say(w[0], w[1], w[2]) }));

// ---------- state ----------
const blank = () => ({ best: {}, know: {}, test: 0, tests: 0 });
let S = blank();
const readLocal = k => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(k) || 'null') || {}); } catch (e) { return blank(); } };
function save() { try { localStorage.setItem(window.BP && BP.storageKey ? BP.storageKey() : KEY, JSON.stringify(S)); } catch (e) {} try { if (window.BP && BP.saveProgress) BP.saveProgress(S); } catch (e) {} }
const track = (...a) => { try { if (window.BP) BP.track(...a); } catch (e) {} };
const answer = (...a) => { try { if (window.BP) BP.trackAnswer(...a); } catch (e) {} };
function tone(ok) { try { const C = window.AudioContext || window.webkitAudioContext, x = tone.x || (tone.x = new C()), o = x.createOscillator(), g = x.createGain(); o.connect(g); g.connect(x.destination); o.frequency.value = ok ? 880 : 220; g.gain.setValueAtTime(.1, x.currentTime); g.gain.exponentialRampToValueAtTime(.001, x.currentTime + .25); o.start(); o.stop(x.currentTime + .26); } catch (e) {} }
function confetti() { const c = document.createElement('div'); c.className = 'confetti'; const k = ['#1D4E89', '#C2611C', '#0D9488', '#FACC15']; for (let i = 0; i < 50; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${k[i % 4]};animation-delay:${Math.random() * .5}s`; c.appendChild(s); } document.body.appendChild(c); setTimeout(() => c.remove(), 2400); }
const stars = p => { const n = p >= 90 ? 3 : p >= 70 ? 2 : p > 0 ? 1 : 0; return `<span class="stars" role="img" aria-label="${n} כוכבים מתוך 3">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`; };
const praise = p => p >= 90 ? 'מצוין, החומר יושב טוב! 🏆' : p >= 70 ? 'כל הכבוד, עוד סבב קטן ומושלם 💪' : p >= 50 ? 'יפה, כדאי לתרגל עוד סבב 🙂' : 'זה בסדר, חוזרים לסיפור ומנסים שוב 🌱';

// ---------- speech ----------
let voice = null;
const findVoice = () => { voice = window.speechSynthesis ? speechSynthesis.getVoices().find(v => /^(he|iw)/i.test(v.lang)) || null : null; document.body.classList.toggle('has-voice', !!voice); };
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice); }
function speak(t) { if (!voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/יְהוָה/g, 'אֲדֹנָי').replace(/\u05BE/g, ' ')); u.voice = voice; u.lang = 'he-IL'; u.rate = .85; speechSynthesis.speak(u); }
const hush = () => window.speechSynthesis && speechSynthesis.cancel();

// ---------- verses ----------
function verse(c, v) {
  const t = toks(c, v), marks = {}; WID.filter(w => w.c === String(c) && w.v === v).forEach(w => { const r = at(c, v, w.p); marks[r[0]] = [r[1], w.i]; });
  let h = ''; for (let i = 0; i < t.length;) { if (marks[i]) { const [e, id] = marks[i], s = t.slice(i, e).join(''), core = s.replace(/[\u05BE :]+$/, ''); h += `<button type="button" class="gw" data-w="${id}">${core}</button>${s.slice(core.length)}`; i = e; } else h += t[i++]; }
  return `<p class="v" id="v${c}-${v}"><b class="vn">${he(v)}</b><span>${h}</span><button type="button" class="spk" data-say="${c}-${v}" aria-label="הקראת פסוק ${he(v)}">🔊</button></p>`;
}
function openVerse(c, v) { const d = $('#dlg'); $('#dlg-b').innerHTML = `<h3>${ref(c, v)}</h3>${verse(c, v)}<p class="muted">לחיצה על מילה מודגשת מציגה פירוש.</p><div class="wm hidden" aria-live="polite"></div>`; d.showModal(); }
document.addEventListener('click', e => {
  const g = e.target.closest('.gw'), s = e.target.closest('[data-say]'), r = e.target.closest('[data-ref]');
  if (g) { const w = WID[g.dataset.w], inDlg = g.closest('dialog'), box = inDlg ? $('.wm', inDlg) : $('#pop'); $$('.gw.on').forEach(x => x.classList.remove('on')); g.classList.add('on'); box.innerHTML = `<b class="pas">${w.d}</b><span>${w.m}</span>`; box.classList.remove('hidden'); }
  else if (!e.target.closest('#pop')) { const p = $('#pop'); if (p) p.classList.add('hidden'); }
  if (s) { const [c, v] = s.dataset.say.split('-'); speak(T.TXT[c][v - 1]); }
  if (r) { const [c, v] = r.dataset.ref.split('-').map(Number); openVerse(c, v); }
});
const refBtn = (c, v) => `<button type="button" class="ref" data-ref="${c}-${v}">📖 ${ref(c, v)}</button>`;

// ---------- question makers ----------
const optsQ = (sec, id, q, right, wrong, why, c, v) => ({ sec, id, q, opts: shuffle([right, ...wrong]), right, why, c, v });
const mkQ = q => optsQ('ch' + q[0], 'q' + T.Q.indexOf(q), q[2], q[3], q[4], q[5], q[0], q[1]);
const mkW = w => { const o = shuffle(WID.filter(x => x.i !== w.i && x.m !== w.m)).sort((a, b) => (b.c === w.c) - (a.c === w.c)); const near = ['נמגו', 'וימס לבבנו', 'ותצפנו', 'ותטמנם', 'אל תערץ', 'ואל תחת', 'לא יתיצב', 'לא ארפך'];
  return optsQ('words', 'w' + w.i, `מה פירוש <b class="pas">${w.d}</b>?`, w.m, shuffle(o.filter(x => !(near.includes(w.p) && near.includes(x.p))).slice(0, 9)).slice(0, 3).map(x => x.m), `${w.d}: ${w.m}.`, +w.c, w.v); };
const mkWho = w => optsQ('who', 's' + T.WHO.indexOf(w), `מי אמר למי? <br><b class="pas">״${say(w[0], w[1], w[2])}״</b>`, w[3], shuffle([...new Set(T.WHO.map(x => x[3]))].filter(x => x !== w[3])).slice(0, 3), `${w[3]}.`, w[0], w[1]);
const mkFind = f => { const n = T.TXT[f[1]].length, p = shuffle(Array.from({ length: n }, (_, i) => i + 1).filter(x => x !== f[2] && !f[3].includes(x))).slice(0, 3); return optsQ('find', 'f' + T.FIND.indexOf(f), `פתחו את התנ״ך בפרק ${CN[f[1]]}. באיזה פסוק כתוב:<br><b>${f[0]}</b>?`, 'פסוק ' + he(f[2]), p.map(x => 'פסוק ' + he(x)), `התשובה היא פסוק ${he(f[2])}.`, f[1], f[2]); };
const SETS = {
  q1: ['שאלות על פרק א׳', '💪', () => T.Q.filter(q => q[0] === 1).map(mkQ)], q2: ['שאלות על פרק ב׳', '🧵', () => T.Q.filter(q => q[0] === 2).map(mkQ)],
  q3: ['שאלות על פרק ג׳', '🌊', () => T.Q.filter(q => q[0] === 3).map(mkQ)], q6: ['שאלות על פרק ו׳', '🎺', () => T.Q.filter(q => q[0] === 6).map(mkQ)],
  words: ['פירושי מילים', '🔤', () => WID.map(mkW)], who: ['מי אמר למי?', '💬', () => T.WHO.map(mkWho)], find: ['מוצאים את הפסוק', '🔎', () => T.FIND.map(mkFind)], order: ['מסדרים את הסיפור', '🧩', null]
};
CHS.forEach(c => { SETS['w' + c] = ['מילים מפרק ' + CN[c], '🔤', () => WID.filter(w => w.c === c).map(mkW)]; });
const setCard = k => `<a href="#p/${k}"><b>${SETS[k][1]} ${SETS[k][0]}</b><span>${stars(S.best[k] || 0)} ${S.best[k] ? 'השיא: ' + S.best[k] + '%' : 'עוד לא תרגלת'}</span></a>`;
const chPct = c => Math.round(((S.best['q' + c] || 0) + (S.best['w' + c] || 0)) / 2);

// one question; next(ok) is called when the learner moves on
function ask(box, it, next, label) {
  box.innerHTML = `<div class="q">${it.q}</div><div class="opts one">${it.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o}</button>`).join('')}</div><div aria-live="polite" class="fbx"></div>`;
  $$('.opt', box).forEach(b => b.onclick = () => {
    const val = it.opts[b.dataset.i], ok = val === it.right; tone(ok); answer(it.sec, it.id, val, ok, { prompt: it.q.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), correct_answer: it.right });
    $$('.opt', box).forEach(x => { x.disabled = true; if (it.opts[x.dataset.i] === it.right) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
    $('.fbx', box).innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✔ נכון!' : '✘ לא מדויק.'} ${it.why} ${refBtn(it.c, it.v)}</div><div class="ans"><button type="button" class="btn btn-p nx">${label || 'הבא ⬅'}</button></div>`;
    const n = $('.nx', box); n.onclick = () => next(ok); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}
function run(box, items, done) { let i = 0, good = 0; const miss = [];
  (function step() { if (i >= items.length) return done(Math.round(100 * good / items.length), good, miss);
    box.innerHTML = `<div class="ex"><div class="ex-top"><span>שאלה ${i + 1} מתוך ${items.length}</span><span>✔ ${good}</span></div><div class="bar"><i style="width:${100 * i / items.length}%"></i></div><div class="in"></div></div>`;
    ask($('.in', box), items[i], ok => { if (ok) good++; else miss.push(items[i]); i++; step(); }); })(); }
const missList = m => m.length ? `<div class="sol"><b class="h">כדאי לחזור על:</b>${m.map(x => `<div class="ms">${x.q.replace(/<br>/g, ' ')}<br><b>${x.right}</b> ${refBtn(x.c, x.v)}</div>`).join('')}</div>` : '';

// ---------- pages ----------
const foot = '<footer>תרגול לקראת מבחן בתנ״ך, כיתה ו׳ · ספר יהושע, פרקים א, ב, ג, ו</footer>';
const head = (ic, t, s) => `<h1>${ic} ${t}</h1><p class="lead">${s}</p>`;
function home() {
  const all = Math.round(CHS.reduce((a, c) => a + chPct(c), 0) / 4), known = Object.values(S.know).filter(Boolean).length;
  app.innerHTML = `<section class="hero"><h1>ספר יהושע</h1><p>חוזרים על הסיפורים, המילים והפסוקים הקשים, ומגיעים מוכנים למבחן.</p><div class="row"><span class="count"><b>${all}%</b> תרגול הפרקים</span><span class="count"><b>${known}/${WID.length}</b> מילים</span></div></section>
  <h2>ארבעת הפרקים</h2><div class="grid">${CHS.map(c => `<a class="card sec" href="#c${c}"><span class="ic c${c}">${T.CH[c].ic}</span><span><span class="t">פרק ${CN[c]}: ${T.CH[c].t}</span><br><span class="s">${T.CH[c].s}</span><br>${stars(chPct(c))}</span></a>`).join('')}</div>
  <h2>עוד דרכים להתכונן</h2><div class="sets"><a href="#words"><b>🔤 כרטיסיות מילים</b><span>${WID.length} מילים קשות מהפרקים</span></a><a href="#game"><b>🎺 חומות יריחו</b><span>שבע תשובות נכונות מפילות את החומה</span></a>${['who', 'find', 'order'].map(setCard).join('')}<a href="#test"><b>📝 מבחן לדוגמה</b><span>${S.tests ? 'השיא בחלק א׳: ' + S.test + '%' : 'שאלות סגורות ושאלות פתוחות'}</span></a></div>${foot}`;
}
function chapter(c) {
  const C = T.CH[c]; app.innerHTML = `${head(C.ic, `פרק ${CN[c]}: ${C.t}`, C.s)}
  <h2>הסיפור</h2><ol class="story">${C.story.map(s => `<li class="card"><b>${s[0]}</b><p>${s[1]}</p><span class="muted">${/עד|,/.test(s[2]) ? 'פסוקים' : 'פסוק'} ${s[2]}</span></li>`).join('')}</ol>
  <div class="rule"><b>${C.tip[0]}.</b> ${C.tip[1]}</div>
  <h2>פסוקים קשים במילים פשוטות</h2>${C.hard.map(([v, x]) => `<div class="card hv">${verse(c, v)}<details><summary>מה זה אומר?</summary><p>${x}</p></details></div>`).join('')}
  <h2>הפרק המלא</h2><details class="learn"><summary>📜 קריאת פרק ${CN[c]} עם פירושים</summary><div class="body"><p class="muted">לחצו על מילה מודגשת כדי לראות פירוש.</p>${T.TXT[c].map((_, i) => verse(c, i + 1)).join('')}</div></details>
  <h2>עכשיו מתרגלים</h2><div class="sets">${setCard('q' + c)}${setCard('w' + c)}<a href="#p/order/${c}"><b>🧩 מסדרים את הסיפור</b><span>לפי סדר הפסוקים</span></a></div>${foot}`;
}
function words() {
  let f = 'all', i = 0, flip = false, list = [];
  const pick = () => { list = shuffle(WID.filter(w => f === 'all' || (f === 'new' ? !S.know[w.i] : w.c === f))); i = 0; flip = false; };
  app.innerHTML = `${head('🔤', 'כרטיסיות מילים', 'חושבים על הפירוש, הופכים ובודקים.')}<div class="row chips">${[['all', 'הכול'], ...CHS.map(c => [c, 'פרק ' + CN[c]]), ['new', 'רק מה שלא ידעתי']].map(([k, t]) => `<button type="button" class="chip" data-f="${k}">${t}</button>`).join('')}</div><div id="fc"></div><p><a class="btn btn-s" href="#p/words">לתרגול פירושי מילים ⬅</a></p>${foot}`;
  function draw() { $$('.chip').forEach(b => { b.classList.toggle('on', b.dataset.f === f); b.setAttribute('aria-pressed', b.dataset.f === f); });
    if (!list.length) { $('#fc').innerHTML = '<div class="ex done-box"><p class="q">כל המילים כאן כבר מוכרות 🏆</p></div>'; return; }
    const w = list[i % list.length];
    $('#fc').innerHTML = `<button type="button" class="fcard ${flip ? 'back' : ''}"><span class="muted">${ref(w.c, w.v)}</span><b class="${flip ? '' : 'pas'}">${flip ? w.m : w.d}</b><span class="muted">${flip ? w.d : 'לחצו כדי להפוך'}</span></button><div class="row mid"><button type="button" class="btn btn-g" data-k="0">עוד לא יודע/ת</button><button type="button" class="btn btn-p" data-k="1">ידעתי ✔</button></div><p class="muted mid">${i % list.length + 1} מתוך ${list.length}</p>`;
    $('.fcard').onclick = () => { flip = !flip; draw(); $('.fcard').focus(); };
    $$('#fc [data-k]').forEach(b => b.onclick = () => { const ok = b.dataset.k === '1'; S.know[w.i] = ok; save(); track('card', 'words', 'w' + w.i, ok); flip = false; if (f === 'new' && ok) list.splice(i % list.length, 1); else i++; draw(); }); }
  $$('.chip').forEach(b => b.onclick = () => { f = b.dataset.f; pick(); draw(); }); pick(); draw();
}
function practice(k, c) {
  if (k === 'order') return order(c); if (!SETS[k]) return home();
  const start = () => { app.innerHTML = `${head(SETS[k][1], SETS[k][0], k === 'find' ? 'כמו במבחן: מחפשים בתנ״ך פתוח, בלי פירושים.' : 'אחרי כל תשובה יש הסבר והפניה לפסוק.')}<div id="run"></div>${foot}`;
    run($('#run'), shuffle(SETS[k][2]()).slice(0, 10), (p, g, m) => { S.best[k] = Math.max(S.best[k] || 0, p); save(); track('set_done', k, null, null, p); if (p >= 70) confetti(); const back = /^[qw]\d$/.test(k) ? '#c' + k[1] : '#home';
      $('#run').innerHTML = `<div class="ex done-box"><div class="score">${p}%</div>${stars(p)}<p class="q">${praise(p)}</p>${missList(m)}<div class="ans"><button type="button" class="btn btn-p" id="again">סבב חדש</button><a class="btn btn-g" href="${back}">חזרה</a></div></div>`; $('#again').onclick = start; window.scrollTo(0, 0); }); }; start();
}
function order(c0) {
  const queue = c0 && T.ORD[c0] ? [c0] : shuffle(CHS); let n = 0, slips = 0, total = 0;
  (function round() { const c = queue[n], right = T.ORD[c]; let k = 0;
    app.innerHTML = `${head('🧩', 'מסדרים את הסיפור', `פרק ${CN[c]}: לחצו על האירועים לפי הסדר, מהראשון לאחרון.`)}<div class="ex"><ol class="done-l"></ol><div class="opts one">${shuffle(right).map(x => `<button type="button" class="opt">${x}</button>`).join('')}</div><div aria-live="polite" class="fbx"></div></div>${foot}`;
    $$('.opt').forEach(b => b.onclick = () => { const ok = b.textContent === right[k]; tone(ok); total++;
      if (!ok) { slips++; b.classList.add('no'); $('.fbx').innerHTML = '<div class="fb no">עוד לא. מה קרה לפני כן?</div>'; setTimeout(() => b.classList.remove('no'), 700); return; }
      k++; $('.fbx').innerHTML = ''; const li = document.createElement('li'); li.textContent = b.textContent; $('.done-l').appendChild(li); b.remove();
      if (k === right.length) { n++; const last = n >= queue.length; if (last) { const p = Math.round(100 * (total - slips) / total); S.best.order = Math.max(S.best.order || 0, p); save(); track('set_done', 'order', null, null, p); if (p >= 70) confetti(); }
        $('.fbx').innerHTML = `<div class="fb ok">✔ זה הסדר הנכון!</div><div class="ans">${last ? '<a class="btn btn-p" href="#home">סיימתי</a>' : '<button type="button" class="btn btn-p" id="nx">לפרק הבא ⬅</button>'}</div>`; if (!last) $('#nx').onclick = () => { round(); window.scrollTo(0, 0); }; } }); })();
}
// ---------- Jericho game ----------
function cityW(laps, down) { let b = ''; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const x = 95 + i * 24 - (r % 2) * 6, y = 128 - r * 17; b += `<rect class="bk" style="--dx:${(i - 4) * 9}px;--r:${(i * 37 % 50) - 25}deg;--dy:${r * 17 + 8}px" x="${x}" y="${y}" width="22" height="15" rx="2"/>`; }
  const w = down ? '' : '<rect x="150" y="82" width="16" height="20" rx="2" fill="#3B2A1A"/><path d="M158 100v22" stroke="#DC2626" stroke-width="3"/>';
  return `<svg class="city ${down ? 'down' : ''}" viewBox="0 0 400 190" role="img" aria-label="${down ? 'חומות יריחו נפלו' : `הקפה ${laps} מתוך 7`}"><ellipse cx="200" cy="140" rx="185" ry="40" fill="#EAD9B8"/><ellipse cx="200" cy="140" rx="165" ry="32" fill="none" stroke="#C9AE7C" stroke-width="3" stroke-dasharray="6 7"/><g fill="#B99B6B"><rect x="150" y="50" width="30" height="80"/><rect x="195" y="38" width="36" height="92"/><rect x="245" y="58" width="26" height="72"/></g><g fill="#D9A45B" stroke="#8A5A24" stroke-width="1.5">${b}</g>${w}<g class="ark" style="--a:${laps}"><text x="200" y="182" text-anchor="middle" font-size="24">🎺</text></g></svg>`; }
function game() {
  const pool = shuffle([...T.Q.map(q => () => mkQ(q)), ...shuffle(WID).slice(0, 14).map(w => () => mkW(w)), ...T.WHO.map(w => () => mkWho(w))]); let laps = 0, hearts = 3, n = 0;
  function frame() { app.innerHTML = `${head('🎺', 'חומות יריחו', 'כל תשובה נכונה היא הקפה. אחרי שבע הקפות החומה נופלת.')}<div class="ex"><div class="ex-top"><span>הקפה ${laps} מתוך 7</span><span role="img" aria-label="נשארו ${hearts} לבבות">${'❤️'.repeat(hearts)}${'🤍'.repeat(3 - hearts)}</span></div>${cityW(laps, laps >= 7)}<div class="in"></div></div>${foot}`; }
  const end = win => { frame(); track('game_done', 'game', null, win, laps); if (win) { S.best.game = 100; save(); confetti(); } $('.in').innerHTML = `<div class="done-box"><p class="q">${win ? 'החומה נפלה! ענית נכון שבע פעמים 🏆' : 'נגמרו הלבבות. הגעת להקפה ' + laps + '.'}</p><div class="ans"><button type="button" class="btn btn-p" id="again">משחק חדש</button><a class="btn btn-g" href="#home">חזרה</a></div></div>`; $('#again').onclick = game; };
  (function step() { frame(); ask($('.in'), pool[n++ % pool.length](), ok => { if (ok) laps++; else hearts--; if (laps >= 7) end(true); else if (!hearts) end(false); else step(); }, 'ממשיכים ⬅'); })();
}
// ---------- sample test ----------
function test() {
  app.innerHTML = `${head('📝', 'מבחן לדוגמה', 'פותרים עם ספר תנ״ך פתוח, בלי פירושים. מומלץ להקדיש כ־45 דקות לחלק ב׳.')}
  <div class="sets noprint"><a href="#test/a"><b>חלק א׳: 16 שאלות סגורות</b><span>${S.tests ? 'השיא: ' + S.test + '%' : 'השאלות מתחלפות בכל פעם'}</span></a><a href="#test/b"><b>חלק ב׳: 10 שאלות פתוחות</b><span>100 נקודות, עם תשובות לדוגמה ואפשרות להדפיס</span></a></div>
  <div class="rule noprint"><b>איך עונים על שאלה פתוחה?</b> מוצאים את הפסוק, עונים במשפט מלא ומוסיפים ציטוט קצר כהוכחה.</div>${foot}`;
}
function testA() {
  const p = CHS.flatMap(c => shuffle(T.Q.filter(q => q[0] === +c)).slice(0, 2).map(mkQ)), w = CHS.map(c => mkW(shuffle(WID.filter(x => x.c === c))[0]));
  app.innerHTML = `${head('📝', 'מבחן לדוגמה, חלק א׳', 'הבנת הסיפור, פירושי מילים, דוברים ואיתור פסוקים.')}<div id="run"></div>${foot}`;
  run($('#run'), [...p, ...w, ...shuffle(T.WHO).slice(0, 2).map(mkWho), ...shuffle(T.FIND).slice(0, 2).map(mkFind)], (pc, g, m) => { S.test = Math.max(S.test, pc); S.tests++; save(); track('test_done', 'test', null, null, pc); if (pc >= 70) confetti(); $('#run').innerHTML = `<div class="ex done-box"><div class="score">${pc}%</div>${stars(pc)}<p class="q">${praise(pc)}</p>${missList(m)}<div class="ans"><a class="btn btn-p" href="#test/b">לחלק ב׳ ⬅</a><a class="btn btn-g" href="#test">חזרה</a></div></div>`; window.scrollTo(0, 0); });
}
function testB() {
  app.innerHTML = `${head('📝', 'מבחן לדוגמה, חלק ב׳', 'ספר יהושע, פרקים א, ב, ג, ו. סך הכול 100 נקודות. כותבים במחברת.')}<p class="noprint"><button type="button" class="btn btn-s" id="pr">🖨️ הדפסת השאלות</button></p>
  ${T.OPEN.map((o, i) => `<div class="card oq"><b>${i + 1}. ${o[3]}</b><p class="muted">פרק ${CN[o[0]]}, ${/עד|,/.test(o[1]) ? 'פסוקים' : 'פסוק'} ${o[1]} (${o[2]} נקודות)</p><div class="lines" aria-hidden="true"></div><details class="noprint"><summary>תשובה לדוגמה</summary><p>${o[4]}</p></details></div>`).join('')}
  <p class="muted noprint">התשובות הן דוגמה. גם ניסוח אחר יכול להיות נכון, אם הוא מתאים לכתוב.</p>${foot}`; $('#pr').onclick = () => window.print();
}
function parents() {
  const L = [['משרד החינוך: שיעור מוקלט לכיתה ו׳, יהושע פרק ו׳', 'https://pop.education.gov.il/sherutey-tiksuv-bachinuch/vod-broadcasts/no-date-records/bible1-6th-grade-3/'], ['משרד החינוך: כיבוש יריחו, הסבר וחומרים', 'https://pop.education.gov.il/tchumey_daat/tanach_mamlachti/yesodi/noseem_nilmadim/kibush-yeriho-mapala-baai/'], ['כאן לומדים: מבחן לכיתה ו׳ על פרק א׳, עם תשובות', 'https://www.kanlomdim.co.il/assets/files/%D7%9E%D7%91%D7%97%D7%9F%20%D7%91%D7%AA%D7%A0%D7%9A%20%D7%9C%D7%9B%D7%99%D7%AA%D7%94%20%D7%95%20%D7%99%D7%94%D7%95%D7%A9%D7%A2%20%D7%A4%D7%A8%D7%A7%20%D7%90.pdf'], ['דעת: המרגלים ביריחו, שאלות ודיון על פרק ב׳', 'https://www.daat.ac.il/yehoshua/madrich/mad5.htm'], ['דעת: מבחן על פרקים א׳ עד ה׳ (קובץ Word)', 'https://www.daat.ac.il/daat/dapey/dapim/koz_yehoshua1-5.doc'], ['דעת: שאלות חזרה על פרק ו׳ (קובץ Word)', 'https://www.daat.ac.il/DAAT/dapey/dapim/lev_yehoshua6_chazara.doc']];
  app.innerHTML = `${head('📋', 'להורים', 'מה לומדים, באיזה סדר, ואיפה יש עוד תרגול.')}<h2>תוכנית חזרה, כ־30 דקות ביום</h2><div class="plan"><div><b>יום 1</b>פרק א׳: סיפור, פסוקים קשים ושאלות</div><div><b>יום 2</b>פרק ב׳: סיפור, מילים ו"מי אמר למי"</div><div><b>יום 3</b>פרק ג׳: סיפור, וההשוואה לים סוף</div><div><b>יום 4</b>פרק ו׳: סיפור, מילים ומשחק החומות</div><div><b>יום 5</b>איתור פסוקים בתנ״ך ומבחן לדוגמה</div></div>
  <h2>טיפים</h2><div class="card"><ul class="tl"><li>במבחן יש תנ״ך מלא בלי פירושים. כדאי לתרגל עם אותו ספר, ולהתרגל למצוא פסוק מהר.</li><li>בשאלה פתוחה: תשובה במשפט מלא, ואז ציטוט קצר מהפסוק.</li><li>האתר נכתב לפי נוסח הפרקים. אם המורה לימדה פירוש אחר, המחברת קובעת.</li><li>בפרקים ב׳ ו־ו׳ מופיעה המילה "זונה" בתיאור של רחב. היא מופיעה בפסוקים, ולא מוסברת באתר.</li></ul></div>
  <h2>עוד חומרים ברשת</h2><div class="card"><ul class="tl">${L.map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul></div>${foot}`;
}
function route() {
  hush(); const [a, b, c] = (location.hash || '#home').slice(1).split('/'); const d = $('#dlg'); if (d.open) d.close(); $('#pop').classList.add('hidden');
  $$('#tabs a').forEach(x => { const on = x.getAttribute('href') === '#' + (a === 'p' && /^[qw]\d$/.test(b) ? 'c' + b[1] : a === 'p' ? (b === 'words' ? 'words' : 'home') : a); x.classList.toggle('on', on); on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); if (on) x.scrollIntoView({ inline: 'center', block: 'nearest' }); });
  if (/^c[1236]$/.test(a)) chapter(a[1]); else if (a === 'p') practice(b, c); else if (a === 'test') (b === 'a' ? testA : b === 'b' ? testB : test)(); else ({ home, words, game, parents }[a] || home)();
  window.scrollTo(0, 0); track('view', a + (b ? '/' + b : ''));
}
addEventListener('hashchange', route); S = readLocal(KEY); route();
window.T6_APP = { initPlatform() { if (!window.BP || !BP.init) return; BP.init({ courseId: COURSE_ID, title: TITLE, storageKey: KEY, readGuestState: () => readLocal(KEY), hasProgress: s => !!s && (s.tests || Object.keys(s.best || {}).length || Object.keys(s.know || {}).length),
  onReady: ({ mode, state, serverOk }) => { S = mode === 'user' ? Object.assign(blank(), (serverOk ? state : state || readLocal(BP.storageKey())) || {}) : readLocal(KEY); route(); }, onLogout: () => { S = readLocal(KEY); route(); } }); } };
})();
