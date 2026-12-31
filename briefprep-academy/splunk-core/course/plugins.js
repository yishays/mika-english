/* Splunk Core course · plugins
   Widgets: explorers (viz-arch, viz-phases, viz-anatomy, viz-buckets), viz-sample, calc-retention, spl-try buttons
   Page: #sim (SPL simulator, uses course/spl-sim.js) */
(function () {
  'use strict';
  const css = document.createElement && document.createElement('style'); if (css) { css.textContent = '.visual .pi{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em}'; document.head.appendChild(css); }
  const PS = {
    he: {
      simT: 'סימולטור SPL', card: ['סימולטור SPL', 'כותבים חיפוש, מריצים על לוגים לדוגמה ורואים תוצאה. 10 אתגרים ומצב חופשי'], stat: 'אתגרי SPL', hero: 'לקפוץ לסימולטור',
      lead: 'כותבים חיפוש, לוחצים הרצה ורואים את התוצאה. שלושה אינדקסים לדוגמה: web (אתר), security (התחברויות) ו־app (אפליקציה). כל השמות והכתובות בדויים.',
      chal: 'אתגר:', free: 'מצב חופשי:', freeTxt: 'כתבו כל חיפוש שתרצו על index=web, ‏index=security או index=app.', freeChip: ['מצב חופשי', 'ארגז חול'],
      ed: 'החיפוש', run: 'הרצה', hint: 'רמז', sol: 'פתרון', reset: 'איפוס', res: 'התוצאה', press: 'לחצו הרצה כדי לראות את התוצאה.', noHint: 'במצב חופשי אין רמז. בחרו אתגר, או נסו דוגמה מהמודולים.', solOk: 'הפתרון נטען. לחצו הרצה',
      ok: 'מעולה! האתגר הושלם.', next: 'לאתגר הבא', all: 'סיימתם את כל האתגרים!', no: 'החיפוש רץ, אבל זו עוד לא התוצאה של האתגר. בדקו את שמות העמודות, הסינון והסדר מול המטרה.',
      rows: n => `${n} תוצאות`, events: n => `${n} אירועים`, more: n => `ועוד ${n}`, none: 'אין תוצאות.', sample: 'הצגת אירועי דוגמה', total: 'ערך לפי שורה', steps: 'כמה שורות נשארו אחרי כל פקודה', tap: 'לחצו על כל חלק כדי לקרוא עליו.',
      rcT: 'מחשבון אחסון', rcG: 'קליטה ביום (GB):', rcD: 'ימי שמירה:', rcN: 'נדרש בערך:', rcF: 'לפי כלל האצבע בתיעוד: כ־50% מהנפח הגולמי, לעותק אחד ובלי שכפול. בפועל זה תלוי בנתונים.'
    },
    en: {
      simT: 'SPL simulator', card: ['SPL simulator', 'Write a search, run it on sample logs and see the result. 10 challenges and a free mode'], stat: 'SPL challenges', hero: 'Jump to the simulator',
      lead: 'Write a search, press Run and see the result. Three sample indexes: web (a website), security (logins) and app (an application). All names and addresses are made up.',
      chal: 'Challenge:', free: 'Free mode:', freeTxt: 'Write any search you like on index=web, index=security or index=app.', freeChip: ['Free mode', 'Sandbox'],
      ed: 'The search', run: 'Run', hint: 'Hint', sol: 'Solution', reset: 'Reset', res: 'The result', press: 'Press Run to see the result.', noHint: 'Free mode has no hint. Pick a challenge or try an example from the modules.', solOk: 'Solution loaded. Press Run',
      ok: 'Great! Challenge completed.', next: 'Next challenge', all: 'You finished all the challenges!', no: 'The search ran, but this is not the result the challenge asks for yet. Compare the column names, the filter and the order with the goal.',
      rows: n => `${n} results`, events: n => `${n} events`, more: n => `and ${n} more`, none: 'No results.', sample: 'Show sample events', total: 'Value per row', steps: 'Rows left after each command', tap: 'Tap each part to read about it.',
      rcT: 'Storage calculator', rcG: 'Ingest per day (GB):', rcD: 'Days to keep:', rcN: 'You need about:', rcF: 'By the documentation rule of thumb: about 50% of the raw volume, for one copy without replication. Real numbers depend on your data.'
    }
  };
  const CH = [
    { id: 'c1', level: 1, sol: 'index=security action=failure' },
    { id: 'c2', level: 1, sol: 'index=web status>=500\n| table _time clientip uri status' },
    { id: 'c3', level: 1, sol: 'index=security action=failure\n| stats count by user\n| sort - count' },
    { id: 'c4', level: 2, sol: 'index=web\n| stats count by clientip\n| sort - count\n| head 3' },
    { id: 'c5', level: 2, sol: 'index=web\n| timechart span=1h count by status' },
    { id: 'c6', level: 2, sol: 'index=web\n| eval result=if(status>=400, "error", "ok")\n| stats count by result' },
    { id: 'c7', level: 2, sol: 'index=app\n| stats avg(duration_ms) as avg_ms by service\n| eval avg_ms=round(avg_ms)\n| sort - avg_ms' },
    { id: 'c8', level: 2, sol: 'index=web status>=500\n| lookup http_status status OUTPUT status_description\n| stats count by status_description' },
    { id: 'c9', level: 3, sol: 'index=app\n| rex "OrderID: (?<order_id>\\S+)"\n| stats dc(order_id) as orders' },
    { id: 'c10', level: 3, sol: 'index=security\n| stats count(eval(action="failure")) as failures count(eval(action="success")) as successes by src\n| where failures>=10 AND successes>0' }
  ];
  const START = 'index=web';
  const SIM = { cur: 'c1', free: START };

  // ---------------------------------------------------------------- explorers: tap a part, read about it
  ['viz-arch', 'viz-phases', 'viz-anatomy', 'viz-buckets'].forEach(name => Academy.widget(name, (el, ctx) => {
    const d = ctx.A.EXPLORE[name], S = PS[ctx.lang]; el.dataset.noread = '1';
    const ltr = name === 'viz-anatomy';
    const draw = k => {
      el.innerHTML = `<b style="color:var(--brand)">${ctx.ico(d.icon)} ${d.title}</b><p class="muted" style="margin:2px 0 8px;font-size:.85rem">${S.tap}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;${ltr ? 'direction:ltr' : ''}">${d.parts.map((p, i) => `${i && !ltr ? `<span aria-hidden="true" class="muted">${ctx.ico(ctx.lang === 'he' ? 'arrowL' : 'arrowR')}</span>` : ''}<button type="button" class="tab ${i === k ? 'on' : ''}" data-i="${i}" aria-pressed="${i === k}" style="${ltr ? 'font-family:var(--font-mono);font-size:.8rem;border-radius:10px;' : 'font-size:.88rem;'}">${ltr ? ctx.esc(p[0]) : p[0]}</button>`).join('')}</div>
        <div class="callout info" style="margin-bottom:0" aria-live="polite"><b>${ltr ? `<span class="en">${ctx.esc(d.parts[k][0])}</span>` : d.parts[k][0]}</b><br>${d.parts[k][1]}</div>`;
      el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => draw(+b.dataset.i)));
    }; draw(0);
  }));
  Academy.widget('calc-retention', (el, ctx) => {
    const S = PS[ctx.lang]; el.dataset.noread = '1';
    el.innerHTML = `<b style="color:var(--brand)">${ctx.ico('bucket')} ${S.rcT}</b><div class="part" style="margin-top:10px"><label>${S.rcG} <input type="number" min="1" max="100000" value="50" style="width:92px;border:1.5px solid var(--line);border-radius:10px;padding:6px"></label><label>${S.rcD} <input type="number" min="1" max="3650" value="90" style="width:82px;border:1.5px solid var(--line);border-radius:10px;padding:6px"></label></div><p style="margin:10px 0 0">${S.rcN} <b class="out" dir="ltr" style="font-size:1.3rem;color:var(--brand-3)"></b></p><p class="muted" style="font-size:.82rem;margin:4px 0 0">${S.rcF}</p>`;
    const [g, d] = el.querySelectorAll('input'), f = () => { const v = Math.max(0, +g.value * +d.value * .5); el.querySelector('.out').textContent = v >= 1000 ? (v / 1000).toFixed(2) + ' TB' : Math.round(v) + ' GB'; };
    g.oninput = d.oninput = f; f();
  });
  // <div data-widget="try" data-q="..."> shows a search with a "run it" link to the simulator
  Academy.widget('try', (el, ctx) => {
    const q = el.dataset.q; el.dataset.noread = '1'; el.classList.remove('visual');
    el.innerHTML = ctx.H.code(q, ctx.S.copy) + `<button type="button" class="btn btn-soft btn-sm" style="margin:-4px 0 14px">${ctx.ico('play')} ${ctx.lang === 'he' ? 'להריץ בסימולטור' : 'Run in the simulator'}</button>`;
    el.querySelector('.btn').onclick = () => { SIM.cur = 'free'; SIM.free = q; SIM.auto = true; location.hash = '#sim'; };
  });

  // ---------------------------------------------------------------- simulator page
  function render(app, c) {
    const S = PS[c.lang], ic = c.ico, esc = c.esc, $ = s => app.querySelector(s), G = c.A.CHALLENGES; const P = c.P.plugin; P.challenges = P.challenges || {}; P.code = P.code || {};
    app.innerHTML = `<section class="page">${c.crumb()}<h1 style="color:var(--brand);margin:6px 0">${ic('flask')} ${S.simT}</h1><p class="lead">${S.lead}</p>
      <div class="chal-list" id="chals"></div><div id="goal"></div>
      <div class="sim-grid"><div class="panel"><h4>${ic('search')} ${S.ed}</h4><textarea class="editor" id="ed" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="${S.ed}"></textarea>
        <div class="row-btns"><button class="btn btn-primary" type="button" id="run">${ic('play')} ${S.run}</button><button class="btn btn-soft btn-sm" type="button" id="hint">${ic('bulb')} ${S.hint}</button><button class="btn btn-soft btn-sm" type="button" id="sol">${S.sol}</button><button class="btn btn-ghost btn-sm" type="button" id="reset">${ic('refresh')} ${S.reset}</button></div>
        <div id="msg" aria-live="polite"></div><details class="sample"><summary>${S.sample}</summary>${['web', 'security', 'app'].map(x => { const e = SPLSim.data().filter(r => r.index === x).slice(0, 2); return `<p class="en" style="display:block;margin:8px 0 0;font-weight:700">index=${x}</p>` + e.map(ev).join(''); }).join('')}</details></div>
      <div class="panel"><h4>${ic('chart')} ${S.res}</h4><div id="res"></div></div></div></section>${c.footer()}`;
    function ev(e) { return `<div class="evt"><div class="raw">${esc(e._raw)}</div><div class="flds">${Object.keys(e).filter(k => !['_raw', '_time', 'source'].includes(k) && e[k] != null).map(k => `<span>${esc(k)}=${esc(e[k])}</span>`).join('')}</div></div>`; }
    const ch = () => CH.find(x => x.id === SIM.cur), tx = id => G[CH.findIndex(x => x.id === id)];
    function chips() {
      $('#chals').innerHTML = CH.map((x, i) => `<button type="button" class="chal ${SIM.cur === x.id ? 'active' : ''} ${P.challenges[x.id] ? 'done' : ''}" data-c="${x.id}">${ic(P.challenges[x.id] ? 'checkCircle' : 'target', P.challenges[x.id] ? 'ok' : '')} ${i + 1}. ${tx(x.id).title}<small><span aria-hidden="true">${'★'.repeat(x.level)}${'☆'.repeat(3 - x.level)}</span></small></button>`).join('') + `<button type="button" class="chal ${SIM.cur === 'free' ? 'active' : ''}" data-c="free">${ic('toolbox')} ${S.freeChip[0]}<small>${S.freeChip[1]}</small></button>`;
      app.querySelectorAll('.chal').forEach(b => (b.onclick = () => { SIM.cur = b.dataset.c; load(); }));
    }
    function load() {
      chips(); const x = ch();
      $('#goal').innerHTML = x ? `<div class="goal">${ic('target')} <b>${S.chal}</b> ${tx(x.id).goal}</div>` : `<div class="goal">${ic('toolbox')} <b>${S.free}</b> ${S.freeTxt}</div>`;
      $('#ed').value = x ? P.code[x.id] || tx(x.id).start || START : SIM.free; $('#sol').style.display = x ? '' : 'none'; $('#msg').innerHTML = ''; $('#res').innerHTML = `<p class="muted">${S.press}</p>`;
    }
    const cell = (k, v) => (v == null ? '' : Array.isArray(v) ? v.map(esc).join('<br>') : k === '_time' && !isNaN(v) ? SPLSim.fmtTime(+v) : esc(v));
    function run() {
      const x = ch(), src = $('#ed').value; let r; if (x) P.code[x.id] = src; else SIM.free = src; c.save(); $('#msg').innerHTML = '';
      try { r = SPLSim.run(src, c.lang); } catch (e) { $('#msg').innerHTML = `<div class="err">${ic('alert')} ${esc(e.message)}${e.hint ? `<small dir="auto">${esc(e.hint)}</small>` : ''}</div>`; $('#res').innerHTML = `<p class="muted">${S.press}</p>`; c.T('sim_error', 'sim', SIM.cur, false); return; }
      let h = '', pass = x && SPLSim.same(r, SPLSim.run(x.sol, c.lang));
      if (pass) { const i = CH.indexOf(x), nx = CH[i + 1]; h += `<div class="success">${ic('trophy')} ${S.ok} ${nx ? `<button type="button" class="btn btn-soft btn-sm" id="nx">${S.next}</button>` : S.all}</div>`; if (!P.challenges[x.id]) { P.challenges[x.id] = true; c.save(); chips(); c.T('challenge_pass', 'sim', x.id, true); } }
      else if (x) h += `<div class="callout warn" style="margin-top:0">${S.no}</div>`;
      h += r.warnings.map(w => `<div class="callout warn">${ic('alert')} ${esc(w)}</div>`).join('');
      if (r.steps.length > 1) h += `<p class="muted" style="font-size:.8rem;margin:0 0 4px">${S.steps}</p><div class="summary" dir="ltr">${r.steps.map(s => `<span>${s.cmd}: ${s.n}</span>`).join('')}</div>`;
      h += `<p style="margin:4px 0 8px;font-weight:800">${r.cols ? S.rows(r.rows.length) : S.events(r.rows.length)}</p>`;
      if (!r.rows.length) h += `<p class="muted">${S.none}</p>`;
      else if (!r.cols) h += r.rows.slice(0, 12).map(ev).join('') + (r.rows.length > 12 ? `<p class="muted">${S.more(r.rows.length - 12)}</p>` : '');
      else {
        const num = r.cols.filter(k => k !== '_time' && k !== 'percent' && r.rows.every(q => q[k] != null && !Array.isArray(q[k]) && !isNaN(q[k]))), lab = r.cols.filter(k => !num.includes(k) && k !== 'percent');
        if (num.length && lab.length && r.rows.length > 1 && r.rows.length <= 12 && (r.chart || num.length === 1)) {
          const tot = r.rows.map(q => num.reduce((a, k) => a + +q[k], 0)), mx = Math.max(...tot) || 1;
          h += `<div class="volbars" aria-label="${S.total}" style="margin-bottom:12px">${r.rows.map((q, i) => `<div class="volbar"><span dir="ltr" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lab.map(k => (k === '_time' ? SPLSim.fmtTime(+q[k]).slice(11, 16) : cell(k, q[k]))).join(' · ')}</span><span class="tr"><i style="width:${Math.round(tot[i] / mx * 100)}%"></i></span><span class="v">${+tot[i].toFixed(1)}</span></div>`).join('')}</div>`;
        }
        h += `<div class="table-wrap" dir="ltr"><table style="text-align:left;font-size:.82rem"><thead><tr>${r.cols.map(k => `<th style="text-align:left">${esc(k)}</th>`).join('')}</tr></thead><tbody>${r.rows.slice(0, 50).map(q => `<tr>${r.cols.map(k => `<td style="text-align:left">${cell(k, q[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      $('#res').innerHTML = h; const nb = $('#nx'); if (nb) nb.onclick = () => { SIM.cur = CH[CH.indexOf(x) + 1].id; load(); $('#goal').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      if (innerWidth < 900) $('#res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('#run').onclick = run;
    $('#ed').onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); } };
    $('#hint').onclick = () => { const x = ch(); $('#msg').innerHTML = `<div class="callout info">${ic('bulb')} ${x ? tx(x.id).hint : S.noHint}</div>`; };
    $('#sol').onclick = () => { $('#ed').value = ch().sol; c.toast(S.solOk); };
    $('#reset').onclick = () => { const x = ch(); if (x) delete P.code[x.id]; else SIM.free = START; c.save(); load(); };
    load(); if (SIM.auto) { SIM.auto = false; run(); }
  }
  Academy.page('sim', {
    icon: 'flask', nav: 'practice', title: { he: PS.he.simT, en: PS.en.simT }, card: { he: PS.he.card, en: PS.en.card }, stat: { he: PS.he.stat, en: PS.en.stat }, heroButton: { he: PS.he.hero, en: PS.en.hero },
    progress: c => { const d = (c.P.plugin && c.P.plugin.challenges) || {}; return { done: CH.filter(x => d[x.id]).length, total: CH.length }; }, render
  });
  window.__CH = CH;
})();
