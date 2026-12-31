/* BriefPrep Academy · Splunk Edge Processor · English course content
   Shares datasets, simulator checks and solutions with content.js (Hebrew).
   Sources: Splunk official documentation, checked December 2026. */
window.ACADEMY_EN = (function () {
  const HE = window.ACADEMY_HE;
  const I = (n, c) => (typeof window !== 'undefined' && window.PI ? window.PI.ico(n, c) : '');
  const yt = (id, title, mins) => `<div class="yt" data-id="${id}" data-title="${title}" data-mins="${mins}"></div>`;
  const code = (s) => `<div class="code"><button class="copy" type="button" aria-label="Copy">Copy</button><pre dir="ltr"><code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre></div>`;
  const tip = (s, kind) => `<div class="callout ${kind || ''}">${s}</div>`;

  const MODULES = [
    // ------------------------------------------------------------------ M1
    {
      id: 'm1', icon: 'compass', time: 8,
      title: 'What Edge Processor is and why you need it',
      lead: 'A solution that processes data at the edge of your network, before it leaves for its destination.',
      html: `
        <h3>In short</h3>
        <p><b>Edge Processor</b> is a Splunk solution for processing data <b>at the edge of your network</b>, close to the source. It receives data from forwarders, HEC clients and syslog sources, and processes it with <b>pipelines</b> written in <span class="en">SPL2</span>: it filters, masks, transforms and enriches. Then it routes the result to one or more destinations. Management and monitoring are centralized, from a service that Splunk hosts.</p>
        <div class="visual" id="viz-volume"></div>
        <h3>Why organizations use it</h3>
        <div class="cards-3">
          <div class="mini"><b>${I('coins')} Less volume, lower cost</b><span>Filter noise (DEBUG, duplicate events, unneeded fields) before it is counted at index time.</span></div>
          <div class="mini"><b>${I('lock')} Privacy and compliance</b><span>Mask credit card numbers, ID numbers or IP addresses before the data leaves the network.</span></div>
          <div class="mini"><b>${I('route')} Smart routing</b><span>Send each kind of data to the right place: a Splunk index, or Amazon S3 for cheap archiving.</span></div>
          <div class="mini"><b>${I('building')} Centralized egress</b><span>All data leaves through a single point that you control.</span></div>
          <div class="mini"><b>${I('puzzle')} Normalization</b><span>Convert formats, for example to the OCSF standard, so data is easier to search and investigate.</span></div>
          <div class="mini"><b>${I('eye')} Central management</b><span>Define pipelines once and apply them to every instance, with real-time monitoring.</span></div>
        </div>
        <h3>Where it runs and who manages it</h3>
        <ul>
          <li><b>The processing itself</b> runs on <b>your</b> Linux servers, in your network. Event data does not pass through the Splunk cloud on its way to the destination.</li>
          <li><b>Management</b> happens in the <span class="en">Edge Processor service</span>:
            <ul>
              <li><b>On Splunk Cloud Platform:</b> a service in the Splunk cloud. You sign in with the same Splunk Cloud credentials.</li>
              <li><b>On Splunk Enterprise:</b> you set up a <span class="en">data management control plane</span> inside your own deployment.</li>
            </ul>
          </li>
        </ul>
        ${tip('<b>Cost:</b> according to the Splunk documentation, all current Edge Processor features are available at no extra cost to Splunk Cloud and Splunk Enterprise customers. The real cost is the servers you run. Confirm with a Splunk representative before committing to a customer.', 'info')}
        <h3>Edge Processor compared to other Splunk options</h3>
        <div class="table-wrap"><table>
          <thead><tr><th></th><th>Edge Processor</th><th>Ingest Actions</th><th>Ingest Processor</th></tr></thead>
          <tbody>
            <tr><td>Where processing happens</td><td>Your servers, at the network edge</td><td>Inside Splunk (indexers / heavy forwarders)</td><td>In the Splunk cloud</td></tr>
            <tr><td>Language</td><td><span class="en">SPL2 pipelines</span></td><td>Rulesets UI</td><td><span class="en">SPL2 pipelines</span></td></tr>
            <tr><td>Best when</td><td>You must process data <b>before</b> it leaves the network</td><td>Simple changes in an existing environment</td><td>You do not want to manage servers</td></tr>
          </tbody>
        </table></div>
        ${tip('Ingest Actions and Edge Processor can handle most of the same cases, such as filtering by event code, masking a long field and sending a copy to S3. The main difference is <b>where</b> the processing happens.', '')}
        <h3>Video: the official Splunk overview</h3>
        ${yt('9NWshYKG2Oc', 'Splunk Data Management Pipeline Builder: Edge Processor Overview', 2)}
        <h3>How to get it</h3>
        <p>On Splunk Cloud you activate the solution from the Data Management area. On Splunk Enterprise 10.0 and later you set up a control plane. All steps, requirements and exceptions are on the <a href="#get">How to get Edge Processor</a> page.</p>`,
      quiz: [
        { q: 'Where does Edge Processor actually process the data?', o: ['In the Splunk cloud', 'On Linux servers in the customer network', 'Only on the indexers', 'Inside the Universal Forwarder'], a: 1, e: 'Instances are installed in your network. The cloud service only manages and monitors.' },
        { q: 'Which of these is a typical Edge Processor use case?', o: ['Building dashboards', 'Masking credit card numbers before data leaves the network', 'Managing Splunk users', 'Backing up the indexers'], a: 1, e: 'Masking, filtering and routing before data leaves the network are the heart of the solution.' },
        { q: 'In Splunk Cloud you see a "Request Data Management processing" button. What does it mean?', o: ['Everything is ready', 'You need to install a forwarder', 'You do not have access yet and need to request it', 'You need to upgrade Splunk Enterprise'], a: 2, e: 'The button appears when you do not have access yet. It takes you to request activation.' }
      ]
    },
    // ------------------------------------------------------------------ M2
    {
      id: 'm2', icon: 'layers', time: 10,
      title: 'Architecture: what runs where',
      lead: 'The managing service, the instances in your network, the pipelines and the destinations.',
      html: `
        <p>Tap any component in the diagram to read about it. The green dots are data, and the dashed line is management traffic.</p>
        <div class="visual" id="viz-arch"></div>
        <div id="arch-info" class="arch-info">${I('hand')} Tap a component in the diagram</div>
        <h3>The components</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>Component</th><th>What it does</th><th>Where</th></tr></thead>
          <tbody>
            <tr><td><span class="en">Edge Processor service</span></td><td>Where you define Edge Processors, destinations, source types and pipelines, and monitor every instance</td><td>Splunk Cloud: a Splunk service (tenant). Enterprise: a control plane in your environment</td></tr>
            <tr><td><span class="en">Edge Processor</span></td><td>A logical definition of a group of instances that receive the same data and run the same pipelines</td><td>Defined in the service</td></tr>
            <tr><td><span class="en">Instance</span></td><td>The actual processing software: receives data, runs pipelines and sends to destinations. A single instance or a cluster of several</td><td>Your Linux server (one instance per server)</td></tr>
            <tr><td><span class="en">Supervisor</span></td><td>A process next to each instance. It polls the service to get updates, send telemetry and confirm it is connected</td><td>On the same server</td></tr>
            <tr><td><span class="en">Pipeline</span></td><td>Processing instructions in SPL2: which data to process, how, and where to send it</td><td>Written in the service and applied to an Edge Processor</td></tr>
          </tbody>
        </table></div>
        <h3>The path of an event</h3>
        <ol class="steps">
          <li>A <b>source</b> produces data: a server, a firewall, an application.</li>
          <li>An <b>agent</b> collects and sends it: a Universal or Heavy Forwarder (S2S), a HEC client, or syslog.</li>
          <li><b>Receiver:</b> the instance receives the data and does initial processing, such as breaking it into events by <span class="en">source type</span>.</li>
          <li><b>Pipeline:</b> the applied pipelines filter, process and route.</li>
          <li><b>Exporter:</b> the instance prepares the data for the destination and sends it. For HEC and S3 destinations it wraps each event in JSON.</li>
        </ol>
        ${tip('<b>Important for sensitive customers:</b> the event data itself is <b>not</b> sent to the Splunk cloud. It goes only to the destinations you configured. Only operational data reaches the service: configuration, heartbeats (status, CPU, memory, version) and the logs and metrics of the instance itself.', 'good')}
        <h3>Updates</h3>
        <p>When you change settings or a pipeline in the service, or when Splunk releases a fix, the <span class="en">supervisor</span> detects the change and updates the instance automatically. There is no need to log in to each server.</p>
        <h3>Source types</h3>
        <p>The <span class="en">source type</span> determines how a data stream is broken and merged into separate events. In addition, <b>pipelines only receive events that have a value in the sourcetype field</b>.</p>`,
      quiz: [
        { q: 'How many Edge Processor instances can you install on the same server?', o: ['As many as you like', 'Only one', 'Two, for redundancy', 'It depends on the license'], a: 1, e: 'Each instance must run on a separate server. To add capacity, add servers.' },
        { q: 'What does the supervisor do?', o: ['Runs the pipelines', 'Polls the service for updates and sends telemetry', 'Sends the data to S3', 'Manages users'], a: 1, e: 'It connects the instance to the managing service and takes care of updates.' },
        { q: 'Does event data pass through the Splunk cloud on its way to the destination?', o: ['Yes, always', 'Only when the destination is S3', 'No. Only operational data goes to the service', 'Only when using HEC'], a: 2, e: 'Events go straight to the destinations you configured.' }
      ]
    },
    // ------------------------------------------------------------------ M3
    {
      id: 'm3', icon: 'clipboard', time: 8,
      title: 'Prerequisites',
      lead: 'Hardware, operating system, clock, ports and firewall.',
      html: `
        <h3>Hardware (minimum per instance)</h3>
        <div class="table-wrap"><table><tbody>
          <tr><td>CPU</td><td>2 vCPU, x86 (64-bit) architecture</td></tr>
          <tr><td>Memory</td><td>2 GB (1 GB of it for the operating system)</td></tr>
          <tr><td>Disk</td><td>At least 20 GB, plus queue space for each destination</td></tr>
        </tbody></table></div>
        ${tip('<b>Why queue space?</b> When a destination is unavailable, the instance stores data on disk so it is not lost. The queue lives in <span class="en">/splunk-edge/var/data</span>. In version 1.11 and later, the queue size per destination is set by the <span class="en">Storage size</span> setting (default 5 GB).', 'info')}
        <div class="calc" id="disk-calc"></div>
        <p class="muted">For good production performance, allocate more than the minimum.</p>
        <h3>Operating system</h3>
        <p>Linux only, kernel 4.9 or later. <b>The list changes between versions.</b> Two examples from the documentation:</p>
        <div class="cards-2">
          <div class="mini"><b>Splunk Cloud (current page)</b><span>Amazon Linux 2 and 2023, Debian 10 and 11, RHEL 8 and later, SUSE 15 and later, Ubuntu 20.04 and 22.04</span></div>
          <div class="mini"><b>Splunk Enterprise 10.4 and later</b><span>Amazon Linux 2023, Debian 12 and later, RHEL 9 and later, SUSE 15 SP6 and later, Ubuntu 22.04 and 24.04</span></div>
        </div>
        <h3>Three things that break installations</h3>
        <ol>
          <li><b>An unsynchronized clock:</b> the server clock must be synchronized with an NTP server. If the time is wrong, the installation security token expires too early and the installation fails with <span class="en">401 Unauthorized</span>.</li>
          <li><b>One instance per server:</b> you cannot install a second instance on a server that already has one.</li>
          <li><b>Ports below 1024:</b> these are privileged on Linux. To listen on them (for example syslog on 514) you need extra permissions, such as running as root. Usually root is not needed.</li>
        </ol>
        <h3>Ports</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>Port</th><th>Direction</th><th>Use</th></tr></thead>
          <tbody>
            <tr><td class="en">9997</td><td>Inbound</td><td>Data from Splunk forwarders (S2S), default</td></tr>
            <tr><td class="en">8088</td><td>Inbound</td><td>HTTP Event Collector (HEC) data, default</td></tr>
            <tr><td>Your choice</td><td>Inbound</td><td>syslog. There is <b>no</b> default port, you choose it in the settings</td></tr>
            <tr><td class="en">443</td><td>Outbound</td><td>Connection to the managing service, and sending to Amazon S3</td></tr>
            <tr><td class="en">9997</td><td>Outbound</td><td>Sending data to Splunk Cloud or Enterprise, and sending internal logs</td></tr>
            <tr><td class="en">8888, 1777</td><td>localhost only</td><td>Internal health metrics, and logs for the edge_diagnostic tool</td></tr>
          </tbody>
        </table></div>
        <h3>Addresses to allow in the firewall (Splunk Cloud)</h3>
        ${code(`https://<tenant>.api.scs.splunk.com
https://<tenant>.auth.scs.splunk.com
https://auth.scs.splunk.com
https://beam.scs.splunk.com
*.<deployment_name>.splunkcloud.com
# Splunk health monitoring:
https://dataeng-data-cmp-prod.s3.us-east-1.amazonaws.com
https://http-inputs-products-telemetry.splunkcloud.com
https://telemetry-splkmobile.dataeng.splunk.com`)}
        ${tip('FedRAMP environments use different addresses (for example <span class="en">*.scs.lve.splunkdc.net</span>). Check the documentation for your environment.', '')}`,
      quiz: [
        { q: 'The installation fails with 401 Unauthorized. What do you check first?', o: ['The disk', 'That the server clock is synchronized with NTP', 'The license', 'The forwarder version'], a: 1, e: 'A wrong clock makes the installation token expire too early.' },
        { q: 'An Edge Processor sends to 3 destinations with a 5 GB queue each (version 1.11 and later). How much disk do you need?', o: ['20 GB', '25 GB', '35 GB', '50 GB'], a: 2, e: '20 GB base, plus 3×5 GB for queues, 35 GB in total.' },
        { q: 'What is the default port for receiving syslog?', o: ['514', '9997', '8088', 'There is no default, you must choose a port'], a: 3, e: 'syslog has no default port. If you choose a port below 1024 you need the right permissions.' }
      ]
    },
    // ------------------------------------------------------------------ M4
    {
      id: 'm4', icon: 'gear', time: 12,
      title: 'Installation and activation, step by step',
      lead: 'From adding an Edge Processor in the UI to a Healthy instance that receives data.',
      html: `
        <div class="flow" id="viz-setup"></div>
        ${yt('CvTRT7HOJvw', 'How to Setup Edge Processor in Splunk Enterprise', 6)}
        <h3>1. Add a destination</h3>
        <p>In the <span class="en">Edge Processor service</span>, go to <b>Destinations</b>, choose <b>New destination</b> and pick a type:</p>
        <ul>
          <li><b>Splunk platform S2S:</b> the Splunk protocol, the most efficient. Splunk Cloud always requires mTLS.</li>
          <li><b>Splunk platform HEC:</b> through the HTTP Event Collector, with a default HEC token.</li>
          <li><b>Amazon S3:</b> for cheap long-term archiving. In newer Splunk Cloud versions this destination is defined as a dataset.</li>
        </ul>
        ${tip('The indexers of the Splunk deployment connected to the service are already available as a destination, without adding them.', 'info')}
        <h3>2. Create an Edge Processor</h3>
        <ol>
          <li>On the <b>Edge Processors</b> page choose <b>New Edge Processor</b>, and give it a name and description.</li>
          <li><b>Strongly recommended:</b> select <b>To a default destination</b> and choose a default destination.</li>
          <li>In <b>Receive data from these inputs</b>, choose the input types: Splunk forwarders, HEC, syslog.</li>
          <li>Optional: TLS or mTLS for each input, with PEM files. mTLS needs a server private key, a server certificate and CA certificates. TLS needs only the key and the certificate.</li>
          <li><b>Save</b>.</li>
        </ol>
        ${tip(I('alert') + ' <b>Without a default destination, any data that no pipeline picks up is dropped.</b> This is the most important Splunk recommendation for preventing data loss.', 'warn')}
        <h3>3. Install an instance</h3>
        <p>In the UI: open the Edge Processor, go to <b>Manage instances</b>, then the <b>Install/uninstall</b> tab. Keep certificate validation on, click <b>Install</b> and then <b>Copy to clipboard</b>.</p>
        ${tip(I('lock') + ' The installation commands contain sensitive details about your deployment. Do not send them by email or chat.', 'warn')}
        <h4>Option A: the simplest (without systemd)</h4>
        <p>On the target server, in the folder where you want to install, paste and run the copied commands. A folder named <span class="en">splunk-edge</span> is created. If an input will use a port below 1024, run with sudo.</p>
        <h4>Option B: recommended for production (with systemd)</h4>
        <p>This way the instance starts automatically after a reboot and is restarted if it fails. You need root permissions.</p>
        ${code(`# 1. A dedicated user and group
sudo groupadd splunk
sudo useradd -d /opt/splunk/splunk-edge -g splunk -m -s /bin/bash splunk

# 2. In a text editor: delete this line from the copied commands
#    nohup ./splunk-edge/bin/splunk-edge run >> ... &
#    and run the rest as the splunk user, in the installation folder

# 3. Check the service file <install_directory>/etc/splunk-edge.service
#    [Service]  User / Group = splunk
#               ExecStart=<install_directory>/bin/splunk-edge run
#               KillMode=mixed

# 4. Register and start the service
sudo chown -R splunk: /opt/splunk/splunk-edge
sudo cp /opt/splunk/splunk-edge/etc/splunk-edge.service /etc/systemd/system
sudo systemctl daemon-reload
sudo systemctl enable splunk-edge
sudo systemctl start splunk-edge
sudo systemctl status splunk-edge.service   # look for: Active: active (running)`)}
        <a class="btn btn-primary" href="#install">${I('terminal')} Practice this in the install simulator</a>
        <h3>4. Confirm the instance is Healthy</h3>
        <p>Go back to the <b>Edge Processors</b> page. The instance should show the <b>Healthy</b> status within about a minute.</p>
        <h3>5. Point the data sources at it</h3>
        <p><b>Forwarders:</b> add the instances to <span class="en">outputs.conf</span>. Use a DNS record that points to all instances, so you can replace instances without touching each forwarder. (Copy the exact wording from <b>Configure data sources</b> in the UI.)</p>
        ${code(`# outputs.conf (general example)
[tcpout]
defaultGroup = edge_processors

[tcpout:edge_processors]
server = ep1.corp.local:9997, ep2.corp.local:9997`)}
        <p><b>HEC clients:</b> to spread load across several instances, put a load balancer in front of them and point the clients at it.</p>
        <h3>6. Create a pipeline and apply it</h3>
        <p>That is the next module. Without an applied pipeline, data goes to the default destination (or is dropped, if there is none).</p>
        <h3>Scaling out</h3>
        <p>Install another instance on a different server the same way, and add it to the forwarders' server list or to the load balancer.</p>`,
      quiz: [
        { q: 'Why should you set a default destination?', o: ['So pipelines run faster', 'So data that no pipeline picks up is not dropped', 'Because you cannot install without it', 'To save disk space'], a: 1, e: 'Without a default destination, data that did not enter any pipeline is dropped.' },
        { q: 'What do you do with the nohup line when installing with systemd?', o: ['Run it first', 'Delete it and run the rest of the commands', 'Run it with sudo', 'Move it into the service file'], a: 1, e: 'systemd will start the process, so you do not run it manually in the background.' },
        { q: 'How do you confirm the installation succeeded?', o: ['Wait a day', 'Check that the instance shows Healthy on the Edge Processors page', 'Run ping', 'Check the license'], a: 1, e: 'After about a minute the instance should show as Healthy. You can also check systemctl status.' }
      ]
    },
    // ------------------------------------------------------------------ M5
    {
      id: 'm5', icon: 'pipeline', time: 14,
      title: 'Pipelines and SPL2',
      lead: 'Pipeline structure, partitions, templates, and the commands you actually use.',
      html: `
        <h3>The structure of every pipeline</h3>
        ${code(`$pipeline = | from $source | <processing commands> | into $destination;`)}
        <div class="table-wrap"><table>
          <thead><tr><th>Part</th><th>Required?</th><th>What it is</th></tr></thead>
          <tbody>
            <tr><td class="en">$pipeline</td><td>Yes</td><td>Marks this as a pipeline and not a search query</td></tr>
            <tr><td class="en">from $source</td><td>Yes</td><td>The data the pipeline processes: the part that passed the partition</td></tr>
            <tr><td>Processing commands</td><td>No</td><td>One or more commands, separated by <span class="en">|</span>. Without commands, data goes to the destination as is</td></tr>
            <tr><td class="en">into $destination</td><td>Yes</td><td>Sends to the destination you pick in the pipeline builder</td></tr>
          </tbody>
        </table></div>
        <h3>Partition: which data the pipeline receives</h3>
        <p>Every pipeline defines a <b>partition</b>, a condition that decides which part of the data it processes. Usually it is by <span class="en">sourcetype</span>, with <b>Include</b> (only what matches) or <b>Exclude</b> (everything except what matches).</p>
        ${tip('Example: a partition of <span class="en">Include sourcetype = cisco:asa</span> means the pipeline sees only Cisco ASA events. Everything else goes to another pipeline, to the default destination, or is dropped.', 'info')}
        <h3>Creating a pipeline in the UI</h3>
        <ol class="steps">
          <li><b>Pipelines</b> and then <b>New pipeline</b>: a blank pipeline or a template.</li>
          <li>Define the partition.</li>
          <li>Enter <b>sample data</b>, real examples in the same format, to see a preview.</li>
          <li>Choose a destination. For a Splunk destination you can also choose an index.</li>
          <li>Add actions, through the UI or directly in the SPL2 editor. The <b>Preview</b> button shows what happens to each event.</li>
          <li><b>Save pipeline</b>, then on the pipelines page <b>Apply/Remove</b>: choose which Edge Processors to apply it to.</li>
          <li>Confirm the Edge Processors return to Healthy and the pipeline is marked as applied.</li>
        </ol>
        ${tip('<b>Templates:</b> ready-made Splunk pipelines by source and use case, including sample data. A great starting point, and a good way to learn SPL2.', 'good')}
        <h3>Video: building a real filtering pipeline</h3>
        <p>Splunk demonstrates receiving Kubernetes data over HEC and a pipeline that filters noisy events.</p>
        ${yt('tiQCiAMLbGQ', 'Splunk Edge Processor: Filtering Kubernetes Data to Remove Events', 5)}
        <h3>The commands</h3>
        <p>Edge Processor supports only a <b>subset</b> of SPL2 (the <span class="en">edgeProcessor</span> profile). The most common:</p>
        <div class="cmd-grid">
          <div><code>where</code><span>Filters: keeps only events that match a condition</span></div>
          <div><code>eval</code><span>Creates or changes a field. Includes masking with <span class="en">replace()</span>, and setting <span class="en">index</span></span></div>
          <div><code>rex</code><span>Extracts fields with a regular expression and named groups <span class="en">(?&lt;name&gt;...)</span></span></div>
          <div><code>fields</code><span>Keeps (<span class="en">fields +</span>) or removes (<span class="en">fields -</span>) fields</span></div>
          <div><code>rename</code><span>Renames a field: <span class="en">rename a AS b</span></span></div>
          <div><code>route</code><span>Sends <b>some</b> of the events down another path (requires an import)</span></div>
          <div><code>thru</code><span>Sends a <b>full copy</b> down an extra path, and the original continues</span></div>
          <div><code>branch</code><span>Splits into two or more paths, each receiving a full copy</span></div>
          <div><code>lookup</code><span>Enrichment from a table (you need to import a dataset)</span></div>
          <div><code>ocsf</code><span>Converts <span class="en">_raw</span> to the OCSF format</span></div>
          <div><code>spath / flatten / expand / mvexpand</code><span>Working with JSON and multivalue fields</span></div>
          <div><code>stats / decrypt / replace</code><span>Aggregations, decrypting encrypted fields, replacing values</span></div>
        </div>
        <h3>route, thru, branch: the difference in one picture</h3>
        <div class="visual" id="viz-routing"></div>
        ${code(`import route from /splunk.ingest.commands;

$pipeline = | from $source
| route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination2 ]
| into $destination;`)}
        <h3>A few rules that save headaches</h3>
        <ul>
          <li><b>Regular expressions:</b> since June 2025 all pipelines use <b>PCRE2</b>. RE2 is no longer supported.</li>
          <li><b>Unusual names:</b> a field or dataset name that starts with a character other than a letter or underscore, or contains characters such as a hyphen, is written in single quotes, for example <span class="en">'my-field'</span>.</li>
          <li><b>_time for HEC and S3 destinations:</b> when data arrives without a timestamp (for example HEC raw, or non-standard syslog), the timestamp is 0. Set it in the pipeline with <span class="en">eval _time = strptime(...)</span>.</li>
          <li><b>Do not touch _time</b> when data comes from a heavy forwarder, or you will overwrite the timestamp it set.</li>
          <li><b>The destination index</b> is decided by an order of precedence. The safe way is <span class="en">eval index="..."</span> in the pipeline.</li>
        </ul>
        <a class="btn btn-primary" href="#sim">${I('flask')} Try it in the pipeline simulator</a>`,
      quiz: [
        { q: 'What must appear in every pipeline?', o: ['where and eval', 'from $source and into $destination', 'route', 'stats'], a: 1, e: 'from and into are required. Processing commands are optional.' },
        { q: 'You want to send a full copy of all data to S3, and keep processing the original. Which command?', o: ['route', 'thru', 'where', 'fields'], a: 1, e: 'thru sends a full copy down an extra path, and the original data continues in the pipeline.' },
        { q: 'What do you need to add to use route?', o: ['Nothing', 'The line import route from /splunk.ingest.commands', 'An extra license', 'A branch before it'], a: 1, e: 'The pipeline builder adds the import line automatically when you add route from the UI.' },
        { q: 'Which regular expression syntax do pipelines use today?', o: ['RE2', 'POSIX', 'PCRE2', 'JavaScript'], a: 2, e: 'Since June 2025 all pipelines must use PCRE2.' }
      ]
    },
    // ------------------------------------------------------------------ M6
    {
      id: 'm6', icon: 'toolbox', time: 10,
      title: 'Field-tested recipes',
      lead: 'Ready-made examples for real customer problems. You can run each one in the simulator.',
      html: `<div id="recipes"></div>`,
      quiz: [
        { q: 'A customer wants to save on licensing. What is the most direct recipe?', o: ['Add more indexers', 'Filter DEBUG events and unneeded fields in a pipeline', 'Send everything twice', 'Turn off the forwarders'], a: 1, e: 'Less volume entering the index means lower cost.' },
        { q: 'How do you mask credit card numbers in _raw?', o: ['fields - _raw', 'eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>")', 'where card != null', 'rename card AS x'], a: 1, e: 'replace inside eval swaps the numbers for fixed text, and the rest of the event stays.' },
        { q: 'You want to keep an IP address without exposing it, but still know it is the same address. What do you do?', o: ['Delete the field', 'Compute a hash of it, for example sha256(ip)', 'Convert it to uppercase', 'Send it to S3'], a: 1, e: 'The same input always gives the same hash, so you can link events without exposing the address.' }
      ]
    },
    // ------------------------------------------------------------------ M7
    {
      id: 'm7', icon: 'pulse', time: 10,
      title: 'Monitoring and troubleshooting',
      lead: 'Statuses, logs, the diagnostic tool, and the most common problems.',
      html: `
        <h3>Instance statuses</h3>
        <div class="cards-3">
          <div class="mini status-ok"><b>${I('dot', 'ok')} Healthy</b><span>All good. Receiving and sending data.</span></div>
          <div class="mini status-warn"><b>${I('dot', 'warn')} Warning</b><span>CPU or memory usage above the threshold. An 80% threshold is recommended.</span></div>
          <div class="mini status-bad"><b>${I('dot', 'bad')} Disconnected</b><span>The service lost contact: the server is down, or communication is blocked.</span></div>
        </div>
        <h3>Where the logs are</h3>
        ${code(`<install_directory>/var/log/supervisor.log   # install, connection to the service, updates
<install_directory>/var/log/edge.log         # data processing, TLS, input and output`)}
        <h3>The edge_diagnostic tool</h3>
        <p>Produces a diagnostic file that you attach to a Splunk support case:</p>
        ${code(`curl -o 'edge-diagnostic-linux.tar.gz' 'https://beam.scs.splunk.com/acies/diagnostic/edge-diagnostic-linux.tar.gz'
tar -xf edge-diagnostic-linux.tar.gz -C <install_directory>
cd <install_directory>
# run edge_diagnostic. Output: edge-diag-<host_name>-<timestamp>.tar.gz
# -out for a different file name, -verbose for more detail`)}
        <h3>Common problems</h3>
        <div class="table-wrap"><table>
          <thead><tr><th>What you see</th><th>Cause</th><th>What to do</th></tr></thead>
          <tbody>
            <tr><td><span class="en">401 Unauthorized</span> during install (supervisor.log: token refresh failed)</td><td>The install token is valid for only 5 minutes. The server clock is wrong, so the token expires early</td><td>Synchronize the clock with NTP and install again</td></tr>
            <tr><td><span class="en">certificate has expired</span></td><td>Old CA certificates in the operating system</td><td>Update the CA certificates, or move to a newer OS version</td></tr>
            <tr><td>Instance went from Healthy to Disconnected</td><td>The server is down, or communication with the service is blocked</td><td>Check the server is up, the firewall and supervisor.log</td></tr>
            <tr><td>Instance in Warning</td><td>CPU or memory above the threshold</td><td>Check the CPU threshold and Memory threshold (80% recommended), add instances or memory</td></tr>
            <tr><td><span class="en">tls: private key does not match public key</span></td><td>The uploaded key and certificate are not a pair</td><td>Upload a matching pair. A passwordless key in PKCS#8 format is recommended</td></tr>
            <tr><td>Data does not reach the destination</td><td>The partition does not catch the sourcetype, and there is no default destination</td><td>Check the partition and pipeline with sample data, and set a default destination</td></tr>
            <tr><td>Events dated 1970 in S3 or HEC</td><td>No timestamp was set (HEC raw, or non-standard syslog)</td><td>Add <span class="en">eval _time = strptime(...)</span> to the pipeline</td></tr>
          </tbody>
        </table></div>
        ${tip('<b>An instance deleted without the uninstall command</b> stays in the list as Disconnected. The fix: install it again, then remove it with the Uninstall command shown in the UI.', 'info')}
        <h3>Exercise: what is the problem?</h3>
        <div id="troubleshoot"></div>`,
      quiz: [
        { q: 'Where do you look first when the installation fails?', o: ['edge.log', 'supervisor.log', 'outputs.conf', 'A Splunk dashboard'], a: 1, e: 'The supervisor is responsible for installation and the connection to the service.' },
        { q: 'An instance moved to Warning. What is the likely cause?', o: ['An unsynchronized clock', 'CPU or memory usage above the threshold', 'An expired certificate', 'No default destination'], a: 1, e: 'Warning is about resources. Check thresholds and add capacity.' },
        { q: 'What is edge_diagnostic for?', o: ['Installation', 'Producing a diagnostic file for Splunk support', 'Deleting an instance', 'Upgrading'], a: 1, e: 'It gathers logs and instance information into one file that you attach to the case.' }
      ]
    }
  ];

  const VIDEOS = [
    { id: '9NWshYKG2Oc', title: 'Splunk Data Management Pipeline Builder: Edge Processor Overview', mins: 2, about: 'A short overview: why Edge Processor and what it does.' },
    { id: 'CvTRT7HOJvw', title: 'How to Setup Edge Processor in Splunk Enterprise', mins: 6, about: 'Setting up the control plane in Splunk Enterprise and installing an instance.' },
    { id: 'tiQCiAMLbGQ', title: 'Splunk Edge Processor: Filtering Kubernetes Data to Remove Events', mins: 5, about: 'Receiving data over HEC and a pipeline that filters noisy events.' }
  ];
  const GET = {
    title: 'How to get Edge Processor',
    lead: 'Where to activate it in Splunk Cloud and Splunk Enterprise, what you need, and what it costs.',
    html: `
      <div class="cards-2">
        <div class="mini"><b>${I('cloud')} Splunk Cloud Platform</b><span>Activated from Data Management. Management in the Splunk cloud, processing in your network.</span></div>
        <div class="mini"><b>${I('server')} Splunk Enterprise 10.0 and later</b><span>You set up a data management control plane in your deployment. Works in air-gapped environments too.</span></div>
      </div>
      <h3>Splunk Cloud Platform</h3>
      <ol class="steps">
        <li><b>Requirements:</b> Splunk Cloud Platform version 9.0.2209 or later, and a user with the <span class="en">admin_all_objects</span> capability.</li>
        <li><b>Check whether you already have access:</b> sign in to Splunk Cloud, open <b>Settings</b> and choose <b>Data Management</b>.</li>
        <li><b>If you see a Data Management processing button:</b> you have access. The button takes you to your tenant. The tenant name matches the stack name: if your address is <span class="en">buttercupgames.splunkcloud.com</span>, the tenant is <span class="en">buttercupgames</span>.</li>
        <li><b>If you see a Request Data Management processing button:</b> you do not have access yet. The button takes you to the Splunk Adoption Hubs, where you request activation. You can also open a case in the Splunk support portal or contact your Splunk account team.</li>
        <li><b>After activation</b> you receive an email confirming the tenant. Complete the <b>first-time setup</b>: in Splunk Cloud, create a service account with a role that can access the internal indexes, and use it to connect the tenant to the deployment. This lets the service store and show the logs and metrics of your Edge Processors.</li>
      </ol>
      <h3>Splunk Enterprise</h3>
      <ol class="steps">
        <li><b>Version:</b> Edge Processor for Splunk Enterprise arrived in version 10.0. The Edge Processor runtime ships with the installation.</li>
        <li><b>Control plane:</b> set up a <span class="en">data management control plane</span> on a machine running Splunk Enterprise 10.0 or later. Splunk recommends a dedicated machine and instance, but you can also co-locate it with other management components or use a standalone instance.</li>
        <li><b>You do not have to upgrade everything:</b> one machine running 10.0 for the control plane is enough. Forwarders from version 8.2 are supported.</li>
        <li><b>Then</b> continue as in Cloud: destination, Edge Processor, instance installation and pipeline. See module 4.</li>
      </ol>
      <h3>Cost and exceptions</h3>
      ${tip('<b>Cost:</b> according to Splunk, all current Edge Processor features are available at no extra charge to Splunk Cloud and Splunk Enterprise customers. You pay for the servers that run the instances.', 'good')}
      ${tip(I('alert') + ' <b>Exceptions:</b> some environments do not have the solution, for example Splunk Cloud subscriptions at the FedRAMP Moderate or DoD IL5 level, and Splunk Enterprise running in FIPS mode. Before promising a customer, check their environment against the documentation and with Splunk.', 'warn')}
      <h3>Official Splunk videos</h3>
      <p class="muted">From the official Splunk YouTube channel.</p>
      <div id="videos"></div>
      <h3>Official links</h3>
      <ul>
        <li><a href="https://help.splunk.com/en/splunk-cloud-platform/process-data-at-the-edge/use-edge-processors-for-splunk-cloud-platform/getting-started/first-time-setup-instructions-for-the-edge-processor-solution" target="_blank" rel="noopener" dir="ltr">First-time setup (Splunk Cloud)</a></li>
        <li><a href="https://help.splunk.com/en/data-management/process-data-at-the-edge/use-edge-processors-for-splunk-enterprise/10.4/getting-started/set-up-a-data-management-control-plane" target="_blank" rel="noopener" dir="ltr">Set up a data management control plane (Splunk Enterprise)</a></li>
        <li><a href="https://lantern.splunk.com/Splunk_Platform/Getting_Started/Configuring_and_deploying_Splunk_Edge_Processor" target="_blank" rel="noopener" dir="ltr">Configuring and deploying Edge Processor (Splunk Lantern)</a></li>
      </ul>`
  };

  const RT = {
    r1: ['Noise filter: no DEBUG', 'The fastest way to cut volume and cost.'],
    r2: ['Mask credit cards (PCI)', 'The example from the Splunk docs: extract the payment type, keep only credit cards, and mask the number.'],
    r3: ['Route the firewall to its own index', 'Cisco ASA events go to the network team index, and everything else continues as usual.'],
    r4: ['Full copy to an S3 archive', 'Keep everything cheaply for the long term, and send only what matters to Splunk.'],
    r5: ['Hash IP addresses (privacy)', 'You can still link events from the same user, without exposing the address.'],
    r6: ['Two destinations, two treatments (branch)', 'A full version for the security team, and a masked version for S3.']
  };
  const RECIPES = HE.RECIPES.map(r => Object.assign({}, r, { title: RT[r.id][0], why: RT[r.id][1] }));

  const DL = { app: 'Application logs', payments: 'Store transactions (from the docs)', web: 'Web server logs', mixed: 'Mix: firewall, web and Windows' };
  const DATASETS = {};
  for (const k in HE.DATASETS) DATASETS[k] = { label: DL[k], events: HE.DATASETS[k].events };

  const DESTINATIONS = {
    $destination: { label: 'Splunk Cloud (S2S)', icon: 'database', note: 'Index from the index field, otherwise main' },
    $destination2: { label: 'Amazon S3 · archive', icon: 'bucket', note: 'Cheap long-term storage' },
    $destination3: { label: 'Splunk HEC · security', icon: 'shield', note: 'SOC environment' }
  };

  const CT = {
    c1: ['Get rid of DEBUG', 'Send only non-DEBUG events to <b>$destination</b>.', 'Use where with NOT match(_raw, /DEBUG/)'],
    c2: ['Mask credit cards', 'Send <b>all</b> transactions to <b>$destination</b>, but with no visible card number (16 digits). Replace it with <span class="en">&lt;redacted&gt;</span>.', 'eval _raw = replace(_raw, /[1-5][0-9]{15}/, "<redacted>")'],
    c3: ['Extract the status code and keep only errors', 'Extract the HTTP code into a field named <b>status</b>, and send only requests with code 400 or higher to <b>$destination</b>.', 'rex field=_raw /" (?<status>\\d{3}) / and then where tonumber(status) >= 400'],
    c4: ['Full archive, lean Splunk', 'Send a <b>full copy</b> of all 4 events to S3 (<b>$destination2</b>), and only the errors (400 and up) to Splunk (<b>$destination</b>).', 'thru [ | into $destination2 ] at the start of the pipeline, then rex and where'],
    c5: ['Route the firewall', '<span class="en">cisco:asa</span> events must reach <b>$destination</b> with <span class="en">index="netfw"</span>. Everything else continues to <b>$destination</b> with no index change.', 'You need import route from /splunk.ingest.commands; then route sourcetype == "cisco:asa", [ | eval index="netfw" | into $destination ]'],
    c6: ['Security gets everything, S3 gets it masked', 'Using <b>branch</b>: a full copy to <b>$destination3</b> with <span class="en">index="security"</span>, and a <b>masked</b> copy (no card numbers) to <b>$destination2</b>.', 'branch [ | eval index="security" | into $destination3 ], [ | eval _raw = replace(...) | into $destination2 ];']
  };
  const CHALLENGES = HE.CHALLENGES.map(c => Object.assign({}, c, { title: CT[c.id][0], goal: CT[c.id][1], hint: CT[c.id][2] }));

  const SAY = {
    happy: [
      'First, check that the clock is synchronized (without it the install fails with 401).',
      'Create a dedicated group.',
      'Create a user whose home folder is the installation folder.',
      'Switch to the splunk user.',
      'Go to the installation folder.',
      'Paste the install commands you copied from the UI, <b>without</b> the nohup line. (In the simulator: type paste)',
      'Check the service file before registering it.',
      'Go back to the user with sudo.',
      'Give the splunk user ownership of the folder.',
      'Copy the service file into systemd.',
      'Reload the systemd configuration.',
      'Enable automatic start on boot.',
      'Start the service.',
      'Check that it is running. Look for Active: active (running).'
    ],
    broken: [
      'Failure scenario: you installed, but the instance does not appear in the UI. Look at the supervisor log.',
      'A 401 during install almost always means a wrong clock. Check the clock.',
      'The clock is not synchronized and NTP is off. Turn on NTP sync.',
      'Confirm the clock is synchronized now.',
      'The token is valid for only 5 minutes, so copy <b>new</b> install commands from the UI and install again. (In the simulator: type paste)',
      'Restart the service.',
      'Check the log again.'
    ]
  };
  const INSTALL = {};
  for (const k of ['happy', 'broken']) INSTALL[k] = HE.INSTALL[k].map((s, i) => Object.assign({}, s, { say: SAY[k][i] }));

  const TROUBLE = [
    { s: 'You install a new instance and the install fails. supervisor.log shows: token refresh failed ... 401 Unauthorized', o: ['Port 9997 is blocked', 'The server clock is not synchronized', 'There is no default destination', 'The pipeline is wrong'], a: 1, e: 'The token is valid for 5 minutes. A wrong clock makes it expire immediately. Sync with NTP and install again with new commands.' },
    { s: 'In S3, all events that came from HEC raw are dated 1970.', o: ['The disk is full', 'No timestamp was set, so it is 0', 'The certificate expired', 'The supervisor crashed'], a: 1, e: 'With HEC raw and no time parameter, the time is 0. Set _time in the pipeline with strptime.' },
    { s: 'You set up a pipeline with a partition on sourcetype=cisco:asa. Windows events sent to the same Edge Processor disappeared.', o: ['Windows is not supported', 'No pipeline takes them and there is no default destination, so they are dropped', 'You need rex', 'You need branch'], a: 1, e: 'Data that no pipeline picks up goes to the default destination, and if there is none, it is dropped.' },
    { s: 'edge.log shows: tls: private key does not match public key', o: ['The clock is wrong', 'The uploaded key and certificate are not a pair', 'The port is taken', 'Not enough memory'], a: 1, e: 'Upload a key and certificate from the same pair. A passwordless key in PKCS#8 format is recommended.' },
    { s: 'The instance was Healthy for a week, and this morning it is Disconnected. Nobody changed any settings.', o: ['You need to write a new pipeline', 'The server is down, or communication with the service is blocked', 'The license ran out', 'The sourcetype changed'], a: 1, e: 'Check the server is up, the firewall (443 to the service) and supervisor.log.' }
  ];

  const GLOSSARY = [
    ['Edge Processor service', 'The service that manages everything: Edge Processors, destinations, source types and pipelines. On Cloud it is a Splunk service (tenant); on Enterprise it is a control plane in your environment.'],
    ['Tenant', 'Your cloud environment in the service. Connected to your Splunk Cloud deployment and uses the same users.'],
    ['Edge Processor', 'A definition of a group of instances that receive the same data and run the same pipelines.'],
    ['Instance', 'The processing software running on your Linux server. One per server.'],
    ['Supervisor', 'A process next to each instance. Gets updates, sends telemetry and keeps the connection to the service.'],
    ['Pipeline', 'Processing instructions in SPL2: what to process, how, and where to send it.'],
    ['Partition', 'The condition that decides which data a pipeline receives, usually by sourcetype (Include or Exclude).'],
    ['Default destination', 'A destination for data that no pipeline picks up. Without it, that data is dropped.'],
    ['Source type', 'Decides how a data stream is broken into events. Pipelines only receive events that have a sourcetype.'],
    ['S2S', 'Splunk-to-Splunk: the Splunk TCP protocol. Default port 9997.'],
    ['HEC', 'HTTP Event Collector: receiving and sending over HTTP with a token. Default port 8088.'],
    ['route', 'Sends some events (by condition) down another path. Requires an import.'],
    ['thru', 'Sends a full copy down an extra path, and the original continues in the pipeline.'],
    ['branch', 'Splits into two or more paths. Each path gets a full copy and ends with into.'],
    ['PCRE2', 'The regular expression syntax in pipelines (since June 2025, replacing RE2).'],
    ['OCSF', 'Open Cybersecurity Schema Framework: a common standard for security data. The ocsf command converts to it.'],
    ['edge_diagnostic', 'A tool that produces a diagnostic file for an instance, to attach to a support case.'],
    ['Storage size', 'The on-disk queue size per destination (version 1.11 and later, default 5 GB). Keeps data when a destination is unavailable.']
  ];

  const EXAM = [
    ...MODULES.flatMap(m => m.quiz.map(q => Object.assign({ m: m.id }, q))),
    { q: 'Which port receives data from forwarders by default?', o: ['8088', '9997', '443', '514'], a: 1, e: 'S2S from forwarders: 9997. HEC: 8088.' },
    { q: 'What is the difference between route and thru?', o: ['There is no difference', 'route sends only some events, thru sends a full copy', 'thru requires an import', 'route only works with S3'], a: 1, e: 'route filters by condition, thru duplicates everything.' },
    { q: 'How long is the installation token valid?', o: ['5 minutes', 'An hour', 'A day', 'Unlimited'], a: 0, e: 'That is why the clock must be right, and why you install right after copying.' },
    { q: 'You need to send over S2S to Splunk Cloud from an Edge Processor, to a destination not connected to the service. What is required?', o: ['Nothing', 'mTLS', 'VPN', 'A HEC token'], a: 1, e: 'Splunk Cloud indexers always require mTLS over S2S.' },
    { q: 'How do you add capacity to an Edge Processor?', o: ['Install a second instance on the same server', 'Install another instance on a different server and add it to the forwarders or load balancer', 'Upgrade the license', 'Add a pipeline'], a: 1, e: 'One instance per server. Scale out.' },
    { q: 'Where is the on-disk queue stored (version 1.11 and later)?', o: ['/tmp', '/splunk-edge/var/data', '/var/log', '/etc/splunk'], a: 1, e: 'Its size is set by Storage size, per destination.' }
  ];

  return { lang: 'en', MODULES, GET, VIDEOS, RECIPES, DATASETS, DESTINATIONS, CHALLENGES, INSTALL, TROUBLE, GLOSSARY, EXAM, code, tip };
})();
