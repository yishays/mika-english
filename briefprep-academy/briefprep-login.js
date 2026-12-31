/* BriefPrep Academy · login screen, activity reporting and progress sync. One file for every course.
   Usage:  <script src="bp-config.js"></script>
           <script src="briefprep-login.js" data-course="course-id" data-progress="localStorage key"></script>
   Guest: name and company are required. Account: email and password.
   Note: this identifies learners. The course files themselves are public on GitHub Pages. */
(function () {
  'use strict';
  const CFG = window.BP_CONFIG || {}, me = document.currentScript, C = window.COURSE || {};
  const COURSE = (me && me.dataset.course) || C.id || 'site', PKEY = (me && me.dataset.progress) || C.storageKey || '';
  const API = CFG.supabaseUrl, KEY = CFG.supabaseAnonKey, on = !!(API && KEY && !/PASTE_/.test(API + KEY));
  const GAP = 30 * 60 * 1000;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));

  const TX = {
    he: {
      tag: 'מרכז הלמידה', all: 'כל יחידות הלימוד', h: 'ברוכים הבאים', p: 'נכנסים פעם אחת, וזה תקף לכל יחידות הלימוד.', tabs: { guest: 'אורח', login: 'כניסה', signup: 'הרשמה' },
      name: 'שם מלא', company: 'שם החברה', email: 'אימייל', pass: 'סיסמה', pass6: 'סיסמה (לפחות 6 תווים)', show: 'הצגה', hide: 'הסתרה',
      goGuest: 'להתחיל ללמוד', goLogin: 'כניסה', goSignup: 'יצירת חשבון', busy: 'רק רגע...',
      nGuest: 'כאורח, ההתקדמות נשמרת רק במכשיר הזה.', nLogin: 'שכחתם סיסמה? פנו למי ששלח לכם את הקורס, ותקבלו סיסמה חדשה.', nSignup: 'עם חשבון, ההתקדמות עוברת איתכם בין מכשירים.',
      priv: 'הפרטים, הזמנים והתשובות נשמרים ומוצגים למנהלי BriefPrep Academy, כדי לעקוב אחרי הלמידה.',
      eName: 'צריך למלא שם מלא', eComp: 'צריך למלא שם חברה', eMail: 'כתובת האימייל לא תקינה', ePass: 'הסיסמה צריכה להכיל לפחות 6 תווים', ePass0: 'צריך למלא סיסמה',
      bad: 'האימייל או הסיסמה לא נכונים', exists: 'כבר יש חשבון עם האימייל הזה. אפשר להיכנס בלשונית "כניסה".', conf: 'צריך קודם לאשר את האימייל, בקישור שנשלח אליכם.', sent: m => `שלחנו מייל אישור לכתובת ${m}. לוחצים על הקישור ואז נכנסים כאן.`,
      rate: 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.', closed: 'ההרשמה סגורה כרגע. אפשר להיכנס כאורח.', locked: 'החשבון נעול. פנו למנהל הקורס.', net: 'אין חיבור לשרת. אפשר להיכנס כאורח ולנסות שוב אחר כך.', fail: 'הפעולה לא הצליחה. נסו שוב, או היכנסו כאורח.',
      asGuest: 'אורח', acct: 'חשבון', toAcct: 'כניסה או הרשמה', edit: 'עדכון פרטים', out: 'יציאה', close: 'סגירה', user: 'המשתמש שלי', lang: 'EN'
    },
    en: {
      tag: 'Learning center', all: 'All learning units', h: 'Welcome', p: 'Sign in once, and it works for every learning unit.', tabs: { guest: 'Guest', login: 'Log in', signup: 'Sign up' },
      name: 'Full name', company: 'Company', email: 'Email', pass: 'Password', pass6: 'Password (at least 6 characters)', show: 'Show', hide: 'Hide',
      goGuest: 'Start learning', goLogin: 'Log in', goSignup: 'Create account', busy: 'One moment...',
      nGuest: 'As a guest, your progress is kept only on this device.', nLogin: 'Forgot your password? Ask whoever sent you the course for a new one.', nSignup: 'With an account, your progress follows you between devices.',
      priv: 'Your details, times and answers are saved and shown to the BriefPrep Academy managers, to follow the learning.',
      eName: 'Please enter your full name', eComp: 'Please enter your company', eMail: 'The email address is not valid', ePass: 'The password needs at least 6 characters', ePass0: 'Please enter your password',
      bad: 'The email or password is incorrect', exists: 'There is already an account with this email. Use the "Log in" tab.', conf: 'Please confirm your email first, using the link we sent.', sent: m => `We sent a confirmation email to ${m}. Click the link, then log in here.`,
      rate: 'Too many attempts. Try again in a few minutes.', closed: 'Sign up is closed right now. You can enter as a guest.', locked: 'This account is locked. Contact the course manager.', net: 'No connection to the server. Enter as a guest and try again later.', fail: 'That did not work. Try again, or enter as a guest.',
      asGuest: 'Guest', acct: 'Account', toAcct: 'Log in or sign up', edit: 'Update details', out: 'Log out', close: 'Close', user: 'My user', lang: 'עב'
    }
  };
  let LANG = document.documentElement.lang === 'en' || new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'he';
  const t = () => TX[LANG];

  // ------------------------------------------------------------------ who is learning
  let guest = ls.get('bp-guest-id'); if (!guest) { guest = uuid(); ls.set('bp-guest-id', guest); }
  let auth = json(ls.get('briefprep-auth')), who = null; // who = { mode:'guest'|'user', id, name, company, email }
  function readGuest() { const g = json(ls.get('briefprep-guest')); return g && g.name && g.company ? g : null; }

  // ------------------------------------------------------------------ server
  async function call(path, body, opt) {
    opt = opt || {}; const h = { apikey: KEY, 'Content-Type': 'application/json' }; if (opt.token) h.Authorization = 'Bearer ' + opt.token; if (opt.prefer) h.Prefer = opt.prefer;
    const r = await fetch(API + path, { method: opt.method || 'POST', headers: h, keepalive: !!opt.keep, body: body == null ? undefined : JSON.stringify(body) });
    const d = json(await r.text()); if (!r.ok) { const e = new Error((d && (d.msg || d.message || d.error_description)) || 'http ' + r.status); e.code = (d && (d.error_code || d.code)) || ''; e.status = r.status; throw e; } return d;
  }
  const ok = p => p.then(() => true, () => false);
  function keepAuth(d) { auth = { at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, id: d.user.id, email: d.user.email, meta: d.user.user_metadata || {} }; ls.set('briefprep-auth', JSON.stringify(auth)); }
  let refreshing = null;
  async function token() {
    const cur = json(ls.get('briefprep-auth')); if (cur && auth && cur.id === auth.id) auth = cur; // another tab may have refreshed
    if (!auth) return null; if (auth.exp - Date.now() > 60000) return auth.at;
    if (!refreshing) refreshing = call('/auth/v1/token?grant_type=refresh_token', { refresh_token: auth.rt }).then(keepAuth).finally(() => { refreshing = null; });
    await refreshing; return auth.at;
  }
  async function write(path, body, opt) { if (!on) return false; try { const tk = who && who.mode === 'user' ? await token() : null; return await ok(call('/rest/v1/' + path, body, Object.assign({ prefer: 'return=minimal', token: tk }, opt))); } catch (e) { return false; } }

  // ------------------------------------------------------------------ activity
  const ua = navigator.userAgent, device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop';
  function source() {
    const q = new URLSearchParams(location.search), u = q.get('utm_source') || q.get('src'); if (u) return u.slice(0, 60);
    try { if (!document.referrer) return ''; const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h === location.hostname) return ''; for (const [re, n] of [[/whatsapp|wa\.me/, 'whatsapp'], [/google\./, 'google'], [/facebook|fb\./, 'facebook'], [/linkedin|lnkd/, 'linkedin']]) if (re.test(h)) return n; return h.slice(0, 60); } catch (e) { return ''; }
  }
  const src = source(), label = () => who.name + ' · ' + who.company;
  let sid = null, active = Date.now(), queue = [], timer = null;
  const ids = () => (who.mode === 'user' ? { user_id: who.id, guest_id: null } : { user_id: null, guest_id: guest });
  async function start() {
    if (!who) return; const id = uuid(), row = Object.assign({ id, course_id: COURSE, device, referrer: src, landing: (location.pathname + location.search).slice(0, 280), user_agent: ua.slice(0, 280) }, ids()); let done = false;
    if (who.mode === 'guest') { done = await write('sessions', Object.assign({ guest_name: label() }, row)) || await write('sessions', Object.assign({ guest_name: label().slice(0, 40) }, row)); }
    if (!done) done = await write('sessions', row);
    if (done) { sid = id; active = Date.now(); event('open', 'page', null, null, null, who.mode === 'guest' ? { path: location.pathname, guest_name: who.name, company: who.company } : { path: location.pathname, company: who.company }); flush(false); }
  }
  async function flush(keep) { if (!queue.length || !sid || !who) return; const b = queue.splice(0, 50).map(e => Object.assign({ session_id: sid, course_id: COURSE }, ids(), e)); if (!await write('events', b, { keep }) && queue.length < 200) queue.unshift(...b); }
  function event(type, section, item, correct, score, detail) {
    if (!on) return;
    queue.push({ type: String(type).slice(0, 40), section: section ? String(section).slice(0, 80) : null, item_id: item == null ? null : String(item).slice(0, 200), correct: typeof correct === 'boolean' ? correct : null, score: Number.isFinite(score) ? Math.round(score) : null, detail: detail || null, created_at: new Date().toISOString() });
    clearTimeout(timer); timer = setTimeout(() => flush(false), 2500);
  }
  function ping(keep) { if (!sid || !who) return; if (who.mode === 'user') write('sessions?id=eq.' + sid, { last_seen_at: new Date().toISOString() }, { method: 'PATCH', keep }); else write('rpc/guest_heartbeat', { p_session: sid, p_guest: guest }, { keep }); }
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(e => addEventListener(e, () => { active = Date.now(); }, { passive: true }));
  setInterval(() => { if (document.hidden || !sid) return; if (Date.now() - active > GAP) { sid = null; start(); } else ping(false); }, 30000);
  const leave = () => { flush(true); ping(true); pushProgress(true); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); }); addEventListener('pagehide', leave);
  window.BPT = { event };

  // ------------------------------------------------------------------ progress for accounts
  let lastSaved = null; // null = not ready yet
  const synced = v => { lastSaved = v; ls.set(PKEY + ':synced', v); ls.set(PKEY + ':owner', who.id); };
  async function pushProgress(keep) {
    if (!who || who.mode !== 'user' || !PKEY || lastSaved === null) return; const cur = ls.get(PKEY), st = cur && cur !== lastSaved ? json(cur) : null; if (!st) return;
    const prev = lastSaved; lastSaved = cur;
    if (await write('progress?on_conflict=user_id,course_id', { user_id: who.id, course_id: COURSE, state: st, updated_at: new Date().toISOString() }, { prefer: 'resolution=merge-duplicates,return=minimal', keep })) { if (who) synced(cur); } else lastSaved = prev;
  }
  setInterval(() => pushProgress(false), 5000);
  async function pullProgress() { // the account copy wins, unless this device holds newer changes of the same user
    if (!PKEY) return false; const cur = ls.get(PKEY) || '', mine = ls.get(PKEY + ':owner') === who.id, base = ls.get(PKEY + ':synced') || '';
    try {
      const d = await call(`/rest/v1/progress?select=state&user_id=eq.${who.id}&course_id=eq.${encodeURIComponent(COURSE)}`, null, { method: 'GET', token: await token() }), st = d && d[0] && d[0].state;
      if (!st || !Object.keys(st).length) { lastSaved = ''; return false; }
      if (stable(st) === stable(json(cur))) { synced(cur); return false; }
      if (mine && cur !== base) { lastSaved = base; return false; }
      const v = JSON.stringify(st); ls.set(PKEY, v); synced(v); location.reload(); return true;
    } catch (e) { lastSaved = mine ? base : ''; return false; }
  }
  const stable = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v));

  // ------------------------------------------------------------------ screen
  const css = `
.pxl{position:fixed;inset:0;z-index:400;overflow-y:auto;display:grid;place-items:center;padding:24px 16px;font-family:Heebo,system-ui,Arial,sans-serif;color:#0F2219;background:#014122;background-image:radial-gradient(90% 70% at 88% 4%,#0B7A43 0%,transparent 60%),radial-gradient(80% 70% at 0% 100%,#06572F 0%,transparent 65%),linear-gradient(160deg,#014122,#01301A)}
.pxl *{box-sizing:border-box}.pxl [hidden]{display:none!important}
.pxl .ring{position:fixed;width:520px;height:520px;border-radius:50%;border:64px solid rgb(126 226 168 / .07);inset-inline-end:-190px;top:-170px;pointer-events:none}
.pxl .ring.b{width:360px;height:360px;border-width:44px;inset-inline:-150px auto;top:auto;bottom:-140px}
.pxl .in{position:relative;width:100%;max-width:420px}
.pxl .brand{display:flex;align-items:baseline;justify-content:center;gap:8px;color:#fff;direction:ltr;margin-bottom:4px}
.pxl .brand b{font:900 2.5rem/1 Arial,sans-serif;letter-spacing:-.04em}.pxl .brand b i{color:#7EE2A8;font-style:normal}.pxl .brand span{font-size:1.35rem;font-weight:600;color:#7EE2A8}
.pxl .course{text-align:center;color:#CFF5DE;font-weight:700;margin:0 0 18px;font-size:1rem}
.pxl .card{position:relative;display:block;background:#fff;border-radius:22px;padding:24px 22px 18px;box-shadow:0 24px 60px rgb(0 0 0 / .35)}
.pxl h2{margin:0;font-size:1.5rem;font-weight:900;color:#014122;line-height:1.25}.pxl .sub{margin:4px 0 16px;color:#3A5246;font-size:.95rem;line-height:1.5}
.pxl .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#E8F5EE;border-radius:14px;padding:4px;margin:0 0 16px}
.pxl .tabs button{border:0;background:transparent;border-radius:11px;min-height:42px;font:700 .98rem/1 Heebo,system-ui,Arial,sans-serif;color:#3A5246;cursor:pointer;padding:0 6px}
.pxl .tabs button[aria-selected=true]{background:#014122;color:#fff}
.pxl label{display:block;font-weight:700;font-size:.92rem;margin:0 0 4px}.pxl .f{margin-bottom:12px;position:relative}
.pxl input{width:100%;min-height:48px;border:1.5px solid #B9CEC2;border-radius:12px;padding:10px 14px;font:500 16px/1.3 inherit;font-family:inherit;color:#0F2219;background:#fff}
.pxl input:focus{outline:3px solid rgb(31 164 99 / .35);border-color:#0B7A43}.pxl input[aria-invalid=true]{border-color:#B42318}
.pxl .ltr{direction:ltr;text-align:left}.pxl .pw input{padding-right:76px}
.pxl .eye{position:absolute;right:6px;bottom:6px;height:36px;border:0;border-radius:9px;background:#E8F5EE;color:#014122;font:700 .8rem Heebo,system-ui,Arial,sans-serif;padding:0 10px;cursor:pointer}
.pxl .go{width:100%;min-height:50px;border:0;border-radius:14px;background:#0B7A43;color:#fff;font:800 1.08rem Heebo,system-ui,Arial,sans-serif;cursor:pointer;margin-top:4px}
.pxl .go:hover{background:#06572F}.pxl .go:disabled{opacity:.65;cursor:default}.pxl button:focus-visible,.pxc button:focus-visible{outline:3px solid #1FA463;outline-offset:2px}
.pxl .msg{border-radius:12px;padding:10px 12px;font-weight:700;font-size:.92rem;margin-bottom:12px;background:#FDECEA;color:#B42318}.pxl .msg.good{background:#E8F5EE;color:#06572F}
.pxl .note{margin:12px 0 0;font-size:.88rem;color:#3A5246;text-align:center;line-height:1.5}.pxl .priv{margin:14px auto 0;font-size:.8rem;color:#CFE8DA;text-align:center;line-height:1.5;max-width:44ch}
.pxl .top{position:absolute;top:18px;inset-inline-end:16px;display:flex;gap:6px}.pxl .top button{border:0;border-radius:10px;background:#E8F5EE;color:#014122;min-width:40px;height:36px;font:800 .85rem Heebo,system-ui,Arial,sans-serif;cursor:pointer}
.pxl .head{padding-inline-end:92px}
body.pxl-on{overflow:hidden}
#px-back{display:block;background:#E8F5EE;color:#014122;font:700 .9rem/1.3 Heebo,Arial,sans-serif;text-decoration:none;padding:10px 16px;border-bottom:1px solid #CFE0D6}#px-back:hover{text-decoration:underline}
.pxc{position:relative;display:flex}.pxc>button{width:40px;height:40px;border-radius:50%;border:2px solid #7EE2A8;background:#06572F;color:#fff;font:800 1rem Heebo,Arial,sans-serif;cursor:pointer;padding:0}
.pxc .pop{position:absolute;top:48px;inset-inline-end:-40px;width:236px;background:#fff;color:#0F2219;border-radius:16px;box-shadow:0 14px 40px rgb(0 0 0 / .28);padding:14px;z-index:60;font-family:Heebo,Arial,sans-serif}
.pxc .pop b{display:block;font-size:1rem;overflow-wrap:anywhere}.pxc .pop small{display:block;color:#3A5246;font-size:.85rem;overflow-wrap:anywhere}
.pxc .pop button{display:block;width:100%;min-height:42px;margin-top:8px;border:0;border-radius:11px;background:#E8F5EE;color:#014122;font:700 .92rem Heebo,system-ui,Arial,sans-serif;cursor:pointer}
@media(max-width:430px){.top .top-progress .bar{width:34px}.pxl{padding:18px 12px}.pxl .card{padding:20px 16px 16px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let box = null, tab = 'guest', vals = {}, closable = false, msg = null, lastFocus = null;
  const field = (k, lab, type, ac, cls) => `<div class="f ${type === 'password' ? 'pw' : ''}"><label for="px-${k}">${lab}</label><input id="px-${k}" name="${k}" type="${type}" class="${cls || ''}" autocomplete="${ac}" value="${type === 'password' ? '' : esc(vals[k])}" maxlength="${k === 'email' ? 120 : k === 'pass' ? 72 : 40}" ${type === 'email' ? 'autocapitalize="off" spellcheck="false"' : ''} required>${type === 'password' ? `<button type="button" class="eye" aria-controls="px-${k}">${t().show}</button>` : ''}</div>`;
  function draw(focus) {
    const s = t();
    const panes = {
      guest: field('name', s.name, 'text', 'name') + field('company', s.company, 'text', 'organization'),
      login: field('email', s.email, 'email', 'username', 'ltr') + field('pass', s.pass, 'password', 'current-password', 'ltr'),
      signup: field('name', s.name, 'text', 'name') + field('company', s.company, 'text', 'organization') + field('email', s.email, 'email', 'username', 'ltr') + field('pass', s.pass6, 'password', 'new-password', 'ltr')
    };
    box.dir = LANG === 'he' ? 'rtl' : 'ltr'; box.lang = LANG;
    box.innerHTML = `<div class="ring"></div><div class="ring b"></div><div class="in"><div class="brand" aria-label="BriefPrep Academy"><b>briefprep<i>.</i></b><span>Academy</span></div><p class="course">${s.tag}</p>
      <div class="card"><div class="top"><button type="button" data-x="lang">${s.lang}</button>${closable ? `<button type="button" data-x="close" aria-label="${s.close}">✕</button>` : ''}</div>
      <div class="head"><h2 id="px-h">${s.h}</h2></div><p class="sub">${s.p}</p>
      <div class="tabs" role="tablist">${Object.keys(s.tabs).map(k => `<button type="button" role="tab" aria-selected="${k === tab}" data-tab="${k}">${s.tabs[k]}</button>`).join('')}</div>
      <form novalidate>${panes[tab]}<div class="msg ${msg && msg.good ? 'good' : ''}" role="alert" ${msg ? '' : 'hidden'}>${msg ? esc(msg.text) : ''}</div>
      <button class="go" type="submit">${{ guest: s.goGuest, login: s.goLogin, signup: s.goSignup }[tab]}</button></form><p class="note">${{ guest: s.nGuest, login: s.nLogin, signup: s.nSignup }[tab]}</p></div><p class="priv">${s.priv}</p></div>`;
    box.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { grab(); tab = b.dataset.tab; msg = null; draw(true); }));
    box.querySelector('[data-x=lang]').onclick = () => { grab(); LANG = LANG === 'he' ? 'en' : 'he'; const b = document.getElementById('lang-btn'); if (b && document.documentElement.lang !== LANG) b.click(); msg = null; draw(); };
    const x = box.querySelector('[data-x=close]'); if (x) x.onclick = close;
    const e = box.querySelector('.eye'); if (e) e.onclick = () => { const i = box.querySelector('#px-pass'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; e.textContent = v ? t().hide : t().show; };
    box.querySelector('form').onsubmit = submit;
    if (focus !== undefined || matchMedia('(hover:hover)').matches) { const i = box.querySelector('input'); if (i && matchMedia('(hover:hover)').matches) i.focus(); }
  }
  function grab() { box.querySelectorAll('input').forEach(i => { if (i.name !== 'pass') vals[i.name] = i.value; }); }
  function say(text, k, good) { const m = box.querySelector('.msg'); m.textContent = text; m.hidden = false; m.classList.toggle('good', !!good); box.querySelectorAll('input').forEach(i => i.setAttribute('aria-invalid', String(i.name === k))); if (k) box.querySelector('#px-' + k).focus(); }
  function open(startTab, canClose) {
    if (box) return; const g = readGuest(); vals = { name: g ? g.name : '', company: g ? g.company : '', email: '' }; tab = startTab; closable = !!canClose; msg = null; lastFocus = document.activeElement;
    box = document.createElement('div'); box.className = 'pxl'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'px-h');
    document.body.appendChild(box); document.body.classList.add('pxl-on'); [...document.body.children].forEach(n => { if (n !== box && n.tagName !== 'SCRIPT') n.inert = true; });
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && closable) close(); }); draw();
  }
  function close() { if (!box) return; box.remove(); box = null; document.body.classList.remove('pxl-on'); [...document.body.children].forEach(n => { n.inert = false; }); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function why(e) {
    const c = String(e.code), m = (e.message || '').toLowerCase(), s = t();
    if (!e.status) return s.net; if (/invalid_credentials/.test(c) || /invalid login/.test(m)) return s.bad; if (/already|exists/.test(c + m)) return s.exists; if (/not_confirmed/.test(c) || /not confirmed/.test(m)) return s.conf;
    if (/banned/.test(c + m)) return s.locked; if (e.status === 429 || /rate/.test(c)) return s.rate; if (/signup_disabled|not allowed/.test(c + m)) return s.closed; if (/weak_password/.test(c)) return s.ePass; if (/email/.test(c) && /invalid/.test(c + m)) return s.eMail; return s.fail;
  }
  async function submit(ev) {
    ev.preventDefault(); grab(); const s = t(), name = clean(vals.name, 40), company = clean(vals.company, 40), email = String(vals.email || '').trim().toLowerCase(), pi = box.querySelector('#px-pass'), pass = pi ? pi.value : '';
    if (tab !== 'login') { if (name.length < 2) return say(s.eName, 'name'); if (company.length < 2) return say(s.eComp, 'company'); }
    if (tab !== 'guest') { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say(s.eMail, 'email'); if (tab === 'signup' ? pass.length < 6 : !pass) return say(tab === 'signup' ? s.ePass : s.ePass0, 'pass'); }
    if (tab === 'guest') { ls.set('briefprep-guest', JSON.stringify({ name, company })); const wasIn = who; close(); if (wasIn) await flush(false); enter({ mode: 'guest', name, company }); return; }
    const b = box.querySelector('.go'), bt = b.textContent; b.disabled = true; b.textContent = s.busy;
    try {
      const d = tab === 'login' ? await call('/auth/v1/token?grant_type=password', { email, password: pass }) : await call('/auth/v1/signup', { email, password: pass, data: { display_name: `${name} · ${company}`, full_name: name, company, app: 'briefprep-academy' } });
      if (!d || !d.access_token) { const known = d && Array.isArray(d.identities) && !d.identities.length; b.disabled = false; b.textContent = bt; return known ? say(s.exists) : say(s.sent(email), null, true); }
      await flush(false); keepAuth(d); close(); await enter(null, true);
    } catch (e) { if (!box) return; b.disabled = false; b.textContent = bt; say(why(e)); }
  }

  // ------------------------------------------------------------------ way back to the academy home page
  const BASE = me && me.src ? new URL('.', me.src).href : '';
  function drawBack() {
    const bar = document.querySelector('header.top'); if (!bar || !BASE || new URL('.', location.href).href === BASE) return;
    let a = document.getElementById('px-back'); if (!a) { a = document.createElement('a'); a.id = 'px-back'; a.href = BASE; bar.insertAdjacentElement('afterend', a); }
    a.textContent = (LANG === 'he' ? '→ ' : '← ') + t().all;
  }

  // ------------------------------------------------------------------ user button in the header
  let chip = null;
  function drawChip(openPop) {
    const bar = document.querySelector('header.top'); if (!bar || !who) return; const s = t();
    if (!chip) { chip = document.createElement('div'); chip.className = 'pxc'; const l = document.getElementById('lang-btn'); l && l.parentNode === bar ? bar.insertBefore(chip, l.nextSibling) : bar.appendChild(chip); document.addEventListener('click', e => { if (!chip.contains(e.target)) drawChip(false); }); }
    chip.innerHTML = `<button type="button" aria-expanded="${!!openPop}" aria-label="${s.user}: ${esc(who.name)}">${esc((who.name || '?').charAt(0).toUpperCase())}</button>${openPop ? `<div class="pop"><b><bdi>${esc(who.name)}</bdi></b><small><bdi>${esc(who.company)}</bdi></small><small><bdi>${who.mode === 'user' ? esc(who.email) : s.asGuest}</bdi></small>${who.mode === 'user' ? `<button type="button" data-x="out">${s.out}</button>` : `<button type="button" data-x="acct">${s.toAcct}</button><button type="button" data-x="edit">${s.edit}</button>`}</div>` : ''}`;
    chip.firstChild.onclick = e => { e.stopPropagation(); drawChip(!openPop); };
    const q = k => chip.querySelector(`[data-x=${k}]`); if (q('out')) q('out').onclick = logout; if (q('acct')) q('acct').onclick = () => { drawChip(false); open('signup', true); }; if (q('edit')) q('edit').onclick = () => { drawChip(false); open('guest', true); };
  }
  async function logout() { await pushProgress(false); await flush(false); try { await call('/auth/v1/logout', {}, { token: await token() }); } catch (e) {} auth = null; ls.del('briefprep-auth'); ls.del('briefprep-guest'); try { Object.keys(localStorage).filter(k => /^briefprep-.+-v\d+(:owner|:synced)?$/.test(k)).forEach(ls.del); } catch (e) {} guest = uuid(); ls.set('bp-guest-id', guest); location.hash = '#home'; location.reload(); }

  async function enter(g, fresh) {
    sid = null;
    if (g) who = g; else { const m = auth.meta || {}; who = { mode: 'user', id: auth.id, email: auth.email, name: m.full_name || m.display_name || (auth.email || '').split('@')[0], company: m.company || '' }; if (fresh) { try { await call('/rest/v1/rpc/claim_guest', { p_guest: guest }, { token: await token() }); } catch (e) {} } if (await pullProgress()) return; }
    drawChip(false); start(); window.BriefPrepLogin.who = who; dispatchEvent(new CustomEvent('briefprep:enter'));
  }
  async function boot() {
    new MutationObserver(() => { const l = document.documentElement.lang === 'en' ? 'en' : 'he'; if (l !== LANG) { LANG = l; ls.set('briefprep-academy-lang', l); drawBack(); if (box) { grab(); draw(); } drawChip(false); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (auth && auth.id) { try { await token(); await enter(null); return; } catch (e) { if (!e.status) { await enter(null); return; } auth = null; ls.del('briefprep-auth'); } }
    const g = readGuest(); if (g) enter({ mode: 'guest', name: g.name, company: g.company }); else open('guest', false);
  }
  // For the home page: progress of every unit saved in the account
  window.BriefPrepLogin = { who: null, async progress() { if (!who || who.mode !== 'user') return {}; try { const d = await call(`/rest/v1/progress?select=course_id,state&user_id=eq.${who.id}`, null, { method: 'GET', token: await token() }); return Object.fromEntries((d || []).map(x => [x.course_id, x.state])); } catch (e) { return {}; } } };
  drawBack(); boot();
})();
