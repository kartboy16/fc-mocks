/* #1187 mock data. Generic fixtures only. Everything runs in your browser; nothing is exported for real. */
window.FC = (function () {
  var TODAY = '2026-12-09';
  var ADVISOR = { name: 'Jane Advisor', firm: 'Your Firm Name', email: 'jane.advisor@example.com' };
  var TAGS = [
    { id: 't1', name: 'Newsletter', p: 0.42 },
    { id: 't2', name: 'Retirees', p: 0.24 },
    { id: 't3', name: 'Webinar 2026', p: 0.16 },
    { id: 't4', name: 'Prospects', p: 0.28 },
    { id: 't5', name: 'Sample Tag', p: 0.07 },
    { id: 't6', name: 'Test Tag', p: 0.04 }
  ];
  var LISTS = [{ id: 'all_subscribers', name: 'All Subscribers' }, { id: 'l1', name: 'Monthly update' }, { id: 'l2', name: 'Event invites' }];
  var STATUSES = ['subscribed', 'unsubscribed', 'pending', 'bounced'];
  var STATUS_LABEL = { subscribed: 'Subscribed', unsubscribed: 'Unsubscribed', pending: 'Pending', bounced: 'Bounced' };

  // Seeded population so counts are stable on every load.
  var seed = 1187;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  var N = 3860, POP = [];
  for (var i = 0; i < N; i++) {
    var tags = [];
    TAGS.forEach(function (t) { if (rnd() < t.p) tags.push(t.id); });
    var r = rnd();
    var status = r < 0.78 ? 'subscribed' : r < 0.9 ? 'unsubscribed' : r < 0.96 ? 'pending' : 'bounced';
    var lists = ['all_subscribers'];
    if (rnd() < 0.55) lists.push('l1');
    if (rnd() < 0.25) lists.push('l2');
    POP.push({ tags: tags, status: status, lists: lists });
  }

  // Named sample rows for the table and the CSV preview (generic only).
  var SAMPLE = [
    { email: 'pat.example@example.com', first: 'Pat', last: 'Example', phone: '604-555-0101', city: 'Vancouver', tags: ['t1', 't2'], status: 'subscribed', created: '2026-03-14 09:12:40' },
    { email: 'sam.client@example.com', first: 'Sam', last: 'Client', phone: '', city: 'Victoria', tags: ['t1', 't3'], status: 'subscribed', created: '2026-05-02 16:40:03' },
    { email: 'lee.sample@example.ca', first: 'Lee', last: 'Sample', phone: '250-555-0144', city: 'Kelowna', tags: ['t2'], status: 'unsubscribed', created: '2025-11-20 11:05:19' },
    { email: 'chris.demo@example.com', first: 'Chris', last: 'Demo, Jr.', phone: '', city: 'Surrey', tags: ['t1', 't2', 't4'], status: 'pending', created: '2026-12-01 08:30:00' },
    { email: 'robin.tester@example.com', first: 'Robin', last: 'Tester', phone: '604-555-0188', city: 'Burnaby', tags: ['t3'], status: 'bounced', created: '2026-07-09 13:22:51' },
    { email: 'taylor.client@example.ca', first: 'Taylor', last: 'Client', phone: '', city: 'Nanaimo', tags: ['t1', 't4'], status: 'subscribed', created: '2026-09-18 10:01:12' },
    { email: 'morgan.example@example.com', first: 'Morgan', last: 'O"Example', phone: '', city: 'Langley', tags: ['t2', 't5'], status: 'subscribed', created: '2026-02-27 15:45:33' },
    { email: 'jordan.sample@example.com', first: 'Jordan', last: 'Sample', phone: '+1 604-555-0122', city: 'Richmond', tags: ['t1'], status: 'subscribed', created: '2026-10-30 12:00:00' },
    { email: 'formula.test@example.com', first: '=SUM(1+1)', last: 'Tester', phone: '', city: '@Vancouver', tags: ['t1', 't2'], status: 'subscribed', created: '2026-11-02 14:10:00' }
  ];

  function tagName(id) { var t = TAGS.filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; }
  function fmt(n) { return n.toLocaleString('en-CA'); }

  // f = { status: 'all'|'subscribed'|..., tagIds: [], match: 'any'|'all', listId }
  function matches(c, f, tagOverride) {
    if (f.status !== 'all' && c.status !== f.status) return false;
    if (f.listId && f.listId !== 'all_subscribers' && c.lists.indexOf(f.listId) < 0) return false;
    var ids = tagOverride ? [tagOverride] : (f.tagIds || []);
    if (!ids.length) return true;
    if (f.match === 'all' && !tagOverride) return ids.every(function (id) { return c.tags.indexOf(id) >= 0; });
    return ids.some(function (id) { return c.tags.indexOf(id) >= 0; });
  }
  function count(f, tagOverride) {
    var out = { total: 0, subscribed: 0, unsubscribed: 0, pending: 0, bounced: 0 };
    POP.forEach(function (c) { if (matches(c, f, tagOverride)) { out.total++; out[c.status]++; } });
    return out;
  }
  function multiTag(f) {
    var ids = f.tagIds || [], n = 0;
    POP.forEach(function (c) {
      if (!matches(c, f)) return;
      var k = ids.filter(function (id) { return c.tags.indexOf(id) >= 0; }).length;
      if (k > 1) n++;
    });
    return n;
  }

  // ---- CSV rules from the build contract ----
  // Formula guard (decided Dec 9): a cell starting with = + - @ tab or CR gets a leading ' so Excel won't run it.
  // Plain numbers and phone numbers (+1 604-555-0100, -12.5) are left alone.
  function guard(v) {
    var s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s)) return "'" + s;
    return s;
  }
  function cell(v) {
    var s = guard(v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function tagsCell(ids) { return ids.map(tagName).join(', '); } // plain "Tag1, Tag2"
  var HEAD = ['Email Address', 'First Name', 'Last Name', 'Phone', 'City', 'TAGS', 'STATUS', 'CREATED_AT'];
  function sampleRows(f, tagOverride) {
    return SAMPLE.filter(function (c) { return matches({ status: c.status, tags: c.tags, lists: ['all_subscribers'] }, f, tagOverride); });
  }
  function csvLines(rows) {
    return [HEAD.join(',')].concat(rows.map(function (c) {
      return [c.email, c.first, c.last, c.phone, c.city, tagsCell(c.tags), c.status, c.created].map(cell).join(',');
    }));
  }
  function slug(name) {
    var s = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return s || 'tag';
  }
  return {
    TODAY: TODAY, ADVISOR: ADVISOR, TAGS: TAGS, LISTS: LISTS, STATUSES: STATUSES, STATUS_LABEL: STATUS_LABEL, SAMPLE: SAMPLE,
    tagName: tagName, fmt: fmt, count: count, multiTag: multiTag, sampleRows: sampleRows, csvLines: csvLines,
    tagsCell: tagsCell, cell: cell, guard: guard, HEAD: HEAD, slug: slug
  };
})();
