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

// Idea box: builds an email to support@brackle.dev in the visitor's own email app. Nothing is sent from this page.
(function () {
  var box = document.querySelector('[data-idea]');
  if (!box) return;
  var EMAIL = 'support@brackle.dev';
  var form = box.querySelector('[data-idea-form]'), done = box.querySelector('[data-idea-done]');
  var text = box.querySelector('#idea-text'), mail = box.querySelector('#idea-mail');
  var count = box.querySelector('[data-idea-count]'), error = box.querySelector('[data-idea-error]');
  var tools = box.querySelectorAll('[data-idea-tool] button'), last = '';

  tools.forEach(function (b) {
    b.addEventListener('click', function () { tools.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
  });
  text.addEventListener('input', function () { count.textContent = text.value.length; error.textContent = ''; });
  box.querySelectorAll('[data-example]').forEach(function (b) {
    b.addEventListener('click', function () { text.value = b.getAttribute('data-example'); count.textContent = text.value.length; error.textContent = ''; text.focus(); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tool = (box.querySelector('[data-idea-tool] [aria-pressed="true"]') || {}).textContent || 'Not said';
    var idea = text.value.trim(), reply = mail.value.trim();
    if (idea.length < 10) { error.textContent = 'Please describe the problem in a few words first.'; text.focus(); return; }
    if (reply && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply)) { error.textContent = "That email address doesn't look right. You can also leave it empty."; mail.focus(); return; }
    last = 'Where: ' + tool + '\n\n' + idea + (reply ? '\n\nReply to: ' + reply : '');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('App idea: ' + tool) + '&body=' + encodeURIComponent(last);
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
