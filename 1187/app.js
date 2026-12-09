(function () {
  var F = window.FC, q = new URLSearchParams(location.search);
  var OPT = document.body.getAttribute('data-opt');
  var phone = q.has('phone'), state = q.get('state') || (OPT === 'c' ? 'menu' : 'dialog');
  if (phone) document.body.classList.add('phone');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- state ----------
  var S = { status: 'all', tagIds: ['t1', 't2'], match: 'any', listId: 'all_subscribers', format: 'one', step: 1, open: true,
    phase: 'form', ptab: 'excel', zsel: 0, menu: false, filters: false, toast: '', confirm: null, largeN: 0 };
  // list view's own filters (what the page shows before the dialog opens)
  var L = { status: '', tagIds: ['t1', 't2'], match: 'any' };
  if (OPT === 'a') S.status = 'subscribed';
  if (state === 'all') S.match = 'all';
  if (state === 'allstatus') S.status = 'all';
  if (state === 'zip') { S.format = 'zip'; S.tagIds = ['t1', 't2', 't3']; S.ptab = 'zip'; }
  if (state === 'empty') { S.status = 'bounced'; S.tagIds = ['t5', 't6']; S.match = 'all'; }
  if (state === 'large') { S.phase = 'large'; S.largeN = 12480; }
  if (state === 'cap') { S.phase = 'cap'; S.largeN = 63200; }
  if (state === 'ready') { S.phase = 'ready'; S.largeN = 12480; }
  if (state === 'error') S.phase = 'error';
  if (state === 'closed') S.open = false;
  if (state === 'step2') S.step = 2;
  if (OPT === 'b' && (state === 'zip' || state === 'large' || state === 'ready' || state === 'error')) S.step = 2;
  if (OPT === 'c') {
    S.open = false;
    L = { status: 'all', tagIds: S.tagIds.slice(), match: S.match };
    if (state === 'menu') S.menu = true;
    if (state === 'filters') S.filters = true;
    if (['confirm', 'all', 'zip', 'empty', 'large', 'ready', 'error'].indexOf(state) >= 0) { S.confirm = state === 'zip' ? 'zip' : 'view'; S.open = true; }
    if (state === 'empty') L = { status: 'bounced', tagIds: ['t5', 't6'], match: 'all' };
  }
  function cf() { return OPT === 'c' ? { status: L.status || 'subscribed', tagIds: L.tagIds, match: L.match, listId: S.listId } : S; }
  function zipMode() { return OPT === 'c' ? S.confirm === 'zip' : S.format === 'zip'; }

  // ---------- helpers ----------
  function cnt() { var c = F.count(cf()); if (S.largeN) c = { total: S.largeN, subscribed: 9720, unsubscribed: 1490, pending: 760, bounced: 510 }; return c; }
  function breakdown(c, f) {
    if (f.status !== 'all') return 'Only ' + F.STATUS_LABEL[f.status].toLowerCase() + ' contacts';
    return F.STATUSES.map(function (s) { return F.fmt(c[s]) + ' ' + s; }).join(' · ');
  }
  function tagsPhrase(f) {
    if (!f.tagIds.length) return 'all tags';
    var n = f.tagIds.map(F.tagName);
    if (n.length === 1) return 'tag ' + n[0];
    return (f.match === 'all' ? 'all of ' : 'any of ') + n.join(', ');
  }
  function fileName() { return 'contacts-export-' + F.TODAY + '.csv'; }
  function zipName() { return 'contacts-by-tag-' + F.TODAY + '.zip'; }
  function zipFiles() {
    var f = cf(), seen = {};
    return f.tagIds.map(function (id) {
      var base = F.slug(F.tagName(id)), name = base, k = 2;
      while (seen[name]) name = base + '-' + (k++);
      seen[name] = 1;
      return { id: id, tag: F.tagName(id), file: name + '_' + F.TODAY + '.csv', n: F.count(f, id).total };
    });
  }

  // ---------- page behind the dialog ----------
  function statusLabel(v) { return v === '' ? 'Subscribed (default)' : v === 'all' ? 'All statuses' : F.STATUS_LABEL[v]; }
  function page(inner) {
    var lf = OPT === 'c' ? L : L;
    var chips = '<span class="chip"><b>Status:</b> ' + esc(statusLabel(lf.status)) + '</span>';
    if (lf.tagIds.length) chips += '<span class="chip"><b>Tags:</b> ' + esc((lf.tagIds.length > 1 ? (lf.match === 'all' ? 'all of ' : 'any of ') : '') + lf.tagIds.map(F.tagName).join(', ')) + '</span>';
    var listCount = F.count({ status: lf.status || 'subscribed', tagIds: lf.tagIds, match: lf.match, listId: 'all_subscribers' }).total;
    var rows = F.sampleRows({ status: lf.status || 'subscribed', tagIds: lf.tagIds, match: lf.match }).slice(0, 6).map(function (c) {
      return '<tr><td><b style="font-weight:500">' + esc(c.first + ' ' + c.last) + '</b><div class="small muted">' + esc(c.email) + '</div></td><td>' + c.tags.map(function (t) { return '<span class="tg">' + esc(F.tagName(t)) + '</span>'; }).join('') + '</td><td><span class="st st-' + c.status + '">' + F.STATUS_LABEL[c.status] + '</span></td><td class="hidep">' + esc(c.city) + '</td><td class="hidep small muted">' + c.created.slice(0, 10) + '</td></tr>';
    }).join('');
    var exportBtn = OPT === 'c'
      ? '<span style="display:inline-flex"><button class="btn' + (S.menu ? ' hot' : '') + '" data-act="menu" style="border-radius:4px 0 0 4px">Export</button><button class="btn" data-act="menu" style="border-radius:0 4px 4px 0;border-left:0;padding:6px 8px" aria-label="Export options">▾</button></span>'
      : '<button class="btn' + (!S.open ? ' hot' : '') + '" data-act="open">Export</button>';
    var menu = OPT === 'c' && S.menu ? menuC() : '';
    var pop = OPT === 'c' && S.filters ? filtersC() : '';
    return '<div class="app"><nav class="rail"><div class="logo">Your Firm Name<small>Jane Advisor</small></div><div class="ri"><span class="ico">🏠</span>Dashboard</div><div class="ri"><span class="ico">📰</span>Content</div><div class="ri on"><span class="ico">✉</span>Email</div><div class="ri"><span class="ico">🔗</span>Social</div><div class="ri"><span class="ico">🌐</span>Website</div></nav>' +
      '<div class="col"><div class="mbar">☰ <span>Contacts</span><span class="av">JA</span></div><main class="main"><div class="crumb">Email campaigns › Contacts</div><h1 class="page">Contacts</h1>' +
      '<div class="tabs"><span class="on">Subscribers</span><span>Lists</span><span>Tags</span></div>' +
      '<div class="toolbar"><input class="search" placeholder="Search name or email"><div class="acts"><button class="btn hidep">Import CSV</button><button class="btn hidep">Paste contacts</button>' + exportBtn + '<button class="btn p">+ Add Contact</button>' + menu + '</div></div>' +
      '<div class="fbar"><button class="btn sm' + (S.filters ? ' hot' : '') + '" data-act="filters">☰ Filters <span class="chip g" style="padding:0 6px">2</span></button>' + chips + pop + '</div>' +
      '<div class="tblwrap"><table class="list"><thead><tr><th>Contact</th><th>Tags</th><th>Status</th><th class="hidep">City</th><th class="hidep">Added</th></tr></thead><tbody>' + rows + '</tbody></table><div class="pager">' + F.fmt(listCount) + ' contacts · Rows per page 25 · 1–25</div></div>' +
      '</main></div></div>' + inner;
  }

  // ---------- shared controls ----------
  function statusSeg() {
    var opts = OPT === 'a'
      ? F.STATUSES.map(function (s) { return [s, s === 'subscribed' ? 'Subscribed (default)' : F.STATUS_LABEL[s]]; }).concat([['all', 'All statuses']])
      : [['all', 'All statuses']].concat(F.STATUSES.map(function (s) { return [s, F.STATUS_LABEL[s]]; }));
    return '<div class="seg">' + opts.map(function (o) { return '<button data-status="' + o[0] + '" class="' + (S.status === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div class="hint">' + (S.status === 'all' ? '<b>All statuses</b> exports subscribed, unsubscribed, pending and bounced. The STATUS column shows which. <span class="new">new</span>' : (S.status === 'subscribed' ? 'Only subscribed contacts (default). Pick <b>All statuses</b> to also include unsubscribed, pending and bounced.' : 'Only ' + F.STATUS_LABEL[S.status].toLowerCase() + ' contacts. Pick All statuses to include everyone.')) + '</div>';
  }
  function tagPicker() {
    var h = '<div class="seg">' + F.TAGS.map(function (t) { var on = S.tagIds.indexOf(t.id) >= 0; return '<button data-tag="' + t.id + '" class="' + (on ? 'on' : '') + '">' + (on ? '<span class="ck">✓</span>' : '') + esc(t.name) + '</button>'; }).join('') + '</div>';
    h += '<div class="hint">' + (S.tagIds.length ? S.tagIds.length + ' picked · <a href="#" data-act="cleartags">Clear</a>' : 'No tag picked: exports contacts with any tag or none.') + '</div>';
    if (S.tagIds.length > 1) h += matchBox();
    return h;
  }
  function matchBox() {
    var dis = zipMode();
    return '<div class="match"' + (dis ? ' style="opacity:.55"' : '') + '><div class="small" style="font-weight:500;margin-bottom:2px">Contacts with <span class="new">new</span></div>' +
      '<label><input type="radio" name="m" data-match="any"' + (S.match === 'any' ? ' checked' : '') + (dis ? ' disabled' : '') + '> <span><b style="font-weight:500">Any</b> of these tags (default)<div class="why">Newsletter <i>or</i> Retirees. Same as today.</div></span></label>' +
      '<label><input type="radio" name="m" data-match="all"' + (S.match === 'all' ? ' checked' : '') + (dis ? ' disabled' : '') + '> <span><b style="font-weight:500">All</b> of these tags<div class="why">Only contacts tagged with every one picked.</div></span></label>' +
      (dis ? '<div class="hint">Doesn’t apply to one file per tag: each file has everyone with that tag.</div>' : '') + '</div>';
  }
  function countBox() {
    var f = cf(), c = cnt();
    if (zipMode()) {
      var files = zipFiles(), multi = F.multiTag(f);
      return '<div class="count"><b>' + files.length + ' files</b><span class="br">' + files.map(function (z) { return esc(z.tag) + ' ' + F.fmt(z.n); }).join(' · ') + '</span></div>';
    }
    if (!c.total) return '<div class="count zero"><b>0 contacts</b><span class="br">Nothing matches these choices.</span></div>';
    return '<div class="count"><b>' + F.fmt(c.total) + ' contacts</b><span class="br">' + breakdown(c, f) + '</span></div>';
  }
  function formatBox() {
    var noTags = !S.tagIds.length;
    var multi = F.multiTag(S);
    return '<div class="fmt">' +
      '<label class="' + (S.format === 'one' ? 'on' : '') + '"><input type="radio" name="fmt" data-fmt="one"' + (S.format === 'one' ? ' checked' : '') + '> <span><b style="font-weight:500">One CSV file</b><div class="small muted"><code>' + fileName() + '</code></div></span></label>' +
      '<label class="' + (S.format === 'zip' ? 'on' : '') + (noTags ? ' dis' : '') + '"><input type="radio" name="fmt" data-fmt="zip"' + (S.format === 'zip' ? ' checked' : '') + (noTags ? ' disabled' : '') + '> <span><b style="font-weight:500">One CSV per tag, in a .zip</b> <span class="new">new</span><div class="small muted">' + (noTags ? 'Pick at least one tag first.' : '<code>' + zipName() + '</code> with one file per picked tag, named <code>tag_' + F.TODAY + '.csv</code>') + '</div></span></label>' +
      (S.format === 'zip' && S.tagIds.length > 1 ? '<div class="info">A contact with two of these tags is in <b>both</b> files. ' + F.fmt(multi) + ' contacts appear in more than one file.</div>' : '') +
      '</div>';
  }
  function preview() {
    var f = cf(), h = '';
    if (zipMode()) {
      var files = zipFiles(), z = files[Math.min(S.zsel, files.length - 1)];
      h += '<div class="ptabs"><button class="' + (S.ptab === 'zip' ? 'on' : '') + '" data-ptab="zip">Zip contents</button><button class="' + (S.ptab === 'excel' ? 'on' : '') + '" data-ptab="excel">In Excel</button><button class="' + (S.ptab === 'raw' ? 'on' : '') + '" data-ptab="raw">Raw CSV</button></div>';
      if (S.ptab === 'zip') {
        h += '<div class="zip"><div class="zh"><span>🗜 <b style="font-weight:500" class="mono">' + zipName() + '</b></span><span class="muted">' + files.length + ' files</span></div>' +
          files.map(function (x, i) { return '<div class="zf' + (i === S.zsel ? ' on' : '') + '" data-zsel="' + i + '"><span class="mono">📄 ' + esc(x.file) + '</span><span class="muted">' + F.fmt(x.n) + ' rows</span></div>'; }).join('') + '</div>' +
          '<div class="hint">File names use the tag in lower case with spaces as dashes, then the date. Click a file to preview it.</div>';
        return h;
      }
      return h + table(F.sampleRows(f, z.id), 'Preview of <span class="mono">' + esc(z.file) + '</span>');
    }
    h += '<div class="ptabs"><button class="' + (S.ptab !== 'raw' ? 'on' : '') + '" data-ptab="excel">In Excel</button><button class="' + (S.ptab === 'raw' ? 'on' : '') + '" data-ptab="raw">Raw CSV</button></div>';
    return h + table(F.sampleRows(f), 'Preview of <span class="mono">' + fileName() + '</span>');
  }
  function table(rows, title) {
    var lead = '<div class="small muted" style="margin-bottom:5px">' + title + ' · sample rows, 8 of the file’s columns</div>';
    if (!rows.length) return lead + '<div class="xl"><div class="empty muted small">No rows.</div></div>';
    if (S.ptab === 'raw') {
      var lines = F.csvLines(rows).map(function (l) { return esc(l).replace(/&quot;/g, '<span class="q">"</span>'); });
      return lead + '<div class="raw">' + lines.join('\n') + '</div><div class="hint">UTF-8 with BOM, CRLF line ends. Quotes appear only around a field that has a comma or quote, and Excel hides them. Formula guard: <span class="mono">\'=SUM(1+1)</span>.</div>';
    }
    var hd = F.HEAD.map(function (x) { return '<th' + (x === 'TAGS' || x === 'STATUS' ? ' class="hl"' : '') + '>' + x + '</th>'; }).join('');
    var bd = rows.map(function (c) {
      return '<tr>' + [c.email, c.first, c.last, c.phone, c.city, F.tagsCell(c.tags), c.status, c.created].map(function (v, i) { var g = F.guard(v); return '<td' + (i === 5 || i === 6 ? ' class="hl"' : g !== String(v) ? ' class="hl" title="Formula guard: leading \' added"' : '') + '>' + esc(g) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return lead + '<div class="xl"><table><thead><tr>' + hd + '</tr></thead><tbody>' + bd + '</tbody></table></div><div class="hint">TAGS reads <b>Newsletter, Retirees</b> with no stray quotes. Today it shows <span class="mono">"Newsletter","Retirees"</span>. Cells starting with = + - @ get a leading <span class="mono">\'</span> so Excel won’t run them as formulas (phone numbers are left alone).</div>';
  }
  function exportLabel() {
    if (zipMode()) return 'Download .zip (' + zipFiles().length + ' files)';
    var c = cnt(); return 'Export ' + F.fmt(c.total) + ' contacts';
  }
  function emptyMsg() {
    return '<div class="empty"><div class="big">∅</div><div style="font-weight:500;margin:4px 0">No contacts match</div><div class="small muted">' + esc(F.STATUS_LABEL[cf().status] || 'All statuses') + ' contacts with ' + esc(tagsPhrase(cf())) + '. Try <b>All statuses</b> or <b>Any</b> of these tags.</div></div>';
  }

  // ---------- phases shared by all directions ----------
  function phaseBody() {
    var c = cnt();
    if (S.phase === 'working') return '<div style="padding:30px 0;text-align:center"><span class="spin" style="width:22px;height:22px;color:#1976d2"></span><div style="margin-top:10px">Building ' + (zipMode() ? 'the .zip' : 'your CSV') + '…</div></div>';
    if (S.phase === 'done') return '<div class="okbox">✓ Downloaded <b class="mono" style="font-weight:500">' + (zipMode() ? zipName() : fileName()) + '</b>' + (zipMode() ? ' with ' + zipFiles().length + ' files.' : ', ' + F.fmt(c.total) + ' contacts.') + '<div class="small" style="margin-top:6px">This mock downloads the sample rows only, so you can open it in Excel and check the TAGS column.</div></div>';
    if (S.phase === 'large' && OPT === 'a') return '<div class="sec" style="text-align:center;padding:18px 0"><span class="spin" style="width:22px;height:22px;color:#1976d2"></span><div style="font-weight:500;margin-top:10px">Building ' + F.fmt(S.largeN) + ' contacts…</div><div class="small muted" style="margin-top:4px">Big exports can take up to a minute. Keep this window open; the file downloads when it’s ready.</div></div>';
    if (S.phase === 'cap') return '<div class="note" style="font-size:13.5px"><b>That’s ' + F.fmt(S.largeN) + ' contacts, more than the 50,000 one export can hold.</b><div style="margin-top:6px">Pick a status, a list or fewer tags to make it smaller. Nothing was exported.</div></div>';
    if (S.phase === 'large') return '<div class="sec"><div style="font-weight:500">Preparing ' + F.fmt(S.largeN) + ' contacts…</div><div class="bar"><i style="width:46%"></i></div><div class="small muted">46% · about 1 minute left</div></div><div class="info">Big exports (over 10,000 contacts) are built in the background. You can close this window. When it’s ready we’ll email a download link to <b>' + F.ADVISOR.email + '</b>. The link works for 7 days and only for you.</div>';
    if (S.phase === 'ready') return '<div class="okbox"><b style="font-weight:500">Your export is ready.</b><div style="margin:10px 0"><button class="btn p" data-act="dl">Download ' + (zipMode() ? zipName() : fileName()) + '</button> <span class="small">2.4 MB · ' + F.fmt(S.largeN) + ' contacts</span></div><div class="small">We also emailed this link to ' + F.ADVISOR.email + '. It works for 7 days.</div></div>' +
      '<div class="note" style="margin-top:12px"><b>Email you get:</b> Subject “Your contacts export is ready”. “Your export of ' + F.fmt(S.largeN) + ' contacts (all statuses) is ready. Download it here: [Download CSV]. The link expires Dec 16, 2026.” Sent to your sign-in email only.</div>';
    if (S.phase === 'error') return '<div class="badbox"><b style="font-weight:500">Couldn’t build the export.</b> The server didn’t answer in time. No file was made and nothing changed in your contacts.<div class="small" style="margin-top:6px">Ref: EXPORT_TIMEOUT · Dec 9, 9:52 AM PT</div></div><div class="hint">If it keeps failing, try one tag or one status at a time, or contact support with the ref.</div>';
    return '';
  }
  function phaseFooter() {
    if (S.phase === 'working') return '<span></span><div class="r"><button class="btn" disabled>Cancel</button></div>';
    if (S.phase === 'done' || S.phase === 'ready') return '<span></span><div class="r"><button class="btn p" data-act="close">Done</button></div>';
    if (S.phase === 'large' && OPT === 'a') return '<span></span><div class="r"><button class="btn" disabled>Cancel</button></div>';
    if (S.phase === 'cap') return '<span></span><div class="r"><button class="btn" data-act="close">Close</button><button class="btn p" data-act="back2form">Change filters</button></div>';
    if (S.phase === 'large') return '<span class="small muted">You can keep working while it builds.</span><div class="r"><button class="btn" data-act="close">Close, email me</button></div>';
    if (S.phase === 'error') return '<span></span><div class="r"><button class="btn" data-act="close">Cancel</button><button class="btn p" data-act="retry">Try again</button></div>';
    return null;
  }
  function footer(extraLeft, primary) {
    var p = phaseFooter(); if (p) return '<div class="df">' + p + '</div>';
    return '<div class="df">' + (extraLeft || '<span class="small muted">UTF-8 CSV · opens cleanly in Excel and Google Sheets</span>') + '<div class="r">' + primary + '</div></div>';
  }
  function primaryBtn() {
    var c = cnt(), dis = zipMode() ? !zipFiles().some(function (z) { return z.n; }) : !c.total;
    return '<button class="btn" data-act="close">Cancel</button><button class="btn p" data-act="export"' + (dis ? ' disabled' : '') + '>' + exportLabel() + '</button>';
  }

  // ---------- A: one dialog with sections ----------
  function dialogA() {
    var body = phaseBody();
    if (!body) {
      var left = '<div class="sec"><h4>1 · Who to export</h4><div class="lbl" style="margin-top:0">List</div><select class="in"><option>All Subscribers</option><option>Monthly update</option><option>Event invites</option></select>' +
        '<div class="lbl">Status</div>' + statusSeg() + '<div class="lbl">Tags</div>' + tagPicker() + '</div>';
      var right = '<div class="sec"><h4>2 · File</h4>' + formatBox() + '</div><div class="sec"><h4>3 · What you’ll get</h4>' + countBox() + (cnt().total || zipMode() ? preview() : emptyMsg()) + '</div>';
      body = '<div class="grid2"><div>' + left + '</div><div>' + right + '</div></div>';
    }
    return '<div class="ov"><div class="dlg wide"><div class="dh"><h3>Export contacts</h3><button class="x" data-act="close">×</button></div><div class="dsub">Starts from your current filters. Changes here don’t change your list view.</div><div class="db">' + body + '</div>' + footer(null, primaryBtn()) + '</div></div>';
  }

  // ---------- B: two-step wizard ----------
  function dialogB() {
    var body = phaseBody(), foot;
    var stepper = '<div class="stepper"><span class="s ' + (S.step === 1 ? 'on' : 'done') + '"><i>' + (S.step > 1 ? '✓' : '1') + '</i>Contacts</span><span class="ln"></span><span class="s ' + (S.step === 2 ? 'on' : '') + '"><i>2</i>File</span></div>';
    if (!body) {
      if (S.step === 1) {
        body = '<div class="lbl" style="margin-top:0">List</div><select class="in"><option>All Subscribers</option><option>Monthly update</option><option>Event invites</option></select><div class="lbl">Status</div>' + statusSeg() + '<div class="lbl">Tags</div>' + tagPicker() + '<div style="margin-top:14px">' + countBox() + '</div>' + (cnt().total ? '' : emptyMsg());
        foot = '<div class="df"><span class="small muted">Step 1 of 2</span><div class="r"><button class="btn" data-act="close">Cancel</button><button class="btn p" data-act="next"' + (cnt().total ? '' : ' disabled') + '>Next: choose file →</button></div></div>';
      } else {
        var c = cnt();
        body = '<div class="summ"><span><b style="font-weight:500">' + F.fmt(c.total) + ' contacts</b> · ' + esc(S.status === 'all' ? 'All statuses' : F.STATUS_LABEL[S.status]) + ' · ' + esc(tagsPhrase(S)) + '</span><a href="#" data-act="back">Change</a></div>' + formatBox() + (zipMode() ? countBox() : '') + preview();
        foot = '<div class="df"><a href="#" data-act="back">← Back</a><div class="r">' + primaryBtn() + '</div></div>';
      }
    }
    var p = phaseFooter(); if (p) foot = '<div class="df">' + p + '</div>';
    return '<div class="ov"><div class="dlg"><div class="dh"><h3>Export contacts</h3><button class="x" data-act="close">×</button></div>' + stepper + '<div class="db">' + body + '</div>' + foot + '</div></div>';
  }

  // ---------- C: export from the list's filters ----------
  function menuC() {
    var view = F.count({ status: L.status || 'subscribed', tagIds: L.tagIds, match: L.match }).total, all = F.count({ status: 'all', tagIds: [], match: 'any' }).total;
    return '<div class="menu"><div class="mi" data-c="view"><b>Export this view as CSV</b><span>' + F.fmt(view) + ' contacts · ' + esc(statusLabel(L.status)) + ' · ' + esc(tagsPhrase(L)) + '</span></div>' +
      '<div class="mi' + (L.tagIds.length ? '' : ' dis') + '" data-c="zip"><b>One CSV per tag (.zip) <span class="new">new</span></b><span>' + (L.tagIds.length ? L.tagIds.length + ' files: ' + esc(L.tagIds.map(F.tagName).join(', ')) : 'Filter by at least one tag first') + '</span></div><hr>' +
      '<div class="mi" data-c="everyone"><b>Export everyone</b><span>' + F.fmt(all) + ' contacts · all statuses · any tag or none</span></div></div>';
  }
  function filtersC() {
    var st = '<select class="in" data-lstatus="1"><option value=""' + (L.status === '' ? ' selected' : '') + '>Subscribed (default)</option><option value="all"' + (L.status === 'all' ? ' selected' : '') + '>All statuses</option>' + F.STATUSES.map(function (s) { return '<option value="' + s + '"' + (L.status === s ? ' selected' : '') + '>' + F.STATUS_LABEL[s] + '</option>'; }).join('') + '</select>';
    var tg = '<div class="seg">' + F.TAGS.map(function (t) { var on = L.tagIds.indexOf(t.id) >= 0; return '<button data-ltag="' + t.id + '" class="' + (on ? 'on' : '') + '">' + esc(t.name) + '</button>'; }).join('') + '</div>';
    var m = L.tagIds.length > 1 ? '<div class="match"><label><input type="radio" name="lm" data-lmatch="any"' + (L.match === 'any' ? ' checked' : '') + '> Any of these tags (default)</label><label><input type="radio" name="lm" data-lmatch="all"' + (L.match === 'all' ? ' checked' : '') + '> All of these tags</label></div>' : '';
    return '<div class="pop"><div class="lbl" style="margin-top:0">Filter by List</div><select class="in"><option>All Subscribers</option></select><div class="lbl">Filter by Status <span class="new">relabelled + new option</span></div>' + st + '<div class="hint">“All statuses” now really means all. The blank default is labelled “Subscribed (default)”, as today.</div><div class="lbl">Filter by Tag(s)</div>' + tg + m + '<div style="text-align:right;margin-top:10px"><button class="btn sm p" data-act="filters">Done</button></div></div>';
  }
  function dialogC() {
    var everyone = S.confirm === 'everyone';
    var body = phaseBody();
    if (!body) {
      var c = cnt();
      body = (zipMode() ? '' : '') + countBox() + (cnt().total || zipMode() ? '' : emptyMsg()) +
        '<div class="small muted" style="margin:-6px 0 12px">' + (everyone ? 'Everyone, all statuses, any tag or none.' : 'From your list filters: ' + esc(statusLabel(L.status)) + ' · ' + esc(tagsPhrase(L)) + '. <a href="#" data-act="editfilters">Change filters</a>') + '</div>' +
        (zipMode() && L.tagIds.length > 1 ? '<div class="info">A contact with two of these tags is in <b>both</b> files. ' + F.fmt(F.multiTag(cf())) + ' contacts appear in more than one file. Any/All doesn’t apply here.</div>' : '') +
        ((cnt().total || zipMode()) ? preview() : '');
    }
    var title = zipMode() ? 'Download one CSV per tag' : everyone ? 'Export everyone' : 'Export this view';
    return '<div class="ov"><div class="dlg"><div class="dh"><h3>' + title + '</h3><button class="x" data-act="close">×</button></div><div class="db">' + body + '</div>' + footer(null, primaryBtn()) + '</div></div>';
  }

  // ---------- render ----------
  function render() {
    var overlay = '';
    if (S.open) overlay = OPT === 'a' ? dialogA() : OPT === 'b' ? dialogB() : dialogC();
    var toast = S.toast ? '<div class="toast">' + S.toast + '</div>' : '';
    document.getElementById('stage').innerHTML = page(overlay + toast);
    document.querySelectorAll('[data-dev]').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-dev') === 'phone') === phone); });
    document.querySelectorAll('[data-state]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-state') === state); });
  }

  // ---------- real sample download (so you can open it in Excel) ----------
  function csvBlobText(rows) { return '\ufeff' + F.csvLines(rows).join('\r\n') + '\r\n'; }
  function crcTable() { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
  var CT = crcTable();
  function crc(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipBlob(files) { // store-only zip, enough for a mock
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), c = crc(data);
      var lh = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(23945), u32(c), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(lh), name, data);
      cd.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(23945), u32(c), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), name);
      off += lh.length + name.length + data.length;
    });
    var cdSize = cd.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(off), u16(0)));
    return new Blob(parts.concat(cd, [end]), { type: 'application/zip' });
  }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function doDownload() {
    var f = cf();
    if (zipMode()) download(zipBlob(zipFiles().map(function (z) { return { name: z.file, text: csvBlobText(F.sampleRows(f, z.id)) }; })), zipName());
    else download(new Blob([csvBlobText(F.sampleRows(f))], { type: 'text/csv;charset=utf-8' }), fileName());
  }

  // ---------- events ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-status],[data-tag],[data-match],[data-fmt],[data-ptab],[data-zsel],[data-c],[data-ltag],[data-lmatch],[data-dev],[data-state]');
    if (!t) { if (S.menu && !e.target.closest('.menu')) { S.menu = false; render(); } return; }
    var a = t.getAttribute('data-act');
    if (t.hasAttribute('data-dev')) { var u = new URLSearchParams(location.search); if (t.getAttribute('data-dev') === 'phone') u.set('phone', '1'); else u.delete('phone'); location.search = u.toString(); return; }
    if (t.hasAttribute('data-state')) { var u2 = new URLSearchParams(location.search); u2.set('state', t.getAttribute('data-state')); location.search = u2.toString(); return; }
    if (t.tagName === 'A') e.preventDefault();
    if (a === 'open') { S.open = true; S.phase = 'form'; S.step = 1; }
    if (a === 'close') { S.open = false; S.phase = 'form'; S.confirm = null; S.largeN = 0; }
    if (a === 'menu') { S.menu = !S.menu; S.filters = false; }
    if (a === 'filters') { S.filters = !S.filters; S.menu = false; }
    if (a === 'editfilters') { S.open = false; S.confirm = null; S.filters = true; }
    if (a === 'cleartags') { S.tagIds = []; if (S.format === 'zip') S.format = 'one'; }
    if (a === 'next') S.step = 2;
    if (a === 'back2form') { S.phase = 'form'; S.largeN = 0; }
    if (a === 'back') S.step = 1;
    if (a === 'retry') { S.phase = 'working'; setTimeout(function () { S.phase = 'done'; doDownload(); render(); }, 1100); }
    if (a === 'dl') doDownload();
    if (a === 'export') { S.phase = 'working'; render(); setTimeout(function () { S.phase = 'done'; doDownload(); render(); }, 1100); return; }
    if (t.hasAttribute('data-status')) S.status = t.getAttribute('data-status');
    if (t.hasAttribute('data-tag')) { var id = t.getAttribute('data-tag'), i = S.tagIds.indexOf(id); if (i >= 0) S.tagIds.splice(i, 1); else S.tagIds.push(id); if (!S.tagIds.length && S.format === 'zip') S.format = 'one'; S.zsel = 0; }
    if (t.hasAttribute('data-match') && !t.disabled) S.match = t.getAttribute('data-match');
    if (t.hasAttribute('data-fmt') && !t.disabled) { S.format = t.getAttribute('data-fmt'); S.ptab = S.format === 'zip' ? 'zip' : 'excel'; S.zsel = 0; }
    if (t.hasAttribute('data-ptab')) S.ptab = t.getAttribute('data-ptab');
    if (t.hasAttribute('data-zsel')) { S.zsel = +t.getAttribute('data-zsel'); S.ptab = 'excel'; }
    if (t.hasAttribute('data-c')) { var c = t.getAttribute('data-c'); if (t.classList.contains('dis')) return; S.menu = false; S.open = true; S.phase = 'form'; S.confirm = c; S.ptab = c === 'zip' ? 'zip' : 'excel'; if (c === 'everyone') { S._saved = L; L = { status: 'all', tagIds: [], match: 'any' }; } }
    if (a === 'close' && S._saved) { L = S._saved; S._saved = null; }
    if (t.hasAttribute('data-ltag')) { var lid = t.getAttribute('data-ltag'), j = L.tagIds.indexOf(lid); if (j >= 0) L.tagIds.splice(j, 1); else L.tagIds.push(lid); }
    if (t.hasAttribute('data-lmatch')) L.match = t.getAttribute('data-lmatch');
    render();
  });
  document.addEventListener('change', function (e) { if (e.target.hasAttribute('data-lstatus')) { L.status = e.target.value; render(); } });
  render();
})();
