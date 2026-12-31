/* BriefPrep Academy · Splunk Edge Processor · course content
   Sources: Splunk official documentation (help.splunk.com / docs.splunk.com), checked December 2026.
   Versions change: always confirm details against the docs for your version. */
window.ACADEMY_HE = (function () {
  const I = (n, c) => (typeof window !== 'undefined' && window.PI ? window.PI.ico(n, c) : '');
  const yt = (id, title, mins) => `<div class="yt" data-id="${id}" data-title="${title}" data-mins="${mins}"></div>`;
  const code = (s) => `<div class="code"><button class="copy" type="button" aria-label="העתקה">העתקה</button><pre dir="ltr"><code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre></div>`;
  const tip = (s, kind) => `<div class="callout ${kind || ''}">${s}</div>`;

  const MODULES = [
    // ------------------------------------------------------------------ M1
    {
      id: 'm1', icon: 'compass', time: 8,
      title: 'מה זה Edge Processor ולמה צריך אותו',
      lead: 'פתרון שמעבד נתונים בקצה הרשת שלכם, לפני שהם יוצאים ליעד.',
      html: `
        <h3>בקצרה</h3>
        <p><b>Edge Processor</b> הוא פתרון של Splunk לעיבוד נתונים <b>בקצה הרשת שלכם</b>, קרוב למקור. הוא מקבל נתונים מ־forwarders, מלקוחות HEC וממקורות syslog, ומעבד אותם עם <b>צינורות (pipelines)</b> שכתובים ב־<span class="en">SPL2</span>: מסנן, מסווה, ממיר ומעשיר. אחר כך הוא מנתב את התוצאה ליעד אחד או יותר. הניהול והניטור נעשים מרוכז, משירות ש־Splunk מארחת.</p>
        <div class="visual" id="viz-volume"></div>
        <h3>למה ארגונים משתמשים בזה</h3>
        <div class="cards-3">
          <div class="mini"><b>${I('coins')} פחות נפח, פחות עלות</b><span>מסננים רעש (DEBUG, אירועים כפולים, שדות מיותרים) לפני שהוא נספר באינדקס.</span></div>
          <div class="mini"><b>${I('lock')} פרטיות וציות</b><span>מסווים מספרי כרטיסי אשראי, מספרי זהות או כתובות IP לפני שהנתונים יוצאים מהרשת.</span></div>
          <div class="mini"><b>${I('route')} ניתוב חכם</b><span>שולחים כל סוג נתונים ליעד המתאים: אינדקס ב־Splunk, או Amazon S3 לארכיון זול.</span></div>
          <div class="mini"><b>${I('building')} יציאה מרוכזת</b><span>כל הנתונים יוצאים מנקודה אחת שאתם שולטים בה (centralized egress).</span></div>
          <div class="mini"><b>${I('puzzle')} נרמול</b><span>ממירים פורמטים, למשל לתקן OCSF, כדי שיהיה קל לחפש ולתחקר.</span></div>
          <div class="mini"><b>${I('eye')} ניהול מרכזי</b><span>מגדירים צינורות פעם אחת ומחילים אותם על כל המופעים, עם מעקב בזמן אמת.</span></div>
        </div>
        <h3>איפה זה רץ ומי מנהל</h3>
        <ul>
          <li><b>העיבוד עצמו</b> רץ על שרתי Linux <b>שלכם</b>, ברשת שלכם. הנתונים לא עוברים דרך הענן של Splunk בדרך ליעד.</li>
          <li><b>הניהול</b> נעשה מ־<span class="en">Edge Processor service</span>:
            <ul>
              <li><b>ב־Splunk Cloud Platform:</b> שירות בענן של Splunk. נכנסים אליו עם אותם פרטי משתמש של Splunk Cloud.</li>
              <li><b>ב־Splunk Enterprise:</b> מקימים <span class="en">data management control plane</span> בתוך הפריסה שלכם.</li>
            </ul>
          </li>
        </ul>
        ${tip('<b>עלות:</b> לפי התיעוד של Splunk, כל היכולות הנוכחיות של Edge Processor ניתנות בלי עלות נוספת ללקוחות Splunk Cloud ו־Splunk Enterprise. המחיר האמיתי הוא השרתים שאתם מפעילים. כדאי לוודא מול נציג Splunk לפני התחייבות ללקוח.', 'info')}
        <h3>Edge Processor מול חלופות של Splunk</h3>
        <div class="table-wrap"><table>
          <thead><tr><th></th><th>Edge Processor</th><th>Ingest Actions</th><th>Ingest Processor</th></tr></thead>
          <tbody>
            <tr><td>איפה מעבדים</td><td>שרתים שלכם, בקצה הרשת</td><td>בתוך Splunk (indexers / heavy forwarders)</td><td>בענן של Splunk</td></tr>
            <tr><td>שפה</td><td><span class="en">SPL2 pipelines</span></td><td>ממשק של rulesets</td><td><span class="en">SPL2 pipelines</span></td></tr>
            <tr><td>מתי מתאים</td><td>כשצריך לעבד <b>לפני</b> שהנתונים יוצאים מהרשת</td><td>שינויים פשוטים בסביבה קיימת</td><td>כשלא רוצים לנהל שרתים</td></tr>
          </tbody>
        </table></div>
        ${tip('Ingest Actions ו־Edge Processor יכולים לטפל ברוב אותם מקרים, למשל סינון לפי קוד אירוע, מיסוך שדה ארוך ושליחת עותק ל־S3. ההבדל העיקרי הוא <b>איפה</b> העיבוד קורה.', '')}
        <h3>סרטון: סקירה רשמית של Splunk</h3>
        ${yt('9NWshYKG2Oc', 'Splunk Data Management Pipeline Builder: Edge Processor Overview', 2)}
        <h3>איך משיגים את זה</h3>
        <p>ב־Splunk Cloud מפעילים את הפתרון דרך אזור Data Management, וב־Splunk Enterprise 10.0 ומעלה מקימים control plane. כל הצעדים, הדרישות והחריגים מופיעים בעמוד <a href="#get">איך משיגים את Edge Processor</a>.</p>`,
      quiz: [
        { q: 'איפה רץ העיבוד של הנתונים ב־Edge Processor?', o: ['בענן של Splunk', 'על שרתי Linux ברשת של הלקוח', 'רק על ה־indexers', 'בתוך ה־Universal Forwarder'], a: 1, e: 'המופעים (instances) מותקנים ברשת שלכם. השירות בענן רק מנהל ומנטר.' },
        { q: 'מה מהבאים הוא שימוש טיפוסי ב־Edge Processor?', o: ['בניית דשבורדים', 'מיסוך מספרי כרטיסי אשראי לפני שהנתונים יוצאים מהרשת', 'ניהול משתמשים ב־Splunk', 'גיבוי של ה־indexers'], a: 1, e: 'מיסוך, סינון וניתוב לפני היציאה מהרשת הם הלב של הפתרון.' },
        { q: 'ב־Splunk Cloud מופיע כפתור "Request Data Management processing". מה זה אומר?', o: ['הכל מוכן', 'צריך להתקין forwarder', 'עדיין אין גישה לפתרון, וצריך לבקש אותה מהתמיכה', 'צריך לשדרג את Splunk Enterprise'], a: 2, e: 'הכפתור מופיע כשאין עדיין גישה. מבקשים אותה בקריאה לתמיכה של Splunk.' }
      ]
    },
    // ------------------------------------------------------------------ M2
    {
      id: 'm2', icon: 'layers', time: 10,
      title: 'ארכיטקטורה: מה רץ איפה',
      lead: 'השירות המנהל, המופעים ברשת, הצינורות והיעדים.',
      html: `
        <p>לחצו על כל רכיב בתרשים כדי לקרוא עליו. הנקודות הירוקות הן נתונים, והקו המקווקו הוא תקשורת ניהול.</p>
        <div class="visual" id="viz-arch"></div>
        <div id="arch-info" class="arch-info">${I('hand')} לחצו על רכיב בתרשים</div>
        <h3>הרכיבים</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>רכיב</th><th>מה הוא עושה</th><th>איפה</th></tr></thead>
          <tbody>
            <tr><td><span class="en">Edge Processor service</span></td><td>מגדירים בו Edge Processors, יעדים, source types וצינורות, ומנטרים את כל המופעים</td><td>Splunk Cloud: שירות של Splunk (tenant). Enterprise: control plane אצלכם</td></tr>
            <tr><td><span class="en">Edge Processor</span></td><td>הגדרה לוגית של קבוצת מופעים שמקבלים את אותם נתונים ומריצים את אותם צינורות</td><td>מוגדר בשירות</td></tr>
            <tr><td><span class="en">Instance</span></td><td>תוכנת העיבוד בפועל: מקבלת נתונים, מריצה צינורות ושולחת ליעדים. אפשר מופע יחיד או אשכול של כמה מופעים</td><td>שרת Linux שלכם (מופע אחד בכל שרת)</td></tr>
            <tr><td><span class="en">Supervisor</span></td><td>תהליך ליד כל מופע. פונה לשירות בקביעות כדי לקבל עדכונים, לשלוח telemetry ולאשר שהוא מחובר</td><td>על אותו שרת</td></tr>
            <tr><td><span class="en">Pipeline</span></td><td>הוראות עיבוד ב־SPL2: איזה מידע לעבד, איך, ולאן לשלוח</td><td>נכתב בשירות ומוחל על Edge Processor</td></tr>
          </tbody>
        </table></div>
        <h3>המסלול של אירוע</h3>
        <ol class="steps">
          <li><b>מקור</b> מייצר נתונים: שרת, חומת אש, אפליקציה.</li>
          <li><b>סוכן</b> אוסף ושולח: Universal / Heavy Forwarder (S2S), לקוח HEC, או syslog.</li>
          <li><b>Receiver:</b> המופע מקבל את הנתונים ועושה עיבוד ראשוני, למשל שבירה לאירועים לפי <span class="en">source type</span>.</li>
          <li><b>Pipeline:</b> הצינורות המוחלים מסננים, מעבדים ומנתבים.</li>
          <li><b>Exporter:</b> המופע מכין את הנתונים ליעד ושולח. ליעדי HEC ו־S3 הוא עוטף כל אירוע ב־JSON.</li>
        </ol>
        ${tip('<b>חשוב ללקוחות רגישים:</b> נתוני האירועים עצמם <b>לא</b> נשלחים לענן של Splunk. הם הולכים רק ליעדים שהגדרתם. לשירות עוברים רק נתוני תפעול: הגדרות, heartbeats (מצב, CPU, זיכרון, גרסה) ולוגים ומדדים של המופע עצמו.', 'good')}
        <h3>עדכונים</h3>
        <p>כשמשנים הגדרות או צינור בשירות, או כש־Splunk משחררת תיקון, ה־<span class="en">supervisor</span> מזהה את השינוי ומעדכן את המופע אוטומטית. אין צורך להתחבר לכל שרת.</p>
        <h3>Source types</h3>
        <p>ה־<span class="en">source type</span> קובע איך זרם נתונים נשבר ומתחבר לאירועים נפרדים. בנוסף, <b>צינורות מקבלים רק אירועים שיש להם ערך בשדה sourcetype</b>.</p>`,
      quiz: [
        { q: 'כמה מופעי Edge Processor אפשר להתקין על אותו שרת?', o: ['כמה שרוצים', 'אחד בלבד', 'שניים לגיבוי', 'תלוי ברישיון'], a: 1, e: 'כל מופע חייב לרוץ על שרת נפרד. כדי להגדיל קיבולת מוסיפים שרתים.' },
        { q: 'מה ה־supervisor עושה?', o: ['מריץ את הצינורות', 'פונה לשירות בקביעות לקבלת עדכונים ולשליחת telemetry', 'שולח את הנתונים ל־S3', 'מנהל את המשתמשים'], a: 1, e: 'הוא מחבר בין המופע לשירות המנהל ודואג לעדכונים.' },
        { q: 'האם נתוני האירועים עוברים דרך הענן של Splunk בדרך ליעד?', o: ['כן, תמיד', 'רק כשהיעד הוא S3', 'לא. רק נתוני תפעול עוברים לשירות', 'רק כשמשתמשים ב־HEC'], a: 2, e: 'האירועים הולכים ישר ליעדים שהגדרתם.' }
      ]
    },
    // ------------------------------------------------------------------ M3
    {
      id: 'm3', icon: 'clipboard', time: 8,
      title: 'דרישות מקדימות',
      lead: 'חומרה, מערכת הפעלה, שעון, פורטים וחומת אש.',
      html: `
        <h3>חומרה (מינימום לכל מופע)</h3>
        <div class="table-wrap"><table><tbody>
          <tr><td>CPU</td><td>2 vCPU, ארכיטקטורת x86 (64-bit)</td></tr>
          <tr><td>זיכרון</td><td>2 GB (מתוכם 1 GB למערכת ההפעלה)</td></tr>
          <tr><td>דיסק</td><td>לפחות 20 GB, ועוד מקום לתור (queue) לכל יעד</td></tr>
        </tbody></table></div>
        ${tip('<b>למה מקום לתור?</b> כשיעד לא זמין, המופע שומר את הנתונים בדיסק כדי לא לאבד אותם. התור נשמר ב־<span class="en">/splunk-edge/var/data</span>. בגרסאות 1.11 ומעלה, גודל התור לכל יעד נקבע בהגדרה <span class="en">Storage size</span> (ברירת המחדל 5 GB).', 'info')}
        <div class="calc" id="disk-calc"></div>
        <p class="muted">לביצועים טובים בייצור כדאי להקצות יותר מהמינימום.</p>
        <h3>מערכת הפעלה</h3>
        <p>Linux בלבד, kernel 4.9 ומעלה. <b>הרשימה משתנה לפי גרסה.</b> שתי דוגמאות מהתיעוד:</p>
        <div class="cards-2">
          <div class="mini"><b>Splunk Cloud (לפי הדף הנוכחי)</b><span>Amazon Linux 2 ו־2023, Debian 10 ו־11, RHEL 8 ומעלה, SUSE 15 ומעלה, Ubuntu 20.04 ו־22.04</span></div>
          <div class="mini"><b>Splunk Enterprise 10.4 ומעלה</b><span>Amazon Linux 2023, Debian 12 ומעלה, RHEL 9 ומעלה, SUSE 15 SP6 ומעלה, Ubuntu 22.04 ו־24.04</span></div>
        </div>
        <h3>שלושה דברים שמפילים התקנות</h3>
        <ol>
          <li><b>שעון לא מסונכרן:</b> השעון של השרת חייב להיות מסונכרן לשרת NTP. אם השעה לא נכונה, אסימון האבטחה של ההתקנה פג מוקדם מדי וההתקנה נכשלת עם <span class="en">401 Unauthorized</span>.</li>
          <li><b>מופע אחד לשרת:</b> אי אפשר להתקין מופע שני על שרת שכבר יש עליו מופע.</li>
          <li><b>פורטים מתחת ל־1024:</b> הם מיוחסים ב־Linux. כדי להאזין עליהם (למשל syslog ב־514) צריך הרשאות נוספות, כמו הרצה כ־root. בדרך כלל לא צריך root.</li>
        </ol>
        <h3>פורטים</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>פורט</th><th>כיוון</th><th>שימוש</th></tr></thead>
          <tbody>
            <tr><td class="en">9997</td><td>נכנס</td><td>נתונים מ־Splunk forwarders (S2S), ברירת מחדל</td></tr>
            <tr><td class="en">8088</td><td>נכנס</td><td>נתוני HTTP Event Collector (HEC), ברירת מחדל</td></tr>
            <tr><td>לבחירתכם</td><td>נכנס</td><td>syslog. <b>אין</b> פורט ברירת מחדל, ובוחרים אותו בהגדרות</td></tr>
            <tr><td class="en">443</td><td>יוצא</td><td>חיבור לשירות המנהל, ושליחה ל־Amazon S3</td></tr>
            <tr><td class="en">9997</td><td>יוצא</td><td>שליחת נתונים ל־Splunk Cloud / Enterprise, ושליחת הלוגים הפנימיים</td></tr>
            <tr><td class="en">8888, 1777</td><td>localhost בלבד</td><td>מדדי בריאות פנימיים, ולוגים לכלי האבחון edge_diagnostic</td></tr>
          </tbody>
        </table></div>
        <h3>כתובות לפתוח בחומת האש (Splunk Cloud)</h3>
        ${code(`https://<tenant>.api.scs.splunk.com
https://<tenant>.auth.scs.splunk.com
https://auth.scs.splunk.com
https://beam.scs.splunk.com
*.<deployment_name>.splunkcloud.com
# ניטור בריאות של Splunk:
https://dataeng-data-cmp-prod.s3.us-east-1.amazonaws.com
https://http-inputs-products-telemetry.splunkcloud.com
https://telemetry-splkmobile.dataeng.splunk.com`)}
        ${tip('בסביבות FedRAMP הכתובות שונות (למשל <span class="en">*.scs.lve.splunkdc.net</span>). בודקים בתיעוד לפי הסביבה.', '')}`,
      quiz: [
        { q: 'ההתקנה נכשלת עם 401 Unauthorized. מה הדבר הראשון לבדוק?', o: ['את הדיסק', 'שהשעון של השרת מסונכרן ל־NTP', 'את הרישיון', 'את הגרסה של ה־forwarder'], a: 1, e: 'שעון לא נכון גורם לאסימון ההתקנה לפוג מוקדם מדי.' },
        { q: 'Edge Processor שולח ל־3 יעדים עם תור של 5 GB לכל יעד (גרסה 1.11 ומעלה). כמה דיסק צריך?', o: ['20 GB', '25 GB', '35 GB', '50 GB'], a: 2, e: '20 GB בסיס, ועוד 3×5 GB לתורים, ביחד 35 GB.' },
        { q: 'מה פורט ברירת המחדל לקבלת syslog?', o: ['514', '9997', '8088', 'אין ברירת מחדל, וצריך לבחור פורט'], a: 3, e: 'ל־syslog אין פורט ברירת מחדל. אם בוחרים פורט מתחת ל־1024 צריך הרשאות מתאימות.' }
      ]
    },
    // ------------------------------------------------------------------ M4
    {
      id: 'm4', icon: 'gear', time: 12,
      title: 'התקנה והפעלה, צעד אחר צעד',
      lead: 'מהוספת Edge Processor בממשק ועד מופע Healthy שמקבל נתונים.',
      html: `
        <div class="flow" id="viz-setup"></div>
        ${yt('CvTRT7HOJvw', 'How to Setup Edge Processor in Splunk Enterprise', 6)}
        <h3>1. מוסיפים יעד (Destination)</h3>
        <p>ב־<span class="en">Edge Processor service</span> נכנסים ל־<b>Destinations</b>, בוחרים <b>New destination</b> וסוג יעד:</p>
        <ul>
          <li><b>Splunk platform S2S:</b> הפרוטוקול של Splunk, הכי יעיל. ל־Splunk Cloud תמיד נדרש mTLS.</li>
          <li><b>Splunk platform HEC:</b> דרך HTTP Event Collector, עם HEC token ברירת מחדל.</li>
          <li><b>Amazon S3:</b> לארכיון זול לטווח ארוך. בגרסאות החדשות של Splunk Cloud, היעד הזה מוגדר כ־dataset.</li>
        </ul>
        ${tip('ה־indexers של פריסת Splunk שמחוברת לשירות כבר זמינים כיעד, בלי להוסיף אותם.', 'info')}
        <h3>2. יוצרים Edge Processor</h3>
        <ol>
          <li>בדף <b>Edge Processors</b> בוחרים <b>New Edge Processor</b>, ונותנים שם ותיאור.</li>
          <li><b>מומלץ מאוד:</b> מסמנים <b>To a default destination</b> ובוחרים יעד ברירת מחדל.</li>
          <li>ב־<b>Receive data from these inputs</b> בוחרים את סוגי הקלט: Splunk forwarders, HEC, syslog.</li>
          <li>אופציונלי: TLS או mTLS לכל קלט, עם קובצי PEM. ל־mTLS צריך server private key, server certificate ו־CA certificates. ל־TLS מספיקים key ו־certificate.</li>
          <li><b>Save</b>.</li>
        </ol>
        ${tip(I('alert') + ' <b>בלי יעד ברירת מחדל, כל נתון שאף צינור לא לקח נזרק.</b> זו ההמלצה הכי חשובה של Splunk למניעת אובדן נתונים.', 'warn')}
        <h3>3. מתקינים מופע (Instance)</h3>
        <p>בממשק: פותחים את ה־Edge Processor, נכנסים ל־<b>Manage instances</b>, ואז ללשונית <b>Install/uninstall</b>. משאירים את בדיקת התעודות (certificate validation) פעילה, לוחצים <b>Install</b> ואז <b>Copy to clipboard</b>.</p>
        ${tip(I('lock') + ' פקודות ההתקנה מכילות פרטים רגישים של הפריסה. לא שולחים אותן במייל או בצ׳אט.', 'warn')}
        <h4>אפשרות א׳: הכי פשוט (בלי systemd)</h4>
        <p>בשרת היעד, בתיקייה שבה רוצים להתקין, מדביקים ומריצים את הפקודות שהועתקו. נוצרת תיקייה בשם <span class="en">splunk-edge</span>. אם הקלט ישתמש בפורט מתחת ל־1024, מריצים עם sudo.</p>
        <h4>אפשרות ב׳: מומלץ לייצור (עם systemd)</h4>
        <p>כך המופע עולה אוטומטית אחרי אתחול, ומופעל מחדש אם הוא נופל. צריך הרשאות root.</p>
        ${code(`# 1. משתמש וקבוצה ייעודיים
sudo groupadd splunk
sudo useradd -d /opt/splunk/splunk-edge -g splunk -m -s /bin/bash splunk

# 2. בעורך טקסט: מוחקים מפקודות ההתקנה שהעתקתם את השורה
#    nohup ./splunk-edge/bin/splunk-edge run >> ... &
#    ומריצים את השאר בתור המשתמש splunk, בתיקיית ההתקנה

# 3. בודקים את קובץ השירות <install_directory>/etc/splunk-edge.service
#    [Service]  User / Group = splunk
#               ExecStart=<install_directory>/bin/splunk-edge run
#               KillMode=mixed

# 4. רושמים ומפעילים את השירות
sudo chown -R splunk: /opt/splunk/splunk-edge
sudo cp /opt/splunk/splunk-edge/etc/splunk-edge.service /etc/systemd/system
sudo systemctl daemon-reload
sudo systemctl enable splunk-edge
sudo systemctl start splunk-edge
sudo systemctl status splunk-edge.service   # מחפשים: Active: active (running)`)}
        <a class="btn btn-primary" href="#install">${I('terminal')} לתרגל את זה בסימולטור ההתקנה</a>
        <h3>4. מוודאים שהמופע Healthy</h3>
        <p>חוזרים לדף <b>Edge Processors</b>. המופע אמור להופיע בסטטוס <b>Healthy</b> בתוך כדקה.</p>
        <h3>5. מכוונים את מקורות הנתונים</h3>
        <p><b>Forwarders:</b> מוסיפים את המופעים ל־<span class="en">outputs.conf</span>. כדאי להשתמש ברשומת DNS שמצביעה על כל המופעים, כדי שאפשר יהיה להחליף מופעים בלי לגעת בכל forwarder. (את הנוסח המדויק מעתיקים מ־<b>Configure data sources</b> בממשק.)</p>
        ${code(`# outputs.conf (דוגמה כללית)
[tcpout]
defaultGroup = edge_processors

[tcpout:edge_processors]
server = ep1.corp.local:9997, ep2.corp.local:9997`)}
        <p><b>לקוחות HEC:</b> כדי לפזר עומס בין כמה מופעים, שמים load balancer לפניהם ומכוונים אליו את הלקוחות.</p>
        <h3>6. יוצרים צינור ומחילים אותו</h3>
        <p>על זה המודול הבא. בלי צינור מוחל, הנתונים הולכים ליעד ברירת המחדל (או נזרקים, אם אין כזה).</p>
        <h3>הגדלת קיבולת</h3>
        <p>מתקינים מופע נוסף על שרת אחר באותו תהליך, ומוסיפים אותו לרשימת השרתים של ה־forwarders או ל־load balancer.</p>`,
      quiz: [
        { q: 'למה כדאי להגדיר יעד ברירת מחדל (default destination)?', o: ['כדי שהצינורות ירוצו מהר יותר', 'כדי שנתונים שאף צינור לא לקח לא ייזרקו', 'כי בלעדיו אי אפשר להתקין', 'כדי לחסוך בדיסק'], a: 1, e: 'בלי יעד ברירת מחדל, נתונים שלא נכנסו לאף צינור נזרקים.' },
        { q: 'מה עושים עם שורת ה־nohup כשמתקינים עם systemd?', o: ['מריצים אותה ראשונה', 'מוחקים אותה ומריצים את שאר הפקודות', 'מריצים אותה עם sudo', 'מעבירים אותה לקובץ השירות'], a: 1, e: 'systemd יפעיל את התהליך, ולכן לא מריצים אותו ידנית ברקע.' },
        { q: 'איך מוודאים שההתקנה הצליחה?', o: ['מחכים יום', 'בודקים שהמופע מופיע בסטטוס Healthy בדף Edge Processors', 'מריצים ping', 'בודקים את ה־license'], a: 1, e: 'אחרי כדקה המופע אמור להופיע כ־Healthy. אפשר לבדוק גם systemctl status.' }
      ]
    },
    // ------------------------------------------------------------------ M5
    {
      id: 'm5', icon: 'pipeline', time: 14,
      title: 'צינורות ו־SPL2',
      lead: 'המבנה של צינור, partition, תבניות, והפקודות שבאמת משתמשים בהן.',
      html: `
        <h3>המבנה של כל צינור</h3>
        ${code(`$pipeline = | from $source | <processing commands> | into $destination;`)}
        <div class="table-wrap"><table>
          <thead><tr><th>חלק</th><th>חובה?</th><th>מה זה</th></tr></thead>
          <tbody>
            <tr><td class="en">$pipeline</td><td>כן</td><td>מסמן שזה צינור ולא שאילתת חיפוש</td></tr>
            <tr><td class="en">from $source</td><td>כן</td><td>הנתונים שהצינור מעבד: החלק שעבר את ה־partition</td></tr>
            <tr><td>פקודות עיבוד</td><td>לא</td><td>פקודה אחת או יותר, מופרדות ב־<span class="en">|</span>. בלי פקודות, הנתונים עוברים ליעד כמו שהם</td></tr>
            <tr><td class="en">into $destination</td><td>כן</td><td>שולח ליעד שבוחרים בבונה הצינורות</td></tr>
          </tbody>
        </table></div>
        <h3>Partition: איזה נתונים הצינור מקבל</h3>
        <p>כל צינור מגדיר <b>partition</b>, כלומר תנאי שקובע איזה חלק מהנתונים הוא מעבד. בדרך כלל זה לפי <span class="en">sourcetype</span>, עם <b>Include</b> (רק מה שעונה לתנאי) או <b>Exclude</b> (הכל חוץ ממה שעונה לתנאי).</p>
        ${tip('דוגמה: partition עם <span class="en">Include sourcetype = cisco:asa</span> אומר שהצינור יראה רק אירועי Cisco ASA. כל השאר ילך לצינור אחר, ליעד ברירת המחדל, או ייזרק.', 'info')}
        <h3>יצירת צינור בממשק</h3>
        <ol class="steps">
          <li><b>Pipelines</b> ואז <b>New pipeline</b>: צינור ריק או מתבנית (template).</li>
          <li>מגדירים partition.</li>
          <li>מכניסים <b>sample data</b>, כלומר דוגמאות אמיתיות באותו פורמט, כדי לראות תצוגה מקדימה.</li>
          <li>בוחרים יעד. ליעד Splunk אפשר לבחור גם אינדקס.</li>
          <li>מוסיפים פעולות (Actions), דרך הממשק או ישירות בעורך ה־SPL2. כפתור <b>Preview</b> מראה מה קורה לכל אירוע.</li>
          <li><b>Save pipeline</b>, ואז בדף הצינורות <b>Apply/Remove</b>: בוחרים על אילו Edge Processors להחיל.</li>
          <li>מוודאים שה־Edge Processors חוזרים ל־Healthy ושהצינור מסומן כמוחל.</li>
        </ol>
        ${tip('<b>תבניות (templates):</b> צינורות מוכנים של Splunk לפי מקור ושימוש, כולל sample data. נקודת התחלה מצוינת, וגם דרך טובה ללמוד SPL2.', 'good')}
        <h3>סרטון: בניית צינור סינון אמיתי</h3>
        <p>Splunk מדגימה קבלת נתונים מ־Kubernetes דרך HEC וצינור שמסנן אירועים רועשים.</p>
        ${yt('tiQCiAMLbGQ', 'Splunk Edge Processor: Filtering Kubernetes Data to Remove Events', 5)}
        <h3>הפקודות</h3>
        <p>Edge Processor תומך רק ב<b>תת־קבוצה</b> של SPL2 (פרופיל <span class="en">edgeProcessor</span>). הנפוצות ביותר:</p>
        <div class="cmd-grid">
          <div><code>where</code><span>מסנן: משאיר רק אירועים שעונים לתנאי</span></div>
          <div><code>eval</code><span>יוצר או משנה שדה. כולל מיסוך עם <span class="en">replace()</span>, וקביעת <span class="en">index</span></span></div>
          <div><code>rex</code><span>מחלץ שדות עם ביטוי רגולרי וקבוצות בשם <span class="en">(?&lt;name&gt;...)</span></span></div>
          <div><code>fields</code><span>משאיר (<span class="en">fields +</span>) או מסיר (<span class="en">fields -</span>) שדות</span></div>
          <div><code>rename</code><span>משנה שם של שדה: <span class="en">rename a AS b</span></span></div>
          <div><code>route</code><span>מוציא <b>חלק</b> מהאירועים לנתיב אחר (דורש import)</span></div>
          <div><code>thru</code><span>שולח <b>עותק מלא</b> לנתיב נוסף, והמקור ממשיך</span></div>
          <div><code>branch</code><span>מפצל לשני נתיבים או יותר, וכל אחד מקבל עותק מלא</span></div>
          <div><code>lookup</code><span>העשרה מטבלה (צריך לייבא dataset)</span></div>
          <div><code>ocsf</code><span>ממיר את <span class="en">_raw</span> לפורמט OCSF</span></div>
          <div><code>spath / flatten / expand / mvexpand</code><span>עבודה עם JSON ושדות מרובי ערכים</span></div>
          <div><code>stats / decrypt / replace</code><span>סיכומים, פענוח שדות מוצפנים, החלפת ערכים</span></div>
        </div>
        <h3>route, thru, branch: ההבדל בתמונה אחת</h3>
        <div class="visual" id="viz-routing"></div>
        ${code(`import route from /splunk.ingest.commands;

$pipeline = | from $source
| route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination2 ]
| into $destination;`)}
        <h3>כמה כללים שחוסכים כאב ראש</h3>
        <ul>
          <li><b>ביטויים רגולריים:</b> מאז יוני 2025 כל הצינורות משתמשים ב־<b>PCRE2</b>. RE2 כבר לא נתמך.</li>
          <li><b>שמות חריגים:</b> שם שדה או dataset שמתחיל בתו שאינו אות או קו תחתון, או שמכיל תווים כמו מקף, נכתב בגרשיים בודדים, למשל <span class="en">'my-field'</span>.</li>
          <li><b>_time ביעדי HEC ו־S3:</b> כשהנתונים מגיעים בלי timestamp (למשל HEC raw, או syslog לא תקני), ה־timestamp יהיה 0. קובעים אותו בצינור עם <span class="en">eval _time = strptime(...)</span>.</li>
          <li><b>לא נוגעים ב־_time</b> כשהנתונים מגיעים מ־heavy forwarder, כי אחרת דורסים את ה־timestamp שהוא קבע.</li>
          <li><b>האינדקס ביעד</b> נקבע לפי סדר עדיפויות. הדרך הבטוחה היא <span class="en">eval index="..."</span> בצינור.</li>
        </ul>
        <a class="btn btn-primary" href="#sim">${I('flask')} לנסות בסימולטור הצינורות</a>`,
      quiz: [
        { q: 'מה חייב להופיע בכל צינור?', o: ['where ו־eval', 'from $source ו־into $destination', 'route', 'stats'], a: 1, e: 'from ו־into הם חובה. פקודות העיבוד אופציונליות.' },
        { q: 'רוצים לשלוח עותק מלא של כל הנתונים ל־S3, ולהמשיך לעבד את המקור. איזו פקודה?', o: ['route', 'thru', 'where', 'fields'], a: 1, e: 'thru שולח עותק מלא לנתיב נוסף, והנתונים המקוריים ממשיכים בצינור.' },
        { q: 'מה צריך להוסיף כדי להשתמש ב־route?', o: ['כלום', 'שורת import route from /splunk.ingest.commands', 'רישיון נוסף', 'branch לפניו'], a: 1, e: 'בונה הצינורות מוסיף את שורת ה־import אוטומטית כשמוסיפים route מהממשק.' },
        { q: 'באיזה תחביר ביטויים רגולריים משתמשים בצינורות היום?', o: ['RE2', 'POSIX', 'PCRE2', 'JavaScript'], a: 2, e: 'מאז יוני 2025 כל הצינורות חייבים להשתמש ב־PCRE2.' }
      ]
    },
    // ------------------------------------------------------------------ M6
    {
      id: 'm6', icon: 'toolbox', time: 10,
      title: 'מתכונים מהשטח',
      lead: 'דוגמאות מוכנות לבעיות אמיתיות של לקוחות. כל אחת אפשר להריץ בסימולטור.',
      html: `<div id="recipes"></div>`,
      quiz: [
        { q: 'לקוח רוצה לחסוך ברישוי. מה המתכון הכי ישיר?', o: ['להוסיף עוד indexers', 'לסנן אירועי DEBUG ושדות מיותרים בצינור', 'לשלוח הכל פעמיים', 'לכבות את ה־forwarders'], a: 1, e: 'פחות נפח שנכנס לאינדקס פירושו פחות עלות.' },
        { q: 'איך מסווים מספרי כרטיס אשראי ב־_raw?', o: ['fields - _raw', 'eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>")', 'where card != null', 'rename card AS x'], a: 1, e: 'replace בתוך eval מחליף את המספרים בטקסט קבוע, ושאר האירוע נשאר.' },
        { q: 'רוצים לשמור כתובת IP בלי לחשוף אותה, אבל עדיין לזהות שזו אותה כתובת. מה עושים?', o: ['מוחקים את השדה', 'מחשבים לה hash, למשל sha256(ip)', 'הופכים לאותיות גדולות', 'שולחים ל־S3'], a: 1, e: 'אותו קלט תמיד נותן אותו hash, כך שאפשר לקשר אירועים בלי לחשוף את הכתובת.' }
      ]
    },
    // ------------------------------------------------------------------ M7
    {
      id: 'm7', icon: 'pulse', time: 10,
      title: 'ניטור ופתרון תקלות',
      lead: 'סטטוסים, לוגים, כלי האבחון, והתקלות הנפוצות ביותר.',
      html: `
        <h3>סטטוסים של מופע</h3>
        <div class="cards-3">
          <div class="mini status-ok"><b>${I('dot','ok')} Healthy</b><span>הכל תקין. מקבל ושולח נתונים.</span></div>
          <div class="mini status-warn"><b>${I('dot','warn')} Warning</b><span>צריכת CPU או זיכרון מעל הסף. מומלץ סף של 80%.</span></div>
          <div class="mini status-bad"><b>${I('dot','bad')} Disconnected</b><span>השירות איבד קשר: השרת נפל, או שהתקשורת חסומה.</span></div>
        </div>
        <h3>איפה הלוגים</h3>
        ${code(`<install_directory>/var/log/supervisor.log   # התקנה, חיבור לשירות, עדכונים
<install_directory>/var/log/edge.log         # עיבוד נתונים, TLS, קלט ופלט`)}
        <h3>כלי האבחון edge_diagnostic</h3>
        <p>מייצר קובץ אבחון שמצרפים לקריאה לתמיכה של Splunk:</p>
        ${code(`curl -o 'edge-diagnostic-linux.tar.gz' 'https://beam.scs.splunk.com/acies/diagnostic/edge-diagnostic-linux.tar.gz'
tar -xf edge-diagnostic-linux.tar.gz -C <install_directory>
cd <install_directory>
# מריצים את edge_diagnostic. התוצאה: edge-diag-<host_name>-<timestamp>.tar.gz
# -out לשם קובץ אחר, -verbose לפירוט נוסף`)}
        <h3>התקלות הנפוצות</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>מה רואים</th><th>הסיבה</th><th>מה עושים</th></tr></thead>
          <tbody>
            <tr><td><span class="en">401 Unauthorized</span> בהתקנה (ב־supervisor.log: token refresh failed)</td><td>אסימון ההתקנה תקף ל־5 דקות בלבד. השעון של השרת לא נכון, ולכן האסימון פג מוקדם</td><td>מסנכרנים את השעון ל־NTP ומתקינים שוב</td></tr>
            <tr><td><span class="en">certificate has expired</span></td><td>תעודות CA ישנות במערכת ההפעלה</td><td>מעדכנים CA certificates, או עוברים לגרסת מערכת הפעלה חדשה יותר</td></tr>
            <tr><td>מופע עבר מ־Healthy ל־Disconnected</td><td>השרת נפל, או שהתקשורת לשירות חסומה</td><td>בודקים שהשרת למעלה, את חומת האש ואת supervisor.log</td></tr>
            <tr><td>מופע ב־Warning</td><td>CPU או זיכרון מעל הסף</td><td>בודקים את ספי CPU threshold ו־Memory threshold (מומלץ 80%), מוסיפים מופעים או זיכרון</td></tr>
            <tr><td><span class="en">tls: private key does not match public key</span></td><td>המפתח והתעודה שהועלו לא שייכים לאותו זוג</td><td>מעלים זוג תואם. מומלץ מפתח בלי סיסמה בפורמט PKCS#8</td></tr>
            <tr><td>נתונים לא מגיעים ליעד</td><td>ה־partition לא תופס את ה־sourcetype, ואין יעד ברירת מחדל</td><td>בודקים partition וצינור עם sample data ומגדירים יעד ברירת מחדל</td></tr>
            <tr><td>אירועים עם זמן 1970 ב־S3 או HEC</td><td>לא נקבע timestamp (HEC raw, או syslog לא תקני)</td><td>מוסיפים לצינור <span class="en">eval _time = strptime(...)</span></td></tr>
          </tbody>
        </table></div>
        ${tip('<b>מופע שנמחק בלי פקודת ההסרה</b> יישאר ברשימה כ־Disconnected. הפתרון: מתקינים אותו שוב, ואז מסירים עם פקודת ה־Uninstall שמופיעה בממשק.', 'info')}
        <h3>תרגיל: מה התקלה?</h3>
        <div id="troubleshoot"></div>`,
      quiz: [
        { q: 'איפה מחפשים קודם כשההתקנה נכשלת?', o: ['edge.log', 'supervisor.log', 'outputs.conf', 'בדשבורד של Splunk'], a: 1, e: 'ה־supervisor אחראי על ההתקנה ועל החיבור לשירות.' },
        { q: 'מופע עבר ל־Warning. מה הסיבה הסבירה?', o: ['שעון לא מסונכרן', 'צריכת CPU או זיכרון מעל הסף', 'תעודה פגה', 'אין יעד ברירת מחדל'], a: 1, e: 'Warning קשור למשאבים. בודקים ספים ומגדילים קיבולת.' },
        { q: 'למה צריך את edge_diagnostic?', o: ['להתקנה', 'כדי לייצר קובץ אבחון לתמיכה של Splunk', 'למחיקת מופע', 'לעדכון גרסה'], a: 1, e: 'הוא אוסף לוגים ומידע על המופע לקובץ אחד שמצרפים לקריאה.' }
      ]
    }
  ];

  // ------------------------------------------------------------------ how to get it
  const VIDEOS = [
    { id: '9NWshYKG2Oc', title: 'Splunk Data Management Pipeline Builder: Edge Processor Overview', mins: 2, about: 'סקירה קצרה: למה Edge Processor ומה הוא עושה.' },
    { id: 'CvTRT7HOJvw', title: 'How to Setup Edge Processor in Splunk Enterprise', mins: 6, about: 'הקמת control plane ב־Splunk Enterprise והתקנת מופע.' },
    { id: 'tiQCiAMLbGQ', title: 'Splunk Edge Processor: Filtering Kubernetes Data to Remove Events', mins: 5, about: 'קבלת נתונים ב־HEC וצינור שמסנן אירועים רועשים.' }
  ];
  const GET = {
    title: 'איך משיגים את Edge Processor',
    lead: 'איפה מפעילים את זה ב־Splunk Cloud וב־Splunk Enterprise, מה צריך, וכמה זה עולה.',
    html: `
      <div class="cards-2">
        <div class="mini"><b>${I('cloud')} Splunk Cloud Platform</b><span>מפעילים מתוך Data Management. הניהול בענן של Splunk, העיבוד אצלכם.</span></div>
        <div class="mini"><b>${I('server')} Splunk Enterprise 10.0 ומעלה</b><span>מקימים data management control plane בפריסה שלכם. עובד גם בסביבה מנותקת (air-gapped).</span></div>
      </div>
      <h3>Splunk Cloud Platform</h3>
      <ol class="steps">
        <li><b>דרישות:</b> Splunk Cloud Platform בגרסה 9.0.2209 ומעלה, ומשתמש עם היכולת <span class="en">admin_all_objects</span>.</li>
        <li><b>בודקים אם כבר יש גישה:</b> נכנסים ל־Splunk Cloud, פותחים את <b>Settings</b> ובוחרים <b>Data Management</b>.</li>
        <li><b>אם מופיע כפתור Data Management processing:</b> יש גישה. הכפתור מוביל ל־tenant שלכם. שם ה־tenant זהה לשם ה־stack: אם הכתובת היא <span class="en">buttercupgames.splunkcloud.com</span>, ה־tenant הוא <span class="en">buttercupgames</span>.</li>
        <li><b>אם מופיע כפתור Request Data Management processing:</b> עדיין אין גישה. הכפתור מוביל ל־Splunk Adoption Hubs, ושם מבקשים הפעלה. אפשר גם לפתוח קריאה בפורטל התמיכה של Splunk או לפנות לצוות ה־account שלכם ב־Splunk.</li>
        <li><b>אחרי ההפעלה</b> מגיע מייל שמאשר את ה־tenant. משלימים <b>first-time setup</b>: יוצרים ב־Splunk Cloud service account עם role שיש לו גישה לאינדקסים הפנימיים, ומחברים דרכו את ה־tenant לפריסה. כך השירות יכול לשמור ולהציג את הלוגים והמדדים של ה־Edge Processors.</li>
      </ol>
      <h3>Splunk Enterprise</h3>
      <ol class="steps">
        <li><b>גרסה:</b> Edge Processor ל־Splunk Enterprise הגיע בגרסה 10.0. ה־runtime של Edge Processor כלול בהתקנה.</li>
        <li><b>Control plane:</b> מקימים <span class="en">data management control plane</span> על מכונה שמריצה Splunk Enterprise 10.0 ומעלה. ההמלצה של Splunk היא מכונה ומופע ייעודיים, אבל אפשר גם לשלב עם רכיבי ניהול אחרים או ב־standalone.</li>
        <li><b>לא חייבים לשדרג הכל:</b> מספיקה מכונה אחת עם 10.0 בשביל ה־control plane. forwarders מגרסה 8.2 ומעלה נתמכים.</li>
        <li><b>אחר כך</b> ממשיכים כמו ב־Cloud: יעד, Edge Processor, התקנת מופע וצינור. ראו מודול 4.</li>
      </ol>
      <h3>עלות וחריגים</h3>
      ${tip('<b>עלות:</b> לפי Splunk, כל היכולות הנוכחיות של Edge Processor ניתנות בלי תוספת תשלום ללקוחות Splunk Cloud ו־Splunk Enterprise. משלמים על השרתים שמריצים את המופעים.', 'good')}
      ${tip(I('alert') + ' <b>חריגים:</b> יש סביבות שהפתרון לא זמין בהן, למשל מנויי Splunk Cloud ברמת FedRAMP Moderate או DoD IL5, ו־Splunk Enterprise שרץ ב־FIPS mode. לפני שמבטיחים ללקוח, בודקים את הסביבה שלו מול התיעוד ומול Splunk.', 'warn')}
      <h3>סרטונים רשמיים של Splunk</h3>
      <p class="muted">הסרטונים באנגלית, מהערוץ הרשמי של Splunk ב־YouTube.</p>
      <div id="videos"></div>
      <h3>קישורים רשמיים</h3>
      <ul>
        <li><a href="https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/getting-started/first-time-setup-instructions-for-the-edge-processor-solution" target="_blank" rel="noopener" dir="ltr">First-time setup (Splunk Cloud)</a></li>
        <li><a href="https://help.splunk.com/en/data-management/process-data-at-the-edge/use-edge-processors-for-splunk-enterprise/10.4/getting-started/set-up-a-data-management-control-plane" target="_blank" rel="noopener" dir="ltr">Set up a data management control plane (Splunk Enterprise)</a></li>
        <li><a href="https://lantern.splunk.com/Splunk_Platform/Getting_Started/Configuring_and_deploying_Splunk_Edge_Processor" target="_blank" rel="noopener" dir="ltr">Configuring and deploying Edge Processor (Splunk Lantern)</a></li>
      </ul>`
  };

  // ------------------------------------------------------------------ recipes (also loaded into the simulator)
  const RECIPES = [
    { id: 'r1', title: 'סינון רעש: בלי DEBUG', why: 'הדרך המהירה ביותר להוריד נפח ועלות.', dataset: 'app', code:
`$pipeline = | from $source
| where NOT match(_raw, /\\bDEBUG\\b/)
| into $destination;` },
    { id: 'r2', title: 'מיסוך כרטיסי אשראי (PCI)', why: 'הדוגמה מהתיעוד של Splunk: מחלצים סוג תשלום, משאירים רק כרטיסי אשראי, ומסווים את המספר.', dataset: 'payments', code:
`$pipeline = | from $source
| rex field=_raw /(?P<card_type>(Credit Card|Game Card))/
| where card_type = "Credit Card"
| eval _raw = replace(_raw, /[1-5][0-9]{15}/i, "<redacted>")
| into $destination;` },
    { id: 'r3', title: 'ניתוב חומת האש לאינדקס נפרד', why: 'אירועי Cisco ASA הולכים לאינדקס של צוות הרשת, וכל השאר ממשיך כרגיל.', dataset: 'mixed', code:
`import route from /splunk.ingest.commands;

$pipeline = | from $source
| route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination ]
| into $destination;` },
    { id: 'r4', title: 'עותק מלא לארכיון ב־S3', why: 'שומרים הכל בזול לטווח ארוך, ושולחים ל־Splunk רק את מה שחשוב.', dataset: 'web', code:
`$pipeline = | from $source
| thru [ | into $destination2 ]
| rex field=_raw /" (?<status>\\d{3}) /
| where tonumber(status) >= 400
| into $destination;` },
    { id: 'r5', title: 'Hash לכתובות IP (פרטיות)', why: 'אפשר עדיין לקשר אירועים של אותו משתמש, בלי לחשוף את הכתובת.', dataset: 'web', code:
`$pipeline = | from $source
| rex field=_raw /^(?<client_ip>\\d+\\.\\d+\\.\\d+\\.\\d+)/
| eval client_ip_hash = sha256(client_ip)
| eval _raw = replace(_raw, /^\\d+\\.\\d+\\.\\d+\\.\\d+/, "x.x.x.x")
| fields - client_ip
| into $destination;` },
    { id: 'r6', title: 'שני יעדים, שני עיבודים (branch)', why: 'גרסה מלאה ומסווה לצוות האבטחה, וגרסה מצומצמת ל־S3.', dataset: 'payments', code:
`$pipeline = | from $source
| branch
  [ | eval index="security" | into $destination3 ],
  [ | eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>") | into $destination2 ];` }
  ];

  // ------------------------------------------------------------------ simulator datasets & challenges
  const DATASETS = {
    app: { label: 'לוגים של אפליקציה', events: [
      { _raw: '2026-12-13 10:00:01 INFO  OrderService order=1182 created user=dana', sourcetype: 'app:orders', host: 'app01' },
      { _raw: '2026-12-13 10:00:01 DEBUG OrderService cache hit key=ord:1182', sourcetype: 'app:orders', host: 'app01' },
      { _raw: '2026-12-13 10:00:02 DEBUG HttpClient GET /inventory 12ms', sourcetype: 'app:orders', host: 'app02' },
      { _raw: '2026-12-13 10:00:03 WARN  PaymentService retry=1 provider=visa', sourcetype: 'app:payments', host: 'app02' },
      { _raw: '2026-12-13 10:00:04 ERROR PaymentService timeout provider=visa order=1182', sourcetype: 'app:payments', host: 'app02' },
      { _raw: '2026-12-13 10:00:05 DEBUG Scheduler tick', sourcetype: 'app:orders', host: 'app01' }
    ] },
    payments: { label: 'עסקאות בקופה (מהתיעוד)', events: [
      { _raw: 'e8a5d1,Credit Card,7.7,2023-01-13 04:41:00,2023-01-13 04:45:00,-73.99,40.75,4539578763621486', sourcetype: 'store:purchases', host: 'pos-01' },
      { _raw: 'c1f0b2,Credit Card,14,2023-01-13 04:52:00,2023-01-13 04:59:00,-73.98,40.76,5397433221456673', sourcetype: 'store:purchases', host: 'pos-01' },
      { _raw: 'a77e3c,Game Card,16.5,2023-01-13 05:01:00,2023-01-13 05:12:00,-73.97,40.74', sourcetype: 'store:purchases', host: 'pos-02' }
    ] },
    web: { label: 'לוגים של שרת ווב', events: [
      { _raw: '10.1.4.22 - - [13/Dec/2026:10:00:01 +0200] "GET /index.html HTTP/1.1" 200 5120', sourcetype: 'access_combined', host: 'web01' },
      { _raw: '10.1.4.23 - - [13/Dec/2026:10:00:02 +0200] "GET /api/cart HTTP/1.1" 503 120', sourcetype: 'access_combined', host: 'web01' },
      { _raw: '172.16.0.9 - - [13/Dec/2026:10:00:03 +0200] "POST /login HTTP/1.1" 401 88', sourcetype: 'access_combined', host: 'web02' },
      { _raw: '10.1.4.22 - - [13/Dec/2026:10:00:04 +0200] "GET /img/logo.png HTTP/1.1" 200 2048', sourcetype: 'access_combined', host: 'web02' }
    ] },
    mixed: { label: 'תערובת: חומת אש, ווב ו־Windows', events: [
      { _raw: '%ASA-6-302013: Built inbound TCP connection 7781 for outside:198.51.100.7/443', sourcetype: 'cisco:asa', host: 'fw-tlv' },
      { _raw: '%ASA-4-106023: Deny tcp src outside:203.0.113.9/5512 dst inside:10.1.4.22/22', sourcetype: 'cisco:asa', host: 'fw-tlv' },
      { _raw: '10.1.4.23 - - [13/Dec/2026:10:00:02 +0200] "GET /api/cart HTTP/1.1" 503 120', sourcetype: 'access_combined', host: 'web01' },
      { _raw: 'EventCode=4625 Message=An account failed to log on. Account Name: admin', sourcetype: 'WinEventLog:Security', host: 'dc01' },
      { _raw: 'EventCode=4624 Message=An account was successfully logged on. Account Name: dana', sourcetype: 'WinEventLog:Security', host: 'dc01' }
    ] }
  };

  const DESTINATIONS = {
    $destination: { label: 'Splunk Cloud (S2S)', icon: 'database', note: 'האינדקס לפי שדה index, אחרת main' },
    $destination2: { label: 'Amazon S3 · ארכיון', icon: 'bucket', note: 'אחסון זול לטווח ארוך' },
    $destination3: { label: 'Splunk HEC · אבטחה', icon: 'shield', note: 'סביבת SOC' }
  };

  // check(result, dataset events) -> true/false ; all challenges validated automatically
  const CHALLENGES = [
    { id: 'c1', level: 1, title: 'להיפטר מ־DEBUG', dataset: 'app',
      goal: 'שלחו ל־<b>$destination</b> רק אירועים שאינם DEBUG.',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'השתמשו ב־where עם NOT match(_raw, /DEBUG/)',
      solution: `$pipeline = | from $source\n| where NOT match(_raw, /DEBUG/)\n| into $destination;`,
      check: r => { const o = r.out.$destination || []; return o.length === 3 && o.every(e => !/DEBUG/.test(e._raw)); } },
    { id: 'c2', level: 1, title: 'למסך כרטיסי אשראי', dataset: 'payments',
      goal: 'שלחו את <b>כל</b> העסקאות ל־<b>$destination</b>, אבל בלי אף מספר כרטיס גלוי (16 ספרות). החליפו אותו ב־<span class="en">&lt;redacted&gt;</span>.',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>")',
      solution: `$pipeline = | from $source\n| eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>")\n| into $destination;`,
      check: r => { const o = r.out.$destination || []; return o.length === 3 && o.every(e => !/\d{16}/.test(e._raw)) && o.filter(e => e._raw.includes('<redacted>')).length === 2; } },
    { id: 'c3', level: 2, title: 'לחלץ קוד סטטוס ולשמור רק שגיאות', dataset: 'web',
      goal: 'חלצו את קוד ה־HTTP לשדה בשם <b>status</b>, ושלחו ל־<b>$destination</b> רק בקשות עם קוד 400 ומעלה.',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'rex field=_raw /" (?<status>\\d{3}) / ואז where tonumber(status) >= 400',
      solution: `$pipeline = | from $source\n| rex field=_raw /" (?<status>\\d{3}) /\n| where tonumber(status) >= 400\n| into $destination;`,
      check: r => { const o = r.out.$destination || []; return o.length === 2 && o.every(e => e.status && +e.status >= 400); } },
    { id: 'c4', level: 2, title: 'ארכיון מלא, Splunk רזה', dataset: 'web',
      goal: 'שלחו <b>עותק מלא</b> של כל 4 האירועים ל־S3 (<b>$destination2</b>), ול־Splunk (<b>$destination</b>) רק את השגיאות (400 ומעלה).',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'thru [ | into $destination2 ] בתחילת הצינור, ואחר כך rex ו־where',
      solution: `$pipeline = | from $source\n| thru [ | into $destination2 ]\n| rex field=_raw /" (?<status>\\d{3}) /\n| where tonumber(status) >= 400\n| into $destination;`,
      check: r => (r.out.$destination2 || []).length === 4 && (r.out.$destination || []).length === 2 && (r.out.$destination || []).every(e => +e.status >= 400) },
    { id: 'c5', level: 3, title: 'לנתב את חומת האש', dataset: 'mixed',
      goal: 'אירועי <span class="en">cisco:asa</span> צריכים להגיע ל־<b>$destination</b> עם <span class="en">index="netfw"</span>. כל השאר ממשיך ל־<b>$destination</b> בלי שינוי באינדקס.',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'צריך import route from /splunk.ingest.commands; ואז route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination ]',
      solution: `import route from /splunk.ingest.commands;\n\n$pipeline = | from $source\n| route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination ]\n| into $destination;`,
      check: r => { const o = r.out.$destination || []; return o.length === 5 && o.filter(e => e.index === 'netfw').length === 2 && o.filter(e => e.sourcetype === 'cisco:asa').every(e => e.index === 'netfw') && o.filter(e => e.sourcetype !== 'cisco:asa').every(e => !e.index); } },
    { id: 'c6', level: 3, title: 'אבטחה מקבלת הכל, S3 מקבל מסווה', dataset: 'payments',
      goal: 'בעזרת <b>branch</b>: עותק מלא ל־<b>$destination3</b> עם <span class="en">index="security"</span>, ועותק <b>מסווה</b> (בלי מספרי כרטיס) ל־<b>$destination2</b>.',
      start: `$pipeline = | from $source\n| into $destination;`,
      hint: 'branch [ | eval index="security" | into $destination3 ], [ | eval _raw = replace(...) | into $destination2 ];',
      solution: `$pipeline = | from $source\n| branch\n  [ | eval index="security" | into $destination3 ],\n  [ | eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>") | into $destination2 ];`,
      check: r => { const a = r.out.$destination3 || [], b = r.out.$destination2 || []; return a.length === 3 && a.every(e => e.index === 'security') && b.length === 3 && b.every(e => !/\d{16}/.test(e._raw)); } }
  ];

  // ------------------------------------------------------------------ install simulator (systemd path) + failure scenario
  const INSTALL = {
    happy: [
      { say: 'קודם כל בודקים שהשעון מסונכרן (בלי זה ההתקנה תיכשל עם 401).', cmd: 'timedatectl', re: /^timedatectl(\s+status)?$/,
        out: '               Local time: Sun 2026-12-13 14:02:11 IST\n           Universal time: Sun 2026-12-13 12:02:11 UTC\n                Time zone: Asia/Jerusalem (IST, +0200)\nSystem clock synchronized: yes\n              NTP service: active' },
      { say: 'יוצרים קבוצה ייעודית.', cmd: 'sudo groupadd splunk', re: /^sudo\s+groupadd\s+splunk$/, out: '' },
      { say: 'יוצרים משתמש שתיקיית הבית שלו היא תיקיית ההתקנה.', cmd: 'sudo useradd -d /opt/splunk/splunk-edge -g splunk -m -s /bin/bash splunk', re: /^sudo\s+useradd\s+(?=.*-d\s+\/opt\/splunk\/splunk-edge)(?=.*-g\s+splunk)(?=.*-m)(?=.*-s\s+\/bin\/bash).*\bsplunk$/, out: '' },
      { say: 'עוברים למשתמש splunk.', cmd: 'sudo su - splunk', re: /^sudo\s+su\s+-\s+splunk$/, out: '', prompt: 'splunk@ep-node1:~$ ' },
      { say: 'עוברים לתיקיית ההתקנה.', cmd: 'cd /opt/splunk', re: /^cd\s+\/opt\/splunk\/?$/, out: '', prompt: 'splunk@ep-node1:/opt/splunk$ ' },
      { say: 'מדביקים את פקודות ההתקנה שהעתקתם מהממשק, <b>בלי</b> שורת ה־nohup. (בסימולטור: כתבו paste)', cmd: 'paste', re: /^paste$/,
        out: '  % Total    % Received % Xferd  Average Speed   Time\n100 98.2M  100 98.2M    0     0  41.3M      0  0:00:02 --:--:--\nExtracting splunk-edge ...\nWriting configuration and certificates ...\nDone. Installation directory: /opt/splunk/splunk-edge' },
      { say: 'בודקים את קובץ השירות לפני שרושמים אותו.', cmd: 'cat splunk-edge/etc/splunk-edge.service', re: /^cat\s+(\.\/)?splunk-edge\/etc\/splunk-edge\.service$/,
        out: '[Unit]\nDescription=Splunk edge starter\n\n[Service]\nUser=splunk\nGroup=splunk\nExecStart=/opt/splunk/splunk-edge/bin/splunk-edge run\nKillMode=mixed\nRestart=always\n\n[Install]\nWantedBy=multi-user.target' },
      { say: 'חוזרים למשתמש עם sudo.', cmd: 'exit', re: /^exit$/, out: 'logout', prompt: 'admin@ep-node1:~$ ' },
      { say: 'נותנים למשתמש splunk בעלות על התיקייה.', cmd: 'sudo chown -R splunk: /opt/splunk/splunk-edge', re: /^sudo\s+chown\s+-R\s+splunk:(splunk)?\s+\/opt\/splunk\/splunk-edge\/?$/, out: '' },
      { say: 'מעתיקים את קובץ השירות ל־systemd.', cmd: 'sudo cp /opt/splunk/splunk-edge/etc/splunk-edge.service /etc/systemd/system', re: /^sudo\s+cp\s+\/opt\/splunk\/splunk-edge\/etc\/splunk-edge\.service\s+\/etc\/systemd\/system\/?$/, out: '' },
      { say: 'טוענים מחדש את ההגדרות של systemd.', cmd: 'sudo systemctl daemon-reload', re: /^sudo\s+systemctl\s+daemon-reload$/, out: '' },
      { say: 'מגדירים עלייה אוטומטית באתחול.', cmd: 'sudo systemctl enable splunk-edge', re: /^sudo\s+systemctl\s+enable\s+splunk-edge(\.service)?$/, out: 'Created symlink /etc/systemd/system/multi-user.target.wants/splunk-edge.service → /etc/systemd/system/splunk-edge.service.' },
      { say: 'מפעילים את השירות.', cmd: 'sudo systemctl start splunk-edge', re: /^sudo\s+systemctl\s+start\s+splunk-edge(\.service)?$/, out: '' },
      { say: 'בודקים שהוא רץ. מחפשים Active: active (running).', cmd: 'sudo systemctl status splunk-edge.service', re: /^sudo\s+systemctl\s+status\s+splunk-edge(\.service)?$/,
        out: '● splunk-edge.service - Splunk edge starter\n     Loaded: loaded (/etc/systemd/system/splunk-edge.service; enabled)\n     Active: active (running) since Sun 2026-12-13 14:06:40 IST; 4s ago\n   Main PID: 48211 (splunk-edge)\n      Tasks: 23 (limit: 4613)', done: true }
    ],
    broken: [
      { say: 'תרחיש תקלה: התקנתם, אבל המופע לא מופיע בממשק. מסתכלים בלוג של ה־supervisor.', cmd: 'tail -n 3 /opt/splunk/splunk-edge/var/log/supervisor.log', re: /^tail(\s+-n\s*\d+|\s+-\d+)?\s+\/opt\/splunk\/splunk-edge\/var\/log\/supervisor\.log$/,
        out: '2026/12/13 14:03:12 starting supervisor\n2026/12/13 14:03:13 token refresh failed, will retry: sign token: {"status_code":401,"status":"401 Unauthorized"}\n2026/12/13 14:03:43 token refresh failed, will retry: sign token: {"status_code":401,"status":"401 Unauthorized"}' },
      { say: 'שגיאת 401 בהתקנה מעידה כמעט תמיד על שעון לא נכון. בודקים את השעון.', cmd: 'timedatectl', re: /^timedatectl(\s+status)?$/,
        out: '               Local time: Sun 2026-12-13 14:21:55 IST\n           Universal time: Sun 2026-12-13 12:21:55 UTC\nSystem clock synchronized: no\n              NTP service: inactive' },
      { say: 'השעון לא מסונכרן ו־NTP כבוי. מפעילים סנכרון NTP.', cmd: 'sudo timedatectl set-ntp true', re: /^sudo\s+timedatectl\s+set-ntp\s+(true|on|yes|1)$/, out: '' },
      { say: 'מוודאים שהשעון מסונכרן עכשיו.', cmd: 'timedatectl', re: /^timedatectl(\s+status)?$/, out: '               Local time: Sun 2026-12-13 14:04:02 IST\nSystem clock synchronized: yes\n              NTP service: active' },
      { say: 'האסימון תקף ל־5 דקות בלבד, ולכן מעתיקים פקודות התקנה <b>חדשות</b> מהממשק ומתקינים שוב. (בסימולטור: כתבו paste)', cmd: 'paste', re: /^paste$/, out: 'Extracting splunk-edge ...\nDone. Installation directory: /opt/splunk/splunk-edge' },
      { say: 'מפעילים מחדש את השירות.', cmd: 'sudo systemctl restart splunk-edge', re: /^sudo\s+systemctl\s+restart\s+splunk-edge(\.service)?$/, out: '' },
      { say: 'בודקים את הלוג שוב.', cmd: 'tail -n 2 /opt/splunk/splunk-edge/var/log/supervisor.log', re: /^tail(\s+-n\s*\d+|\s+-\d+)?\s+\/opt\/splunk\/splunk-edge\/var\/log\/supervisor\.log$/,
        out: '2026/12/13 14:05:10 token refreshed\n2026/12/13 14:05:11 connected to Edge Processor service, instance status: Healthy', done: true }
    ]
  };

  const TROUBLE = [
    { s: 'מתקינים מופע חדש, וההתקנה נכשלת. ב־supervisor.log מופיע: token refresh failed ... 401 Unauthorized', o: ['פורט 9997 חסום', 'השעון של השרת לא מסונכרן', 'אין יעד ברירת מחדל', 'הצינור שגוי'], a: 1, e: 'האסימון תקף ל־5 דקות. שעון לא נכון גורם לו לפוג מיד. מסנכרנים ל־NTP ומתקינים שוב עם פקודות חדשות.' },
    { s: 'ב־S3 כל האירועים שהגיעו מ־HEC raw מופיעים עם תאריך 1970.', o: ['הדיסק מלא', 'לא נקבע timestamp, ולכן הוא 0', 'התעודה פגה', 'ה־supervisor נפל'], a: 1, e: 'ב־HEC raw בלי פרמטר time, הזמן הוא 0. קובעים _time בצינור עם strptime.' },
    { s: 'הגדרתם צינור עם partition על sourcetype=cisco:asa. אירועי Windows שנשלחים לאותו Edge Processor נעלמו.', o: ['Windows לא נתמך', 'אין צינור שלוקח אותם ואין יעד ברירת מחדל, אז הם נזרקים', 'צריך rex', 'צריך branch'], a: 1, e: 'נתונים שאף צינור לא לקח הולכים ליעד ברירת המחדל, ואם אין כזה, הם נזרקים.' },
    { s: 'ב־edge.log מופיע: tls: private key does not match public key', o: ['השעון לא נכון', 'המפתח והתעודה שהועלו לא שייכים לאותו זוג', 'הפורט תפוס', 'חסר זיכרון'], a: 1, e: 'מעלים key ו־certificate מאותו זוג. מומלץ מפתח בלי סיסמה בפורמט PKCS#8.' },
    { s: 'המופע היה Healthy שבוע, והבוקר הוא Disconnected. אף אחד לא שינה הגדרות.', o: ['צריך לכתוב צינור חדש', 'השרת נפל, או שהתקשורת לשירות נחסמה', 'נגמר הרישיון', 'ה־sourcetype השתנה'], a: 1, e: 'בודקים שהשרת למעלה, את חומת האש (443 לשירות) ואת supervisor.log.' }
  ];

  const GLOSSARY = [
    ['Edge Processor service', 'השירות שמנהל הכל: Edge Processors, יעדים, source types וצינורות. ב־Cloud הוא שירות של Splunk (tenant), וב־Enterprise הוא control plane אצלכם.'],
    ['Tenant', 'סביבת הענן שלכם בשירות. מחוברת לפריסת Splunk Cloud ומשתמשת באותם משתמשים.'],
    ['Edge Processor', 'הגדרה של קבוצת מופעים שמקבלים את אותם נתונים ומריצים את אותם צינורות.'],
    ['Instance', 'מופע: תוכנת העיבוד שרצה על שרת Linux שלכם. אחד לכל שרת.'],
    ['Supervisor', 'תהליך ליד כל מופע. מקבל עדכונים, שולח telemetry ושומר על החיבור לשירות.'],
    ['Pipeline', 'הוראות עיבוד ב־SPL2: מה לעבד, איך, ולאן לשלוח.'],
    ['Partition', 'התנאי שקובע איזה נתונים הצינור מקבל, בדרך כלל לפי sourcetype (Include או Exclude).'],
    ['Default destination', 'יעד לנתונים שאף צינור לא לקח. בלעדיו הם נזרקים.'],
    ['Source type', 'קובע איך זרם נתונים נשבר לאירועים. צינורות מקבלים רק אירועים עם sourcetype.'],
    ['S2S', 'Splunk-to-Splunk: פרוטוקול TCP של Splunk. פורט ברירת מחדל 9997.'],
    ['HEC', 'HTTP Event Collector: קבלה ושליחה ב־HTTP עם token. פורט ברירת מחדל 8088.'],
    ['route', 'מוציא חלק מהאירועים (לפי תנאי) לנתיב אחר. דורש import.'],
    ['thru', 'שולח עותק מלא לנתיב נוסף, והמקור ממשיך בצינור.'],
    ['branch', 'מפצל לשני נתיבים או יותר. כל נתיב מקבל עותק מלא ומסתיים ב־into.'],
    ['PCRE2', 'תחביר הביטויים הרגולריים בצינורות (מאז יוני 2025, במקום RE2).'],
    ['OCSF', 'Open Cybersecurity Schema Framework: תקן אחיד לנתוני אבטחה. הפקודה ocsf ממירה אליו.'],
    ['edge_diagnostic', 'כלי שמייצר קובץ אבחון של מופע, לצירוף לקריאה לתמיכה.'],
    ['Storage size', 'גודל התור בדיסק לכל יעד (גרסה 1.11 ומעלה, ברירת מחדל 5 GB). שומר נתונים כשהיעד לא זמין.']
  ];

  const EXAM = [
    ...MODULES.flatMap(m => m.quiz.map(q => Object.assign({ m: m.id }, q))),
    { q: 'איזה פורט מקבל כברירת מחדל נתונים מ־forwarders?', o: ['8088', '9997', '443', '514'], a: 1, e: 'S2S מ־forwarders: 9997. HEC: 8088.' },
    { q: 'מה ההבדל בין route ל־thru?', o: ['אין הבדל', 'route מוציא רק חלק מהאירועים, thru שולח עותק מלא', 'thru דורש import', 'route עובד רק עם S3'], a: 1, e: 'route מסנן לפי תנאי, thru משכפל הכל.' },
    { q: 'כמה זמן תקף אסימון ההתקנה?', o: ['5 דקות', 'שעה', 'יום', 'ללא הגבלה'], a: 0, e: 'לכן חשוב שהשעון יהיה נכון, ולהתקין מיד אחרי ההעתקה.' },
    { q: 'צריך לשלוח ל־Splunk Cloud ב־S2S מ־Edge Processor ליעד שאינו מחובר לשירות. מה חובה?', o: ['כלום', 'mTLS', 'VPN', 'HEC token'], a: 1, e: 'ה־indexers של Splunk Cloud תמיד דורשים mTLS ב־S2S.' },
    { q: 'איך מגדילים קיבולת של Edge Processor?', o: ['מתקינים מופע שני על אותו שרת', 'מתקינים מופע נוסף על שרת אחר ומוסיפים אותו ל־forwarders או ל־load balancer', 'משדרגים רישיון', 'מוסיפים צינור'], a: 1, e: 'מופע אחד לשרת. מגדילים לרוחב.' },
    { q: 'איפה נשמר התור בדיסק (גרסה 1.11 ומעלה)?', o: ['/tmp', '/splunk-edge/var/data', '/var/log', '/etc/splunk'], a: 1, e: 'הגודל נקבע ב־Storage size לכל יעד.' }
  ];

  return { lang: 'he', MODULES, GET, VIDEOS, RECIPES, DATASETS, DESTINATIONS, CHALLENGES, INSTALL, TROUBLE, GLOSSARY, EXAM, code, tip };
})();
