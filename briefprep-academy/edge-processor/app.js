/* BriefPrep Academy · Splunk Edge Processor · app (Hebrew + English) */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c) => PI.ico(n, c);
  const T = (type, section, item, correct, score, detail) => { try { if (window.BPT) BPT.event(type, section, item, correct, score, Object.assign({ lang: LANG }, detail || {})); } catch (e) {} };

  // ---------------------------------------------------------------- language
  const LKEY = 'briefprep-academy-lang';
  let LANG = (new URLSearchParams(location.search).get('lang') || (function () { try { return localStorage.getItem(LKEY); } catch (e) { return null; } })() || 'he') === 'en' ? 'en' : 'he';
  let A = LANG === 'en' ? window.ACADEMY_EN : window.ACADEMY_HE;

  const STR = {
    he: {
      menu: 'תפריט', progress: 'ההתקדמות שלך', home: 'דף הבית', modules: 'מודולים', practice: 'תרגול', info: 'מידע',
      simLink: 'סימולטור צינורות', installLink: 'סימולטור התקנה', glossLink: 'כרטיסיות מונחים', examLink: 'מבחן מסכם', sourcesLink: 'מקורות ועדכניות', getLink: 'איך משיגים את המוצר',
      footer: 'הדרכת BriefPrep על מוצר של Splunk. זה לא חומר רשמי של Splunk. התוכן מבוסס על התיעוד הרשמי, נכון לדצמבר 2026. פרטים משתנים בין גרסאות, אז כדאי לבדוק מול התיעוד לגרסה שלכם.', sources: 'מקורות',
      copy: 'העתקה', copied: 'הועתק', copyManual: 'סמנו והעתיקו',
      kicker: 'BriefPrep Academy · מסלול מקצועי',
      heroP: 'איך מתקינים, איך מפעילים ואיך כותבים צינורות SPL2 שמסננים, מסווים ומנתבים נתונים, כבר בקצה הרשת. עם תרשימים, הקראה, סרטונים רשמיים, סימולטורים ומבחן מסכם.',
      cont: 'להמשיך מאיפה שעצרתי', start: 'להתחיל', toSim: 'לקפוץ לסימולטור',
      stMods: 'מודולים', stCh: 'אתגרי צינורות', stIns: 'תרחישי התקנה', stExam: 'מבחן מסכם',
      track: 'המסלול', hands: 'תרגול מעשי', mins: 'דק׳',
      cardSim: ['סימולטור צינורות SPL2', 'כותבים צינור, מריצים על אירועים אמיתיים ורואים לאן כל אירוע הגיע. 6 אתגרים, ועוד מצב חופשי'],
      cardIns: ['סימולטור התקנה בטרמינל', 'מתקינים מופע עם systemd, ופותרים תקלת 401 אמיתית'],
      cardGl: ['כרטיסיות מונחים', n => `${n} מונחים שכל מהנדס צריך להכיר`],
      cardEx: ['מבחן מסכם', '15 שאלות. מ־80% ומעלה מקבלים תעודת BriefPrep'],
      cardGet: ['איך משיגים את Edge Processor', 'הפעלה ב־Splunk Cloud וב־Splunk Enterprise, עלות, חריגים וסרטונים רשמיים'],
      modOf: (i, n) => `מודול ${i} מתוך ${n}`, doneTag: 'הושלם', minutes: 'דקות',
      quizH: 'בדיקת הבנה', quizP: n => `ענו נכון על ${n - 1} מתוך ${n} כדי לסמן את המודול כהושלם.`,
      right: 'נכון.', wrong: 'לא בדיוק.', modDone: 'המודול הושלם!', qRes: (r, n) => `${r} מתוך ${n} נכונות.`, qPass: 'המודול סומן כהושלם.', qFail: 'כמעט! אפשר לקרוא שוב ולנסות.', retry: 'לנסות שוב', toExam: 'למבחן המסכם',
      volT: 'המחשה: מה קורה לנפח היומי אחרי צינור טיפוסי', volA: 'לפני Edge Processor', volB: 'אחרי סינון DEBUG', volC: 'אחרי הסרת שדות', volN: 'המספרים להמחשה בלבד. החיסכון בפועל תלוי בנתונים של כל לקוח.',
      dcT: 'מחשבון דיסק (גרסה 1.11 ומעלה)', dcD: 'מספר יעדים:', dcQ: 'Storage size ליעד:', dcNeed: 'נדרש לפחות:', dcF: (d, q) => `20 GB בסיס, ועוד ${d}×${q} GB לתורים`,
      setup: ['יעד', 'Edge Processor', 'התקנת מופע', 'Healthy', 'מכוונים מקורות', 'צינור + Apply'],
      runRecipe: 'להריץ בסימולטור', scrollHint: 'גוללים הצידה כדי לראות את כל התרשים',
      arch: { net: 'הרשת שלכם (on-prem / VPC)', cfg: 'config · heartbeats', inst2: 'Instance #2',
        nodes: {
          uf: ['Universal / Heavy Forwarder', 'שולחים ב־S2S לפורט 9997 (ברירת מחדל). ב־outputs.conf מכוונים לכל המופעים, ועדיף דרך רשומת DNS אחת.'],
          hec: ['HEC clients', 'אפליקציות וסוכנים ששולחים ב־HTTP לפורט 8088. כשיש כמה מופעים, מפזרים עומס עם load balancer.'],
          sys: ['Syslog', 'נתבים, חומות אש ומתגים. אין פורט ברירת מחדל: בוחרים פורט ו־RFC (3164, 5424, 6587). פורט מתחת ל־1024 דורש הרשאות.'],
          i1: ['Instance + Supervisor', 'מופע שרץ על שרת Linux שלכם: Receiver, אחריו Pipelines, אחריו Exporter. ה־supervisor שלידו מקבל עדכונים ושולח heartbeats.'],
          i2: ['Instance #2 (scale out)', 'עוד מופע על שרת אחר, באותו Edge Processor. מקבל את אותם צינורות אוטומטית.'],
          svc: ['Edge Processor service', 'ניהול ומעקב: מגדירים בו Edge Processors, יעדים, source types וצינורות. ב־Cloud הוא שירות של Splunk, וב־Enterprise הוא control plane. נתוני האירועים לא עוברים דרכו.'],
          spl: ['Splunk Cloud / Enterprise', 'יעד S2S (פורט 9997, ול־Cloud חובה mTLS) או HEC. אליו נשלחים גם הלוגים והמדדים של המופעים.'],
          s3: ['Amazon S3', 'ארכיון זול לטווח ארוך, בפורט 443. כל אירוע נעטף ב־JSON. מצוין עם thru, לעותק מלא.']
        } },
      routing: [['route', 'רק חלק מהאירועים יוצא לנתיב אחר'], ['thru', 'עותק מלא לנתיב נוסף, והמקור ממשיך'], ['branch', 'כל נתיב מקבל עותק מלא ועיבוד משלו']],
      simT: 'סימולטור צינורות SPL2', simLead: 'כותבים צינור, לוחצים הרצה ורואים לאן הגיע כל אירוע. המנוע מריץ תת־קבוצה של SPL2:',
      epSet: 'הגדרות ה־Edge Processor', inData: 'נתונים נכנסים:', partNone: '(לא נבחר: הצינור מקבל הכל)', defDest: 'יעד ברירת מחדל:', showSample: 'הצגת אירועי הדוגמה',
      pipeT: 'הצינור', run: 'הרצה', hint: 'רמז', solution: 'פתרון', reset: 'איפוס', resT: 'התוצאה', pressRun: 'לחצו הרצה כדי לראות את התוצאה.',
      freeNoHint: 'במצב חופשי אין רמז. נסו את המתכונים במודול 6, או בחרו אתגר.', solLoaded: 'הפתרון נטען. לחצו הרצה',
      chalLbl: 'אתגר:', freeLbl: 'מצב חופשי:', freeTxt: 'בחרו נתונים, כתבו צינור ושחקו עם partition ויעד ברירת מחדל. יעדים זמינים:', freeChip: ['מצב חופשי', 'ארגז חול'],
      success: 'מעולה! האתגר הושלם.', nextCh: ' אפשר לעבור לאתגר הבא.', allCh: ' סיימתם את כל האתגרים!', notYet: 'עוד לא. בדקו מול המטרה, ואם צריך לחצו רמז.',
      sIn: 'נכנסו לצינור:', sFilt: 'סוננו ב־where:', sDef: 'ליעד ברירת מחדל:', sDrop: 'נזרקו (אין יעד ברירת מחדל):', fromDef: 'מיעד ברירת המחדל (לא עבר בצינור)',
      insT: 'סימולטור התקנה', insLead: 'מקלידים את הפקודות כמו בשרת אמיתי. אפשר לבקש רמז, או ללחוץ "הקלד בשבילי".',
      tabHappy: 'התקנה עם systemd', tabBroken: 'תרחיש תקלה: 401', curTask: 'המשימה הנוכחית', typeForMe: 'הקלד בשבילי', restart: 'התחלה מחדש',
      scenDone: 'סיימתם את התרחיש!', hintP: '# רמז: ',
      st: { none: 'Edge Processor: אין עדיין מופע', busy: 'מופע: מתקין...', ok: 'מופע: Healthy', fail: 'מופע: לא מתחבר (401)' },
      introHappy: '# שרת Ubuntu 22.04 חדש. נתקין עליו מופע Edge Processor שינוהל ע״י systemd.', introBroken: '# התקנתם מופע, אבל בממשק הוא לא מופיע כ־Healthy. בואו נבדוק למה.',
      endScen: '# התרחיש הסתיים. אפשר להתחיל מחדש או לבחור תרחיש אחר.', doneHappy: '# המופע רץ, ובדף Edge Processors הוא יופיע כ־Healthy בתוך כדקה.', doneBroken: '# הבעיה נפתרה: השעון היה לא מסונכרן, אז אסימון ההתקנה (תקף ל־5 דקות) פג מיד.',
      notNow: '# זו לא הפקודה שצריך עכשיו. המשימה: ', scenToast: 'התרחיש הושלם!',
      glT: 'כרטיסיות מונחים', glLead: 'לחצו על כרטיס כדי להפוך אותו.',
      exT: 'מבחן מסכם', exLead: 'שאלות מכל המודולים. מ־80% ומעלה מקבלים תעודת BriefPrep.', best: n => ` השיא שלך: ${n}%.`, qOf: (i, n) => `שאלה ${i} מתוך ${n}`, nextQ: 'לשאלה הבאה', toRes: 'לתוצאה',
      cert: 'BriefPrep Certified · Edge Processor Fundamentals', certP: 'עברת את המבחן המסכם של BriefPrep Academy. כל הכבוד!', again: 'עוד פעם', toChal: 'לאתגרי הסימולטור', almost: 'עוד קצת!', needP: 'צריך 80% כדי לעבור. כדאי לחזור על המודולים שבהם טעית, ולנסות שוב.',
      srcT: 'מקורות ועדכניות', srcA: 'התוכן נכתב בדצמבר 2026 על בסיס התיעוד הרשמי של Splunk. Edge Processor מתעדכן לעיתים קרובות, ויש הבדלים בין Splunk Cloud ל־Splunk Enterprise ובין גרסאות (למשל רשימת מערכות ההפעלה וסוגי היעדים). לפני פרויקט אצל לקוח, בודקים את התיעוד לגרסה שלו.',
      srcB: 'הסימולטורים הם כלי לימוד ולא המוצר האמיתי. סימולטור הצינורות מריץ תת־קבוצה פשוטה של SPL2, וסימולטור ההתקנה מדמה את התהליך. את פקודות ההתקנה האמיתיות מעתיקים תמיד מהממשק.',
      wipe: 'איפוס כל ההתקדמות שלי', wipeSure: 'בטוחים? לחצו שוב', wiped: 'ההתקדמות אופסה',
      vidOfficial: 'סרטון רשמי של Splunk · באנגלית', vidMins: m => `${m} דק׳`,
      listen: 'הקראת המודול', say: 'הקראה', secOf: (i, n) => `קטע ${i} מתוך ${n}`, ready: n => `${n} קטעים · לחצו נגן`, speed: 'מהירות',
      noVoice: 'אין במכשיר הזה קול עברי להקראה. בדפדפן Edge או בטלפון אנדרואיד/אייפון בדרך כלל יש. אפשר גם לעבור לאנגלית, שם ההקראה מוקלטת מראש.',
      voiceNote: 'ההקראה בעברית משתמשת בקול העברי של המכשיר שלכם.',
      dir: 'rtl', fwd: 'arrowL', back: 'arrowR'
    },
    en: {
      menu: 'Menu', progress: 'Your progress', home: 'Home', modules: 'Modules', practice: 'Practice', info: 'Info',
      simLink: 'Pipeline simulator', installLink: 'Install simulator', glossLink: 'Term flashcards', examLink: 'Final exam', sourcesLink: 'Sources and currency', getLink: 'How to get the product',
      footer: 'BriefPrep training about a Splunk product. This is not official Splunk material. Content is based on the official documentation, as of December 2026. Details change between versions, so check the documentation for your version.', sources: 'Sources',
      copy: 'Copy', copied: 'Copied', copyManual: 'Select and copy',
      kicker: 'BriefPrep Academy · professional track',
      heroP: 'How to install, activate and write SPL2 pipelines that filter, mask and route data right at the network edge. With diagrams, read-aloud, official videos, simulators and a final exam.',
      cont: 'Continue where I left off', start: 'Start', toSim: 'Jump to the simulator',
      stMods: 'Modules', stCh: 'Pipeline challenges', stIns: 'Install scenarios', stExam: 'Final exam',
      track: 'The track', hands: 'Hands-on practice', mins: 'min',
      cardSim: ['SPL2 pipeline simulator', 'Write a pipeline, run it on real events and see where each event landed. 6 challenges, plus a free mode'],
      cardIns: ['Terminal install simulator', 'Install an instance with systemd, and fix a real 401 failure'],
      cardGl: ['Term flashcards', n => `${n} terms every engineer should know`],
      cardEx: ['Final exam', '15 questions. Score 80% or more to earn a BriefPrep certificate'],
      cardGet: ['How to get Edge Processor', 'Activation on Splunk Cloud and Splunk Enterprise, cost, exceptions and official videos'],
      modOf: (i, n) => `Module ${i} of ${n}`, doneTag: 'Completed', minutes: 'minutes',
      quizH: 'Check your understanding', quizP: n => `Answer ${n - 1} of ${n} correctly to mark the module as completed.`,
      right: 'Correct.', wrong: 'Not quite.', modDone: 'Module completed!', qRes: (r, n) => `${r} of ${n} correct.`, qPass: 'The module is marked as completed.', qFail: 'Almost! Read it again and retry.', retry: 'Try again', toExam: 'To the final exam',
      volT: 'Illustration: what happens to daily volume after a typical pipeline', volA: 'Before Edge Processor', volB: 'After filtering DEBUG', volC: 'After removing fields', volN: 'Numbers are for illustration only. Real savings depend on each customer\'s data.',
      dcT: 'Disk calculator (version 1.11 and later)', dcD: 'Destinations:', dcQ: 'Storage size per destination:', dcNeed: 'At least:', dcF: (d, q) => `20 GB base, plus ${d}×${q} GB for queues`,
      setup: ['Destination', 'Edge Processor', 'Install instance', 'Healthy', 'Point sources', 'Pipeline + Apply'],
      runRecipe: 'Run in the simulator', scrollHint: 'Scroll sideways to see the whole diagram',
      arch: { net: 'Your network (on-prem / VPC)', cfg: 'config · heartbeats', inst2: 'Instance #2',
        nodes: {
          uf: ['Universal / Heavy Forwarder', 'Sends over S2S to port 9997 (default). In outputs.conf point at all instances, ideally through a single DNS record.'],
          hec: ['HEC clients', 'Apps and agents sending over HTTP to port 8088. With several instances, spread the load with a load balancer.'],
          sys: ['Syslog', 'Routers, firewalls and switches. No default port: choose a port and RFC (3164, 5424, 6587). A port below 1024 needs permissions.'],
          i1: ['Instance + Supervisor', 'An instance on your Linux server: Receiver, then Pipelines, then Exporter. The supervisor next to it gets updates and sends heartbeats.'],
          i2: ['Instance #2 (scale out)', 'Another instance on a different server, in the same Edge Processor. It gets the same pipelines automatically.'],
          svc: ['Edge Processor service', 'Management and monitoring: define Edge Processors, destinations, source types and pipelines. On Cloud it is a Splunk service, on Enterprise a control plane. Event data does not pass through it.'],
          spl: ['Splunk Cloud / Enterprise', 'An S2S destination (port 9997, mTLS required for Cloud) or HEC. Instance logs and metrics are sent here too.'],
          s3: ['Amazon S3', 'Cheap long-term archive, over port 443. Each event is wrapped in JSON. Great with thru, for a full copy.']
        } },
      routing: [['route', 'Only some events leave for another path'], ['thru', 'A full copy goes down an extra path, the original continues'], ['branch', 'Each path gets a full copy and its own processing']],
      simT: 'SPL2 pipeline simulator', simLead: 'Write a pipeline, press Run and see where each event landed. The engine runs a subset of SPL2:',
      epSet: 'Edge Processor settings', inData: 'Incoming data:', partNone: '(none selected: the pipeline gets everything)', defDest: 'Default destination:', showSample: 'Show the sample events',
      pipeT: 'The pipeline', run: 'Run', hint: 'Hint', solution: 'Solution', reset: 'Reset', resT: 'The result', pressRun: 'Press Run to see the result.',
      freeNoHint: 'Free mode has no hint. Try the recipes in module 6, or pick a challenge.', solLoaded: 'Solution loaded. Press Run',
      chalLbl: 'Challenge:', freeLbl: 'Free mode:', freeTxt: 'Pick data, write a pipeline and play with the partition and default destination. Available destinations:', freeChip: ['Free mode', 'Sandbox'],
      success: 'Great! Challenge completed.', nextCh: ' Move on to the next challenge.', allCh: ' You finished all the challenges!', notYet: 'Not yet. Compare with the goal, and press Hint if needed.',
      sIn: 'Entered the pipeline:', sFilt: 'Filtered by where:', sDef: 'To the default destination:', sDrop: 'Dropped (no default destination):', fromDef: 'From the default destination (not processed by the pipeline)',
      insT: 'Install simulator', insLead: 'Type the commands as on a real server. You can ask for a hint, or press "Type for me".',
      tabHappy: 'Install with systemd', tabBroken: 'Failure scenario: 401', curTask: 'Current task', typeForMe: 'Type for me', restart: 'Start over',
      scenDone: 'Scenario completed!', hintP: '# hint: ',
      st: { none: 'Edge Processor: no instance yet', busy: 'Instance: installing...', ok: 'Instance: Healthy', fail: 'Instance: not connecting (401)' },
      introHappy: '# A fresh Ubuntu 22.04 server. We will install an Edge Processor instance managed by systemd.', introBroken: '# You installed an instance, but the UI does not show it as Healthy. Let\'s find out why.',
      endScen: '# The scenario is over. Start over or pick another scenario.', doneHappy: '# The instance is running, and it will show as Healthy on the Edge Processors page within a minute.', doneBroken: '# Fixed: the clock was not synchronized, so the install token (valid for 5 minutes) expired immediately.',
      notNow: '# That is not the command needed now. The task: ', scenToast: 'Scenario completed!',
      glT: 'Term flashcards', glLead: 'Tap a card to flip it.',
      exT: 'Final exam', exLead: 'Questions from every module. Score 80% or more to earn a BriefPrep certificate.', best: n => ` Your best: ${n}%.`, qOf: (i, n) => `Question ${i} of ${n}`, nextQ: 'Next question', toRes: 'See the result',
      cert: 'BriefPrep Certified · Edge Processor Fundamentals', certP: 'You passed the BriefPrep Academy final exam. Well done!', again: 'Again', toChal: 'To the simulator challenges', almost: 'A little more!', needP: 'You need 80% to pass. Review the modules where you made mistakes and try again.',
      srcT: 'Sources and currency', srcA: 'This content was written in December 2026 based on the official Splunk documentation. Edge Processor is updated often, and Splunk Cloud, Splunk Enterprise and different versions differ (for example the supported OS list and destination types). Before a customer project, check the documentation for their version.',
      srcB: 'The simulators are learning tools, not the real product. The pipeline simulator runs a simple subset of SPL2, and the install simulator mimics the process. Always copy the real install commands from the UI.',
      wipe: 'Reset all my progress', wipeSure: 'Are you sure? Press again', wiped: 'Progress reset',
      vidOfficial: 'Official Splunk video', vidMins: m => `${m} min`,
      listen: 'Listen to this module', say: 'Listen', secOf: (i, n) => `Section ${i} of ${n}`, ready: n => `${n} sections · press play`, speed: 'Speed',
      noVoice: 'This device has no English voice for read-aloud.', voiceNote: '',
      dir: 'ltr', fwd: 'arrowR', back: 'arrowL'
    }
  };
  let S = STR[LANG];

  function applyLang() {
    document.documentElement.lang = LANG; document.documentElement.dir = S.dir;
    $('#lang-lbl').textContent = LANG === 'he' ? 'EN' : 'עב';
    $('#lang-btn').title = LANG === 'he' ? 'English' : 'עברית';
    $('#menu-btn').setAttribute('aria-label', S.menu);
    $('#top-progress').title = S.progress;
  }
  $('#lang-btn').onclick = () => {
    LANG = LANG === 'he' ? 'en' : 'he'; A = LANG === 'en' ? window.ACADEMY_EN : window.ACADEMY_HE; S = STR[LANG];
    try { localStorage.setItem(LKEY, LANG); } catch (e) {}
    SIM.chal = null; T('lang', 'ui', LANG); applyLang(); route();
  };

  // ---------------------------------------------------------------- progress
  const KEY = 'briefprep-ep-academy-v1';
  let P = { modules: {}, quiz: {}, challenges: {}, install: {}, examBest: null, code: {} };
  try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} updateTop(); };
  function pct() {
    const parts = [
      Object.values(P.modules).filter(Boolean).length / A.MODULES.length,
      Object.values(P.challenges).filter(Boolean).length / A.CHALLENGES.length,
      ((P.install.happy ? 1 : 0) + (P.install.broken ? 1 : 0)) / 2,
      P.examBest != null && P.examBest >= 80 ? 1 : (P.examBest || 0) / 100 * 0.8
    ];
    const w = [0.45, 0.25, 0.1, 0.2];
    return Math.round(100 * parts.reduce((a, v, i) => a + v * w[i], 0));
  }
  function updateTop() { const p = pct(); $('#top-pct').textContent = p + '%'; $('#top-bar').style.width = p + '%'; }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  const insDone = () => (P.install.happy ? 1 : 0) + (P.install.broken ? 1 : 0);
  const chDone = () => Object.values(P.challenges).filter(Boolean).length;

  // ---------------------------------------------------------------- drawer
  function renderDrawer() {
    const cur = location.hash || '#home';
    const a = (href, icon, label, st) => `<a href="${href}" class="${cur === href || (href === '#sim' && cur.startsWith('#sim')) ? 'active' : ''}">${ic(icon)}${label}<span class="st">${st || ''}</span></a>`;
    $('#drawer-panel').innerHTML = a('#home', 'home', S.home) +
      `<h4>${S.modules}</h4>` + A.MODULES.map((m, i) => a('#' + m.id, m.icon, `${i + 1}. ${esc(m.title)}`, P.modules[m.id] ? ic('checkCircle', 'ok') : '')).join('') +
      `<h4>${S.practice}</h4>` + a('#sim', 'flask', S.simLink, `${chDone()}/${A.CHALLENGES.length}`) + a('#install', 'terminal', S.installLink, `${insDone()}/2`) +
      a('#glossary', 'cards', S.glossLink) + a('#exam', 'cap', S.examLink, P.examBest != null ? P.examBest + '%' : '') +
      `<h4>${S.info}</h4>` + a('#get', 'download', S.getLink) + a('#sources', 'book', S.sourcesLink);
  }
  $('#menu-btn').onclick = () => { renderDrawer(); $('#drawer').classList.add('open'); };
  $('#drawer').onclick = e => { if (e.target.id === 'drawer' || e.target.closest('a')) $('#drawer').classList.remove('open'); };

  // ---------------------------------------------------------------- router
  function route() {
    Speech.stop();
    const h = (location.hash || '#home').slice(1);
    const [page, query] = h.split('?');
    const app = $('#app');
    window.scrollTo(0, 0);
    const mod = A.MODULES.find(m => m.id === page);
    if (mod) renderModule(app, mod);
    else if (page === 'sim') renderSim(app, new URLSearchParams(query || ''));
    else if (page === 'install') renderInstall(app);
    else if (page === 'glossary') renderGlossary(app);
    else if (page === 'exam') renderExam(app);
    else if (page === 'sources') renderSources(app);
    else if (page === 'get') renderGet(app);
    else renderHome(app);
    bindCopy(app); renderVideos(app);
    updateTop();
    T('view', 'page', page || 'home');
  }
  window.addEventListener('hashchange', route);

  function bindCopy(root) {
    $$('.code .copy', root).forEach(b => {
      b.textContent = S.copy;
      b.onclick = async () => {
        const txt = b.parentElement.querySelector('pre').innerText;
        try { await navigator.clipboard.writeText(txt); b.textContent = S.copied; } catch (e) { b.textContent = S.copyManual; }
        setTimeout(() => (b.textContent = S.copy), 1800);
      };
    });
  }
  const footer = () => `<footer>${S.footer} <a href="#sources">${S.sources}</a></footer>`;
  const crumb = extra => `<div class="crumb"><a href="#home">${S.home}</a>${extra ? ' · ' + extra : ''}</div>`;

  // ---------------------------------------------------------------- videos
  function renderVideos(root) {
    const list = $('#videos', root);
    if (list) list.innerHTML = `<div class="vid-list">${A.VIDEOS.map(v => `<div><div class="yt" data-id="${v.id}" data-title="${esc(v.title)}" data-mins="${v.mins}"></div><p>${esc(v.about)}</p></div>`).join('')}</div>`;
    $$('.yt', root).forEach(el => {
      if (el.dataset.ready) return; el.dataset.ready = '1';
      const id = el.dataset.id;
      el.innerHTML = `<button type="button" class="poster" aria-label="Play: ${esc(el.dataset.title)}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg"><span class="play">${ic('play')}</span><span class="cap"><b>${esc(el.dataset.title)}</b>${S.vidOfficial} · ${S.vidMins(el.dataset.mins)}</span></button>`;
      $('.poster', el).onclick = () => {
        Speech.stop();
        el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" title="${esc(el.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        T('video_play', 'video', id);
      };
    });
  }

  // ---------------------------------------------------------------- home
  function renderHome(app) {
    const done = Object.values(P.modules).filter(Boolean).length;
    const next = A.MODULES.find(m => !P.modules[m.id]) || A.MODULES[0];
    const card = (href, icon, title, sub, isDone) => `<a class="card mod ${isDone ? 'done' : ''}" href="${href}"><span class="ic">${ic(isDone ? 'check' : icon)}</span><span><span class="t">${title}</span><br><span class="s">${sub}</span></span></a>`;
    app.innerHTML = `
      <section class="hero">
        <span class="kicker">${S.kicker}</span>
        <h1><span class="en">Splunk Edge Processor</span></h1>
        <p>${S.heroP}</p>
        <div class="cta">
          <a class="btn btn-primary" href="#${next.id}">${done ? S.cont : S.start} ${ic(S.fwd)}</a>
          <a class="btn btn-light" href="#sim">${ic('flask')} ${S.toSim}</a>
        </div>
        <div class="stats">
          <div class="stat"><b>${done}/${A.MODULES.length}</b><span>${S.stMods}</span></div>
          <div class="stat"><b>${chDone()}/${A.CHALLENGES.length}</b><span>${S.stCh}</span></div>
          <div class="stat"><b>${insDone()}/2</b><span>${S.stIns}</span></div>
          <div class="stat"><b>${P.examBest != null ? P.examBest + '%' : '–'}</b><span>${S.stExam}</span></div>
        </div>
      </section>
      <div class="section-label">${ic('book')} ${S.track}</div>
      <div class="grid">${A.MODULES.map((m, i) => card('#' + m.id, m.icon, `${i + 1}. ${esc(m.title)}`, `${esc(m.lead)} · ${m.time} ${S.mins}`, P.modules[m.id])).join('')}
        ${card('#get', 'download', S.cardGet[0], S.cardGet[1])}
      </div>
      <div class="section-label">${ic('toolbox')} ${S.hands}</div>
      <div class="grid">
        ${card('#sim', 'flask', S.cardSim[0], S.cardSim[1], chDone() === A.CHALLENGES.length)}
        ${card('#install', 'terminal', S.cardIns[0], S.cardIns[1], insDone() === 2)}
        ${card('#glossary', 'cards', S.cardGl[0], S.cardGl[1](A.GLOSSARY.length))}
        ${card('#exam', 'cap', S.cardEx[0], S.cardEx[1], P.examBest >= 80)}
      </div>
      ${footer()}`;
  }

  // ---------------------------------------------------------------- get it
  function renderGet(app) {
    app.innerHTML = `<section class="page">${crumb()}
      <div class="mod-head"><span class="ic">${ic('download')}</span><div><h2 class="page-title">${esc(A.GET.title)}</h2></div></div>
      <p class="lead">${esc(A.GET.lead)}</p>
      <div class="listen-slot"></div>
      <div class="content">${A.GET.html}</div></section>${footer()}`;
    Speech.attach(app, { title: A.GET.title, lead: A.GET.lead });
  }

  // ---------------------------------------------------------------- module
  function renderModule(app, m) {
    const i = A.MODULES.indexOf(m);
    const prev = A.MODULES[i - 1], next = A.MODULES[i + 1];
    app.innerHTML = `
      <section class="page">
        ${crumb(S.modOf(i + 1, A.MODULES.length))}
        <div class="mod-head"><span class="ic">${ic(m.icon)}</span><div><h2 class="page-title">${esc(m.title)}</h2><span class="pill ${P.modules[m.id] ? 'done' : ''}">${P.modules[m.id] ? S.doneTag : m.time + ' ' + S.minutes}</span></div></div>
        <p class="lead">${esc(m.lead)}</p>
        <div class="listen-slot"></div>
        <div class="content">${m.html}</div>
        <div class="quiz" id="quiz"></div>
        <div class="pager">
          ${prev ? `<a class="btn btn-soft" href="#${prev.id}">${ic(S.back)} ${esc(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="btn btn-dark" href="#${next.id}">${esc(next.title)} ${ic(S.fwd)}</a>` : `<a class="btn btn-primary" href="#exam">${S.toExam} ${ic(S.fwd)}</a>`}
        </div>
      </section>${footer()}`;
    renderSpecials(app);
    renderQuiz($('#quiz', app), m);
    Speech.attach(app, { title: m.title, lead: m.lead, id: m.id });
  }

  function renderQuiz(box, m) {
    const ans = {};
    box.innerHTML = `<h3>${ic('target')} ${S.quizH}</h3><p class="muted" style="margin:0">${S.quizP(m.quiz.length)}</p>
      ${m.quiz.map((q, qi) => `<div class="q" data-q="${qi}"><div class="qt">${qi + 1}. ${esc(q.q)}</div><div class="opts">${q.o.map((o, oi) => `<button type="button" class="opt" data-o="${oi}">${esc(o)}</button>`).join('')}</div><div class="exp hidden"></div></div>`).join('')}
      <div id="qres"></div>`;
    $$('.q', box).forEach(qel => {
      const qi = +qel.dataset.q, q = m.quiz[qi];
      $$('.opt', qel).forEach(b => b.onclick = () => {
        const oi = +b.dataset.o; ans[qi] = oi === q.a;
        $$('.opt', qel).forEach(x => { x.disabled = true; if (+x.dataset.o === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        const e = $('.exp', qel); e.classList.remove('hidden'); e.innerHTML = ic(ans[qi] ? 'checkCircle' : 'xCircle', ans[qi] ? 'ok' : 'bad') + ' ' + (ans[qi] ? S.right : S.wrong) + ' ' + esc(q.e);
        T('answer', 'quiz_' + m.id, String(qi), ans[qi], null, { prompt: q.q });
        if (Object.keys(ans).length === m.quiz.length) {
          const right = Object.values(ans).filter(Boolean).length;
          const pass = right >= m.quiz.length - 1;
          P.quiz[m.id] = Math.max(P.quiz[m.id] || 0, right);
          if (pass && !P.modules[m.id]) { P.modules[m.id] = true; toast(S.modDone); T('module_complete', m.id, null, null, right); }
          save();
          $('#qres', box).innerHTML = `<div class="quiz-result ${pass ? 'pass' : 'fail'}">${S.qRes(right, m.quiz.length)} ${pass ? S.qPass : S.qFail}</div>
            ${pass ? '' : `<button class="btn btn-soft btn-sm" type="button" id="retry" style="margin-top:8px">${ic('refresh')} ${S.retry}</button>`}`;
          const r = $('#retry', box); if (r) r.onclick = () => renderQuiz(box, m);
        }
      });
    });
  }

  // ---------------------------------------------------------------- module visuals
  function renderSpecials(root) {
    const vol = $('#viz-volume', root);
    if (vol) {
      vol.innerHTML = `<b style="color:var(--brand)">${ic('chart')} ${S.volT}</b>
        <div class="volbars" style="margin-top:10px">
          <div class="volbar"><span>${S.volA}</span><span class="tr"><i data-w="100"></i></span><span class="v">100%</span></div>
          <div class="volbar"><span>${S.volB}</span><span class="tr"><i data-w="64"></i></span><span class="v">64%</span></div>
          <div class="volbar"><span>${S.volC}</span><span class="tr"><i data-w="47"></i></span><span class="v">47%</span></div>
        </div><p class="muted" style="margin:8px 0 0;font-size:.8rem">${S.volN}</p>`;
      setTimeout(() => $$('.tr i', vol).forEach(i => (i.style.width = i.dataset.w + '%')), 120);
    }
    const arch = $('#viz-arch', root); if (arch) renderArch(arch, $('#arch-info', root));
    const calc = $('#disk-calc', root);
    if (calc) {
      calc.innerHTML = `<b>${ic('database')} ${S.dcT}</b>
        <div class="row"><label>${S.dcD} <b id="dc-d">2</b></label><input type="range" min="1" max="6" value="2" id="dc-dr" aria-label="${S.dcD}"></div>
        <div class="row"><label>${S.dcQ} <b id="dc-q">5</b> GB</label><input type="range" min="1" max="20" value="5" id="dc-qr" aria-label="${S.dcQ}"></div>
        <div class="row"><span>${S.dcNeed}</span><output id="dc-out">30 GB</output></div>
        <span style="font-size:.82rem;opacity:.85" id="dc-f"></span>`;
      const upd = () => { const d = +$('#dc-dr').value, q = +$('#dc-qr').value; $('#dc-d').textContent = d; $('#dc-q').textContent = q; $('#dc-out').textContent = (20 + d * q) + ' GB'; $('#dc-f').textContent = S.dcF(d, q); };
      $('#dc-dr').oninput = upd; $('#dc-qr').oninput = upd; upd();
    }
    const setup = $('#viz-setup', root);
    if (setup) setup.innerHTML = `<div class="flowchips">${S.setup.map((t, i) => `${i ? `<i>${ic(S.fwd)}</i>` : ''}<span><b>${i + 1}</b> ${t}</span>`).join('')}</div>`;
    const rt = $('#viz-routing', root); if (rt) renderRouting(rt);
    const rec = $('#recipes', root);
    if (rec) rec.innerHTML = A.RECIPES.map(r => `<div class="recipe"><h4>${esc(r.title)}</h4><p class="muted">${esc(r.why)}</p>${A.code(r.code)}<a class="btn btn-soft btn-sm" href="#sim?recipe=${r.id}">${ic('play')} ${S.runRecipe}</a></div>`).join('');
    const tr = $('#troubleshoot', root); if (tr) renderTrouble(tr);
  }

  function renderArch(box, info) {
    const N = S.arch.nodes;
    box.classList.add('scroll-x'); box.dir = 'ltr';
    box.innerHTML = `<svg viewBox="0 0 760 360" direction="ltr" role="img" aria-label="Edge Processor architecture">
      <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1FA463"/></marker></defs>
      <rect x="200" y="78" width="300" height="262" rx="18" fill="#E8F5EE" stroke="#BFE0CD" stroke-dasharray="6 5"/>
      <text x="350" y="100" text-anchor="middle" font-size="13" font-weight="800" fill="#014122">${S.arch.net}</text>
      ${[['uf', 20, 120, 'Forwarders · S2S'], ['hec', 20, 200, 'HEC clients'], ['sys', 20, 280, 'Syslog']].map(([k, x, y, t]) => `<g class="node" data-k="${k}"><rect x="${x}" y="${y - 24}" width="150" height="48" rx="12" fill="#fff" stroke="#DCE7E0" stroke-width="2"/><text x="${x + 75}" y="${y + 5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0F2219">${t}</text></g>`).join('')}
      ${[['i1', 240, 140], ['i2', 240, 250]].map(([k, x, y]) => `<g class="node" data-k="${k}"><rect x="${x}" y="${y - 34}" width="220" height="68" rx="14" fill="#014122" stroke="#014122" stroke-width="2"/><text x="${x + 110}" y="${y - 8}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${k === 'i1' ? 'Edge Processor instance' : S.arch.inst2}</text><text x="${x + 110}" y="${y + 14}" text-anchor="middle" font-size="11" fill="#7EE2A8">receiver → pipelines → exporter</text></g>`).join('')}
      <g class="node" data-k="svc"><rect x="240" y="8" width="220" height="46" rx="14" fill="#fff" stroke="#0B7A43" stroke-width="2" stroke-dasharray="5 4"/><text x="350" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#014122">Edge Processor service</text></g>
      ${[['spl', 590, 150], ['s3', 590, 260]].map(([k, x, y]) => `<g class="node" data-k="${k}"><rect x="${x}" y="${y - 26}" width="150" height="52" rx="12" fill="#fff" stroke="#DCE7E0" stroke-width="2"/><text x="${x + 75}" y="${y + 5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0F2219">${k === 'spl' ? 'Splunk Cloud / Ent.' : 'Amazon S3'}</text></g>`).join('')}
      <path d="M350 54 L350 106" stroke="#0B7A43" stroke-width="2" stroke-dasharray="4 4"/>
      <text x="358" y="80" font-size="10" fill="#0B7A43">${S.arch.cfg}</text>
      ${[['M170 120 C205 120 205 140 240 140', 'a'], ['M170 200 C205 200 205 150 240 150', 'b'], ['M170 280 C205 280 205 250 240 250', 'c'], ['M460 140 C525 140 525 150 590 150', 'd'], ['M460 250 C525 250 525 260 590 260', 'e'], ['M460 150 C525 150 525 255 590 255', 'f']].map(([d, id]) => `<path id="p${id}" d="${d}" fill="none" stroke="#1FA463" stroke-width="2.5" marker-end="url(#ar)" opacity=".7"/>`).join('')}
      ${['a', 'b', 'c', 'd', 'e', 'f'].map((id, n) => `<circle r="5" fill="#1FA463"><animateMotion dur="${2 + (n % 3) * 0.4}s" repeatCount="indefinite" begin="${n * 0.3}s"><mpath href="#p${id}"/></animateMotion></circle>`).join('')}
    </svg>`;
    box.insertAdjacentHTML('afterend', `<div class="scroll-hint">${S.scrollHint}</div>`);
    $$('.node', box).forEach(g => g.onclick = () => {
      $$('.node', box).forEach(x => x.classList.remove('sel')); g.classList.add('sel');
      const n = N[g.dataset.k]; info.innerHTML = `<b>${esc(n[0])}</b><br>${esc(n[1])}`;
    });
  }

  function renderRouting(box) {
    const lane = (title, desc, paths) => `
      <div style="margin-bottom:12px"><b style="color:var(--brand);font-family:'JetBrains Mono',monospace">${title}</b> <span class="muted" style="font-size:.88rem">${desc}</span>
      <svg viewBox="0 0 520 90" direction="ltr" style="margin-top:4px">
        <rect x="4" y="30" width="90" height="30" rx="8" fill="#014122"/><text x="49" y="50" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">10 events</text>
        ${paths.map(p => `<path d="${p.d}" stroke="#1FA463" stroke-width="3" fill="none"/><rect x="${p.x}" y="${p.y}" width="140" height="28" rx="8" fill="#E8F5EE" stroke="#1FA463"/><text x="${p.x + 70}" y="${p.y + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#014122">${p.t}</text>`).join('')}
      </svg></div>`;
    const R = S.routing;
    box.innerHTML =
      lane(R[0][0], R[0][1], [{ d: 'M94 45 L300 45', x: 300, y: 31, t: '7 → $destination' }, { d: 'M150 45 C170 15 200 12 240 12 L300 12', x: 300, y: 0, t: '3 (match) → $destination2' }]) +
      lane(R[1][0], R[1][1], [{ d: 'M94 45 L300 45', x: 300, y: 31, t: '10 → $destination' }, { d: 'M150 45 C170 75 200 78 240 78 L300 78', x: 300, y: 62, t: '10 (copy) → $destination2' }]) +
      lane(R[2][0], R[2][1], [{ d: 'M94 45 C150 45 170 14 300 14', x: 300, y: 0, t: '10 → $destination' }, { d: 'M94 45 L300 45', x: 300, y: 31, t: '10 → $destination2' }, { d: 'M94 45 C150 45 170 76 300 76', x: 300, y: 62, t: '10 → $destination3' }]);
  }

  function renderTrouble(box) {
    box.innerHTML = A.TROUBLE.map((t, i) => `<div class="q card" style="margin-top:10px" data-t="${i}"><div class="qt">${ic('search')} ${esc(t.s)}</div><div class="opts">${t.o.map((o, oi) => `<button type="button" class="opt" data-o="${oi}">${esc(o)}</button>`).join('')}</div><div class="exp hidden"></div></div>`).join('');
    $$('[data-t]', box).forEach(el => {
      const t = A.TROUBLE[+el.dataset.t];
      $$('.opt', el).forEach(b => b.onclick = () => {
        const ok = +b.dataset.o === t.a;
        $$('.opt', el).forEach(x => { x.disabled = true; if (+x.dataset.o === t.a) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
        const e = $('.exp', el); e.classList.remove('hidden'); e.innerHTML = ic(ok ? 'checkCircle' : 'xCircle', ok ? 'ok' : 'bad') + ' ' + esc(t.e);
        T('answer', 'troubleshoot', String(el.dataset.t), ok);
      });
    });
  }

  // ---------------------------------------------------------------- read aloud
  const Speech = (function () {
    let secs = [], idx = -1, playing = false, audio = null, rate = 1, ui = null, token = 0;
    const synth = window.speechSynthesis;
    const RATES = [1, 1.25, 0.85];
    function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
    function textOf(el) {
      const c = el.cloneNode(true);
      $$('.code, .visual, .calc, .flow, svg, .yt, .btn, button, .say-btn, #troubleshoot, .arch-info, .scroll-hint, .listen', c).forEach(x => x.remove());
      $$('tr', c).forEach(tr => { const cells = $$('th,td', tr).map(td => td.textContent.trim()).filter(Boolean); tr.textContent = cells.join(', ') + '. '; });
      $$('li, h3, h4, p, .mini b, .mini span, .recipe h4', c).forEach(x => { const t = x.textContent.trim(); if (t && !/[.!?:;]$/.test(t)) x.append('. '); else x.append(' '); });
      return c.textContent.replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').replace(/\.\s*\./g, '.').trim();
    }
    function build(content, title, lead) {
      const kids = Array.from(content.childNodes);
      const groups = [[]];
      kids.forEach(n => { if (n.nodeType === 1 && n.tagName === 'H3') groups.push([n]); else groups[groups.length - 1].push(n); });
      const out = [];
      groups.forEach((g, gi) => {
        if (!g.length) return;
        const sec = document.createElement('section'); sec.className = 'rd';
        content.insertBefore(sec, g[0]); g.forEach(n => sec.appendChild(n));
        let text = textOf(sec);
        if (gi === 0) text = (title + '. ' + lead + '. ' + text).replace(/\.\s*\./g, '.').replace(/\s+/g, ' ').trim();
        if (text.replace(/[\s.]/g, '').length < 3) return;
        const h = $('h3', sec);
        if (h) {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'say-btn'; b.innerHTML = ic('volume') + S.say;
          b.onclick = () => playFrom(out.indexOf(item)); h.appendChild(b);
        }
        const item = { el: sec, text, hash: fnv(text) };
        out.push(item);
      });
      return out;
    }
    function voiceFor(lang) {
      if (!synth) return null;
      const vs = synth.getVoices().filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(lang === 'he' ? 'he' : 'en'));
      if (lang === 'he') { const iw = synth.getVoices().filter(v => /^iw/i.test(v.lang)); vs.push(...iw); }
      const score = v => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 10 : 0) + (/google/i.test(v.name) ? 5 : 0) + (/en-us/i.test(v.lang) ? 2 : 0) + (v.localService ? 0 : 1);
      return vs.sort((a, b) => score(b) - score(a))[0] || null;
    }
    function chunks(t) {
      const parts = t.match(/[^.!?]+[.!?]*/g) || [t]; const out = []; let cur = '';
      parts.forEach(p => { if ((cur + p).length > 220 && cur) { out.push(cur); cur = p; } else cur += p; });
      if (cur.trim()) out.push(cur); return out;
    }
    function setUI() {
      if (!ui) return;
      $('.st', ui).textContent = idx >= 0 ? S.secOf(idx + 1, secs.length) : S.ready(secs.length);
      $('[data-a=play]', ui).innerHTML = ic(playing ? 'pause' : 'play');
      $('[data-a=play]', ui).setAttribute('aria-label', playing ? 'Pause' : 'Play');
      secs.forEach((s, i) => s.el.classList.toggle('reading', i === idx && (playing || paused)));
    }
    let paused = false;
    function speakSection(i) {
      const my = ++token;
      idx = i; playing = true; paused = false; setUI();
      const s = secs[i];
      s.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      T('listen', 'speech', s.hash, null, null, { sec: i });
      const next = () => { if (my !== token) return; if (idx + 1 < secs.length) speakSection(idx + 1); else { playing = false; idx = -1; setUI(); } };
      const file = LANG === 'en' && window.AUDIO_EN && window.AUDIO_EN[s.hash];
      if (file) {
        audio = new Audio(file.startsWith('data:') ? file : 'audio/en/' + file); audio.playbackRate = rate; audio.onended = next;
        audio.play().catch(() => { playing = false; setUI(); });
        return;
      }
      if (!synth) return noVoice();
      const v = voiceFor(LANG);
      if (!v && LANG === 'he') return noVoice();
      synth.cancel();
      const cs = chunks(s.text); let k = 0;
      const say = () => {
        if (my !== token) return;
        if (k >= cs.length) return next();
        const u = new SpeechSynthesisUtterance(cs[k++]);
        if (v) u.voice = v; u.lang = v ? v.lang : (LANG === 'he' ? 'he-IL' : 'en-US'); u.rate = rate;
        u.onend = say; u.onerror = () => { if (my === token) { playing = false; setUI(); } };
        synth.speak(u);
      };
      say();
    }
    function noVoice() { playing = false; setUI(); if (ui) { let n = $('.voice-note', ui); if (!n) { n = document.createElement('div'); n.className = 'voice-note'; ui.appendChild(n); } n.textContent = S.noVoice; } }
    function playFrom(i) { stopMedia(); speakSection(i < 0 ? 0 : i); }
    function stopMedia() { token++; if (audio) { audio.onended = null; audio.pause(); audio = null; } if (synth) synth.cancel(); }
    function toggle() {
      if (playing) { // pause
        if (audio) audio.pause(); else if (synth) synth.pause();
        playing = false; paused = true; setUI(); return;
      }
      if (paused) {
        if (audio) { audio.play(); playing = true; paused = false; setUI(); return; }
        if (synth && synth.paused) { synth.resume(); playing = true; paused = false; setUI(); return; }
      }
      playFrom(idx >= 0 ? idx : 0);
    }
    function stop() { stopMedia(); playing = false; paused = false; idx = -1; setUI(); }
    function attach(root, meta) {
      stop();
      const content = $('.content', root); const slot = $('.listen-slot', root);
      if (!content || !slot) return;
      secs = build(content, meta.title, meta.lead); idx = -1;
      if (!secs.length) return;
      slot.outerHTML = `<div class="listen" role="region" aria-label="${S.listen}"><span class="lb">${ic('volume')} ${S.listen}</span><span class="st"></span>
        <span class="ctl"><button class="ibtn" type="button" data-a="prev" aria-label="Previous">${ic(S.back)}</button><button class="ibtn primary" type="button" data-a="play"></button><button class="ibtn" type="button" data-a="next" aria-label="Next">${ic(S.fwd)}</button><button class="ibtn" type="button" data-a="stop" aria-label="Stop">${ic('stop')}</button><button class="spd" type="button" data-a="rate" dir="ltr" title="${S.speed}">1×</button></span>
        ${LANG === 'he' && S.voiceNote ? `<span class="muted" style="font-size:.76rem;width:100%">${S.voiceNote}</span>` : ''}</div>`;
      ui = $('.listen', root);
      $('[data-a=play]', ui).onclick = toggle;
      $('[data-a=stop]', ui).onclick = stop;
      $('[data-a=prev]', ui).onclick = () => playFrom(Math.max(0, (idx < 0 ? 0 : idx) - 1));
      $('[data-a=next]', ui).onclick = () => playFrom(Math.min(secs.length - 1, (idx < 0 ? 0 : idx + 1)));
      $('[data-a=rate]', ui).onclick = e => { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; e.currentTarget.textContent = rate + '×'; if (audio) audio.playbackRate = rate; };
      setUI();
      if (synth && synth.getVoices().length === 0) synth.onvoiceschanged = () => {};
    }
    window.__readTexts = () => secs.map(s => ({ hash: s.hash, text: s.text }));
    return { attach, stop };
  })();

  // ---------------------------------------------------------------- pipeline simulator
  const SIM = { mode: 'challenge', chal: null, dataset: 'app', part: { field: 'sourcetype', op: 'include', values: [] }, def: true };
  function renderSim(app, params) {
    const recipe = A.RECIPES.find(r => r.id === params.get('recipe'));
    if (recipe) { SIM.mode = 'free'; SIM.dataset = recipe.dataset; SIM.chal = null; SIM.freeCode = recipe.code; SIM.part.values = []; }
    else if (!SIM.chal && SIM.mode === 'challenge') SIM.chal = (A.CHALLENGES.find(c => !P.challenges[c.id]) || A.CHALLENGES[0]).id;
    app.innerHTML = `
      <section class="page">
        ${crumb(S.practice)}
        <div class="mod-head"><span class="ic">${ic('flask')}</span><div><h2 class="page-title">${S.simT}</h2></div></div>
        <p class="lead">${S.simLead} <span class="en">where, eval, rex, fields, rename, route, thru, branch</span>.</p>
        <div class="chal-list" id="chals"></div>
        <div id="goal"></div>
        <div class="sim-grid">
          <div class="panel">
            <h4>${ic('gear')} ${S.epSet}</h4>
            <div class="part" style="margin-bottom:8px">
              <span>${S.inData}</span>
              <select id="ds">${Object.entries(A.DATASETS).map(([k, d]) => `<option value="${k}">${esc(d.label)}</option>`).join('')}</select>
            </div>
            <div class="part" style="margin-bottom:6px"><span>Partition:</span>
              <select id="pop"><option value="include">Include</option><option value="exclude">Exclude</option></select>
              <span class="en">sourcetype =</span></div>
            <div class="part" id="pvals"></div>
            <label class="toggle" style="margin-top:8px"><input type="checkbox" id="defd"> ${S.defDest} <span class="en">$destination</span></label>
            <details class="sample"><summary>${S.showSample}</summary><div id="sample"></div></details>
            <h4 style="margin-top:14px">${ic('doc')} ${S.pipeT}</h4>
            <textarea class="editor" id="ed" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="SPL2"></textarea>
            <div class="row-btns">
              <button class="btn btn-primary" type="button" id="run">${ic('play')} ${S.run}</button>
              <button class="btn btn-soft btn-sm" type="button" id="hint">${ic('bulb')} ${S.hint}</button>
              <button class="btn btn-soft btn-sm" type="button" id="sol">${S.solution}</button>
              <button class="btn btn-ghost btn-sm" type="button" id="reset">${ic('refresh')} ${S.reset}</button>
            </div>
            <div id="err"></div>
          </div>
          <div class="panel"><h4>${ic('download')} ${S.resT}</h4><div id="res"><p class="muted">${S.pressRun}</p></div></div>
        </div>
      </section>${footer()}`;
    drawChals();
    loadSim(recipe ? recipe.code : null);
    $('#ds').onchange = e => { SIM.dataset = e.target.value; SIM.part.values = []; drawPart(); drawSample(); };
    $('#pop').onchange = e => { SIM.part.op = e.target.value; };
    $('#defd').onchange = e => { SIM.def = e.target.checked; };
    $('#run').onclick = runSim;
    $('#ed').addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSim(); }
      if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; t.value = t.value.slice(0, s) + '  ' + t.value.slice(t.selectionEnd); t.selectionStart = t.selectionEnd = s + 2; }
    });
    $('#hint').onclick = () => { const c = curChal(); $('#err').innerHTML = `<div class="callout info">${ic('bulb')} ${c ? esc(c.hint) : S.freeNoHint}</div>`; };
    $('#sol').onclick = () => { const c = curChal(); if (c) { $('#ed').value = c.solution; toast(S.solLoaded); } };
    $('#reset').onclick = () => { const c = curChal(); $('#ed').value = c ? c.start : '$pipeline = | from $source\n| into $destination;'; $('#res').innerHTML = `<p class="muted">${S.pressRun}</p>`; $('#err').innerHTML = ''; };
  }
  const curChal = () => SIM.mode === 'challenge' ? A.CHALLENGES.find(c => c.id === SIM.chal) : null;
  function drawChals() {
    $('#chals').innerHTML = A.CHALLENGES.map((c, i) => `<button type="button" class="chal ${SIM.mode === 'challenge' && SIM.chal === c.id ? 'active' : ''} ${P.challenges[c.id] ? 'done' : ''}" data-c="${c.id}">${ic(P.challenges[c.id] ? 'checkCircle' : 'target', P.challenges[c.id] ? 'ok' : '')} ${i + 1}. ${esc(c.title)}<small>${ic('starFill').repeat(c.level)}${ic('star').repeat(3 - c.level)}</small></button>`).join('') +
      `<button type="button" class="chal ${SIM.mode === 'free' ? 'active' : ''}" data-c="free">${ic('toolbox')} ${S.freeChip[0]}<small>${S.freeChip[1]}</small></button>`;
    $$('#chals .chal').forEach(b => b.onclick = () => {
      if (b.dataset.c === 'free') { SIM.mode = 'free'; SIM.chal = null; } else { SIM.mode = 'challenge'; SIM.chal = b.dataset.c; }
      if (location.hash !== '#sim') history.replaceState(null, '', '#sim');
      drawChals(); loadSim();
    });
  }
  function loadSim(code) {
    const c = curChal();
    if (c) { SIM.dataset = c.dataset; SIM.part.values = []; SIM.def = true; }
    $('#goal').innerHTML = c ? `<div class="goal">${ic('target')} <b>${S.chalLbl}</b> ${c.goal}</div>` : `<div class="goal">${ic('toolbox')} <b>${S.freeLbl}</b> ${S.freeTxt} <span class="en">$destination</span> (Splunk), <span class="en">$destination2</span> (S3), <span class="en">$destination3</span> (HEC).</div>`;
    $('#ds').value = SIM.dataset; $('#ds').disabled = !!c;
    $('#pop').value = SIM.part.op; $('#defd').checked = SIM.def;
    $('#ed').value = code || (c ? (P.code[c.id] || c.start) : (SIM.freeCode || '$pipeline = | from $source\n| into $destination;'));
    $('#res').innerHTML = `<p class="muted">${S.pressRun}</p>`; $('#err').innerHTML = '';
    drawPart(); drawSample();
  }
  function drawPart() {
    const vals = [...new Set(A.DATASETS[SIM.dataset].events.map(e => e.sourcetype))];
    $('#pvals').innerHTML = vals.map(v => `<button type="button" class="tagchip ${SIM.part.values.includes(v) ? 'on' : ''}" data-v="${esc(v)}">${esc(v)}</button>`).join('') + `<span class="muted" style="font-size:.8rem">${SIM.part.values.length ? '' : S.partNone}</span>`;
    $$('#pvals .tagchip').forEach(b => b.onclick = () => { const v = b.dataset.v; SIM.part.values = SIM.part.values.includes(v) ? SIM.part.values.filter(x => x !== v) : [...SIM.part.values, v]; drawPart(); });
  }
  function drawSample() {
    $('#sample').innerHTML = A.DATASETS[SIM.dataset].events.map(e => `<div class="evt"><div class="raw">${esc(e._raw)}</div><div class="flds"><span>sourcetype=${esc(e.sourcetype)}</span><span>host=${esc(e.host)}</span></div></div>`).join('');
  }
  function evtHtml(e, original) {
    const base = new Set(['_raw', 'sourcetype', 'host', '__path', '__default']);
    const extra = Object.entries(e).filter(([k]) => !base.has(k));
    let raw = esc(e._raw);
    if (original && e._raw !== original._raw) raw = raw.replace(/&lt;redacted&gt;|x\.x\.x\.x/g, m => `<mark>${m}</mark>`);
    return `<div class="evt"><div class="raw">${raw}</div><div class="flds"><span>sourcetype=${esc(e.sourcetype)}</span>${'host' in e ? `<span>host=${esc(e.host)}</span>` : ''}${extra.map(([k, v]) => `<span class="new">${esc(k)}=${esc(typeof v === 'string' && v.length > 24 ? v.slice(0, 22) + '…' : v)}</span>`).join('')}</div></div>`;
  }
  function runSim() {
    const src = $('#ed').value;
    const c = curChal();
    if (c) { P.code[c.id] = src; save(); }
    const events = A.DATASETS[SIM.dataset].events;
    $('#err').innerHTML = '';
    let r;
    try {
      r = SPL2Sim.run(src, events, SIM.part.values.length ? { field: 'sourcetype', op: SIM.part.op, values: SIM.part.values } : null, { destinations: A.DESTINATIONS, defaultDestination: SIM.def ? '$destination' : null, lang: LANG });
    } catch (e) {
      $('#err').innerHTML = `<div class="err">${ic('alert')} ${esc(e.message)}${e.hint ? `<small>${esc(e.hint)}</small>` : ''}</div>`;
      T('sim_error', 'sim', c ? c.id : 'free', false, null, { msg: String(e.message).slice(0, 120) });
      return;
    }
    const byRaw = new Map(events.map(e => [e.sourcetype + '|' + e.host + '|' + e._raw.slice(0, 12), e]));
    const orig = e => byRaw.get(e.sourcetype + '|' + e.host + '|' + String(e._raw).slice(0, 12));
    const pass = c ? c.check(r) : false;
    let html = '';
    if (pass) {
      html += `<div class="success">${ic('trophy')} ${S.success}${A.CHALLENGES.indexOf(c) < A.CHALLENGES.length - 1 ? S.nextCh : S.allCh}</div>`;
      if (!P.challenges[c.id]) { P.challenges[c.id] = true; save(); drawChals(); T('challenge_pass', 'sim', c.id, true); }
    } else if (c) {
      html += `<div class="callout warn" style="margin-top:0">${S.notYet}</div>`;
    }
    html += `<div class="summary"><span>${ic('arrowR')} ${S.sIn} ${r.inCount}</span><span>${ic('filter')} ${S.sFilt} ${r.filtered}</span>${r.defaultDelivered.length ? `<span>${ic('route')} ${S.sDef} ${r.defaultDelivered.length}</span>` : ''}${r.dropped.length ? `<span style="background:var(--bad-bg);color:var(--bad)">${ic('trash')} ${S.sDrop} ${r.dropped.length}</span>` : ''}</div>`;
    for (const [k, d] of Object.entries(A.DESTINATIONS)) {
      const list = (r.out[k] || []).concat(k === '$destination' ? r.defaultDelivered.map(e => Object.assign({ __default: true }, e)) : []);
      html += `<div class="dest ${list.length ? 'has' : ''}"><div class="dh"><span>${ic(d.icon)} ${esc(d.label)} <span class="en" style="font-weight:600;color:var(--ink-3)">${k}</span></span><span class="cnt">${list.length}</span></div>
        ${list.map(e => (e.__default ? `<div class="muted" style="font-size:.75rem;margin-top:6px">${S.fromDef}</div>` : '') + evtHtml(e, orig(e))).join('')}</div>`;
    }
    if (r.warnings.length) html += r.warnings.map(w => `<div class="callout warn">${esc(w)}</div>`).join('');
    $('#res').innerHTML = html;
    if (innerWidth < 900) $('#res').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------------------------------------------------------------- install simulator
  const INS = { scen: 'happy', i: 0, status: 'none' };
  function renderInstall(app) {
    app.innerHTML = `
      <section class="page">
        ${crumb(S.practice)}
        <div class="mod-head"><span class="ic">${ic('terminal')}</span><div><h2 class="page-title">${S.insT}</h2></div></div>
        <p class="lead">${S.insLead}</p>
        <div class="tabs"><button class="tab" data-s="happy" type="button">${ic('checkCircle')} ${S.tabHappy}</button><button class="tab" data-s="broken" type="button">${ic('alert')} ${S.tabBroken}</button></div>
        <div class="term-wrap">
          <div class="task">
            <b style="color:var(--brand)">${S.curTask}</b>
            <div class="now" id="now"></div>
            <div class="stepdots" id="dots"></div>
            <div class="ep-status"><span class="dot" id="st-dot"></span><span id="st-txt"></span></div>
            <div class="row-btns"><button class="btn btn-soft btn-sm" type="button" id="t-hint">${ic('bulb')} ${S.hint}</button><button class="btn btn-soft btn-sm" type="button" id="t-type">${ic('terminal')} ${S.typeForMe}</button><button class="btn btn-ghost btn-sm" type="button" id="t-reset">${ic('refresh')} ${S.restart}</button></div>
          </div>
          <div class="terminal" dir="ltr">
            <div class="term-bar"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i><i style="background:#28C840"></i>&nbsp; admin@ep-node1 · bash</div>
            <div class="term-out" id="tout"></div>
            <form class="term-in" id="tform" autocomplete="off"><span class="p" id="tprompt"></span><input id="tin" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="command"></form>
          </div>
        </div>
      </section>${footer()}`;
    $$('.tab', app).forEach(t => t.onclick = () => startScen(t.dataset.s));
    $('#t-hint').onclick = () => { const s = A.INSTALL[INS.scen][INS.i]; if (s) termLine(S.hintP + s.cmd, 'h'); };
    $('#t-type').onclick = () => { const s = A.INSTALL[INS.scen][INS.i]; if (s) { $('#tin').value = s.cmd; $('#tin').focus(); } };
    $('#t-reset').onclick = () => startScen(INS.scen);
    $('#tform').onsubmit = e => { e.preventDefault(); execCmd($('#tin').value); $('#tin').value = ''; };
    startScen(INS.scen);
  }
  function termLine(txt, cls) { const o = $('#tout'); const d = document.createElement('div'); if (cls) d.className = cls; d.dir = 'auto'; d.textContent = txt; o.appendChild(d); o.scrollTop = o.scrollHeight; }
  function startScen(s) {
    INS.scen = s; INS.i = 0; INS.prompt = 'admin@ep-node1:~$ ';
    INS.status = s === 'happy' ? 'none' : 'fail';
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.s === s));
    $('#tout').innerHTML = '';
    termLine(s === 'happy' ? S.introHappy : S.introBroken, 'h');
    drawIns();
  }
  function drawIns() {
    const steps = A.INSTALL[INS.scen];
    const s = steps[INS.i];
    $('#now').innerHTML = s ? `${INS.i + 1}/${steps.length} · ${s.say}` : `${ic('trophy')} ${S.scenDone}`;
    $('#dots').innerHTML = steps.map((_, k) => `<i class="${k < INS.i ? 'd' : k === INS.i ? 'c' : ''}"></i>`).join('');
    $('#tprompt').textContent = INS.prompt;
    const cls = { none: '', busy: 'busy', ok: 'ok', fail: 'bad' }[INS.status];
    $('#st-dot').className = 'dot ' + cls; $('#st-txt').textContent = S.st[INS.status];
  }
  function execCmd(raw) {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    const steps = A.INSTALL[INS.scen];
    const s = steps[INS.i];
    termLine(INS.prompt + raw, 'p');
    if (!cmd) return;
    if (cmd === 'clear') { $('#tout').innerHTML = ''; return; }
    if (!s) { termLine(S.endScen, 'h'); return; }
    if (s.re.test(cmd)) {
      if (s.out) termLine(s.out);
      if (s.prompt) INS.prompt = s.prompt;
      if (/paste/.test(s.cmd) || /systemctl start|restart/.test(s.cmd)) INS.status = 'busy';
      INS.i++;
      if (s.done) {
        INS.status = 'ok';
        P.install[INS.scen] = true; save();
        termLine(INS.scen === 'happy' ? S.doneHappy : S.doneBroken, 'h');
        toast(S.scenToast); T('install_done', 'install', INS.scen, true);
      }
    } else {
      const known = /^(sudo |ls|pwd|whoami|cd|cat|tail|systemctl|timedatectl|useradd|groupadd)/.test(cmd);
      termLine(known ? S.notNow + s.say.replace(/<[^>]+>/g, '') : `bash: ${cmd.split(' ')[0]}: command not found`, 'e');
      T('install_miss', 'install', INS.scen + ':' + INS.i, false);
    }
    drawIns();
  }

  // ---------------------------------------------------------------- glossary
  function renderGlossary(app) {
    app.innerHTML = `<section class="page">${crumb(S.practice)}
      <div class="mod-head"><span class="ic">${ic('cards')}</span><div><h2 class="page-title">${S.glT}</h2></div></div><p class="lead">${S.glLead}</p>
      <div class="grid" style="margin-top:12px">${A.GLOSSARY.map(([t, d]) => `<div class="flash" tabindex="0" role="button" aria-label="${esc(t)}"><div class="in"><div class="fc">${esc(t)}</div><div class="bc">${esc(d)}</div></div></div>`).join('')}</div>
      </section>${footer()}`;
    $$('.flash', app).forEach(f => { const flip = () => f.classList.toggle('flip'); f.onclick = flip; f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; });
  }

  // ---------------------------------------------------------------- exam
  function renderExam(app) {
    const qs = A.EXAM.slice().sort(() => Math.random() - 0.5).slice(0, 15);
    let i = 0, right = 0;
    app.innerHTML = `<section class="page">${crumb(S.exT)}
      <div class="mod-head"><span class="ic">${ic('cap')}</span><div><h2 class="page-title">${S.exT}</h2></div></div><p class="lead">${S.exLead}${P.examBest != null ? S.best(P.examBest) : ''}</p>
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
        const ex = $('#ex'); ex.classList.remove('hidden'); ex.innerHTML = ic(ok ? 'checkCircle' : 'xCircle', ok ? 'ok' : 'bad') + ' ' + esc(q.e);
        T('answer', 'exam', q.q.slice(0, 60), ok);
        $('#nx').innerHTML = `<button class="btn btn-dark" type="button" style="margin-top:12px;width:100%">${i + 1 < qs.length ? S.nextQ : S.toRes} ${ic(S.fwd)}</button>`;
        $('#nx button').onclick = () => { i++; show(); };
      });
    };
    const finish = () => {
      const score = Math.round(100 * right / qs.length);
      P.examBest = Math.max(P.examBest || 0, score); save();
      T('exam_finish', 'exam', null, score >= 80, score);
      box.innerHTML = score >= 80 ? `<div class="badge"><div class="seal">${ic('cap')}</div><div class="score-big">${score}%</div><h3>${S.cert}</h3><p style="opacity:.9;margin:0">${S.certP}</p>
        <div class="row-btns" style="justify-content:center"><button class="btn btn-light" type="button" id="again">${S.again}</button><a class="btn btn-primary" href="#sim">${S.toChal}</a></div></div>`
        : `<div class="exam-card" style="text-align:center"><div class="score-big" style="color:var(--warn)">${score}%</div><h3 style="margin:8px 0">${S.almost}</h3><p class="muted">${S.needP}</p><button class="btn btn-dark" type="button" id="again">${ic('refresh')} ${S.retry}</button></div>`;
      $('#again').onclick = () => renderExam(app);
    };
    show();
  }

  // ---------------------------------------------------------------- sources
  function renderSources(app) {
    const L = [
      ['About the Edge Processor solution (Splunk Cloud)', 'https://help.splunk.com/en/data-management/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform'],
      ['System architecture', 'https://docs.splunk.com/Documentation/SplunkCloud/latest/EdgeProcessor/Architecture'],
      ['Installation requirements (Splunk Cloud)', 'https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/administer-edge-processors'],
      ['Set up an Edge Processor (install, systemd)', 'https://help.splunk.com/en/splunk-enterprise/process-data-at-the-edge/use-edge-processors-for-splunk-enterprise/10.6/administer-edge-processors/set-up-an-edge-processor'],
      ['Edge Processor pipeline syntax', 'https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/working-with-pipelines'],
      ['Filter and mask data', 'https://docs.splunk.com/Documentation/SplunkCloud/latest/EdgeProcessor/FilterPipeline'],
      ['Route, thru and branch', 'https://docs.splunk.com/Documentation/SplunkCloud/latest/EdgeProcessor/RouteCommand'],
      ['How data is transformed (receiver / exporter)', 'https://docs.splunk.com/Documentation/SplunkCloud/latest/EdgeProcessor/DataTransformations'],
      ['Add or manage destinations', 'https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/send-data-out-from-edge-processors/add-or-manage-destinations'],
      ['First-time setup (Splunk Cloud)', 'https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/getting-started/first-time-setup-instructions-for-the-edge-processor-solution'],
      ['Set up a data management control plane (Enterprise)', 'https://help.splunk.com/en/data-management/process-data-at-the-edge/use-edge-processors-for-splunk-enterprise/10.4/getting-started/set-up-a-data-management-control-plane'],
      ['Troubleshooting', 'https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/troubleshooting/troubleshoot-the-edge-processor-solution'],
      ['Splunk Validated Architectures: Edge Processor', 'https://docs.splunk.com/Documentation/SVA/latest/Architectures/EdgeProcessor']
    ];
    app.innerHTML = `<section class="page">${crumb()}<div class="mod-head"><span class="ic">${ic('book')}</span><div><h2 class="page-title">${S.srcT}</h2></div></div>
      <div class="callout info">${S.srcA}</div>
      <div class="callout">${S.srcB}</div>
      <div class="card"><ul style="margin:0;padding-inline-start:20px">${L.map(([t, u]) => `<li style="margin-bottom:6px"><a href="${u}" target="_blank" rel="noopener" dir="ltr">${esc(t)}</a></li>`).join('')}</ul></div>
      <div class="row-btns"><button class="btn btn-ghost btn-sm" type="button" id="wipe">${ic('trash')} ${S.wipe}</button></div>
      </section>${footer()}`;
    $('#wipe').onclick = e => {
      const b = e.currentTarget;
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = S.wipeSure; return; }
      P = { modules: {}, quiz: {}, challenges: {}, install: {}, examBest: null, code: {} }; save(); toast(S.wiped); location.hash = '#home';
    };
  }

  applyLang();
  route();
})();
