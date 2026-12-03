(function () {
  const DIR = window.MOCK_DIR || "a";
  const POST = {
    title: "What the latest federal budget could mean for your RRSP and TFSA",
    excerpt: "A plain-language look at the latest federal budget, and what the proposed changes could mean for contribution room, withdrawals, and year-end planning.",
    read: "4 min read",
    url: "https://example-advisor.ca/insights/federal-budget-rrsp-tfsa",
    when: "December 10, 2026, 9:00 AM PT",
    expiry: "This link expires on December 9, 2026.",
  };
  const SETS = {
    today: {
      name: "Today",
      websiteLabel: "Website (Insights)",
      publishTo: "Publish to Insights",
      fallback: "Publishes to the advisor’s Insights page",
      clause: "puts this post on {pron} website’s Insights page",
      detailUrl: "Your Insights page: " + POST.url,
      detailNo: "Your website’s Insights page",
      previewBanner: "Preview only — this post is not on your Insights page yet.",
      viewOn: "View on your Insights page",
      approvedLead: "This post is going on your website’s Insights page.",
      scheduledLead: "This post will publish to your website’s Insights page on " + POST.when + ".",
      marks: ["Insights page", "Insights"],
      markClass: "old",
    },
    a: {
      name: "A · News page",
      websiteLabel: "Website (news page)",
      publishTo: "Publish to your news page",
      fallback: "Publishes to the advisor’s news page",
      clause: "puts this post on {pron} website’s news page",
      detailUrl: "Your news page: " + POST.url,
      detailNo: "Your website’s news page",
      previewBanner: "Preview only — this post is not on your news page yet.",
      viewOn: "View on your news page",
      approvedLead: "This post is going on your website’s news page.",
      scheduledLead: "This post will publish to your website’s news page on " + POST.when + ".",
      marks: ["your news page", "news page"],
      markClass: "chg",
    },
    b: {
      name: "B · Latest news page",
      websiteLabel: "Website (latest news page)",
      publishTo: "Publish to your latest news page",
      fallback: "Publishes to the advisor’s latest news page",
      clause: "puts this post on {pron} website’s latest news page",
      detailUrl: "Your latest news page: " + POST.url,
      detailNo: "Your website’s latest news page",
      previewBanner: "Preview only — this post is not on your latest news page yet.",
      viewOn: "View on your latest news page",
      approvedLead: "This post is going on your website’s latest news page.",
      scheduledLead: "This post will publish to your website’s latest news page on " + POST.when + ".",
      marks: ["your latest news page", "latest news page"],
      markClass: "chg",
    },
  };
  const C = SETS[DIR] || SETS.a;

  const STATES = [
    ["drawer", "Drawer"],
    ["fallback", "Drawer, no URL"],
    ["will", "Preview line"],
    ["email", "Email"],
    ["preview", "Preview"],
    ["confirm", "Approve confirm"],
    ["approved", "Approved"],
    ["schedule", "Schedule"],
    ["scheduled", "Scheduled"],
  ];

  const state = { s: "drawer", dev: "desk" };

  function qs() {
    return new URLSearchParams(location.search);
  }
  function read() {
    const q = qs();
    const s = q.get("s") || "drawer";
    state.s = STATES.some((x) => x[0] === s) ? s : "drawer";
    if (q.get("phone") === "1" || q.get("phone") === "" || q.get("dev") === "phone") state.dev = "phone";
    else state.dev = "desk";
  }
  function write() {
    const q = new URLSearchParams();
    if (state.s !== "drawer") q.set("s", state.s);
    if (state.dev === "phone") q.set("phone", "1");
    const next = q.toString();
    history.replaceState(null, "", location.pathname + (next ? "?" + next : "") + location.hash);
  }
  function setDev(dev) {
    state.dev = dev;
    write();
    render();
  }
  function setS(s) {
    state.s = s;
    write();
    render();
  }
  window.setDev = setDev;
  window.setS = setS;

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function hi(s) {
    const marks = C.marks.slice().sort(function (a, b) { return b.length - a.length; });
    const re = new RegExp(marks.map(function (m) {
      return m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("|"), "g");
    return esc(s).replace(re, function (m) {
      return '<mark class="' + C.markClass + '">' + m + "</mark>";
    });
  }
  function notice(who) {
    const pron = who === "them" ? "their" : "your";
    const lead =
      who === "them"
        ? "Nothing publishes, posts, or sends until the advisor approves. "
        : "Nothing publishes, posts, or sends until you approve. ";
    return lead + "Approving " + C.clause.replace("{pron}", pron) + ", posts it to social, and sends the email.";
  }
  function approvingWill() {
    return "Approving will: " + C.publishTo + " · Post to social · Send the email";
  }
  function channelsHelp() {
    return C.websiteLabel + " is required. Social and Email are included by default and can be edited or removed before you send.";
  }
  function href(s) {
    const q = new URLSearchParams();
    if (s !== "drawer") q.set("s", s);
    if (state.dev === "phone") q.set("phone", "1");
    return location.pathname + (q.toString() ? "?" + q.toString() : "");
  }

  function mockbar() {
    const dirLinks =
      '<a href="index.html">Hub</a> · #1105 · ' +
      (DIR === "today" ? "<b>Today</b>" : '<a href="today.html' + (state.dev === "phone" ? "?phone=1" : "") + '">Today</a>') +
      " · " +
      (DIR === "a" ? "<b>A News page</b>" : '<a href="a-news.html' + phoneQ() + '">A</a>') +
      " · " +
      (DIR === "b" ? "<b>B Latest news page</b>" : '<a href="b-latest.html' + phoneQ() + '">B</a>') +
      ' · <a href="build-contract.html">Contract</a>';
    const btns = STATES.map(function (x) {
      return '<button type="button"' + (state.s === x[0] ? ' class="on"' : "") + " onclick=\"setS('" + x[0] + "')\">" + x[1] + "</button>";
    }).join("");
    return (
      '<div class="mockbar">' +
      dirLinks +
      '<span class="sp"></span>' +
      '<span class="grp"><button type="button"' +
      (state.dev === "desk" ? ' class="on"' : "") +
      " onclick=\"setDev('desk')\">Desktop</button>" +
      '<button type="button"' +
      (state.dev === "phone" ? ' class="on"' : "") +
      " onclick=\"setDev('phone')\">390</button></span>" +
      '<span class="row2">Screen: ' +
      btns +
      "</span></div>"
    );
  }
  function phoneQ(s) {
    const q = new URLSearchParams();
    if (s) q.set("s", s);
    if (state.dev === "phone") q.set("phone", "1");
    const t = q.toString();
    return t ? "?" + t : "";
  }

  function chrome(inner) {
    return (
      '<div class="app">' +
      '<aside class="rail"><div class="logo">Admin</div><nav>' +
      '<button class="on">Content<br>Library</button>' +
      "<button>Advisors</button><button>More</button>" +
      "</nav></aside>" +
      '<div class="main"><div class="crumb">Admin · Content Library</div>' +
      "<h1>Content Library</h1>" +
      '<p class="sub">Suggest a timely library post to one advisor. Nothing publishes until they approve.</p>' +
      '<article class="pcard"><div class="thumb">Budget</div><div>' +
      '<span class="chip">Tax &amp; budget</span>' +
      "<b>" +
      esc(POST.title) +
      "</b>" +
      "<p>" +
      esc(POST.excerpt) +
      "</p>" +
      '<div class="meta">' +
      esc(POST.read) +
      " · Updated Dec 1, 2026</div>" +
      '<div class="ta"><span class="btn sm">Preview</span><span class="btn sm primary">Share</span></div>' +
      "</div></article>" +
      inner +
      "</div></div>"
    );
  }

  function drawer(mode) {
    const helper =
      mode === "none" ? hi(C.fallback) : "Publishes to " + esc(POST.url);
    return (
      '<div class="scrim"></div><aside class="drawer" role="dialog" aria-label="Send suggestion">' +
      '<div class="dh"><div><b>Send suggestion</b><small>Nothing publishes until Jane Advisor approves.</small></div>' +
      '<button class="x" type="button" aria-label="Close">×</button></div>' +
      '<div class="db">' +
      '<div class="over">Advisor</div>' +
      '<div class="searchrow"><input value="" placeholder="Search advisors" aria-label="Search advisors" readonly>' +
      '<button class="btn sm" type="button">Advisor source</button></div>' +
      '<p class="cap">1 advisor shown</p>' +
      '<div class="alist"><div class="arow on"><span class="dot"></span><div>' +
      "<b>Jane Advisor</b><small>Your Firm Name · jane.advisor@example.com · example-advisor.ca</small>" +
      "<small>Content</small></div></div></div>" +
      '<div class="h3">What this suggestion includes</div>' +
      '<p class="help">' +
      hi(channelsHelp()) +
      "</p>" +
      '<div class="ch req"><div class="chhd"><span class="ttl">' +
      hi(C.websiteLabel) +
      '</span><span class="reqbadge">Required</span></div>' +
      '<p class="help">' +
      helper +
      "</p></div>" +
      '<div class="ch"><div class="chhd"><span class="ttl">Social</span>' +
      '<span class="chbtn">Edit</span><span class="chbtn">Remove</span></div>' +
      '<div class="nets"><span class="chip">Facebook</span><span class="chip">LinkedIn</span><span class="chip">Instagram</span></div>' +
      '<div class="capbox">' +
      esc(POST.title) +
      ".\n\n" +
      esc(POST.url) +
      "</div></div>" +
      '<div class="ch"><div class="chhd"><span class="ttl">Email</span>' +
      '<span class="chbtn">Edit</span><span class="chbtn">Remove</span></div>' +
      '<p class="help"><b style="color:#2C3E50">Subject:</b> ' +
      esc(POST.title) +
      "</p>" +
      '<div class="capbox">A note from Jane Advisor at Your Firm Name. Here is a short read we thought you would find useful.</div></div>' +
      '<div class="over">Also send to</div>' +
      '<p class="help">The advisor is always included. Everyone gets the same email and buttons; the first person to confirm decides.</p>' +
      '<div class="h3" style="margin-top:16px">Email preview</div>' +
      '<div class="mini"><div class="minih"><b>Subject:</b> A post for you to review: ' +
      esc(POST.title) +
      '</div><div class="minib">' +
      "<div>Hi Jane,</div>" +
      '<p style="margin:6px 0;font-size:12.5px">' +
      hi(notice("you")) +
      "</p>" +
      '<div class="minic"><div class="minith">Budget</div><div><b style="font-size:12.5px">' +
      esc(POST.title) +
      '</b><div class="help">' +
      esc(POST.read) +
      " · Preview</div></div></div>" +
      '<div class="acts"><span class="act p">Approve (publish now)</span><span class="act">Schedule</span><span class="act">Choose something else</span></div>' +
      '<div class="will" data-testid="approving-will">' +
      hi(approvingWill()) +
      "</div>" +
      '<div class="help" style="margin-top:4px">Schedule lets them pick a date and time first. Choose something else opens their Content Library and changes nothing.</div>' +
      '<div class="foot">You received this because you are an approval contact for Jane Advisor. Unsubscribe from post suggestions.</div>' +
      "</div></div></div>" +
      '<div class="df"><button class="btn" type="button">Cancel</button><button class="btn primary" type="button">Send suggestion</button></div>' +
      "</aside>"
    );
  }

  function emailView() {
    return (
      '<div class="inbox"><div class="emwrap">' +
      '<div class="emmeta">' +
      "<div><b>From:</b> Post Suggestions</div>" +
      "<div><b>To:</b> Jane Advisor &lt;jane.advisor@example.com&gt;</div>" +
      "<div><b>Subject:</b> A post for you to review: " +
      esc(POST.title) +
      "</div></div>" +
      '<div class="embody">' +
      "<h1>Hi Jane, a post for you to review</h1>" +
      '<p class="notice">' +
      hi(notice("you")) +
      "</p>" +
      '<div class="ecard">' +
      '<div class="ethumb">Budget</div>' +
      "<h2>" +
      esc(POST.title) +
      "</h2>" +
      '<p class="ex">' +
      esc(POST.excerpt) +
      "</p>" +
      '<p class="muted">' +
      esc(POST.read) +
      ' · <a href="' +
      href("preview") +
      '">Preview</a></p>' +
      "<h3>What this suggestion includes</h3>" +
      "<ul>" +
      "<li><strong>" +
      hi(C.websiteLabel) +
      "</strong> — " +
      hi(C.detailUrl) +
      "</li>" +
      "<li><strong>Social</strong> — Facebook, LinkedIn, Instagram: " +
      esc(POST.title) +
      ". " +
      esc(POST.url) +
      "</li>" +
      "<li><strong>Email</strong> — Subject: " +
      esc(POST.title) +
      "</li>" +
      "</ul>" +
      '<div class="ebtns">' +
      '<a class="ebtn p" href="' +
      href("confirm") +
      '">Approve (publish now)</a>' +
      '<a class="ebtn" href="' +
      href("schedule") +
      '">Schedule</a>' +
      '<a class="ebtn" href="#">Choose something else</a>' +
      "</div>" +
      '<p class="chooshelp">Choose something else opens your Content Library so you can pick a different post. This suggestion stays open until it expires.</p>' +
      "</div>" +
      '<p class="expiry">' +
      esc(POST.expiry) +
      "</p>" +
      '<p class="efoot">You received this because you are an approval contact for Jane Advisor. <a href="#">Unsubscribe from post suggestions</a>.</p>' +
      "</div></div></div>"
    );
  }

  function postCard(banner) {
    return (
      '<section class="lcard">' +
      (banner ? '<div class="banner">' + hi(banner) + "</div>" : "") +
      '<div class="ethumb" style="height:140px">Budget</div>' +
      "<h2>" +
      esc(POST.title) +
      "</h2>" +
      "<p>" +
      esc(POST.excerpt) +
      "</p>" +
      '<p class="muted">' +
      esc(POST.read) +
      "</p></section>"
    );
  }
  function channelsCard(title) {
    return (
      '<section class="lcard"><h2>' +
      esc(title || "What this suggestion includes") +
      "</h2><ul>" +
      "<li><strong>" +
      hi(C.websiteLabel) +
      "</strong> — " +
      hi(C.detailUrl) +
      "</li>" +
      "<li><strong>Social</strong> — Facebook, LinkedIn, Instagram</li>" +
      "<li><strong>Email</strong> — Subject: " +
      esc(POST.title) +
      "</li></ul></section>"
    );
  }

  function landing() {
    const s = state.s;
    let inner = "";
    if (s === "preview") {
      inner =
        "<main>" +
        postCard(C.previewBanner) +
        channelsCard() +
        "</main>";
    } else if (s === "confirm") {
      inner =
        "<main><h1>Approve and publish now?</h1>" +
        '<nav class="lnav"><strong>Approve (publish now)</strong> <a href="' +
        href("schedule") +
        '">Schedule</a> <a href="#">Skip</a></nav>' +
        "<p>" +
        hi(notice("you")) +
        "</p>" +
        postCard() +
        channelsCard() +
        '<section class="lcard"><p style="margin-top:0"><button class="lbtn primary" type="button">Confirm: publish now</button></p></section></main>';
    } else if (s === "approved") {
      inner =
        "<main><h1>Published</h1>" +
        '<div class="ok"><p>' +
        hi(C.approvedLead) +
        '</p><p class="muted">It can take about 15 minutes to appear after the site package refreshes.</p></div>' +
        '<p><a class="lbtn primary" href="' +
        esc(POST.url) +
        '">' +
        hi(C.viewOn) +
        "</a></p>" +
        postCard() +
        channelsCard("What was approved") +
        "</main>";
    } else if (s === "schedule") {
      inner =
        "<main><h1>Schedule this post</h1>" +
        '<nav class="lnav"><a href="' +
        href("confirm") +
        '">Approve (publish now)</a> <strong>Schedule</strong> <a href="#">Skip</a></nav>' +
        "<p>" +
        hi(notice("you")) +
        "</p>" +
        postCard() +
        channelsCard() +
        '<section class="lcard"><label for="publishAt">Date and time (PT)</label>' +
        '<input id="publishAt" type="datetime-local" value="2026-12-10T09:00">' +
        '<p style="margin-top:14px"><a class="lbtn primary" href="' +
        href("scheduled") +
        '">Confirm schedule</a></p></section></main>';
    } else if (s === "scheduled") {
      inner =
        "<main><h1>Scheduled</h1>" +
        '<div class="ok"><p>' +
        hi(C.scheduledLead) +
        '</p><p class="muted">Nothing is live yet.</p></div>' +
        postCard() +
        channelsCard("What will go out") +
        "</main>";
    }
    return '<div class="land">' + inner + "</div>";
  }

  function body() {
    if (state.s === "drawer" || state.s === "will") return chrome(drawer("url"));
    if (state.s === "fallback") return chrome(drawer("none"));
    if (state.s === "email") return emailView();
    return landing();
  }

  function render() {
    document.body.innerHTML =
      mockbar() +
      '<div class="stagewrap"><div id="stage" class="' +
      (state.dev === "phone" ? "phone" : "desk") +
      '">' +
      body() +
      "</div></div>";
    document.title =
      "#1105 " +
      C.name +
      " — " +
      (STATES.find((x) => x[0] === state.s) || ["", state.s])[1];
    if (state.s === "will") {
      var el = document.querySelector(".mini");
      if (el) el.scrollIntoView({ block: "center" });
    }
  }

  read();
  render();
})();
