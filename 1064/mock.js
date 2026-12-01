(function () {
  const ICO = {
    content: '<svg viewBox="0 0 24 24"><path d="M6 3.5h9l5 5V20.5H6z"/><path d="M15 3.5V9h5.5"/><path d="M9 13h8M9 16.5h6"/></svg>',
    website: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="12" rx="1.5"/><path d="M3.5 15.5h17M8 20h8"/></svg>',
    social: '<svg viewBox="0 0 24 24"><circle cx="7" cy="12" r="2.4"/><circle cx="17" cy="7" r="2.4"/><circle cx="17" cy="17" r="2.4"/><path d="M9.2 11.2l5.6-3.2M9.2 12.8l5.6 3.2"/></svg>',
    email: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M4 7l8 6 8-6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><path d="M12 3.8l1.7 1 .7 1.9 1.9.7 1 1.7-1 1.7-.7 1.9-1.9.7-.7 1.9-1.7 1-1.7-1-.7-1.9-1.9-.7-1-1.7 1-1.7.7-1.9 1.9-.7.7-1.9 1.7-1z"/><circle cx="12" cy="12" r="2.7"/></svg>',
    person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 114 2c-.8.5-1.6 1-1.6 2.2V14.5M12 17.2h.01"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M10 4.5H6.5A2 2 0 004.5 6.5v11A2 2 0 006.5 19.5H10"/><path d="M10 12h9.5M16.5 8.5L20 12l-3.5 3.5"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="2.6"/><circle cx="16" cy="9.5" r="2.2"/><path d="M3.8 18.5c.7-3 2.9-4.6 5.2-4.6s4.5 1.6 5.2 4.6M13.2 15.2c1.5-.6 3.2-.3 4.4 1.3.5.6.8 1.4 1 2"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M4.5 19.5h15"/><path d="M7 16v-5M12 16V7M17 16v-8"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3.5l8 3v6.2c0 4.2-3.3 7.2-8 8.8-4.7-1.6-8-4.6-8-8.8V6.5z"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l5 5V20.5H7z"/><path d="M14 3.5V9h5.5"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.8 3.6 5.8 3.6 8.5S14.4 17.7 12 20.5C9.6 17.7 8.4 14.7 8.4 12S9.6 6.3 12 3.5z"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3.5 7.5h6l2 2h9v9.5h-17z"/><path d="M3.5 7.5V5.8A1.3 1.3 0 014.8 4.5h5.2l1.5 1.6"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="9" cy="10" r="1.6"/><path d="M3.8 16.5l5-4 3.2 2.6 2.4-2 5.6 4.2"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>',
    health: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.2 4.4 4.8.7-3.5 3.4.8 4.8L12 14.6 7.7 16.8l.8-4.8-3.5-3.4 4.8-.7z"/></svg>',
    media: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="11" height="11" rx="1.2"/><rect x="9.5" y="10" width="11" height="11" rx="1.2"/></svg>'
  };

  const RAIL = [
    { id: "home", label: "Content", ico: "content" },
    { id: "website", label: "Website", ico: "website" },
    { id: "social-media", label: "Social Media", ico: "social" },
    { id: "email-campaigns", label: "Email Campaigns", ico: "email" },
    { id: "calendar", label: "Calendar", ico: "calendar" },
    { id: "settings", label: "Settings\u00a0&<br>Branding", ico: "settings" }
  ];

  const ADMIN_ITEMS = [
    { id: "analytics", label: "View Analytics", path: "/content-library/admin/analytics", ico: "chart" },
    { id: "cs-metrics", label: "CS advisor metrics", path: "/content-library/admin/cs-metrics", ico: "health" },
    { id: "approvals", label: "User Approvals", path: "/content-library/admin/approvals", ico: "shield" },
    { id: "management", label: "Admin Management", path: "/content-library/admin/management", ico: "shield" },
    { id: "users", label: "View User List", path: "/content-library/admin/users", ico: "users" },
    { id: "advisor-posts", label: "Manage Advisor Posts", path: "/content-library/admin/advisor-posts", ico: "doc" },
    { id: "website-setup", label: "Website setup", path: "/content-library/admin/website-setup", ico: "globe" },
    { id: "afa", label: "AFA WordPress migration", path: "/content-library/admin/afa-wordpress-migration", ico: "globe" },
    { id: "categories", label: "Manage Categories", path: "/content-library/admin/categories", ico: "folder" },
    { id: "advisor-categories", label: "Manage Advisor Categories", path: "/content-library/admin/advisor-categories", ico: "users" },
    { id: "carousels", label: "Carousel Manager", path: "/content-library/admin/carousels", ico: "grid" },
    { id: "infographics", label: "Manage Infographics", path: "/content-library/admin/infographics", ico: "image" },
    { id: "media", label: "Media Library", path: "/content-library/admin/media-library", ico: "media" },
    { id: "new-post", label: "Create New Post", path: "/content-library/admin/html-posts/new", ico: "plus" }
  ];

  const SCENES = {
    today: {
      title: "View User List",
      path: "/content-library/admin/users",
      menuId: "users",
      role: "admin",
      todayRail: "email-campaigns",
      caption: "Today: you opened View User List from the Profile menu, but Email Campaigns (the last rail item you used) is still selected. The Profile avatar is never highlighted."
    },
    "today-billing": {
      title: "Billing & plan",
      path: "/content-library/billing",
      menuId: "billing",
      role: "admin",
      todayRail: "settings",
      caption: "Today: Billing & plan is mapped to Settings in the URL sync, so Settings & Branding is highlighted even though Billing is only in the Profile menu."
    },
    profile: {
      title: "View Profile",
      path: "/content-library/profile",
      menuId: "profile",
      role: "admin",
      caption: "After: View Profile highlights Profile. No other rail item is selected."
    },
    billing: {
      title: "Billing & plan",
      path: "/content-library/billing",
      menuId: "billing",
      role: "admin",
      caption: "After: Billing & plan highlights Profile, not Settings & Branding."
    },
    help: {
      title: "Help & Support",
      path: "/content-library/help",
      menuId: "help",
      role: "admin",
      caption: "After: Help & Support highlights Profile."
    },
    users: {
      title: "View User List",
      path: "/content-library/admin/users",
      menuId: "users",
      role: "admin",
      caption: "After: View User List (and a refresh or deep link to this route) highlights Profile. Email Campaigns is not selected."
    },
    "user-edit": {
      title: "Edit user",
      path: "/content-library/admin/users/u2",
      menuId: "users",
      role: "admin",
      caption: "After: a child admin page (Edit user) also highlights Profile."
    },
    "website-setup": {
      title: "Website setup",
      path: "/content-library/admin/website-setup",
      menuId: "website-setup",
      role: "admin",
      caption: "After: the Website setup admin page highlights Profile."
    },
    "support-setup": {
      title: "Website setup",
      path: "/content-library/admin/website-setup",
      menuId: "website-setup",
      role: "support",
      who: { name: "Sam Support", email: "sam.support@example.com", initials: "SS" },
      caption: "After: a support-role user on SUPPORT → Website setup highlights Profile. Other rail items are not selected."
    },
    settings: {
      title: "Settings & Branding",
      path: "/content-library/settings",
      menuId: "branding",
      role: "admin",
      caption: "Contrast: /content-library/settings keeps Settings & Branding selected, whether you opened it from the rail or from Branding & settings in the Profile menu. Profile is not selected."
    },
    home: {
      title: "Content Library",
      path: "/content-library",
      menuId: null,
      role: "admin",
      caption: "Contrast: a normal rail destination (Content) still highlights only itself. Profile is not selected."
    }
  };

  const qp = new URLSearchParams(location.search);
  const dir = document.documentElement.getAttribute("data-dir") || "a";
  const sceneId = qp.get("s") || (dir === "a" ? "users" : "users");
  const scene = SCENES[sceneId] || SCENES.users;
  const isToday = sceneId.indexOf("today") === 0;
  const vp = qp.get("phone") === "1" ? "phone" : qp.get("ipad") === "1" ? "ipad" : "desk";
  const showMenu = qp.get("menu") === "1";
  const showNav = qp.get("nav") === "1";
  const who = scene.who || { name: "Jane Advisor", email: "jane.advisor@example.com", initials: "JA" };

  function proposedRail() {
    if (isToday) return scene.todayRail;
    if (sceneId === "settings") return "settings";
    if (sceneId === "home") return "home";
    return "profile";
  }
  const railOn = proposedRail();
  const profileOn = railOn === "profile";

  function href(extra) {
    const q = new URLSearchParams(location.search);
    Object.keys(extra).forEach(function (k) {
      if (extra[k] === null || extra[k] === false || extra[k] === "") q.delete(k);
      else q.set(k, extra[k] === true ? "1" : String(extra[k]));
    });
    const s = q.toString();
    return location.pathname + (s ? "?" + s : "");
  }

  function railItems(inDrawer) {
    return RAIL.map(function (it) {
      const on = railOn === it.id;
      return '<div class="ri' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : "") + ">" +
        '<div class="ico">' + ICO[it.ico] + "</div>" +
        "<div>" + it.label + "</div></div>";
    }).join("") + profileBlock();
  }

  function profileBlock() {
    const on = profileOn;
    return '<div class="rail-profile' + (on ? " on" : "") + '">' +
      '<button type="button" class="av-btn" aria-label="Open profile menu"' +
      (on ? ' aria-current="page"' : "") + ">" +
      '<span class="av-wrap"><span class="av">' + who.initials + "</span></span></button>" +
      '<div class="plabel">Profile</div></div>';
  }

  function pageBody() {
    if (sceneId === "today" || sceneId === "users") {
      return '<h1 class="page">View User List</h1><p class="sub">Advisors and staff at Your Firm Name.</p>' +
        '<div class="card"><table class="list"><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>' +
        "<tr><td>Sam Planner</td><td>sam.planner@example.com</td><td>Advisor</td></tr>" +
        "<tr><td>Pat Admin</td><td>pat.admin@example.com</td><td>Admin</td></tr>" +
        "<tr><td>Morgan Client</td><td>morgan.client@example.com</td><td>Advisor</td></tr>" +
        "<tr><td>Riley Example</td><td>riley.example@example.com</td><td>Advisor</td></tr>" +
        "</tbody></table></div>";
    }
    if (sceneId === "user-edit") {
      return '<h1 class="page">Edit user</h1><p class="sub">' + scene.path + "</p>" +
        '<div class="card"><h2>Sam Planner</h2>' +
        '<div class="field"><label>First name</label><div class="box">Sam</div></div>' +
        '<div class="field"><label>Last name</label><div class="box">Planner</div></div>' +
        '<div class="field"><label>Email</label><div class="box">sam.planner@example.com</div></div></div>';
    }
    if (sceneId === "profile") {
      return '<h1 class="page">View Profile</h1><p class="sub">' + who.email + "</p>" +
        '<div class="card"><div class="field"><label>Name</label><div class="box">' + who.name + "</div></div>" +
        '<div class="field"><label>Firm</label><div class="box">Your Firm Name</div></div></div>';
    }
    if (sceneId === "billing" || sceneId === "today-billing") {
      return '<h1 class="page">Billing & plan</h1><p class="sub">Your Firm Name</p>' +
        '<div class="meta"><div class="kv"><div class="k">Plan</div><div class="v">Professional</div></div>' +
        '<div class="kv"><div class="k">Renews</div><div class="v">Jan 12, 2027</div></div></div>' +
        '<div class="card"><h2>Current plan</h2><p>Placeholder billing page. This mock only changes the left rail (and, in B, the Profile menu mark).</p></div>';
    }
    if (sceneId === "help") {
      return '<h1 class="page">Help & Support</h1><p class="sub">Guides and contact options for Jane Advisor.</p>' +
        '<div class="card"><h2>Popular articles</h2><p>How to send a campaign<br>Connect a website<br>Invite a team member</p></div>';
    }
    if (sceneId === "website-setup" || sceneId === "support-setup") {
      return '<h1 class="page">Website setup</h1><p class="sub">' + scene.path + "</p>" +
        '<div class="card"><table class="list"><thead><tr><th>Advisor</th><th>Site</th><th>Status</th></tr></thead><tbody>' +
        "<tr><td>Sam Planner</td><td>yourfirm.ca</td><td>In progress</td></tr>" +
        "<tr><td>Riley Example</td><td>example-advisor.ca</td><td>Requested</td></tr>" +
        "</tbody></table></div>";
    }
    if (sceneId === "settings") {
      return '<h1 class="page">Settings & Branding</h1><p class="sub">Branding for Your Firm Name. Opened from the rail or from Branding &amp; settings in the Profile menu.</p>' +
        '<div class="card"><h2>Logo</h2><div class="field"><label>Firm name</label><div class="box">Your Firm Name</div></div></div>';
    }
    return '<h1 class="page">Content Library</h1><p class="sub">Latest posts for Your Firm Name.</p>' +
      '<div class="posts"><div class="post"><div class="ph"></div><div class="t">Market update — December</div></div>' +
      '<div class="post"><div class="ph"></div><div class="t">RRSP deadline reminder</div></div>' +
      '<div class="post"><div class="ph"></div><div class="t">Year-end planning checklist</div></div></div>';
  }

  function menuItems() {
    const mark = dir === "b" && !isToday;
    function mi(id, label, ico) {
      const cur = mark && scene.menuId === id;
      return '<div class="mi' + (cur ? " cur" : "") + '"' + (cur ? ' aria-current="page"' : "") + ">" + ICO[ico] + "<span>" + label + "</span></div>";
    }
    var html = '<div class="who"><span class="av">' + who.initials + "</span><div><div class=\"n\">" + who.name + "</div><div class=\"e\">" + who.email + "</div></div></div>";
    html += '<div class="sec">';
    html += mi("profile", "View Profile", "person");
    html += mi("branding", "Branding & settings", "settings");
    html += mi("billing", "Billing & plan", "settings");
    if (scene.role === "admin") {
      html += "<hr><div class=\"hd\">ADMIN</div>";
      ADMIN_ITEMS.forEach(function (it) { html += mi(it.id, it.label, it.ico); });
    } else if (scene.role === "support") {
      html += "<hr><div class=\"hd\">SUPPORT</div>";
      html += mi("website-setup", "Website setup", "globe");
    }
    html += mi("help", "Help & Support", "help");
    html += "</div><hr><div class=\"sec\"><div class=\"mi out\">" + ICO.out + "<span>Sign Out</span></div></div>";
    return html;
  }

  const sceneBtns = [
    ["today", "Today: User List"],
    ["today-billing", "Today: Billing"],
    ["profile", "View Profile"],
    ["billing", "Billing"],
    ["help", "Help"],
    ["users", "User List"],
    ["user-edit", "Edit user"],
    ["website-setup", "Website setup"],
    ["support-setup", "Support setup"],
    ["settings", "Settings"],
    ["home", "Content"]
  ].map(function (p) {
    return '<a class="chip' + (sceneId === p[0] ? " on" : "") + '" href="' + href({ s: p[0] }) + '">' + p[1] + "</a>";
  }).join("");

  const bar = document.getElementById("mockbar");
  bar.innerHTML =
    '<span class="tag">#1064 ' + (dir === "a" ? "A. Profile selected" : "B. Profile + menu mark") + "</span>" +
    '<a href="index.html">Hub</a>' +
    (dir === "a" ? '<a href="b-menu-mark.html' + location.search + '">B</a>' : '<a href="a-profile.html' + location.search + '">A</a>') +
    '<span class="sp"></span>' +
    '<a class="chip' + (vp === "desk" ? " on" : "") + '" href="' + href({ phone: null, ipad: null }) + '">Desktop</a>' +
    '<a class="chip' + (vp === "ipad" ? " on" : "") + '" href="' + href({ ipad: true, phone: null }) + '">iPad 820</a>' +
    '<a class="chip' + (vp === "phone" ? " on" : "") + '" href="' + href({ phone: true, ipad: null }) + '">Phone 390</a>' +
    '<a class="chip' + (showMenu ? " on" : "") + '" href="' + href({ menu: showMenu ? null : true }) + '">Profile menu</a>' +
    (vp === "phone" ? '<a class="chip' + (showNav ? " on" : "") + '" href="' + href({ nav: showNav ? null : true }) + '">Nav drawer</a>' : "") +
    '<span class="sp"></span>' + sceneBtns;

  const note = document.getElementById("note");
  note.className = "note-bar" + (isToday ? "" : " after");
  note.textContent = scene.caption;

  const stage = document.getElementById("stage");
  stage.className = vp + (showMenu ? " show-menu" : "") + (showNav ? " show-nav" : "");

  const phoneChrome = vp === "phone"
    ? '<div class="mbar">' +
      '<button type="button" class="menu-btn" aria-label="Open navigation"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1976d2" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '<div class="logo">YFN<small>Your Firm Name</small></div>' +
      '<button type="button" class="av-btn' + (profileOn ? " on" : "") + '" aria-label="Open profile menu"' +
      (profileOn ? ' aria-current="page"' : "") + '><span class="av">' + who.initials + "</span></button>" +
      "</div>"
    : "";

  const rail = '<nav class="rail" aria-label="Left navigation">' +
    '<div class="logo">YFN<small>Your Firm Name</small></div>' +
    '<div class="rail-list">' +
    RAIL.map(function (it) {
      const on = railOn === it.id;
      return '<div class="ri' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : "") + ">" +
        '<div class="ico">' + ICO[it.ico] + "</div><div>" + it.label + "</div></div>";
    }).join("") +
    "</div>" + profileBlock() + "</nav>";

  const drawer = '<div class="scrim"></div><nav class="drawer" aria-label="Navigation drawer">' +
    RAIL.map(function (it) {
      const on = railOn === it.id;
      return '<div class="ri' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : "") + ">" +
        '<div class="ico">' + ICO[it.ico] + "</div><div>" + it.label + "</div></div>";
    }).join("") + profileBlock() + "</nav>";

  const menu = '<div class="menu-scrim"></div><div class="pmenu" role="menu">' + menuItems() + "</div>";

  document.getElementById("app").innerHTML =
    phoneChrome +
    '<div class="app" style="' + (vp === "phone" ? "position:relative;flex:1;min-height:0;" : "") + '">' +
    (vp === "phone" ? drawer : rail) +
    '<main class="main">' + pageBody() + "</main>" +
    (showMenu ? menu : "") +
    "</div>";
})();
