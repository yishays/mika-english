/* BriefPrep Academy · Splunk Core · English content
   Based on the official Splunk documentation, checked December 2026. */
(window.COURSE_CONTENT = window.COURSE_CONTENT || {}).en = (function () {
  const { ico, code, tip, yt, en } = window.Academy.H;
  const run = q => `<div data-widget="try" data-q="${q.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"></div>`;
  const meta = {
    title: 'Splunk Core', titleHtml: 'Splunk Core', kicker: 'BriefPrep Academy · Foundation track',
    hero: 'From your first log to an alert that works: how Splunk is built, how to write SPL, and how to turn a search into a dashboard and an alert. With read-aloud, official videos, an SPL simulator and a final exam.',
    footer: 'BriefPrep training about a Splunk product. This is not official Splunk material. It is based on the official documentation as of December 2026. Details change between versions, so check the documentation for yours.',
    certificate: 'BriefPrep Certified · Splunk Core Fundamentals', videoLabel: 'Official Splunk video'
  };

  const MODULES = [
    { id: 'm1', icon: 'compass', time: 9, title: 'What Splunk is and how it is built', lead: 'One place for all your logs, and three components worth knowing by name.',
      html: `
        <h3>The problem Splunk solves</h3>
        <p>Every server, website, firewall and application writes logs. When something breaks, the answer is in one of them, but it is hard to know which. Splunk collects the data in one place, stamps every event with its time, and lets you search all of it with one language.</p>
        <div class="cards-3">
          <div class="mini"><b>${ico('search')} Search and investigate</b><span>What happened, when, and on which server. No need to log in to each machine.</span></div>
          <div class="mini"><b>${ico('chart')} See the picture</b><span>Dashboards that show trends and exceptions.</span></div>
          <div class="mini"><b>${ico('alert')} Get alerted</b><span>A search that runs by itself and tells you when something needs attention.</span></div>
        </div>
        <h3>The components</h3>
        <div class="visual" data-widget="viz-arch"></div>
        <p>In a small environment all components can run on one server. In a large one they are separated, so that heavy searches do not disturb data intake.</p>
        <h3>What an event is</h3>
        <p>An event is a single record, usually one log line. For every event Splunk keeps the original text and a few fixed fields:</p>
        <div class="table-wrap"><table><thead><tr><th>Field</th><th>What it tells you</th></tr></thead><tbody>
          <tr><td>${en('_time')}</td><td>When the event happened</td></tr>
          <tr><td>${en('host')}</td><td>Which server or device it came from</td></tr>
          <tr><td>${en('source')}</td><td>Which file or input</td></tr>
          <tr><td>${en('sourcetype')}</td><td>What kind of data it is, and so how to read it</td></tr>
          <tr><td>${en('index')}</td><td>Which store it is kept in</td></tr>
        </tbody></table></div>
        <h3>Enterprise or Cloud</h3>
        <div class="table-wrap"><table><thead><tr><th></th><th>Splunk Enterprise</th><th>Splunk Cloud Platform</th></tr></thead><tbody>
          <tr><td>Who runs the servers</td><td>You</td><td>Splunk</td></tr>
          <tr><td>Upgrades</td><td>You plan and perform them</td><td>Splunk performs them</td></tr>
          <tr><td>Access to files and command line</td><td>Yes</td><td>No. You work through the interface, apps and APIs</td></tr>
          <tr><td>Search, dashboards and alerts</td><td colspan="2">Almost the same in both</td></tr>
        </tbody></table></div>
        ${tip('<b>What this means for you:</b> modules 3 to 7 fit both environments. In modules 2 and 8 we point out the differences.', 'info')}`,
      quiz: [
        { q: 'Which component stores the data and searches it?', o: ['Search Head', 'Universal Forwarder', 'Indexer', 'Deployment Server'], a: 2, e: 'The indexer stores events and searches them. The search head distributes the work and merges the results.' },
        { q: 'What is the job of the sourcetype field?', o: ['To say what kind of data it is', 'To say which user searched', 'To say which Splunk server holds the event', 'To say how long to keep it'], a: 0, e: 'The sourcetype determines how data is broken into events and fields.' },
        { q: 'A Splunk Cloud customer wants to edit a configuration file on the server. What is true?', o: ['Connect with SSH', 'There is no file access. Use the interface, an app or an API', 'Ask for the root password', 'It is the same as Enterprise'], a: 1, e: 'In Cloud, Splunk runs the servers and there is no file system access.' }
      ] },

    { id: 'm2', icon: 'download', time: 12, title: 'Getting data in', lead: 'How a log gets from the server to the index, and what happens on the way.',
      html: `
        <h3>Four ways to bring data in</h3>
        <div class="table-wrap"><table><thead><tr><th>Way</th><th>When to choose it</th></tr></thead><tbody>
          <tr><td><b>Universal Forwarder</b></td><td>Log files on servers. A light agent installed on the server that sends them</td></tr>
          <tr><td><b>HEC</b></td><td>Applications and cloud services that send over HTTP with a token</td></tr>
          <tr><td><b>Syslog</b></td><td>Network gear and firewalls. Best through a syslog server that writes files, not straight to the indexer</td></tr>
          <tr><td><b>File upload</b></td><td>Learning, testing, or a one-time file</td></tr>
        </tbody></table></div>
        ${yt('rs6q28xUd-o', 'Getting Data into Splunk using Universal Forwarders', 5)}
        <h3>The path of an event</h3>
        <div class="visual" data-widget="viz-phases"></div>
        <p>The Universal Forwarder usually only forwards. Breaking data into events happens on the indexer, or on a Heavy Forwarder if there is one in between. So parsing settings belong there, not on the Universal Forwarder.</p>
        <h3>Ports to know</h3>
        <div class="table-wrap"><table><thead><tr><th>Port</th><th>Used for</th></tr></thead><tbody>
          <tr><td>${en('8000')}</td><td>The web interface</td></tr>
          <tr><td>${en('8089')}</td><td>Management and REST API</td></tr>
          <tr><td>${en('9997')}</td><td>Receiving data from forwarders. A convention, and you need to enable it</td></tr>
          <tr><td>${en('8088')}</td><td>HEC</td></tr>
        </tbody></table></div>
        ${tip('<b>In Splunk Cloud:</b> install the credentials package you download from your own environment on the forwarder. It already includes the addresses and the encryption.', 'info')}
        <h3>Three decisions before every new source</h3>
        <ol class="steps">
          <li><b>Which index?</b> Decide by who needs to see the data and how long to keep it.</li>
          <li><b>Which sourcetype?</b> First look on Splunkbase for a ready add-on for the product. It brings the parsing and the fields.</li>
          <li><b>Is the time right?</b> Check that the event time and time zone were read correctly.</li>
        </ol>
        ${tip('<b>Common mistake:</b> sending everything to main. Later you cannot limit access or set a different retention for each kind of data.', 'warn')}
        <h3>Example: monitoring a file</h3>
        <p>This is how you tell a forwarder to read a file, in the inputs.conf configuration file:</p>
        ${code('[monitor:///var/log/nginx/access.log]\nindex = web\nsourcetype = access_combined')}
        <p>Want to practice an installation and a fault? The <a href="#terminal">terminal simulator</a> is waiting.</p>`,
      quiz: [
        { q: 'You need to collect log files from 200 Linux servers. What fits?', o: ['Manual file upload', 'A Universal Forwarder on each server', 'A search head on each server', 'A dashboard'], a: 1, e: 'The Universal Forwarder is a light agent made for this, and many can be managed from one place.' },
        { q: 'Which port is the convention for receiving data from forwarders?', o: ['8000', '8088', '443', '9997'], a: 3, e: '9997 is the convention. 8000 is the web interface and 8088 is HEC.' },
        { q: 'You put a line-breaking rule on a Universal Forwarder and it has no effect. What is the likely reason?', o: ['Parsing usually happens on the indexer or a Heavy Forwarder', 'A dashboard is missing', 'The license ended', 'You need to run the search again'], a: 0, e: 'The Universal Forwarder usually does not break data into events. The setting belongs on the first component that parses.' },
        { q: 'Why not send everything to the main index?', o: ['It is limited to 1 GB', 'It cannot be searched', 'Because permissions and retention are set per index', 'It is for Cloud only'], a: 2, e: 'Separate indexes let you control access and retention for each kind of data.' }
      ] },

    { id: 'm3', icon: 'search', time: 11, title: 'Your first search', lead: 'Time, index and fields: the three things that get you to the answer quickly.',
      html: `
        <h3>Start with time</h3>
        <p>Time is the strongest filter in Splunk. The narrower the range, the faster the search. Pick a range in the menu next to the search bar, or write it in the search itself:</p>
        <div class="cmd-grid">
          <div><code>earliest=-15m</code><span>The last 15 minutes</span></div>
          <div><code>earliest=-24h@h</code><span>24 hours, rounded to the start of the hour</span></div>
          <div><code>earliest=@d</code><span>Since the start of today</span></div>
          <div><code>earliest=-1d@d latest=@d</code><span>Yesterday, the full day</span></div>
        </div>
        ${tip('The @ sign means round back. For example, @h rounds to the start of the hour. A range written in the search overrides the one in the menu.', 'info')}
        <h3>Then index and fields</h3>
        ${run('index=web status=503 uri="/checkout"')}
        <p>There is an automatic AND between conditions, so you do not need to write it. Always write operators in capitals: AND, OR, NOT.</p>
        <div class="cmd-grid">
          <div><code>status!=200</code><span>There is a status field and it is not 200</span></div>
          <div><code>NOT status=200</code><span>Also includes events with no status at all</span></div>
          <div><code>uri=/check*</code><span>Anything that starts with check</span></div>
          <div><code>status IN (500, 503)</code><span>One of the values in the list</span></div>
          <div><code>"Failed password"</code><span>The exact phrase in the text</span></div>
        </div>
        <h3>Upper and lower case</h3>
        <ul>
          <li><b>Field names</b> are case sensitive: ${en('clientip')} and ${en('ClientIP')} are two different fields.</li>
          <li><b>Values in a search</b> are not: ${en('error')} also finds ${en('ERROR')}.</li>
        </ul>
        <h3>Three search modes</h3>
        <div class="cards-3">
          <div class="mini"><b>Fast</b><span>The fastest. Does not discover extra fields.</span></div>
          <div class="mini"><b>Smart</b><span>A good default for daily work.</span></div>
          <div class="mini"><b>Verbose</b><span>Returns everything. For a focused investigation, and slower.</span></div>
        </div>
        <h3>Video: basic searching</h3>
        ${yt('GWl-TuAAF-k', 'Basic Searching in Splunk Enterprise', 8)}`,
      quiz: [
        { q: 'A search is slow. What do you check first?', o: ['The dashboard color', 'That the time range is as narrow as possible and there is an index', 'That every word starts with an asterisk', 'That the search mode is Verbose'], a: 1, e: 'A narrower time range and a named index reduce the data that is read, which matters most.' },
        { q: 'What is the difference between status!=200 and NOT status=200?', o: ['There is none', 'The first is invalid', 'The second also includes events that have no status', 'The second is faster'], a: 2, e: 'With != the field must exist. NOT also returns events without the field.' },
        { q: 'What does earliest=-1d@d latest=@d return?', o: ['Yesterday, the full day', 'The last 24 hours', 'Only today', 'All the data'], a: 0, e: 'Go back one day and round to midnight, up to midnight today.' }
      ] },

    { id: 'm4', icon: 'terminal', time: 14, title: 'Basic SPL', lead: 'Five commands that answer most questions.',
      html: `
        <h3>How a search is built</h3>
        <p>The vertical bar is called a pipe. Each command receives the result of the previous one and passes its own result on.</p>
        <div class="visual" data-widget="viz-anatomy"></div>
        <h3>stats: count and summarize</h3>
        <p>The most important command. It turns events into a table.</p>
        ${run('index=security action=failure\n| stats count by user\n| sort - count')}
        <div class="cmd-grid">
          <div><code>count</code><span>How many events</span></div>
          <div><code>dc(user)</code><span>How many different values</span></div>
          <div><code>avg(x) max(x) sum(x)</code><span>Calculations on a numeric field</span></div>
          <div><code>values(user)</code><span>The list of different values</span></div>
          <div><code>latest(status)</code><span>The most recent value</span></div>
        </div>
        ${tip('After stats, <b>only</b> the fields you wrote in it remain. If you need another field later, add it after by or with values.', 'warn')}
        <h3>eval: create a new field</h3>
        ${run('index=web\n| eval result=if(status>=400, "error", "ok")\n| stats count by result')}
        <p>In eval, text goes in double quotes. A word without quotes is a field name.</p>
        <h3>where: filter after a calculation</h3>
        <p>At the start of the search you filter with search. After stats or eval you filter with where, which can also compare one field to another.</p>
        ${run('index=web\n| stats count by clientip\n| where count>10')}
        <h3>timechart: see it over time</h3>
        ${run('index=web\n| timechart span=1h count by status')}
        <h3>table and sort: arrange the display</h3>
        ${run('index=web status>=500\n| table _time clientip uri status\n| sort - _time')}
        ${tip('<b>Note:</b> by default sort returns up to 10,000 results. To get all of them write sort 0.', 'info')}
        <h3>Practice</h3>
        <p>This is the time to solve the first five challenges.</p>
        <a class="btn btn-primary" href="#sim">${ico('flask')} To the SPL simulator</a>`,
      quiz: [
        { q: 'What does the | sign do in a search?', o: ['Means or', 'Passes the result to the next command', 'Ends the search', 'Marks a comment'], a: 1, e: 'Each command works on the result of the command before it.' },
        { q: 'You want to know how many different users failed to log in. What do you use?', o: ['count', 'sum(user)', 'dc(user)', 'latest(user)'], a: 2, e: 'dc counts different values. count counts events.' },
        { q: 'You wrote stats count by user and then table user src. The src column is empty. Why?', o: ['After stats only user and count remain', 'src is a reserved name', 'sort is missing', 'table does not work after stats'], a: 0, e: 'stats keeps only the fields it mentions. Add by user src, or values(src).' },
        { q: 'Which condition is correct after eval?', o: ['where result=error', 'where result="error"', 'where result:error', 'where (error)'], a: 1, e: 'In where, text goes in quotes. Without quotes Splunk looks for a field named error.' }
      ] },

    { id: 'm5', icon: 'sparkle', time: 14, title: 'Advanced SPL and performance', lead: 'Extract fields, enrich data and write fast searches.',
      html: `
        <h3>rex: extract a field from text</h3>
        <p>Sometimes the information is in the text but has no field. rex extracts it with a regular expression. The name between the angle brackets becomes the new field.</p>
        ${run('index=app\n| rex "OrderID: (?<order_id>\\S+)"\n| stats count by order_id')}
        <h3>lookup: enrich from a table</h3>
        <p>A lookup table, for example a CSV file, adds meaning: the name of a code, the owner of a server, a list of suspicious addresses.</p>
        ${run('index=web\n| lookup http_status status OUTPUT status_description\n| stats count by status_description')}
        <h3>Counting with a condition</h3>
        <p>This is how you count several things in one pass. The example finds an address that failed many times and then succeeded, a possible sign of password guessing.</p>
        ${run('index=security\n| stats count(eval(action="failure")) as failures count(eval(action="success")) as successes by src\n| where failures>=10 AND successes>0')}
        <h3>Joining events: stats before transaction</h3>
        <div class="table-wrap"><table><thead><tr><th></th><th>stats</th><th>transaction</th></tr></thead><tbody>
          <tr><td>Speed</td><td>Fast, the work is shared by the indexers</td><td>Slow, everything is collected on the search head</td></tr>
          <tr><td>When</td><td>Almost always, when there is a shared identifier</td><td>When you need a start, an end or a time gap between events</td></tr>
        </tbody></table></div>
        <h3>Subsearch: useful and limited</h3>
        <p>A search inside square brackets runs first, and its result goes into the main search.</p>
        ${code('index=web [ search index=security action=failure | dedup src | rename src as clientip | fields clientip ]')}
        ${tip('By default a subsearch is limited to <b>10,000 results and 60 seconds</b>. Beyond that the result is cut, and the main search may return a partial answer.', 'warn')}
        <h3>Five rules for a fast search</h3>
        <ol class="steps">
          <li><b>A short time range</b> and a named index.</li>
          <li><b>Filter as early as you can</b>, before the first pipe.</li>
          <li><b>Avoid an asterisk at the start of a word</b>, like ${en('*error')}. It forces Splunk to read far more data.</li>
          <li><b>Reduce fields</b> with the fields command when there is a lot of data.</li>
          <li><b>Leave sort and dedup to the end</b>. Once they run, the work moves to the search head.</li>
        </ol>
        ${tip('Want to know why a search is slow? Open Job and then Inspect Job to see how long each command took.', 'good')}
        <a class="btn btn-primary" href="#sim">${ico('flask')} To the advanced challenges</a>`,
      quiz: [
        { q: 'What does (?<user>\\w+) do inside rex?', o: ['Deletes the user field', 'Creates a field named user from the matched text', 'Searches for the word user', 'Filters out events without user'], a: 1, e: 'A named group becomes a new field.' },
        { q: 'You need to join events by session_id across millions of events. What should you try first?', o: ['transaction', 'join', 'stats with by session_id', 'sort'], a: 2, e: 'stats is shared by the indexers, so it is much faster.' },
        { q: 'A subsearch returns 50,000 addresses. What happens by default?', o: ['Everything works', 'The browser closes', 'Splunk deletes the data', 'The result is cut at 10,000'], a: 3, e: 'That is the default limit. Use a lookup or stats in such a case.' },
        { q: 'Which search is likely to be the fastest?', o: ['index=web status=503 earliest=-1h', 'index=* *503*', '503', 'index=web | search status=503'], a: 0, e: 'A named index, an exact field and a short range, all before the first pipe.' }
      ] },

    { id: 'm6', icon: 'chart', time: 10, title: 'Reports and dashboards', lead: 'Turn a good search into a screen people really use.',
      html: `
        <h3>Report or dashboard</h3>
        <ul>
          <li><b>A report</b> is a saved search. You can schedule it and send it by email.</li>
          <li><b>A dashboard</b> is a screen with several searches, charts and filters.</li>
        </ul>
        ${yt('2kU1ZTAZphY', 'Creating Reports in Splunk Enterprise', 9)}
        <h3>Which chart fits</h3>
        <div class="table-wrap"><table><thead><tr><th>The question</th><th>The chart</th><th>The command</th></tr></thead><tbody>
          <tr><td>How does it change over time?</td><td>Line or columns</td><td>${en('timechart')}</td></tr>
          <tr><td>Who is the biggest?</td><td>Horizontal bars</td><td>${en('stats ... | sort')}</td></tr>
          <tr><td>What is the number now?</td><td>Single value</td><td>${en('stats count')}</td></tr>
          <tr><td>What are the details?</td><td>Table</td><td>${en('table')}</td></tr>
        </tbody></table></div>
        <h3>Dashboard Studio or Classic</h3>
        <p><b>Dashboard Studio</b> comes with Splunk Enterprise and Splunk Cloud, and gives you control over design, images and shapes. Its source code is JSON. <b>Classic</b> is written in Simple XML and still has a few abilities that Studio lacks, such as custom token logic. For a new dashboard you usually start with Studio.</p>
        ${yt('uQUAvY5M3RU', 'Creating Dashboards in Splunk Enterprise', 13)}
        <h3>Tokens: one dashboard for everyone</h3>
        <p>A filter at the top of the dashboard saves a value in a variable called a token. In the search you write it between dollar signs:</p>
        ${code('index=web host=$host_tok$ | timechart count by status')}
        <h3>A dashboard that does not slow everyone down</h3>
        <ol class="steps">
          <li><b>One base search</b> that feeds several charts, instead of a heavy search for each chart.</li>
          <li><b>A sensible refresh.</b> Not every screen needs to update every 30 seconds.</li>
          <li><b>A short time range</b> as the default.</li>
          <li><b>A scheduled report</b> for a heavy search, with the dashboard showing the saved result.</li>
        </ol>
        ${tip('Before building, ask: which decision is made in front of this screen? Remove any chart that does not help to decide.', 'good')}`,
      quiz: [
        { q: 'You want to show the number of errors per hour over the last day. What fits?', o: ['A table with table', 'A line chart with timechart', 'A single value', 'A pie chart'], a: 1, e: 'A trend over time is shown with timechart.' },
        { q: 'A dashboard has 12 charts running on the same data. How do you ease the load?', o: ['Refresh every 5 seconds', 'Switch to Verbose', 'Use one base search', 'Extend the range to a year'], a: 2, e: 'A base search runs once and feeds all the charts.' },
        { q: 'What is $host_tok$ in a dashboard search?', o: ['A value that comes from a filter in the dashboard', 'A price', 'The name of an index', 'A comment'], a: 0, e: 'It is a token. The value the user picked replaces it in the search.' }
      ] },

    { id: 'm7', icon: 'alert', time: 11, title: 'Alerts', lead: 'A search that runs by itself and speaks up only when it matters.',
      html: `
        <h3>Four parts of an alert</h3>
        <ol class="steps">
          <li><b>A search</b> that returns results only when there is a problem.</li>
          <li><b>A schedule:</b> how often it runs, and over which range.</li>
          <li><b>A condition:</b> when it counts as triggered, for example when there is more than zero results.</li>
          <li><b>An action:</b> an email, a webhook, a ticket, or an entry in the triggered alerts list.</li>
        </ol>
        ${yt('8jvEmAmQNug', 'Creating Alerts in Splunk Enterprise', 9)}
        <h3>Scheduled or real time</h3>
        <p>A scheduled alert runs every few minutes. A real-time alert runs all the time and holds resources constantly. In most cases running every 5 minutes is enough, and it is the recommended choice.</p>
        <h3>Scheduling with cron</h3>
        <div class="cmd-grid">
          <div><code>*/5 * * * *</code><span>Every 5 minutes</span></div>
          <div><code>7 * * * *</code><span>Every hour, at minute 7</span></div>
          <div><code>30 8 * * 1-5</code><span>Monday to Friday at 8:30</span></div>
          <div><code>30 8 * * 0-4</code><span>Sunday to Thursday at 8:30</span></div>
        </div>
        ${tip('<b>Range and schedule go together.</b> If you run every 5 minutes over the last 5 minutes, an event that arrives late can be missed. Leave a delay, for example from 7 minutes ago to 2 minutes ago, or let the runs overlap and prevent duplicates with throttling.', 'warn')}
        <h3>Throttle: do not flood people</h3>
        <p>Throttling silences repeated triggers for a time you set. In an alert that triggers for each result, you also choose a field. For example, with the src field and one hour, each address alerts once an hour, and a new address alerts right away.</p>
        ${tip('In the throttle field write only the field name, for example src, without dollar signs.', 'info')}
        <h3>Example: password guessing</h3>
        ${run('index=security action=failure\n| stats count as failures dc(user) as users by src\n| where failures>=10')}
        <div class="cmd-grid">
          <div><code>*/5 * * * *</code><span>Schedule</span></div>
          <div><code>-20m to -2m</code><span>Range, with overlap</span></div>
          <div><code>For each result</code><span>One alert per address</span></div>
          <div><code>src, 1 hour</code><span>Throttle</span></div>
        </div>
        <h3>A good alert says what to do</h3>
        <p>In the message write what happened, where, what the first step is and who owns it. You can include values from the result:</p>
        ${code('$result.src$ failed $result.failures$ times. First step: check whether the address is known.')}`,
      quiz: [
        { q: 'An alert runs every 5 minutes over the last 5 minutes and sometimes misses events. Why?', o: ['The cron is wrong', 'Late events arrive after their window has passed', 'There are too many users', 'The email is blocked'], a: 1, e: 'There is always a small gap between event time and the time it becomes searchable. Leave a delay or an overlap.' },
        { q: 'You want one alert per hour for each IP address. What do you set?', o: ['Throttle by the src field for one hour', 'A daily cron', 'A filter on src', 'A dashboard with src'], a: 0, e: 'Throttling by a field silences each value separately.' },
        { q: 'When should you prefer a real-time alert?', o: ['Always', 'When you want to save resources', 'For monthly reports', 'Only when a delay of a few minutes is really not acceptable'], a: 3, e: 'A real-time alert holds resources all the time. Usually a schedule of a few minutes is enough.' }
      ] },

    { id: 'm8', icon: 'gear', time: 13, title: 'Basic administration and troubleshooting', lead: 'Indexes, permissions, license, and what to do when there is no data.',
      html: `
        <h3>The life of data</h3>
        <div class="visual" data-widget="viz-buckets"></div>
        <p>Data becomes frozen when it reaches a set age <b>or</b> a set size, whichever comes first. The default is about 6 years or 500,000 MB per index.</p>
        ${tip('<b>Important:</b> by default, frozen data is <b>deleted</b>. If you need an archive, set it up in advance.', 'warn')}
        <div class="visual" data-widget="calc-retention"></div>
        ${tip('<b>In Splunk Cloud:</b> you set retention days per index in the interface, with no access to files or stages.', 'info')}
        <h3>Users and roles</h3>
        <p>Permissions are given to a role, and a role is given to a user. The role decides which indexes a user may see and what they may do.</p>
        <div class="table-wrap"><table><thead><tr><th>Role</th><th>For whom</th></tr></thead><tbody>
          <tr><td>${en('user')}</td><td>Searches, and saves searches for themselves</td></tr>
          <tr><td>${en('power')}</td><td>Also shares with others and creates alerts</td></tr>
          <tr><td>${en('admin')}</td><td>The administrator in Enterprise</td></tr>
          <tr><td>${en('sc_admin')}</td><td>The customer administrator in Splunk Cloud</td></tr>
        </tbody></table></div>
        <p>Searches, dashboards and lookup tables have permissions too: private, shared in the app, or visible to everyone. "It works for me but not for him" is almost always about permissions.</p>
        <h3>License</h3>
        <p>A volume license counts how much data came in each day, from midnight to midnight. Going over creates a warning.</p>
        <ul>
          <li>With an Enterprise license <b>below 100 GB per day</b>, 45 warnings within 60 days block searching. Data intake continues.</li>
          <li>With the Free license the limit is 500 MB per day, and 3 warnings within 30 days block searching.</li>
          <li>There is also licensing by compute. Check which one you have.</li>
        </ul>
        ${code('index=_internal source=*license_usage.log* type=Usage\n| timechart span=1d sum(b) as bytes\n| eval GB=round(bytes/1024/1024/1024, 2)\n| fields _time GB')}
        <p>Run this search on a server that can reach the license manager's data.</p>
        <h3>No data? Check in this order</h3>
        <ol class="steps">
          <li><b>Time:</b> search over All time. If the events are there, the problem is reading the timestamp.</li>
          <li><b>Permissions:</b> is your role allowed to see the index?</li>
          <li><b>Connection:</b> does the server appear in ${en('index=_internal host=&lt;server&gt;')}? If so, the forwarder is connected and the problem is the input.</li>
          <li><b>Input:</b> is the path right, and can the user that runs the forwarder read the file?</li>
          <li><b>Index:</b> does it exist? Data sent to an index that does not exist is not stored in it.</li>
        </ol>
        <h3>Three searches an administrator runs every week</h3>
        <p>Errors from Splunk itself:</p>
        ${code('index=_internal log_level=ERROR | stats count by component | sort - count')}
        <p>Servers that stopped sending:</p>
        ${code('| tstats latest(_time) as last_seen where index=* by host\n| where last_seen < relative_time(now(), "-24h")\n| eval last_seen=strftime(last_seen, "%d/%m/%Y %H:%M")')}
        <p>Scheduled searches that were skipped because of load:</p>
        ${code('index=_internal sourcetype=scheduler status=skipped | stats count by savedsearch_name reason')}
        <a class="btn btn-primary" href="#terminal">${ico('terminal')} Solve a fault in the terminal</a>`,
      quiz: [
        { q: 'What happens by default to data that becomes frozen?', o: ['It moves to S3', 'It is deleted', 'It stays searchable', 'It is compressed'], a: 1, e: 'Without an archive setting it is deleted. That is why you set a retention policy in advance.' },
        { q: 'A new user sees no results from index=security, and you do. What do you check first?', o: ['The license', 'The forwarder', 'The browser', 'That their role is allowed to see the index'], a: 3, e: 'Access to an index is set by role.' },
        { q: 'A server sends no logs but appears in index=_internal. What does that mean?', o: ['The forwarder is connected, and the problem is probably the input settings', 'The server is off', 'The port is blocked', 'The license is blocked'], a: 0, e: 'The forwarder\'s own logs arrive, so the connection works. Check the path, read permissions and the index.' },
        { q: 'A 50 GB per day Enterprise license went over 45 times in 60 days. What happens?', o: ['The data is deleted', 'Nothing', 'Searching is blocked and intake continues', 'The server shuts down'], a: 2, e: 'Below 100 GB per day searching is blocked, including scheduled alerts and reports. Data keeps coming in.' }
      ] }
  ];

  const EXPLORE = {
    'viz-arch': { icon: 'layers', title: 'From the log to the answer', parts: [
      ['Forwarder', 'An agent on the server that reads logs and sends them. Usually a Universal Forwarder.'],
      ['Indexer', 'Receives the data, breaks it into events, stores them and searches them.'],
      ['Search Head', 'The screen you work with. Sends the search to all indexers and merges the results.'],
      ['You', 'A search, a dashboard or an alert. No need to connect to any other server.'] ] },
    'viz-phases': { icon: 'pipeline', title: 'Four stages', parts: [
      ['Input', 'Data is read from the source and gets its host, source, sourcetype and index.'],
      ['Parsing', 'The text is broken into events and the time of each one is found. Here you can also mask or drop data.'],
      ['Indexing', 'Data is written to disk. At this stage it counts toward a volume license.'],
      ['Search', 'Most fields are created only now, at search time. So you can add fields to old data too.'] ] },
    'viz-anatomy': { icon: 'search', title: 'One search, four parts', parts: [
      ['index=web status>=500', 'What to fetch. The more you filter here, the faster the search.'],
      ['| stats count by uri', 'Summarize: how many events for each address on the site.'],
      ['| where count>5', 'Filter the summary: only addresses with more than 5 errors.'],
      ['| sort - count', 'Order from largest to smallest. The minus means descending.'] ] },
    'viz-buckets': { icon: 'bucket', title: 'Five stations for data', parts: [
      ['Hot', 'New data, still being written. Searchable.'],
      ['Warm', 'Closed for writing, still on the fast disk. Searchable.'],
      ['Cold', 'Older, can sit on cheaper disk. Searchable, but slower.'],
      ['Frozen', 'Left the index: deleted, or archived if you set that up. Not searchable.'],
      ['Thawed', 'Data restored from the archive. Searchable again.'] ] }
  };

  const E = s => `<span class="en">${s}</span>`;
  const CHALLENGES = [
    { title: 'Failed logins', goal: `From the ${E('security')} index, get only events where ${E('action')} is ${E('failure')}.`, start: 'index=security', hint: 'Add a field=value condition on the same line. No pipe needed.' },
    { title: 'Server errors in a table', goal: `In the ${E('web')} index, show events with ${E('status')} of 500 or more, with the columns ${E('_time clientip uri status')}.`, hint: 'First filter with status>=500, then use table after a pipe.' },
    { title: 'Who failed the most', goal: `Count failures per ${E('user')} in the ${E('security')} index, largest first. Columns: ${E('user count')}.`, hint: 'stats count by user, then sort with a minus.' },
    { title: 'The three busiest addresses', goal: `The three ${E('clientip')} addresses with the most requests in the ${E('web')} index. Columns: ${E('clientip count')}.`, hint: 'The same idea as the previous challenge, with head 3 at the end.' },
    { title: 'Statuses over time', goal: `How many requests there were each hour, split by ${E('status')}, in the ${E('web')} index.`, hint: 'timechart with span=1h, the count function, and by status.' },
    { title: 'OK or error', goal: `Create a ${E('result')} field: ${E('error')} when ${E('status')} is 400 or more, otherwise ${E('ok')}. Count each. Columns: ${E('result count')}.`, hint: 'eval result=if(condition, "error", "ok"). The quotes matter.' },
    { title: 'The slow service', goal: `Average ${E('duration_ms')} per ${E('service')} in the ${E('app')} index, rounded to a whole number, slowest first. Columns: ${E('service avg_ms')}.`, hint: 'stats avg(duration_ms) as avg_ms, then eval with round, then sort.' },
    { title: 'Names instead of codes', goal: `For errors of 500 or more in the ${E('web')} index, get ${E('status_description')} from the ${E('http_status')} table and count. Columns: ${E('status_description count')}.`, hint: 'lookup http_status status OUTPUT status_description' },
    { title: 'Extract an order number', goal: `The text in the ${E('app')} index contains ${E('OrderID: A-1001')}. How many different orders are there? One column: ${E('orders')}.`, hint: 'rex "OrderID: (?&lt;order_id>\\S+)" and then dc. Remember as orders.' },
    { title: 'Password guessing that worked', goal: `In the ${E('security')} index, find a ${E('src')} with 10 failures or more and at least one success. Columns: ${E('src failures successes')}.`, hint: 'stats count(eval(action="failure")) as failures, the same for successes, then where.' }
  ];

  const PAGES = [{ id: 'get', icon: 'download', title: 'How to practice on a real Splunk', lead: 'A practice environment at no cost, and sample data.',
    card: ['Practice environment', 'Trial license, free license and tutorial data'],
    html: `
      <h3>The options</h3>
      <div class="table-wrap"><table><thead><tr><th>Option</th><th>What you get</th><th>Note</th></tr></thead><tbody>
        <tr><td><b>Enterprise Trial</b></td><td>All features, 60 days, up to 500 MB per day</td><td>A single server only. Created automatically at installation</td></tr>
        <tr><td><b>Splunk Free</b></td><td>No expiry date, up to 500 MB per day</td><td>No alerts, and no users or passwords</td></tr>
        <tr><td><b>Your organization's environment</b></td><td>Real data</td><td>Ask for a role limited to a test index</td></tr>
      </tbody></table></div>
      ${tip('<b>Warning:</b> Splunk Free has no login screen. Do not install it on a server that is reachable from the internet or holds sensitive data.', 'warn')}
      <h3>How to start</h3>
      <ol class="steps">
        <li><b>Create an account</b> on splunk.com and download Splunk Enterprise.</li>
        <li><b>Install</b> and open ${en('http://localhost:8000')} in the browser.</li>
        <li><b>Download the tutorial data</b> from the official Search Tutorial, and upload it through Settings and then Add Data.</li>
        <li><b>Repeat the examples</b> from modules 3 to 5.</li>
      </ol>` }];

  const B = 'sudo /opt/splunkforwarder/bin/splunk ';
  const TERMINAL = {
    title: 'Forwarder simulator', card: ['Terminal simulator', 'Connect a Universal Forwarder to Splunk, and fix a case of missing data'],
    status: { none: 'Forwarder: not installed', busy: 'Forwarder: in progress', ok: 'Forwarder: connected and sending', fail: 'Forwarder: not connected' },
    scenarios: [
      { id: 'uf', label: 'Connect a new server', icon: 'checkCircle', host: 'admin@web01 · bash', prompt: 'admin@web01:~$ ', startStatus: 'none',
        intro: '# A new Linux server. We will install a Universal Forwarder and send the website log to Splunk.', doneMsg: '# Done. Shortly the events will appear in index=web.',
        steps: [
          { say: 'Extract the package you downloaded into <span class="en">/opt</span>', cmd: 'sudo tar xzf splunkforwarder.tgz -C /opt', re: /^sudo tar -?xzf splunkforwarder\.tgz -C \/opt\/?$/, out: '', status: 'busy' },
          { say: 'Start it for the first time and accept the license', cmd: B + 'start --accept-license', out: 'This appears to be your first time running this version of Splunk.\nPlease enter an administrator username: admin\nPlease enter a new password: ********\n\nStarting splunk server daemon (splunkd)...\nDone' },
          { say: 'Tell it where to send: the <span class="en">idx01</span> server on port 9997', cmd: B + 'add forward-server idx01:9997', out: 'Added forwarding to: idx01:9997.' },
          { say: 'Tell it what to read: the website log, into the <span class="en">web</span> index', cmd: B + 'add monitor /var/log/nginx/access.log -index web -sourcetype access_combined', re: /^sudo \/opt\/splunkforwarder\/bin\/splunk add monitor \/var\/log\/nginx\/access\.log (-index web -sourcetype access_combined|-sourcetype access_combined -index web)$/, out: "Added monitor of '/var/log/nginx/access.log'." },
          { say: 'Check that the connection is active', cmd: B + 'list forward-server', out: 'Active forwards:\n\tidx01:9997\nConfigured but inactive forwards:\n\tNone', status: 'ok', done: true }
        ] },
      { id: 'broken', label: 'Fault: no data', icon: 'alert', host: 'admin@web02 · bash', prompt: 'admin@web02:~$ ', startStatus: 'fail',
        intro: '# The web02 server does not appear in Splunk, not even in index=_internal. Let us find out why.', doneMsg: '# Solved: the destination had the wrong port.',
        steps: [
          { say: 'First of all: is the forwarder running?', cmd: B + 'status', out: 'splunkd is running (PID: 2214).' },
          { say: 'It is running. Is it connected to the destination?', cmd: B + 'list forward-server', out: 'Active forwards:\n\tNone\nConfigured but inactive forwards:\n\tidx01:9979' },
          { say: 'The destination is inactive and the port looks odd. Look for proof in the log', cmd: 'sudo grep idx01 /opt/splunkforwarder/var/log/splunk/splunkd.log', re: /^sudo (grep|tail) .*splunkd\.log.*$/, out: 'WARN  AutoLoadBalancedConnectionStrategy - Cooked connection to ip=idx01:9979 timed out' },
          { say: 'It says 9979 instead of 9997. Remove the wrong destination', cmd: B + 'remove forward-server idx01:9979', out: 'Stopped forwarding to: idx01:9979.', status: 'busy' },
          { say: 'Add the right destination', cmd: B + 'add forward-server idx01:9997', out: 'Added forwarding to: idx01:9997.' },
          { say: 'Check again', cmd: B + 'list forward-server', out: 'Active forwards:\n\tidx01:9997\nConfigured but inactive forwards:\n\tNone', status: 'ok', done: true }
        ] }
    ]
  };

  const GLOSSARY = [
    ['SPL', 'Splunk\'s search language. Commands connected by a pipe.'], ['Event', 'A single record, usually a log line, with a time.'], ['Index', 'A store for events. Permissions and retention are set per index.'],
    ['Sourcetype', 'The kind of data. It decides how data is broken into events and fields.'], ['Indexer', 'The server that stores the data and searches it.'], ['Search Head', 'The server you work with. It distributes the search and merges results.'],
    ['Universal Forwarder', 'A light agent that sends logs from a server to Splunk.'], ['Heavy Forwarder', 'A full Splunk installation that parses, filters and forwards data.'], ['HEC', 'Receiving data over HTTP with a token.'],
    ['Lookup', 'A table that adds fields to results.'], ['Token', 'A variable in a dashboard or alert, written between dollar signs.'], ['Throttle', 'Silencing repeated triggers for a set time.'],
    ['Bucket', 'A folder with the data of one time range inside an index.'], ['Frozen', 'The stage where data leaves the index. Deleted by default.'], ['_internal', 'An index with Splunk\'s own logs. The first place to look for faults.'],
    ['Knowledge object', 'Anything saved on top of the data: a search, a field, a table, a dashboard.'], ['Splunkbase', 'The store for apps and add-ons.'], ['Role', 'Decides which indexes and actions are allowed.']
  ];

  const EXAM_EXTRA = [
    { q: 'What is the difference between top and stats count by?', o: ['top adds percentages and returns 10 values by default', 'top works only on time', 'There is none', 'stats cannot count'], a: 0, e: 'top is a convenient shortcut that also returns percent, with ten values by default.' },
    { q: 'Where do you look first when you suspect a fault in Splunk itself?', o: ['index=main', 'index=_internal', 'The customer dashboard', 'Splunkbase'], a: 1, e: '_internal holds the logs of all Splunk components.' },
    { q: 'When are most fields created in Splunk?', o: ['At installation', 'At search time', 'Once a day', 'When data is deleted'], a: 1, e: 'That is why you can add a field extraction to data that is already stored.' },
    { q: 'Which search correctly counts failed and successful logins per address?', o: ['stats count by action', 'stats sum(action) by src', 'top action', 'stats count(eval(action="failure")) as failures count(eval(action="success")) as successes by src'], a: 3, e: 'count(eval(...)) counts only events that meet the condition.' },
    { q: 'A customer asks for Splunk Free on a server that is open to the internet. What do you say?', o: ['Great, it is free', 'Only with less than one server', 'Not suitable: it has no users or passwords', 'Add a dashboard'], a: 2, e: 'Free has no user authentication, and anyone who reaches the interface enters as an administrator.' },
    { q: 'You want to keep security logs for a year and website logs for a month. How?', o: ['A separate index for each kind, each with its own retention', 'Two users', 'Two dashboards', 'It is not possible'], a: 0, e: 'Retention is set per index.' }
  ];

  const SOURCES = {
    notes: ['The content was written in December 2026 from the official Splunk documentation. Before changing a production environment, check the documentation for your version.',
      'The simulators are learning tools, not the product. The SPL simulator runs a small part of the language on made-up data, and the terminal output is an illustration.',
      'The videos are from the official Splunk How-To channel and are linked from the getting started page on the Splunk website. Some of their screens are from earlier versions.'],
    links: window.SPLUNK_CORE_LINKS
  };
  return { meta, MODULES, PAGES, TERMINAL, GLOSSARY, EXAM_EXTRA, SOURCES, EXPLORE, CHALLENGES };
})();
