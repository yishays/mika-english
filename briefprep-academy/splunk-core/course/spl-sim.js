/* Mini SPL engine for teaching Splunk search. A simplified simulator, not the real product.
   Commands: search, where, eval, stats, timechart, chart(by one field), table, fields, sort, head, tail,
             dedup, rename, top, rare, rex, lookup, fillnull, bin */
(function (root) {
  'use strict';
  let LANG = 'he';
  const L = (he, en) => (LANG === 'en' ? en : he);
  class SplError extends Error { constructor(m, hint) { super(m); this.hint = hint || ''; } }
  const fail = (m, h) => { throw new SplError(m, h); };

  // ------------------------------------------------------------ sample data (fixed, so everyone gets the same answer)
  const T0 = Date.UTC(2026, 11, 20, 8, 0, 0) / 1000;
  function data() {
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const ev = [], p2 = n => String(n).padStart(2, '0');
    const iso = t => new Date(t * 1000).toISOString().slice(0, 19).replace('T', ' ');
    const ips = ['198.51.100.7', '198.51.100.7', '198.51.100.7', '192.0.2.18', '192.0.2.18', '192.0.2.44', '198.51.100.90', '203.0.113.45'];
    const uris = ['/', '/login', '/cart', '/checkout', '/products', '/products'];
    for (let i = 0; i < 60; i++) {
      const t = T0 + Math.floor(i * 238 + rnd() * 120), clientip = pick(ips), uri = pick(uris), method = uri === '/login' || uri === '/checkout' ? 'POST' : 'GET';
      const status = uri === '/checkout' && t > T0 + 7200 && rnd() < .8 ? 503 : pick([200, 200, 200, 200, 200, 304, 404, 500]);
      const bytes = 300 + Math.floor(rnd() * 9000), host = pick(['web01', 'web02']);
      ev.push({ _time: t, index: 'web', sourcetype: 'access_combined', host, source: '/var/log/nginx/access.log', clientip, method, uri, status: String(status), bytes: String(bytes),
        _raw: `${clientip} - - [${iso(t)}] "${method} ${uri} HTTP/1.1" ${status} ${bytes}` });
    }
    const ssh = (t, user, src, ok) => ev.push({ _time: t, index: 'security', sourcetype: 'linux_secure', host: 'bastion', source: '/var/log/auth.log', user, src, action: ok ? 'success' : 'failure',
      _raw: `${iso(t)} bastion sshd: ${ok ? 'Accepted' : 'Failed'} password for ${user} from ${src} port ${40000 + Math.floor(rnd() * 9999)} ssh2` });
    for (let i = 0; i < 16; i++) ssh(T0 + 600 + i * 840, pick(['dana', 'omer', 'noa', 'backup']), pick(['10.0.0.12', '10.0.0.15', '10.0.0.31']), rnd() > .25);
    for (let i = 0; i < 14; i++) ssh(T0 + 6000 + i * 11, i % 5 === 4 ? 'root' : 'admin', '203.0.113.45', false);
    ssh(T0 + 6170, 'admin', '203.0.113.45', true);
    for (let i = 0; i < 3; i++) ssh(T0 + 9000 + i * 50, 'root', '192.0.2.200', false);
    for (let i = 0; i < 24; i++) {
      const t = T0 + 300 + i * 560, level = pick(['INFO', 'INFO', 'INFO', 'WARN', 'ERROR']), service = pick(['payments', 'orders', 'shipping']), d = 20 + Math.floor(rnd() * 900);
      const order = 'A-' + (1001 + Math.floor(rnd() * 12));
      ev.push({ _time: t, index: 'app', sourcetype: 'shop:app', host: pick(['app01', 'app02']), source: '/opt/shop/app.log', level, service, duration_ms: String(d),
        _raw: `${iso(t)} level=${level} service=${service} duration_ms=${d} Processing OrderID: ${order} finished` });
    }
    return ev.sort((a, b) => b._time - a._time);
  }
  const LOOKUPS = { http_status: { key: 'status', rows: [['200', 'OK', 'success'], ['304', 'Not Modified', 'success'], ['404', 'Not Found', 'client error'], ['500', 'Internal Server Error', 'server error'], ['503', 'Service Unavailable', 'server error']].map(r => ({ status: r[0], status_description: r[1], status_type: r[2] })) } };

  // ------------------------------------------------------------ helpers
  const isNum = v => v !== null && v !== undefined && v !== '' && !Array.isArray(v) && !isNaN(Number(v));
  const nul = v => v === null || v === undefined;
  const list = v => (Array.isArray(v) ? v : [v]);
  const cmp = (a, b) => (isNum(a) && isNum(b) ? Number(a) - Number(b) : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0);
  const round = n => (Number.isInteger(n) ? n : Number(n.toFixed(6)));
  const fmtTime = t => new Date(t * 1000).toISOString().slice(0, 19).replace('T', ' ');
  function splitPipes(src) {
    const out = []; let cur = '', q = false, br = 0;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '\\' && q) { cur += c + (src[++i] || ''); continue; }
      if (c === '"') q = !q;
      if (!q && c === '[') br++; if (!q && c === ']') br--;
      if (c === '|' && !q && !br) { out.push(cur.trim()); cur = ''; } else cur += c;
    }
    if (q) fail(L('חסרות מירכאות סוגרות', 'Missing closing quote'), L('כל " שנפתח צריך להיסגר.', 'Every " that opens must close.'));
    out.push(cur.trim()); return out;
  }
  function lex(s) {
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"' || c === "'") {
        let j = i + 1, v = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\' && (s[j + 1] === '"' || s[j + 1] === '\\')) { v += s[j + 1]; j += 2; } else v += s[j++]; }
        if (j >= s.length) fail(L('חסרות מירכאות סוגרות', 'Missing closing quote'));
        t.push({ k: c === '"' ? 'str' : 'id', v, a: i }); i = j + 1; continue;
      }
      const op = /^(<=|>=|!=|==|&&|\|\||[=<>(),+*\/%])/.exec(s.slice(i));
      if (op) { t.push({ k: 'op', v: op[1], a: i }); i += op[1].length; continue; }
      const w = /^[^\s=<>!(),"'+%\/*]+/.exec(s.slice(i));
      if (!w) fail(L('תו לא צפוי: ', 'Unexpected character: ') + c);
      if (w[0] === '-' ) t.push({ k: 'op', v: '-', a: i }); else t.push({ k: /^-?\d+(\.\d+)?$/.test(w[0]) ? 'num' : 'id', v: w[0], a: i });
      i += w[0].length;
    }
    return t;
  }

  // ------------------------------------------------------------ eval / where expressions
  function parseExpr(src) {
    const t = lex(src); let i = 0;
    const pk = v => t[i] && t[i].k === 'op' && t[i].v === v, kw = w => t[i] && t[i].k === 'id' && t[i].v.toUpperCase() === w;
    const need = v => { if (!pk(v)) fail(L('חסר ', 'Missing ') + v, L('בדקו סוגריים ופסיקים.', 'Check parentheses and commas.')); i++; };
    const or = () => { let a = and(); while (kw('OR') || pk('||')) { i++; const x = a, y = and(); a = r => x(r) === true || y(r) === true; } return a; };
    const and = () => { let a = not(); while (kw('AND') || pk('&&')) { i++; const x = a, y = not(); a = r => x(r) === true && y(r) === true; } return a; };
    const not = () => { if (kw('NOT')) { i++; const x = not(); return r => x(r) !== true; } return rel(); };
    const rel = () => {
      const a = add();
      if (t[i] && t[i].k === 'op' && ['=', '==', '!=', '<', '>', '<=', '>='].includes(t[i].v)) {
        const o = t[i++].v, b = add();
        return r => { const x = a(r), y = b(r); if (nul(x) || nul(y)) return null; const c = cmp(x, y); return o === '=' || o === '==' ? c === 0 : o === '!=' ? c !== 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0; };
      }
      if (kw('IN')) { i++; need('('); const vs = [add()]; while (pk(',')) { i++; vs.push(add()); } need(')'); return r => { const x = a(r); return !nul(x) && vs.some(v => cmp(x, v(r)) === 0); }; }
      if (kw('LIKE')) { i++; const b = add(); return r => like(a(r), b(r)); }
      return a;
    };
    const num2 = (f) => (a, b) => r => { const x = a(r), y = b(r); return isNum(x) && isNum(y) ? round(f(Number(x), Number(y))) : null; };
    const add = () => { let a = mul(); while (pk('+') || pk('-') || (t[i] && t[i].k === 'id' && t[i].v === '.')) { const o = t[i++].v, b = mul(), x = a; a = o === '.' ? r => (nul(x(r)) || nul(b(r)) ? null : String(x(r)) + b(r)) : o === '+' ? r => { const p = x(r), q = b(r); return nul(p) || nul(q) ? null : isNum(p) && isNum(q) ? round(Number(p) + Number(q)) : String(p) + q; } : num2((p, q) => p - q)(x, b); } return a; };
    const mul = () => { let a = un(); while (pk('*') || pk('/') || pk('%')) { const o = t[i++].v, b = un(); a = num2(o === '*' ? (p, q) => p * q : o === '/' ? (p, q) => p / q : (p, q) => p % q)(a, b); } return a; };
    const un = () => { if (pk('-')) { i++; const x = un(); return r => (isNum(x(r)) ? -x(r) : null); } return prim(); };
    const prim = () => {
      const k = t[i]; if (!k) fail(L('הביטוי נגמר באמצע', 'The expression ends too early'));
      if (k.k === 'num') { i++; return () => Number(k.v); }
      if (k.k === 'str') { i++; return () => k.v; }
      if (pk('(')) { i++; const x = or(); need(')'); return x; }
      if (k.k === 'id') {
        i++;
        if (pk('(')) { i++; const a = []; if (!pk(')')) { a.push(or()); while (pk(',')) { i++; a.push(or()); } } need(')'); return fn(k.v.toLowerCase(), a); }
        return r => (r[k.v] === undefined ? null : r[k.v]);
      }
      fail(L('לא הבנתי את החלק ליד: ', 'Could not read the part near: ') + k.v);
    };
    const e = or(); if (i < t.length) fail(L('חלק מיותר בביטוי: ', 'Unexpected part in the expression: ') + t[i].v, L('אולי חסר AND, פסיק או | לפני פקודה חדשה?', 'Maybe an AND, a comma, or a | before a new command is missing?'));
    return e;
  }
  const like = (x, p) => !nul(x) && new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 's').test(String(x));
  function fn(n, a) {
    const F = {
      if: r => (a[0](r) === true ? a[1](r) : a[2](r)),
      case: r => { for (let i = 0; i + 1 < a.length; i += 2) if (a[i](r) === true) return a[i + 1](r); return null; },
      true: () => true, false: () => false, null: () => null,
      coalesce: r => { for (const x of a) { const v = x(r); if (!nul(v)) return v; } return null; },
      isnull: r => nul(a[0](r)), isnotnull: r => !nul(a[0](r)),
      lower: r => (nul(a[0](r)) ? null : String(a[0](r)).toLowerCase()), upper: r => (nul(a[0](r)) ? null : String(a[0](r)).toUpperCase()),
      len: r => (nul(a[0](r)) ? null : String(a[0](r)).length),
      round: r => { const v = a[0](r); return isNum(v) ? Number(Number(v).toFixed(a[1] ? a[1](r) : 0)) : null; },
      match: r => { const v = a[0](r); return !nul(v) && new RegExp(a[1](r)).test(String(v)); }, like: r => like(a[0](r), a[1](r)),
      replace: r => { const v = a[0](r); return nul(v) ? null : String(v).replace(new RegExp(a[1](r), 'g'), String(a[2](r)).replace(/\\(\d)/g, '$$$1')); },
      substr: r => { const v = a[0](r); if (nul(v)) return null; const b = a[1](r) - 1; return a[2] ? String(v).substr(b, a[2](r)) : String(v).slice(b); },
      tonumber: r => (isNum(a[0](r)) ? Number(a[0](r)) : null), tostring: r => (nul(a[0](r)) ? null : String(a[0](r))),
      strftime: r => { const v = a[0](r); if (!isNum(v)) return null; const d = new Date(v * 1000).toISOString(); const m = { Y: d.slice(0, 4), m: d.slice(5, 7), d: d.slice(8, 10), H: d.slice(11, 13), M: d.slice(14, 16), S: d.slice(17, 19) }; return String(a[1](r)).replace(/%([YmdHMS])/g, (_, c) => m[c]); }
    };
    if (!F[n]) fail(L('הפונקציה לא נתמכת בסימולטור: ', 'Function not supported in the simulator: ') + n + '()', L('בפונקציות סטטיסטיות כמו count או sum משתמשים בתוך stats, לא בתוך eval.', 'Statistical functions such as count or sum belong in stats, not in eval.'));
    return F[n];
  }

  // ------------------------------------------------------------ search command
  const wild = (v, p) => new RegExp('^' + String(p).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'is').test(String(v));
  function parseSearch(src, warn) {
    const t = []; const re = /\s*(?:(\()|(\))|([A-Za-z_][\w.:]*)\s*(!=|<=|>=|=|<|>)\s*("(?:\\.|[^"])*"|[^\s()]+)|([A-Za-z_][\w.:]*)\s+IN\s*\(([^)]*)\)|("(?:\\.|[^"])*")|([^\s()]+))/gy;
    let m; re.lastIndex = 0; const s = src.trim();
    while (re.lastIndex < s.length && (m = re.exec(s))) {
      if (m[1]) t.push('('); else if (m[2]) t.push(')');
      else if (m[3]) t.push({ f: m[3], o: m[4], v: m[5].replace(/^"|"$/g, '') });
      else if (m[6]) t.push({ f: m[6], o: 'in', v: m[7].split(',').map(x => x.trim().replace(/^"|"$/g, '')) });
      else { const w = (m[8] || m[9]); t.push(/^(AND|OR|NOT)$/.test(w) ? w : { w: w.replace(/^"|"$/g, '') }); }
    }
    let i = 0;
    const or = () => { let a = and(); while (t[i] === 'OR') { i++; const x = a, y = and(); a = r => x(r) || y(r); } return a; };
    const and = () => { let a = not(); while (i < t.length && t[i] !== 'OR' && t[i] !== ')') { if (t[i] === 'AND') i++; const x = a, y = not(); a = r => x(r) && y(r); } return a; };
    const not = () => { if (t[i] === 'NOT') { i++; const x = not(); return r => !x(r); } return term(); };
    const term = () => {
      const k = t[i++];
      if (k === undefined) fail(L('תנאי החיפוש נגמר באמצע', 'The search condition ends too early'));
      if (k === '(') { const x = or(); if (t[i] !== ')') fail(L('חסר ) בתנאי החיפוש', 'Missing ) in the search condition')); i++; return x; }
      if (typeof k === 'string') fail(L('מיקום לא צפוי של ', 'Unexpected position of ') + k);
      if (k.w !== undefined) { if (/^(and|or|not)$/.test(k.w)) warn(L(`"${k.w}" באותיות קטנות נחשב למילת חיפוש. אופרטורים כותבים באותיות גדולות: ${k.w.toUpperCase()}.`, `Lowercase "${k.w}" is treated as a search word. Write operators in capitals: ${k.w.toUpperCase()}.`)); return r => r._raw !== undefined && wild(r._raw, '*' + k.w + '*'); }
      if (k.f === 'earliest' || k.f === 'latest') { warn(L('בסימולטור כל הנתונים כבר בטווח הזמן, ולכן earliest ו־latest לא משנים את התוצאה.', 'All simulator data is already in range, so earliest and latest do not change the result.')); return () => true; }
      if (k.o === 'in') return r => !nul(r[k.f]) && k.v.some(v => list(r[k.f]).some(x => wild(x, v)));
      return r => { const v = r[k.f]; if (nul(v)) return false; return list(v).some(x => k.o === '=' ? wild(x, k.v) : k.o === '!=' ? !wild(x, k.v) : isNum(x) && isNum(k.v) ? (k.o === '<' ? x - k.v < 0 : k.o === '>' ? x - k.v > 0 : k.o === '<=' ? x - k.v <= 0 : x - k.v >= 0) : false); };
    };
    const e = or(); if (i < t.length) fail(L('יש ) מיותר', 'There is an extra )')); return e;
  }

  // ------------------------------------------------------------ aggregations
  const AGG = ['count', 'c', 'dc', 'distinct_count', 'sum', 'avg', 'mean', 'min', 'max', 'values', 'latest', 'earliest', 'range'];
  function parseAggs(src) {
    let by = []; const m = /^(.*?)(?:\s+by\s+(.+))?$/is.exec(src.trim()); if (m[2]) by = m[2].split(/[\s,]+/).filter(Boolean);
    const aggs = []; let s = m[1].trim();
    while (s) {
      const f = /^,?\s*([A-Za-z_]+)/.exec(s); if (!f) fail(L('לא הבנתי את החלק: ', 'Could not read: ') + s);
      const name = f[1].toLowerCase(); let rest = s.slice(f[0].length), arg = null;
      if (!AGG.includes(name)) fail(L('פונקציה לא מוכרת: ', 'Unknown function: ') + f[1], L('אפשר: count, dc, sum, avg, min, max, values, latest, earliest.', 'Available: count, dc, sum, avg, min, max, values, latest, earliest.'));
      if (/^\s*\(/.test(rest)) { rest = rest.replace(/^\s*\(/, ''); let d = 1, q = false, j = 0; for (; j < rest.length && d; j++) { if (rest[j] === '"') q = !q; if (!q && rest[j] === '(') d++; if (!q && rest[j] === ')') d--; } if (d) fail(L('חסר ) אחרי ', 'Missing ) after ') + f[1]); arg = rest.slice(0, j - 1).trim(); rest = rest.slice(j); }
      let as = arg ? `${name === 'c' ? 'count' : name}(${arg})` : 'count';
      if (!arg && !['count', 'c'].includes(name)) fail(f[1] + L(' צריך שם שדה בסוגריים', ' needs a field name in parentheses'), `${name}(bytes)`);
      const a = /^\s+as\s+("([^"]+)"|[\w.]+)/i.exec(rest); if (a) { as = a[2] || a[1]; rest = rest.slice(a[0].length); }
      const ev = arg && /^eval\((.*)\)$/is.exec(arg);
      aggs.push({ name, arg, as, ev: ev ? parseExpr(ev[1]) : null }); s = rest.trim();
    }
    if (!aggs.length) fail(L('חסרה פונקציה, למשל count', 'A function is missing, for example count'));
    return { aggs, by };
  }
  function agg(a, rows) {
    if (!a.arg) return rows.length;
    let vals = a.ev ? (a.name === 'count' || a.name === 'c' ? rows.filter(r => a.ev(r) === true).map(() => 1) : rows.map(a.ev).filter(v => !nul(v))) : rows.flatMap(r => (nul(r[a.arg]) ? [] : list(r[a.arg])));
    const nums = vals.filter(isNum).map(Number);
    switch (a.name) {
      case 'count': case 'c': return vals.length;
      case 'dc': case 'distinct_count': return new Set(vals.map(String)).size;
      case 'sum': return nums.length ? round(nums.reduce((x, y) => x + y, 0)) : null;
      case 'avg': case 'mean': return nums.length ? round(nums.reduce((x, y) => x + y, 0) / nums.length) : null;
      case 'min': return vals.length ? vals.reduce((x, y) => (cmp(y, x) < 0 ? y : x)) : null;
      case 'max': return vals.length ? vals.reduce((x, y) => (cmp(y, x) > 0 ? y : x)) : null;
      case 'range': return nums.length ? round(Math.max(...nums) - Math.min(...nums)) : null;
      case 'values': return [...new Set(vals.map(String))].sort();
      case 'latest': case 'earliest': { const w = rows.filter(r => !nul(r[a.arg])).sort((x, y) => (a.name === 'latest' ? y._time - x._time : x._time - y._time)); return w.length ? w[0][a.arg] : null; }
    }
  }
  function group(rows, by) {
    const g = new Map();
    rows.forEach(r => { if (by.some(b => nul(r[b]))) return; let combos = [[]]; by.forEach(b => { combos = combos.flatMap(c => list(r[b]).map(v => [...c, v])); }); combos.forEach(c => { const k = JSON.stringify(c.map(String)); if (!g.has(k)) g.set(k, { key: c, rows: [] }); g.get(k).rows.push(r); }); });
    return [...g.values()].sort((a, b) => { for (let i = 0; i < by.length; i++) { const c = cmp(a.key[i], b.key[i]); if (c) return c; } return 0; });
  }
  const span = s => { const m = /^(\d+)(s|m|h|d)$/.exec(s); if (!m) fail(L('span לא תקין: ', 'Invalid span: ') + s, 'span=5m, span=1h, span=1d'); return m[1] * { s: 1, m: 60, h: 3600, d: 86400 }[m[2]]; };
  const names = s => (s.match(/"[^"]+"|[^\s,]+/g) || []).map(x => x.replace(/^"|"$/g, ''));

  // ------------------------------------------------------------ commands. state = { rows, cols (null = events) }
  const CMD = {
    search: (st, a, w) => { const f = parseSearch(a || '*', w); st.rows = st.rows.filter(f); },
    where: (st, a) => { if (!a) fail(L('חסר תנאי אחרי where', 'where needs a condition')); const f = parseExpr(a); st.rows = st.rows.filter(r => f(r) === true); },
    eval: (st, a) => {
      let d = 0, q = false, cur = ''; const parts = []; for (const c of a) { if (c === '"') q = !q; if (!q && c === '(') d++; if (!q && c === ')') d--; if (c === ',' && !d && !q) { parts.push(cur); cur = ''; } else cur += c; } parts.push(cur);
      parts.forEach(p => { const m = /^\s*(?:"([^"]+)"|'([^']+)'|([\w.]+))\s*=(?!=)(.+)$/s.exec(p); if (!m) fail(L('eval נכתב כך: eval שדה=ביטוי', 'eval looks like this: eval field=expression'), 'eval kb=bytes/1024'); const n = m[1] || m[2] || m[3], f = parseExpr(m[4]); st.rows = st.rows.map(r => Object.assign({}, r, { [n]: f(r) })); if (st.cols && !st.cols.includes(n)) st.cols.push(n); });
    },
    stats: (st, a) => { const p = parseAggs(a); const g = p.by.length ? group(st.rows, p.by) : [{ key: [], rows: st.rows }]; st.rows = g.map(x => { const o = {}; p.by.forEach((b, i) => (o[b] = x.key[i])); p.aggs.forEach(z => (o[z.as] = agg(z, x.rows))); return o; }); st.cols = [...p.by, ...p.aggs.map(z => z.as)]; },
    timechart: (st, a) => {
      let sp = 1800; a = a.replace(/\bspan\s*=\s*(\S+)/i, (_, v) => { sp = span(v); return ''; }).replace(/\b(limit|useother|usenull)\s*=\s*\S+/gi, '');
      if (st.rows.some(r => nul(r._time))) fail(L('ל־timechart חייב להיות השדה _time', 'timechart needs the _time field'), L('כנראה פקודה קודמת, כמו stats או table, הסירה אותו.', 'An earlier command such as stats or table probably removed it.'));
      const p = parseAggs(a); if (p.by.length > 1) fail(L('ב־timechart אפשר לפצל לפי שדה אחד', 'timechart can split by one field only')); if (!st.rows.length) { st.cols = ['_time']; return; }
      const b = r => Math.floor(r._time / sp) * sp, ts = st.rows.map(b), lo = Math.min(...ts), hi = Math.max(...ts), sv = p.by.length ? [...new Set(st.rows.map(r => (nul(r[p.by[0]]) ? 'NULL' : String(r[p.by[0]]))))].sort(cmp) : null, out = [];
      for (let t = lo; t <= hi; t += sp) { const rs = st.rows.filter(r => b(r) === t), o = { _time: t }; if (sv) sv.forEach(v => { const x = rs.filter(r => (nul(r[p.by[0]]) ? 'NULL' : String(r[p.by[0]])) === v); p.aggs.forEach(z => (o[p.aggs.length > 1 ? z.as + ': ' + v : v] = agg(z, x))); }); else p.aggs.forEach(z => (o[z.as] = agg(z, rs))); out.push(o); }
      st.rows = out; st.cols = ['_time', ...(sv ? sv.flatMap(v => p.aggs.map(z => (p.aggs.length > 1 ? z.as + ': ' + v : v))) : p.aggs.map(z => z.as))]; st.chart = 'time';
    },
    chart: (st, a) => CMD.stats(st, a.replace(/\bover\b/i, 'by')),
    table: (st, a) => { const n = names(a); if (!n.length) fail(L('table צריך שמות שדות', 'table needs field names')); st.cols = n; st.rows = st.rows.map(r => Object.fromEntries(n.map(k => [k, r[k]]))); },
    fields: (st, a) => { const m = /^([+-])?\s*(.*)$/s.exec(a), n = names(m[2]); if (m[1] === '-') { st.rows = st.rows.map(r => { const o = Object.assign({}, r); n.forEach(k => delete o[k]); return o; }); if (st.cols) st.cols = st.cols.filter(c => !n.includes(c)); } else { const keep = st.cols ? n : [...n, '_time', '_raw']; st.rows = st.rows.map(r => Object.fromEntries(keep.filter(k => k in r).map(k => [k, r[k]]))); if (st.cols) st.cols = st.cols.filter(c => n.includes(c)); } },
    sort: (st, a) => { let lim = Infinity; a = a.trim().replace(/^(\d+)\s+/, (_, n) => { lim = Number(n) || Infinity; return ''; }); const ks = (a.match(/([+-]\s*)?[\w.()]+/g) || []).map(x => ({ d: x[0] === '-' ? -1 : 1, f: x.replace(/^[+-]\s*/, '') })); if (!ks.length) fail(L('sort צריך שם שדה', 'sort needs a field name'), 'sort - count'); st.rows = st.rows.map((r, i) => [r, i]).sort((x, y) => { for (const k of ks) { const p = x[0][k.f], q = y[0][k.f]; const c = nul(p) ? (nul(q) ? 0 : 1) : nul(q) ? -1 : cmp(p, q) * k.d; if (c) return c; } return x[1] - y[1]; }).map(x => x[0]).slice(0, lim); st.sorted = true; },
    head: (st, a) => { st.rows = st.rows.slice(0, a ? Number(a.replace('limit=', '')) || 10 : 10); }, tail: (st, a) => { st.rows = st.rows.slice(-(Number(a) || 10)).reverse(); },
    dedup: (st, a) => { const n = names(a), seen = new Set(); st.rows = st.rows.filter(r => { if (n.some(k => nul(r[k]))) return false; const k = JSON.stringify(n.map(x => r[x])); if (seen.has(k)) return false; seen.add(k); return true; }); },
    rename: (st, a) => { const re = /("([^"]+)"|[\w.()]+)\s+as\s+("([^"]+)"|[\w.]+)/gi; let m, any = false; while ((m = re.exec(a))) { any = true; const x = m[2] || m[1], y = m[4] || m[3]; st.rows = st.rows.map(r => { const o = {}; Object.keys(r).forEach(k => (o[k === x ? y : k] = r[k])); return o; }); if (st.cols) st.cols = st.cols.map(c => (c === x ? y : c)); } if (!any) fail(L('rename נכתב כך: rename ישן AS חדש', 'rename looks like this: rename old AS new')); },
    top: (st, a) => topRare(st, a, -1), rare: (st, a) => topRare(st, a, 1),
    rex: (st, a) => { const f = /\bfield\s*=\s*([\w.]+)/.exec(a), m = /"((?:\\.|[^"\\])*)"\s*$/s.exec(a); if (!m) fail(L('rex צריך ביטוי רגולרי בתוך מירכאות', 'rex needs a regular expression in quotes'), 'rex "user=(?<user>\\w+)"'); const src = m[1].replace(/\\"/g, '"').replace(/\(\?P</g, '(?<'); if (!/\(\?<[A-Za-z_]\w*>/.test(src)) fail(L('חסרה קבוצה עם שם', 'A named group is missing'), L('כך יוצרים שדה חדש: (?<שם_השדה>ביטוי)', 'This is how a new field is created: (?<field_name>pattern)')); let re; try { re = new RegExp(src); } catch (e) { fail(L('ביטוי רגולרי לא תקין', 'Invalid regular expression'), e.message); } const nn = [...src.matchAll(/\(\?<([A-Za-z_]\w*)>/g)].map(x => x[1]); st.rows = st.rows.map(r => { const x = re.exec(String(r[f ? f[1] : '_raw'] || '')); return x ? Object.assign({}, r, Object.fromEntries(nn.filter(n => x.groups[n] !== undefined).map(n => [n, x.groups[n]]))) : r; }); if (st.cols) nn.forEach(n => st.cols.includes(n) || st.cols.push(n)); },
    lookup: (st, a) => { const m = /^(\w+)\s+(\w+)(?:\s+as\s+(\w+))?(?:\s+output(?:new)?\s+(.+))?$/i.exec(a.trim()); if (!m) fail(L('lookup נכתב כך: lookup טבלה שדה OUTPUT שדות', 'lookup looks like this: lookup table field OUTPUT fields'), 'lookup http_status status OUTPUT status_description'); const t = LOOKUPS[m[1]]; if (!t) fail(L('אין טבלה בשם ', 'There is no table named ') + m[1], L('בסימולטור יש טבלה אחת: http_status', 'The simulator has one table: http_status')); const all = Object.keys(t.rows[0]).filter(k => k !== t.key), out = m[4] ? names(m[4]) : all; st.rows = st.rows.map(r => { const h = t.rows.find(x => String(x[m[2]]) === String(r[m[3] || m[2]])); return h ? Object.assign({}, r, Object.fromEntries(out.map(k => [k, h[k]]))) : r; }); if (st.cols) out.forEach(k => st.cols.includes(k) || st.cols.push(k)); },
    fillnull: (st, a) => { let v = 0; a = a.replace(/\bvalue\s*=\s*("([^"]*)"|\S+)/, (_, x, y) => { v = y !== undefined ? y : x; return ''; }); const n = names(a), ks = n.length ? n : st.cols || [...new Set(st.rows.flatMap(Object.keys))]; st.rows = st.rows.map(r => { const o = Object.assign({}, r); ks.forEach(k => { if (nul(o[k])) o[k] = v; }); return o; }); },
    bin: (st, a) => { const m = /span\s*=\s*(\S+)/.exec(a), f = names(a.replace(/span\s*=\s*\S+/, ''))[0]; if (!m || !f) fail(L('bin נכתב כך: bin span=1h _time', 'bin looks like this: bin span=1h _time')); const sp = f === '_time' ? span(m[1]) : Number(m[1]); st.rows = st.rows.map(r => (isNum(r[f]) ? Object.assign({}, r, { [f]: f === '_time' ? Math.floor(r[f] / sp) * sp : `${Math.floor(r[f] / sp) * sp}-${Math.floor(r[f] / sp) * sp + sp}` }) : r)); }
  };
  CMD.bucket = CMD.bin;
  function topRare(st, a, dir) { let lim = 10, pct = true; a = a.replace(/\blimit\s*=\s*(\d+)/, (_, n) => { lim = Number(n) || Infinity; return ''; }).replace(/\bshowperc\s*=\s*(\S+)/, (_, v) => { pct = !/^(f|0)/i.test(v); return ''; }).replace(/^\s*(\d+)\s+/, (_, n) => { lim = Number(n); return ''; }); const n = names(a); if (!n.length) fail(L('חסר שם שדה', 'A field name is missing'), 'top limit=5 clientip'); const g = group(st.rows, n), tot = g.reduce((x, y) => x + y.rows.length, 0); st.rows = g.sort((x, y) => (x.rows.length - y.rows.length) * dir).slice(0, lim).map(x => Object.assign(Object.fromEntries(n.map((k, i) => [k, x.key[i]])), { count: x.rows.length }, pct ? { percent: round(x.rows.length / tot * 100) } : {})); st.cols = [...n, 'count', ...(pct ? ['percent'] : [])]; st.sorted = true; }

  function run(src, lang) {
    LANG = lang || 'he'; const warnings = [], warn = m => warnings.includes(m) || warnings.push(m);
    const parts = splitPipes(src.replace(/```[\s\S]*?```/g, ' ')); let st = { rows: data(), cols: null, chart: null, sorted: false }; const steps = [];
    if (!src.trim()) fail(L('עוד לא כתבתם חיפוש', 'You have not written a search yet'), 'index=web');
    if (parts[0] && !/\bindex\s*(=|IN)/i.test(parts[0])) warn(L('לא ציינתם אינדקס. ב־Splunk אמיתי תמיד כדאי להתחיל ב־index=, זה מהיר ומדויק יותר.', 'You did not name an index. In real Splunk always start with index=, it is faster and more precise.'));
    parts.forEach((p, n) => {
      if (!p) { if (n === 0 && parts.length > 1) return; fail(L('יש | בלי פקודה אחריו', 'There is a | with no command after it')); }
      let c = 'search', a = p;
      if (n > 0 || /^search\s/i.test(p)) { const m = /^([A-Za-z]+)\b\s*(.*)$/s.exec(p); c = m ? m[1].toLowerCase() : ''; a = m ? m[2] : p; }
      if (!CMD[c]) fail(L('פקודה לא מוכרת בסימולטור: ', 'Command not known to the simulator: ') + (c || p), L('נתמכות: ', 'Supported: ') + Object.keys(CMD).filter(k => k !== 'bucket').join(', '));
      if (n === 0) { const bad = /\s(stats|table|timechart|eval|where|sort|top|dedup)\s+[\w-]/i.exec(a); if (bad) warn(L(`נראה שחסר | לפני ${bad[1]}. בלי הקו, Splunk מחפש את המילה עצמה.`, `A | seems to be missing before ${bad[1]}. Without it Splunk searches for the word itself.`)); }
      if (['where', 'eval'].includes(c)) { const u = /[^!<>=]=\s*([A-Za-z]\w*)\s*(?=$|\)|,|AND|OR)/.exec(' ' + a.replace(/"[^"]*"/g, '""')); if (u && st.rows.length && !st.rows.some(r => !nul(r[u[1]])) && !/^(true|false|null)$/i.test(u[1])) warn(L(`ב־${c}, ‏${u[1]} בלי מירכאות הוא שם של שדה, ואין שדה כזה. לטקסט כותבים "${u[1]}".`, `In ${c}, ${u[1]} without quotes is a field name, and there is no such field. For text write "${u[1]}".`)); }
      if (c !== 'sort' && !['head', 'table', 'fields', 'rename', 'eval', 'where', 'top', 'rare', 'fillnull', 'lookup', 'rex', 'dedup', 'search'].includes(c)) st.sorted = false;
      if (c !== 'timechart' && ['stats', 'table', 'top', 'rare', 'chart'].includes(c)) st.chart = null;
      CMD[c](st, a, warn); steps.push({ cmd: c, n: st.rows.length });
    });
    return Object.assign(st, { warnings, steps });
  }
  function same(a, b) {
    if (!!a.cols !== !!b.cols) return false;
    if (!a.cols) return a.rows.length === b.rows.length && a.rows.every((r, i) => r._raw === b.rows[i]._raw);
    if ([...a.cols].sort().join('\u0001') !== [...b.cols].sort().join('\u0001') || a.rows.length !== b.rows.length) return false;
    const c = [...a.cols].sort(), key = r => JSON.stringify(c.map(k => (nul(r[k]) ? '' : isNum(r[k]) ? String(Number(r[k])) : String(r[k])))); let x = a.rows.map(key), y = b.rows.map(key);
    if (b.sorted) { // same order, ties allowed
      const nums = c.filter(k => /count|failures|errors/.test(k)); if (nums.length && !a.rows.every((r, i) => nums.every(k => cmp(r[k], b.rows[i][k]) === 0))) return false;
    }
    x.sort(); y.sort(); return x.every((v, i) => v === y[i]);
  }
  root.SPLSim = { run, same, fmtTime, data, SplError };
})(typeof window !== 'undefined' ? window : globalThis);
