/* Grade 6 math · mid-year test practice (20.12.2026) · app
   Topics follow the teachers' list. All exercises are generated, every answer has a worked solution.
   Math is written left to right inside the Hebrew page (class .m). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const one = a => a[Math.floor(Math.random() * a.length)];
  const COURSE_ID = 'math6-midyear', STORAGE_KEY = 'math6-midyear-v1', EXAM = '2026-12-20';

  // ---------------------------------------------------------------- math formatting
  const nf = n => Number(n).toLocaleString('en-US');
  const m = s => `<span class="m" dir="ltr">${s}</span>`;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const R = (n, d) => { const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const MX = (w, n, d) => `<span class="mx" dir="ltr">${w ? `<b>${w}</b>` : ''}${fr(n, d)}</span>`;
  function F(n, d) { // final form: reduced, whole part out
    const r = R(n, d);
    if (r.d === 1) return m(nf(r.n));
    const w = Math.floor(r.n / r.d), k = r.n % r.d;
    return MX(w, k, r.d);
  }
  const isFinal = (n, d) => n < d && gcd(n, d) === 1;
  // exact decimals: value = int / 10^p
  function ds(int, p) { if (!p) return String(int); let s = (int / Math.pow(10, p)).toFixed(p); s = s.replace(/0+$/, '').replace(/\.$/, ''); return s; }
  const padDec = (s, k) => { const [w, f = ''] = s.split('.'); return w + '.' + (f + '000').slice(0, k); };
  const sg = s => s === '<' ? '&lt;' : s === '>' ? '&gt;' : s;
  const nameOf = { 1: 'עשיריות', 2: 'מאיות', 3: 'אלפיות' };

  // ---------------------------------------------------------------- state
  const blank = () => ({ best: {}, test: 0, tests: 0 });
  let S = blank();
  function readLocal(key) { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(key) || 'null') || {}); } catch (e) { return blank(); } }
  function save() {
    const key = window.BP && BP.storageKey ? BP.storageKey() : STORAGE_KEY;
    try { localStorage.setItem(key, JSON.stringify(S)); } catch (e) {}
    try { if (window.BP && BP.saveProgress) BP.saveProgress(S); } catch (e) {}
  }
  const track = (type, section, item, correct, score) => { try { if (window.BP) BP.track(type, section, item, correct, score); } catch (e) {} };
  const answer = (section, item, value, correct) => { try { if (window.BP) BP.trackAnswer(section, item, value, correct); } catch (e) {} };

  function confetti() {
    const c = document.createElement('div'); c.className = 'confetti';
    const cols = ['#4F46E5', '#EA580C', '#0D9488', '#FACC15', '#DB2777', '#22C55E'];
    for (let i = 0; i < 60; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cols[i % cols.length]; s.style.animationDelay = Math.random() * 0.5 + 's'; c.appendChild(s); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 2400);
  }
  function tone(ok) {
    try { const C = window.AudioContext || window.webkitAudioContext; const ctx = new C(); const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination);
      o.frequency.value = ok ? 880 : 220; g.gain.setValueAtTime(0.12, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25); o.start(); o.stop(ctx.currentTime + 0.26); } catch (e) {}
  }
  const stars = pct => { const n = pct >= 90 ? 3 : pct >= 70 ? 2 : pct > 0 ? 1 : 0; return `<span class="stars" aria-label="${n} כוכבים">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`; };
  const praise = pct => pct >= 90 ? 'מדהים! מוכנים למבחן! 🏆' : pct >= 70 ? 'כל הכבוד! עוד קצת ומושלם 💪' : pct >= 50 ? 'יפה! כדאי לתרגל עוד סבב 🙂' : 'זה בסדר, מתרגלים ומשתפרים! 🌱';
  const ol = steps => `<ol class="steps">${steps.map(s => `<li>${s}</li>`).join('')}</ol>`;

  // question helpers
  const Q = (q, kind, ans, sol, extra) => Object.assign({ q, kind, ans, sol }, extra || {});
  function choice(q, right, wrongs, sol, extra) {
    const opts = shuffle([right].concat(wrongs));
    return Object.assign({ q, kind: 'choice', opts, ans: opts.indexOf(right), sol }, extra || {});
  }
  const fixedChoice = (q, opts, ans, sol, extra) => Object.assign({ q, kind: 'choice', opts, ans, sol }, extra || {});

  // ================================================================= generators
  // ---------------- natural numbers
  function gOps() {
    let e, v, st;
    switch (rnd(1, 8)) {
      case 1: { const a = rnd(10, 80), b = rnd(2, 9), c = rnd(3, 12); v = a + b * c; e = `${a} + ${b} × ${c}`; st = [`קודם כפל: ${m(`${b} × ${c} = ${b * c}`)}`, `אחר כך חיבור: ${m(`${a} + ${b * c} = ${v}`)}`]; break; }
      case 2: { const a = rnd(2, 15), b = rnd(2, 15), c = rnd(2, 9); v = (a + b) * c; e = `(${a} + ${b}) × ${c}`; st = [`קודם סוגריים: ${m(`${a} + ${b} = ${a + b}`)}`, `אחר כך כפל: ${m(`${a + b} × ${c} = ${v}`)}`]; break; }
      case 3: { const b = rnd(2, 9), c = rnd(3, 9), a = b * c + rnd(5, 60); v = a - b * c; e = `${a} − ${b} × ${c}`; st = [`קודם כפל: ${m(`${b} × ${c} = ${b * c}`)}`, `אחר כך חיסור: ${m(`${a} − ${b * c} = ${v}`)}`]; break; }
      case 4: { const a = rnd(2, 9), b = rnd(3, 12), d = rnd(2, 9), q = rnd(2, 9), c = d * q; v = a * b + q; e = `${a} × ${b} + ${c} : ${d}`; st = [`כפל וחילוק לפני חיבור: ${m(`${a} × ${b} = ${a * b}`)} וגם ${m(`${c} : ${d} = ${q}`)}`, `חיבור: ${m(`${a * b} + ${q} = ${v}`)}`]; break; }
      case 5: { const b = rnd(1, 9), c = rnd(1, 9), s = b + c, q = rnd(2, 12), a = s * q; v = q; e = `${a} : (${b} + ${c})`; st = [`קודם סוגריים: ${m(`${b} + ${c} = ${s}`)}`, `אחר כך חילוק: ${m(`${a} : ${s} = ${q}`)}`]; break; }
      case 6: { const b = rnd(2, 20), df = rnd(2, 9), a = b + df, c = rnd(2, 9), d = rnd(1, df * c - 1); v = df * c - d; e = `(${a} − ${b}) × ${c} − ${d}`; st = [`סוגריים: ${m(`${a} − ${b} = ${df}`)}`, `כפל: ${m(`${df} × ${c} = ${df * c}`)}`, `חיסור: ${m(`${df * c} − ${d} = ${v}`)}`]; break; }
      case 7: { const c = rnd(2, 9), q = rnd(2, 9), b = c * q, a = q + rnd(5, 50), d = rnd(1, 20); v = a - q + d; e = `${a} − ${b} : ${c} + ${d}`; st = [`קודם חילוק: ${m(`${b} : ${c} = ${q}`)}`, `חיבור וחיסור משמאל לימין: ${m(`${a} − ${q} = ${a - q}`)}`, `${m(`${a - q} + ${d} = ${v}`)}`]; break; }
      default: { const b = rnd(2, 4), k = rnd(2, 4), c = rnd(1, 6), inner = c + b * k, q = rnd(3, 25), y = rnd(2, 5), X = inner * q; v = q * y; e = `${X} : (${c} + ${b} × ${k}) × ${y}`; st = [`בתוך הסוגריים קודם כפל: ${m(`${b} × ${k} = ${b * k}`)}, ואז ${m(`${c} + ${b * k} = ${inner}`)}`, `כפל וחילוק משמאל לימין: ${m(`${X} : ${inner} = ${q}`)}`, `${m(`${q} × ${y} = ${v}`)}`]; }
    }
    return Q(`פתרו: ${m(e + ' =')}`, 'int', v, ol(st));
  }
  function gSub() {
    if (Math.random() < .3) { const a = rnd(10000, 90000), b = rnd(1000, 9000); const v = a + b; return Q(`פתרו: ${m(`${nf(a)} + ${nf(b)} =`)}`, 'int', v, ol([`מחברים במאונך מהאחדות, ושומרים על ערך המקום.`, `${m(`${nf(a)} + ${nf(b)} = ${nf(v)}`)}`])); }
    const a = rnd(20000, 99999), b = rnd(1000, a - 1000), v = a - b;
    return Q(`פתרו: ${m(`${nf(a)} − ${nf(b)} =`)}`, 'int', v, ol([`מחסרים במאונך ומתחילים מהאחדות. אם הספרה למעלה קטנה, פורטים מהספרה שמשמאל.`, `${m(`${nf(a)} − ${nf(b)} = ${nf(v)}`)}`, `בדיקה בחיבור: ${m(`${nf(v)} + ${nf(b)} = ${nf(a)}`)} ✔`]));
  }
  function gMul() {
    const t = rnd(1, 4);
    if (t === 1 || t === 2) {
      const a = t === 1 ? rnd(12, 99) : rnd(102, 999), b = rnd(12, t === 1 ? 99 : 49), tens = Math.floor(b / 10) * 10, u = b % 10, v = a * b;
      return Q(`פתרו: ${m(`${a} × ${b} =`)}`, 'int', v, ol([`מפרקים את ${m(b)} לעשרות ואחדות: ${m(`${a} × ${tens} + ${a} × ${u}`)}`, `${m(`${nf(a * tens)} + ${nf(a * u)} = ${nf(v)}`)}`]));
    }
    if (t === 3) { const a = rnd(2, 9), b = rnd(2, 9), za = rnd(2, 3), zb = 1, A = a * Math.pow(10, za), B = b * 10, v = A * B;
      return Q(`פתרו: ${m(`${nf(A)} × ${B} =`)}`, 'int', v, ol([`כופלים את הספרות: ${m(`${a} × ${b} = ${a * b}`)}`, `מוסיפים את כל האפסים (${za + zb} אפסים): ${m(nf(v))}`])); }
    const a = rnd(11, 19), b = rnd(2, 9), A = a * 100, B = b * 100, v = A * B;
    return Q(`פתרו: ${m(`${nf(A)} × ${B} =`)}`, 'int', v, ol([`${m(`${a} × ${b} = ${a * b}`)}`, `מוסיפים 4 אפסים: ${m(nf(v))}`]));
  }
  function longDiv(a, d) {
    const s = String(a), st = []; let cur = 0, started = false;
    for (const ch of s) { cur = cur * 10 + +ch; if (!started && cur < d) continue; started = true; const q = Math.floor(cur / d); st.push(`${m(`${cur} : ${d} = ${q}`)}${cur % d ? `, נשאר ${m(cur % d)}` : ''}`); cur = cur % d; }
    return st;
  }
  function gDiv() {
    const two = Math.random() < .3, d = two ? rnd(11, 25) : rnd(3, 9), q = two ? rnd(12, 60) : rnd(102, 999), a = d * q;
    return Q(`פתרו: ${m(`${nf(a)} : ${d} =`)}`, 'int', q, `חילוק ארוך, ספרה אחרי ספרה:${ol(longDiv(a, d))}בדיקה בכפל: ${m(`${q} × ${d} = ${nf(a)}`)} ✔`);
  }
  function gUnk() {
    const B = '<span class="blank"></span>';
    switch (rnd(1, 7)) {
      case 1: { const b = rnd(1000, 5000), c = rnd(1000, 9000); return Q(`השלימו: ${m(`${B} − ${nf(b)} = ${nf(c)}`)}`, 'int', b + c, `המספר החסר הוא המחוסר. מוצאים אותו בחיבור: ${m(`${nf(c)} + ${nf(b)} = ${nf(b + c)}`)}`); }
      case 2: { const a = rnd(1000, 5000), x = rnd(1000, 9000); return Q(`השלימו: ${m(`${nf(a)} + ${B} = ${nf(a + x)}`)}`, 'int', x, `מוצאים מחובר חסר בחיסור: ${m(`${nf(a + x)} − ${nf(a)} = ${nf(x)}`)}`); }
      case 3: { const b = rnd(3, 9), x = rnd(102, 999); return Q(`השלימו: ${m(`${B} × ${b} = ${nf(x * b)}`)}`, 'int', x, `מוצאים גורם חסר בחילוק: ${m(`${nf(x * b)} : ${b} = ${x}`)}`); }
      case 4: { const a = rnd(12, 40), c = a + rnd(5, 30), b = rnd(11, 49); return Q(`השלימו בלי לחשב את כל התרגיל: ${m(`${a} × ${b} = ${b} × ${c} − ${B} × ${b}`)}`, 'int', c - a, ol([`בשני הצדדים יש את הגורם ${m(b)}. לפי חוק הפילוג: ${m(`${b} × ${c} − ${B} × ${b} = ${b} × (${c} − ${B})`)}`, `צריך ש־${m(`${c} − ${B} = ${a}`)}, ולכן ${m(`${B} = ${c - a}`)}`])); }
      case 5: { const a = rnd(11, 25), b = rnd(30, 80), c = rnd(10, 40); return Q(`השלימו בלי לחשב את כל התרגיל: ${m(`${a} × ${b} = ${B} × ${a} − ${a} × ${c}`)}`, 'int', b + c, ol([`לפי חוק הפילוג: ${m(`${B} × ${a} − ${a} × ${c} = ${a} × (${B} − ${c})`)}`, `צריך ש־${m(`${B} − ${c} = ${b}`)}, ולכן ${m(`${B} = ${b + c}`)}`])); }
      case 6: { const x = rnd(1, 6), r = rnd(1, 6), q = rnd(2, 6), s = rnd(5, 40), p = s + q * (r + x); return Q(`השלימו: ${m(`${p} − ${q} × (${r} + ${B}) = ${s}`)}`, 'int', x, ol([`מה מחסרים מ־${m(p)} כדי לקבל ${m(s)}? ${m(`${p} − ${s} = ${p - s}`)}`, `לכן ${m(`${q} × (${r} + ${B}) = ${p - s}`)}, כלומר ${m(`${r} + ${B} = ${(p - s) / q}`)}`, `${m(`${B} = ${x}`)}`])); }
      default: { const a = rnd(200, 800), b = rnd(100, 300), c = rnd(100, 300); return Q(`השלימו: ${m(`${a} + ${b} = ${B} + ${c}`)}`, 'int', a + b - c, ol([`צד שמאל: ${m(`${a} + ${b} = ${a + b}`)}`, `${m(`${a + b} − ${c} = ${a + b - c}`)}`])); }
    }
  }
  function exprOf(v) { // an expression whose value is v (v > 2)
    const fs = [2, 3, 4, 5, 6, 7, 8, 9].filter(f => v % f === 0 && v / f > 1);
    if (fs.length && Math.random() < .6) { const f = one(fs); return `${v / f} × ${f}`; }
    if (Math.random() < .5) { const k = rnd(1, Math.max(1, Math.min(40, v - 1))); return `${v - k} + ${k}`; }
    const k = rnd(1, 30); return `${v + k} − ${k}`;
  }
  function gCmp() {
    const v1 = rnd(20, 400), r = Math.random(), v2 = r < .34 ? v1 : v1 + (Math.random() < .5 ? -1 : 1) * rnd(1, 12);
    const e1 = exprOf(v1), e2 = exprOf(v2), sign = v1 < v2 ? '<' : v1 > v2 ? '>' : '=';
    return fixedChoice(`בחרו את הסימן המתאים: ${m(`${e1} ⬜ ${e2}`)}`, ['&lt;', '&gt;', '='].map(s => m(s)), ['<', '>', '='].indexOf(sign),
      `מחשבים כל צד: ${m(`${e1} = ${v1}`)} ו־${m(`${e2} = ${v2}`)}. לכן: ${m(`${e1} ${sg(sign)} ${e2}`)}`, { four: true });
  }
  function gIneq() {
    const B = '<span class="blank"></span>';
    const t = rnd(1, 4);
    if (t === 1) { const b = rnd(3, 9), c = rnd(20, 90); const x = Math.floor((c - 1) / b); return Q(`מהו המספר השלם <b>הגדול ביותר</b> שאפשר לכתוב במקום החסר? ${m(`${B} × ${b} &lt; ${c}`)}`, 'int', x, ol([`${m(`${x} × ${b} = ${x * b}`)}, וזה קטן מ־${m(c)} ✔`, `${m(`${x + 1} × ${b} = ${(x + 1) * b}`)}, וזה כבר לא קטן מ־${m(c)} ✘`])); }
    if (t === 2) { const b = rnd(3, 9), c = rnd(20, 90); const x = Math.floor(c / b) + 1; return Q(`מהו המספר השלם <b>הקטן ביותר</b> שאפשר לכתוב במקום החסר? ${m(`${B} × ${b} &gt; ${c}`)}`, 'int', x, ol([`${m(`${x - 1} × ${b} = ${(x - 1) * b}`)}, וזה לא גדול מ־${m(c)} ✘`, `${m(`${x} × ${b} = ${x * b}`)}, וזה גדול מ־${m(c)} ✔`])); }
    if (t === 3) { const a = rnd(11, 95), b = rnd(11, 95), s = a + b; return Q(`פתרו את המשוואה: ${m(`${ds(a, 1)} + ${B} = ${ds(s, 1)}`)}`, 'dec', s / 10 - a / 10, `מחובר חסר מוצאים בחיסור: ${m(`${ds(s, 1)} − ${ds(a, 1)} = ${ds(s - a, 1)}`)}`); }
    const x = rnd(2, 12), a = rnd(2, 9), c = rnd(1, 30); return Q(`פתרו את המשוואה: ${m(`${a} × ${B} + ${c} = ${a * x + c}`)}`, 'int', x, ol([`מורידים את ה־${m(c)}: ${m(`${a * x + c} − ${c} = ${a * x}`)}`, `${m(`${a * x} : ${a} = ${x}`)}`]));
  }

  // ---------------- fractions
  const prop = () => { const d = rnd(2, 9); return [rnd(1, d - 1), d]; };
  const finalNote = (n, d) => { const r = R(n, d); const notes = []; if (gcd(n, d) > 1) notes.push(`מצמצמים ב־${m(gcd(n, d))}`); if (r.n >= r.d && r.d > 1) notes.push('מוציאים שלמים'); if (r.d === 1) notes.push('יוצא מספר שלם'); return notes.length ? ` (${notes.join(', ')})` : ''; };
  function gFw() {
    const [n, d] = prop(), w = rnd(2, 12), first = Math.random() < .5;
    const e = first ? `${fr(n, d)} × ${w}` : `${w} × ${fr(n, d)}`;
    return Q(`פתרו: ${m(e + ' =')}`, 'frac', R(n * w, d), ol([`כופלים רק את המונה: ${m(`${e} = ${fr(n * w, d)}`)}`, `צורה סופית${finalNote(n * w, d)}: ${F(n * w, d)}`]));
  }
  function gFf() {
    const [a, b] = prop(), [c, d] = prop();
    return Q(`פתרו: ${m(`${fr(a, b)} × ${fr(c, d)} =`)}`, 'frac', R(a * c, b * d), ol([`מונה כפול מונה, מכנה כפול מכנה: ${m(`${fr(a + ' × ' + c, b + ' × ' + d)} = ${fr(a * c, b * d)}`)}`, `צורה סופית${finalNote(a * c, b * d)}: ${F(a * c, b * d)}`, `טיפ: אפשר לצמצם בהצלבה עוד לפני הכפל.`]));
  }
  function gMm() {
    const w1 = rnd(1, 3), d1 = rnd(2, 5), n1 = rnd(1, d1 - 1), w2 = rnd(1, 3), d2 = rnd(2, 5), n2 = rnd(1, d2 - 1);
    const i1 = w1 * d1 + n1, i2 = w2 * d2 + n2;
    return Q(`פתרו: ${m(`${MX(w1, n1, d1)} × ${MX(w2, n2, d2)} =`)}`, 'frac', R(i1 * i2, d1 * d2), ol([`הופכים כל מספר מעורב לשבר מדומה: ${m(`${MX(w1, n1, d1)} = ${fr(i1, d1)}`)}, ${m(`${MX(w2, n2, d2)} = ${fr(i2, d2)}`)}`, `כופלים: ${m(`${fr(i1, d1)} × ${fr(i2, d2)} = ${fr(i1 * i2, d1 * d2)}`)}`, `צורה סופית${finalNote(i1 * i2, d1 * d2)}: ${F(i1 * i2, d1 * d2)}`]));
  }
  function gWm() {
    const w = rnd(2, 6), a = rnd(1, 5), d = rnd(2, 6), b = rnd(1, d - 1), whole = w * a;
    return Q(`פתרו: ${m(`${w} × ${MX(a, b, d)} =`)}`, 'frac', R(whole * d + w * b, d), ol([`לפי חוק הפילוג: ${m(`${w} × ${a} + ${w} × ${fr(b, d)}`)}`, `${m(`${w} × ${a} = ${whole}`)}, ${m(`${w} × ${fr(b, d)} = ${fr(w * b, d)}`)} = ${F(w * b, d)}`, `מחברים: ${F(whole * d + w * b, d)}`]));
  }
  function gFdiv() {
    let a, b; do { b = rnd(2, 9); a = rnd(1, 20); } while (a % b === 0);
    if (Math.random() < .5) return Q(`כתבו כשבר או כמספר מעורב: ${m(`${a} : ${b} =`)}`, 'frac', R(a, b), ol([`חילוק הוא שבר: ${m(`${a} : ${b} = ${fr(a, b)}`)}`, `צורה סופית${finalNote(a, b)}: ${F(a, b)}`]));
    const things = one([['פיצות', 'פיצה'], ['עוגות', 'עוגה'], ['חפיסות שוקולד', 'חפיסה']]);
    return Q(`${m(a)} ${things[0]} חולקו שווה בשווה בין ${m(b)} ילדים. כמה ${things[1]} קיבל כל ילד?`, 'frac', R(a, b), ol([`מחלקים: ${m(`${a} : ${b} = ${fr(a, b)}`)}`, `צורה סופית${finalNote(a, b)}: ${F(a, b)}`]));
  }
  function gFq() {
    const [n, d] = prop(), k = rnd(2, 12), Qn = d * k, v = n * k;
    if (Math.random() < .6) return Q(`כמה הם ${m(fr(n, d))} מתוך ${m(Qn)}?`, 'int', v, ol([`חלק אחד (${m(fr(1, d))}): ${m(`${Qn} : ${d} = ${k}`)}`, `${m(n)} חלקים: ${m(`${k} × ${n} = ${v}`)}`]));
    return Q(`${m(fr(n, d))} מהתלמידים בשכבה הם ${m(v)} תלמידים. כמה תלמידים יש בשכבה כולה?`, 'int', Qn, ol([`${m(n)} חלקים הם ${m(v)}, אז חלק אחד: ${m(`${v} : ${n} = ${k}`)}`, `השלם הוא ${m(d)} חלקים: ${m(`${k} × ${d} = ${Qn}`)}`]));
  }
  function gridSVG(cols, rows, k) {
    const s = 34, W = cols * s, H = rows * s; let cells = '';
    for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * s, y = Math.floor(i / cols) * s; cells += `<rect x="${x + 2}" y="${y + 2}" width="${s - 2}" height="${s - 2}" fill="${i < k ? '#818CF8' : '#fff'}" stroke="#1E1B4B" stroke-width="2"/>`; }
    return `<svg viewBox="0 0 ${W + 4} ${H + 4}" width="${W + 4}" role="img" aria-label="מלבן מחולק ל־${cols * rows} משבצות, ${k} צבועות">${cells}</svg>`;
  }
  function gFpart() {
    const t = rnd(1, 4);
    if (t === 1) { const T = one([20, 24, 25, 28, 30, 32, 36, 40]); let P; do { P = rnd(2, T - 2); } while (gcd(P, T) === 1); return Q(`בכיתה ${m(T)} תלמידים, ${m(P)} מהם בנות. איזה חלק מהכיתה הן הבנות? (צמצמו)`, 'frac', R(P, T), ol([`החלק: ${m(fr(P, T))}`, `מצמצמים ב־${m(gcd(P, T))}: ${F(P, T)}`])); }
    if (t === 2) { const [c, r] = one([[4, 2], [5, 2], [4, 3], [6, 2], [5, 4], [4, 4]]), N = c * r; let k; do { k = rnd(1, N - 1); } while (gcd(k, N) === 1 && Math.random() < .6); return Q(`איזה חלק מהמלבן צבוע? (צמצמו אם אפשר)${gridSVG(c, r, k)}`, 'frac', R(k, N), ol([`צבועות ${m(k)} משבצות מתוך ${m(N)}: ${m(fr(k, N))}`, `צורה סופית: ${F(k, N)}`])); }
    if (t === 3) { const mn = one([10, 12, 15, 20, 30, 40, 45, 50]); return Q(`איזה חלק משעה הם ${m(mn)} דקות?`, 'frac', R(mn, 60), ol([`בשעה יש ${m(60)} דקות: ${m(fr(mn, 60))}`, `מצמצמים: ${F(mn, 60)}`])); }
    const cm = one([10, 20, 25, 40, 50, 60, 75, 80]); return Q(`איזה חלק ממטר הם ${m(cm)} ס״מ?`, 'frac', R(cm, 100), ol([`במטר יש ${m(100)} ס״מ: ${m(fr(cm, 100))}`, `מצמצמים: ${F(cm, 100)}`]));
  }
  function gFform() {
    if (Math.random() < .5) { const d = rnd(2, 9), g = rnd(2, 4), n = rnd(d + 1, 4 * d); const N = n * g, D = d * g; return Q(`כתבו בצורה סופית (צמצום והוצאת שלמים): ${m(fr(N, D))}`, 'frac', R(N, D), ol([`מצמצמים ב־${m(gcd(N, D))}: ${m(fr(R(N, D).n, R(N, D).d))}`, `מוציאים שלמים: ${F(N, D)}`])); }
    const w = rnd(1, 5), d = rnd(3, 9), n = rnd(d + 1, 2 * d);
    return Q(`כתבו בצורה סופית: ${m(MX(w, n, d))}`, 'frac', R(w * d + n, d), ol([`בשבר ${m(fr(n, d))} יש שלם: ${F(n, d)}`, `מחברים את השלמים: ${F(w * d + n, d)}`]));
  }

  // ---------------- decimals
  function gDmean() {
    if (Math.random() < .55) {
      const w = rnd(1, 9), dg = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), p = rnd(1, 3), d = dg[p - 1], num = `${w}.${dg.join('')}`;
      const right = m(ds(d, p)) + ` · ${d} ${nameOf[p]}`;
      const wrongs = [0, 1, 2, 3].filter(k => k !== p).map(k => m(ds(d, k)) + ` · ${d} ${k ? nameOf[k] : 'שלמים'}`);
      return choice(`מה הערך של הספרה ${m(d)} במספר ${m(num)}?`, right, wrongs, `הספרה ${m(d)} נמצאת במקום ה־${['', 'ראשון', 'שני', 'שלישי'][p]} אחרי הנקודה, מקום ה${nameOf[p]}. הערך שלה: ${m(ds(d, p))}`, { one: true });
    }
    const w = rnd(0, 15), p = rnd(1, 3), max = Math.pow(10, p) - 1, k = rnd(1, Math.min(max, p === 3 ? 999 : max));
    const words = w ? `${m(w)} שלמים ו־${m(k)} ${nameOf[p]}` : `${m(k)} ${nameOf[p]}`;
    const s = ds(w * Math.pow(10, p) + k, p);
    return Q(`כתבו כמספר עשרוני: ${words}`, 'dec', +s, `ב${nameOf[p]} יש ${m(p)} ספרות אחרי הנקודה. ${words} = ${m(padDec(s, p))}${padDec(s, p) !== s ? ` = ${m(s)}` : ''}`);
  }
  function randDec(w) { const p = rnd(1, 3); const f = rnd(1, Math.pow(10, p) - 1); return ds(w * Math.pow(10, p) + f, p); }
  function gDcmp() {
    const w = rnd(0, 9); let a = randDec(w), b;
    const r = Math.random();
    if (r < .2) b = a.includes('.') ? a + '0' : a + '.0';
    else if (r < .5) { const [x, f] = a.split('.'); b = x + '.' + f[0] + (f.length < 3 ? String(rnd(0, 9)) + String(rnd(1, 9)) : ''); if (b === a) b = randDec(w); }
    else b = randDec(w);
    if (Math.random() < .5) [a, b] = [b, a];
    const va = +a, vb = +b, sign = va < vb ? '<' : va > vb ? '>' : '=', k = Math.max((a.split('.')[1] || '').length, (b.split('.')[1] || '').length);
    return fixedChoice(`בחרו את הסימן המתאים: ${m(`${a} ⬜ ${b}`)}`, ['&lt;', '&gt;', '='].map(s => m(s)), ['<', '>', '='].indexOf(sign),
      `משלימים אפסים כדי שיהיה אותו מספר ספרות אחרי הנקודה: ${m(padDec(a, k))} ו־${m(padDec(b, k))}. עכשיו משווים כמו מספרים שלמים: ${m(`${a} ${sg(sign)} ${b}`)}`, { four: true });
  }
  function gDmul() {
    let A; do { A = rnd(2, 99); } while (A % 10 === 0);
    const pa = rnd(1, 2), dd = Math.random() < .5;
    let B; do { B = dd ? rnd(2, 19) : rnd(2, 9); } while (B % 10 === 0);
    const pb = dd ? 1 : 0, P = A * B, res = ds(P, pa + pb);
    return Q(`פתרו: ${m(`${ds(A, pa)} × ${ds(B, pb)} =`)}`, 'dec', +res, ol([`כופלים בלי הנקודה: ${m(`${A} × ${B} = ${P}`)}`, `סופרים ספרות אחרי הנקודה בשני הגורמים: ${m(pa)}${pb ? ` + ${m(pb)}` : ''} = ${m(pa + pb)}`, `מזיזים את הנקודה: ${m(res)}`]));
  }
  function gDadd() {
    const pa = rnd(1, 2), pb = rnd(1, 2), p = Math.max(pa, pb);
    let A = rnd(11, 2000) * Math.pow(10, p - pa), Bv = rnd(11, 2000) * Math.pow(10, p - pb);
    const plus = Math.random() < .5; if (!plus && Bv > A) [A, Bv] = [Bv, A];
    const as = ds(A, p), bs = ds(Bv, p), v = plus ? A + Bv : A - Bv;
    return Q(`פתרו: ${m(`${as} ${plus ? '+' : '−'} ${bs} =`)}`, 'dec', +ds(v, p), ol([`מסדרים נקודה מתחת לנקודה ומשלימים אפסים: ${m(padDec(as, p))} ו־${m(padDec(bs, p))}`, `${plus ? 'מחברים' : 'מחסרים'}: ${m(`${padDec(as, p)} ${plus ? '+' : '−'} ${padDec(bs, p)} = ${padDec(ds(v, p), p)}`)}`]));
  }
  const NICE = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [9, 20], [1, 25], [3, 25], [1, 8], [3, 8], [5, 8], [7, 100], [13, 100], [1, 50], [17, 50]];
  function toPow10(n, d) { for (const p of [1, 2, 3]) { const P = Math.pow(10, p); if (P % d === 0) return { p, f: P / d, N: n * P / d, P }; } return null; }
  function gD2f() {
    const [n, d] = one(NICE), w = Math.random() < .35 ? rnd(1, 3) : 0, t = toPow10(n, d), s = ds(w * t.P + t.N, t.p);
    return Q(`המירו לשבר פשוט מצומצם (או מספר מעורב): ${m(s)}`, 'frac', R(w * d + n, d), ol([`${m(s)} = ${w ? MX(w, t.N, t.P) : m(fr(t.N, t.P))} (${m(t.N)} ${nameOf[t.p]})`, `מצמצמים: ${F(w * d + n, d)}`]));
  }
  function gF2d() {
    const [n, d] = one(NICE), w = Math.random() < .3 ? rnd(1, 3) : 0, t = toPow10(n, d), s = ds(w * t.P + t.N, t.p);
    return Q(`המירו למספר עשרוני: ${w ? MX(w, n, d) : m(fr(n, d))}`, 'dec', +s, ol([`מרחיבים את השבר למכנה ${m(nf(t.P))}: ${m(`${fr(n, d)} = ${fr(t.N, t.P)}`)}`, `${m(t.N)} ${nameOf[t.p]} = ${m(ds(t.N, t.p))}${w ? `, ועם השלמים: ${m(s)}` : ''}`]));
  }
  function gDfcmp() {
    const [n, d] = one(NICE), t = toPow10(n, d), v = n / d; let dv;
    const r = Math.random(); if (r < .25) dv = ds(t.N, t.p); else { do { dv = ds(rnd(1, 99), 2); } while (+dv === v); }
    const fl = Math.random() < .5, L = fl ? m(fr(n, d)) : m(dv), Rr = fl ? m(dv) : m(fr(n, d)), lv = fl ? v : +dv, rv = fl ? +dv : v;
    const sign = lv < rv ? '<' : lv > rv ? '>' : '=';
    return fixedChoice(`בחרו את הסימן המתאים: ${L} ${m('⬜')} ${Rr}`, ['&lt;', '&gt;', '='].map(s => m(s)), ['<', '>', '='].indexOf(sign),
      `הופכים את השבר לעשרוני: ${m(`${fr(n, d)} = ${fr(t.N, t.P)} = ${ds(t.N, t.p)}`)}. משווים: ${m(ds(t.N, t.p))} מול ${m(dv)}, ולכן הסימן ${m(sg(sign))}`, { four: true });
  }

  // ---------------- number line
  function lineSVG(Rg, k, marks) {
    const W = 640, x0 = 30, x1 = 610, y = 70, n = Rg * k, st = (x1 - x0) / n; let g = `<line x1="${x0 - 10}" y1="${y}" x2="${x1 + 18}" y2="${y}" stroke="#1E1B4B" stroke-width="3"/><path d="M${x1 + 18} ${y} l-10 -6 v12 z" fill="#1E1B4B"/>`;
    for (let i = 0; i <= n; i++) { const x = x0 + i * st, big = i % k === 0; g += `<line x1="${x}" y1="${y - (big ? 14 : 8)}" x2="${x}" y2="${y + (big ? 14 : 8)}" stroke="#1E1B4B" stroke-width="${big ? 3 : 2}"/>`; if (big) g += `<text x="${x}" y="${y + 38}" text-anchor="middle" font-size="22" font-weight="800" fill="#1E1B4B">${i / k}</text>`; }
    for (const mk of marks) { const x = x0 + mk.t * st; g += mk.arrow ? `<path d="M${x} ${y - 16} l-9 -18 h18 z" fill="#EA580C"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="#EA580C"/><text x="${x}" y="${y - 22}" text-anchor="middle" font-size="22" font-weight="900" fill="#C2410C">${mk.label}</text>`; }
    return `<svg viewBox="0 0 ${W + 10} 120" width="${W}" role="img" aria-label="ישר מספרים">${g}</svg>`;
  }
  const valHTML = (t, k, asDec) => asDec ? m(ds(t * (10 / k), 1)) : F(t, k);
  function gLine() {
    const k = one([2, 4, 5, 10]), Rg = k === 10 ? 2 : rnd(2, 3), n = Rg * k;
    let t; do { t = rnd(1, n - 1); } while (t % k === 0);
    const asDec = (k === 2 || k === 5 || k === 10) && Math.random() < .5;
    if (Math.random() < .5) {
      const cands = shuffle([t - 1, t + 1, t - 2, t + 2].filter(x => x > 0 && x < n && x !== t)).slice(0, 3);
      return choice(`כל יחידה מחולקת ל־${m(k)} חלקים שווים. איזה מספר מסמן החץ?${lineSVG(Rg, k, [{ t, arrow: true }])}`, valHTML(t, k, asDec), cands.map(c => valHTML(c, k, asDec)),
        `בין כל שני מספרים שלמים יש ${m(k)} חלקים, כל חלק הוא ${m(fr(1, k))}${k !== 4 ? ` (${m(ds(10 / k, 1))})` : ''}. החץ נמצא ${m(t)} חלקים מה־${m(0)}: ${F(t, k)}${(k === 2 || k === 5 || k === 10) ? ` = ${m(ds(t * (10 / k), 1))}` : ''}`, { four: true });
    }
    const ts = shuffle([t].concat(shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1).filter(x => x !== t && x % k !== 0)).slice(0, 3)));
    const labels = ['א', 'ב', 'ג', 'ד'], marks = ts.map((x, i) => ({ t: x, label: labels[i] }));
    return fixedChoice(`באיזו נקודה נמצא המספר ${valHTML(t, k, asDec)}?${lineSVG(Rg, k, marks)}`, labels.map(l => `נקודה ${l}`), ts.indexOf(t),
      `כל יחידה מחולקת ל־${m(k)} חלקים. ${valHTML(t, k, asDec)} = ${F(t, k)}, כלומר ${m(t)} חלקים מה־${m(0)}: נקודה ${labels[ts.indexOf(t)]}`, { four: true });
  }

  // ---------------- general: word problems, estimation, reasoning
  const WORD = [
    () => Q('אמא סידרה 286 ממתקים בשתי קערות. בקערה א׳ יש 28 ממתקים פחות מאשר בקערה ב׳. כמה ממתקים יש בקערה א׳?', 'int', 129, ol([`אם מורידים את ההפרש, שתי הקערות שוות: ${m('286 − 28 = 258')}`, `כל קערה: ${m('258 : 2 = 129')}. בקערה א׳ ${m(129)}, ובקערה ב׳ ${m('129 + 28 = 157')}`])),
    () => Q('בחנות יש 468 קופסאות פאזלים. כמות הפאזלים למתחילים קטנה פי 3 מכמות הפאזלים למתקדמים. כמה פאזלים למתחילים יש בחנות?', 'int', 117, ol([`מתחילים = חלק אחד, מתקדמים = 3 חלקים. ביחד ${m('1 + 3 = 4')} חלקים`, `חלק אחד: ${m('468 : 4 = 117')} (ולמתקדמים ${m('117 × 3 = 351')})`])),
    () => Q('כרטיס כניסה ללונה־פארק עולה 78 ₪, וכל משחק בחדר המשחקים עולה 13 ₪. כמה ישלם שחר בסך הכול אם ישחק 8 משחקים?', 'int', 182, ol([`המשחקים: ${m('8 × 13 = 104')}`, `עם הכרטיס: ${m('78 + 104 = 182')} ₪`])),
    () => Q('בפרדס 388 עצים: עצי לימון ועצי תפוח. יש 56 עצי תפוח יותר מעצי לימון. כמה עצי לימון יש בפרדס?', 'int', 166, ol([`מורידים את ההפרש: ${m('388 − 56 = 332')}`, `עצי לימון: ${m('332 : 2 = 166')} (ועצי תפוח ${m('166 + 56 = 222')})`])),
    () => Q(`לחוג נרשמו 175 תלמידים. ${m(fr(2, 5))} מהם מכיתה ד׳. כמה תלמידים מכיתה ד׳ נרשמו?`, 'int', 70, ol([`חמישית: ${m('175 : 5 = 35')}`, `שתי חמישיות: ${m('35 × 2 = 70')}`])),
    () => Q(`דורין קנתה ${m(9)} ק״ג מזון: ${MX(2, 3, 4)} ק״ג מזון תוכים, ${MX(3, 1, 2)} ק״ג מזון כלבים, והשאר מזון חתולים. כמה ק״ג מזון חתולים קנתה?`, 'frac', R(11, 4), ol([`תוכים וכלבים ביחד: ${m(`${MX(2, 3, 4)} + ${MX(3, 2, 4)} = ${MX(5, 5, 4)} = ${MX(6, 1, 4)}`)}`, `חתולים: ${m(`9 − ${MX(6, 1, 4)} = ${MX(2, 3, 4)}`)} ק״ג`])),
    () => Q('דני קנה 3 מחברות. כל מחברת עולה 4.5 ₪. כמה שילם?', 'dec', 13.5, `${m('4.5 × 3 = 13.5')} ₪ (${m('45 × 3 = 135')}, ספרה אחת אחרי הנקודה)`),
    () => Q('קילוגרם תפוחים עולה 7.8 ₪. כמה עולים 3 ק״ג?', 'dec', 23.4, `${m('7.8 × 3 = 23.4')} ₪`),
    () => Q(`בכיתה 32 תלמידים. ${m(fr(3, 4))} מהם יצאו לטיול. כמה תלמידים יצאו לטיול?`, 'int', 24, ol([`רבע: ${m('32 : 4 = 8')}`, `שלושה רבעים: ${m('8 × 3 = 24')}`])),
    () => Q(`רוני רץ ${MX(2, 1, 2)} ק״מ בכל יום, במשך 4 ימים. כמה ק״מ רץ בסך הכול?`, 'frac', R(10, 1), `${m(`4 × ${MX(2, 1, 2)} = 4 × 2 + 4 × ${fr(1, 2)} = 8 + 2 = 10`)} ק״מ`),
    () => Q('5 חברים חילקו שווה בשווה 3 עוגות. איזה חלק מעוגה קיבל כל אחד?', 'frac', R(3, 5), `${m(`3 : 5 = ${fr(3, 5)}`)} עוגה`),
    () => Q(`חולצה עולה 48 ₪. במבצע משלמים רק ${m(fr(3, 4))} מהמחיר. כמה משלמים?`, 'int', 36, ol([`רבע מהמחיר: ${m('48 : 4 = 12')}`, `${m('12 × 3 = 36')} ₪`])),
    () => Q(`${m(fr(2, 3))} מהספרים בספרייה הם ספרי קריאה. יש בה 240 ספרי קריאה. כמה ספרים יש בספרייה כולה?`, 'int', 360, ol([`שני שלישים הם 240, אז שליש: ${m('240 : 2 = 120')}`, `כל הספרייה (3 שלישים): ${m('120 × 3 = 360')}`])),
    () => Q('ליטר מיץ עולה 6.4 ₪. כמה עולים 2.5 ליטר?', 'dec', 16, `${m('64 × 25 = 1600')}, ויש 2 ספרות אחרי הנקודה: ${m('16.00 = 16')} ₪`),
    () => Q(`בכיתה 28 תלמידים, ${m(fr(4, 7))} מהם בנות. כמה בנים בכיתה?`, 'int', 12, ol([`שביעית: ${m('28 : 7 = 4')}. בנות: ${m('4 × 4 = 16')}`, `בנים: ${m('28 − 16 = 12')} (או ${m(fr(3, 7))} מהכיתה: ${m('4 × 3 = 12')})`])),
    () => Q('יוסי חסך 1,250 ₪ ב־5 חודשים, אותו סכום בכל חודש. כמה חסך בכל חודש?', 'int', 250, `${m('1,250 : 5 = 250')} ₪`),
    () => Q('4 ילדים קנו פיצה ב־62 ₪ ושתייה ב־18 ₪, וחילקו את התשלום שווה בשווה. כמה שילם כל ילד?', 'int', 20, `${m('(62 + 18) : 4 = 80 : 4 = 20')} ₪`),
    () => Q('אור קרא ספר 5 ימים: 21, 12, 34, 40 ו־23 עמודים. כמה עמודים קרא בממוצע ביום?', 'int', 26, ol([`סכום: ${m('21 + 12 + 34 + 40 + 23 = 130')}`, `ממוצע: ${m('130 : 5 = 26')}`]))
  ];
  function gEst() {
    const t = rnd(1, 3);
    if (t === 1) { const A = one([2, 3, 4, 5, 6, 7, 8]) * 100, B = one([2, 3, 4, 5]) * 10, a = A + one([-3, -2, -1, 1, 2, 3, 4]), b = B + one([-1, 1, 2]); const est = A * B;
      return choice(`בלי לחשב בדיוק: התוצאה של ${m(`${a} × ${b}`)} קרובה ביותר ל־`, m(nf(est)), [m(nf(est * 10)), m(nf(est / 10)), m(nf(est + A * 10 * 2))], `מעגלים: ${m(`${a} ≈ ${A}`)}, ${m(`${b} ≈ ${B}`)}. ${m(`${A} × ${B} = ${nf(est)}`)}`, { four: true }); }
    if (t === 2) { const x = rnd(2, 8), y = rnd(2, 8), a = ds(x * 100 - rnd(1, 4), 2), b = ds(y * 100 + rnd(1, 4), 2);
      return choice(`בלי לחשב בדיוק: ${m(`${a} + ${b}`)} קרוב ביותר ל־`, m(x + y), [m((x + y) * 10), m(ds(x + y, 1)), m(x + y + 2)], `מעגלים: ${m(`${a} ≈ ${x}`)}, ${m(`${b} ≈ ${y}`)}. ביחד בערך ${m(x + y)}`, { four: true }); }
    const d = rnd(3, 9), q = one([100, 200, 300, 500]), a = d * q + one([-d * 2, -d, d, d * 3]);
    return fixedChoice(`בלי לחשב בדיוק: האם התוצאה של ${m(`${nf(a)} : ${d}`)} גדולה מ־${m(q)} או קטנה ממנו?`, [`גדולה מ־${m(q)}`, `קטנה מ־${m(q)}`, `שווה ל־${m(q)}`], a > d * q ? 0 : 1, `${m(`${q} × ${d} = ${nf(q * d)}`)}. המספר ${m(nf(a))} ${a > d * q ? 'גדול' : 'קטן'} מ־${m(nf(q * d))}, ולכן גם התוצאה ${a > d * q ? 'גדולה' : 'קטנה'} מ־${m(q)}.`, { one: true });
  }
  const WHY = [
    () => fixedChoice(`ליאור אמר: ${m('0.45 > 0.5')}, כי 45 גדול מ־5. האם הוא צודק?`, [`לא. ${m('0.5 = 0.50')}, ו־50 מאיות יותר מ־45 מאיות`, 'כן, כי 45 גדול מ־5', 'כן, כי יש בו יותר ספרות', 'אי אפשר לדעת בלי מחשבון'], 0, `משלימים אפסים: ${m('0.45 < 0.50')}. מספר הספרות לא קובע מי גדול.`, { one: true }),
    () => fixedChoice(`כופלים את ${m(20)} בשבר שקטן מ־${m(1)}. מה נכון לגבי התוצאה?`, [`היא קטנה מ־${m(20)}`, `היא גדולה מ־${m(20)}`, `היא שווה ל־${m(20)}`, 'זה תלוי במכנה'], 0, `כפל בשבר קטן מ־1 לוקח רק חלק מהמספר, למשל ${m(`${fr(1, 2)} × 20 = 10`)}.`, { one: true }),
    () => fixedChoice(`למה ${m('7 × 9 + 7 × 1 = 70')}?`, [`לפי חוק הפילוג: ${m('7 × (9 + 1) = 7 × 10')}`, `כי ${m('9 + 1 = 70')}`, 'כי כופלים קודם ומחברים אחר כך, וזה תמיד 70', `כי ${m('7 + 9 + 7 + 1 = 70')}`], 0, `גורם משותף ${m(7)}: ${m('7 × 9 + 7 × 1 = 7 × (9 + 1) = 70')}`, { one: true }),
    () => fixedChoice(`דנה כתבה: ${m('2.5 × 4 = 8.20')}. מה הטעות?`, [`${m('25 × 4 = 100')}, ויש ספרה אחת אחרי הנקודה, אז התשובה ${m(10)}`, 'אין טעות', `צריך לכתוב ${m('8.2')} בלי אפס`, `התשובה היא ${m(100)}`], 0, `כופלים בלי נקודה: ${m('25 × 4 = 100')}. ספרה אחת אחרי הנקודה: ${m('10.0 = 10')}.`, { one: true }),
    () => fixedChoice('האם כל ריבוע הוא מקבילית?', ['כן, כי יש לו שני זוגות של צלעות נגדיות מקבילות', 'לא, כי במקבילית הזוויות לא ישרות', 'לא, כי לריבוע יש 4 צלעות שוות', 'רק אם הוא גדול'], 0, 'מקבילית היא מרובע עם שני זוגות של צלעות מקבילות. לריבוע יש את זה, ולכן הוא מקבילית מיוחדת.', { one: true }),
    () => fixedChoice('האם גליל הוא פאון?', ['לא, כי יש לו משטח עקום', 'כן, כי יש לו שני בסיסים', 'כן, כי הוא גוף', 'לא, כי אין לו קודקודים בכלל, וזו הסיבה היחידה'], 0, 'פאון הוא גוף שכל הפאות שלו מצולעים ישרים. לגליל יש מעטפת עקומה.', { one: true }),
    () => fixedChoice(`נועם אמר: ${m(`${fr(2, 3)} = 0.23`)}. האם הוא צודק?`, [`לא. ${m(`${fr(2, 3)} = 2 : 3`)}, וזה בערך ${m('0.67')}`, 'כן, כותבים את המונה ואחריו את המכנה', `כן, כי ${m('0.23 < 1')}`, 'אי אפשר להפוך שבר לעשרוני'], 0, `${m(`${fr(2, 3)} = 2 : 3 ≈ 0.67`)}. ${m('0.23')} זה בערך רבע.`, { one: true }),
    () => fixedChoice(`האם ${m(`${MX(3, 1, 2)} × 2 = ${MX(6, 1, 2)}`)}?`, [`לא. גם החצי מוכפל: ${m(`6 + ${fr(1, 2)} × 2 = 7`)}`, 'כן, כופלים רק את השלם', `כן, כי ${m('3 × 2 = 6')}`, `לא, התשובה היא ${m(5)}`], 0, `לפי חוק הפילוג: ${m(`3 × 2 + ${fr(1, 2)} × 2 = 6 + 1 = 7`)}`, { one: true }),
    () => fixedChoice('בתיבה מכפילים את האורך פי 2, והרוחב והגובה לא משתנים. מה קורה לנפח?', ['גדל פי 2', 'גדל פי 4', 'גדל פי 8', 'לא משתנה'], 0, `נפח = אורך × רוחב × גובה. רק גורם אחד גדל פי 2, ולכן גם הנפח גדל פי 2.`, { one: true }),
    () => fixedChoice(`יעל אמרה: ${m('0.3 × 0.2 = 0.6')}. איפה הטעות?`, [`יש 2 ספרות אחרי הנקודה בגורמים, אז התשובה ${m('0.06')}`, 'אין טעות', `התשובה היא ${m('6')}`, `התשובה היא ${m('0.5')}`], 0, `${m('3 × 2 = 6')}, ובגורמים יש 2 ספרות אחרי הנקודה: ${m('0.06')}`, { one: true }),
    () => fixedChoice(`איך אפשר לדעת בלי לחשב ש־${m('3,840 : 8')} קטן מ־${m(500)}?`, [`כי ${m('500 × 8 = 4,000')}, ו־${m('3,840')} קטן מ־${m('4,000')}`, `כי ${m(8)} הוא מספר קטן`, `כי ${m('3,840')} מתחיל ב־${m(3)}`, 'אי אפשר לדעת בלי לחשב'], 0, `אם המחולק קטן מ־${m('500 × 8')}, המנה קטנה מ־${m(500)}. (המנה המדויקת: ${m(480)})`, { one: true })
  ];

  // ---------------- geometry
  const ST = 'stroke="#1E1B4B" stroke-width="3" fill="none" stroke-linejoin="round"';
  const OR = 'stroke="#EA580C" stroke-width="5" stroke-linecap="round"';
  const RA = (x, y, dir) => `<path d="M${x} ${y - 13} h${dir * 13} v13" ${ST.replace('3', '2')}/>`;
  function heightCase() {
    const c = one(['ta', 'ta', 'tm', 'tn', 'to', 'pa', 'pa', 'ps', 'pd', 'pv']);
    let shape, seg = '', yes, why;
    if (c[0] === 't') {
      if (c === 'to') { shape = `<polygon points="130,170 270,170 40,50" ${ST}/><line x1="40" y1="170" x2="130" y2="170" stroke="#1E1B4B" stroke-width="2" stroke-dasharray="7 6"/>`; seg = `<line x1="40" y1="50" x2="40" y2="170" ${OR}/>${RA(40, 170, 1)}`; yes = true; why = 'במשולש קהה־זווית הגובה יכול להיות מחוץ למשולש: מורידים אנך מהקודקוד אל ההמשך של הצלע שמולו.'; }
      else {
        const cx = c === 'tm' ? one([rnd(60, 95), rnd(205, 240)]) : rnd(90, 210);
        shape = `<polygon points="40,170 260,170 ${cx},40" ${ST}/>`;
        if (c === 'ta') { seg = `<line x1="${cx}" y1="40" x2="${cx}" y2="170" ${OR}/>${RA(cx, 170, cx > 150 ? -1 : 1)}`; yes = true; why = 'הקטע יוצא מקודקוד ומאונך לצלע שמולו (יש זווית ישרה). זה גובה.'; }
        else if (c === 'tm') { seg = `<line x1="${cx}" y1="40" x2="150" y2="170" ${OR}/>`; yes = false; why = 'הקטע יוצא מקודקוד, אבל הוא לא מאונך לצלע שמולו (אין זווית ישרה). זה לא גובה.'; }
        else { const px = cx > 150 ? rnd(60, cx - 40) : rnd(cx + 40, 240); const py = px < cx ? 170 - (px - 40) * 130 / (cx - 40) : 170 - (260 - px) * 130 / (260 - cx); seg = `<line x1="${px}" y1="${py.toFixed(1)}" x2="${px}" y2="170" ${OR}/>${RA(px, 170, 1)}`; yes = false; why = 'הקטע מאונך לצלע, אבל הוא לא יוצא מקודקוד. גובה במשולש תמיד יוצא מקודקוד אל הצלע שמולו.'; }
      }
    } else {
      shape = `<polygon points="40,160 200,160 260,50 100,50" ${ST}/>`;
      if (c === 'pa') { const x = rnd(115, 185); seg = `<line x1="${x}" y1="50" x2="${x}" y2="160" ${OR}/>${RA(x, 160, 1)}`; yes = true; why = 'גובה במקבילית הוא קטע מאונך בין שתי צלעות מקבילות. הוא לא חייב לצאת מקודקוד.'; }
      else if (c === 'pv') { seg = `<line x1="100" y1="50" x2="100" y2="160" ${OR}/>${RA(100, 160, 1)}`; yes = true; why = 'הקטע מאונך לשתי הצלעות המקבילות (העליונה והתחתונה). זה גובה.'; }
      else if (c === 'ps') { const x = rnd(80, 140); seg = `<line x1="${x}" y1="160" x2="${x + 55}" y2="50" ${OR}/>`; yes = false; why = 'הקטע מחבר את שתי הצלעות המקבילות, אבל הוא לא מאונך להן. זה לא גובה.'; }
      else { seg = `<line x1="40" y1="160" x2="260" y2="50" ${OR}/>`; yes = false; why = 'זה אלכסון: הוא מחבר שני קודקודים נגדיים ואינו מאונך לצלעות. זה לא גובה.'; }
    }
    return { svg: `<svg viewBox="0 0 300 190" width="300" role="img" aria-label="${c[0] === 't' ? 'משולש' : 'מקבילית'} עם קטע כתום">${shape}${seg}</svg>`, yes, why, kind: c[0] === 't' ? 'במשולש' : 'במקבילית' };
  }
  function gHeight() { const h = heightCase(); return fixedChoice(`האם הקטע הכתום הוא גובה ${h.kind}?${h.svg}`, ['כן, זה גובה', 'לא, זה לא גובה'], h.yes ? 0 : 1, h.why); }
  const PARA = [
    ['במקבילית, כל שתי צלעות נגדיות מקבילות זו לזו.', 1, 'זו ההגדרה של מקבילית.'],
    ['במקבילית, כל שתי צלעות נגדיות שוות באורכן.', 1, 'זו אחת התכונות של המקבילית.'],
    ['במקבילית, כל הצלעות שוות באורכן.', 0, 'רק במעוין (ובריבוע) כל הצלעות שוות.'],
    ['במקבילית, הזוויות הנגדיות שוות זו לזו.', 1, 'זו אחת התכונות של המקבילית.'],
    ['במקבילית, סכום שתי זוויות סמוכות הוא 180°.', 1, 'זוויות סמוכות לאותה צלע במקבילית משלימות ל־180°.'],
    ['במקבילית, האלכסונים תמיד שווים באורכם.', 0, 'רק במלבן (ובריבוע) האלכסונים שווים.'],
    ['במקבילית, האלכסונים חוצים זה את זה.', 1, 'נקודת המפגש של האלכסונים היא אמצע של כל אחד מהם.'],
    ['כל מלבן הוא מקבילית.', 1, 'במלבן יש שני זוגות של צלעות מקבילות.'],
    ['כל מקבילית היא מלבן.', 0, 'במקבילית הזוויות לא חייבות להיות ישרות.'],
    ['כל ריבוע הוא מקבילית.', 1, 'בריבוע יש שני זוגות של צלעות מקבילות.'],
    ['מעוין הוא מקבילית.', 1, 'במעוין יש שני זוגות של צלעות מקבילות.'],
    ['כל טרפז הוא מקבילית.', 0, 'בטרפז יש רק זוג אחד של צלעות מקבילות.'],
    ['למקבילית יש רק גובה אחד.', 0, 'אפשר להעביר הרבה גבהים: כל קטע מאונך בין שתי צלעות מקבילות. ויש גבהים לשני זוגות הצלעות.'],
    ['בכל משולש יש שלושה גבהים.', 1, 'מכל קודקוד יוצא גובה אל הצלע שמולו.'],
    ['גובה במשולש נמצא תמיד בתוך המשולש.', 0, 'במשולש קהה־זווית שני גבהים נמצאים מחוץ למשולש.'],
    ['במשולש ישר־זווית, הניצבים הם גם גבהים.', 1, 'כל ניצב מאונך לניצב השני ויוצא מקודקוד.']
  ];
  function gPara() { const [s, t, why] = one(PARA); return fixedChoice(`נכון או לא נכון? <br>${s}`, ['✔ נכון', '✘ לא נכון'], t ? 0 : 1, why); }
  function gVol() {
    const t = rnd(1, 5);
    if (t === 1) { const l = rnd(3, 12), w = rnd(2, 9), h = rnd(2, 10); return Q(`מה הנפח של תיבה שאורכה ${m(l)} ס״מ, רוחבה ${m(w)} ס״מ וגובהה ${m(h)} ס״מ? (בסמ״ק)`, 'int', l * w * h, `נפח = אורך × רוחב × גובה: ${m(`${l} × ${w} × ${h} = ${l * w * h}`)} סמ״ק`); }
    if (t === 2) { const e = rnd(2, 10); return Q(`מה הנפח של קובייה שאורך מקצוע שלה ${m(e)} ס״מ? (בסמ״ק)`, 'int', e * e * e, `בקובייה כל המקצועות שווים: ${m(`${e} × ${e} × ${e} = ${e * e * e}`)} סמ״ק`); }
    if (t === 3) { const l = rnd(3, 10), w = rnd(2, 8), h = rnd(2, 9); return Q(`נפח של תיבה הוא ${m(l * w * h)} סמ״ק. אורכה ${m(l)} ס״מ ורוחבה ${m(w)} ס״מ. מה הגובה שלה? (בס״מ)`, 'int', h, ol([`שטח הבסיס: ${m(`${l} × ${w} = ${l * w}`)}`, `גובה = נפח : שטח הבסיס: ${m(`${l * w * h} : ${l * w} = ${h}`)} ס״מ`])); }
    if (t === 4) { const e = one([2, 3, 4, 5, 6, 10]); return Q(`נפח של קובייה הוא ${m(nf(e * e * e))} סמ״ק. מה אורך המקצוע שלה? (בס״מ)`, 'int', e, `מחפשים מספר שכופלים אותו בעצמו 3 פעמים: ${m(`${e} × ${e} × ${e} = ${nf(e * e * e)}`)}`); }
    const l = rnd(2, 6), w = rnd(2, 5), h = rnd(2, 5); return Q(`בונים תיבה מקוביות של ${m(1)} סמ״ק: ${m(l)} קוביות לאורך, ${m(w)} לרוחב, ו־${m(h)} שכבות לגובה. כמה קוביות צריך?`, 'int', l * w * h, ol([`בשכבה אחת: ${m(`${l} × ${w} = ${l * w}`)}`, `${m(h)} שכבות: ${m(`${l * w} × ${h} = ${l * w * h}`)} קוביות (וזה גם הנפח בסמ״ק)`]));
  }
  const BASES = { 3: 'משולש', 4: 'מרובע', 5: 'מחומש', 6: 'משושה', 8: 'מתומן' };
  function gPP() {
    const n = one([3, 4, 5, 6, 8]), pr = Math.random() < .5, what = rnd(1, 3), nm = (pr ? 'מנסרה' : 'פירמידה') + ' שהבסיס שלה ' + BASES[n];
    if (what === 1) return Q(`כמה פאות יש ל${nm}?`, 'int', pr ? n + 2 : n + 1, pr ? `שני בסיסים + ${m(n)} פאות צדדיות (מלבנים): ${m(`2 + ${n} = ${n + 2}`)}` : `בסיס אחד + ${m(n)} פאות צדדיות (משולשים): ${m(`1 + ${n} = ${n + 1}`)}`);
    if (what === 2) return Q(`כמה מקצועות יש ל${nm}?`, 'int', pr ? 3 * n : 2 * n, pr ? `${m(n)} בכל בסיס, שני בסיסים, ועוד ${m(n)} מקצועות צדדיים: ${m(`${n} × 3 = ${3 * n}`)}` : `${m(n)} מקצועות בבסיס ועוד ${m(n)} מקצועות אל הקודקוד: ${m(`${n} × 2 = ${2 * n}`)}`);
    return Q(`כמה קודקודים יש ל${nm}?`, 'int', pr ? 2 * n : n + 1, pr ? `${m(n)} קודקודים בכל בסיס: ${m(`${n} × 2 = ${2 * n}`)}` : `${m(n)} קודקודים בבסיס ועוד הקודקוד העליון: ${m(`${n} + 1 = ${n + 1}`)}`);
  }
  const D = 'stroke="#1E1B4B" stroke-width="2.5" stroke-dasharray="6 5" fill="none"';
  const SOL = {
    cube: ['קובייה', 'מנסרה', `<polygon points="40,140 120,140 120,60 40,60" fill="#E0E7FF" ${ST}/><polygon points="40,60 120,60 155,30 75,30" fill="#C7D2FE" ${ST}/><polygon points="120,140 155,110 155,30 120,60" fill="#A5B4FC" ${ST}/><path d="M40 140 L75 110 L155 110 M75 110 L75 30" ${D}/>`, 'קובייה היא מנסרה מרובעת שכל הפאות שלה ריבועים.'],
    box: ['תיבה', 'מנסרה', `<polygon points="25,145 145,145 145,85 25,85" fill="#E0E7FF" ${ST}/><polygon points="25,85 145,85 180,55 60,55" fill="#C7D2FE" ${ST}/><polygon points="145,145 180,115 180,55 145,85" fill="#A5B4FC" ${ST}/><path d="M25 145 L60 115 L180 115 M60 115 L60 55" ${D}/>`, 'תיבה היא מנסרה מרובעת: שני בסיסים מלבניים מקבילים, והפאות הצדדיות מלבנים.'],
    tprism: ['מנסרה משולשת', 'מנסרה', `<polygon points="30,150 110,150 70,85" fill="#E0E7FF" ${ST}/><polygon points="70,85 140,40 180,105 110,150" fill="#C7D2FE" ${ST}/><path d="M30 150 L100 105 L180 105 M100 105 L140 40" ${D}/>`, 'יש לה שני בסיסים משולשים מקבילים ושלוש פאות צדדיות מלבניות.'],
    sqpyr: ['פירמידה מרובעת', 'פירמידה', `<polygon points="30,140 130,140 100,30" fill="#E0E7FF" ${ST}/><polygon points="130,140 170,110 100,30" fill="#A5B4FC" ${ST}/><path d="M30 140 L70 110 L170 110 M70 110 L100 30" ${D}/>`, 'בסיס אחד מרובע, וכל הפאות הצדדיות משולשים שנפגשים בקודקוד אחד.'],
    tpyr: ['פירמידה משולשת', 'פירמידה', `<polygon points="30,145 150,145 90,25" fill="#E0E7FF" ${ST}/><polygon points="150,145 175,110 90,25" fill="#A5B4FC" ${ST}/><path d="M30 145 L175 110" ${D}/>`, 'בסיס אחד משולש, וכל הפאות הצדדיות משולשים שנפגשים בקודקוד.'],
    cyl: ['גליל', 'לא פאון', `<path d="M45 40 V140 A55 15 0 0 0 155 140 V40" fill="#E0E7FF" ${ST}/><ellipse cx="100" cy="40" rx="55" ry="15" fill="#C7D2FE" ${ST}/><path d="M45 140 A55 15 0 0 1 155 140" ${D}/>`, 'לגליל יש מעטפת עקומה, ולכן הוא לא פאון.'],
    cone: ['חרוט', 'לא פאון', `<path d="M100 20 L40 140 A60 16 0 0 0 160 140 Z" fill="#E0E7FF" ${ST}/><path d="M40 140 A60 16 0 0 1 160 140" ${D}/>`, 'לחרוט יש מעטפת עקומה ובסיס עגול, ולכן הוא לא פאון.'],
    sphere: ['כדור', 'לא פאון', `<circle cx="100" cy="90" r="65" fill="#E0E7FF" ${ST}/><path d="M35 90 A65 18 0 0 0 165 90" ${ST}/><path d="M35 90 A65 18 0 0 1 165 90" ${D}/>`, 'לכדור יש רק משטח עקום, ולכן הוא לא פאון.'],
    octa: ['פאון', 'פאון אחר', `<polygon points="100,15 40,95 120,110" fill="#E0E7FF" ${ST}/><polygon points="100,15 120,110 165,90" fill="#A5B4FC" ${ST}/><polygon points="40,95 120,110 100,172" fill="#C7D2FE" ${ST}/><polygon points="120,110 165,90 100,172" fill="#A5B4FC" ${ST}/><path d="M40 95 L85 78 L165 90 M100 15 L85 78 L100 172" ${D}/>`, 'כל הפאות שלו משולשים ישרים, ולכן הוא פאון. אבל אין לו שני בסיסים מקבילים (לא מנסרה) ואין לו בסיס אחד עם קודקוד (לא פירמידה).']
  };
  const solidSVG = k => `<svg viewBox="0 0 200 180" width="200" role="img" aria-label="גוף">${SOL[k][2]}</svg>`;
  function gSolid() {
    if (Math.random() < .5) {
      const k = one(['cube', 'box', 'tprism', 'sqpyr', 'tpyr', 'cyl', 'cone', 'sphere']);
      const others = shuffle(['cube', 'box', 'tprism', 'sqpyr', 'tpyr', 'cyl', 'cone', 'sphere'].filter(x => x !== k)).slice(0, 3);
      return choice(`מה שם הגוף?${solidSVG(k)}`, SOL[k][0], others.map(x => SOL[x][0]), SOL[k][3]);
    }
    const k = one(Object.keys(SOL)), cls = ['מנסרה', 'פירמידה', 'פאון אחר', 'לא פאון'];
    return fixedChoice(`לאיזו קבוצה שייך הגוף?${solidSVG(k)}`, ['מנסרה', 'פירמידה', 'פאון אחר (לא מנסרה ולא פירמידה)', 'לא פאון'], cls.indexOf(SOL[k][1]), SOL[k][3]);
  }
  // nets
  function netSVG(cells, s) {
    s = s || 26; const W = (Math.max(...cells.map(c => c[0])) + 1) * s, H = (Math.max(...cells.map(c => c[1])) + 1) * s;
    return `<svg viewBox="-2 -2 ${W + 4} ${H + 4}" width="${W + 4}" aria-hidden="true">${cells.map(([x, y]) => `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="#E0E7FF" stroke="#1E1B4B" stroke-width="2.5"/>`).join('')}</svg>`;
  }
  const row4 = () => [[0, 1], [1, 1], [2, 1], [3, 1]];
  function validNet() {
    const r = Math.random();
    if (r < .7) return row4().concat([[rnd(0, 3), 0], [rnd(0, 3), 2]]);
    return r < .85 ? [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]] : [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]];
  }
  function badNet(t) {
    if (t === 0) { const a = rnd(0, 3); let b; do { b = rnd(0, 3); } while (b === a); return row4().concat([[a, 0], [b, 0]]); }
    if (t === 1) return [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
    return [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [rnd(0, 4), 0]];
  }
  const NETS = {
    sqpyr: ['פירמידה מרובעת', `<rect x="60" y="60" width="40" height="40" ${ST} fill="#E0E7FF"/><polygon points="60,60 100,60 80,22" ${ST} fill="#C7D2FE"/><polygon points="60,100 100,100 80,138" ${ST} fill="#C7D2FE"/><polygon points="60,60 60,100 22,80" ${ST} fill="#C7D2FE"/><polygon points="100,60 100,100 138,80" ${ST} fill="#C7D2FE"/>`, 'בסיס מרובע אחד וארבעה משולשים מסביב.'],
    tprism: ['מנסרה משולשת', `<rect x="20" y="50" width="40" height="60" ${ST} fill="#E0E7FF"/><rect x="60" y="50" width="40" height="60" ${ST} fill="#E0E7FF"/><rect x="100" y="50" width="40" height="60" ${ST} fill="#E0E7FF"/><polygon points="60,50 100,50 80,16" ${ST} fill="#C7D2FE"/><polygon points="60,110 100,110 80,144" ${ST} fill="#C7D2FE"/>`, 'שלושה מלבנים (הפאות הצדדיות) ושני משולשים (הבסיסים).'],
    tpyr: ['פירמידה משולשת', `<polygon points="20,140 140,140 80,36" ${ST} fill="#E0E7FF"/><polyline points="50,88 110,88 80,140 50,88" ${ST}/>`, 'ארבעה משולשים: אחד הבסיס ושלושה מסביב שמתקפלים לקודקוד.'],
    box: ['תיבה', `<rect x="10" y="50" width="40" height="50" ${ST} fill="#E0E7FF"/><rect x="50" y="50" width="25" height="50" ${ST} fill="#E0E7FF"/><rect x="75" y="50" width="40" height="50" ${ST} fill="#E0E7FF"/><rect x="115" y="50" width="25" height="50" ${ST} fill="#E0E7FF"/><rect x="10" y="25" width="40" height="25" ${ST} fill="#C7D2FE"/><rect x="10" y="100" width="40" height="25" ${ST} fill="#C7D2FE"/>`, 'שישה מלבנים, בזוגות של מלבנים שווים.'],
    cyl: ['גליל', `<rect x="35" y="55" width="90" height="50" ${ST} fill="#E0E7FF"/><circle cx="80" cy="36" r="19" ${ST} fill="#C7D2FE"/><circle cx="80" cy="124" r="19" ${ST} fill="#C7D2FE"/>`, 'מלבן (המעטפת) ושני עיגולים (הבסיסים).'],
    cone: ['חרוט', `<path d="M80 12 L40 92 A89 89 0 0 0 120 92 Z" ${ST} fill="#E0E7FF"/><circle cx="80" cy="120" r="20" ${ST} fill="#C7D2FE"/>`, 'גזרה של עיגול (המעטפת) ועיגול (הבסיס).']
  };
  function gNets() {
    if (Math.random() < .5) {
      const good = netSVG(validNet()), bads = shuffle([0, 1, 2]).map(t => netSVG(badNet(t)));
      return choice('איזו מהפריסות היא פריסה של קובייה?', good, bads, 'פריסה של קובייה: 6 ריבועים. בשורה של 4 ריבועים צריך ריבוע אחד מעל וריבוע אחד מתחת (לא שניהם באותו צד). אין 5 ריבועים בשורה, ואין גוש של 2 על 2 או 2 על 3.', { four: true, pics: true });
    }
    const k = one(Object.keys(NETS)), others = shuffle(Object.keys(NETS).filter(x => x !== k)).slice(0, 3);
    return choice(`לאיזה גוף שייכת הפריסה?<svg viewBox="0 0 160 160" width="200" role="img" aria-label="פריסה">${NETS[k][1]}</svg>`, NETS[k][0], others.map(x => NETS[x][0]), NETS[k][2]);
  }

  // ================================================================= sets and sections
  const SETS = {
    ops: ['סדר פעולות החשבון', 'סוגריים, כפל וחילוק, חיבור וחיסור', gOps, 10],
    sub: ['חיבור וחיסור במאונך', 'מספרים גדולים, עם פריטה', gSub, 8],
    mul: ['כפל', 'כפל במאונך וכפל עם אפסים', gMul, 8],
    div: ['חילוק ארוך', 'חילוק בחד־ספרתי ובדו־ספרתי', gDiv, 8],
    unk: ['תרגילי נעלמים', 'מספר חסר וחוק הפילוג', gUnk, 8],
    cmp: ['שוויון ואי שוויון', 'בוחרים &lt;, &gt; או =', gCmp, 10],
    fw: ['שבר × שלם', 'כופלים את המונה', gFw, 10],
    ff: ['שבר × שבר', 'מונה × מונה, מכנה × מכנה', gFf, 10],
    mm: ['מעורב × מעורב', 'דרך שבר מדומה', gMm, 8],
    wm: ['שלם × מעורב', 'חוק הפילוג', gWm, 8],
    fdiv: ['שבר כמנת חילוק', 'חילוק שנותן שבר', gFdiv, 8],
    fq: ['שבר מכמות', 'כמה הם ¾ מ־…', gFq, 10],
    fpart: ['שבר כחלק משלם', 'איזה חלק זה?', gFpart, 8],
    fform: ['צורה סופית', 'צמצום והוצאת שלמים', gFform, 8],
    dmean: ['משמעות המספר העשרוני', 'ערך הספרה ושמות המקומות', gDmean, 10],
    dcmp: ['השוואת עשרוניים', '&lt;, &gt; או =', gDcmp, 10],
    dmul: ['כפל עשרוניים', 'סופרים ספרות אחרי הנקודה', gDmul, 10],
    dadd: ['חיבור וחיסור עשרוניים', 'נקודה מתחת לנקודה', gDadd, 8],
    d2f: ['עשרוני ⬅ שבר', 'למשל 0.75 = ¾', gD2f, 8],
    f2d: ['שבר ⬅ עשרוני', 'הרחבה ל־10, 100, 1,000', gF2d, 8],
    dfcmp: ['השוואת שבר ועשרוני', 'הופכים לאותה צורה', gDfcmp, 8],
    word: ['שאלות מילוליות', 'תרגיל ותשובה, כמו במבחן', null, 8],
    est: ['אומדן', 'מעגלים ומעריכים', gEst, 8],
    why: ['נימוקים', 'איזה הסבר נכון?', null, 8],
    eq: ['משוואות ואי שוויון', 'עם נעלמים', gIneq, 8],
    line: ['ישר המספרים', 'שלמים, שברים ועשרוניים', gLine, 8],
    height: ['גובה במשולש ובמקבילית', 'זה גובה או לא?', gHeight, 10],
    para: ['תכונות המקבילית', 'נכון או לא נכון', null, 10],
    vol: ['נפח תיבה וקובייה', 'אורך × רוחב × גובה', gVol, 8],
    solid: ['שיום גופים', 'מנסרה, פירמידה, פאון, לא פאון', gSolid, 10],
    pp: ['פאות, מקצועות וקודקודים', 'במנסרות ובפירמידות', gPP, 8],
    nets: ['פריסות', 'של קובייה ושל גופים אחרים', gNets, 8]
  };
  const bankSet = (bank, n) => shuffle(bank).slice(0, n).map(f => f());
  function makeItems(id, n) {
    if (id === 'word') return bankSet(WORD, n);
    if (id === 'why') return bankSet(WHY, n);
    if (id === 'para') return shuffle(PARA).slice(0, n).map(([s, t, why]) => fixedChoice(`נכון או לא נכון? <br>${s}`, ['✔ נכון', '✘ לא נכון'], t ? 0 : 1, why));
    return Array.from({ length: n }, () => SETS[id][2]());
  }
  const SEC = {
    nat: { t: 'מספרים טבעיים', ic: '🔢', bg: 'var(--primary-soft)', s: 'סדר פעולות, חיבור וחיסור, כפל, חילוק ונעלמים', sets: ['ops', 'sub', 'mul', 'div', 'unk', 'cmp'] },
    frac: { t: 'שברים פשוטים', ic: '🍕', bg: 'var(--orange-soft)', s: 'כפל שברים, שבר כמנה, שבר מכמות, שבר כחלק', sets: ['fw', 'ff', 'mm', 'wm', 'fdiv', 'fq', 'fpart', 'fform'] },
    dec: { t: 'מספרים עשרוניים', ic: '🔟', bg: 'var(--teal-soft)', s: 'משמעות, השוואה, כפל והמרות', sets: ['dmean', 'dcmp', 'dmul', 'dadd', 'd2f', 'f2d', 'dfcmp'] },
    gen: { t: 'נושאים כלליים', ic: '🧠', bg: 'var(--pink-soft)', s: 'שאלות מילוליות, אומדן, נימוקים, משוואות, ישר המספרים', sets: ['word', 'est', 'why', 'eq', 'line'] },
    geo: { t: 'גאומטריה', ic: '📐', bg: 'var(--yellow-soft)', s: 'גבהים, מקבילית, נפח, גופים ופריסות', sets: ['height', 'para', 'vol', 'solid', 'pp', 'nets'] }
  };
  const setOf = {}; Object.keys(SEC).forEach(k => SEC[k].sets.forEach(s => { setOf[s] = k; }));
  const secPct = k => { const v = SEC[k].sets.map(s => S.best[s] || 0); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); };

  // ---------------------------------------------------------------- learning cards
  const ex = (q, a) => `<div class="exm">${q}${a ? ` <span class="muted">⬅</span> ${a}` : ''}</div>`;
  const LEARN = {
    nat: [
      ['🧮 סדר פעולות החשבון', `<div class="rule">1. סוגריים &nbsp; 2. כפל וחילוק, משמאל לימין &nbsp; 3. חיבור וחיסור, משמאל לימין</div>
        ${ex(m('184 : (4 + 2 × 2) × 3'), 'קודם הסוגריים, ובתוכם הכפל קודם: ' + m('4 + 4 = 8'))}${ex(m('184 : 8 × 3'), 'משמאל לימין: ' + m('184 : 8 = 23') + ', ואז ' + m('23 × 3 = 69'))}
        <p class="muted">שימו לב: בעברית קוראים מימין לשמאל, אבל תרגיל חשבון קוראים ופותרים <b>משמאל לימין</b>.</p>`],
      ['➖ חיבור וחיסור במאונך', `<p>כותבים ספרה מתחת לספרה לפי ערך המקום: אחדות מתחת לאחדות. מתחילים מהאחדות.</p>${ex(m('73,461 − 25,839 = 47,622'))}<div class="rule">בדיקה: ${m('47,622 + 25,839 = 73,461')}. בחיסור תמיד אפשר לבדוק בחיבור.</div>`],
      ['✖️ כפל', `<p>כפל במאונך, או פירוק לעשרות ואחדות:</p>${ex(m('58 × 69 = 58 × 60 + 58 × 9'), m('3,480 + 522 = 4,002'))}<p>כפל עם אפסים: כופלים את הספרות ומוסיפים את כל האפסים.</p>${ex(m('8,000 × 70'), m('8 × 7 = 56') + ' ועוד 4 אפסים: ' + m('560,000'))}`],
      ['➗ חילוק ארוך', `${ex(m('3,381 : 7'), m('483'))}${ol([m('33 : 7 = 4') + ', נשאר ' + m(5), 'מורידים את ה־8: ' + m('58 : 7 = 8') + ', נשאר ' + m(2), 'מורידים את ה־1: ' + m('21 : 7 = 3')])}<div class="rule">בדיקה בכפל: ${m('483 × 7 = 3,381')}</div>`],
      ['❓ נעלמים וחוק הפילוג', `${ex(m('___ − 3,625 = 8,837'), 'המחוסר חסר, מוצאים אותו בחיבור: ' + m('8,837 + 3,625 = 12,462'))}${ex(m('1,763 + ___ = 9,230'), 'מחובר חסר, מוצאים בחיסור: ' + m('9,230 − 1,763 = 7,467'))}
        <p>חוק הפילוג עוזר להשלים בלי לחשב הכול:</p>${ex(m('26 × 37 = 37 × 42 − ___ × 37'), m('37 × (42 − 16) = 37 × 26') + ', לכן החסר הוא ' + m(16))}`]
    ],
    frac: [
      ['✖️ שבר × שלם', `<div class="rule">כופלים רק את המונה. המכנה נשאר.</div>${ex(m(`${fr(3, 4)} × 12 = ${fr(36, 4)} = 9`))}${ex(m(`${fr(2, 5)} × 7 = ${fr(14, 5)}`), F(14, 5))}`],
      ['✖️ שבר × שבר', `<div class="rule">מונה × מונה, מכנה × מכנה, ובסוף מצמצמים.</div>${ex(m(`${fr(2, 3)} × ${fr(3, 4)} = ${fr(6, 12)} = ${fr(1, 2)}`))}<p>טיפ: אפשר לצמצם בהצלבה לפני הכפל, וככה המספרים קטנים יותר.</p>`],
      ['✖️ מספר מעורב × מספר מעורב', `<div class="rule">הופכים כל מספר מעורב לשבר מדומה, כופלים, ומחזירים לצורה סופית.</div>${ex(m(`${MX(1, 1, 2)} × ${MX(2, 2, 3)} = ${fr(3, 2)} × ${fr(8, 3)} = ${fr(24, 6)} = 4`))}
        <p>שלם × מעורב: אפשר עם חוק הפילוג.</p>${ex(m(`3 × ${MX(2, 1, 4)} = 3 × 2 + 3 × ${fr(1, 4)} = 6 + ${fr(3, 4)}`), MX(6, 3, 4))}`],
      ['➗ שבר כמנת חילוק', `<div class="rule">${m(`a : b = ${fr('a', 'b')}`)}. קו השבר הוא סימן חילוק.</div>${ex('3 פיצות ל־4 ילדים: ' + m(`3 : 4 = ${fr(3, 4)}`), 'כל ילד מקבל שלושה רבעים')}${ex(m(`7 : 4 = ${fr(7, 4)}`), F(7, 4))}`],
      ['🎯 שבר מכמות, ומהחלק אל השלם', `${ex('כמה הם ' + m(fr(3, 5)) + ' מ־' + m(40) + '?', m('40 : 5 = 8') + ', ' + m('8 × 3 = 24'))}${ex(m(fr(2, 3)) + ' מהכמות הם ' + m(18) + '. מה הכמות?', m('18 : 2 = 9') + ' (שליש), ' + m('9 × 3 = 27'))}<div class="rule">קודם מוצאים חלק אחד, ואז כמה חלקים שצריך.</div>`],
      ['🧩 שבר כחלק משלם', `${ex('12 בנות מתוך 30 תלמידים', m(fr(12, 30)) + ' = ' + F(12, 30))}${ex('15 דקות משעה', m(fr(15, 60)) + ' = ' + F(15, 60))}`],
      ['✅ צורה סופית', `<div class="rule">בסוף כל תרגיל: מצמצמים את השבר, ואם המונה גדול מהמכנה מוציאים שלמים.</div>${ex(m(fr(18, 8)), m(fr(9, 4)) + ' = ' + F(9, 4))}${ex(m(MX(3, 7, 4)), F(19, 4))}`]
    ],
    dec: [
      ['🔍 משמעות המספר העשרוני', `<table class="pv"><tr><th>עשרות</th><th>אחדות</th><th>.</th><th>עשיריות</th><th>מאיות</th><th>אלפיות</th></tr><tr><td></td><td>3</td><td>.</td><td>4</td><td>7</td><td>2</td></tr></table>
        <p>במספר ${m('3.472')} הספרה ${m(7)} היא ${m(7)} מאיות, כלומר ${m('0.07')}.</p>${ex('5 שלמים ו־8 מאיות', m('5.08'))}`],
      ['⚖️ השוואת עשרוניים', `<div class="rule">משלימים אפסים כדי שיהיה אותו מספר ספרות אחרי הנקודה, ואז משווים.</div>${ex(m('0.45 ⬜ 0.405'), m('0.450 &gt; 0.405'))}${ex(m('0.3 ⬜ 0.30'), m('0.30 = 0.30'))}<p class="muted">יותר ספרות לא אומר מספר גדול יותר!</p>`],
      ['➕ חיבור וחיסור', `<div class="rule">נקודה מתחת לנקודה, ומשלימים אפסים.</div>${ex(m('12.5 + 3.75'), m('12.50 + 3.75 = 16.25'))}${ex(m('7 − 2.35'), m('7.00 − 2.35 = 4.65'))}`],
      ['✖️ כפל עשרוניים', `<div class="rule">כופלים בלי הנקודה, סופרים כמה ספרות יש אחרי הנקודה בשני הגורמים ביחד, ומזיזים את הנקודה.</div>${ex(m('3.6 × 1.5'), m('36 × 15 = 540') + ', שתי ספרות: ' + m('5.40 = 5.4'))}${ex(m('0.3 × 0.2'), m('0.06'))}`],
      ['🔄 המרה בין שבר לעשרוני', `${ex(m('0.75'), m(`${fr(75, 100)} = ${fr(3, 4)}`))}${ex(m(fr(3, 5)), m(`${fr(6, 10)} = 0.6`))}${ex(m(fr(3, 8)), m(`${fr(375, 1000)} = 0.375`))}
        <div class="rule">שווה לזכור: ${m(`${fr(1, 2)} = 0.5`)}, ${m(`${fr(1, 4)} = 0.25`)}, ${m(`${fr(3, 4)} = 0.75`)}, ${m(`${fr(1, 5)} = 0.2`)}, ${m(`${fr(1, 8)} = 0.125`)}, ${m(`${fr(1, 10)} = 0.1`)}</div><p>כדי להשוות שבר ועשרוני, הופכים את שניהם לאותה צורה.</p>`]
    ],
    gen: [
      ['📖 שאלות מילוליות', `${ol(['קוראים את כל השאלה.', 'מסמנים את הנתונים ואת מה ששואלים.', 'כותבים תרגיל.', 'פותרים, וכותבים תשובה במילים.'])}<p><b>סכום והפרש:</b> 286 ממתקים בשתי קערות, באחת 28 פחות:</p>${ex(m('(286 − 28) : 2 = 129'), 'ובקערה השנייה ' + m('129 + 28 = 157'))}<p><b>"פי":</b> 468 פאזלים, למתחילים פי 3 פחות: ${m('1 + 3 = 4')} חלקים, ${m('468 : 4 = 117')}</p>`],
      ['🎯 אומדן', `<div class="rule">מעגלים למספרים נוחים ומחשבים בראש.</div>${ex(m('498 × 21'), m('500 × 20 = 10,000'))}${ex(m('3.98 + 5.03'), m('4 + 5 = 9'))}`],
      ['💬 נימוקים', `<p>נימוק טוב אומר <b>למה</b>: חישוב קצר, כלל, או דוגמה נגדית.</p>${ex('למה ' + m('0.5 > 0.45') + '?', m('0.50') + ' הם 50 מאיות, ו־' + m('0.45') + ' הם 45 מאיות')}`],
      ['⚖️ משוואות ואי שוויון', `${ex(m('___ × 6 &lt; 40') + ': מה המספר הגדול ביותר?', m('6 × 6 = 36') + ' ✔, ' + m('7 × 6 = 42') + ' ✘, לכן ' + m(6))}${ex(m('3 × ___ + 5 = 26'), m('26 − 5 = 21') + ', ' + m('21 : 3 = 7'))}`],
      ['📏 ישר המספרים', `<p>סופרים לכמה חלקים מחולקת כל יחידה (בין 0 ל־1). אם יש 4 חלקים, כל חלק הוא ${m(fr(1, 4))}.</p>${lineSVG(2, 4, [{ t: 7, label: '?' }])}<p>הנקודה נמצאת 7 רבעים מה־0: ${m(fr(7, 4))} = ${F(7, 4)} = ${m('1.75')}</p>`]
    ],
    geo: [
      ['📐 גובה במשולש', `<div class="rule">גובה במשולש: קטע שיוצא מקודקוד ומאונך לצלע שמולו (או להמשך שלה).</div><p>בכל משולש יש 3 גבהים. במשולש קהה־זווית יש גבהים מחוץ למשולש.</p>`],
      ['▱ גובה ותכונות המקבילית', `<div class="rule">גובה במקבילית: קטע מאונך בין שתי צלעות מקבילות. לא חייב לצאת מקודקוד.</div>
        <ul class="tl"><li>צלעות נגדיות מקבילות ושוות.</li><li>זוויות נגדיות שוות, וזוויות סמוכות משלימות ל־180°.</li><li>האלכסונים חוצים זה את זה (אבל לא תמיד שווים).</li><li>מלבן, ריבוע ומעוין הם מקביליות מיוחדות. טרפז הוא לא מקבילית.</li></ul>`],
      ['📦 נפח תיבה וקובייה', `<div class="rule">נפח תיבה = אורך × רוחב × גובה. נפח קובייה = מקצוע × מקצוע × מקצוע. היחידה: סמ״ק.</div>${ex('תיבה 5 על 3 על 4 ס״מ', m('5 × 3 × 4 = 60') + ' סמ״ק')}${ex('נפח 120, אורך 6 ורוחב 4', 'גובה: ' + m('120 : 24 = 5'))}`],
      ['🧊 שיום גופים', `<ul class="tl"><li><b>פאון:</b> כל הפאות מצולעים ישרים.</li><li><b>לא פאון:</b> יש משטח עקום (גליל, חרוט, כדור).</li><li><b>מנסרה:</b> שני בסיסים חופפים ומקבילים, והפאות הצדדיות מלבנים. גם תיבה וקובייה הן מנסרות.</li><li><b>פירמידה:</b> בסיס אחד, והפאות הצדדיות משולשים שנפגשים בקודקוד.</li></ul>
        <table class="pv" style="direction:rtl"><tr><th></th><th>פאות</th><th>מקצועות</th><th>קודקודים</th></tr><tr><td>מנסרה (בסיס בן n צלעות)</td><td>${m('n + 2')}</td><td>${m('3 × n')}</td><td>${m('2 × n')}</td></tr><tr><td>פירמידה (בסיס בן n צלעות)</td><td>${m('n + 1')}</td><td>${m('2 × n')}</td><td>${m('n + 1')}</td></tr></table>`],
      ['🗺️ פריסות', `<p>פריסה היא הגוף "פתוח" ושטוח. קובייה: 6 ריבועים. תיבה: 6 מלבנים. מנסרה משולשת: 3 מלבנים ו־2 משולשים. פירמידה מרובעת: ריבוע ו־4 משולשים.</p><div class="row" style="justify-content:center">${netSVG(row4().concat([[1, 0], [2, 2]]))}<span class="muted">פריסה של קובייה ✔</span>${netSVG([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])}<span class="muted">לא פריסה ✘</span></div>`]
    ]
  };

  // ================================================================= runner
  const app = $('#app');
  const footer = '<footer>תרגול לקראת מבחן אמצע השנה במתמטיקה, כיתה ו׳ · כל התרגילים נוצרים מחדש בכל סבב</footer>';
  function parseNum(s) { s = String(s).trim().replace(/\s/g, ''); if (!s) return NaN; if (s.includes('.')) s = s.replace(/,/g, ''); else if (/,\d{3}(,|$)/.test(s)) s = s.replace(/,/g, ''); else s = s.replace(',', '.'); return /^-?\d*\.?\d+$/.test(s) ? Number(s) : NaN; }
  function check(it, box) {
    if (it.kind === 'int' || it.kind === 'dec') {
      const v = parseNum($('#a', box).value);
      if (isNaN(v)) return { st: 'empty' };
      return { st: Math.abs(v - it.ans) < 1e-9 ? 'ok' : 'no', given: $('#a', box).value };
    }
    const w = $('#aw', box).value.trim(), n = $('#an', box).value.trim(), d = $('#ad', box).value.trim();
    if (!w && !n && !d) return { st: 'empty' };
    if ((n && !d) || (!n && d)) return { st: 'empty', msg: 'חסר מונה או מכנה' };
    const W = w ? parseNum(w) : 0, N = n ? parseNum(n) : 0, Dd = d ? parseNum(d) : 1;
    if ([W, N, Dd].some(x => isNaN(x) || x % 1 !== 0) || Dd === 0) return { st: 'empty', msg: 'כתבו רק מספרים שלמים בתיבות' };
    const given = `${w ? w + ' ' : ''}${n ? n + '/' + d : ''}`.trim();
    const T = it.ans, tot = W * Dd + N;
    if (tot * T.d !== T.n * Dd) return { st: 'no', given };
    if (T.d === 1) return n && N !== 0 ? { st: 'mid', given, msg: `הערך נכון, אבל אפשר לכתוב אותו כמספר שלם: ${m(T.n)}` } : { st: 'ok', given };
    if (N >= Dd) return { st: 'mid', given, msg: 'הערך נכון, אבל צריך להוציא שלמים' };
    if (gcd(N, Dd) > 1) return { st: 'mid', given, msg: 'הערך נכון, אבל צריך לצמצם את השבר' };
    return { st: 'ok', given };
  }
  const ansHTML = it => it.kind === 'frac' ? F(it.ans.n, it.ans.d) : it.kind === 'choice' ? it.opts[it.ans] : m(it.kind === 'int' ? nf(it.ans) : String(+it.ans.toFixed(6)));
  function inputHTML(it) {
    if (it.kind === 'choice') return `<div class="opts ${it.one ? 'one' : it.four ? 'four' : ''}">${it.opts.map((o, k) => `<button class="opt" type="button" data-k="${k}">${o}</button>`).join('')}</div>`;
    if (it.kind === 'frac') return `<div class="ans"><span class="fin" dir="ltr"><span><input id="aw" inputmode="numeric" aria-label="שלמים" autocomplete="off"><small>שלמים</small></span><span class="nd"><input id="an" inputmode="numeric" aria-label="מונה" autocomplete="off"><hr><input id="ad" inputmode="numeric" aria-label="מכנה" autocomplete="off"></span></span><button class="btn btn-p" type="button" id="chk">בדיקה ✔</button></div><p class="muted" style="text-align:center;margin:6px 0 0">מספר שלם? כתבו רק בתיבת השלמים. שבר בלי שלמים? השאירו את השלמים ריקים.</p>`;
    return `<div class="ans"><input id="a" inputmode="decimal" autocomplete="off" aria-label="תשובה"><button class="btn btn-p" type="button" id="chk">בדיקה ✔</button></div>`;
  }
  // opts: { section, title, items, test: bool, onDone(pct, results), back() }
  function runSet(box, opts) {
    const items = opts.items; let i = 0, right = 0; const res = []; const t0 = Date.now(); let tick = null;
    function show() {
      if (i >= items.length) return finish();
      const it = items[i]; let tries = 0;
      box.innerHTML = `<div class="ex"><div class="ex-top"><span>${i + 1} / ${items.length}${it.setName ? ` · ${it.setName}` : ''}</span><span>${opts.test ? '<span class="timer" id="tm"></span>' : `✅ ${right}`}</span></div><div class="bar"><i style="width:${100 * i / items.length}%"></i></div>
        <div class="q">${it.q}</div>${inputHTML(it)}<div id="fb"></div></div>`;
      if (opts.test) { const up = () => { const s = Math.floor((Date.now() - t0) / 1000), el = $('#tm', box); if (el) el.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; up(); clearInterval(tick); tick = setInterval(up, 1000); }
      const fb = $('#fb', box);
      const next = () => `<div class="row" style="margin-top:10px;justify-content:center"><button class="btn btn-p" type="button" id="nx">${i + 1 < items.length ? 'הבא ⬅' : 'לתוצאה 🏁'}</button></div>`;
      const done = (ok, given, extraMsg) => {
        if (ok) right++;
        res.push({ it, ok, given });
        answer(opts.section, (it.setId || opts.section) + ':' + i, String(given || ''), ok);
        if (opts.test) { i++; show(); return; }
        tone(ok);
        fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ok ? '✅ נכון! ' + one(['כל הכבוד!', 'מצוין!', 'יפה מאוד!', 'אלופים!']) : `❌ התשובה הנכונה: ${ansHTML(it)}`}${extraMsg ? `<br><span style="font-weight:600">${extraMsg}</span>` : ''}</div>
          ${ok ? `<details class="sol"><summary style="cursor:pointer;font-weight:800">📖 איך פותרים?</summary>${it.sol}</details>` : `<div class="sol"><b class="h">📖 איך פותרים:</b>${it.sol}</div>`}${next()}`;
        $('#nx', box).onclick = () => { i++; show(); };
        $('#nx', box).focus();
      };
      if (it.kind === 'choice') {
        $$('.opt', box).forEach(b => b.onclick = () => {
          const k = +b.dataset.k, ok = k === it.ans;
          if (!opts.test) $$('.opt', box).forEach(x => { x.disabled = true; if (+x.dataset.k === it.ans) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
          done(ok, b.textContent.trim());
        });
        return;
      }
      const go = () => {
        const r = check(it, box);
        if (r.st === 'empty') { fb.innerHTML = `<div class="fb mid">✏️ ${r.msg || 'כתבו תשובה ואז לחצו על בדיקה'}</div>`; return; }
        if (opts.test) return done(r.st === 'ok', r.given);
        if (r.st === 'ok') { $$('input', box).forEach(x => x.disabled = true); $('#chk', box).disabled = true; return done(true, r.given); }
        tries++;
        if (tries < 2) { tone(false); fb.innerHTML = `<div class="fb mid">${r.st === 'mid' ? '🟡 ' + r.msg : '❌ לא בדיוק. בדקו שוב ונסו עוד פעם 💪'}</div>`; return; }
        $$('input', box).forEach(x => x.disabled = true); $('#chk', box).disabled = true;
        done(false, r.given, r.st === 'mid' ? r.msg : '');
      };
      $('#chk', box).onclick = go;
      $$('input', box).forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
      const first = $('input', box); if (first && matchMedia('(hover: hover)').matches) first.focus();
    }
    function finish() {
      clearInterval(tick);
      const pct = Math.round(100 * right / items.length), mins = Math.round((Date.now() - t0) / 60000);
      if (pct >= 80) confetti();
      track('quiz_done', opts.section, null, pct >= 80, pct);
      if (opts.onDone) opts.onDone(pct, res);
      const wrong = res.filter(r => !r.ok);
      const weak = {}; wrong.forEach(r => { if (r.it.setId) weak[r.it.setId] = (weak[r.it.setId] || 0) + 1; });
      box.innerHTML = `<div class="ex done-box"><div class="score">${pct}%</div>${stars(pct)}<p style="font-weight:800;font-size:1.1rem">${praise(pct)}</p>
        <p class="muted">${right} תשובות נכונות מתוך ${items.length}${opts.test ? ` · זמן: ${mins} דקות` : ''}</p>
        ${Object.keys(weak).length ? `<div class="card" style="text-align:start;margin:10px 0"><b>כדאי לחזור על:</b><div class="sets">${Object.keys(weak).map(s => `<a href="#p/${s}"><b>${SETS[s][0]}</b><span>${weak[s]} טעויות · לתרגול ⬅</span></a>`).join('')}</div></div>` : ''}
        ${opts.test && wrong.length ? `<div class="card" style="text-align:start;margin:10px 0"><b>השאלות שטעיתם בהן:</b>${wrong.map(r => `<div class="ex" style="box-shadow:none"><div class="q" style="text-align:start">${r.it.q}</div><div class="fb no">התשובה שלכם: ${esc(r.given || '')} · התשובה הנכונה: ${ansHTML(r.it)}</div><div class="sol"><b class="h">📖 איך פותרים:</b>${r.it.sol}</div></div>`).join('')}</div>` : ''}
        <div class="row" style="justify-content:center"><button class="btn btn-p" type="button" id="again">🔁 עוד סבב</button><button class="btn btn-g" type="button" id="back">חזרה</button></div></div>`;
      $('#again', box).onclick = () => opts.restart();
      $('#back', box).onclick = () => opts.back();
      window.scrollTo(0, 0);
    }
    show();
  }

  // ================================================================= pages
  const head = (ic, t, s) => `<h2><span>${ic}</span>${t}</h2>${s ? `<p class="lead">${s}</p>` : ''}`;
  function daysLeft() { const now = new Date(), ex = new Date(EXAM + 'T08:00:00'); return Math.ceil((ex - new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8)) / 86400000); }
  function home() {
    const dl = daysLeft();
    app.innerHTML = `<section class="hero"><h1>מתמטיקה כיתה ו׳ 📐</h1><p>תרגול לקראת מבחן אמצע השנה. כל הנושאים מהרשימה של המורות, עם הסבר, תרגול בלי סוף ופתרון מלא לכל שאלה.</p>
      ${dl > 0 ? `<span class="count">⏳ עוד <b>${dl}</b> ${dl === 1 ? 'יום' : 'ימים'} למבחן (20.12)</span>` : dl === 0 ? '<span class="count">🍀 המבחן היום! בהצלחה!</span>' : '<span class="count">✔ המבחן היה ב־20.12</span>'}</section>
      <h3>הנושאים למבחן</h3><div class="grid">${Object.keys(SEC).map(k => `<a class="card sec" href="#${k}"><span class="ic" style="background:${SEC[k].bg}">${SEC[k].ic}</span><span><span class="t">${SEC[k].t}</span><br><span class="s">${SEC[k].s}</span><br>${stars(secPct(k))}</span></a>`).join('')}
      <a class="card sec" href="#test"><span class="ic" style="background:var(--primary);color:#fff">📝</span><span><span class="t">מבחן לדוגמה</span><br><span class="s">24 שאלות מכל הנושאים, עם שעון</span><br>${S.test ? `שיא: <b>${S.test}%</b> ${stars(S.test)}` : stars(0)}</span></a></div>
      <div class="row" style="margin-top:14px"><a class="btn btn-o" href="#p/mix">🎲 תרגול מעורב: 12 שאלות</a><a class="btn btn-g" href="#guide">📋 תוכנית חזרה להורים</a></div>${footer}`;
  }
  function section(k) {
    const sc = SEC[k];
    app.innerHTML = `${head(sc.ic, sc.t, 'קודם קוראים את ההסבר, ואז מתרגלים. כל סבב מביא תרגילים חדשים.')}
      ${LEARN[k].map(([t, b], i) => `<details class="learn"${i === 0 ? ' open' : ''}><summary>${t}</summary><div class="body">${b}</div></details>`).join('')}
      <h3>✏️ תרגול</h3><div class="sets">${sc.sets.map(s => `<a href="#p/${s}"><b>${SETS[s][0]}</b><span>${SETS[s][1]}</span><br>${stars(S.best[s] || 0)}${S.best[s] ? ` <span>שיא ${S.best[s]}%</span>` : ''}</a>`).join('')}</div>${footer}`;
  }
  function practice(id) {
    const isMix = id === 'mix';
    if (!isMix && !SETS[id]) return home();
    const sec = isMix ? 'mix' : setOf[id];
    app.innerHTML = `<div class="row" style="justify-content:space-between"><a class="btn btn-g" href="#${isMix ? 'home' : sec}">⬅ חזרה</a></div>${head(isMix ? '🎲' : SEC[sec].ic, isMix ? 'תרגול מעורב' : SETS[id][0], isMix ? '12 שאלות מכל הנושאים.' : SETS[id][1])}<div id="run"></div>${footer}`;
    const start = () => {
      let items;
      if (isMix) { const ids = shuffle(Object.keys(SETS)).slice(0, 12); items = ids.map(s => Object.assign(makeItems(s, 1)[0], { setId: s, setName: SETS[s][0] })); }
      else items = makeItems(id, SETS[id][3]).map(x => Object.assign(x, { setId: id }));
      runSet($('#run'), { section: isMix ? 'mix' : id, items, restart: start, back: () => { location.hash = isMix ? '#home' : '#' + sec; },
        onDone: pct => { if (!isMix) { S.best[id] = Math.max(S.best[id] || 0, pct); save(); } } });
    };
    start();
  }
  const TEST_PLAN = ['ops', 'ops', 'sub', 'mul', 'div', 'unk', 'cmp', 'fw', 'ff', 'mm', 'fdiv', 'fq', 'fpart', 'dmean', 'dcmp', 'dmul', 'd2f', 'dfcmp', 'line', 'word', 'word', 'est', 'height', 'vol'];
  const TEST_SWAP = { word: ['word'], est: ['est', 'why'], height: ['height', 'para'], vol: ['vol', 'solid', 'pp', 'nets'], dfcmp: ['dfcmp', 'f2d'], mm: ['mm', 'wm'], cmp: ['cmp', 'eq'] };
  function test() {
    app.innerHTML = `${head('📝', 'מבחן לדוגמה', '24 שאלות מכל הנושאים, בסדר של מבחן אמיתי. מקבלים את הציון ואת הפתרונות רק בסוף.')}
      <div class="card"><ul class="tl"><li>אפשר להשתמש בדף טיוטה, כמו במבחן.</li><li>שברים: כותבים בצורה סופית (מצמצמים ומוציאים שלמים).</li><li>יש שעון, אבל אין מגבלת זמן. זה תרגול!</li></ul>
      ${S.test ? `<p>השיא שלכם: <b>${S.test}%</b> ${stars(S.test)} (${S.tests} מבחנים)</p>` : ''}<button class="btn btn-o" type="button" id="go">🚀 מתחילים</button></div><div id="run"></div>${footer}`;
    const start = () => {
      const seen = { word: 0 }; let words = shuffle(WORD);
      const items = TEST_PLAN.map(s => { const id = one(TEST_SWAP[s] || [s]); const it = id === 'word' ? words[seen.word++]() : makeItems(id, 1)[0]; return Object.assign(it, { setId: id, setName: SETS[id][0] }); });
      $('.card', app).classList.add('hidden');
      runSet($('#run'), { section: 'test', test: true, items, restart: start, back: () => { location.hash = '#home'; },
        onDone: pct => { S.test = Math.max(S.test || 0, pct); S.tests = (S.tests || 0) + 1; save(); } });
    };
    $('#go').onclick = start;
  }
  function guide() {
    const T = [
      ['מספרים טבעיים', ['סדר פעולות החשבון', 'חיסור', 'כפל', 'חילוק'], 'nat'],
      ['שברים פשוטים', ['כפל: שבר בשבר, שבר בשלם, מעורב במעורב, שלם במעורב', 'שבר כמנת חילוק', 'שבר כחלק מכמות שלמה', 'שבר כחלק משלם'], 'frac'],
      ['מספרים עשרוניים', ['משמעות המספר העשרוני', 'השוואת מספרים עשרוניים', 'כפל עשרוניים'], 'dec'],
      ['נושאים כלליים', ['שאלות מילוליות', 'אומדן', 'נימוקים', 'משוואות שוויון ואי שוויון עם ובלי נעלמים', 'המרה מכתיב עשרוני לשבר פשוט ולהפך', 'השוואת מספרים עשרוניים ושברים פשוטים', 'מיקום מספרים שלמים, עשרוניים ושברים על ישר המספרים', 'הבאת תשובה לצורה סופית (צמצום, המרה למספר מעורב)'], 'gen'],
      ['גאומטריה', ['גובה במשולש ובמקבילית', 'תכונות המקבילית', 'נפח תיבה וקובייה', 'שיום גופים (מנסרות, פירמידות, פאון, לא פאון, אחר)', 'תכונות פירמידה ומנסרה, כולל פריסות'], 'geo']
    ];
    app.innerHTML = `${head('📋', 'להורים: נושאי המבחן ותוכנית חזרה', 'מבחן אמצע השנה בשכבת ו׳ ב־20.12. הנושאים לפי ההודעה של המורות.')}
      <div class="grid">${T.map(([t, l, k], i) => `<div class="card topic"><span class="n">${i + 1}</span><div><b>${t}</b><ul class="tl">${l.map(x => `<li>${x}</li>`).join('')}</ul><a href="#${k}">לתרגול ⬅</a></div></div>`).join('')}</div>
      <h3>🗓️ תוכנית חזרה עד המבחן (בערך 30 עד 40 דקות ביום)</h3>
      <div class="plan"><div><b>יום ג׳ (15.12)</b>מספרים טבעיים: סדר פעולות, חילוק ארוך, נעלמים</div><div><b>יום ד׳ (16.12)</b>שברים: כפל, שבר כמנת חילוק, שבר מכמות, צורה סופית</div>
      <div><b>יום ה׳ (17.12)</b>עשרוניים: משמעות, השוואה, כפל, המרות לשבר ולהפך</div><div><b>יום ו׳ (18.12)</b>גאומטריה: גבהים, מקבילית, נפח, גופים ופריסות</div>
      <div><b>שבת (19.12)</b>שאלות מילוליות, אומדן ונימוקים, ומבחן לדוגמה מלא. חוזרים רק על מה שיצא חלש</div><div><b>יום א׳ (20.12)</b>המבחן 🍀 בבוקר רק עוברים על ההסברים, בלי תרגול חדש</div></div>
      <h3>💡 טיפים</h3><div class="card"><ul class="tl"><li>בכל שבר: לצמצם ולהוציא שלמים. בתרגול האתר מסמן תשובה לא סופית כ"כמעט".</li><li>בעברית כותבים מימין לשמאל, אבל תרגילי חשבון נכתבים ונפתרים <b>משמאל לימין</b>. ככה זה גם באתר.</li><li>בשאלה מילולית: תרגיל + תשובה במילים.</li><li>בסוף כל סבב, האתר מראה על מה כדאי לחזור.</li><li>התרגילים נוצרים מחדש בכל סבב, אז אפשר לתרגל כמה פעמים שרוצים.</li></ul></div>${footer}`;
  }

  // ---------------------------------------------------------------- router
  function route() {
    const page = (location.hash || '#home').slice(1);
    const main = page.split('/')[0];
    $$('#tabs a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (main === 'p' ? setOf[page.split('/')[1]] || 'home' : main)));
    const on = $('#tabs a.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    window.scrollTo(0, 0);
    if (main === 'p') practice(page.split('/')[1]);
    else if (SEC[main]) section(main);
    else ({ home, test, guide }[main] || home)();
    track('view', page);
  }
  window.addEventListener('hashchange', route);

  // ---------------------------------------------------------------- start
  S = readLocal(STORAGE_KEY);
  route();
  window.M6_APP = {
    state: () => S, _gen: { SETS, makeItems, check, F, R, WORD, WHY, PARA },
    initPlatform() {
      if (!window.BP) return;
      BP.init({
        courseId: COURSE_ID, title: 'מתמטיקה · כיתה ו׳ · מבחן אמצע שנה', storageKey: STORAGE_KEY,
        readGuestState: () => readLocal(STORAGE_KEY),
        hasProgress: st => !!st && (st.test || Object.keys(st.best || {}).length),
        onReady: ({ mode, state, serverOk }) => { S = mode === 'user' ? Object.assign(blank(), (serverOk ? state : state || readLocal(BP.storageKey())) || {}) : readLocal(STORAGE_KEY); route(); },
        onLogout: () => { S = readLocal(STORAGE_KEY); route(); }
      });
    }
  };
})();
