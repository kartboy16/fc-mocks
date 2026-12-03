/* #1120 Send to multiple advisors — Review tab bar overflow mocks. Generic fixtures only. */
(function () {
  const DIR = window.MOCK_DIR || "a";
  const FIRST = [
    "Jane", "John", "Sam", "Pat", "Alex", "Morgan", "Taylor", "Jordan",
    "Casey", "Riley", "Avery", "Quinn", "Cameron", "Drew", "Reese", "Harper",
    "Rowan", "Skyler", "Finley", "Hayden", "Parker", "Sage", "Blake", "Dakota",
    "Emerson", "Jamie", "Kendall", "Logan", "Micah", "Peyton", "Robin", "Shawn"
  ];
  const SURNAMES = [
    "Advisor", "Sample", "Planner", "Example", "Client", "Partner", "Guide", "Associate",
    "Advisor", "Sample", "Planner", "Example", "Client", "Partner", "Guide", "Associate",
    "Advisor", "Sample", "Planner", "Example", "Client", "Partner", "Guide", "Associate",
    "Advisor", "Sample", "Planner", "Example", "Client", "Partner", "Guide", "Associate"
  ];
  const FIRMS = ["Your Firm Name", "Example Wealth"];
  const GET_SETS = [
    ["HTML", "Advisor email", "Compliance"],
    ["HTML"],
    ["HTML", "Social"],
    ["HTML", "Advisor email"],
    ["HTML", "Compliance"]
  ];

  const ALL = FIRST.map(function (first, i) {
    const name = first + " " + SURNAMES[i];
    const firm = FIRMS[i % FIRMS.length];
    const email = first.toLowerCase() + "." + SURNAMES[i].toLowerCase() + "@example.com";
    return { id: "a" + (i + 1), first: first, name: name, firm: firm, email: email, gets: GET_SETS[i % GET_SETS.length] };
  });

  const state = {
    count: 32,
    tab: 0,
    dev: "desk"
  };

  function advisors() {
    return ALL.slice(0, state.count);
  }

  function current() {
    const list = advisors();
    return list[Math.min(state.tab, list.length - 1)] || list[0];
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function qs() {
    const q = new URLSearchParams();
    if (state.dev === "phone") q.set("phone", "1");
    if (state.count === 3) q.set("n", "3");
    const s = q.toString();
    return s ? "?" + s : "";
  }

  function href(page) {
    return page + qs();
  }

  function readQuery() {
    const q = new URLSearchParams(location.search);
    if (q.get("phone") === "1" || q.get("dev") === "phone") state.dev = "phone";
    if (q.get("n") === "3") state.count = 3;
    if (q.get("n") === "32") state.count = 32;
  }

  function writeQuery() {
    const url = location.pathname + qs() + location.hash;
    history.replaceState(null, "", url);
  }

  function setDev(dev) {
    state.dev = dev;
    writeQuery();
    render();
  }

  function setCount(n) {
    state.count = n;
    state.tab = 0;
    writeQuery();
    render();
  }

  function setTab(i, fromKey) {
    const list = advisors();
    state.tab = Math.max(0, Math.min(i, list.length - 1));
    render();
    const el = document.querySelector('.adv-tab[aria-selected="true"]');
    if (el) {
      el.scrollIntoView({ inline: "center", block: "nearest", behavior: fromKey ? "smooth" : "smooth" });
      if (fromKey) el.focus();
    }
    updateFades();
  }

  function toast(msg) {
    window.alert(msg);
  }

  function chevron(dir) {
    if (dir === "left") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8.59 16.59 10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>';
  }

  function tabBar(list) {
    const isToday = DIR === "today";
    const isB = DIR === "b";
    const tabs = list.map(function (a, i) {
      return '<button type="button" class="adv-tab" role="tab" id="tab-' + a.id + '" aria-controls="panel-' + a.id + '" aria-selected="' + (i === state.tab ? "true" : "false") + '" tabindex="' + (i === state.tab ? "0" : "-1") + '" data-i="' + i + '">' + esc(a.first) + "</button>";
    }).join("");
    const arrows = isB
      ? '<button type="button" class="tab-arrow left" aria-label="Scroll tabs left" data-act="scroll-left">' + chevron("left") + "</button>"
      : "";
    const arrowsR = isB
      ? '<button type="button" class="tab-arrow right" aria-label="Scroll tabs right" data-act="scroll-right">' + chevron("right") + "</button>"
      : "";
    const fades = (!isToday && !isB)
      ? '<span class="fade l" aria-hidden="true"></span><span class="fade r" aria-hidden="true"></span>'
      : "";
    const wrapCls = "tab-wrap" + (isB ? " arrows" : "") + (isToday ? " bug" : "");
    return '<div class="' + wrapCls + '">' +
      fades +
      '<div class="tab-row">' +
        arrows +
        '<div class="tab-scroll" role="tablist" aria-label="Selected advisors">' +
          '<div class="tab-list">' + tabs + "</div>" +
        "</div>" +
        arrowsR +
      "</div>" +
    "</div>";
  }

  function preview(a) {
    const extras = [];
    if (a.gets.indexOf("Social") !== -1) {
      extras.push('<div class="extra"><b>Social</b><p>A short update for the live article on the advisor’s site.</p></div>');
    }
    if (a.gets.indexOf("Advisor email") !== -1) {
      extras.push('<div class="extra"><b>Advisor email</b><p>To ' + esc(a.email) + ' · Market update — December</p></div>');
    }
    if (a.gets.indexOf("Compliance") !== -1) {
      extras.push('<div class="extra"><b>Compliance</b><p>Email to compliance with a PDF of the HTML post.</p></div>');
    }
    return '<div class="review-col preview" role="tabpanel" id="panel-' + a.id + '" aria-labelledby="tab-' + a.id + '">' +
      tabBar(advisors()) +
      '<p class="preview-title">Preview · ' + esc(a.name) + "</p>" +
      '<div class="preview-card"><div class="x-thumb" aria-hidden="true"></div><div><b>Market update — December</b><p>A brief look at markets this month for clients of ' + esc(a.firm) + ".</p></div></div>" +
      extras.join("") +
    "</div>";
  }

  function who(list) {
    const html = list.length;
    const social = list.filter(function (a) { return a.gets.indexOf("Social") !== -1; }).length;
    const email = list.filter(function (a) { return a.gets.indexOf("Advisor email") !== -1; }).length;
    const comp = list.filter(function (a) { return a.gets.indexOf("Compliance") !== -1; }).length;
    const rows = list.map(function (a) {
      return '<div class="who-row" role="row">' +
        '<span><span class="nm">' + esc(a.name) + '</span><span class="firm">' + esc(a.firm) + "</span></span>" +
        '<span><span class="pill ok">' + esc(a.gets.join(" + ")) + "</span></span>" +
        "<span>" + (a.gets.indexOf("Advisor email") !== -1 ? '<span class="pill">To ' + esc(a.email) + "</span>" : "—") + "</span>" +
      "</div>";
    }).join("");
    return '<div class="review-col who">' +
      '<b class="title">Who gets what</b>' +
      '<div class="pills">' +
        '<span class="pill ok">' + html + " get HTML</span>" +
        (social ? '<span class="pill ok">' + social + " get social</span>" : "") +
        (email ? '<span class="pill ok">' + email + " get advisor email</span>" : "") +
        (comp ? '<span class="pill ok">' + comp + " get compliance</span>" : "") +
      "</div>" +
      '<div class="who-table" role="table">' +
        '<div class="who-row head" role="row"><span>Advisor</span><span>Gets</span><span>Notes</span></div>' +
        rows +
      "</div>" +
    "</div>";
  }

  function modal() {
    const a = current();
    return '<div class="x-smodal" role="dialog" aria-labelledby="stma-title">' +
      '<div class="x-smh"><div><b id="stma-title">Send to multiple advisors</b><small>Market update — December</small></div>' +
      '<button type="button" class="x-x" aria-label="Close">×</button></div>' +
      '<div class="x-body">' +
        '<div class="x-pc"><div class="x-thumb" aria-hidden="true"></div><div><b>Market update — December</b><p>A brief look at markets this month.</p></div></div>' +
        '<div class="x-steps" aria-label="Steps">' +
          '<span class="done">✓ Advisors</span><span class="done">✓ Extras</span><span class="n" aria-current="step">3 Review</span><span>4 Done</span>' +
        "</div>" +
        '<p class="x-meta">Publish: <b>Now</b> · Status: <b>Publish</b> · Comments: <b>Off</b></p>' +
        '<div class="review-grid">' + preview(a) + who(advisors()) + "</div>" +
      "</div>" +
      '<div class="x-foot"><button type="button" class="x-btn o">Back</button><span class="sp"></span>' +
      '<button type="button" class="x-btn">Send to advisors</button></div>' +
    "</div>";
  }

  function chrome() {
    return '<div class="app"><aside class="rail"><div class="logo">FC</div><nav>' +
      '<button type="button">Home</button><button type="button" class="on">Content</button><button type="button">Advisors</button>' +
      "</nav></aside><main class=\"main\"><h1>Content</h1>" +
      '<div class="tabs"><span class="tab on">Posts</span><span class="tab">Library</span></div>' +
      '<div class="card"><b>Market update — December</b><small>HTML post · ready to send</small></div>' +
      "</main></div>" +
      '<div class="scrim"></div>' + modal();
  }

  function dirLabel() {
    if (DIR === "today") return "Today (bug)";
    if (DIR === "a") return "A · fade (recommended)";
    return "B · arrows";
  }

  function mockbar() {
    const note = DIR === "today"
      ? "Today: the tab bar keeps growing and runs past the dialog edge. Later advisors can’t be reached. Toggle 32 advisors on desktop to see it."
      : (DIR === "a"
        ? "A: the tab bar stops at the dialog width. Scroll sideways (trackpad, touch, or shift+wheel). Fades hint that more tabs are off-screen. The active tab stays in view. No arrow buttons."
        : "B: same cap and sideways scroll, with arrow buttons at each end instead of a fade. Arrows disable at the ends. Keyboard still moves between tabs.");
    return '<div class="mockbar">' +
      '<strong>#1120</strong>' +
      ' <a href="' + href("index.html") + '">Hub</a>' +
      ' · <a href="' + href("today.html") + '"' + (DIR === "today" ? ' style="font-weight:700"' : "") + ">Today</a>" +
      ' · <a href="' + href("a-fade.html") + '"' + (DIR === "a" ? ' style="font-weight:700"' : "") + ">A fade</a>" +
      ' · <a href="' + href("b-arrows.html") + '"' + (DIR === "b" ? ' style="font-weight:700"' : "") + ">B arrows</a>" +
      ' · <a href="' + href("build-contract.html") + '">Contract</a>' +
      '<span class="sp"></span>' +
      '<span class="grp">Count' +
        '<button type="button"' + (state.count === 3 ? ' class="on"' : "") + " data-act=\"count-3\">3 advisors</button>" +
        '<button type="button"' + (state.count === 32 ? ' class="on"' : "") + " data-act=\"count-32\">32 advisors</button>" +
      "</span>" +
      '<span class="grp">Device' +
        '<button type="button"' + (state.dev !== "phone" ? ' class="on"' : "") + " data-act=\"dev-desk\">Desktop</button>" +
        '<button type="button"' + (state.dev === "phone" ? ' class="on"' : "") + " data-act=\"dev-phone\">390</button>" +
      "</span>" +
      (state.count > 3 ? '<button type="button" data-act="last">Select last advisor</button>' : "") +
      '<span class="note">' + esc(dirLabel()) + " — " + note + "</span>" +
    "</div>";
  }

  function updateFades() {
    const wrap = document.querySelector(".tab-wrap");
    const scroller = document.querySelector(".tab-scroll");
    if (!wrap || !scroller) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const overflowing = max > 2;
    const left = scroller.scrollLeft > 2;
    const right = scroller.scrollLeft < max - 2;
    wrap.classList.toggle("has-left", overflowing && left);
    wrap.classList.toggle("has-right", overflowing && right);
    const lbtn = wrap.querySelector(".tab-arrow.left");
    const rbtn = wrap.querySelector(".tab-arrow.right");
    if (lbtn) lbtn.disabled = !overflowing || !left;
    if (rbtn) rbtn.disabled = !overflowing || !right;
    // Hide arrows entirely when everything fits (3 advisors).
    if (DIR === "b") {
      wrap.classList.toggle("arrows", overflowing);
    }
  }

  function bind() {
    document.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        const act = btn.getAttribute("data-act");
        if (act === "count-3") setCount(3);
        if (act === "count-32") setCount(32);
        if (act === "dev-desk") setDev("desk");
        if (act === "dev-phone") setDev("phone");
        if (act === "last") setTab(advisors().length - 1);
        if (act === "scroll-left") {
          const sc = document.querySelector(".tab-scroll");
          if (sc) sc.scrollBy({ left: -200, behavior: "smooth" });
        }
        if (act === "scroll-right") {
          const sc = document.querySelector(".tab-scroll");
          if (sc) sc.scrollBy({ left: 200, behavior: "smooth" });
        }
        e.stopPropagation();
      });
    });
    document.querySelectorAll(".adv-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTab(Number(btn.getAttribute("data-i")));
      });
    });
    const list = document.querySelector('[role="tablist"]');
    if (list) {
      list.addEventListener("keydown", function (e) {
        const n = advisors().length;
        if (e.key === "ArrowRight") { e.preventDefault(); setTab(state.tab + 1, true); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); setTab(state.tab - 1, true); }
        else if (e.key === "Home") { e.preventDefault(); setTab(0, true); }
        else if (e.key === "End") { e.preventDefault(); setTab(n - 1, true); }
      });
    }
    const scroller = document.querySelector(".tab-scroll");
    if (scroller) {
      scroller.addEventListener("scroll", updateFades, { passive: true });
      // After paint, if a tab is selected, keep it in view (e.g. after render).
      const active = document.querySelector('.adv-tab[aria-selected="true"]');
      if (active && DIR !== "today") {
        active.scrollIntoView({ inline: "center", block: "nearest" });
      }
    }
    const close = document.querySelector(".x-x");
    if (close) close.addEventListener("click", function () { toast("Closes the modal"); });
    updateFades();
    // Second pass after layout (fonts / 390 stage).
    requestAnimationFrame(updateFades);
  }

  function render() {
    const root = document.getElementById("root");
    const bug = DIR === "today" && state.count > 3;
    root.innerHTML = mockbar() +
      '<div class="stagewrap"><div id="stage" class="' + (state.dev === "phone" ? "phone" : "desk") + (bug ? " bug" : "") + '">' +
      chrome() + "</div></div>";
    bind();
  }

  window.setDev = setDev;
  window.setCount = setCount;
  window.setTab = setTab;
  readQuery();
  render();
})();
