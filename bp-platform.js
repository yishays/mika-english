/* =====================================================================
   BriefPrep platform client: login, guest mode, progress sync, activity tracking.
   Used by every course site. Needs bp-config.js and supabase-js loaded first.
   ===================================================================== */
(function () {
  const CFG = window.BP_CONFIG || {};
  const configured = CFG.supabaseUrl && !/PASTE_/.test(CFG.supabaseUrl) && CFG.supabaseAnonKey && !/PASTE_/.test(CFG.supabaseAnonKey);
  const sb = configured && window.supabase ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'bp-auth' }
  }) : null;

  const GUEST_FLAG = 'bp-guest-chosen';
  const GUEST_NAME = 'bp-guest-name';
  function readGuestName() { try { return (localStorage.getItem(GUEST_NAME) || '').trim().slice(0, 40); } catch (e) { return ''; } }
  const SESSION_GAP_MS = 30 * 60 * 1000;
  const HEARTBEAT_MS = 30 * 1000;

  // ---------------- anonymous visitor identity (random, stays on this device) ----------------
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }
  function guestId() {
    let g = null;
    try { g = localStorage.getItem('bp-guest-id'); if (!g) { g = uuid(); localStorage.setItem('bp-guest-id', g); } } catch (e) { g = g || uuid(); }
    return g;
  }
  function deviceType() {
    const ua = navigator.userAgent;
    if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
    return /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop';
  }
  function trafficSource() {
    const q = new URLSearchParams(location.search);
    const utm = q.get('utm_source') || q.get('src');
    if (utm) return utm.slice(0, 60);
    try {
      if (!document.referrer) return '';
      const h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h === location.hostname) return '';
      if (/whatsapp|wa\.me/.test(h)) return 'whatsapp';
      if (/google\./.test(h)) return 'google';
      if (/facebook|fb\./.test(h)) return 'facebook';
      if (/instagram/.test(h)) return 'instagram';
      if (/linkedin|lnkd/.test(h)) return 'linkedin';
      if (/t\.co$|twitter|x\.com/.test(h)) return 'x';
      return h.slice(0, 60);
    } catch (e) { return ''; }
  }

  const BP = {
    sb, configured: !!sb, courseId: null, user: null, profile: null, mode: 'guest',
    accessToken: null, sessionId: null, locked: false, _opts: null,
    _queue: [], _flushTimer: null, _progressTimer: null, _pendingState: null, _lastActive: Date.now(),
    _lastTracked: {}
  };

  // ---------------- UI (scoped styles) ----------------
  const css = `
  .bp-gate{position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:20px;
    background:linear-gradient(160deg,#fef7ff 0%,#ede4f7 55%,#e2f5fc 100%);font-family:Heebo,system-ui,sans-serif;direction:rtl;overflow-y:auto}
  .bp-card{width:100%;max-width:400px;background:#fff;border-radius:24px;padding:28px 22px;box-shadow:0 18px 40px rgb(124 82 170 / .22);display:grid;gap:14px}
  .bp-logo{font-size:2.6rem;text-align:center;line-height:1}
  .bp-title{margin:0;text-align:center;font-size:1.45rem;font-weight:900;color:#2e1a28}
  .bp-sub{margin:0;text-align:center;color:#604868;font-size:.95rem;line-height:1.5}
  .bp-field{display:grid;gap:4px}
  .bp-field label{font-size:.8rem;font-weight:700;color:#604868}
  .bp-field input{min-height:48px;border-radius:14px;border:2px solid #dcc8e0;padding:8px 14px;font:inherit;font-size:16px;direction:ltr;text-align:left;background:#f8eef8}
  .bp-field input:focus{outline:none;border-color:#c2207f;background:#fff}
  .bp-btn{min-height:50px;border-radius:999px;border:0;font:inherit;font-weight:800;font-size:1.02rem;cursor:pointer}
  .bp-btn-primary{background:#c2207f;color:#fff;box-shadow:0 6px 18px rgb(224 64 160 / .32)}
  .bp-btn-primary:disabled{opacity:.6}
  .bp-btn-ghost{background:#f2e8f2;color:#2e1a28}
  .bp-err{background:#fde8e8;color:#c53030;border-radius:12px;padding:10px 12px;font-weight:700;font-size:.9rem;display:none}
  .bp-or{display:flex;align-items:center;gap:10px;color:#907898;font-size:.85rem}
  .bp-or::before,.bp-or::after{content:"";flex:1;height:1px;background:#dcc8e0}
  .bp-note{font-size:.8rem;color:#907898;text-align:center;line-height:1.5}
  .bp-bar{position:fixed;top:calc(8px + env(safe-area-inset-top));left:8px;z-index:90;display:flex;align-items:center;gap:6px;
    background:rgb(255 255 255 / .94);backdrop-filter:blur(6px);border:1.5px solid #dcc8e0;border-radius:999px;padding:4px 6px 4px 12px;
    font-family:Heebo,system-ui,sans-serif;font-size:.82rem;font-weight:700;color:#2e1a28;box-shadow:0 4px 14px rgb(124 82 170 / .18);direction:rtl}
  .bp-dot{width:8px;height:8px;border-radius:50%;background:#907898}
  .bp-dot.ok{background:#157f4b}.bp-dot.busy{background:#d96a00}.bp-dot.off{background:#c53030}
  .bp-bar button,.bp-bar a{border:0;background:#f2e8f2;border-radius:999px;padding:5px 10px;font:inherit;font-size:.78rem;cursor:pointer;color:#2e1a28;text-decoration:none}
  .bp-toast{position:fixed;bottom:calc(76px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:320;background:#2e1a28;color:#fff;
    border-radius:14px;padding:10px 16px;font-family:Heebo,system-ui,sans-serif;font-weight:700;font-size:.92rem;box-shadow:0 8px 24px rgb(0 0 0 / .25);max-width:92vw;text-align:center;direction:rtl}
  .bp-locked{position:fixed;inset-inline:0;top:0;z-index:95;background:#c53030;color:#fff;text-align:center;padding:8px;font-family:Heebo,sans-serif;font-weight:700;font-size:.9rem}
  body.bp-gate-open{overflow:hidden}`;

  function injectCss() {
    if (document.getElementById('bp-css')) return;
    const s = document.createElement('style'); s.id = 'bp-css'; s.textContent = css; document.head.appendChild(s);
  }

  function toast(msg, ms) {
    const t = document.createElement('div'); t.className = 'bp-toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms || 3200);
  }
  BP.toast = toast;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function renderBar() {
    let bar = document.getElementById('bp-bar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'bp-bar'; bar.className = 'bp-bar'; document.body.appendChild(bar); }
    if (BP.mode === 'user') {
      const name = (BP.profile && (BP.profile.display_name || BP.profile.username)) || 'משתמש/ת';
      const isAdmin = BP.profile && ['admin', 'super'].includes(BP.profile.role);
      bar.innerHTML = `<span class="bp-dot ${BP.locked ? 'off' : 'ok'}" id="bp-dot" title="סנכרון"></span>
        <span>👤 ${esc(name)}</span>
        ${isAdmin ? `<a href="admin.html">לוח בקרה</a>` : ''}
        <button type="button" id="bp-logout">יציאה</button>`;
      bar.querySelector('#bp-logout').onclick = () => BP.logout();
    } else {
      const gn = readGuestName();
      bar.innerHTML = `<span class="bp-dot"></span><span>${gn ? '👋 ' + esc(gn) + ' · ' : ''}מצב אורח</span>
        ${BP.configured ? `<button type="button" id="bp-login-open">כניסה</button>` : ''}`;
      const b = bar.querySelector('#bp-login-open'); if (b) b.onclick = () => showGate(true);
    }
  }

  function setDot(cls) { const d = document.getElementById('bp-dot'); if (d) d.className = 'bp-dot ' + cls; }

  function showGate(fromBar) {
    if (!BP.configured) return;
    injectCss();
    closeGate();
    const g = document.createElement('div');
    g.className = 'bp-gate'; g.id = 'bp-gate';
    const title = (BP._opts && BP._opts.title) || 'ברוכים הבאים';
    g.innerHTML = `
      <form class="bp-card" id="bp-login-form" autocomplete="on" novalidate>
        <div class="bp-logo">📚</div>
        <h2 class="bp-title">${esc(title)}</h2>
        <p class="bp-sub">נכנסים עם שם המשתמש והסיסמה שקיבלת, וכל ההתקדמות נשמרת.</p>
        <div class="bp-field"><label for="bp-u">שם משתמש</label>
          <input id="bp-u" name="username" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required></div>
        <div class="bp-field"><label for="bp-p">סיסמה</label>
          <input id="bp-p" name="password" type="password" autocomplete="current-password" required></div>
        <div class="bp-err" id="bp-err"></div>
        <button class="bp-btn bp-btn-primary" type="submit" id="bp-go">כניסה</button>
        <div class="bp-or">או</div>
        <div class="bp-field"><label for="bp-gname">כניסה כאורח: איך קוראים לך? (לא חובה)</label>
          <input id="bp-gname" name="guestname" autocomplete="given-name" maxlength="40" placeholder="למשל: ג׳ואנה" value="${esc(readGuestName())}"></div>
        <button class="bp-btn bp-btn-ghost" type="button" id="bp-guest">${fromBar ? 'חזרה כאורח' : 'המשך כאורח'}</button>
        <div class="bp-note">במצב אורח ההתקדמות נשמרת רק במכשיר הזה, ונמחקת אם מנקים את הדפדפן. אם כתבת שם, הוא נשמר יחד עם נתוני השימוש כדי שנדע מי מתרגל. אפשר גם בלי שם.</div>
      </form>`;
    document.body.appendChild(g);
    document.body.classList.add('bp-gate-open');
    g.querySelector('#bp-guest').onclick = () => {
      const nm = (g.querySelector('#bp-gname').value || '').trim().slice(0, 40);
      const changed = nm !== readGuestName();
      try { localStorage.setItem(GUEST_FLAG, '1'); if (nm) localStorage.setItem(GUEST_NAME, nm); else localStorage.removeItem(GUEST_NAME); } catch (e) {}
      BP.guestName = nm;
      closeGate();
      if (!fromBar) startGuest();
      else { renderBar(); if (changed && BP.mode === 'guest') { BP.sessionId = null; startSession(); } }
    };
    g.querySelector('#bp-login-form').onsubmit = async (e) => {
      e.preventDefault();
      const u = g.querySelector('#bp-u').value.trim().toLowerCase();
      const p = g.querySelector('#bp-p').value;
      const err = g.querySelector('#bp-err');
      const btn = g.querySelector('#bp-go');
      err.style.display = 'none';
      if (!u || !p) { err.textContent = 'צריך למלא שם משתמש וסיסמה'; err.style.display = 'block'; return; }
      btn.disabled = true; btn.textContent = 'נכנסים...';
      const { error } = await sb.auth.signInWithPassword({ email: `${u}@${CFG.emailDomain}`, password: p });
      btn.disabled = false; btn.textContent = 'כניסה';
      if (error) {
        const m = (error.message || '').toLowerCase();
        err.textContent = /banned/.test(m) ? 'החשבון נעול. כדאי לפנות למורה או למנהל.'
          : /invalid|credentials/.test(m) ? 'שם המשתמש או הסיסמה לא נכונים'
          : /fetch|network/.test(m) ? 'אין חיבור לאינטרנט. אפשר להמשיך כאורח ולנסות שוב אחר כך.'
          : 'הכניסה נכשלה: ' + error.message;
        err.style.display = 'block';
        return;
      }
      closeGate();
      const { data } = await sb.auth.getSession();
      await startUser(data.session, true);
    };
    setTimeout(() => { const i = g.querySelector('#bp-u'); if (i) i.focus(); }, 60);
  }

  function closeGate() {
    const g = document.getElementById('bp-gate'); if (g) g.remove();
    document.body.classList.remove('bp-gate-open');
  }

  // ---------------- storage key (separate local cache per user) ----------------
  BP.storageKey = function () {
    const base = (BP._opts && BP._opts.storageKey) || 'bp-state';
    return BP.mode === 'user' && BP.user ? `${base}:u:${BP.user.id}` : base;
  };

  // ---------------- start modes ----------------
  function startGuest() {
    BP.mode = 'guest'; BP.user = null; BP.profile = null; BP.sessionId = null;
    renderBar();
    if (BP._opts.onReady) BP._opts.onReady({ mode: 'guest' });
    startSession();
  }

  async function startUser(session, freshLogin) {
    if (BP.mode === 'guest' && BP._queue.length) await flushEvents(false); // guest events first, under the guest id
    BP.sessionId = null;
    BP.user = session.user; BP.accessToken = session.access_token; BP.mode = 'user';
    try { localStorage.removeItem(GUEST_FLAG); } catch (e) {}
    const { data: prof } = await sb.from('profiles').select('id,username,display_name,role,locked,group_id').eq('id', BP.user.id).maybeSingle();
    BP.profile = prof || { username: (BP.user.email || '').split('@')[0], role: 'user' };
    BP.locked = !!(prof && prof.locked);
    renderBar();
    if (BP.locked) showLockedBanner();
    // Anonymous history from this device joins the account
    if (freshLogin && !BP.locked) {
      try { await sb.rpc('claim_guest', { p_guest: BP.guestId }); } catch (e) {}
    }

    // Progress: server copy wins; if the server is empty, the guest progress on this device moves into the account
    let state = null;
    const { data: row, error } = await sb.from('progress').select('state').eq('user_id', BP.user.id).eq('course_id', BP.courseId).maybeSingle();
    if (!error && row && row.state && Object.keys(row.state).length) {
      state = row.state;
    } else if (freshLogin) {
      const guest = BP._opts.readGuestState && BP._opts.readGuestState();
      if (guest && BP._opts.hasProgress && BP._opts.hasProgress(guest)) {
        state = guest;
        await pushProgress(guest);
        toast('ההתקדמות שעשית כאורח נשמרה בחשבון שלך ✓');
      }
    }
    if (BP._opts.onReady) BP._opts.onReady({ mode: 'user', state, serverOk: !error, profile: BP.profile });
    if (freshLogin) toast(`שלום ${BP.profile.display_name || BP.profile.username}! 👋`);
    await startSession();
  }

  function showLockedBanner() {
    if (document.getElementById('bp-locked')) return;
    const b = document.createElement('div'); b.id = 'bp-locked'; b.className = 'bp-locked';
    b.textContent = 'החשבון נעול על ידי המנהל: אפשר לתרגל, אבל ההתקדמות לא נשמרת.';
    document.body.appendChild(b);
  }

  // ---------------- sessions (time on site) ----------------
  function canTrack() { return BP.configured && !(BP.mode === 'user' && (!BP.user || BP.locked)); }

  async function startSession() {
    if (!canTrack()) return;
    const id = uuid();
    const isUser = BP.mode === 'user';
    const row = {
      id, course_id: BP.courseId,
      user_id: isUser ? BP.user.id : null, guest_id: isUser ? null : BP.guestId,
      user_agent: navigator.userAgent.slice(0, 280), device: deviceType(),
      referrer: BP._source, landing: (location.pathname + location.search).slice(0, 280)
    };
    const gn = isUser ? '' : readGuestName();
    let okRes = await restPost('sessions', gn ? Object.assign({ guest_name: gn }, row) : row);
    if (!okRes && gn) okRes = await restPost('sessions', row); // database not updated yet: send without the name
    if (!okRes) { if (isUser) setDot('off'); return; }
    BP.sessionId = id; BP._lastActive = Date.now();
    BP.track('open', 'site', null, null, null, gn ? { path: location.pathname, guest_name: gn } : { path: location.pathname });
  }

  async function heartbeat() {
    if (!canTrack() || !BP.sessionId || document.hidden) return;
    if (Date.now() - BP._lastActive > SESSION_GAP_MS) { BP.sessionId = null; await startSession(); return; }
    pingSession(false);
  }

  function pingSession(keepalive) {
    if (!BP.sessionId || !canTrack()) return;
    const headers = authHeaders();
    if (BP.mode === 'user') {
      fetch(`${CFG.supabaseUrl}/rest/v1/sessions?id=eq.${BP.sessionId}`, {
        method: 'PATCH', keepalive, headers: Object.assign(headers, { Prefer: 'return=minimal' }),
        body: JSON.stringify({ last_seen_at: new Date().toISOString() })
      }).catch(() => {});
    } else {
      fetch(`${CFG.supabaseUrl}/rest/v1/rpc/guest_heartbeat`, {
        method: 'POST', keepalive, headers, body: JSON.stringify({ p_session: BP.sessionId, p_guest: BP.guestId })
      }).catch(() => {});
    }
  }
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(ev =>
    window.addEventListener(ev, () => { BP._lastActive = Date.now(); }, { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && BP.user) {
      if (Date.now() - BP._lastActive > SESSION_GAP_MS) { BP.sessionId = null; startSession(); }
      BP._lastActive = Date.now();
    } else { flushAll(true); }
  });
  window.addEventListener('pagehide', () => flushAll(true));

  // ---------------- tracking ----------------
  // type: 'answer' | 'game_finish' | 'view' | 'vocab_known' | ... ; correct: true/false/null
  BP.track = function (type, section, itemId, correct, score, detail) {
    if (!canTrack()) return;
    const isUser = BP.mode === 'user';
    BP._queue.push({
      user_id: isUser ? BP.user.id : null, guest_id: isUser ? null : BP.guestId,
      course_id: BP.courseId, session_id: BP.sessionId, type,
      section: section || null, item_id: itemId == null ? null : String(itemId).slice(0, 200),
      correct: typeof correct === 'boolean' ? correct : null,
      score: Number.isFinite(score) ? Math.round(score) : null,
      detail: detail || null, created_at: new Date().toISOString()
    });
    clearTimeout(BP._flushTimer);
    BP._flushTimer = setTimeout(() => flushEvents(false), BP._queue.length >= 20 ? 0 : 3000);
  };

  // An answer is recorded only when it differs from the last recorded answer to the same question
  BP.trackAnswer = function (section, itemId, value, correct, detail) {
    const key = section + '|' + itemId;
    const v = JSON.stringify(value);
    if (BP._lastTracked[key] === v) return;
    BP._lastTracked[key] = v;
    BP.track('answer', section, itemId, correct, null, Object.assign({ answer: value }, detail || {}));
  };

  // Logged-in: the user's token. Guest: only the public key (anonymous, insert-only)
  function authHeaders() {
    const h = { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json' };
    if (BP.mode === 'user' && BP.accessToken) h.Authorization = `Bearer ${BP.accessToken}`;
    return h;
  }

  async function restPost(path, body, extraPrefer, keepalive) {
    if (!BP.configured) return false;
    if (BP.mode === 'user' && !BP.accessToken) return false;
    try {
      const res = await fetch(`${CFG.supabaseUrl}/rest/v1/${path}`, {
        method: 'POST', keepalive: !!keepalive,
        headers: Object.assign(authHeaders(), { Prefer: 'return=minimal' + (extraPrefer ? ',' + extraPrefer : '') }),
        body: JSON.stringify(body)
      });
      return res.ok;
    } catch (e) { return false; }
  }

  async function flushEvents(keepalive) {
    if (!BP._queue.length || !canTrack()) return;
    const batch = BP._queue.splice(0, 50);
    setDot('busy');
    const okRes = await restPost('events', batch, null, keepalive);
    if (!okRes) { BP._queue.unshift(...batch.slice(0, 200)); setDot('off'); return; }
    setDot('ok');
    if (BP._queue.length) flushEvents(keepalive);
  }

  // ---------------- progress sync ----------------
  BP.saveProgress = function (state) {
    if (BP.mode !== 'user' || !BP.user || BP.locked) return;
    BP._pendingState = state;
    clearTimeout(BP._progressTimer);
    BP._progressTimer = setTimeout(() => pushProgress(BP._pendingState), 2500);
  };

  async function pushProgress(state, keepalive) {
    if (!BP.user || BP.locked || !state) return;
    BP._pendingState = null;
    setDot('busy');
    const okRes = await restPost('progress?on_conflict=user_id,course_id',
      { user_id: BP.user.id, course_id: BP.courseId, state, updated_at: new Date().toISOString() },
      'resolution=merge-duplicates', keepalive);
    setDot(okRes ? 'ok' : 'off');
  }

  function flushAll(keepalive) {
    if (BP._pendingState) pushProgress(BP._pendingState, keepalive);
    flushEvents(keepalive);
    pingSession(true);
  }

  BP.logout = async function () {
    flushAll(false);
    await new Promise(r => setTimeout(r, 400));
    await sb.auth.signOut();
    BP.user = null; BP.profile = null; BP.sessionId = null; BP.mode = 'guest'; BP.locked = false;
    const lb = document.getElementById('bp-locked'); if (lb) lb.remove();
    toast('יצאת מהחשבון. עכשיו את/ה במצב אורח.');
    renderBar();
    if (BP._opts.onLogout) BP._opts.onLogout();
    startSession();
  };

  // ---------------- init ----------------
  // opts: { courseId, title, storageKey, readGuestState(), hasProgress(state), onReady({mode,state}), onLogout() }
  BP.init = async function (opts) {
    BP._opts = opts || {}; BP.courseId = opts.courseId;
    BP.guestId = guestId(); BP.guestName = readGuestName(); BP._source = trafficSource();
    injectCss();
    if (!BP.configured) { startGuest(); return; }
    sb.auth.onAuthStateChange((event, session) => {
      BP.accessToken = session ? session.access_token : null;
    });
    setInterval(heartbeat, HEARTBEAT_MS);
    const { data } = await sb.auth.getSession();
    if (data && data.session) { await startUser(data.session, false); return; }
    let guestChosen = false;
    try { guestChosen = localStorage.getItem(GUEST_FLAG) === '1'; } catch (e) {}
    if (guestChosen) startGuest(); else { startGuest(); showGate(false); }
  };

  window.BP = BP;
})();
