/* BriefPrep lightweight page tracker (anonymous). No login, no personal data.
   Usage: <script src="bp-config.js"></script><script src="bp-track.js" data-course="briefprep-landing"></script>
   Then: BPT.event('cta_click', 'hero', 'free-demo') */
(function () {
  const CFG = window.BP_CONFIG || {};
  const me = document.currentScript;
  const COURSE = (me && me.dataset.course) || 'site';
  const on = CFG.supabaseUrl && !/PASTE_/.test(CFG.supabaseUrl) && CFG.supabaseAnonKey;
  const H = { apikey: CFG.supabaseAnonKey, 'Content-Type': 'application/json' };
  const GAP = 30 * 60 * 1000;

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  let guest; try { guest = localStorage.getItem('bp-guest-id'); if (!guest) { guest = uuid(); localStorage.setItem('bp-guest-id', guest); } } catch (e) { guest = uuid(); }
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ? 'tablet' : /Mobi|iPhone|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  function source() {
    const q = new URLSearchParams(location.search);
    const utm = q.get('utm_source') || q.get('src'); if (utm) return utm.slice(0, 60);
    try {
      if (!document.referrer) return '';
      const h = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (h === location.hostname) return '';
      if (/whatsapp|wa\.me/.test(h)) return 'whatsapp';
      if (/google\./.test(h)) return 'google';
      if (/facebook|fb\./.test(h)) return 'facebook';
      if (/instagram/.test(h)) return 'instagram';
      if (/linkedin|lnkd/.test(h)) return 'linkedin';
      return h.slice(0, 60);
    } catch (e) { return ''; }
  }

  let sessionId = null, lastActive = Date.now(), queue = [], timer = null;
  function post(path, body, keepalive) {
    if (!on) return Promise.resolve(false);
    return fetch(`${CFG.supabaseUrl}/rest/v1/${path}`, {
      method: 'POST', keepalive: !!keepalive, headers: Object.assign({ Prefer: 'return=minimal' }, H), body: JSON.stringify(body)
    }).then(r => r.ok).catch(() => false);
  }
  async function start() {
    const id = uuid();
    if (await post('sessions', { id, course_id: COURSE, guest_id: guest, device, referrer: source(),
      landing: (location.pathname + location.search).slice(0, 280), user_agent: navigator.userAgent.slice(0, 280) })) {
      sessionId = id; lastActive = Date.now(); event('open', 'page', null, { path: location.pathname });
    }
  }
  function flush(keepalive) {
    if (!queue.length || !sessionId) return;
    post('events', queue.splice(0, 50), keepalive);
  }
  function event(type, section, item, detail) {
    if (!on) return;
    queue.push({ user_id: null, guest_id: guest, course_id: COURSE, session_id: sessionId, type: String(type).slice(0, 40),
      section: section ? String(section).slice(0, 80) : null, item_id: item == null ? null : String(item).slice(0, 200),
      correct: null, score: null, detail: detail || null, created_at: new Date().toISOString() });
    clearTimeout(timer); timer = setTimeout(() => flush(false), 2500);
  }
  function ping(keepalive) {
    if (!sessionId) return;
    post('rpc/guest_heartbeat', { p_session: sessionId, p_guest: guest }, keepalive);
  }

  // Scroll depth (how far down the page people read)
  const depths = [25, 50, 75, 100]; const hit = new Set();
  window.addEventListener('scroll', () => {
    lastActive = Date.now();
    const h = document.documentElement;
    const pct = Math.round(100 * (h.scrollTop + innerHeight) / Math.max(h.scrollHeight, 1));
    depths.forEach(d => { if (pct >= d && !hit.has(d)) { hit.add(d); event('scroll', 'depth', String(d)); } });
  }, { passive: true });
  ['click', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => { lastActive = Date.now(); }, { passive: true }));
  // Clicks on links that leave the page
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="http"]');
    if (a && a.hostname !== location.hostname) event('outbound', 'link', a.hostname, { href: a.href.slice(0, 180) });
  });
  setInterval(() => {
    if (document.hidden || !sessionId) return;
    if (Date.now() - lastActive > GAP) { sessionId = null; start(); } else ping(false);
  }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(true); ping(true); } });
  addEventListener('pagehide', () => { flush(true); ping(true); });

  window.BPT = { event };
  if (on) start();
})();
