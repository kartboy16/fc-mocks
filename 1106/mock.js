/* #1106 Advisor list website mismatch mocks. Generic fixtures only. */
(function () {
  const DIR = window.MOCK_DIR || "today";
  const FIELDS = {
    live: { label: "Live site · wordpressSetup.siteUrl", value: "https://janefirm.ca", host: "janefirm.ca" },
    config: { label: "Config website · AdvisorConfigs.websiteAddress", value: "https://old-site.example", host: "old-site.example" },
    profile: { label: "Profile website · users.profile.websiteAddress", value: "https://profile-site.example", host: "profile-site.example" },
  };

  const OTHERS = [
    { name: "John Sample", firm: "Example Wealth", email: "john.sample@example.com", site: "https://www.example.com", host: "www.example.com", sources: ["Content"], posts: "1 this month" },
    { name: "Sam Planner", firm: "Your Firm Name", email: "sam.planner@example.com", site: "https://yourfirm.ca", host: "yourfirm.ca", sources: ["Content", "Email content"], posts: "3 this month" },
  ];

  const JANE = {
    name: "Jane Advisor",
    firm: "Your Firm Name",
    email: "jane.advisor@example.com",
    sources: ["Content"],
    posts: "2 this month",
    id: "9f3a2c10",
  };

  const RULE = {
    today: {
      tone: "warn",
      title: "Today: the three screens disagree",
      text: "Manage Advisor Posts uses resolveAdvisorSiteUrl (config website first). View User List uses live site, then config, then profile. Edit Website URL loads profile first and never considers the live site.",
    },
    a: {
      tone: "warn",
      title: "A — Single source of truth (not recommended)",
      text: "All three screens read, and Edit saves, the live site (wordpressSetup.siteUrl), then config website if there is no live site. Saving Website URL would change the live publish URL.",
    },
    b: {
      tone: "ok",
      title: "B — Shared list fallback (recommended)",
      text: "Both lists show live site, then config website, then profile website. Edit Website URL stays the profile/config field and does not overwrite the live site. A read-only live-site line appears when the values differ.",
    },
    c: {
      tone: "",
      title: "C — Shared list value plus a mismatch flag",
      text: "Lists use the same fallback as B, and flag the other stored websites when they differ. Edit shows all three, labeled, with a mismatch notice.",
    },
  };

  function shown(screen) {
    if (DIR === "today") {
      if (screen === "map") return { href: FIELDS.config.value, label: FIELDS.config.host, kind: "wrong", source: "config.websiteAddress (via resolveAdvisorSiteUrl)" };
      if (screen === "users") return { href: FIELDS.live.value, label: FIELDS.live.value, kind: "right", source: "wordpressSetup.siteUrl (View User List chain)" };
      return { href: FIELDS.profile.value, label: FIELDS.profile.value, kind: "wrong", source: "profile.websiteAddress (Edit load)" };
    }
    // A, B, C lists all show the live site (same as today's View User List).
    if (screen === "map") return { href: FIELDS.live.value, label: FIELDS.live.host, kind: "right", source: "wordpressSetup.siteUrl" };
    if (screen === "users") return { href: FIELDS.live.value, label: FIELDS.live.value, kind: "right", source: "wordpressSetup.siteUrl" };
    if (DIR === "a") return { href: FIELDS.live.value, label: FIELDS.live.value, kind: "right", source: "wordpressSetup.siteUrl (Edit now loads and saves this)" };
    return { href: FIELDS.profile.value, label: FIELDS.profile.value, kind: DIR === "c" ? "wrong" : "", source: "profile.websiteAddress (editable field, unchanged)" };
  }

  const state = { dev: "desk", screen: "map" };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function qs(extra) {
    const q = new URLSearchParams();
    if (state.dev === "phone") q.set("phone", "1");
    const screen = (extra && extra.screen) || state.screen;
    if (screen && screen !== "map") q.set("screen", screen);
    const s = q.toString();
    return s ? "?" + s : "";
  }

  function setDev(d) {
    state.dev = d;
    history.replaceState(null, "", location.pathname + qs());
    render();
  }
  function setScreen(s) {
    state.screen = s;
    history.replaceState(null, "", location.pathname + qs());
    render();
  }
  window.setDev = setDev;
  window.setScreen = setScreen;
  window.goScreen = function (s) { setScreen(s); };

  function pageFile(dir) {
    return { today: "today.html", a: "a-single-source.html", b: "b-fallback.html", c: "c-mismatch.html" }[dir];
  }

  function mockbar() {
    const dirs = [
      ["today", "Today"],
      ["a", "A"],
      ["b", "B rec."],
      ["c", "C"],
    ];
    const screens = [
      ["map", "Manage Advisor Posts"],
      ["users", "View User List"],
      ["edit", "Edit advisor"],
    ];
    let s = '<div class="mockbar"><a href="index.html">#1106 hub</a> · <a href="build-contract.html">Contract</a>' +
      '<span class="sp"></span><div class="grp">Device:' +
      '<button type="button"' + (state.dev === "desk" ? ' class="on"' : "") + " onclick=\"setDev('desk')\">Desktop</button>" +
      '<button type="button"' + (state.dev === "phone" ? ' class="on"' : "") + " onclick=\"setDev('phone')\">390</button>" +
      "</div></div>";
    s += '<div class="mockbar row2"><span class="grp">State:';
    dirs.forEach(function (d) {
      const href = pageFile(d[0]) + qs({ screen: state.screen });
      s += d[0] === DIR
        ? '<button type="button" class="on">' + d[1] + "</button>"
        : '<a href="' + href + '"><button type="button">' + d[1] + "</button></a>";
    });
    s += '</span><span class="grp">Screen:';
    screens.forEach(function (sc) {
      s += '<button type="button"' + (state.screen === sc[0] ? ' class="on"' : "") + " onclick=\"setScreen('" + sc[0] + "')\">" + sc[1] + "</button>";
    });
    s += "</span></div>";
    return s;
  }

  function rail() {
    const onUsers = state.screen === "users" || state.screen === "edit";
    const onMap = state.screen === "map";
    return '<aside class="rail"><div class="logo">CL<br>Admin</div><nav>' +
      '<button type="button">Content</button>' +
      '<button type="button"' + (onMap ? ' class="on"' : "") + " onclick=\"setScreen('map')\">Advisor Posts</button>" +
      '<button type="button"' + (onUsers ? ' class="on"' : "") + " onclick=\"setScreen('users')\">Users</button>" +
      '<button type="button">Settings</button>' +
      "</nav></aside>";
  }

  function fieldChips() {
    return '<div class="fields">' +
      '<span><b>Live site</b><code>wordpressSetup.siteUrl</code><br>' + esc(FIELDS.live.value) + "</span>" +
      '<span><b>Config website</b><code>AdvisorConfigs.websiteAddress</code><br>' + esc(FIELDS.config.value) + "</span>" +
      '<span><b>Profile website</b><code>users.profile.websiteAddress</code><br>' + esc(FIELDS.profile.value) + "</span>" +
      "</div>";
  }

  function ruleBox() {
    const r = RULE[DIR];
    const cur = shown(state.screen);
    return '<div class="rule ' + r.tone + '"><b>' + esc(r.title) + "</b>" + esc(r.text) +
      "<div style=\"margin-top:6px\"><b>This screen shows</b> " + esc(cur.label) + " · " + esc(cur.source) + "</div></div>";
  }

  function webLink(item, cls) {
    const klass = "web" + (cls ? " " + cls : "");
    return '<a class="' + klass + '" href="' + esc(item.href) + '" target="_blank" rel="noopener noreferrer">' + esc(item.label) + "</a>";
  }

  function mismatchBits() {
    if (DIR !== "c") return "";
    return '<div class="chip mis">Mismatch</div>' +
      '<span class="meta">Also config: old-site.example · profile: profile-site.example</span>';
  }

  function janeMapCell() {
    const w = shown("map");
    return '<span class="name">Jane Advisor</span>' +
      '<span class="meta">Your Firm Name</span>' +
      '<span class="meta">jane.advisor@example.com</span>' +
      webLink(w, w.kind) +
      mismatchBits();
  }

  function otherMapRow(a) {
    return '<tr><td><span class="name">' + esc(a.name) + "</span>" +
      '<span class="meta">' + esc(a.firm) + "</span>" +
      '<span class="meta">' + esc(a.email) + "</span>" +
      '<a class="web" href="' + esc(a.site) + '" target="_blank" rel="noopener noreferrer">' + esc(a.host) + "</a></td>" +
      '<td>' + a.sources.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") + "</td>" +
      '<td><span class="pill">Website</span></td>' +
      '<td class="muted">' + esc(a.posts) + "</td>" +
      '<td class="act"><button type="button">Suggest posts</button></td>' +
      '<td class="act"><button type="button">Log in as</button></td></tr>';
  }

  function mapScreen() {
    return '<h1 class="map-h">Manage Advisor Posts</h1>' +
      '<p class="sub">Filter the advisor list by source, filter suggested posts by source and topics, review the past 3 months and upcoming posts, then schedule without logging in.</p>' +
      ruleBox() + fieldChips() +
      '<div class="toolbar">' +
      '<input type="search" placeholder="Name, email, company" aria-label="Search" value="">' +
      '<button type="button" class="btn">Filters</button>' +
      '<select aria-label="Post history"><option>Past 3 months</option></select>' +
      '<button type="button" class="btn">Refresh</button>' +
      "</div>" +
      '<div class="tblwrap map-desktop"><table class="admin"><thead><tr>' +
      "<th>Advisor</th><th>Sources</th><th>Services &amp; products</th>" +
      "<th>Posts (3 mo past · 2 mo future)</th><th>Actions</th><th></th>" +
      "</tr></thead><tbody>" +
      '<tr class="jane"><td>' + janeMapCell() + "</td>" +
      '<td><span class="chip">Content</span></td>' +
      '<td><span class="pill">Website</span></td>' +
      '<td class="muted">2 this month</td>' +
      '<td class="act"><button type="button">Suggest posts</button></td>' +
      '<td class="act"><button type="button" onclick="goScreen(\'edit\')">Log in as</button></td></tr>' +
      OTHERS.map(otherMapRow).join("") +
      "</tbody></table></div>" +
      mapPhoneCards();
  }

  function mapPhoneCard(name, firm, email, webHtml, sources, posts, isJane) {
    return '<div class="map-card' + (isJane ? " jane" : "") + '">' +
      '<span class="name">' + esc(name) + "</span>" +
      '<span class="meta">' + esc(firm) + "</span>" +
      '<span class="meta">' + esc(email) + "</span>" +
      webHtml +
      (isJane ? mismatchBits() : "") +
      '<div style="margin-top:6px">' + sources.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") +
      ' <span class="muted">' + esc(posts) + "</span></div>" +
      '<div class="rowacts"><button type="button" class="btn">Suggest posts</button>' +
      (isJane ? '<button type="button" class="btn" onclick="goScreen(\'edit\')">Log in as</button>' : '<button type="button" class="btn">Log in as</button>') +
      "</div></div>";
  }

  function mapPhoneCards() {
    const w = shown("map");
    const janeWeb = webLink(w, w.kind);
    return '<div class="map-cards">' +
      mapPhoneCard("Jane Advisor", "Your Firm Name", "jane.advisor@example.com", janeWeb, ["Content"], "2 this month", true) +
      OTHERS.map(function (a) {
        const link = '<a class="web" href="' + esc(a.site) + '" target="_blank" rel="noopener noreferrer">' + esc(a.host) + "</a>";
        return mapPhoneCard(a.name, a.firm, a.email, link, a.sources, a.posts, false);
      }).join("") +
      "</div>";
  }

  function janeUsersCell() {
    const w = shown("users");
    return '<span class="name">Jane Advisor</span>' +
      '<span class="badge">Setup</span>' +
      '<span class="meta">Your Firm Name</span>' +
      '<span class="meta">jane.advisor@example.com</span>' +
      webLink(w, w.kind) +
      (DIR === "c" ? mismatchBits() : "");
  }

  function userRow(name, firm, email, site, extra) {
    return '<tr' + (extra || "") + "><td>" +
      (name === "Jane Advisor" ? janeUsersCell() :
        '<span class="name">' + esc(name) + "</span>" +
        '<span class="meta">' + esc(firm) + "</span>" +
        '<span class="meta">' + esc(email) + "</span>" +
        '<a class="web" href="' + esc(site) + '" target="_blank" rel="noopener noreferrer">' + esc(site) + "</a>") +
      '</td><td><span class="chip">Content</span></td>' +
      '<td><span class="chip">LinkedIn</span></td>' +
      '<td><span class="chip">Website</span> <span class="chip">Email</span></td>' +
      '<td class="act"><button type="button" onclick="goScreen(\'edit\')">Edit</button></td></tr>';
  }

  function userCard(name, firm, email, siteHref, siteLabel, kind, isJane) {
    return '<div class="card' + (isJane ? " jane" : "") + '">' +
      '<span class="name">' + esc(name) + "</span>" +
      (isJane ? '<span class="badge">Setup</span>' : "") +
      '<div class="meta">' + esc(firm) + "</div>" +
      '<div class="flab">Email</div><div>' + esc(email) + "</div>" +
      '<div class="flab">Website</div>' +
      '<a class="web' + (kind ? " " + kind : "") + '" href="' + esc(siteHref) + '" target="_blank" rel="noopener noreferrer">' + esc(siteLabel) + "</a>" +
      (isJane && DIR === "c" ? mismatchBits() : "") +
      '<div class="flab">Advisor Categories</div><span class="chip">Content</span>' +
      '<div style="margin-top:8px"><button type="button" class="btn" onclick="goScreen(\'edit\')">Edit</button></div>' +
      "</div>";
  }

  function usersScreen() {
    const w = shown("users");
    const head = '<div class="headrow"><h1 class="blue">View User List</h1><button type="button" class="btn p">Add user</button></div>' +
      ruleBox() + fieldChips() +
      '<div class="filters"><input type="search" placeholder="Search name, email, company, website" aria-label="Search">' +
      '<button type="button" class="btn">Advisor Categories</button>' +
      '<label class="ck"><input type="checkbox"> LinkedIn connected</label>' +
      '<label class="ck"><input type="checkbox"> Facebook connected</label>' +
      '<label class="ck"><input type="checkbox"> Has any section access</label></div>';
    if (state.dev === "phone") {
      return head + '<div class="cards">' +
        userCard("Jane Advisor", "Your Firm Name", "jane.advisor@example.com", w.href, w.label, w.kind, true) +
        userCard("John Sample", "Example Wealth", "john.sample@example.com", "https://www.example.com", "https://www.example.com", "", false) +
        userCard("Sam Planner", "Your Firm Name", "sam.planner@example.com", "https://yourfirm.ca", "https://yourfirm.ca", "", false) +
        "</div>";
    }
    return head +
      '<div class="tblwrap"><table class="admin users-tbl"><thead><tr>' +
      "<th>Name / Company / Email / Website</th><th>Advisor Categories</th><th>Social</th><th>Section access</th><th></th>" +
      "</tr></thead><tbody>" +
      userRow("Jane Advisor", "Your Firm Name", "jane.advisor@example.com", w.label, ' class="jane"') +
      userRow("John Sample", "Example Wealth", "john.sample@example.com", "https://www.example.com") +
      userRow("Sam Planner", "Your Firm Name", "sam.planner@example.com", "https://yourfirm.ca") +
      "</tbody></table></div>";
  }

  function editScreen() {
    const w = shown("edit");
    let websiteField = '<div class="field' + (DIR === "c" ? " mismatch" : "") + '">' +
      '<label for="website">Website URL</label>' +
      '<input id="website" type="url" value="' + esc(w.label) + '">';

    if (DIR === "today") {
      websiteField += '<div class="help">Loaded from profile.websiteAddress, then config.websiteAddress. The live site is not considered. Saving writes both profile.websiteAddress and AdvisorConfigs.websiteAddress, not the live site.</div>';
    } else if (DIR === "a") {
      websiteField += '<div class="help">Loaded from the live site. Saving would update wordpressSetup.siteUrl, which is also used to publish posts.</div>';
    } else if (DIR === "b") {
      websiteField += '<div class="help live">Live site (shown on advisor lists): <a href="' + esc(FIELDS.live.value) + '" target="_blank" rel="noopener noreferrer">' + esc(FIELDS.live.host) + "</a>. Saving still writes the profile and config website fields only, and does not change the live site.</div>";
    } else {
      websiteField += '<div class="help">This is the editable profile website. It is not what the advisor lists show.</div>';
    }
    websiteField += "</div>";

    let mismatch = "";
    if (DIR === "c") {
      mismatch = '<div class="mismatch-box"><b>These don\'t match</b>' +
        "<div>Live site (lists show this): <a href=\"" + esc(FIELDS.live.value) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(FIELDS.live.value) + "</a></div>" +
        "<div>Config website: " + esc(FIELDS.config.value) + "</div>" +
        "<div>Profile website (this field): " + esc(FIELDS.profile.value) + "</div>" +
        "<div class=\"help\" style=\"margin-top:6px\">Saving still writes profile and config website only, unless you also pick A.</div></div>";
    }

    return '<button type="button" class="back" onclick="goScreen(\'users\')">← Back to user list</button>' +
      '<h1 class="blue">Edit advisor</h1>' +
      '<div class="sub" style="font-size:16px;color:#1e2a4a;font-weight:600">Jane Advisor' +
      (DIR === "today" || DIR === "c" ? '<span class="warn-chip">Websites differ</span>' : "") +
      "</div>" +
      '<div class="meta" style="margin-bottom:14px;font-family:ui-monospace,monospace">user ' + esc(JANE.id) + "</div>" +
      ruleBox() + fieldChips() +
      '<div class="paper"><h2 class="sec">Advisor Details</h2>' +
      '<div class="grid">' +
      '<div class="field wide"><label>Company Name</label><input value="Your Firm Name"></div>' +
      '<div class="field"><label>First Name</label><input value="Jane"></div>' +
      '<div class="field"><label>Last Name</label><input value="Advisor"></div>' +
      '<div class="field"><label>Email</label><input value="jane.advisor@example.com"></div>' +
      '<div class="field"><label>Email to Display on infographics</label><input value="jane.advisor@example.com"></div>' +
      websiteField +
      '<div class="field"><label>Contact Us URL</label><input value="https://janefirm.ca/contact"></div>' +
      mismatch +
      "</div>" +
      '<div class="sticky-save"><button type="button" class="btn p">Save changes</button>' +
      '<button type="button" class="btn" onclick="goScreen(\'users\')">Cancel</button></div>' +
      "</div>";
  }

  function render() {
    const body = state.screen === "users" ? usersScreen() : state.screen === "edit" ? editScreen() : mapScreen();
    document.getElementById("root").innerHTML =
      mockbar() +
      '<div class="stagewrap"><div id="stage" class="' + (state.dev === "phone" ? "phone" : "desk") + '">' +
      '<div class="app">' + rail() + '<main class="main">' + body + "</main></div></div></div>";
  }

  const q = new URLSearchParams(location.search);
  if (q.get("phone") === "1" || q.get("dev") === "phone") state.dev = "phone";
  if (q.get("dev") === "desk") state.dev = "desk";
  if (q.get("screen") === "users" || q.get("screen") === "edit" || q.get("screen") === "map") state.screen = q.get("screen");
  render();
})();
