/* #1206 mock: what the approval landing shows on reload / reuse of a one-time link.
   Static mock. Nothing is sent, approved or signed in. Generic fixtures only. */
(function () {
  var DIR = document.body.getAttribute('data-dir');
  var F = {
    subj: 'December market update',
    list: 'Goes to Newsletter subscribers · 1,240 people on the list',
    from: 'From Jane Advisor',
    owner: 'Jane Advisor',
    other: 'Pat Staff',
    at: 'Dec 9, 2026 at 3:42 PM PT',
    atShort: '3:42 PM PT',
    sendAt: 'Dec 9, 2026 at 4:45 PM PT'
  };
  var STATES = [
    ['approve', 'Reload after Approve'],
    ['sendhour', 'Reload after Approve + send in 1 h'],
    ['decline', 'Reload after Decline'],
    ['expired', 'Expired link'],
    ['invalid', 'Invalid / replaced link']
  ];
  var VIEWERS = [
    ['owner', 'Signed in (owner)'],
    ['tab', 'Signed out, same tab'],
    ['link', 'Signed out, opened link again'],
    ['other', 'Signed in as another account']
  ];
  var ACT = {
    approve: { ic: 'ok', sym: '✓', head: 'Campaign approved', verb: 'approved', out: 'Approved' },
    sendhour: { ic: 'ok', sym: '✓', head: 'Approved, sending in 1 hour', verb: 'approved and will send in 1 hour', out: 'Approved, sending in 1 hour' },
    decline: { ic: 'no', sym: '✕', head: 'Declined', verb: 'declined', out: 'Declined' }
  };
  var q = new URLSearchParams(location.search);
  var st = q.get('state') || 'approve';
  var vw = q.get('viewer') || 'owner';
  var phone = q.get('phone') === '1';
  var hl = q.get('hl') === '1';
  if (DIR === 'today') { if (['approve', 'decline'].indexOf(st) < 0) st = 'decline'; vw = 'owner'; }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function N(html) { return '<span class="nw">' + html + '</span>'; }
  function btn(kind, label, what, isNew) {
    return '<button class="btn ' + kind + (isNew ? ' nw' : '') + '" data-what="' + esc(what) + '">' + esc(label) + '</button>';
  }
  function sum(rows) {
    var h = '<div class="sum"><div class="s">' + esc(F.subj) + '</div><div class="m"><span>' + esc(F.list) + '</span><span>' + esc(F.from) + '</span></div>';
    if (rows && rows.length) {
      h += '<dl class="rcpt nw">' + rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
    }
    return h + '</div>';
  }
  function icon(a) { return '<div class="ic ' + a.ic + '" aria-hidden="true">' + a.sym + '</div>'; }
  function eyebrow(t) { return '<span class="eyebrow nw">' + esc(t) + '</span>'; }
  function alert(kind, html) { return '<div class="alert ' + kind + '"><span class="i">' + (kind === 'info' ? 'ⓘ' : '⚠') + '</span><span>' + html + '</span></div>'; }
  function acts(list) { return '<div class="acts">' + list.join('') + '</div>'; }
  function signOut() { return '<div class="foot">' + btn('t lo', 'Not you? Sign out', 'Signs out, then shows the sign-in screen') + '</div>'; }
  var GO = function (k) { return btn(k || 'g', 'Go to your campaigns', 'Goes to the Email Campaigns list'); };
  var OPEN = function (k) { return btn(k || 't', 'Open this campaign', 'Opens this campaign in Email Campaigns'); };
  var NEWLINK = function (k) { return btn(k || 'g', 'Email me a new link', 'Would email a new one-time link to j***@example.com'); };
  var SIGNIN = function (k, label) { return btn(k || 't', label || 'Sign in instead', 'Goes to the sign-in screen, then back to this campaign', !!label); };
  var SWITCH = function (k) { return btn(k || 'o', 'Switch account', 'Signs out Pat Staff and shows the sign-in screen'); };
  var mismatch = function () { return alert('warn', "You're signed in as " + esc(F.other) + '. This campaign belongs to another account. Sign in as the advisor who owns it.'); };
  function chooseCard(prefix) {
    return prefix + '<h1>Choose what happens next</h1><div style="height:16px"></div>' + sum() +
      '<div class="grid2">' + btn('g', 'Approve', 'Would approve') + btn('b', 'Approve and Send in 1 hour', 'Would approve and schedule') + '</div>' +
      '<div class="acts" style="margin-top:24px;padding-top:16px;border-top:1px solid #eceef1"><span style="font-size:13px;color:rgba(0,0,0,.55)">Other options</span>' +
      btn('o', 'Schedule for later', 'Would open the schedule picker') + btn('o', 'Decline', 'Would decline') + '<span style="flex:1"></span>' + btn('r', "Don't send", "Would ask to confirm Don't send") + '</div>';
  }
  var handled = !!ACT[st];
  var a = ACT[st];

  function renderA() {
    if (handled) {
      if (vw === 'owner') {
        var rows = [['Outcome', a.out], ['By', F.owner + ', with the one-time link'], ['When', F.at]];
        if (st === 'sendhour') rows.push(['Sends', F.sendAt]);
        var msg = st === 'sendhour' ? 'This campaign is already scheduled. Nothing has been sent yet. You can cancel the scheduled send below.'
          : st === 'decline' ? N('Decline was already recorded. Nothing will be sent.') + ' The approval link no longer works.'
          : N('Nothing else to do.') + ' The approval link no longer works.';
        return eyebrow('Link already used') + icon(a) + '<h1>' + a.head + '</h1>' + sum(rows) + '<p class="msg">' + msg + '</p>' +
          acts(st === 'sendhour' ? [GO(), btn('r', 'Cancel scheduled send', 'Would cancel the scheduled send'), OPEN()] : [GO(), OPEN()]) + signOut();
      }
      if (vw === 'tab') {
        return eyebrow('Link already used') + icon(a) + '<h1>' + a.head + '</h1>' + sum() +
          '<p class="msg">' + N('You did this in this tab at ' + F.atShort + '.') + ' The approval link no longer works.</p>' +
          acts([SIGNIN('o', 'Sign in to open this campaign')]) + '<p class="hint nw">You can close this tab.</p>';
      }
      if (vw === 'link') {
        return '<h1>This link was already used</h1><p class="msg">' + N("This campaign was already handled, so there's nothing left to approve. Sign in to see where it stands.") + '</p>' +
          acts([SIGNIN('g', 'Sign in')]);
      }
      return mismatch() + eyebrow('Link already used') + icon(a) + '<h1>' + a.head + '</h1>' + sum() +
        '<p class="msg">' + N('This was ' + a.verb + ' in this tab at ' + F.atShort + ', for the account that owns the campaign.') + '</p>' + acts([SWITCH('g'), GO('t')]);
    }
    if (st === 'expired') {
      if (vw === 'owner') return chooseCard(alert('info', N("This link has expired, but you're signed in, so you can still choose.")));
      if (vw === 'other') return mismatch() + '<h1>This link has expired</h1><p class="msg">This link is no longer valid.</p>' + acts([SWITCH('g'), NEWLINK('t')]);
      return '<h1>This link has expired</h1><p class="msg">This link is no longer valid. You are not signed in.</p>' + acts([NEWLINK(), SIGNIN()]);
    }
    // invalid
    if (vw === 'owner') return '<h1 class="nw">This link doesn\'t work</h1><p class="msg">' + N("It may have been replaced by a newer link. You're signed in, so you can open the campaign instead.") + '</p>' + acts([OPEN('g'), GO('t')]);
    if (vw === 'other') return mismatch() + '<h1 class="nw">This link doesn\'t work</h1><p class="msg">' + N('It may have been replaced by a newer link. Use the newest approval email.') + '</p>' + acts([SWITCH('g'), GO('t')]);
    return '<h1 class="nw">This link doesn\'t work</h1><p class="msg">' + N('It may have been replaced by a newer link. Use the newest approval email, or sign in.') + '</p>' + acts([SIGNIN('g', 'Sign in'), NEWLINK('t')]);
  }

  function doneB(msg, so) {
    return '<div class="ic ok" aria-hidden="true">✓</div><h1>' + a.head + '</h1><p class="msg">' + esc(msg) + '</p>' + acts([GO(), OPEN()]) + (so ? signOut() : '');
  }
  function renderB() {
    if (handled) {
      if (vw === 'owner') return doneB(F.subj + ' is ' + a.verb + ". You're signed in as " + F.owner + '.', true);
      if (vw === 'tab') return doneB(F.subj + ' is ' + a.verb + '.', false);
      if (vw === 'link') return '<h1>This link was already used</h1><p class="msg">Each link works once. If you still need to approve, get a new one.</p>' + acts([NEWLINK(), SIGNIN()]);
      return doneB(F.subj + ' is ' + a.verb + ". You're signed in as someone else.", true);
    }
    if (vw === 'owner') return chooseCard('');
    if (vw === 'other') return mismatch() + '<h1>This link has expired</h1><p class="msg">This link is no longer valid.</p>' + acts([SWITCH('g'), NEWLINK('t')]);
    return '<h1>This link has expired</h1><p class="msg">This link is no longer valid. You are not signed in.</p>' + acts([NEWLINK(), SIGNIN()]);
  }

  function renderC() {
    var head = handled ? 'This link was already used' : 'This link has expired';
    var msg = handled ? 'Each link works once. If you still need to approve, get a new one.' : 'This link is no longer valid.';
    if (vw === 'owner') return '<h1>' + head + '</h1><p class="msg">' + msg + '</p>' + acts([OPEN('g'), GO('t')]);
    if (vw === 'other') return mismatch() + '<h1>' + head + '</h1><p class="msg">' + msg + '</p>' + acts([SWITCH('g'), NEWLINK('t')]);
    return '<h1>' + head + '</h1><p class="msg">' + msg + ' You are not signed in.</p>' + acts([NEWLINK(), SIGNIN()]);
  }

  function renderToday() {
    return '<div class="plain"><h1>Your OK</h1><div class="sum"><div class="s">' + esc(F.subj) + '</div><div class="m"><span>Goes to your audience</span></div></div></div>';
  }

  var WHY = {
    A: {
      owner: 'Data: the campaign\'s handled state plus the last <code>one-time-link-used</code> entry in <code>approvalLinkHistory</code> (who and when). Owner only.',
      tab: 'Data: a small receipt (action + time, no names) saved in this tab\'s sessionStorage at confirm. Also what a compliance reviewer sees: they never get a session (#811).',
      link: 'Data: only the token status (<code>used</code>) and whether the campaign is still waiting. No names or times are shown to a signed-out person.',
      other: 'Pairs with #1199: never says "Approved for …" to the wrong account. Uses the tab receipt only.'
    },
    B: {
      owner: 'Same done card as right after the click, rebuilt from the handled state. No who or when.',
      tab: 'Same done card, rebuilt from a tab receipt. Buttons lead to sign-in.',
      link: 'Today\'s "already used" card, unchanged. Offers a new link even when nothing is left to approve.',
      other: 'Done card with the #1199 wording fix.'
    },
    C: {
      owner: 'One generic page for every reload. The outcome is never shown; the advisor has to open the campaign to check.',
      tab: 'Generic page. "Email me a new link" shows even when the campaign is already handled.',
      link: 'Generic page, same as today\'s used-link card.',
      other: 'Generic page plus the wrong-account notice.'
    },
    today: { owner: 'Today on main: after a reload the owner path loads the declined (or approved) campaign, the resolver returns BLOCKED, but the page never renders its message. No buttons, no "already recorded".' }
  };

  function bar() {
    var dirs = [['today', 'Today (bug)', 'today.html'], ['A', 'A · Receipt', 'a-receipt.html'], ['B', 'B · Same done page', 'b-same-done.html'], ['C', 'C · Generic used link', 'c-generic.html']];
    var h = '<div class="mockbar"><span class="ttl">#1206 mock</span><a href="index.html">Hub</a>' +
      dirs.map(function (d) { return d[0] === DIR ? '<b>' + d[1] + '</b>' : '<a href="' + d[2] + location.search + '">' + d[1] + '</a>'; }).join(' · ') +
      '<span style="flex:1"></span><span class="grp"><button data-t="phone" class="' + (phone ? 'on' : '') + '">Phone 390</button>' +
      (DIR === 'today' ? '' : '<button data-t="hl" class="' + (hl ? 'on' : '') + '">Highlight new copy</button>') + '</span>';
    h += '<div class="row"><span class="grp"><span class="lbl">State</span>' + STATES.filter(function (s) { return DIR !== 'today' || s[0] === 'approve' || s[0] === 'decline'; })
      .map(function (s) { return '<button data-k="state" data-v="' + s[0] + '" class="' + (s[0] === st ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</span>';
    if (DIR !== 'today') {
      h += '<span class="grp"><span class="lbl">Viewer</span>' + VIEWERS.map(function (v) { return '<button data-k="viewer" data-v="' + v[0] + '" class="' + (v[0] === vw ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</span>';
    }
    return h + '</div></div>';
  }

  var body = DIR === 'A' ? renderA() : DIR === 'B' ? renderB() : DIR === 'C' ? renderC() : renderToday();
  var why = (WHY[DIR] || {})[vw] || '';
  document.body.innerHTML = bar() + '<div id="dev" class="' + (phone ? 'phone' : '') + '"><div class="a-ct"><div class="a-card">' + body +
    '</div></div><p class="why"><b>Mock note:</b> ' + why + (DIR !== 'today' ? ' Dashed purple = new copy (toggle above).' : '') + '</p></div><div class="toast" id="toast"></div>';
  if (hl) {
    var s = document.createElement('style');
    s.textContent = '.nw{outline:2px dashed #ab47bc;outline-offset:2px;border-radius:3px}';
    document.head.appendChild(s);
  }
  function go(k, v) { var p = new URLSearchParams(location.search); if (v === null) p.delete(k); else p.set(k, v); location.search = p.toString(); }
  document.querySelectorAll('.mockbar button[data-k]').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-k'), b.getAttribute('data-v')); }; });
  document.querySelectorAll('.mockbar button[data-t]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-t'); go(k, (k === 'phone' ? phone : hl) ? null : '1'); }; });
  var t = document.getElementById('toast'), tm;
  document.querySelectorAll('.a-card .btn').forEach(function (b) {
    b.onclick = function () { t.textContent = 'Mock only: ' + b.getAttribute('data-what') + '.'; t.style.display = 'block'; clearTimeout(tm); tm = setTimeout(function () { t.style.display = 'none'; }, 2600); };
  });
})();
