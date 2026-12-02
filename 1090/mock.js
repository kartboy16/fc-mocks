/* #1090 Send to multiple advisors — table paging mocks. Generic fixtures only. */
(function () {
  const DIR = window.MOCK_DIR === "b" ? "b" : "a";
  const MAX_SEND = 200;
  const DEFAULT_INCLUDE = ["content"];
  const DEFAULT_EXCLUDE = ["no-longer-a-client"];

  const CATS = [
    { slug: "content", name: "Content" },
    { slug: "email-content", name: "Email content" },
    { slug: "social", name: "Social" },
    { slug: "compliance", name: "Compliance" },
    { slug: "planning", name: "Planning" },
    { slug: "insurance", name: "Insurance" },
    { slug: "no-longer-a-client", name: "No longer a client" },
  ];
  const CAT_NAME = Object.fromEntries(CATS.map((c) => [c.slug, c.name]));

  const FIRST = [
    "Jane", "John", "Sam", "Pat", "Robin", "Alex", "Morgan", "Casey", "Taylor", "Jordan",
    "Riley", "Avery", "Quinn", "Cameron", "Drew", "Sage", "Jamie", "Kendall", "Reese", "Skyler",
    "Harper", "Rowan", "Parker", "Hayden", "Elliot", "Finley", "Blair", "Devon", "Shawn", "Chris",
    "Lee", "Kelly", "Dana", "Shannon", "Tracy", "Leslie", "Terry", "Peyton", "Sidney", "Marley",
  ];
  const LAST = [
    "Advisor", "Sample", "Planner", "Example", "Guest", "Partner", "Guide", "Consultant",
    "Specialist", "Colleague", "Member", "Contact", "Demo", "Prospect", "Holder", "Writer",
    "Speaker", "Neighbor", "Associate", "Officer",
  ];
  const FIRMS = [
    "Your Firm Name", "Example Wealth", "Example Advisors", "Sample Planning",
    "Example Group", "West Example Advisors", "North Example Wealth",
  ];

  function buildAdvisors() {
    const out = [];
    const total = 264;
    for (let i = 0; i < total; i++) {
      const first = FIRST[i % FIRST.length];
      const last = LAST[Math.floor(i / FIRST.length) % LAST.length];
      // Disambiguate repeats so sort stays stable and names stay generic.
      const suffix = i >= FIRST.length * LAST.length ? " " + (i + 1) : (Math.floor(i / (FIRST.length * LAST.length)) > 0 ? " " + (i + 1) : "");
      const name = first + " " + last + suffix;
      const firm = FIRMS[i % FIRMS.length];
      const email = (first + "." + last + (i + 1) + "@example.com").toLowerCase().replace(/\s+/g, "");
      const cats = [];
      if (i < 214) {
        cats.push("content");
        if (i % 3 === 0) cats.push("email-content");
        if (i % 4 === 0) cats.push("social");
        if (i % 7 === 0) cats.push("compliance");
        if (i % 5 === 0) cats.push("planning");
      } else if (i < 239) {
        cats.push("no-longer-a-client");
        if (i % 2 === 0) cats.push("content");
        if (i % 3 === 0) cats.push("email-content");
      } else {
        if (i % 2 === 0) cats.push("planning");
        if (i % 2 === 1) cats.push("insurance");
        if (i % 3 === 0) cats.push("social");
        if (i % 4 === 0) cats.push("email-content");
      }
      const tags = cats.filter((c) => c !== "content" && c !== "no-longer-a-client").map((c) => CAT_NAME[c] || c);
      if (!tags.length) tags.push("Website");
      let send = "HTML post";
      let sendTone = "ok";
      if (cats.includes("email-content")) send = "HTML + campaign";
      else if (i % 11 === 0) { send = "HTML · no email list"; sendTone = "wa"; }
      if (cats.includes("social") && sendTone === "ok") send = cats.includes("email-content") ? "HTML + campaign + social" : "HTML + social";
      out.push({
        id: "a" + String(i + 1).padStart(3, "0"),
        name,
        first,
        last,
        firm,
        email,
        cats,
        tags,
        send,
        sendTone,
      });
    }
    out.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }) || a.id.localeCompare(b.id));
    return out;
  }

  const ALL = buildAdvisors();

  const state = {
    dev: "desk",
    search: "",
    include: DEFAULT_INCLUDE.slice(),
    exclude: DEFAULT_EXCLUDE.slice(),
    page: 1,
    pageSize: 50,
    loaded: 50,
    selected: new Set(),
    selectAllMatching: false,
    capped: false,
    loading: false,
    openMenu: null, // 'include' | 'exclude'
    scene: "default",
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function matchesSearch(a, q) {
    if (!q) return true;
    const hay = [a.name, a.email, a.firm].concat(a.tags).join(" ").toLowerCase();
    return hay.includes(q);
  }

  function matchesFilters(a, include, exclude, search) {
    // Product: a non-empty search skips include (but not exclude or archive).
    if (!search && include.length) {
      for (let i = 0; i < include.length; i++) {
        if (a.cats.indexOf(include[i]) === -1) return false;
      }
    }
    for (let i = 0; i < exclude.length; i++) {
      if (a.cats.indexOf(exclude[i]) !== -1) return false;
    }
    return true;
  }

  function matchingSet() {
    const q = state.search.trim().toLowerCase();
    return ALL.filter((a) => matchesFilters(a, state.include, state.exclude, q) && matchesSearch(a, q));
  }

  function pruneSelection(list) {
    const keep = new Set(list.map((a) => a.id));
    const next = new Set();
    state.selected.forEach((id) => { if (keep.has(id)) next.add(id); });
    state.selected = next;
    if (state.selectAllMatching) {
      const cap = Math.min(list.length, MAX_SEND);
      const still = list.slice(0, cap).every((a) => state.selected.has(a.id));
      if (!still) {
        state.selectAllMatching = false;
        state.capped = false;
      }
    }
  }

  function resetPaging() {
    state.page = 1;
    state.loaded = state.pageSize;
  }

  function visibleRows(list) {
    if (DIR === "b") return list.slice(0, state.loaded);
    const start = (state.page - 1) * state.pageSize;
    return list.slice(start, start + state.pageSize);
  }

  function selectPage(list, on) {
    const rows = visibleRows(list);
    const next = new Set(state.selected);
    rows.forEach((a) => { if (on) next.add(a.id); else next.delete(a.id); });
    state.selected = next;
    state.selectAllMatching = false;
    state.capped = false;
  }

  function selectAllMatching(list) {
    const cap = Math.min(list.length, MAX_SEND);
    const next = new Set();
    list.slice(0, cap).forEach((a) => next.add(a.id));
    state.selected = next;
    state.selectAllMatching = true;
    state.capped = list.length > MAX_SEND;
  }

  function clearSelection() {
    state.selected = new Set();
    state.selectAllMatching = false;
    state.capped = false;
  }

  function nameBySlug(slug) { return CAT_NAME[slug] || slug; }

  function applyInclude(slug) {
    const has = state.include.indexOf(slug) !== -1;
    state.include = has ? state.include.filter((s) => s !== slug) : state.include.concat([slug]);
    state.exclude = state.exclude.filter((s) => state.include.indexOf(s) === -1);
    resetPaging();
    pruneSelection(matchingSet());
  }

  function applyExclude(slug) {
    const has = state.exclude.indexOf(slug) !== -1;
    state.exclude = has ? state.exclude.filter((s) => s !== slug) : state.exclude.concat([slug]);
    state.include = state.include.filter((s) => state.exclude.indexOf(s) === -1);
    resetPaging();
    pruneSelection(matchingSet());
  }

  function resetFilters() {
    state.include = DEFAULT_INCLUDE.slice();
    state.exclude = DEFAULT_EXCLUDE.slice();
    state.openMenu = null;
    resetPaging();
    pruneSelection(matchingSet());
  }

  function setSearch(v) {
    state.search = v;
    resetPaging();
    pruneSelection(matchingSet());
  }

  function pageCount(total) {
    return Math.max(1, Math.ceil(total / state.pageSize) || 1);
  }

  /* ---------- scenes from query string ---------- */
  function applyScene(scene) {
    state.scene = scene || "default";
    state.loading = false;
    state.search = "";
    state.include = DEFAULT_INCLUDE.slice();
    state.exclude = DEFAULT_EXCLUDE.slice();
    state.page = 1;
    state.pageSize = 50;
    state.loaded = 50;
    state.selected = new Set();
    state.selectAllMatching = false;
    state.capped = false;
    state.openMenu = null;
    const list = matchingSet();
    if (scene === "loading") {
      state.loading = true;
    } else if (scene === "empty") {
      state.search = "xyzzy";
    } else if (scene === "nofilter") {
      state.include = ["content", "compliance", "insurance"];
    } else if (scene === "search") {
      state.search = "Jane";
    } else if (scene === "page2") {
      state.page = 2;
      if (DIR === "b") state.loaded = 100;
    } else if (scene === "last" || scene === "partial") {
      if (DIR === "a") state.page = pageCount(list.length);
      else state.loaded = list.length;
    } else if (scene === "selpage") {
      list.slice(0, 50).forEach((a) => state.selected.add(a.id));
    } else if (scene === "selall") {
      const under = ALL.filter((a) => a.cats.indexOf("content") !== -1 && a.cats.indexOf("email-content") !== -1 && a.cats.indexOf("no-longer-a-client") === -1);
      // Use a tighter include so the matching set is under the 200 cap.
      state.include = ["content", "email-content"];
      const m = matchingSet();
      selectAllMatching(m);
    } else if (scene === "capped") {
      selectAllMatching(list);
      if (DIR === "a") state.page = pageCount(list.length);
      else state.loaded = list.length;
    } else if (scene === "persist") {
      list.slice(0, 50).forEach((a) => state.selected.add(a.id));
      if (DIR === "a") state.page = 2;
      else state.loaded = 100;
    }
  }

  function qsWrite() {
    const q = new URLSearchParams();
    if (state.dev === "phone") q.set("phone", "1");
    if (state.scene && state.scene !== "default") q.set("s", state.scene);
    const qs = q.toString();
    const url = location.pathname + (qs ? "?" + qs : "") + location.hash;
    history.replaceState(null, "", url);
  }

  /* ---------- render ---------- */
  function chipList(slugs, tone) {
    if (!slugs.length) return "";
    return slugs.map((s) => '<span class="x-chip ' + tone + '">' + (tone === "inc" ? "Include: " : "Exclude: ") + esc(nameBySlug(s)) + "</span>").join("");
  }

  function multiSelect(side) {
    const slugs = side === "include" ? state.include : state.exclude;
    const other = side === "include" ? state.exclude : state.include;
    const open = state.openMenu === side;
    const labels = slugs.map(nameBySlug);
    const btnInner = labels.length
      ? labels.map((n) => '<span class="x-chip ' + (side === "include" ? "inc" : "exc") + '">' + esc(n) + "</span>").join("")
      : '<span class="ph">Choose categories</span>';
    let dd = "";
    if (open) {
      dd = '<div class="x-msdd" role="listbox">';
      CATS.forEach((c) => {
        const blocked = other.indexOf(c.slug) !== -1;
        const on = slugs.indexOf(c.slug) !== -1;
        const label = blocked ? (side === "include" ? "In exclude" : "In include") : "";
        dd += '<div class="x-msrow' + (on ? " on" : "") + (blocked ? " blocked" : "") + '"' +
          (blocked ? "" : ' onclick="event.stopPropagation();toggleCat(\'' + side + "','" + c.slug + "')\"") + ">" +
          '<input type="checkbox"' + (on ? " checked" : "") + (blocked ? " disabled" : "") + ">" +
          esc(c.name) + (blocked ? "<small>" + label + "</small>" : "") +
          "</div>";
      });
      dd += "</div>";
    }
    const hint = side === "include" ? '<div class="x-hint">Advisors must have every selected include category.</div>' : "";
    return '<div class="x-ms">' +
      '<label class="x-mslab">' + (side === "include" ? "Include categories" : "Exclude categories") + "</label>" +
      '<button type="button" class="x-msbtn" onclick="event.stopPropagation();toggleMenu(\'' + side + '\')">' + btnInner + "</button>" +
      hint + dd + "</div>";
  }

  function filters(list) {
    const shown = state.loading ? "Loading advisors…" : (list.length + " matching (" + "archive always hidden)");
    return '<div class="x-filt" data-testid="stma-category-filters">' +
      '<div class="x-fh">Who appears in the list</div>' +
      '<div class="x-msrow2">' + multiSelect("include") + multiSelect("exclude") + "</div>" +
      '<div class="x-fsum" aria-live="polite">' +
        (state.include.length ? chipList(state.include, "inc") : '<span class="x-mut">Include: all categories</span>') +
        (state.exclude.length ? chipList(state.exclude, "exc") : '<span class="x-mut">Exclude: none</span>') +
        '<span class="x-mut">· ' + esc(shown) + "</span>" +
        '<span class="sp"></span>' +
        '<button type="button" class="link" onclick="resetFilters()">Reset filters</button>' +
      "</div></div>";
  }

  function banner(list, rows) {
    const total = list.length;
    const nSel = state.selected.size;
    const pageAllOn = rows.length > 0 && rows.every((a) => state.selected.has(a.id));
    const loadedWord = DIR === "b" ? "loaded advisors" : "on this page";
    if (state.selectAllMatching && state.capped) {
      const missed = rows.filter((a) => !state.selected.has(a.id)).length;
      let extra = "";
      if (missed && DIR === "a") {
        extra = " " + missed + " on this page were not included because this send is limited to " + MAX_SEND + ".";
      } else if (DIR === "b" && nSel < total) {
        extra = " The remaining " + (total - nSel) + " were not included because this send is limited to " + MAX_SEND + ".";
      }
      return '<div class="x-banner warn">' +
        "This send is limited to " + MAX_SEND + " advisors. The first " + MAX_SEND + " of " + total + " matching advisors were selected." +
        extra +
        ' <button type="button" class="link" onclick="clearSel()">Clear selection</button></div>';
    }
    if (state.selectAllMatching && nSel === total && total > 0) {
      return '<div class="x-banner ok">All ' + total + " matching advisors selected. " +
        '<button type="button" class="link" onclick="clearSel()">Clear selection</button></div>';
    }
    if (pageAllOn && nSel < total) {
      const n = rows.length;
      const verb = DIR === "b" ? ("All " + n + " loaded advisors selected.") : ("All " + n + " on this page selected.");
      return '<div class="x-banner">' + verb +
        ' <button type="button" class="link" onclick="selectMatching()">Select all ' + total + " matching advisors</button></div>";
    }
    return "";
  }

  function showingText(list, rows) {
    const total = list.length;
    if (!total) return "";
    if (DIR === "b") {
      return "Showing " + rows.length + " of " + total;
    }
    const start = (state.page - 1) * state.pageSize + 1;
    const end = (state.page - 1) * state.pageSize + rows.length;
    return "Showing " + start + "–" + end + " of " + total;
  }

  function pager(list) {
    if (DIR === "b") {
      const more = state.loaded < list.length;
      return '<div class="x-pager">' +
        '<span>' + showingText(list, visibleRows(list)) + "</span>" +
        '<span class="sp"></span>' +
        (more
          ? '<button type="button" class="x-btn o" onclick="loadMore()">Load more</button>'
          : '<span class="x-mut">All matching advisors loaded</span>') +
        "</div>";
    }
    const total = list.length;
    const pages = pageCount(total);
    return '<div class="x-pager">' +
      "<span>" + showingText(list, visibleRows(list)) + "</span>" +
      '<span class="sp"></span>' +
      '<label>Rows per page <select onchange="setPageSize(this.value)">' +
        [25, 50, 100].map((n) => '<option value="' + n + '"' + (state.pageSize === n ? " selected" : "") + ">" + n + "</option>").join("") +
      "</select></label>" +
      '<button type="button" class="x-pgbtn" ' + (state.page <= 1 ? "disabled" : 'onclick="gotoPage(' + (state.page - 1) + ')"') + ">Previous</button>" +
      "<span>Page " + state.page + " of " + pages + "</span>" +
      '<button type="button" class="x-pgbtn" ' + (state.page >= pages ? "disabled" : 'onclick="gotoPage(' + (state.page + 1) + ')"') + ">Next</button>" +
      "</div>";
  }

  function table(list) {
    const rows = visibleRows(list);
    const pageAllOn = rows.length > 0 && rows.every((a) => state.selected.has(a.id));
    const pageSome = rows.some((a) => state.selected.has(a.id));
    const aria = DIR === "b"
      ? (pageAllOn ? "All " + rows.length + " loaded advisors selected" : "Select the " + rows.length + " loaded advisors")
      : (pageAllOn ? "All " + rows.length + " on this page selected" : "Select the " + rows.length + " on this page");
    let h = banner(list, rows);
    h += '<div class="x-list">';
    h += '<div class="x-count">' + showingText(list, rows) + "</div>";
    h += '<div class="x-tblwrap"><div class="x-tbl" role="table">';
    h += '<div class="x-tr x-th" role="row">' +
      '<span><input type="checkbox" ' + (pageAllOn ? "checked" : "") +
      (pageSome && !pageAllOn ? " data-indeterminate=1" : "") +
      ' aria-label="' + esc(aria) + '" onchange="togglePage(this.checked)"></span>' +
      "<span>Advisor</span><span class=\"desk-only\">Products</span><span class=\"desk-only\">This send</span></div>";
    rows.forEach((a) => {
      const on = state.selected.has(a.id);
      const extra = '<span class="phone-only">' + a.tags.map((t) => '<span class="x-tag">' + esc(t) + "</span>").join("") +
        ' <span class="x-pill ' + a.sendTone + '">' + esc(a.send) + "</span></span>";
      h += '<div class="x-tr' + (on ? " on" : "") + '" role="row" onclick="toggleOne(\'' + a.id + '\')">' +
        '<span><input type="checkbox" ' + (on ? "checked" : "") + ' aria-label="' + esc(a.name) + '" onclick="event.stopPropagation();toggleOne(\'' + a.id + '\')"></span>' +
        "<span><b>" + esc(a.name) + "</b><small>" + esc(a.firm) + " · " + esc(a.email) + "</small>" + extra + "</span>" +
        '<span class="desk-only">' + a.tags.map((t) => '<span class="x-tag">' + esc(t) + "</span>").join("") + "</span>" +
        '<span class="desk-only"><span class="x-pill ' + a.sendTone + '">' + esc(a.send) + "</span></span>" +
        "</div>";
    });
    h += "</div></div>";
    h += pager(list);
    h += "</div>";
    return h;
  }

  function listBody(list) {
    if (state.loading) {
      return '<div class="x-loading"><span class="spin"></span> Loading advisors…</div>';
    }
    const q = state.search.trim();
    if (!list.length && q) {
      return '<div class="x-empty"><b>No advisors match that search</b><p>Try a different name, email, firm or tag.</p>' +
        '<button type="button" class="x-btn o" onclick="setSearch(\'\')">Clear search</button></div>';
    }
    if (!list.length) {
      return '<div class="x-empty" data-testid="stma-empty-filters"><b>No advisors match these filters</b>' +
        "<p>Widen include, clear exclude, or reset to defaults.</p>" +
        '<button type="button" class="x-btn o" onclick="resetFilters()">Reset filters</button></div>';
    }
    return table(list);
  }

  function modal() {
    const list = matchingSet();
    const nSel = state.selected.size;
    return '<div class="x-smodal" role="dialog" aria-labelledby="stma-title">' +
      '<div class="x-smh"><div><b id="stma-title">Send to multiple advisors</b><small>Market update — December</small></div>' +
      '<button type="button" class="x-x" aria-label="Close" onclick="toast(\'Closes the modal\')">×</button></div>' +
      '<div class="x-body" onclick="closeMenus(event)">' +
        '<div class="x-pc"><div class="x-thumb" aria-hidden="true"></div><div>' +
          "<b>Market update — December</b>" +
          "<p>Scheduled HTML post for Your Firm Name’s Insights page.</p>" +
          "<small>example-advisor.ca/insights/market-update-december</small>" +
        "</div></div>" +
        '<div class="x-steps"><span class="n">1 Advisors</span><span>2 Extras</span><span>3 Review</span><span>4 Done</span></div>' +
        filters(list) +
        '<div class="x-sr"><input class="x-in" type="search" placeholder="Search by name, email, firm or tag" aria-label="Search advisors" value="' + esc(state.search) + '" oninput="onSearch(this.value)"></div>' +
        listBody(list) +
      "</div>" +
      '<div class="x-foot">' +
        '<span class="sel">' + (state.loading ? "Loading advisors…" : (nSel + " selected")) + "</span>" +
        (nSel && !state.loading ? ' <button type="button" class="link" onclick="clearSel()">Clear selection</button>' : "") +
        '<span class="sp"></span>' +
        (nSel && !state.loading
          ? '<button type="button" class="x-btn" onclick="goNext()">Next</button>'
          : '<button type="button" class="x-btn" disabled>Next</button>') +
      "</div></div>";
  }

  function chrome() {
    return '<div class="app"><aside class="rail"><div class="logo">Your<br>Firm</div>' +
      "<nav><button>Home</button><button class=\"on\">Content</button><button>Email</button><button>Advisors</button></nav></aside>" +
      '<div class="main"><h1>Content library</h1><div class="tabs"><div class="tab on">Content</div><div class="tab">Website</div><div class="tab">Social</div></div>' +
      '<div class="card"><b>Market update — December</b><small>HTML post · ready to send</small></div>' +
      '<div class="card"><b>RRSP deadline reminder</b><small>HTML post</small></div>' +
      "</div></div>" +
      '<div class="scrim"></div>' + modal();
  }

  function mockbar() {
    const scenes = DIR === "a"
      ? [
          ["default", "Page 1"],
          ["page2", "Page 2"],
          ["partial", "Last page"],
          ["selpage", "Page selected"],
          ["persist", "Selection across pages"],
          ["selall", "All matching (under cap)"],
          ["capped", "Over 200 cap"],
          ["search", "Search Jane"],
          ["empty", "No matches"],
          ["nofilter", "Empty filters"],
          ["loading", "Loading"],
        ]
      : [
          ["default", "First 50"],
          ["page2", "Loaded 100"],
          ["partial", "All loaded"],
          ["selpage", "Loaded selected"],
          ["persist", "Selection kept"],
          ["selall", "All matching (under cap)"],
          ["capped", "Over 200 cap"],
          ["search", "Search Jane"],
          ["empty", "No matches"],
          ["nofilter", "Empty filters"],
          ["loading", "Loading"],
        ];
    const other = DIR === "a" ? "b-load-more.html" : "a-pages.html";
    const otherLabel = DIR === "a" ? "B Load more" : "A Pages";
    let s = '<div class="mockbar"><a href="index.html">#1090 hub</a> · ' +
      (DIR === "a" ? "<b>A Pages</b> (recommended)" : "<b>B Load more</b>") +
      ' · <a href="' + other + (state.dev === "phone" ? "?phone=1" : "") + '">' + otherLabel + "</a>" +
      ' · <a href="build-contract.html">Contract</a>' +
      '<span class="sp"></span>' +
      '<button type="button"' + (state.dev === "desk" ? ' class="on"' : "") + " onclick=\"setDev('desk')\">Desktop</button>" +
      '<button type="button"' + (state.dev === "phone" ? ' class="on"' : "") + " onclick=\"setDev('phone')\">390</button>" +
      '</div><div class="mockbar row2">States:';
    scenes.forEach((sc) => {
      s += ' <button type="button"' + (state.scene === sc[0] ? ' class="on"' : "") + " onclick=\"setScene('" + sc[0] + "')\">" + sc[1] + "</button>";
    });
    s += "</div>";
    return s;
  }

  function render() {
    const root = document.getElementById("root");
    root.innerHTML = mockbar() + '<div class="stagewrap"><div id="stage" class="' + (state.dev === "phone" ? "phone" : "desk") + '">' + chrome() + "</div></div>";
    root.querySelectorAll("input[data-indeterminate]").forEach((el) => { el.indeterminate = true; });
    qsWrite();
  }

  window.setDev = function (d) {
    state.dev = d;
    render();
  };
  window.setScene = function (s) {
    applyScene(s);
    render();
  };
  window.toggleMenu = function (side) {
    state.openMenu = state.openMenu === side ? null : side;
    render();
  };
  window.closeMenus = function (e) {
    if (!state.openMenu) return;
    if (e && e.target && e.target.closest && e.target.closest(".x-ms")) return;
    state.openMenu = null;
    render();
  };
  window.toggleCat = function (side, slug) {
    if (side === "include") applyInclude(slug);
    else applyExclude(slug);
    state.scene = "default";
    render();
  };
  window.resetFilters = function () {
    resetFilters();
    state.search = "";
    state.scene = "default";
    render();
  };
  window.onSearch = function (v) {
    setSearch(v);
    state.scene = v ? "search" : "default";
    render();
    const input = document.querySelector(".x-in");
    if (input) {
      input.focus();
      const len = input.value.length;
      try { input.setSelectionRange(len, len); } catch (e) {}
    }
  };
  window.setSearch = function (v) {
    setSearch(v);
    state.scene = v ? "search" : "default";
    render();
  };
  window.togglePage = function (on) {
    selectPage(matchingSet(), on);
    state.scene = "default";
    render();
  };
  window.toggleOne = function (id) {
    const next = new Set(state.selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    state.selected = next;
    state.selectAllMatching = false;
    state.capped = false;
    state.scene = "default";
    render();
  };
  window.selectMatching = function () {
    selectAllMatching(matchingSet());
    state.scene = state.capped ? "capped" : "selall";
    render();
  };
  window.clearSel = function () {
    clearSelection();
    state.scene = "default";
    render();
  };
  window.gotoPage = function (p) {
    state.page = p;
    state.openMenu = null;
    state.scene = p === 1 ? "default" : "page2";
    render();
  };
  window.setPageSize = function (n) {
    state.pageSize = Number(n) || 50;
    resetPaging();
    state.scene = "default";
    render();
  };
  window.loadMore = function () {
    state.loaded = Math.min(matchingSet().length, state.loaded + state.pageSize);
    state.scene = state.loaded >= matchingSet().length ? "partial" : "page2";
    render();
  };
  window.goNext = function () {
    const n = state.selected.size;
    toast("Goes to Extras with " + n + " selected advisor" + (n === 1 ? "" : "s") + ".");
  };
  window.toast = function (msg) {
    let t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.style.cssText = "position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#323232;color:#fff;border-radius:6px;padding:10px 16px;font-size:13px;z-index:500;max-width:90%";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(window._tt);
    window._tt = setTimeout(() => { t.style.display = "none"; }, 2200);
  };

  function boot() {
    const q = new URLSearchParams(location.search);
    if (q.get("phone") === "1" || q.get("dev") === "phone") state.dev = "phone";
    if (q.get("dev") === "desk") state.dev = "desk";
    applyScene(q.get("s") || "default");
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
