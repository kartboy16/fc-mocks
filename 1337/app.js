(function(){
"use strict";
var opt = document.body.getAttribute("data-opt"); // a | b | flags
var q = new URLSearchParams(location.search);

var FEATURES = [
  {key:"ai-headline-suggestions", label:"AI headline suggestions", desc:"Suggests three alternate headlines for a social post before it is scheduled.", status:"experimental", where:"Social Media"},
  {key:"new-calendar-view", label:"New calendar view", desc:"Week-by-week layout of scheduled posts and email campaigns.", status:"experimental", where:"Calendar"},
  {key:"website-page-drafts", label:"Website page drafts", desc:"Save draft changes to Website pages before publishing them.", status:"off", where:"Website"},
  {key:"email-send-preview", label:"Email send preview", desc:"Preview a campaign exactly as each contact will receive it.", status:"all", where:"Email Campaigns"}
];
var STATUS = {off:"Off", experimental:"Experimental", all:"On for all"};

var S = {
  who: q.get("who") || "admin",          // admin | advisor
  session: q.get("session") || "self",   // self | lia (Log in as) | acting
  toggle: q.get("on") === "1",
  lia: q.get("lia") === "hide" ? "hide" : "show", // Alex, Dec 28: show during Log in as
  menu: q.get("menu") === "1",
  screen: q.get("screen") || (opt === "b" ? "exp" : "social"),
  save: q.get("save") || "ok",           // ok | err | slow
  list: q.get("list") || "full",         // full | empty | loading | error
  phone: q.has("phone"),
  saving: false,
  saveErr: q.get("save") === "err" && q.get("state") === "error",
  toast: ""
};
if (["admin","advisor"].indexOf(S.who) < 0) S.who = "admin";
if (["self","lia","acting"].indexOf(S.session) < 0) S.session = "self";

function isAdminViewer(){ return S.who === "admin" && S.session !== "lia"; }
function experimentalVisible(){
  var anyExp = FEATURES.some(function(f){return f.status === "experimental";});
  if (!anyExp || !S.toggle) return false;
  if (S.who !== "admin") return false;
  if (S.session === "lia" && S.lia === "hide") return false;
  return true;
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}

function syncUrl(){
  var u = new URLSearchParams();
  if (S.who !== "admin") u.set("who", S.who);
  if (S.session !== "self") u.set("session", S.session);
  if (S.toggle) u.set("on","1");
  if (S.lia === "hide") u.set("lia", "hide");
  if (S.menu) u.set("menu","1");
  var def = opt === "b" ? "exp" : "social";
  if (S.screen !== def) u.set("screen", S.screen);
  if (S.save !== "ok") u.set("save", S.save);
  if (S.list !== "full") u.set("list", S.list);
  if (S.phone) u.set("phone","1");
  var s = u.toString();
  history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
}

/* ---------- chrome ---------- */
function railItem(ico, label, on, dot){
  return '<div class="ri'+(on?' on':'')+'"><span class="ico">'+ico+'</span>'+label+(dot?'<span class="dot" title="Experimental"></span>':'')+'</div>';
}
function chrome(inner, o){
  o = o || {};
  var admin = isAdminViewer();
  var xv = experimentalVisible();
  var initials = S.session === "lia" ? "JA" : (S.who === "admin" ? "PA" : "JA");
  var h = '<div class="app">';
  if (S.session === "lia") {
    h += '<div class="supbar"><span><b>'+(S.who === "admin" ? "Pat Admin" : "Support")+' is signed in as Jane Advisor for support.</b></span><button type="button">Return to my account</button></div>';
  }
  h += '<div class="body"><nav class="rail"><div class="logo">FC<small>Library</small></div>';
  h += railItem("📄","Content", S.screen === "content");
  h += railItem("🖥","Website");
  h += railItem("🔗","Social Media", S.screen === "social");
  h += railItem("✉","Email Campaigns");
  h += railItem("🗓","Calendar", false, xv);
  h += railItem("⚙",'Settings &amp;<br>Branding');
  h += '<div class="grow"></div>';
  h += '<button type="button" class="rprof'+(S.menu?' open':'')+'" data-menu aria-label="Open profile menu" aria-expanded="'+S.menu+'"><span class="av">'+initials+'</span><span style="margin-top:6px">Profile</span></button>';
  h += '</nav><div class="col">';
  h += '<div class="mbar"><button type="button" class="ham" aria-label="Open navigation">☰</button><span>FC Library</span><span class="sp"></span><button type="button" class="avb" data-menu aria-label="Open profile menu"><span class="av">'+initials+'</span></button></div>';
  h += '<main class="main">';
  if (S.session === "acting") h += '<div class="acting"><span>Acting as: <strong>Jane Advisor</strong></span><button type="button" class="btn sm">Exit acting as</button></div>';
  h += inner;
  h += '</main></div></div>';
  if (S.menu) h += '<div class="scrim" data-close></div>' + profileMenu(admin);
  if (S.toast) h += '<div class="toast" role="status">'+esc(S.toast)+'<button type="button" data-undo>Undo</button></div>';
  h += '</div>';
  return h;
}

function profileMenu(admin){
  var lia = S.session === "lia";
  var name = (S.who === "admin" && !lia) ? "Pat Admin" : "Jane Advisor";
  var email = (S.who === "admin" && !lia) ? "pat.admin@example.com" : "jane.advisor@example.com";
  var ini = (S.who === "admin" && !lia) ? "PA" : "JA";
  var h = '<div class="pmenu" role="menu" aria-label="Profile menu">';
  h += '<div class="who"><span class="av">'+ini+'</span><div><b>'+name+'</b><span>'+email+'</span></div></div>';
  h += '<div class="mi"><span class="ic">👤</span><span class="tx">View Profile</span></div>';
  h += '<div class="mi"><span class="ic">⚙</span><span class="tx">Branding &amp; settings</span></div>';
  if (admin) {
    h += '<div class="msec"><span class="cap">ADMIN</span>';
    var items = opt === "a"
      ? [["📊","View Analytics"],["🛡","User Approvals"],["👥","View User List"],["📁","Manage Categories"],["🖼","Media Library"]]
      : [["📊","View Analytics"],["🛡","User Approvals"],["👥","View User List"],["📁","Manage Categories"]];
    items.forEach(function(it){ h += '<div class="mi"><span class="ic">'+it[0]+'</span><span class="tx">'+it[1]+'</span></div>'; });
    if (opt !== "b") {
      h += '<div class="mi exp'+(S.saving?' saving':'')+'" data-toggle-row><span class="ic">⚗</span><span class="tx">Show experimental features<small>'+(S.saving?'Saving…':'Only you see these. Off by default.')+'</small></span>'
        + '<button type="button" class="sw" role="switch" aria-checked="'+S.toggle+'" aria-label="Show experimental features" data-toggle'+(S.saving?' disabled':'')+'></button></div>';
      if (S.saveErr) h += '<div style="padding:0 16px 6px"><div class="msg err" style="margin:0">Couldn\'t save. Your setting was not changed. <button type="button" class="btn sm" data-toggle>Try again</button></div></div>';
    }
    if (opt !== "a") {
      var n = FEATURES.filter(function(f){return f.status==="experimental";}).length;
      h += '<div class="mi" data-go="exp"><span class="ic">⚗</span><span class="tx">Experimental features</span>'+(S.toggle?'<span class="cnt">On</span>':'<span class="muted small">›</span>')+'</div>';
    }
    h += '</div>';
  }
  h += '<div class="mi"><span class="ic">❓</span><span class="tx">Help &amp; Support</span></div>';
  h += '<div class="mi danger"><span class="ic">⎋</span><span class="tx">Sign Out</span></div>';
  h += '</div>';
  return h;
}

/* ---------- screens ---------- */
function socialScreen(){
  var xv = experimentalVisible();
  var h = '<h1 class="page">Social Media</h1><div class="muted">Plan, write and schedule posts for Your Firm Name.</div>';
  h += '<div class="tabs"><span class="on">Posts</span><span>Scheduled</span><span>History</span><span>Settings</span></div>';
  if (xv) {
    h += '<div class="xpanel"><h3>AI headline suggestions <span class="xb">Experimental</span></h3>'
      + '<div class="muted">Get three alternate headlines for the post you are working on.</div>'
      + '<div class="chips"><span class="chip">Five questions to ask before you retire</span><span class="chip">Retirement planning: where to start</span><span class="chip">Is your retirement plan on track?</span></div>'
      + '<div style="margin-top:10px"><button type="button" class="btn sm">Suggest headlines</button></div>'
      + '</div>';
  }
  h += '<div class="shead" style="margin-bottom:12px"><h2 style="margin:0;font-size:18px;font-weight:500">Ready-made posts</h2><button type="button" class="btn p">Create post</button></div>';
  h += '<div class="posts">';
  [["Year-end tax checklist","Tax"],["Making sense of market swings","Investing"],["Talking to family about money","Planning"]].forEach(function(p){
    h += '<div class="post"><div class="img"></div><div class="pb"><b>'+p[0]+'</b><span class="muted small">'+p[1]+' · Your Firm Name</span></div></div>';
  });
  h += '</div>';
  return h;
}

function flagsTable(editable){
  if (S.list === "loading") return '<div class="card"><div class="skel" style="width:40%"></div><div class="skel"></div><div class="skel"></div><div class="skel" style="width:80%"></div></div>';
  if (S.list === "error") return '<div class="msg err">Couldn\'t load experimental features. <button type="button" class="btn sm" data-list="full">Try again</button></div>';
  var rows = S.list === "empty" ? [] : FEATURES;
  if (!rows.length) return '<div class="tblwrap"><div class="empty"><b>No experimental features right now.</b><br>When a feature ships hidden behind a flag, it appears here.</div></div>';
  var h = '<div class="tblwrap"><table><thead><tr><th>Feature</th><th>Where</th><th>Status</th><th>Who sees it now</th>'+(editable?'<th>Change status</th>':'')+'</tr></thead><tbody>';
  rows.forEach(function(f){
    var sees = f.status === "all" ? "Everyone" : f.status === "off" ? "Nobody" : (experimentalVisible() ? "Admins with the toggle on (you)" : "Admins with the toggle on");
    h += '<tr><td><b>'+esc(f.label)+'</b><br><span class="muted small">'+esc(f.desc)+'</span><br><span class="k">'+esc(f.key)+'</span></td>'
      + '<td data-l="Where">'+esc(f.where)+'</td>'
      + '<td data-l="Status"><span class="pill s-'+f.status+'">'+STATUS[f.status]+'</span></td>'
      + '<td data-l="Who sees it now" class="small">'+sees+'</td>';
    if (editable) {
      h += '<td data-l="Change"><span class="seg" role="group" aria-label="Status for '+esc(f.label)+'">';
      ["off","experimental","all"].forEach(function(s){ h += '<button type="button" class="'+(f.status===s?'on':'')+'" data-status="'+f.key+':'+s+'">'+STATUS[s]+'</button>'; });
      h += '</span></td>';
    }
    h += '</tr>';
  });
  h += '</tbody></table></div>';
  return h;
}

function toggleCard(){
  var h = '<div class="card"><div class="setcard"><div style="flex:1;min-width:220px"><h2>Show experimental features</h2>'
    + '<div class="muted">Turn this on to see and try features that are still marked Experimental. This setting is saved for your admin account only and is off by default.</div>'
    + (S.saveErr ? '<div class="msg err">Couldn\'t save. Your setting was not changed. <button type="button" class="btn sm" data-toggle>Try again</button></div>' : '')
    + '</div><div class="swrow"><span class="small muted">'+(S.saving?'Saving…':(S.toggle?'On':'Off'))+'</span><button type="button" class="sw" role="switch" aria-checked="'+S.toggle+'" aria-label="Show experimental features" data-toggle'+(S.saving?' disabled':'')+'></button></div></div></div>';
  return h;
}

function expPage(){
  if (!isAdminViewer()) {
    return '<h1 class="page">Content</h1><div class="msg info">Advisors and “Log in as” sessions are sent back to Content Library if they open this page directly.</div>';
  }
  var h = '<h1 class="page">Experimental features</h1><div class="muted">Admin only. Features marked Experimental stay hidden until an admin turns on “Show experimental features”.</div><div style="height:14px"></div>';
  h += toggleCard();
  h += '<div class="shead" style="margin:4px 0 10px"><h2 style="margin:0;font-size:18px;font-weight:500">Feature flags</h2><span class="muted small">Each feature has its own flag. There is no master switch.</span></div>';
  h += flagsTable(false);
  h += '<p class="muted small">Flags live in the code registry. When a feature is ready for everyone it goes <b>On for all</b>, then its flag and checks are removed in the next release.</p>';
  return h;
}

function flagsPage(){
  if (!isAdminViewer()) {
    return '<h1 class="page">Content</h1><div class="msg info">Advisors and “Log in as” sessions are sent back to Content Library if they open this page directly.</div>';
  }
  var h = '<h1 class="page">Experimental features</h1><div class="muted">Admin only. Read-only list of registered feature flags.</div><div style="height:14px"></div>';
  h += '<div class="card"><div class="setcard"><div><b>Your “Show experimental features” setting</b><div class="muted small">Change it from the ADMIN section of your profile menu.</div></div><span class="pill '+(S.toggle?'s-all':'s-off')+'">'+(S.toggle?'On':'Off')+'</span></div></div>';
  h += flagsTable(false);
  h += '<p class="muted small">Flags live in the code registry. Changing a status is a code change, reviewed and released like any other.</p>';
  return h;
}

/* ---------- mock bar ---------- */
function bar(){
  function b(attr, val, label, on){ return '<button type="button" data-'+attr+'="'+val+'" class="'+(on?'on':'')+'">'+label+'</button>'; }
  var h = '<a href="index.html">← #1337 hub</a><span class="gap"></span>';
  h += '<span class="grp"><span class="lbl">Signed in as</span>'+b("who","admin","Admin",S.who==="admin")+b("who","advisor","Advisor",S.who==="advisor")+'</span>';
  h += '<span class="grp"><span class="lbl">Session</span>'+b("session","self","Own account",S.session==="self")+b("session","lia","Log in as advisor",S.session==="lia")+b("session","acting","Acting as advisor",S.session==="acting")+'</span>';
  if (S.session === "lia") h += '<span class="grp"><span class="lbl">During Log in as</span>'+b("lia","show","Show with badge (Alex’s decision)",S.lia==="show")+b("lia","hide","Hide (not chosen)",S.lia==="hide")+'</span>';
  h += '<span class="grp"><span class="lbl">Toggle</span>'+b("on","0","Off",!S.toggle)+b("on","1","On",S.toggle)+'</span>';
  h += '<span class="grp"><span class="lbl">Profile menu</span>'+b("menu","1","Open",S.menu)+b("menu","0","Closed",!S.menu)+'</span>';
  if (opt === "b") h += '<span class="grp"><span class="lbl">Screen</span>'+b("screen","exp","Experimental features page",S.screen==="exp")+b("screen","social","Social Media",S.screen==="social")+'</span>';
  h += '<span class="grp"><span class="lbl">Saving</span>'+b("save","ok","Works",S.save==="ok")+b("save","slow","Slow",S.save==="slow")+b("save","err","Fails",S.save==="err")+'</span>';
  if (opt !== "a" || S.screen === "exp") h += '<span class="grp"><span class="lbl">Flags list</span>'+b("list","full","Full",S.list==="full")+b("list","empty","Empty",S.list==="empty")+b("list","loading","Loading",S.list==="loading")+b("list","error","Error",S.list==="error")+'</span>';
  h += '<span class="sp"></span><span class="grp">'+b("phone","0","Desktop",!S.phone)+b("phone","1","390 phone",S.phone)+'</span>';
  return h;
}

/* ---------- render ---------- */
function render(){
  document.body.classList.toggle("phone", S.phone);
  var inner;
  if (opt === "flags") inner = flagsPage();
  else if (S.screen === "exp") inner = expPage();
  else inner = socialScreen();
  document.getElementById("bar").innerHTML = bar();
  var stage = document.getElementById("stage");
  stage.innerHTML = chrome(inner);
  if (!S.phone && S.menu) {
    var m = stage.querySelector(".pmenu");
    if (m) { m.style.left = "98px"; m.style.bottom = "12px"; }
  }
  document.getElementById("notes").innerHTML = notes();
  bind();
  syncUrl();
}

function notes(){
  var xv = experimentalVisible();
  var who = S.session === "lia" ? "Admin logged in as Jane Advisor" : (S.session === "acting" ? "Admin acting as Jane Advisor" : (S.who === "admin" ? "Admin on own account" : "Advisor"));
  var h = '<h3>What this state shows</h3><p><b>'+who+'.</b> Toggle “Show experimental features”: <b>'+(S.toggle?'on':'off')+'</b>. ';
  h += 'Experimental features on screen: <b>'+(xv?'shown, each with an Experimental badge':'none')+'</b>. ';
  h += 'ADMIN section in the profile menu: <b>'+(isAdminViewer()?'shown':'not shown')+'</b>.</p>';
  if (S.session === "lia") {
    h += S.lia === "show"
      ? '<p class="rec"><b>Decision (Alex, Dec 28): show with badge.</b> During “Log in as”, experimental features follow the real admin’s own toggle'+(S.toggle?' (on here), so they appear with the Experimental badge.':' (off here), so nothing experimental appears.')+' The flag comes from the admin behind the session, never from the advisor. Jane Advisor never sees experimental features.</p>'
      : '<p class="msg warn" style="display:inline-block"><b>Not chosen:</b> hiding experimental features during “Log in as”. Shown only for comparison.</p>';
  }
  if (S.session === "acting") h += '<p>“Acting as” keeps the admin signed in to their own account, so the toggle works as usual. Proposed default: same as the admin’s own account.</p>';
  return h;
}

function setToggle(v){
  if (S.saving) return;
  S.saveErr = false;
  if (S.save === "err") { S.saving = true; render(); setTimeout(function(){ S.saving = false; S.saveErr = true; render(); }, 500); return; }
  if (S.save === "slow") { S.saving = true; render(); setTimeout(function(){ S.saving = false; S.toggle = v; S.toast = v ? "Experimental features are on for you." : "Experimental features are hidden again."; render(); clearToast(); }, 1200); return; }
  S.toggle = v; S.toast = v ? "Experimental features are on for you." : "Experimental features are hidden again."; render(); clearToast();
}
var toastT;
function clearToast(){ clearTimeout(toastT); toastT = setTimeout(function(){ S.toast = ""; render(); }, 3500); }

function bind(){
  var all = function(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  all("[data-who]").forEach(function(b){ b.onclick = function(){ S.who = b.getAttribute("data-who"); S.toast=""; render(); }; });
  all("[data-session]").forEach(function(b){ b.onclick = function(){ S.session = b.getAttribute("data-session"); S.toast=""; render(); }; });
  all("[data-lia]").forEach(function(b){ b.onclick = function(){ S.lia = b.getAttribute("data-lia"); render(); }; });
  all(".mockbar [data-on]").forEach(function(b){ b.onclick = function(){ S.toggle = b.getAttribute("data-on") === "1"; S.saveErr=false; render(); }; });
  all(".mockbar [data-menu]").forEach(function(b){ b.onclick = function(){ S.menu = b.getAttribute("data-menu") === "1"; render(); }; });
  all("[data-screen]").forEach(function(b){ b.onclick = function(){ S.screen = b.getAttribute("data-screen"); S.menu = false; render(); }; });
  all("[data-save]").forEach(function(b){ b.onclick = function(){ S.save = b.getAttribute("data-save"); S.saveErr=false; render(); }; });
  all(".mockbar [data-list]").forEach(function(b){ b.onclick = function(){ S.list = b.getAttribute("data-list"); render(); }; });
  all("[data-phone]").forEach(function(b){ b.onclick = function(){ S.phone = b.getAttribute("data-phone") === "1"; render(); }; });
  all(".app [data-menu]").forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); S.menu = !S.menu; render(); }; });
  all("[data-close]").forEach(function(b){ b.onclick = function(){ S.menu = false; render(); }; });
  all("[data-toggle]").forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); setToggle(!S.toggle); }; });
  all("[data-go]").forEach(function(b){ b.onclick = function(){ S.screen = b.getAttribute("data-go"); S.menu = false; render(); }; });
  all(".msg [data-list]").forEach(function(b){ b.onclick = function(){ S.list = b.getAttribute("data-list"); render(); }; });
  all("[data-status]").forEach(function(b){ b.onclick = function(){ var kv = b.getAttribute("data-status").split(":"); FEATURES.forEach(function(f){ if (f.key===kv[0]) f.status = kv[1]; }); render(); }; });
  all("[data-undo]").forEach(function(b){ b.onclick = function(){ S.toggle = !S.toggle; S.toast = ""; render(); }; });
}
render();
})();
