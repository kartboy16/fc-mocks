(function () {
  const state = { dir: "a", s: "list", dev: "desk", q: "", typing: false };
  let debounceTimer = null;
  let bootOpts = { dir: "a", s: "list" };

  function D() { return window.FC1062; }
  function C() { return D().copy; }
  function isToday() { return state.s === "today"; }
  function isB() { return state.dir === "b"; }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function cleanSearch(value) {
    const q = String(value == null ? "" : value).trim().toLowerCase().slice(0, 254);
    return q.length >= D().minChars ? q : "";
  }

  function nameOf(p) {
    return [p.first, p.last].filter(Boolean).join(" ").trim() || "—";
  }

  function tokens(q) {
    return q.split(/\s+/).filter(Boolean);
  }

  function matchesNameOrEmail(p, q) {
    if (!q) return true;
    const email = String(p.email || "").toLowerCase();
    const first = String(p.first || "").toLowerCase();
    const last = String(p.last || "").toLowerCase();
    const full = (first + " " + last).trim();
    const hay = (full + " " + email).trim();
    const parts = tokens(q);
    if (parts.length > 1) {
      return parts.every(function (t) { return hay.indexOf(t) !== -1; });
    }
    return email.indexOf(q) !== -1 || first.indexOf(q) !== -1 || last.indexOf(q) !== -1 || full.indexOf(q) !== -1;
  }

  function matchesEmailOnly(p, q) {
    if (!q) return true;
    return String(p.email || "").toLowerCase().indexOf(q) !== -1;
  }

  function highlight(text, q) {
    const raw = String(text == null ? "" : text);
    if (!q) return esc(raw);
    const parts = tokens(q);
    if (!parts.length) return esc(raw);
    const re = new RegExp("(" + parts.map(function (t) {
      return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("|") + ")", "ig");
    let out = "";
    let last = 0;
    raw.replace(re, function (m, _g, i) {
      out += esc(raw.slice(last, i)) + "<mark class=\"hlit\">" + esc(m) + "</mark>";
      last = i + m.length;
      return m;
    });
    out += esc(raw.slice(last));
    return out;
  }

  function chip(status) {
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    return "<span class=\"chip " + esc(status) + "\">" + esc(label) + "</span>";
  }

  function tagsOf(p) {
    if (!p.tags || !p.tags.length) return "—";
    return p.tags.map(function (t) { return "<span class=\"tag\">" + esc(t) + "</span>"; }).join("");
  }

  function basePeople() {
    return D().people.slice();
  }

  function visibleRows() {
    const q = cleanSearch(state.q);
    if (state.s === "loading") return [];
    if (state.s === "empty") return [];
    if (state.s === "cap" || (isB() && q === "client")) {
      const all = basePeople().concat(D().moreClients).filter(function (p) { return matchesNameOrEmail(p, q || "client"); });
      return all.slice(0, D().capShown);
    }
    const list = basePeople();
    if (!q) return list;
    const test = isToday() ? matchesEmailOnly : matchesNameOrEmail;
    return list.filter(function (p) { return test(p, q); });
  }

  function isSearching() {
    return !!cleanSearch(state.q) || state.s === "loading" || state.s === "none" || state.s === "cap";
  }

  function capActive(rows) {
    if (state.s === "cap") return true;
    const q = cleanSearch(state.q);
    return isB() && q === "client" && rows.length >= D().capShown;
  }

  function pagerLabel(rows) {
    if (state.s === "loading") return "";
    if (!isSearching()) return "1–50 of " + D().total.toLocaleString("en-US");
    if (capActive(rows)) return "Showing " + D().capShown + " of " + D().capTotal.toLocaleString("en-US") + " matches";
    const n = rows.length;
    if (!n) return "0 matches";
    return n === 1 ? "1 match" : (n + " matches");
  }

  function emptyCopy() {
    const raw = String(state.q || "").trim();
    if (isToday()) return C().emptySearchToday;
    return "No subscribers match “" + raw + "”. Try a first name, last name or email.";
  }

  function shell(body) {
    const tabs = ["Campaigns", "Default Lists", "Templates", "Audiences", "Subscribers", "Reports", "Settings"].map(function (name) {
      const on = name === "Subscribers" ? " on" : "";
      const click = name === "Subscribers" ? " onclick=\"sw('s','list')\"" : "";
      return "<button type=\"button\" class=\"etab" + on + "\"" + click + ">" + name + "</button>";
    }).join("");
    return "<div class=\"stagewrap\"><div id=\"stage\" class=\"" + state.dev + "\">" +
      "<div class=\"app\">" +
      "<nav class=\"rail\">" +
      "<div class=\"logo\">YFN<small>Your Firm Name</small></div>" +
      "<div class=\"ri\"><span class=\"ico\">📄</span>Content</div>" +
      "<div class=\"ri\"><span class=\"ico\">🖥</span>Website</div>" +
      "<div class=\"ri\"><span class=\"ico\">🔗</span>Social Media</div>" +
      "<div class=\"ri on\"><span class=\"ico\">✉</span>Email Campaigns</div>" +
      "</nav>" +
      "<div class=\"col\">" +
      "<div class=\"mbar\"><button type=\"button\" aria-label=\"Menu\">☰</button><div class=\"logo\" style=\"height:40px;width:auto;padding:0 8px;margin:0\">YFN</div><div class=\"av\">JA</div></div>" +
      "<main class=\"main\">" +
      "<h1 class=\"page\">Email Campaigns</h1>" +
      "<div class=\"etabs\">" + tabs + "</div>" +
      body +
      "</main></div></div></div></div>";
  }

  function ident() {
    return "<div class=\"ident\"><div class=\"left\">" +
      "<h2>" + esc(C().title) + " <span class=\"badge mc\">Mailchimp</span></h2>" +
      "<p class=\"help\">" + esc(C().help) + "</p>" +
      "</div>" +
      "<button class=\"btn pri\" type=\"button\">Add subscriber</button>" +
      "</div>";
  }

  function tools(rows) {
    const q = state.q || "";
    const cleaned = cleanSearch(q);
    const searching = isSearching();
    const ph = isToday() ? C().placeholderToday : C().placeholder;
    const hint = (!cleaned && String(q).trim()) ? (isToday() ? C().hintToday : C().hint) : "";
    const clear = q
      ? "<button class=\"clearx\" type=\"button\" aria-label=\"Clear search\" onclick=\"clearSearch()\">×</button>"
      : "";
    const prevNext = searching ? "" :
      "<button class=\"btn quiet\" type=\"button\" disabled>Previous</button>" +
      "<button class=\"btn quiet\" type=\"button\" disabled>Next</button>";
    return "<div class=\"tools\">" +
      "<div class=\"left\" style=\"flex:1;min-width:0\">" +
      "<div class=\"tools-col\">" +
      "<div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">" +
      "<select class=\"aud-select\" aria-label=\"Audience\">" +
      "<option selected>News page audience (1,284)</option>" +
      "<option>Event follow-ups (86)</option>" +
      "</select>" +
      "<div class=\"search-wrap\">" +
      "<input class=\"search\" id=\"searchBox\" type=\"search\" placeholder=\"" + esc(ph) + "\" value=\"" + esc(q) + "\" aria-label=\"" + esc(ph) + "\" maxlength=\"254\" autocomplete=\"off\">" +
      clear +
      "</div></div>" +
      (hint ? "<p class=\"hintline\" id=\"searchHint\">" + esc(hint) + "</p>" : "") +
      "</div></div>" +
      "<div class=\"right\"><div class=\"pager" + (searching ? " searching" : "") + "\">" +
      "<span class=\"nums\" aria-live=\"polite\">" + esc(pagerLabel(rows)) + "</span>" +
      prevNext +
      "</div></div></div>";
  }

  function rowActs() {
    return "<div class=\"row-acts\">" +
      "<button class=\"btn quiet\" type=\"button\">Edit</button>" +
      "<button class=\"btn link\" type=\"button\">History</button>" +
      "</div>";
  }

  function table(rows) {
    const q = isToday() ? "" : cleanSearch(state.q);
    const tr = rows.map(function (p) {
      return "<tr>" +
        "<td>" + highlight(p.email, q) + "</td>" +
        "<td>" + highlight(nameOf(p), q) + "</td>" +
        "<td>" + chip(p.status) + "</td>" +
        "<td>" + tagsOf(p) + "</td>" +
        "<td>" + esc(p.changed || "—") + "</td>" +
        "<td class=\"acts-cell\">" + rowActs() + "</td>" +
        "</tr>";
    }).join("");
    const cards = rows.map(function (p) {
      return "<div class=\"pcard\">" +
        "<div class=\"top\"><div class=\"body\">" +
        "<div class=\"nm\">" + highlight(p.email, q) + "</div>" +
        "<div class=\"meta\">" + highlight(nameOf(p), q) + " · " + chip(p.status) + " · " + esc(p.changed || "") + "</div>" +
        "<div style=\"margin-top:6px\">" + tagsOf(p) + "</div>" +
        "</div></div>" + rowActs() +
        "</div>";
    }).join("");
    return "<div class=\"card list-wrap\">" +
      "<table class=\"list\"><thead><tr>" +
      "<th>Email</th><th>Name</th><th>Status</th><th>Tags</th><th>Last changed</th><th></th>" +
      "</tr></thead><tbody>" + tr + "</tbody></table>" +
      "<div class=\"cards\">" + cards + "</div></div>";
  }

  function emptyState() {
    const clearBtn = isToday() ? "" :
      "<div class=\"acts\"><button class=\"btn quiet\" type=\"button\" onclick=\"clearSearch()\">Clear search</button></div>";
    return "<div class=\"empty\"><p>" + esc(emptyCopy()) + "</p>" + clearBtn + "</div>";
  }

  function loadingState() {
    return "<div class=\"loading\"><div class=\"spin\" aria-hidden=\"true\"></div><div>" + esc(C().loading) + "</div></div>";
  }

  function pageBody() {
    const rows = visibleRows();
    const todayNote = isToday()
      ? "<div class=\"today-banner\"><b>Today (email-only search)</b>The box says “Search by email”. Results are kept only when the query appears in the email, so a name like “Guest” finds no one — even though Robin Guest is in this audience at client1@example.com.</div>"
      : "";
    const capNote = capActive(rows)
      ? "<div class=\"capnote\"><b>" + esc(C().capTitle) + "</b>" + esc(C().capBody) + "</div>"
      : "";
    let list;
    if (state.s === "loading") list = loadingState();
    else if (!rows.length && isSearching()) list = emptyState();
    else if (!rows.length) list = "<div class=\"empty\">" + esc(C().empty) + "</div>";
    else list = table(rows);
    return ident() + tools(rows) + todayNote + capNote + list;
  }

  function barButtons() {
    const scenes = isB()
      ? [
          ["list", "Default"],
          ["jane", "First name"],
          ["guest", "Name only"],
          ["sample", "Last name"],
          ["full", "Full name"],
          ["email", "Email"],
          ["none", "No matches"],
          ["loading", "Loading"],
          ["cap", "Capped results"]
        ]
      : [
          ["today", "Today"],
          ["list", "Default"],
          ["jane", "First name"],
          ["guest", "Name only"],
          ["sample", "Last name"],
          ["full", "Full name"],
          ["email", "Email"],
          ["none", "No matches"],
          ["hint", "2 characters"],
          ["loading", "Loading"]
        ];
    const sceneBtns = scenes.map(function (p) {
      const on = state.s === p[0] ? " on" : "";
      return "<button type=\"button\" class=\"" + (on ? "on" : "") + "\" data-sw=\"s:" + p[0] + "\" onclick=\"sw('s','" + p[0] + "')\">" + p[1] + "</button>";
    }).join("");
    const dir = state.dir;
    return "<div class=\"mockbar\">" +
      "<a href=\"../\">All mocks</a> · <a href=\"index.html\">#1062 hub</a> · " +
      "<a href=\"a-name.html\">A</a> · <a href=\"b-cap.html\">B</a> · " +
      "<a href=\"build-contract.html\">Contract</a>" +
      "<span class=\"sp\"></span>" +
      "<button type=\"button\" data-sw=\"dev:desk\" onclick=\"sw('dev','desk')\"" + (state.dev === "desk" ? " class=\"on\"" : "") + ">Desktop</button>" +
      "<button type=\"button\" data-sw=\"dev:phone\" onclick=\"sw('dev','phone')\"" + (state.dev === "phone" ? " class=\"on\"" : "") + ">390</button> " +
      sceneBtns +
      "</div>";
  }

  function preset(s) {
    const map = {
      today: "guest",
      list: "",
      jane: "jane",
      guest: "guest",
      sample: "sample",
      full: "John Sample",
      one: "John Sample",
      email: "client1@example.com",
      none: "xyz",
      hint: "ja",
      loading: "jane",
      cap: "client"
    };
    if (Object.prototype.hasOwnProperty.call(map, s)) state.q = map[s];
  }

  function render() {
    const root = document.getElementById("root");
    if (!root) return;
    root.innerHTML = barButtons() + shell(pageBody());
    syncUrl();
    bindSearch();
    const box = document.getElementById("searchBox");
    if (box && (isSearching() || state.s === "hint" || state.s === "list" || state.s === "today")) {
      // Keep caret at the end after a re-render from typing.
      if (state.typing) {
        box.focus();
        const n = box.value.length;
        try { box.setSelectionRange(n, n); } catch (e) {}
      }
    }
  }

  function bindSearch() {
    const box = document.getElementById("searchBox");
    if (!box) return;
    box.addEventListener("input", function () {
      state.typing = true;
      state.q = box.value;
      const cleaned = cleanSearch(state.q);
      if (state.s === "today") {
        render();
        return;
      }
      if (!String(state.q).trim()) state.s = "list";
      else if (!cleaned) state.s = "hint";
      else if (state.q.trim().toLowerCase() === "xyz") state.s = "none";
      else if (cleanSearch(state.q) === "client" && isB()) state.s = "cap";
      else if (cleanSearch(state.q) === "jane") state.s = "jane";
      else if (cleanSearch(state.q) === "guest") state.s = "guest";
      else if (cleanSearch(state.q) === "sample") state.s = "sample";
      else if (cleanSearch(state.q) === "john sample") state.s = "full";
      else if (cleanSearch(state.q) === "client1@example.com" || cleanSearch(state.q) === "client1") state.s = "email";
      else state.s = "list";
      window.clearTimeout(debounceTimer);
      // Re-render immediately so the field stays in sync; debounce is what the product does for the API call.
      debounceTimer = window.setTimeout(function () { render(); }, 0);
    });
  }

  function syncUrl() {
    const q = new URLSearchParams();
    q.set("s", state.s);
    if (state.dev === "phone") q.set("phone", "1");
    if (state.q && state.s !== "list") {
      // Keep preset scenes compact; only add q when it differs from the preset.
    }
    const next = q.toString();
    const path = location.pathname + (next ? ("?" + next) : "");
    if (location.search.slice(1) !== next) history.replaceState(null, "", path);
  }

  window.sw = function (k, v) {
    state.typing = false;
    if (k === "dev") state.dev = v;
    if (k === "s") {
      state.s = v;
      preset(v);
    }
    render();
  };

  window.clearSearch = function () {
    state.typing = false;
    state.q = "";
    state.s = "list";
    render();
    const box = document.getElementById("searchBox");
    if (box) box.focus();
  };

  window.FC1062App = {
    boot: function (opts) {
      bootOpts = opts || bootOpts;
      state.dir = (opts && opts.dir) || "a";
      state.s = (opts && opts.s) || "list";
      const q = new URLSearchParams(location.search);
      if (q.get("phone") === "1" || q.get("dev") === "phone") state.dev = "phone";
      if (q.get("dev") === "desk") state.dev = "desk";
      if (q.get("s")) state.s = q.get("s");
      if (q.get("q")) {
        state.q = q.get("q");
      } else {
        preset(state.s);
      }
      render();
    }
  };
})();
