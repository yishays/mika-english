/* BriefPrep Academy · Splunk Core · Hebrew content
   Based on the official Splunk documentation, checked December 2026. */
(window.COURSE_CONTENT = window.COURSE_CONTENT || {}).he = (function () {
  const { ico, code, tip, yt, en } = window.Academy.H;
  const run = q => `<div data-widget="try" data-q="${q.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"></div>`;
  const meta = {
    title: 'Splunk Core', titleHtml: '<span class="en">Splunk Core</span>', kicker: 'BriefPrep Academy · מסלול יסוד',
    hero: 'מהלוג הראשון ועד התראה שעובדת: איך Splunk בנוי, איך כותבים SPL, ואיך הופכים חיפוש לדשבורד ולהתראה. עם הקראה, סרטונים רשמיים, סימולטור SPL ומבחן מסכם.',
    footer: 'הדרכה של BriefPrep על מוצר של Splunk. זה לא חומר רשמי של Splunk. התוכן מבוסס על התיעוד הרשמי, נכון לדצמבר 2026. פרטים משתנים בין גרסאות, אז בודקים מול התיעוד לגרסה שלכם.',
    certificate: 'BriefPrep Certified · Splunk Core Fundamentals', videoLabel: 'סרטון רשמי של Splunk · באנגלית'
  };

  const MODULES = [
    { id: 'm1', icon: 'compass', time: 9, title: 'מה זה Splunk ואיך הוא בנוי', lead: 'מקום אחד לכל הלוגים, ושלושה רכיבים שכדאי להכיר בשם.',
      html: `
        <h3>הבעיה ש־Splunk פותר</h3>
        <p>כל שרת, אתר, חומת אש ואפליקציה כותבים לוגים. כשמשהו נשבר, התשובה נמצאת באחד מהם, אבל קשה לדעת באיזה. Splunk אוסף את הנתונים למקום אחד, מסמן לכל אירוע את הזמן שלו, ומאפשר לחפש בהכל באותה שפה.</p>
        <div class="cards-3">
          <div class="mini"><b>${ico('search')} חיפוש ותחקור</b><span>מה קרה, מתי, ובאיזה שרת. בלי להתחבר לכל מכונה בנפרד.</span></div>
          <div class="mini"><b>${ico('chart')} תמונת מצב</b><span>דשבורדים שמראים מגמות וחריגות.</span></div>
          <div class="mini"><b>${ico('alert')} התראות</b><span>חיפוש שרץ לבד ומודיע כשמשהו דורש טיפול.</span></div>
        </div>
        <h3>הרכיבים</h3>
        <div class="visual" data-widget="viz-arch"></div>
        <p>בסביבה קטנה כל הרכיבים יכולים לרוץ על שרת אחד. בסביבה גדולה מפרידים ביניהם, כדי שחיפושים כבדים לא יפריעו לקליטה.</p>
        <h3>מה זה אירוע</h3>
        <p>אירוע הוא רשומה אחת, בדרך כלל שורת לוג אחת. לכל אירוע Splunk שומר את הטקסט המקורי וגם כמה שדות קבועים:</p>
        <div class="table-wrap"><table><thead><tr><th>שדה</th><th>מה הוא אומר</th></tr></thead><tbody>
          <tr><td>${en('_time')}</td><td>מתי האירוע קרה</td></tr>
          <tr><td>${en('host')}</td><td>מאיזה שרת או מכשיר הוא הגיע</td></tr>
          <tr><td>${en('source')}</td><td>מאיזה קובץ או קלט</td></tr>
          <tr><td>${en('sourcetype')}</td><td>איזה סוג נתונים זה, ולכן איך לקרוא אותו</td></tr>
          <tr><td>${en('index')}</td><td>באיזה מאגר הוא נשמר</td></tr>
        </tbody></table></div>
        <h3>Enterprise או Cloud</h3>
        <div class="table-wrap"><table><thead><tr><th></th><th>Splunk Enterprise</th><th>Splunk Cloud Platform</th></tr></thead><tbody>
          <tr><td>מי מנהל את השרתים</td><td>אתם</td><td>Splunk</td></tr>
          <tr><td>שדרוגים</td><td>אתם מתכננים ומבצעים</td><td>Splunk מבצעת</td></tr>
          <tr><td>גישה לקבצים ולשורת הפקודה</td><td>יש</td><td>אין. עובדים מהממשק, מאפליקציות ומ־API</td></tr>
          <tr><td>חיפוש, דשבורדים והתראות</td><td colspan="2">כמעט זהה בשניהם</td></tr>
        </tbody></table></div>
        ${tip('<b>מה זה אומר לכם:</b> מודולים 3 עד 7 מתאימים לשתי הסביבות. במודולים 2 ו־8 נציין איפה יש הבדל.', 'info')}`,
      quiz: [
        { q: 'איזה רכיב שומר את הנתונים ומחפש בהם?', o: ['Search Head', 'Universal Forwarder', 'Indexer', 'Deployment Server'], a: 2, e: 'ה־Indexer שומר את האירועים ומבצע את החיפוש בהם. ה־Search Head מחלק את העבודה ומרכז את התוצאות.' },
        { q: 'מה התפקיד של השדה sourcetype?', o: ['לומר איזה סוג נתונים זה', 'לומר מי המשתמש שחיפש', 'לומר באיזה שרת Splunk האירוע נשמר', 'לומר כמה זמן לשמור'], a: 0, e: 'לפי ה־sourcetype קובעים איך לפרק את הנתונים לאירועים ולשדות.' },
        { q: 'לקוח ב־Splunk Cloud רוצה לערוך קובץ הגדרות בשרת. מה נכון?', o: ['מתחברים ב־SSH', 'אין גישה לקבצים, ומגדירים מהממשק, מאפליקציה או מ־API', 'מבקשים סיסמת root', 'זה זהה ל־Enterprise'], a: 1, e: 'ב־Cloud את השרתים מנהלת Splunk, ואין גישה למערכת הקבצים.' }
      ] },

    { id: 'm2', icon: 'download', time: 12, title: 'הכנסת נתונים', lead: 'איך לוג מגיע מהשרת אל האינדקס, ומה קורה לו בדרך.',
      html: `
        <h3>ארבע דרכים להכניס נתונים</h3>
        <div class="table-wrap"><table><thead><tr><th>דרך</th><th>מתי בוחרים</th></tr></thead><tbody>
          <tr><td><b>Universal Forwarder</b></td><td>לוגים בקבצים על שרתים. סוכן קל שמותקן על השרת ושולח</td></tr>
          <tr><td><b>HEC</b></td><td>אפליקציות ושירותי ענן ששולחים ב־HTTP עם אסימון</td></tr>
          <tr><td><b>Syslog</b></td><td>ציוד רשת וחומות אש. מומלץ דרך שרת syslog שכותב לקבצים, ולא ישר ל־Indexer</td></tr>
          <tr><td><b>העלאת קובץ</b></td><td>לימוד, בדיקה, או קובץ חד־פעמי</td></tr>
        </tbody></table></div>
        ${yt('rs6q28xUd-o', 'Getting Data into Splunk using Universal Forwarders', 5)}
        <h3>הדרך של אירוע</h3>
        <div class="visual" data-widget="viz-phases"></div>
        <p>ה־Universal Forwarder בדרך כלל רק מעביר. הפירוק לאירועים נעשה ב־Indexer, או ב־Heavy Forwarder אם יש כזה באמצע. לכן את הגדרות הפירוק שמים שם, ולא על ה־Universal Forwarder.</p>
        <h3>פורטים שצריך להכיר</h3>
        <div class="table-wrap"><table><thead><tr><th>פורט</th><th>שימוש</th></tr></thead><tbody>
          <tr><td>${en('8000')}</td><td>הממשק בדפדפן</td></tr>
          <tr><td>${en('8089')}</td><td>ניהול ו־REST API</td></tr>
          <tr><td>${en('9997')}</td><td>קבלת נתונים מ־forwarders. מקובל, וצריך להפעיל אותו</td></tr>
          <tr><td>${en('8088')}</td><td>HEC</td></tr>
        </tbody></table></div>
        ${tip('<b>ב־Splunk Cloud:</b> מתקינים על ה־forwarder את חבילת האישורים שמורידים מהסביבה שלכם. היא כבר כוללת את הכתובות ואת ההצפנה.', 'info')}
        <h3>שלוש החלטות לפני כל מקור חדש</h3>
        <ol class="steps">
          <li><b>לאיזה אינדקס?</b> לפי מי שצריך לראות את הנתונים וכמה זמן לשמור אותם.</li>
          <li><b>איזה sourcetype?</b> מחפשים קודם ב־Splunkbase תוסף מוכן למוצר. הוא מביא איתו את הפירוק ואת השדות.</li>
          <li><b>האם השעה נכונה?</b> בודקים שהזמן של האירוע ואזור הזמן נקראו כמו שצריך.</li>
        </ol>
        ${tip('<b>טעות נפוצה:</b> לשלוח הכל ל־main. אחר כך אי אפשר להגביל גישה או לקבוע זמן שמירה שונה לכל סוג נתונים.', 'warn')}
        <h3>דוגמה: ניטור קובץ</h3>
        <p>כך אומרים ל־forwarder לקרוא קובץ, בקובץ ההגדרות inputs.conf:</p>
        ${code('[monitor:///var/log/nginx/access.log]\nindex = web\nsourcetype = access_combined')}
        <p>רוצים לתרגל התקנה וגם תקלה? <a href="#terminal">סימולטור הטרמינל</a> מחכה לכם.</p>`,
      quiz: [
        { q: 'צריך לאסוף קובצי לוג מ־200 שרתי Linux. מה מתאים?', o: ['העלאת קבצים ידנית', 'Universal Forwarder על כל שרת', 'Search Head על כל שרת', 'דשבורד'], a: 1, e: 'ה־Universal Forwarder הוא סוכן קל שנועד בדיוק לזה, ואפשר לנהל רבים ממקום אחד.' },
        { q: 'באיזה פורט מקובל לקבל נתונים מ־forwarders?', o: ['8000', '8088', '443', '9997'], a: 3, e: '9997 הוא הפורט המקובל. 8000 הוא הממשק, ו־8088 הוא HEC.' },
        { q: 'שמתם כלל לפירוק שורות על Universal Forwarder והוא לא עובד. מה הסיבה הסבירה?', o: ['הפירוק נעשה בדרך כלל ב־Indexer או ב־Heavy Forwarder', 'חסר דשבורד', 'הרישיון נגמר', 'צריך להריץ את החיפוש שוב'], a: 0, e: 'ה־Universal Forwarder בדרך כלל לא מפרק לאירועים. ההגדרה צריכה להיות ברכיב הראשון שמפרק.' },
        { q: 'למה לא כדאי לשלוח הכל לאינדקס main?', o: ['הוא מוגבל ל־⁦1 GB⁩', 'הוא לא ניתן לחיפוש', 'כי הרשאות וזמן שמירה נקבעים לפי אינדקס', 'הוא מיועד ל־Cloud בלבד'], a: 2, e: 'אינדקסים נפרדים מאפשרים לתת גישה ולקבוע זמן שמירה לכל סוג נתונים.' }
      ] },

    { id: 'm3', icon: 'search', time: 11, title: 'החיפוש הראשון', lead: 'זמן, אינדקס ושדות: שלושת הדברים שמביאים מהר לתשובה.',
      html: `
        <h3>מתחילים מהזמן</h3>
        <p>הזמן הוא המסנן החזק ביותר ב־Splunk. ככל שהטווח צר יותר, החיפוש מהיר יותר. בוחרים טווח בתפריט שליד שורת החיפוש, או כותבים אותו בחיפוש עצמו:</p>
        <div class="cmd-grid">
          <div><code>earliest=-15m</code><span>15 הדקות האחרונות</span></div>
          <div><code>earliest=-24h@h</code><span>24 שעות, מעוגל לתחילת השעה</span></div>
          <div><code>earliest=@d</code><span>מתחילת היום</span></div>
          <div><code>earliest=-1d@d latest=@d</code><span>אתמול, יום שלם</span></div>
        </div>
        ${tip('הסימן @ אומר לעגל אחורה. למשל, ‎@h מעגל לתחילת השעה. טווח שכתוב בחיפוש גובר על מה שבחרתם בתפריט.', 'info')}
        <h3>אחר כך אינדקס ושדות</h3>
        ${run('index=web status=503 uri="/checkout"')}
        <p>בין תנאים יש AND אוטומטי, לא צריך לכתוב אותו. אופרטורים כותבים תמיד באותיות גדולות: AND, ‏OR, ‏NOT.</p>
        <div class="cmd-grid">
          <div><code>status!=200</code><span>יש שדה status והוא לא 200</span></div>
          <div><code>NOT status=200</code><span>כולל גם אירועים שאין בהם status</span></div>
          <div><code>uri=/check*</code><span>כל מה שמתחיל ב־check</span></div>
          <div><code>status IN (500, 503)</code><span>אחד מהערכים ברשימה</span></div>
          <div><code>"Failed password"</code><span>הביטוי המדויק בטקסט</span></div>
        </div>
        <h3>אותיות גדולות וקטנות</h3>
        <ul>
          <li><b>שמות שדות</b> רגישים לגודל האות: ${en('clientip')} ו־${en('ClientIP')} הם שני שדות שונים.</li>
          <li><b>ערכים בחיפוש</b> לא רגישים: ${en('error')} ימצא גם ${en('ERROR')}.</li>
        </ul>
        <h3>שלושה מצבי חיפוש</h3>
        <div class="cards-3">
          <div class="mini"><b>Fast</b><span>המהיר ביותר. לא מגלה שדות נוספים.</span></div>
          <div class="mini"><b>Smart</b><span>ברירת המחדל הטובה ליום־יום.</span></div>
          <div class="mini"><b>Verbose</b><span>מחזיר הכל. לתחקור נקודתי, איטי יותר.</span></div>
        </div>
        <h3>סרטון: חיפוש בסיסי</h3>
        ${yt('GWl-TuAAF-k', 'Basic Searching in Splunk Enterprise', 8)}`,
      quiz: [
        { q: 'חיפוש רץ לאט. מה בודקים קודם?', o: ['צבע הדשבורד', 'שהטווח בזמן צר ככל האפשר ושיש index', 'שיש כוכבית בתחילת כל מילה', 'שמצב החיפוש הוא Verbose'], a: 1, e: 'צמצום הזמן והאינדקס מקטין את כמות הנתונים שנקראת, וזה מה שהכי משפיע.' },
        { q: 'מה ההבדל בין status!=200 לבין NOT status=200?', o: ['אין הבדל', 'הראשון לא תקין', 'השני כולל גם אירועים שאין בהם status', 'השני מהיר יותר'], a: 2, e: 'עם != השדה חייב להיות קיים. NOT מחזיר גם אירועים בלי השדה.' },
        { q: 'מה מחזיר earliest=-1d@d latest=@d?', o: ['אתמול, יום שלם', '24 השעות האחרונות', 'היום בלבד', 'את כל הנתונים'], a: 0, e: 'הולכים יום אחורה ומעגלים לחצות, עד חצות של היום.' }
      ] },

    { id: 'm4', icon: 'terminal', time: 14, title: 'SPL בסיסי', lead: 'חמש פקודות שפותרות את רוב השאלות.',
      html: `
        <h3>איך בנוי חיפוש</h3>
        <p>הסימן | נקרא pipe. כל פקודה מקבלת את התוצאה של הקודמת, ומעבירה הלאה.</p>
        <div class="visual" data-widget="viz-anatomy"></div>
        <h3>stats: לספור ולסכם</h3>
        <p>הפקודה החשובה ביותר. היא הופכת אירועים לטבלה.</p>
        ${run('index=security action=failure\n| stats count by user\n| sort - count')}
        <div class="cmd-grid">
          <div><code>count</code><span>כמה אירועים</span></div>
          <div><code>dc(user)</code><span>כמה ערכים שונים</span></div>
          <div><code>avg(x) max(x) sum(x)</code><span>חישובים על שדה מספרי</span></div>
          <div><code>values(user)</code><span>רשימת הערכים השונים</span></div>
          <div><code>latest(status)</code><span>הערך האחרון בזמן</span></div>
        </div>
        ${tip('אחרי stats נשארים <b>רק</b> השדות שכתבתם בה. אם צריך עוד שדה בהמשך, מוסיפים אותו אחרי by או עם values.', 'warn')}
        <h3>eval: ליצור שדה חדש</h3>
        ${run('index=web\n| eval result=if(status>=400, "error", "ok")\n| stats count by result')}
        <p>טקסט ב־eval כותבים במירכאות כפולות. מילה בלי מירכאות היא שם של שדה.</p>
        <h3>where: לסנן אחרי חישוב</h3>
        <p>בתחילת החיפוש מסננים עם search. אחרי stats או eval מסננים עם where, שיודעת גם להשוות שדה לשדה.</p>
        ${run('index=web\n| stats count by clientip\n| where count>10')}
        <h3>timechart: לראות לאורך זמן</h3>
        ${run('index=web\n| timechart span=1h count by status')}
        <h3>table ו־sort: לסדר את התצוגה</h3>
        ${run('index=web status>=500\n| table _time clientip uri status\n| sort - _time')}
        ${tip('<b>שימו לב:</b> sort מחזירה כברירת מחדל עד 10,000 תוצאות. כדי לקבל הכל כותבים sort 0.', 'info')}
        <h3>תרגול</h3>
        <p>זה הזמן לפתור את חמשת האתגרים הראשונים.</p>
        <a class="btn btn-primary" href="#sim">${ico('flask')} לסימולטור SPL</a>`,
      quiz: [
        { q: 'מה עושה הסימן | בחיפוש?', o: ['או', 'מעביר את התוצאה לפקודה הבאה', 'מסיים את החיפוש', 'הערה'], a: 1, e: 'כל פקודה עובדת על התוצאה של הפקודה שלפניה.' },
        { q: 'רוצים לדעת כמה משתמשים שונים נכשלו בהתחברות. במה משתמשים?', o: ['count', 'sum(user)', 'dc(user)', 'latest(user)'], a: 2, e: 'dc סופר ערכים שונים. count סופר אירועים.' },
        { q: 'כתבתם: stats count by user ואחריו table user src. העמודה src ריקה. למה?', o: ['אחרי stats נשארו רק user ו־count', 'src הוא שם שמור', 'חסר sort', 'table לא עובד אחרי stats'], a: 0, e: 'stats משאירה רק את השדות שהוזכרו בה. אפשר להוסיף by user src או values(src).' },
        { q: 'איזה תנאי נכון אחרי eval?', o: ['where result=error', 'where result="error"', 'where result:error', 'where (error)'], a: 1, e: 'ב־where טקסט כותבים במירכאות. בלי מירכאות Splunk מחפש שדה בשם error.' }
      ] },

    { id: 'm5', icon: 'sparkle', time: 14, title: 'SPL מתקדם וביצועים', lead: 'לחלץ שדות, להעשיר נתונים ולכתוב חיפושים מהירים.',
      html: `
        <h3>rex: לחלץ שדה מהטקסט</h3>
        <p>לפעמים המידע נמצא בטקסט אבל אין לו שדה. rex מחלצת אותו עם ביטוי רגולרי. השם שבין הסוגריים המשולשים הוא שם השדה החדש.</p>
        ${run('index=app\n| rex "OrderID: (?<order_id>\\S+)"\n| stats count by order_id')}
        <h3>lookup: להעשיר מטבלה</h3>
        <p>טבלת עזר, למשל קובץ CSV, מוסיפה משמעות: שם של קוד, בעלים של שרת, רשימת כתובות חשודות.</p>
        ${run('index=web\n| lookup http_status status OUTPUT status_description\n| stats count by status_description')}
        <h3>ספירה עם תנאי</h3>
        <p>כך סופרים כמה דברים שונים במעבר אחד. הדוגמה מוצאת כתובת שנכשלה הרבה פעמים ואז הצליחה, סימן אפשרי לניחוש סיסמאות.</p>
        ${run('index=security\n| stats count(eval(action="failure")) as failures count(eval(action="success")) as successes by src\n| where failures>=10 AND successes>0')}
        <h3>לחבר אירועים: stats לפני transaction</h3>
        <div class="table-wrap"><table><thead><tr><th></th><th>stats</th><th>transaction</th></tr></thead><tbody>
          <tr><td>מהירות</td><td>מהירה, העבודה מתחלקת בין ה־Indexers</td><td>איטית, הכל נאסף ב־Search Head</td></tr>
          <tr><td>מתי</td><td>כמעט תמיד, כשיש מזהה משותף</td><td>כשצריך התחלה, סוף או פסק זמן בין אירועים</td></tr>
        </tbody></table></div>
        <h3>תת־חיפוש: שימושי ומוגבל</h3>
        <p>חיפוש בתוך סוגריים מרובעים רץ ראשון, והתוצאה שלו נכנסת לחיפוש הראשי.</p>
        ${code('index=web [ search index=security action=failure | dedup src | rename src as clientip | fields clientip ]')}
        ${tip('כברירת מחדל תת־חיפוש מוגבל ל־<b>10,000 תוצאות ול־60 שניות</b>. מעבר לזה התוצאה נחתכת, והחיפוש הראשי עלול להחזיר תשובה חלקית.', 'warn')}
        <h3>חמישה כללים לחיפוש מהיר</h3>
        <ol class="steps">
          <li><b>טווח זמן קצר</b> ואינדקס מפורש.</li>
          <li><b>לסנן כמה שיותר מוקדם</b>, לפני ה־pipe הראשון.</li>
          <li><b>להימנע מכוכבית בתחילת מילה</b>, כמו ${en('*error')}. היא מכריחה לקרוא הרבה יותר נתונים.</li>
          <li><b>לצמצם שדות</b> עם fields כשיש הרבה נתונים.</li>
          <li><b>לדחות את sort ו־dedup לסוף</b>. מהרגע שהן רצות, העבודה עוברת ל־Search Head.</li>
        </ol>
        ${tip('רוצים לדעת למה חיפוש איטי? פותחים Job ואז Inspect Job, ורואים כמה זמן לקחה כל פקודה.', 'good')}
        <a class="btn btn-primary" href="#sim">${ico('flask')} לאתגרים המתקדמים</a>`,
      quiz: [
        { q: 'מה עושה (?<user>\\w+) בתוך rex?', o: ['מוחקת את השדה user', 'יוצרת שדה בשם user מהטקסט שנמצא', 'מחפשת את המילה user', 'מסננת אירועים בלי user'], a: 1, e: 'קבוצה עם שם הופכת לשדה חדש.' },
        { q: 'צריך לחבר אירועים לפי session_id על מיליוני אירועים. מה מומלץ לנסות קודם?', o: ['transaction', 'join', 'stats עם by session_id', 'sort'], a: 2, e: 'stats מתחלקת בין ה־Indexers ולכן מהירה בהרבה.' },
        { q: 'תת־חיפוש מחזיר 50,000 כתובות. מה יקרה כברירת מחדל?', o: ['הכל יעבוד', 'הדפדפן ייסגר', 'Splunk ימחק את הנתונים', 'התוצאה תיחתך ב־10,000'], a: 3, e: 'זו מגבלת ברירת המחדל. במקרה כזה משתמשים ב־lookup או ב־stats.' },
        { q: 'איזה חיפוש צפוי להיות המהיר ביותר?', o: ['index=web status=503 earliest=-1h', 'index=* *503*', '503', 'index=web | search status=503'], a: 0, e: 'אינדקס מפורש, שדה מדויק וטווח קצר, הכל לפני ה־pipe הראשון.' }
      ] },

    { id: 'm6', icon: 'chart', time: 10, title: 'דוחות ודשבורדים', lead: 'להפוך חיפוש טוב למסך שאנשים באמת משתמשים בו.',
      html: `
        <h3>דוח או דשבורד</h3>
        <ul>
          <li><b>דוח</b> הוא חיפוש שמור. אפשר לתזמן אותו ולשלוח במייל.</li>
          <li><b>דשבורד</b> הוא מסך עם כמה חיפושים, גרפים ומסננים.</li>
        </ul>
        ${yt('2kU1ZTAZphY', 'Creating Reports in Splunk Enterprise', 9)}
        <h3>איזה גרף מתאים</h3>
        <div class="table-wrap"><table><thead><tr><th>השאלה</th><th>הגרף</th><th>הפקודה</th></tr></thead><tbody>
          <tr><td>איך זה משתנה לאורך זמן?</td><td>קו או עמודות</td><td>${en('timechart')}</td></tr>
          <tr><td>מי הכי גדול?</td><td>עמודות שוכבות</td><td>${en('stats ... | sort')}</td></tr>
          <tr><td>מה המספר עכשיו?</td><td>מספר יחיד</td><td>${en('stats count')}</td></tr>
          <tr><td>מה הפרטים?</td><td>טבלה</td><td>${en('table')}</td></tr>
        </tbody></table></div>
        <h3>Dashboard Studio או Classic</h3>
        <p><b>Dashboard Studio</b> מגיע עם Splunk Enterprise ועם Splunk Cloud, ונותן שליטה בעיצוב, תמונות וצורות. קוד המקור שלו הוא JSON. <b>Classic</b> נכתב ב־Simple XML, ועדיין יש בו כמה יכולות שאין ב־Studio, כמו לוגיקה מותאמת של משתנים. לדשבורד חדש מתחילים בדרך כלל ב־Studio.</p>
        ${yt('uQUAvY5M3RU', 'Creating Dashboards in Splunk Enterprise', 13)}
        <h3>משתנים: דשבורד אחד לכולם</h3>
        <p>מסנן בראש הדשבורד שומר ערך במשתנה, שנקרא token. בחיפוש כותבים אותו בין סימני דולר:</p>
        ${code('index=web host=$host_tok$ | timechart count by status')}
        <h3>דשבורד שלא מאט את כולם</h3>
        <ol class="steps">
          <li><b>חיפוש בסיס אחד</b> שממנו ניזונים כמה גרפים, במקום חיפוש כבד לכל גרף.</li>
          <li><b>רענון סביר.</b> לא כל מסך צריך להתעדכן כל 30 שניות.</li>
          <li><b>טווח זמן קצר</b> כברירת מחדל.</li>
          <li><b>דוח מתוזמן</b> לחיפוש כבד, והדשבורד מציג את התוצאה השמורה.</li>
        </ol>
        ${tip('לפני שבונים, שואלים: איזו החלטה מקבלים מול המסך הזה? גרף שלא עוזר להחליט, מורידים.', 'good')}`,
      quiz: [
        { q: 'רוצים להראות את מספר השגיאות בכל שעה ביממה האחרונה. מה מתאים?', o: ['טבלה עם table', 'גרף קו עם timechart', 'מספר יחיד', 'גרף עוגה'], a: 1, e: 'מגמה לאורך זמן מציגים עם timechart.' },
        { q: 'בדשבורד יש 12 גרפים שרצים על אותם נתונים. איך מקלים על המערכת?', o: ['מרעננים כל 5 שניות', 'מעבירים ל־Verbose', 'משתמשים בחיפוש בסיס אחד', 'מגדילים את הטווח לשנה'], a: 2, e: 'חיפוש בסיס רץ פעם אחת ומזין את כל הגרפים.' },
        { q: 'מה זה $host_tok$ בחיפוש של דשבורד?', o: ['ערך שמגיע ממסנן בדשבורד', 'מחיר', 'שם של אינדקס', 'הערה'], a: 0, e: 'זה token. הערך שהמשתמש בחר מוחלף בתוך החיפוש.' }
      ] },

    { id: 'm7', icon: 'alert', time: 11, title: 'התראות', lead: 'חיפוש שרץ לבד, ומודיע רק כשבאמת צריך.',
      html: `
        <h3>ארבעה חלקים של התראה</h3>
        <ol class="steps">
          <li><b>חיפוש</b> שמחזיר תוצאות רק כשיש בעיה.</li>
          <li><b>תזמון:</b> כל כמה זמן הוא רץ, ועל איזה טווח.</li>
          <li><b>תנאי:</b> מתי זה נחשב הפעלה, למשל מספר תוצאות גדול מאפס.</li>
          <li><b>פעולה:</b> מייל, webhook, פתיחת פנייה או רישום ברשימת ההתראות.</li>
        </ol>
        ${yt('8jvEmAmQNug', 'Creating Alerts in Splunk Enterprise', 9)}
        <h3>מתוזמנת או בזמן אמת</h3>
        <p>התראה מתוזמנת רצה כל כמה דקות. התראה בזמן אמת רצה כל הזמן, ותופסת משאבים קבועים. ברוב המקרים ריצה כל 5 דקות מספיקה, והיא הבחירה המומלצת.</p>
        <h3>תזמון ב־cron</h3>
        <div class="cmd-grid">
          <div><code>*/5 * * * *</code><span>כל 5 דקות</span></div>
          <div><code>7 * * * *</code><span>כל שעה, בדקה 7</span></div>
          <div><code>30 8 * * 1-5</code><span>בימים שני עד שישי ב־8:30</span></div>
          <div><code>30 8 * * 0-4</code><span>בימים ראשון עד חמישי ב־8:30</span></div>
        </div>
        ${tip('<b>טווח ותזמון הולכים יחד.</b> אם מריצים כל 5 דקות על 5 הדקות האחרונות, אירוע שמגיע באיחור עלול להתפספס. משאירים השהיה, למשל מ־7 דקות אחורה עד 2 דקות אחורה, או חופפים בין הריצות ומונעים כפילות עם Throttle.', 'warn')}
        <h3>Throttle: לא להציף</h3>
        <p>Throttle משתיק הפעלות חוזרות לזמן שקובעים. בהתראה שמופעלת לכל תוצאה, קובעים גם לפי איזה שדה. למשל, שדה src ושעה אחת: כל כתובת תתריע פעם אחת בשעה, וכתובת חדשה תתריע מיד.</p>
        ${tip('בשדה של Throttle כותבים רק את שם השדה, למשל src, בלי סימני דולר.', 'info')}
        <h3>דוגמה: ניחוש סיסמאות</h3>
        ${run('index=security action=failure\n| stats count as failures dc(user) as users by src\n| where failures>=10')}
        <div class="cmd-grid">
          <div><code>*/5 * * * *</code><span>תזמון</span></div>
          <div><code>-20m עד -2m</code><span>טווח, עם חפיפה</span></div>
          <div><code>For each result</code><span>התראה לכל כתובת</span></div>
          <div><code>src, 1 hour</code><span>Throttle</span></div>
        </div>
        <h3>התראה טובה אומרת מה לעשות</h3>
        <p>בגוף ההודעה כותבים מה קרה, איפה, מה הצעד הראשון ומי אחראי. אפשר להכניס ערכים מהתוצאה:</p>
        ${code('$result.src$ נכשל $result.failures$ פעמים. צעד ראשון: לבדוק אם הכתובת מוכרת.')}`,
      quiz: [
        { q: 'התראה רצה כל 5 דקות על 5 הדקות האחרונות, ולפעמים מפספסת. למה?', o: ['ה־cron שגוי', 'אירועים שמגיעים באיחור נכנסים אחרי שהחלון עבר', 'יש יותר מדי משתמשים', 'המייל חסום'], a: 1, e: 'יש תמיד פער קטן בין זמן האירוע לזמן שבו הוא זמין לחיפוש. משאירים השהיה או חפיפה.' },
        { q: 'רוצים התראה אחת בשעה לכל כתובת IP. מה מגדירים?', o: ['Throttle לפי השדה src לשעה', 'cron פעם ביום', 'סינון של src', 'דשבורד עם src'], a: 0, e: 'Throttle לפי שדה משתיק כל ערך בנפרד.' },
        { q: 'מתי כדאי להעדיף התראה בזמן אמת?', o: ['תמיד', 'כשרוצים לחסוך משאבים', 'בדוחות חודשיים', 'רק כשהשהיה של כמה דקות באמת לא מקובלת'], a: 3, e: 'התראה בזמן אמת תופסת משאבים כל הזמן. ברוב המקרים תזמון כל כמה דקות מספיק.' }
      ] },

    { id: 'm8', icon: 'gear', time: 13, title: 'ניהול בסיסי ותקלות', lead: 'אינדקסים, הרשאות, רישיון ומה עושים כשאין נתונים.',
      html: `
        <h3>המחזור של הנתונים</h3>
        <div class="visual" data-widget="viz-buckets"></div>
        <p>נתונים עוברים ל־Frozen כשמגיעים לגיל שנקבע <b>או</b> לגודל שנקבע, לפי מה שקורה קודם. ברירת המחדל היא בערך 6 שנים או ⁦500,000 MB⁩ לאינדקס.</p>
        ${tip('<b>חשוב:</b> כברירת מחדל נתונים שהגיעו ל־Frozen <b>נמחקים</b>. אם צריך ארכיון, מגדירים אותו מראש.', 'warn')}
        <div class="visual" data-widget="calc-retention"></div>
        ${tip('<b>ב־Splunk Cloud:</b> קובעים ימי שמירה לכל אינדקס מהממשק, ואין גישה לקבצים או לשלבים.', 'info')}
        <h3>משתמשים ותפקידים</h3>
        <p>הרשאות ניתנות לתפקיד, ותפקיד ניתן למשתמש. בתפקיד קובעים אילו אינדקסים מותר לראות ומה מותר לעשות.</p>
        <div class="table-wrap"><table><thead><tr><th>תפקיד</th><th>למי</th></tr></thead><tbody>
          <tr><td>${en('user')}</td><td>מחפש, ושומר חיפושים לעצמו</td></tr>
          <tr><td>${en('power')}</td><td>גם משתף עם אחרים ויוצר התראות</td></tr>
          <tr><td>${en('admin')}</td><td>מנהל ב־Enterprise</td></tr>
          <tr><td>${en('sc_admin')}</td><td>המנהל של הלקוח ב־Splunk Cloud</td></tr>
        </tbody></table></div>
        <p>גם לחיפושים, לדשבורדים ולטבלאות עזר יש הרשאות: פרטי, משותף באפליקציה או גלוי לכולם. ״אצלי זה עובד ואצלו לא״ הוא כמעט תמיד עניין של הרשאות.</p>
        <h3>רישיון</h3>
        <p>ברישיון לפי נפח סופרים כמה נתונים נכנסו בכל יום, מחצות עד חצות. חריגה יוצרת אזהרה.</p>
        <ul>
          <li>ברישיון Enterprise <b>מתחת ל־⁦100 GB⁩ ביום</b>, ‏45 אזהרות בתוך 60 יום חוסמות את החיפוש. הקליטה ממשיכה.</li>
          <li>ברישיון Free המגבלה היא ⁦500 MB⁩ ביום, ו־3 אזהרות בתוך 30 יום חוסמות את החיפוש.</li>
          <li>יש גם רישוי לפי כוח עיבוד. בודקים מה יש לכם.</li>
        </ul>
        ${code('index=_internal source=*license_usage.log* type=Usage\n| timechart span=1d sum(b) as bytes\n| eval GB=round(bytes/1024/1024/1024, 2)\n| fields _time GB')}
        <p>את החיפוש הזה מריצים על שרת שיש לו גישה לנתוני מנהל הרישיון.</p>
        <h3>אין נתונים? בודקים לפי הסדר</h3>
        <ol class="steps">
          <li><b>הזמן:</b> מחפשים ב־All time. אם האירועים שם, הבעיה בקריאת השעה.</li>
          <li><b>ההרשאות:</b> האם לתפקיד שלכם מותר לראות את האינדקס?</li>
          <li><b>החיבור:</b> האם השרת מופיע ב־${en('index=_internal host=&lt;server&gt;')}? אם כן, ה־forwarder מחובר והבעיה בקלט.</li>
          <li><b>הקלט:</b> האם הנתיב נכון, ולמשתמש שמריץ את ה־forwarder יש הרשאת קריאה לקובץ?</li>
          <li><b>האינדקס:</b> האם הוא קיים? נתונים לאינדקס שלא קיים לא נשמרים בו.</li>
        </ol>
        <h3>שלושה חיפושים שמנהל מריץ כל שבוע</h3>
        <p>שגיאות של Splunk עצמו:</p>
        ${code('index=_internal log_level=ERROR | stats count by component | sort - count')}
        <p>שרתים שהפסיקו לשלוח:</p>
        ${code('| tstats latest(_time) as last_seen where index=* by host\n| where last_seen < relative_time(now(), "-24h")\n| eval last_seen=strftime(last_seen, "%d/%m/%Y %H:%M")')}
        <p>חיפושים מתוזמנים שדולגו בגלל עומס:</p>
        ${code('index=_internal sourcetype=scheduler status=skipped | stats count by savedsearch_name reason')}
        <a class="btn btn-primary" href="#terminal">${ico('terminal')} לפתור תקלה בטרמינל</a>`,
      quiz: [
        { q: 'מה קורה כברירת מחדל לנתונים שמגיעים ל־Frozen?', o: ['עוברים ל־S3', 'נמחקים', 'נשארים לחיפוש', 'נדחסים'], a: 1, e: 'בלי הגדרת ארכיון הם נמחקים. לכן קובעים מדיניות שמירה מראש.' },
        { q: 'משתמש חדש לא רואה תוצאות מ־index=security, ואתם כן. מה בודקים קודם?', o: ['את הרישיון', 'את ה־forwarder', 'את הדפדפן', 'שהתפקיד שלו מורשה לאינדקס'], a: 3, e: 'גישה לאינדקס נקבעת לפי תפקיד.' },
        { q: 'שרת לא שולח לוגים, אבל מופיע ב־index=_internal. מה זה אומר?', o: ['ה־forwarder מחובר, והבעיה כנראה בהגדרת הקלט', 'השרת כבוי', 'הפורט חסום', 'הרישיון נחסם'], a: 0, e: 'הלוגים הפנימיים של ה־forwarder מגיעים, אז החיבור תקין. בודקים נתיב, הרשאות קריאה ואינדקס.' },
        { q: 'רישיון Enterprise של ⁦50 GB⁩ ביום חרג 45 פעמים ב־60 יום. מה יקרה?', o: ['הנתונים יימחקו', 'שום דבר', 'החיפוש ייחסם, והקליטה תמשיך', 'השרת יכבה'], a: 2, e: 'מתחת ל־⁦100 GB⁩ ביום החיפוש נחסם, כולל התראות ודוחות מתוזמנים. הנתונים ממשיכים להיקלט.' }
      ] }
  ];

  const EXPLORE = {
    'viz-arch': { icon: 'layers', title: 'מהלוג ועד התשובה', parts: [
      ['Forwarder', 'סוכן שיושב על השרת, קורא לוגים ושולח אותם. ברוב המקרים זה Universal Forwarder.'],
      ['Indexer', 'מקבל את הנתונים, מפרק לאירועים, שומר אותם ומחפש בהם.'],
      ['Search Head', 'המסך שאתם עובדים מולו. שולח את החיפוש לכל ה־Indexers ומאחד את התוצאות.'],
      ['אתם', 'חיפוש, דשבורד או התראה. לא צריך להתחבר לאף שרת אחר.'] ] },
    'viz-phases': { icon: 'pipeline', title: 'ארבעה שלבים', parts: [
      ['Input', 'קוראים את הנתונים מהמקור, ומצמידים host, ‏source, ‏sourcetype ו־index.'],
      ['Parsing', 'מפרקים את הטקסט לאירועים ומזהים את השעה של כל אירוע. כאן אפשר גם למסך או לזרוק נתונים.'],
      ['Indexing', 'כותבים לדיסק. בשלב הזה הנתונים נספרים ברישיון לפי נפח.'],
      ['Search', 'רוב השדות נוצרים רק עכשיו, בזמן החיפוש. לכן אפשר להוסיף שדות גם לנתונים ישנים.'] ] },
    'viz-anatomy': { icon: 'search', title: 'חיפוש אחד, ארבעה חלקים', parts: [
      ['index=web status>=500', 'מה להביא. ככל שמסננים כאן יותר, החיפוש מהיר יותר.'],
      ['| stats count by uri', 'לסכם: כמה אירועים לכל כתובת באתר.'],
      ['| where count>5', 'לסנן את הסיכום: רק כתובות עם יותר מ־5 שגיאות.'],
      ['| sort - count', 'לסדר מהגדול לקטן. המינוס אומר סדר יורד.'] ] },
    'viz-buckets': { icon: 'bucket', title: 'חמש תחנות של נתונים', parts: [
      ['Hot', 'נתונים חדשים, עדיין נכתבים. אפשר לחפש.'],
      ['Warm', 'נסגרו לכתיבה, עדיין על הדיסק המהיר. אפשר לחפש.'],
      ['Cold', 'ישנים יותר, אפשר לשים על דיסק זול. אפשר לחפש, לאט יותר.'],
      ['Frozen', 'יצאו מהאינדקס: נמחקים, או עוברים לארכיון אם הגדרתם. אי אפשר לחפש.'],
      ['Thawed', 'נתונים שהוחזרו מהארכיון. אפשר לחפש שוב.'] ] }
  };

  const CHALLENGES = [
    { title: 'התחברויות שנכשלו', goal: 'הביאו מהאינדקס <span class="en">security</span> רק את האירועים שבהם <span class="en">action</span> הוא <span class="en">failure</span>.', start: 'index=security', hint: 'מוסיפים תנאי שדה=ערך באותה שורה. אין צורך ב־pipe.' },
    { title: 'שגיאות שרת בטבלה', goal: 'באינדקס <span class="en">web</span>, הציגו אירועים עם <span class="en">status</span> של 500 ומעלה, עם העמודות <span class="en">_time clientip uri status</span>.', hint: 'קודם מסננים עם status>=500, ואחרי | משתמשים ב־table.' },
    { title: 'מי נכשל הכי הרבה', goal: 'ספרו כישלונות לכל <span class="en">user</span> באינדקס <span class="en">security</span>, מהגדול לקטן. עמודות: <span class="en">user count</span>.', hint: 'stats count by user, ואחר כך sort עם מינוס.' },
    { title: 'שלוש הכתובות הפעילות', goal: 'שלוש כתובות <span class="en">clientip</span> עם הכי הרבה בקשות באינדקס <span class="en">web</span>. עמודות: <span class="en">clientip count</span>.', hint: 'אותו רעיון כמו באתגר הקודם, ובסוף head 3.' },
    { title: 'סטטוסים לאורך זמן', goal: 'כמה בקשות היו בכל שעה, מפוצל לפי <span class="en">status</span>, באינדקס <span class="en">web</span>.', hint: 'timechart עם span=1h, הפונקציה count, ו־by status.' },
    { title: 'תקין או שגיאה', goal: 'צרו שדה <span class="en">result</span>: הערך <span class="en">error</span> כש־<span class="en">status</span> הוא 400 ומעלה, אחרת <span class="en">ok</span>. ספרו כל אחד. עמודות: <span class="en">result count</span>.', hint: 'eval result=if(תנאי, "error", "ok"). המירכאות חשובות.' },
    { title: 'השירות האיטי', goal: 'ממוצע <span class="en">duration_ms</span> לכל <span class="en">service</span> באינדקס <span class="en">app</span>, מעוגל למספר שלם, מהאיטי למהיר. עמודות: <span class="en">service avg_ms</span>.', hint: 'stats avg(duration_ms) as avg_ms, אחר כך eval עם round, ואז sort.' },
    { title: 'שמות במקום קודים', goal: 'לשגיאות של 500 ומעלה באינדקס <span class="en">web</span>, הביאו את <span class="en">status_description</span> מהטבלה <span class="en">http_status</span> וספרו. עמודות: <span class="en">status_description count</span>.', hint: 'lookup http_status status OUTPUT status_description' },
    { title: 'לחלץ מספר הזמנה', goal: 'בטקסט של האינדקס <span class="en">app</span> כתוב <span class="en">OrderID: A-1001</span>. כמה הזמנות שונות יש? עמודה אחת: <span class="en">orders</span>.', hint: 'rex "OrderID: (?<order_id>\\S+)" ואז dc. זוכרים as orders.'.replace(/</g, '&lt;') },
    { title: 'ניחוש סיסמאות שהצליח', goal: 'באינדקס <span class="en">security</span>, מצאו <span class="en">src</span> עם 10 כישלונות או יותר וגם לפחות הצלחה אחת. עמודות: <span class="en">src failures successes</span>.', hint: 'stats count(eval(action="failure")) as failures, אותו דבר ל־successes, ואז where.' }
  ];

  const PAGES = [{ id: 'get', icon: 'download', title: 'איך מתרגלים על Splunk אמיתי', lead: 'סביבת תרגול בלי עלות, ונתונים לדוגמה.',
    card: ['סביבת תרגול', 'רישיון ניסיון, רישיון חינמי ונתוני תרגול'],
    html: `
      <h3>האפשרויות</h3>
      <div class="table-wrap"><table><thead><tr><th>אפשרות</th><th>מה מקבלים</th><th>שימו לב</th></tr></thead><tbody>
        <tr><td><b>Enterprise Trial</b></td><td>כל היכולות, 60 יום, עד ⁦500 MB⁩ ביום</td><td>שרת יחיד בלבד. נוצר לבד בהתקנה</td></tr>
        <tr><td><b>Splunk Free</b></td><td>בלי תאריך תפוגה, עד ⁦500 MB⁩ ביום</td><td>אין התראות ואין משתמשים וסיסמאות</td></tr>
        <tr><td><b>סביבה של הארגון</b></td><td>נתונים אמיתיים</td><td>מבקשים תפקיד שמוגבל לאינדקס של בדיקות</td></tr>
      </tbody></table></div>
      ${tip('<b>אזהרה:</b> ב־Splunk Free אין מסך כניסה. לא מתקינים אותו על שרת שנגיש מהאינטרנט או עם נתונים רגישים.', 'warn')}
      <h3>איך מתחילים</h3>
      <ol class="steps">
        <li><b>יוצרים חשבון</b> באתר splunk.com ומורידים את Splunk Enterprise.</li>
        <li><b>מתקינים</b> ונכנסים בדפדפן לכתובת ${en('http://localhost:8000')}.</li>
        <li><b>מורידים את נתוני התרגול</b> מתוך Search Tutorial הרשמי, ומעלים דרך Settings ואז Add Data.</li>
        <li><b>חוזרים על הדוגמאות</b> ממודולים 3 עד 5.</li>
      </ol>` }];

  const TERMINAL = {
    title: 'סימולטור Forwarder', card: ['סימולטור טרמינל', 'מחברים Universal Forwarder ל־Splunk, ופותרים תקלה של נתונים שלא מגיעים'],
    status: { none: 'Forwarder: לא מותקן', busy: 'Forwarder: בתהליך', ok: 'Forwarder: מחובר ושולח', fail: 'Forwarder: לא מחובר' },
    scenarios: [
      { id: 'uf', label: 'חיבור שרת חדש', icon: 'checkCircle', host: 'admin@web01 · bash', prompt: 'admin@web01:~$ ', startStatus: 'none',
        intro: '# שרת Linux חדש. נתקין Universal Forwarder ונשלח את לוג האתר ל־Splunk.', doneMsg: '# סיימתם. בתוך זמן קצר האירועים יופיעו ב־index=web.',
        steps: [
          { say: 'פורסים את החבילה שהורדתם לתיקייה <span class="en">/opt</span>', cmd: 'sudo tar xzf splunkforwarder.tgz -C /opt', re: /^sudo tar -?xzf splunkforwarder\.tgz -C \/opt\/?$/, out: '', status: 'busy' },
          { say: 'מפעילים בפעם הראשונה ומאשרים את הרישיון', cmd: 'sudo /opt/splunkforwarder/bin/splunk start --accept-license', out: 'This appears to be your first time running this version of Splunk.\nPlease enter an administrator username: admin\nPlease enter a new password: ********\n\nStarting splunk server daemon (splunkd)...\nDone' },
          { say: 'אומרים לו לאן לשלוח: השרת <span class="en">idx01</span> בפורט 9997', cmd: 'sudo /opt/splunkforwarder/bin/splunk add forward-server idx01:9997', out: 'Added forwarding to: idx01:9997.' },
          { say: 'אומרים לו מה לקרוא: לוג האתר, לאינדקס <span class="en">web</span>', cmd: 'sudo /opt/splunkforwarder/bin/splunk add monitor /var/log/nginx/access.log -index web -sourcetype access_combined', re: /^sudo \/opt\/splunkforwarder\/bin\/splunk add monitor \/var\/log\/nginx\/access\.log (-index web -sourcetype access_combined|-sourcetype access_combined -index web)$/, out: "Added monitor of '/var/log/nginx/access.log'." },
          { say: 'בודקים שהחיבור פעיל', cmd: 'sudo /opt/splunkforwarder/bin/splunk list forward-server', out: 'Active forwards:\n\tidx01:9997\nConfigured but inactive forwards:\n\tNone', status: 'ok', done: true }
        ] },
      { id: 'broken', label: 'תקלה: אין נתונים', icon: 'alert', host: 'admin@web02 · bash', prompt: 'admin@web02:~$ ', startStatus: 'fail',
        intro: '# השרת web02 לא מופיע ב־Splunk, גם לא ב־index=_internal. נבדוק למה.', doneMsg: '# הבעיה נפתרה: היה פורט שגוי בהגדרת היעד.',
        steps: [
          { say: 'קודם כל: האם ה־forwarder רץ?', cmd: 'sudo /opt/splunkforwarder/bin/splunk status', out: 'splunkd is running (PID: 2214).' },
          { say: 'הוא רץ. האם הוא מחובר ליעד?', cmd: 'sudo /opt/splunkforwarder/bin/splunk list forward-server', out: 'Active forwards:\n\tNone\nConfigured but inactive forwards:\n\tidx01:9979' },
          { say: 'היעד לא פעיל, והפורט נראה מוזר. מחפשים אישור בלוג', cmd: 'sudo grep idx01 /opt/splunkforwarder/var/log/splunk/splunkd.log', re: /^sudo (grep|tail) .*splunkd\.log.*$/, out: 'WARN  AutoLoadBalancedConnectionStrategy - Cooked connection to ip=idx01:9979 timed out' },
          { say: 'במקום 9997 כתוב 9979. מסירים את היעד השגוי', cmd: 'sudo /opt/splunkforwarder/bin/splunk remove forward-server idx01:9979', out: 'Stopped forwarding to: idx01:9979.', status: 'busy' },
          { say: 'מוסיפים את היעד הנכון', cmd: 'sudo /opt/splunkforwarder/bin/splunk add forward-server idx01:9997', out: 'Added forwarding to: idx01:9997.' },
          { say: 'בודקים שוב', cmd: 'sudo /opt/splunkforwarder/bin/splunk list forward-server', out: 'Active forwards:\n\tidx01:9997\nConfigured but inactive forwards:\n\tNone', status: 'ok', done: true }
        ] }
    ]
  };

  const GLOSSARY = [
    ['SPL', 'שפת החיפוש של Splunk. פקודות שמחוברות ביניהן בסימן |.'], ['Event', 'רשומה אחת, בדרך כלל שורת לוג, עם שעה.'], ['Index', 'מאגר שבו נשמרים אירועים. לפיו קובעים הרשאות וזמן שמירה.'],
    ['Sourcetype', 'סוג הנתונים. קובע איך לפרק אותם לאירועים ולשדות.'], ['Indexer', 'השרת ששומר את הנתונים ומחפש בהם.'], ['Search Head', 'השרת שמולו עובדים. מחלק את החיפוש ומאחד תוצאות.'],
    ['Universal Forwarder', 'סוכן קל ששולח לוגים מהשרת ל־Splunk.'], ['Heavy Forwarder', 'התקנה מלאה של Splunk שמפרקת, מסננת ומעבירה נתונים.'], ['HEC', 'קליטת נתונים ב־HTTP עם אסימון.'],
    ['Lookup', 'טבלת עזר שמוסיפה שדות לתוצאות.'], ['Token', 'משתנה בדשבורד או בהתראה, שכותבים בין סימני דולר.'], ['Throttle', 'השתקה של הפעלות חוזרות לזמן קצוב.'],
    ['Bucket', 'תיקייה עם נתונים של טווח זמן אחד בתוך אינדקס.'], ['Frozen', 'השלב שבו נתונים יוצאים מהאינדקס. כברירת מחדל נמחקים.'], ['_internal', 'אינדקס עם הלוגים של Splunk עצמו. המקום הראשון לבדוק בו תקלות.'],
    ['Knowledge object', 'כל מה ששומרים מעל הנתונים: חיפוש, שדה, טבלה, דשבורד.'], ['Splunkbase', 'חנות האפליקציות והתוספים.'], ['Role', 'תפקיד. קובע אילו אינדקסים ופעולות מותרים.']
  ];

  const EXAM_EXTRA = [
    { q: 'מה ההבדל בין top לבין stats count by?', o: ['top מוסיפה אחוזים ומגבילה ל־10 כברירת מחדל', 'top עובדת רק על זמן', 'אין הבדל', 'stats לא יודעת לספור'], a: 0, e: 'top היא קיצור נוח שמחזיר גם percent, ועשרה ערכים כברירת מחדל.' },
    { q: 'לאן פונים קודם כשחושדים בתקלה ב־Splunk עצמו?', o: ['index=main', 'index=_internal', 'לדשבורד של הלקוח', 'ל־Splunkbase'], a: 1, e: 'ב־_internal נמצאים הלוגים של כל רכיבי Splunk.' },
    { q: 'מתי נוצרים רוב השדות ב־Splunk?', o: ['בזמן ההתקנה', 'בזמן החיפוש', 'פעם ביום', 'כשמוחקים נתונים'], a: 1, e: 'לכן אפשר להוסיף חילוץ שדה גם לנתונים שכבר נשמרו.' },
    { q: 'איזה חיפוש סופר נכון התחברויות שנכשלו ושהצליחו לכל כתובת?', o: ['stats count by action', 'stats sum(action) by src', 'top action', 'stats count(eval(action="failure")) as failures count(eval(action="success")) as successes by src'], a: 3, e: 'count(eval(...)) סופר רק אירועים שעומדים בתנאי.' },
    { q: 'לקוח מבקש Splunk Free לשרת שפתוח לאינטרנט. מה עונים?', o: ['מצוין, זה חינם', 'רק אם יש פחות משרת אחד', 'לא מתאים: אין בו משתמשים וסיסמאות', 'צריך להוסיף דשבורד'], a: 2, e: 'ב־Free אין אימות משתמשים, וכל מי שמגיע לממשק נכנס כמנהל.' },
    { q: 'רוצים לשמור לוגי אבטחה שנה ולוגי אתר חודש. איך?', o: ['אינדקס נפרד לכל סוג, עם זמן שמירה משלו', 'שני משתמשים', 'שני דשבורדים', 'אי אפשר'], a: 0, e: 'זמן השמירה נקבע לכל אינדקס.' }
  ];

  const SOURCES = {
    notes: ['התוכן נכתב בדצמבר 2026 על בסיס התיעוד הרשמי של Splunk. לפני שמשנים סביבת ייצור, בודקים את התיעוד לגרסה שלכם.',
      'הסימולטורים הם כלי לימוד ולא המוצר. סימולטור ה־SPL מריץ חלק קטן מהשפה על נתונים בדויים, והפלט בטרמינל הוא המחשה.',
      'הסרטונים הם מהערוץ הרשמי Splunk How-To, ומקושרים מעמוד ההתחלה באתר של Splunk. חלק מהמסכים בהם מגרסאות קודמות.'],
    links: window.SPLUNK_CORE_LINKS = [
      ['Getting Started with Splunk Enterprise', 'https://www.splunk.com/en_us/get-started/enterprise.html'],
      ['Components and their relationship with the network (ports)', 'https://help.splunk.com/en/splunk-enterprise/administer/inherit-a-splunk-deployment/10.4/inherited-deployment-tasks/components-and-their-relationship-with-the-network'],
      ['Write better searches', 'https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.9/optimize-searches/write-better-searches'],
      ['About subsearches', 'https://docs.splunk.com/Documentation/Splunk/latest/Search/Aboutsubsearches'],
      ['What is Splunk Dashboard Studio?', 'https://help.splunk.com/en/splunk-enterprise/create-dashboards-and-reports/dashboard-studio/10.2/introduction-to-splunk-dashboard-studio'],
      ['Alert types', 'https://help.splunk.com/en/splunk-cloud-platform/alert-and-respond/alerting-manual/10.8/choose-an-alert-type'],
      ['Alert scheduling best practices', 'https://docs.splunk.com/Documentation/Splunk/8.1.0/Alert/AlertSchedulingBestPractices'],
      ['Estimate your storage requirements', 'https://help.splunk.com/en/splunk-enterprise/get-started/deployment-capacity-manual/10.6/hardware-capacity-planning/estimate-your-storage-requirements'],
      ['Set a retirement and archiving policy', 'https://help.splunk.com/en/data-management/manage-splunk-enterprise-indexers/10.9/back-up-and-archive-your-indexes/set-a-retirement-and-archiving-policy'],
      ['About license violations', 'https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.4/manage-splunk-licenses/about-license-violations'],
      ['About Splunk Free', 'https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.4/configure-splunk-licenses/about-splunk-free'],
      ['Splunk Cloud Platform Admin Manual', 'https://docs.splunk.com/Documentation/SplunkCloud/latest/Admin']
    ]
  };
  return { meta, MODULES, PAGES, TERMINAL, GLOSSARY, EXAM_EXTRA, SOURCES, EXPLORE, CHALLENGES };
})();
