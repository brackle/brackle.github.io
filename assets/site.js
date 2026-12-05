// Light / dark theme toggle. The site opens in the light theme; a visitor who picks dark keeps it.
// The choice is kept in this browser only (localStorage); it is never sent anywhere.
(function () {
  var root = document.documentElement;

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function label(button) {
    var next = current() === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    button.setAttribute('title', 'Switch to ' + next + ' theme');
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
    label(button);
    button.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode: the choice lasts for this page only */ }
      label(button);
    });
  });
})();

// Work with us: an idea (free) or custom work (paid). Builds an email to support@brackle.dev in the visitor's
// own email app. Nothing is sent from this page.
(function () {
  var box = document.querySelector('[data-idea]');
  if (!box) return;
  var EMAIL = 'support@brackle.dev';
  var MODES = {
    idea: { label: 'What would you like to be easier?', placeholder: 'For example: every Friday I copy the status table from 12 project pages into one report by hand.',
      hint: "optional, only if you'd like a reply", submit: 'Send idea', subject: 'App idea: ', mailRequired: false, examples: true },
    custom: { label: 'What do you need built?', placeholder: 'For example: a script that moves pages between spaces every month, or a small Jira app for our team.',
      hint: 'needed, so we can reply with questions and a price', submit: 'Ask about custom work', subject: 'Custom work: ', mailRequired: true, examples: false }
  };
  var mode = 'idea', last = '';
  var form = box.querySelector('[data-idea-form]'), done = box.querySelector('[data-idea-done]');
  var text = box.querySelector('#idea-text'), mail = box.querySelector('#idea-mail');
  var count = box.querySelector('[data-idea-count]'), error = box.querySelector('[data-idea-error]');
  var tools = box.querySelectorAll('[data-idea-tool] button'), modes = box.querySelectorAll('[data-mode]');

  function setMode(m) {
    mode = m; var c = MODES[m];
    modes.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m ? 'true' : 'false'); });
    box.querySelectorAll('[data-steps]').forEach(function (l) { l.hidden = l.getAttribute('data-steps') !== m; });
    box.querySelector('[data-text-label]').textContent = c.label;
    text.placeholder = c.placeholder;
    box.querySelector('[data-mail-hint]').textContent = c.hint;
    box.querySelector('[data-submit-label]').textContent = c.submit;
    box.querySelector('[data-examples]').hidden = !c.examples;
    mail.required = c.mailRequired;
    error.textContent = '';
  }
  modes.forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  function fromHash() { if (location.hash === '#custom') setMode('custom'); else if (location.hash === '#ideas') setMode('idea'); }
  window.addEventListener('hashchange', fromHash); fromHash();

  tools.forEach(function (b) {
    b.addEventListener('click', function () { tools.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
  });
  text.addEventListener('input', function () { count.textContent = text.value.length; error.textContent = ''; });
  box.querySelectorAll('[data-example]').forEach(function (b) {
    b.addEventListener('click', function () { text.value = b.getAttribute('data-example'); count.textContent = text.value.length; error.textContent = ''; text.focus(); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = MODES[mode];
    var tool = (box.querySelector('[data-idea-tool] [aria-pressed="true"]') || {}).textContent || 'Not said';
    var body = text.value.trim(), reply = mail.value.trim();
    if (body.length < 10) { error.textContent = 'Please describe it in a few words first.'; text.focus(); return; }
    if (c.mailRequired && !reply) { error.textContent = 'Please add your email, so we can reply with questions and a price.'; mail.focus(); return; }
    if (reply && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply)) { error.textContent = "That email address doesn't look right."; mail.focus(); return; }
    last = (mode === 'custom' ? 'Request: custom work (paid)\n' : 'Request: app idea\n') + 'Where: ' + tool + '\n\n' + body + (reply ? '\n\nReply to: ' + reply : '');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(c.subject + tool) + '&body=' + encodeURIComponent(last);
    form.hidden = true; done.hidden = false;
  });

  box.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var value = b.getAttribute('data-copy') === 'email' ? EMAIL : last, label = b.textContent;
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = label; }, 1500); });
    });
  });
  box.querySelector('[data-idea-reset]').addEventListener('click', function () {
    text.value = ''; count.textContent = '0'; form.hidden = false; done.hidden = true; text.focus();
  });
})();

// Live demo: shows what Table Exporter would make from a sample table. Made-up data, built in the browser.
(function () {
  var demo = document.querySelector('[data-demo]');
  if (!demo) return;
  var rows = [['Task', 'Owner', 'Status', 'Due'], ['New homepage', 'Priya Shah', 'DONE', '2026-12-02'],
    ['Pricing page', 'Maria Lopez', 'IN PROGRESS', '2026-12-10'], ['Blog migration', 'Tom Becker', 'AT RISK', '2026-12-12']];
  var lz = { 'DONE': 'lz-done', 'IN PROGRESS': 'lz-prog', 'AT RISK': 'lz-risk' };
  var csv = rows.map(function (r) { return r.map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
  var json = JSON.stringify(rows.slice(1).map(function (r) { var o = {}; rows[0].forEach(function (h, i) { o[h] = r[i]; }); return o; }), null, 2);
  var out = demo.querySelector('[data-demo-out]'), note = demo.querySelector('[data-demo-note]'), dl = demo.querySelector('[data-demo-download]');
  var tabs = demo.querySelectorAll('[data-format]'), format = 'xlsx';
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  function render() {
    if (format === 'xlsx') {
      out.innerHTML = '<div class="xl-wrap"><table class="xl"><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>' + rows.map(function (r, i) {
        return '<tr><th>' + (i + 1) + '</th>' + r.map(function (c, j) { return '<td>' + (i && j === 2 ? '<span class="lozenge ' + lz[c] + '">' + esc(c) + '</span>' : esc(c)) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table></div>';
      note.textContent = 'Statuses keep their colours, and dates stay real dates.';
    } else {
      out.innerHTML = '<pre class="demo-out"></pre>';
      out.firstChild.textContent = format === 'csv' ? csv : json;
      note.textContent = format === 'csv' ? 'Plain text that opens anywhere.' : 'One object per row, for scripts and other tools.';
    }
    dl.hidden = format === 'xlsx';
    dl.textContent = 'Download sample ' + format.toUpperCase();
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      format = b.getAttribute('data-format');
      tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      render();
    });
  });
  dl.addEventListener('click', function () {
    var isJson = format === 'json', blob = new Blob([isJson ? json : csv], { type: isJson ? 'application/json' : 'text/csv' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sample-tasks.' + (isJson ? 'json' : 'csv');
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  render();
})();

// Help button: a link to our help center, in the corner of every page. It is a plain link: it loads nothing
// from other companies' servers and sets no cookies. The help center opens in a new tab.
(function () {
  if (document.querySelector('.help-fab')) return;
  var a = document.createElement('a');
  a.className = 'help-fab';
  a.href = 'https://brackle-support.atlassian.net/servicedesk/customer/portals';
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label', 'Help: open the Brackle help center (opens in a new tab)');
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 ' +
    '1.7-2.4 2.2-2.4 3.7"/><path d="M12 17h.01"/></svg><span>Help</span>';
  document.body.appendChild(a);
})();
