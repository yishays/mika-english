/* =====================================================================
   Mini SPL2 engine for teaching Splunk Edge Processor pipelines.
   Supports a teaching subset of the edgeProcessor profile:
     $pipeline = | from $source | <commands> | into $destination;
   Commands: where, eval, rex, fields, rename, route, thru, branch, into
   Functions: replace, lower, upper, len, substr, if, case, coalesce, isnull,
              isnotnull, match, tostring, tonumber, sha256, md5(→sha256 note), strptime, now
   It is a simplified simulator, not the real product.
   ===================================================================== */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- SHA-256 (sync, small)
  function sha256(str) {
    const utf8 = unescape(encodeURIComponent(String(str)));
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bytes = []; for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));
    const bitLen = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bitLen >>> (i * 8)) & 0xff);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < bytes.length; i += 64) {
      const w = new Array(64);
      for (let t = 0; t < 16; t++) w[t] = (bytes[i + 4 * t] << 24) | (bytes[i + 4 * t + 1] << 16) | (bytes[i + 4 * t + 2] << 8) | bytes[i + 4 * t + 3];
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = H.map((v, k) => (v + [a, b, c, d, e, f, g, h][k]) | 0);
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }

  // ---------------------------------------------------------------- errors
  let LANG = 'he';
  const L = (he, en) => (LANG === 'en' ? en : he);
  class SplError extends Error { constructor(msg, hint) { super(msg); this.hint = hint || ''; } }

  // ---------------------------------------------------------------- tokenizer
  const KEYWORDS = new Set(['AND', 'OR', 'NOT', 'AS', 'IN', 'LIKE', 'TRUE', 'FALSE', 'NULL']);
  function tokenize(src) {
    const t = []; let i = 0;
    const isId = c => /[A-Za-z0-9_.]/.test(c);
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '"' ) {
        let j = i + 1, s = '';
        while (j < src.length && src[j] !== '"') { if (src[j] === '\\' && j + 1 < src.length) { s += src[j] + src[j + 1]; j += 2; continue; } s += src[j++]; }
        if (j >= src.length) throw new SplError(L('מחרוזת לא נסגרה: חסר " בסוף', 'Unclosed string: missing " at the end'), L('כל מחרוזת צריכה להיפתח ולהיסגר במירכאות כפולות.', 'Every string must open and close with double quotes.'));
        t.push({ type: 'str', value: s.replace(/\\"/g, '"') }); i = j + 1; continue;
      }
      if (c === "'") {
        let j = i + 1; while (j < src.length && src[j] !== "'") j++;
        if (j >= src.length) throw new SplError(L("שם בגרש בודד לא נסגר", "Unclosed single-quoted name"), L("שם שדה בגרשיים נכתב כך: 'my-field'", "A quoted field name looks like this: 'my-field'"));
        t.push({ type: 'id', value: src.slice(i + 1, j) }); i = j + 1; continue;
      }
      // regex literal: /.../flags  (only where an expression is expected)
      const L = t[t.length - 1], L2 = t[t.length - 2], L3 = t[t.length - 3];
      const regexCtx = !L || L.type === 'op' || (L.type === 'sym' && ['(', ','].includes(L.value)) ||
        (L.type === 'id' && L.value === 'rex') ||
        (L.type === 'id' && L2 && L2.type === 'op' && L2.value === '=' && L3 && L3.type === 'id' && ['field', 'mode', 'max_match'].includes(L3.value)) ||
        (L.type === 'num' && L2 && L2.type === 'op' && L2.value === '=' && L3 && L3.type === 'id' && L3.value === 'max_match');
      if (c === '/' && regexCtx && src.indexOf('/', i + 1) > i) {
        let j = i + 1, s = '';
        while (j < src.length && src[j] !== '/') { if (src[j] === '\\') { s += src[j] + src[j + 1]; j += 2; continue; } s += src[j++]; }
        if (j >= src.length) throw new SplError(L('ביטוי רגולרי לא נסגר: חסר / בסוף', 'Unclosed regular expression: missing / at the end'));
        j++; let flags = ''; while (j < src.length && /[a-z]/.test(src[j])) flags += src[j++];
        t.push({ type: 're', value: s, flags }); i = j; continue;
      }
      if (/[0-9]/.test(c)) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; t.push({ type: 'num', value: parseFloat(src.slice(i, j)) }); i = j; continue; }
      if (c === '$') { let j = i + 1; while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++; t.push({ type: 'var', value: src.slice(i, j) }); i = j; continue; }
      if (isId(c)) {
        let j = i; while (j < src.length && isId(src[j])) j++;
        const w = src.slice(i, j);
        if (KEYWORDS.has(w.toUpperCase())) t.push({ type: 'kw', value: w.toUpperCase() }); else t.push({ type: 'id', value: w });
        i = j; continue;
      }
      const two = src.slice(i, i + 2);
      if (['==', '!=', '<=', '>='].includes(two)) { t.push({ type: 'op', value: two }); i += 2; continue; }
      if ('<>=+-*%'.includes(c)) { t.push({ type: 'op', value: c }); i++; continue; }
      if (c === '/') { t.push({ type: 'op', value: '/' }); i++; continue; }
      if ('|,;()[]'.includes(c)) { t.push({ type: 'sym', value: c }); i++; continue; }
      throw new SplError(L(`תו לא מוכר: "${c}"`, `Unknown character: "${c}"`));
    }
    t.push({ type: 'eof' });
    return t;
  }

  // ---------------------------------------------------------------- parser
  function Parser(tokens) { this.t = tokens; this.p = 0; }
  Parser.prototype = {
    peek(o = 0) { return this.t[this.p + o]; },
    next() { return this.t[this.p++]; },
    isSym(v) { const k = this.peek(); return k.type === 'sym' && k.value === v; },
    isOp(v) { const k = this.peek(); return k.type === 'op' && k.value === v; },
    isKw(v) { const k = this.peek(); return k.type === 'kw' && k.value === v; },
    expectSym(v, msg) { if (!this.isSym(v)) throw new SplError(msg || L(`חסר "${v}"`, `Missing "${v}"`)); return this.next(); },

    // ---- expressions (precedence: OR < AND < NOT < comparison < + - < * / %)
    expr() { return this.or(); },
    or() { let l = this.and(); while (this.isKw('OR')) { this.next(); l = { k: 'or', l, r: this.and() }; } return l; },
    and() { let l = this.not(); while (this.isKw('AND')) { this.next(); l = { k: 'and', l, r: this.not() }; } return l; },
    not() { if (this.isKw('NOT')) { this.next(); return { k: 'not', e: this.not() }; } return this.cmp(); },
    cmp() {
      let l = this.add();
      const k = this.peek();
      if (k.type === 'op' && ['=', '==', '!=', '<', '>', '<=', '>='].includes(k.value)) { this.next(); return { k: 'cmp', op: k.value === '=' ? '==' : k.value, l, r: this.add() }; }
      if (this.isKw('IN')) {
        this.next(); this.expectSym('(', 'אחרי IN צריך סוגריים: field IN ("a", "b")');
        const list = []; if (!this.isSym(')')) { list.push(this.expr()); while (this.isSym(',')) { this.next(); list.push(this.expr()); } }
        this.expectSym(')', 'חסרה ")" בסוף רשימת IN'); return { k: 'in', l, list };
      }
      if (this.isKw('LIKE')) { this.next(); return { k: 'like', l, r: this.add() }; }
      return l;
    },
    add() { let l = this.mul(); while (this.isOp('+') || this.isOp('-')) { const op = this.next().value; l = { k: 'bin', op, l, r: this.mul() }; } return l; },
    mul() { let l = this.unary(); while (this.isOp('*') || this.isOp('/') || this.isOp('%')) { const op = this.next().value; l = { k: 'bin', op, l, r: this.unary() }; } return l; },
    unary() { if (this.isOp('-')) { this.next(); return { k: 'neg', e: this.unary() }; } return this.prim(); },
    prim() {
      const k = this.next();
      if (k.type === 'num') return { k: 'lit', v: k.value };
      if (k.type === 'str') return { k: 'lit', v: k.value };
      if (k.type === 're') return { k: 're', src: k.value, flags: k.flags };
      if (k.type === 'kw' && (k.value === 'TRUE' || k.value === 'FALSE')) {
        if (this.isSym('(') && this.peek(1).type === 'sym' && this.peek(1).value === ')') { this.next(); this.next(); }
        return { k: 'lit', v: k.value === 'TRUE' };
      }
      if (k.type === 'kw' && k.value === 'NULL') return { k: 'lit', v: null };
      if (k.type === 'sym' && k.value === '(') { const e = this.expr(); this.expectSym(')', 'חסרה ")" סוגרת'); return e; }
      if (k.type === 'id') {
        if (this.isSym('(')) {
          this.next(); const args = [];
          if (!this.isSym(')')) { args.push(this.expr()); while (this.isSym(',')) { this.next(); args.push(this.expr()); } }
          this.expectSym(')', `חסרה ")" בסוף הפונקציה ${k.value}()`);
          return { k: 'call', name: k.value.toLowerCase(), args };
        }
        return { k: 'field', name: k.value };
      }
      throw new SplError(L(`ציפיתי לערך או לשם שדה, אבל קיבלתי "${k.value ?? 'סוף השורה'}"`, `Expected a value or field name, but got "${k.value ?? 'end of line'}"`));
    },

    // ---- commands
    // pipeline := ("|" command)* ; returns list of commands; stops at ']' or ';' or eof
    commands() {
      const cmds = [];
      while (this.isSym('|')) {
        this.next();
        cmds.push(this.command());
      }
      return cmds;
    },
    command() {
      const k = this.next();
      if (k.type !== 'id' && k.type !== 'kw') throw new SplError(L(`אחרי "|" צריך לבוא שם של פקודה`, `A command name must follow "|"`));
      const name = String(k.value).toLowerCase();
      switch (name) {
        case 'from': {
          const v = this.next();
          if (v.type !== 'var') throw new SplError(L('from צריך לקבל משתנה מקור, למשל: from $source', 'from needs a source variable, for example: from $source'));
          return { c: 'from', src: v.value };
        }
        case 'into': {
          const v = this.next();
          if (v.type !== 'var') throw new SplError(L('into צריך לקבל משתנה יעד, למשל: into $destination', 'into needs a destination variable, for example: into $destination'));
          return { c: 'into', dest: v.value };
        }
        case 'where': return { c: 'where', e: this.expr() };
        case 'eval': {
          const list = [];
          do {
            if (list.length) this.next();
            const f = this.next(); if (f.type !== 'id') throw new SplError(L('אחרי eval צריך שם שדה, למשל: eval index="security"', 'eval needs a field name, for example: eval index="security"'));
            if (!this.isOp('=')) throw new SplError(L(`חסר "=" אחרי ${f.value} ב־eval`, `Missing "=" after ${f.value} in eval`));
            this.next(); list.push({ f: f.value, e: this.expr() });
          } while (this.isSym(','));
          return { c: 'eval', list };
        }
        case 'rex': {
          let field = '_raw', re = null, maxMatch = 1, mode = null;
          while (!this.isSym('|') && !this.isSym(';') && !this.isSym(']') && this.peek().type !== 'eof') {
            const a = this.next();
            if (a.type === 'id' && (a.value === 'field' || a.value === 'max_match' || a.value === 'mode') && this.isOp('=')) {
              this.next(); const v = this.next();
              if (a.value === 'field') field = v.value; else if (a.value === 'max_match') maxMatch = v.value; else mode = v.value;
            } else if (a.type === 'str' || a.type === 're') { re = a.value; }
            else throw new SplError(L('rex נכתב כך: rex field=_raw /(?<status>\\d{3})/', 'rex is written like this: rex field=_raw /(?<status>\\d{3})/'));
          }
          if (re == null) throw new SplError(L('ל־rex חסר ביטוי רגולרי עם קבוצה בשם, למשל /(?<status>\\d{3})/', 'rex is missing a regular expression with a named group, for example /(?<status>\\d{3})/'));
          if (!/\(\?P?<[A-Za-z_][A-Za-z0-9_]*>/.test(re)) throw new SplError(L('ב־rex צריך קבוצה בשם: (?<name>...)', 'rex needs a named group: (?<name>...)'), L('השם בתוך <> הוא שם השדה החדש שייווצר.', 'The name inside <> is the new field that will be created.'));
          return { c: 'rex', field, re, maxMatch, mode };
        }
        case 'fields': {
          let mode = '+'; if (this.isOp('-') || this.isOp('+')) mode = this.next().value;
          const list = [];
          do { if (list.length) this.next(); const f = this.next(); if (f.type !== 'id') throw new SplError(L('fields מקבל רשימת שמות שדות', 'fields takes a list of field names')); list.push(f.value); } while (this.isSym(','));
          return { c: 'fields', mode, list };
        }
        case 'rename': {
          const list = [];
          do {
            if (list.length) this.next();
            const a = this.next(); if (!this.isKw('AS')) throw new SplError(L('rename נכתב כך: rename old AS new', 'rename is written like this: rename old AS new')); this.next(); const b = this.next();
            list.push([a.value, b.value]);
          } while (this.isSym(','));
          return { c: 'rename', list };
        }
        case 'route': {
          const pred = this.expr();
          this.expectSym(',', 'אחרי התנאי של route צריך פסיק ואז נתיב בסוגריים מרובעים: route x == "a", [ | into $destination2 ]');
          return { c: 'route', pred, sub: this.subpipe('route') };
        }
        case 'thru': return { c: 'thru', sub: this.subpipe('thru') };
        case 'branch': {
          const subs = [this.subpipe('branch')];
          while (this.isSym(',')) { this.next(); subs.push(this.subpipe('branch')); }
          return { c: 'branch', subs };
        }
        case 'stats': case 'lookup': case 'mvexpand': case 'expand': case 'flatten': case 'spath': case 'ocsf': case 'decrypt': case 'replace':
          throw new SplError(L(`הפקודה ${name} קיימת ב־Edge Processor, אבל הסימולטור הזה לא מריץ אותה.`, `${name} exists in Edge Processor, but this simulator does not run it.`), L('בסימולטור אפשר להשתמש ב: where, eval, rex, fields, rename, route, thru, branch.', 'In the simulator you can use: where, eval, rex, fields, rename, route, thru, branch.'));
        default:
          throw new SplError(L(`הפקודה "${name}" לא קיימת ב־Edge Processor`, `The command "${name}" does not exist in Edge Processor`), L('פקודות נפוצות: where, eval, rex, fields, rename, route, thru, branch, into.', 'Common commands: where, eval, rex, fields, rename, route, thru, branch, into.'));
      }
    },
    subpipe(cmd) {
      this.expectSym('[', `${cmd} צריך נתיב בסוגריים מרובעים: [ | ... | into $destination2 ]`);
      const cmds = this.commands();
      this.expectSym(']', `חסר "]" שסוגר את הנתיב של ${cmd}`);
      if (!cmds.length || cmds[cmds.length - 1].c !== 'into') throw new SplError(L(`כל נתיב של ${cmd} חייב להסתיים ב־into $destination...`, `Every ${cmd} path must end with into $destination...`));
      return cmds;
    }
  };

  function parseModule(src) {
    const p = new Parser(tokenize(src));
    const imports = [];
    // optional import statements
    while (p.peek().type === 'id' && p.peek().value === 'import') {
      p.next(); const what = p.next().value; if (p.peek().type === 'id' && p.peek().value === 'from') { p.next(); }
      while (!p.isSym(';') && p.peek().type !== 'eof' && !(p.peek().type === 'var')) p.next();
      if (p.isSym(';')) p.next();
      imports.push(what);
    }
    const v = p.next();
    if (v.type !== 'var' || v.value !== '$pipeline') throw new SplError(L('צינור חייב להתחיל ב־$pipeline =', 'A pipeline must start with $pipeline ='), L('למשל: $pipeline = | from $source | into $destination;', 'For example: $pipeline = | from $source | into $destination;'));
    if (!p.isOp('=')) throw new SplError(L('חסר "=" אחרי $pipeline', 'Missing "=" after $pipeline'));
    p.next();
    const cmds = p.commands();
    if (!cmds.length || cmds[0].c !== 'from') throw new SplError(L('הפקודה הראשונה חייבת להיות from $source', 'The first command must be from $source'));
    if (p.isSym(';')) p.next(); else if (p.peek().type !== 'eof') throw new SplError(L(`משהו לא צפוי ליד "${p.peek().value}"`, `Something unexpected near "${p.peek().value}"`), L('אולי חסר "|" לפני פקודה?', 'Maybe a "|" is missing before a command?'));
    else throw new SplError(L('חסר ";" בסוף הצינור', 'Missing ";" at the end of the pipeline'));
    if (p.peek().type !== 'eof') throw new SplError(L('יש טקסט אחרי ה־";" שסוגר את הצינור', 'There is text after the ";" that closes the pipeline'));
    // validation
    const usesRoute = JSON.stringify(cmds).includes('"c":"route"');
    if (usesRoute && !imports.includes('route')) throw new SplError(L('route דורש שורת import בראש המודול', 'route needs an import line at the top'), L('הוסיפו בשורה הראשונה: import route from /splunk.ingest.commands;', 'Add as the first line: import route from /splunk.ingest.commands;'));
    const last = cmds[cmds.length - 1];
    if (!['into', 'branch'].includes(last.c)) throw new SplError(L('הצינור חייב להסתיים ב־into $destination (או ב־branch שבו כל נתיב נגמר ב־into)', 'The pipeline must end with into $destination (or a branch whose paths all end with into)'));
    return { imports, cmds };
  }

  // ---------------------------------------------------------------- evaluation
  function toRegex(src, flags) {
    let s = String(src).replace(/\(\?P</g, '(?<');
    const f = (flags || '').replace(/[^gimsuy]/g, '');
    try { return new RegExp(s, f); } catch (e) { throw new SplError(L(`ביטוי רגולרי לא תקין: ${src}`, `Invalid regular expression: ${src}`)); }
  }
  function truthy(v) { return !(v === null || v === undefined || v === false || v === '' || v === 0); }
  function num(v) { const n = typeof v === 'number' ? v : parseFloat(v); return isNaN(n) ? null : n; }
  function cmpVals(a, b) {
    const na = num(a), nb = num(b);
    if (na !== null && nb !== null && typeof a !== 'boolean' && typeof b !== 'boolean') return na < nb ? -1 : na > nb ? 1 : 0;
    const sa = String(a), sb = String(b); return sa < sb ? -1 : sa > sb ? 1 : 0;
  }
  function evalE(e, ev) {
    switch (e.k) {
      case 'lit': return e.v;
      case 're': return { re: e.src, flags: e.flags };
      case 'field': return Object.prototype.hasOwnProperty.call(ev, e.name) ? ev[e.name] : null;
      case 'neg': return -num(evalE(e.e, ev));
      case 'not': return !truthy(evalE(e.e, ev));
      case 'and': return truthy(evalE(e.l, ev)) && truthy(evalE(e.r, ev));
      case 'or': return truthy(evalE(e.l, ev)) || truthy(evalE(e.r, ev));
      case 'cmp': {
        const a = evalE(e.l, ev), b = evalE(e.r, ev);
        if (a === null || b === null) return e.op === '!=' ? a !== b : (e.op === '==' ? a === b : false);
        const c = cmpVals(a, b);
        return { '==': c === 0, '!=': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[e.op];
      }
      case 'in': { const a = evalE(e.l, ev); return e.list.some(x => cmpVals(a, evalE(x, ev)) === 0); }
      case 'like': {
        const a = evalE(e.l, ev), pat = String(evalE(e.r, ev));
        const re = new RegExp('^' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 's');
        return a !== null && re.test(String(a));
      }
      case 'bin': {
        const a = evalE(e.l, ev), b = evalE(e.r, ev);
        if (e.op === '+') { const na = num(a), nb = num(b); return (na !== null && nb !== null && typeof a !== 'string' && typeof b !== 'string') ? na + nb : String(a ?? '') + String(b ?? ''); }
        const na = num(a), nb = num(b); if (na === null || nb === null) return null;
        return { '-': na - nb, '*': na * nb, '/': nb === 0 ? null : na / nb, '%': na % nb }[e.op];
      }
      case 'call': return callFn(e.name, e.args, ev);
    }
    throw new SplError(L('ביטוי לא נתמך', 'Unsupported expression'));
  }
  const FN = {
    replace(args, ev) {
      if (args.length !== 3) throw new SplError(L('replace מקבל 3 ערכים: replace(field, /regex/, "החלפה")', 'replace takes 3 arguments: replace(field, /regex/, "replacement")'));
      const s = evalE(args[0], ev), r = evalE(args[1], ev), rep = evalE(args[2], ev);
      if (s === null) return null;
      const re = typeof r === 'object' && r ? toRegex(r.re, (r.flags || '') + 'g') : toRegex(String(r), 'g');
      return String(s).replace(re, String(rep).replace(/\\(\d)/g, '$$$1'));
    },
    lower: (a, ev) => { const v = evalE(a[0], ev); return v === null ? null : String(v).toLowerCase(); },
    upper: (a, ev) => { const v = evalE(a[0], ev); return v === null ? null : String(v).toUpperCase(); },
    len: (a, ev) => { const v = evalE(a[0], ev); return v === null ? null : String(v).length; },
    substr: (a, ev) => { const v = evalE(a[0], ev); if (v === null) return null; const s = num(evalE(a[1], ev)) || 1; const l = a[2] ? num(evalE(a[2], ev)) : undefined; return String(v).substr(s - 1, l); },
    if: (a, ev) => truthy(evalE(a[0], ev)) ? evalE(a[1], ev) : evalE(a[2], ev),
    case: (a, ev) => { for (let i = 0; i + 1 < a.length; i += 2) if (truthy(evalE(a[i], ev))) return evalE(a[i + 1], ev); return null; },
    coalesce: (a, ev) => { for (const x of a) { const v = evalE(x, ev); if (v !== null && v !== undefined && v !== '') return v; } return null; },
    isnull: (a, ev) => { const v = evalE(a[0], ev); return v === null || v === undefined; },
    isnotnull: (a, ev) => { const v = evalE(a[0], ev); return !(v === null || v === undefined); },
    match: (a, ev) => { const v = evalE(a[0], ev); const r = evalE(a[1], ev); if (v === null) return false; return (typeof r === 'object' && r ? toRegex(r.re, r.flags) : toRegex(String(r))).test(String(v)); },
    tostring: (a, ev) => { const v = evalE(a[0], ev); return v === null ? null : String(v); },
    tonumber: (a, ev) => num(evalE(a[0], ev)),
    sha256: (a, ev) => { const v = evalE(a[0], ev); return v === null ? null : sha256(v); },
    now: () => Math.floor(Date.now() / 1000),
    strptime: (a, ev) => {
      const v = evalE(a[0], ev); if (v === null) return null;
      const d = Date.parse(String(v).replace(/^(\d{4})-(\d{2})-(\d{2})[ T]/, '$1-$2-$3T'));
      return isNaN(d) ? null : Math.floor(d / 1000);
    }
  };
  FN.md5 = (a, ev) => { throw new SplError(L('בסימולטור הזה השתמשו ב־sha256() במקום md5()', 'In this simulator use sha256() instead of md5()')); };
  function callFn(name, args, ev) {
    if (!FN[name]) throw new SplError(L(`הפונקציה ${name}() לא קיימת בסימולטור`, `The function ${name}() does not exist in the simulator`), L('פונקציות זמינות: replace, lower, upper, len, substr, if, case, coalesce, isnull, isnotnull, match, tostring, tonumber, sha256, strptime, now', 'Available functions: replace, lower, upper, len, substr, if, case, coalesce, isnull, isnotnull, match, tostring, tonumber, sha256, strptime, now'));
    return FN[name](args, ev);
  }

  // run a list of commands on a list of events. Returns nothing; delivers into sinks.
  function runCmds(cmds, events, ctx, path) {
    let cur = events;
    for (let i = 0; i < cmds.length; i++) {
      const c = cmds[i];
      ctx.steps++;
      if (ctx.steps > 5000) throw new SplError(L('הצינור מורכב מדי לסימולטור', 'The pipeline is too complex for the simulator'));
      switch (c.c) {
        case 'from': break;
        case 'where': { const before = cur.length; cur = cur.filter(ev => truthy(evalE(c.e, ev))); ctx.filteredOut += before - cur.length; break; }
        case 'eval': cur = cur.map(ev => { const n = Object.assign({}, ev); for (const x of c.list) n[x.f] = evalE(x.e, n); return n; }); break;
        case 'rex': {
          const re = toRegex(c.re, '');
          cur = cur.map(ev => {
            const n = Object.assign({}, ev); const v = n[c.field];
            if (v === null || v === undefined) return n;
            const m = String(v).match(re);
            if (m && m.groups) for (const [k, val] of Object.entries(m.groups)) if (val !== undefined) n[k] = val;
            return n;
          });
          break;
        }
        case 'fields': cur = cur.map(ev => {
          const n = {};
          if (c.mode === '-') { Object.assign(n, ev); for (const f of c.list) { if (f === '_raw' || f === 'sourcetype') ctx.warnings.add(L(`הסרת השדה ${f} עלולה לשבור את הנתונים ביעד`, `Removing the ${f} field may break the data at the destination`)); delete n[f]; } }
          else { for (const f of c.list) if (f in ev) n[f] = ev[f]; for (const keep of ['_raw', '_time', 'sourcetype', 'host', 'source', 'index']) if (keep in ev && !(keep in n)) n[keep] = ev[keep]; }
          return n;
        }); break;
        case 'rename': cur = cur.map(ev => { const n = Object.assign({}, ev); for (const [a, b] of c.list) if (a in n) { n[b] = n[a]; delete n[a]; } return n; }); break;
        case 'into': deliver(ctx, c.dest, cur, path); cur = []; break;
        case 'thru': runCmds(c.sub, cur.map(e => Object.assign({}, e)), ctx, path + ' › thru'); break;
        case 'route': {
          const yes = [], no = [];
          for (const ev of cur) (truthy(evalE(c.pred, ev)) ? yes : no).push(ev);
          runCmds(c.sub, yes, ctx, path + ' › route');
          cur = no; break;
        }
        case 'branch': c.subs.forEach((s, k) => runCmds(s, cur.map(e => Object.assign({}, e)), ctx, path + ` › branch ${k + 1}`)); cur = []; break;
      }
    }
    if (cur.length) ctx.lost.push(...cur);
  }
  function deliver(ctx, dest, evs, path) {
    if (!ctx.destinations[dest]) throw new SplError(L(`היעד ${dest} לא מוגדר`, `The destination ${dest} is not defined`), L('יעדים זמינים בסימולטור: ', 'Destinations available in the simulator: ') + Object.keys(ctx.destinations).join(', '));
    if (!ctx.out[dest]) ctx.out[dest] = [];
    for (const e of evs) ctx.out[dest].push(Object.assign({ __path: path }, e));
  }

  // events: [{_raw, sourcetype, host, ...}]
  // partition: { field:'sourcetype', op:'include'|'exclude', values:[...] } or null
  // opts: { destinations:{ $destination:{label}, ...}, defaultDestination:'$destination'|null }
  function run(src, events, partition, opts) {
    LANG = opts && opts.lang === 'en' ? 'en' : 'he';
    const mod = parseModule(src);
    const ctx = { out: {}, lost: [], steps: 0, filteredOut: 0, warnings: new Set(), destinations: opts.destinations };
    const inPart = [], outPart = [];
    for (const e of events) {
      if (!partition || !partition.values || !partition.values.length) { inPart.push(e); continue; }
      const v = String(e[partition.field] ?? '');
      const hit = partition.values.includes(v);
      ((partition.op === 'exclude') ? !hit : hit) ? inPart.push(e) : outPart.push(e);
    }
    runCmds(mod.cmds, inPart.map(e => Object.assign({}, e)), ctx, 'pipeline');
    const unprocessed = outPart;
    let defaultDelivered = [], dropped = [];
    if (opts.defaultDestination) defaultDelivered = unprocessed.slice(); else dropped = unprocessed.slice();
    // _time is renamed to time when sent to a destination (per docs); simulator shows it as time
    for (const k of Object.keys(ctx.out)) ctx.out[k] = ctx.out[k].map(e => { const n = Object.assign({}, e); if ('_time' in n) { n.time = n._time; delete n._time; } return n; });
    return { out: ctx.out, filtered: ctx.filteredOut, lost: ctx.lost, defaultDelivered, dropped, warnings: [...ctx.warnings], inCount: inPart.length };
  }

  const api = { run, parseModule, tokenize, sha256, SplError };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SPL2Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);
