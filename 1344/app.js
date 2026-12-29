(function(){
"use strict";
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }

var BASE_NEG = ["free","jobs","salary","course","DIY","reddit","login"];
var T = {
  retirement: { name:"Retirement Planning", icon:"🌅", goal:"Leads: discovery calls about retirement income planning", slug:"retirement-planning", path:["retirement","planning"],
    phrase:["retirement planning","retirement planner near me","retirement income planning","financial planner for retirement"],
    exact:["retirement planning advisor","retirement financial planner","retirement income plan"],
    extraNeg:["calculator","definition","wikipedia"],
    h:["Retirement Planning Help","Plan Your Retirement Income","Book a Discovery Call","Local Retirement Planner","Your Firm Name","Retirement Income Plans","Talk to a Local Advisor","Retire With a Clear Plan"],
    d:["Talk with a local advisor about retirement income, savings and your next steps.","Book a discovery call with Your Firm Name. Support for Canadians nearing retirement."],
    lp:"Plan your retirement income with confidence", ai:["Retirement Planning Advice","Meet a Retirement Planner","Start Your Retirement Plan","Clear Retirement Roadmap"] },
  rrsp: { name:"RRSP / TFSA", icon:"🍁", goal:"Leads: consultations about RRSP and TFSA planning", slug:"rrsp-tfsa", path:["rrsp-tfsa","planning"],
    phrase:["rrsp advice","tfsa advice","rrsp vs tfsa","rrsp contribution planning"],
    exact:["rrsp financial advisor","tfsa financial advisor","rrsp and tfsa planner"],
    extraNeg:["withdrawal calculator","contribution limit","cra"],
    h:["RRSP & TFSA Planning","Make the Most of RRSP Season","Book an RRSP Consultation","TFSA Planning Help","Your Firm Name","Local RRSP Advisor","Plan Your RRSP & TFSA","Talk to a Local Advisor"],
    d:["Get help deciding how RRSP and TFSA savings fit your goals. Book a consultation today.","Talk with a local advisor at Your Firm Name about RRSP and TFSA planning."],
    lp:"Make your RRSP and TFSA work together", ai:["RRSP Season Planning","TFSA or RRSP? Let's Talk","RRSP Planning Session","Savings Plan Consultation"] },
  estate: { name:"Estate & Tax", icon:"📜", goal:"Leads: consultations about estate and tax planning", slug:"estate-tax", path:["estate","tax-planning"],
    phrase:["estate planning advisor","tax planning financial advisor","estate and tax planning","financial planner estate planning"],
    exact:["estate planning financial planner","tax efficient investing advisor"],
    extraNeg:["will template","kit","forms"],
    h:["Estate & Tax Planning","Plan Your Estate With Care","Book an Estate Consultation","Tax Planning for Families","Your Firm Name","Local Estate Planner","Organize Your Estate Plan","Talk to a Local Advisor"],
    d:["Work with a local advisor on estate and tax planning that fits your family and goals.","Book a consultation with Your Firm Name to review your estate and tax planning questions."],
    lp:"Estate and tax planning for your family", ai:["Estate Planning Guidance","Family Tax Planning Help","Estate Plan Review","Plan Ahead With an Advisor"] },
  fee: { name:"Fee-Only Planner", icon:"💼", goal:"Leads: discovery calls with a fee-only planner", slug:"fee-only-planner", path:["fee-only","planner"],
    phrase:["fee only financial planner","fee only advisor","fee only financial planning","fee based financial planner"],
    exact:["fee only planner near me","fee only financial planner canada"],
    extraNeg:["commission","meaning"],
    h:["Fee-Only Financial Planner","Advice Without Commissions","Book a Discovery Call","Local Fee-Only Planner","Your Firm Name","Planning on a Fee-Only Basis","Talk to a Local Planner","Clear, Fee-Only Advice"],
    d:["Work with a fee-only planner on a financial plan built around your goals. Book a call.","Your Firm Name offers fee-only financial planning for individuals and families nearby."],
    lp:"Fee-only financial planning, built around you", ai:["Fee-Only Planning Advice","Meet a Fee-Only Planner","Your Plan, Fee-Only","Book a Planning Session"] }
};
var TIERS = {
  starter:{name:"Starter", m:500, clicks:"55–80", leads:"3–5", cpl:"$100–$165"},
  growth:{name:"Growth", m:1200, clicks:"130–190", leads:"7–12", cpl:"$100–$170"},
  aggressive:{name:"Aggressive", m:2500, clicks:"270–400", leads:"15–25", cpl:"$100–$165"}
};
var FEE = 0;
var LANDINGS = {
  retirement:{title:"Retirement planning", url:"yourfirmname.example.com/retirement-planning"},
  rrsp:{title:"RRSP / TFSA planning", url:"yourfirmname.example.com/rrsp-tfsa"},
  estate:{title:"Estate & tax planning", url:"yourfirmname.example.com/estate-tax"},
  fee:{title:"Fee-only planning", url:"yourfirmname.example.com/fee-only-planner"}
};
var STEPS = ["Template & goal","Canada geo","Keywords","Search ad","Budget & landing","Approval & launch"];
var SEARCH_TERMS = [
  {t:"retirement planner vancouver", kw:'"retirement planner near me"', clicks:14, cost:118.40, leads:2},
  {t:"retirement income planning", kw:'"retirement income planning"', clicks:9, cost:81.10, leads:1},
  {t:"retirement planning jobs", kw:'"retirement planning"', clicks:6, cost:39.75, leads:0, sug:"jobs"},
  {t:"free retirement calculator", kw:'"retirement planning"', clicks:5, cost:28.20, leads:0, sug:"free"},
  {t:"how to retire early reddit", kw:'"retirement planning"', clicks:4, cost:22.60, leads:0, sug:"reddit"},
  {t:"retirement planner near me", kw:"[retirement planning advisor]", clicks:7, cost:66.30, leads:1},
  {t:"financial advisor salary bc", kw:'"financial planner for retirement"', clicks:3, cost:17.90, leads:0, sug:"salary"}
];

function fresh(tpl){
  tpl = tpl || "retirement";
  var t = T[tpl];
  return {
    tpl: tpl, goal:"leads",
    geoMode:"radius", address:"123 Example St, Vancouver, BC", radius:15, cities:["Vancouver, BC"], fsas:["V6B","V6C","V6E"],
    kw: t.phrase.map(function(k){return {k:k, m:"phrase", on:true};}).concat(t.exact.map(function(k){return {k:k, m:"exact", on:true};})),
    neg: BASE_NEG.concat(t.extraNeg).map(function(k){return {k:k, base: BASE_NEG.indexOf(k)>=0};}),
    h: t.h.slice(), d: t.d.slice(), p1: t.path[0], p2: t.path[1],
    tier:"growth", daily: Math.round(TIERS.growth.m/30.4), lifetime: TIERS.growth.m*3, start:"2027-01-11", end:"2027-04-11",
    landing: tpl, form:"Discovery call request (FTT Mail form)",
    status:"draft", rejectReason:"", audit:[{at:"Jan 4, 2027 9:12 AM PT", who:"Jane Advisor", what:"Draft created from the "+t.name+" template"}],
    sentFtt:false, csv:false, aiN:0, excluded:[]
  };
}
var S = {
  who:"admin", session:"self", exp:true, phone:false, demo:"normal",
  view:"home", step:1, preview:"mobile", mail:"approval", mailStage:"email", mailDecision:null,
  g2:"ready", lp:"ready", compOverride:null,
  c: fresh("retirement"), forceErr:false, csvText:"", showCsv:false, acting:false
};
var KEY = "fc1344_mock";
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function load(){ try{ var v = localStorage.getItem(KEY); if(v){ var o = JSON.parse(v); for(var k in o) S[k]=o[k]; } }catch(e){} }

function expVisible(){
  if (S.who === "advisor") return false;
  return !!S.exp; // admin on own account, or real admin during Log in as
}
function compStatus(){
  if (S.compOverride) return S.compOverride;
  return S.c.status === "approved" ? "ready" : (S.c.status === "rejected" ? "blocked" : "action");
}
function preflightReady(){ return S.g2 === "ready" && S.lp === "ready"; }
function launchReady(){ return preflightReady() && S.c.status === "approved"; }
function cad(n){ return "$" + Number(n).toLocaleString("en-CA", {maximumFractionDigits:2}) + " CAD"; }
function fmtKw(k){ return k.m === "exact" ? "["+k.k+"]" : '"'+k.k+'"'; }
function toast(m){ var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function(){ t.hidden = true; }, 2600); }
function nowStr(){ return "Jan 6, 2027 " + new Date().toLocaleTimeString("en-CA",{hour:"numeric",minute:"2-digit"}) + " PT"; }
function actor(){ return S.session === "lia" ? "Pat Admin (Log in as Jane Advisor)" : (S.who === "admin" ? "Pat Admin (acting for Jane Advisor)" : "Jane Advisor"); }

/* ---------- chrome ---------- */
function railItem(ico, label, on, exp, act){
  return '<button type="button" class="ri'+(on?' on':'')+'" '+(act?'data-go="'+act+'"':'')+'><span class="ico">'+ico+'</span>'+label+(exp?'<span class="dot" title="Experimental"></span><br><span class="xb">Experimental</span>':'')+'</button>';
}
function chrome(inner){
  var xv = expVisible();
  var lia = S.session === "lia";
  var initials = (lia || S.who === "advisor") ? "JA" : "PA";
  var h = '<div class="app">';
  if (lia) h += '<div class="supbar"><span><b>Pat Admin is signed in as Jane Advisor for support.</b></span><button type="button" data-set="session:self">Return to my account</button></div>';
  h += '<div class="body"><nav class="rail" aria-label="Main"><div class="logo">FC<small>Library</small></div>';
  var onAds = S.view !== "content";
  h += railItem("📄","Content", !onAds, false, "content");
  h += railItem("🖥","Website");
  h += railItem("🔗","Social Media");
  h += railItem("✉","Email Campaigns");
  h += railItem("🗓","Calendar");
  h += railItem("👥","Contacts");
  if (xv) h += railItem("📣","Ads", onAds, true, "home");
  h += railItem("⚙",'Settings &amp;<br>Branding');
  h += '<div class="grow"></div><div class="rprof"><span class="av">'+initials+'</span><span style="margin-top:6px">Profile</span></div></nav>';
  h += '<div class="col"><div class="mbar"><button type="button" class="ham" aria-label="Open navigation">☰</button><span>FC Library</span><span class="sp"></span>'+(xv?'<button type="button" class="btn sm" data-go="home">📣 Ads <span class="xb">Experimental</span></button>':'')+'<span class="av">'+initials+'</span></div>';
  h += '<main class="main">';
  if (!lia && S.who === "admin" && onAds && xv) h += '<div class="acting"><b>Acting for</b> <select class="t" style="width:auto" aria-label="Acting for"><option>Jane Advisor · Your Firm Name</option></select><span class="muted small">Admin mode from #161: admins can build campaigns on behalf of an advisor.</span></div>';
  h += inner + '</main></div></div></div>';
  return h;
}

function subnav(){
  var items = [["home","Campaigns"],["preflight","Ready for Google"],["wizard","Create campaign"],["launch","Launch & export"],["live","Live · search terms"],["emails","Email options"]];
  return '<div class="subnav" role="tablist">' + items.map(function(i){ return '<button type="button" role="tab" data-go="'+i[0]+'" class="'+(S.view===i[0] || (S.view==="approve" && i[0]==="emails")?'on':'')+'">'+i[1]+'</button>'; }).join("") + '</div>';
}
function statusPill(st){
  var m = {draft:["Draft","s-draft"], pending:["Pending compliance","s-pending"], approved:["Approved","s-approved"], rejected:["Rejected","s-rejected"]};
  var x = m[st] || m.draft; return '<span class="pill '+x[1]+'">'+x[0]+'</span>';
}
function stPill(st){
  var m = {ready:["Ready","s-ready"], action:["Action needed","s-action"], blocked:["Blocked","s-blocked"]};
  return '<span class="pill '+m[st][1]+'">'+m[st][0]+'</span>';
}

/* ---------- views ---------- */
function vContent(){
  return '<h1 class="page">Content</h1><p class="muted">Sample library screen. '+(expVisible() ? 'The <b>Ads</b> item shows in the left rail with the amber Experimental badge.' : 'No <b>Ads</b> item appears in the left rail.')+'</p><div class="card"><div class="skel" style="width:40%"></div><div class="skel"></div><div class="skel" style="width:80%"></div></div>';
}
function vHidden(){
  var why = S.who === "advisor" ? "You are viewing as Jane Advisor. Advisors never see experimental features, even if an admin has the toggle on." : (S.session === "lia" ? "During Log in as, experimental features follow the real admin's own toggle, which is off here." : "Your “Show experimental features” toggle is off.");
  return '<h1 class="page">Content</h1><div class="msg info"><b>Ads is hidden.</b> '+why+' The direct link to the Ads tab shows this screen instead (proposed: redirect to Content).</div><div class="card"><div class="skel" style="width:40%"></div><div class="skel"></div><div class="skel" style="width:75%"></div></div>';
}
function vHome(){
  var c = S.c;
  var h = '<div class="between"><h1 class="page">Ads <span class="xb">Experimental</span></h1><button type="button" class="btn p" data-go="wizard" data-step="1">+ Create campaign</button></div>';
  h += '<p class="muted">Google Search campaigns for Canadian advisors. Goal: leads.</p>';
  h += '<div class="xnote">Experimental v1: visible only to admins with “Show experimental features” on, including during Log in as. Campaigns are launched by FTT from a handoff or a Google Ads Editor CSV. Live Google Ads API and wallet billing come in slice 2.</div>';
  h += subnav();
  if (S.demo === "loading") return h + '<div class="card"><div class="skel" style="width:30%"></div><div class="skel"></div><div class="skel" style="width:85%"></div><div class="skel" style="width:60%"></div></div>';
  if (S.demo === "error") h += '<div class="msg err">Couldn\'t load campaigns. <button type="button" class="btn sm" data-demo="normal">Try again</button></div>';
  h += '<div class="grid2"><div class="card"><h2>Ready for Google</h2>' + miniChecks() + '<p><button type="button" class="btn sm" data-go="preflight">Open checklist</button></p></div>';
  h += '<div class="card"><h2>Email options alongside the tab</h2><p class="small muted">Approval by email, instant new-lead alerts and a weekly performance digest.</p><button type="button" class="btn sm" data-go="emails">Preview emails</button></div></div>';
  h += '<div class="card"><h2>Campaigns</h2>';
  if (S.demo === "empty") h += '<div style="text-align:center;padding:24px;color:#5b6572"><b>No campaigns yet.</b><br>Start from a Canadian advisor template.<br><br><button type="button" class="btn p" data-go="wizard" data-step="1">+ Create campaign</button></div>';
  else {
    h += '<div class="tblwrap"><table class="tb"><thead><tr><th>Campaign</th><th>Status</th><th>Budget</th><th>Launch</th><th></th></tr></thead><tbody>';
    h += '<tr><td data-l="Campaign"><b>'+esc(T[c.tpl].name)+' · '+esc(geoShort())+'</b><br><span class="small muted">Google Search · Leads</span></td><td data-l="Status">'+statusPill(c.status)+'</td><td data-l="Budget">'+cad(TIERS[c.tier].m)+' / month</td><td data-l="Launch">'+(c.sentFtt?'<span class="pill s-sent">Sent to FTT</span>':(c.csv?'<span class="pill s-sent">CSV exported</span>':'<span class="muted small">Not launched</span>'))+'</td><td><button type="button" class="btn sm" data-go="'+(c.status==="draft"||c.status==="rejected"?"wizard":"launch")+'" data-step="6">'+(c.status==="draft"||c.status==="rejected"?"Edit":"Open")+'</button></td></tr>';
    h += '<tr><td data-l="Campaign"><b>RRSP / TFSA · Vancouver, BC</b><br><span class="small muted">Google Search · Leads · sample live campaign</span></td><td data-l="Status"><span class="pill s-live">Live</span></td><td data-l="Budget">$1,200 CAD / month</td><td data-l="Launch"><span class="small muted">Launched by FTT · Jan 5, 2027</span></td><td><button type="button" class="btn sm" data-go="live">Search terms</button></td></tr>';
    h += '</tbody></table></div>';
  }
  return h + '</div>';
}
function geoShort(){
  var c = S.c;
  if (c.geoMode === "radius") return c.radius + " km around office";
  if (c.geoMode === "city") return c.cities.join(", ") || "No city";
  return "FSA " + (c.fsas.join(", ") || "none");
}
function geoLong(){
  var c = S.c;
  if (c.geoMode === "radius") return c.radius + " km around " + c.address;
  if (c.geoMode === "city") return "Cities: " + (c.cities.join("; ") || "none");
  return "Postal FSAs: " + (c.fsas.join(", ") || "none");
}
function miniChecks(){
  var rows = [["Google Financial Services Verification (G2)", S.g2],["Landing page + CASL consent", S.lp],["Compliance approval", compStatus()]];
  return '<div class="checks">' + rows.map(function(r){ return '<div class="row between"><span>'+r[0]+'</span>'+stPill(r[1])+'</div>'; }).join("") + '</div>';
}
function vPreflight(){
  var h = '<h1 class="page">Ready for Google <span class="xb">Experimental</span></h1><p class="muted">Pre-flight checklist before any campaign can be sent to launch.</p>' + subnav();
  var items = [
    {k:"g2", t:"Canadian Google Financial Services Verification (G2)", st:S.g2, d:"Google requires advertisers of financial services in Canada to be verified before their ads can run. In this mock, G2 means that Google Financial Services verification. Verification is done in the Google Ads account; v1 only records the status.",
      guide:{ready:"Verified for Canada. Nothing to do.", action:"Verification not finished. <a href=\"#\" data-noop>Guidance: how to complete Google Financial Services verification [link placeholder]</a>", blocked:"Verification was declined or the account is restricted. Ads can't run until Google approves it. <a href=\"#\" data-noop>Guidance [link placeholder]</a>"}},
    {k:"lp", t:"Landing page + CASL ready", st:S.lp, d:"The advisor's white-label Website landing page and its FTT Mail form must be live, and the form must have the CASL consent checkbox turned on.",
      guide:{ready:"Landing page published, form live, CASL consent checkbox on.", action:"<a href=\"#\" data-noop>Turn on the CASL consent checkbox</a> in the FTT Mail form settings, then publish the landing page.", blocked:"No landing page or form found for this advisor. <a href=\"#\" data-noop>Create a landing page</a>."}},
    {k:"comp", t:"Mandatory compliance approval", st:compStatus(), d:"Every campaign needs an Approve before any spend. Reject needs a reason. This check follows the campaign's approval status.",
      guide:{ready:"Approved by the compliance reviewer.", action:"Not approved yet. Submit the campaign for compliance approval in step 6.", blocked:"Rejected by compliance. Edit the campaign and resubmit."}}
  ];
  h += '<div class="card"><div class="between"><h2>Checklist for Jane Advisor · Your Firm Name</h2>'+(preflightReady() && compStatus()==="ready" ? '<span class="pill s-ready">All ready</span>' : '<span class="pill s-action">Not ready to launch</span>')+'</div><div class="checks">';
  items.forEach(function(it){
    var ic = it.st === "ready" ? "✓" : (it.st === "blocked" ? "✕" : "!");
    h += '<div class="check"><span class="ic '+it.st+'">'+ic+'</span><div><b>'+it.t+'</b> <span style="margin-left:6px">'+stPill(it.st)+'</span><p class="small muted">'+it.d+'</p><p class="small">'+it.guide[it.st]+'</p></div>';
    h += '<div class="st"><div class="small muted" style="margin-bottom:3px">Mock: set status</div><div class="seg">'+["ready","action","blocked"].map(function(s){ return '<button type="button" data-check="'+it.k+':'+s+'" class="'+(it.st===s?'on':'')+'">'+({ready:"Ready",action:"Action needed",blocked:"Blocked"})[s]+'</button>'; }).join("")+'</div></div></div>';
  });
  h += '</div>';
  if (!preflightReady()) h += '<div class="msg err"><b>Launch is blocked.</b> Fix the items above. You can still build and submit the campaign for approval.</div>';
  else if (compStatus() !== "ready") h += '<div class="msg warn"><b>Almost ready.</b> Compliance approval is still needed before launch.</div>';
  else h += '<div class="msg ok"><b>Ready for Google.</b> Once compliance approves, the campaign can be sent to FTT or exported.</div>';
  h += '<div class="row"><button type="button" class="btn p" data-go="wizard" data-step="1">Go to campaign wizard</button><button type="button" class="btn" data-go="launch">See launch step</button></div></div>';
  return h;
}

/* wizard */
function vWizard(){
  var h = '<h1 class="page">Create campaign <span class="xb">Experimental</span></h1><p class="muted">Guided wizard, refined from #161 Direction B for Google Search.</p>' + subnav();
  h += '<div class="wiz"><nav class="wrail" aria-label="Steps"><h2>Steps</h2>';
  STEPS.forEach(function(s, i){ var n = i+1; h += '<button type="button" class="ws'+(S.step===n?' on':'')+(n<S.step?' done':'')+'" data-go="wizard" data-step="'+n+'"><span class="n">'+(n<S.step?'✓':n)+'</span>'+s+'</button>'; });
  h += '</nav><div class="wmain"><div class="card">';
  if (S.c.status === "pending") h += '<div class="msg warn">This campaign is <b>pending compliance</b>. Editing it returns it to Draft and needs a new approval.</div>';
  if (S.c.status === "approved") h += '<div class="msg warn">This campaign is <b>approved</b>. Any edit clears the approval and needs a new review.</div>';
  if (S.c.status === "rejected") h += '<div class="msg err"><b>Rejected by compliance:</b> '+esc(S.c.rejectReason)+' Edit and resubmit.</div>';
  h += [null, step1, step2, step3, step4, step5, step6][S.step]();
  h += '</div><div class="wfoot"><button type="button" class="btn" data-wback '+(S.step===1?'disabled':'')+'>← Back</button><div class="row">';
  if (S.step < 6) h += '<button type="button" class="btn p" data-wnext>Next →</button>';
  h += '</div></div></div></div>';
  return h;
}
function step1(){
  var c = S.c;
  var h = '<h2>Step 1 · Choose a template and goal</h2><p class="muted">Start from a Canadian advisor playbook instead of a blank screen. The template fills in keywords, negative keywords, ad text and landing page.</p>';
  h += '<div class="tpls">';
  Object.keys(T).forEach(function(k){ var t = T[k]; h += '<button type="button" class="tpl'+(c.tpl===k?' on':'')+'" data-tpl="'+k+'" aria-pressed="'+(c.tpl===k)+'"><span class="e">'+t.icon+'</span><b>'+t.name+'</b><span class="small muted">'+t.phrase.length+' phrase · '+t.exact.length+' exact keywords</span></button>'; });
  h += '</div>';
  h += '<label class="f">Goal</label><div class="row"><span class="pill s-sent">🎯 Leads</span><span class="small muted">Leads only in v1 (#161 decision). Other goals come later.</span></div>';
  h += '<label class="f">Channel</label><div class="row"><span class="pill s-sent">Google Search</span><span class="small muted">Meta and other channels are out of scope for this slice.</span></div>';
  var t = T[c.tpl];
  h += '<div class="msg info" style="margin-top:14px"><b>'+t.name+' template loaded:</b> '+(c.kw.length)+' keywords, '+c.neg.length+' negative keywords, '+c.h.length+' headlines, '+c.d.length+' descriptions, landing page <code>'+LANDINGS[c.tpl].url+'</code>.</div>';
  return h;
}
function step2(){
  var c = S.c, err = S.forceErr;
  var h = '<h2>Step 2 · Where should ads show? (Canada only)</h2><p class="muted">Pick one way to target: office address + radius, city / metro, or postal FSA.</p><div class="modes">';
  [["radius","📍 Address + radius","A distance around the office"],["city","🏙 City / metro","Whole cities or metro areas"],["fsa","✉️ Postal FSA","First 3 characters of postal codes"]].forEach(function(m){
    h += '<button type="button" class="tpl'+(c.geoMode===m[0]?' on':'')+'" data-geo="'+m[0]+'"><b>'+m[1]+'</b><span class="small muted">'+m[2]+'</span></button>'; });
  h += '</div>';
  if (c.geoMode === "radius") {
    h += '<div class="grid2"><div><label class="f" for="addr">Office address</label><input class="t'+(err&&!c.address?' bad':'')+'" id="addr" data-in="address" value="'+esc(c.address)+'">'+(err&&!c.address?'<div class="small" style="color:#c0392b">Enter an office address.</div>':'')+'</div>';
    h += '<div><label class="f" for="rad">Radius: <b id="radv">'+c.radius+' km</b></label><input type="range" id="rad" min="1" max="100" value="'+c.radius+'" data-in="radius" style="width:100%"><div class="small muted">1–100 km. Default 15 km.</div></div></div>';
    h += '<div style="margin-top:12px;border:1px solid #dfe5ec;border-radius:6px;height:180px;background:radial-gradient(circle at 50% 50%, rgba(25,118,210,.25) 0, rgba(25,118,210,.18) '+Math.min(45, 8+c.radius*0.4)+'%, #e8eef3 '+Math.min(46, 9+c.radius*0.4)+'%, #e8eef3 100%);display:flex;align-items:center;justify-content:center;color:#1565c0;font-weight:600">📍 '+esc(c.address)+' · '+c.radius+' km <span class="small muted" style="font-weight:400;margin-left:6px">(map placeholder)</span></div>';
  } else if (c.geoMode === "city") {
    h += '<label class="f">Cities / metros</label><div class="chips">';
    ["Vancouver, BC","Calgary, AB","Toronto, ON","Victoria, BC","Edmonton, AB","Ottawa, ON"].forEach(function(ci){ var on = c.cities.indexOf(ci)>=0; h += '<button type="button" class="chip'+(on?'':' off')+'" data-city="'+ci+'" style="text-decoration:none;padding-right:10px">'+(on?'✓ ':'+ ')+ci+'</button>'; });
    h += '</div>' + (c.cities.length===0 ? '<div class="msg err">Choose at least one city.</div>' : '<div class="small muted">Selected: '+esc(c.cities.join("; "))+'</div>');
  } else {
    h += '<label class="f">Postal FSAs</label><div class="chips" id="fsas">';
    c.fsas.forEach(function(f, i){ h += '<span class="chip">'+esc(f)+'<button type="button" aria-label="Remove '+esc(f)+'" data-rmfsa="'+i+'">×</button></span>'; });
    if (!c.fsas.length) h += '<span class="small muted">No FSAs yet.</span>';
    h += '</div><div class="addrow"><input class="t" id="fsain" maxlength="3" placeholder="e.g. V6E" aria-label="Add FSA"><button type="button" class="btn" data-addfsa>Add FSA</button></div><div class="small muted" style="margin-top:4px">Letter, digit, letter. Examples: V6B, V6C, V6E.</div><div id="fsaerr"></div>';
    if (err && !c.fsas.length) h += '<div class="msg err">Add at least one FSA.</div>';
  }
  h += '<div class="msg info" style="margin-top:12px"><b>Targeting:</b> '+esc(geoLong())+' · Canada</div>';
  return h;
}
function step3(){
  var c = S.c;
  var h = '<h2>Step 3 · Keywords & negative keywords</h2><p class="muted">Curated for the <b>'+T[c.tpl].name+'</b> template. Phrase match shows as "quotes", exact match as [brackets].</p>';
  h += '<div class="grid2"><div><h3>Keywords <span class="muted small">('+c.kw.filter(function(k){return k.on;}).length+' on)</span></h3>';
  ["phrase","exact"].forEach(function(m){
    h += '<div class="small muted" style="margin-top:6px;text-transform:uppercase;letter-spacing:.3px">'+(m==="phrase"?'Phrase match':'Exact match')+'</div>';
    c.kw.forEach(function(k, i){ if (k.m !== m) return; h += '<label class="kw'+(k.on?'':' off')+'"><input type="checkbox" data-kw="'+i+'" '+(k.on?'checked':'')+'> <span class="k">'+esc(fmtKw(k))+'</span>'+(k.custom?'<span class="chip mt">custom</span>':'')+'</label>'; });
  });
  if (!c.kw.some(function(k){return k.on;})) h += '<div class="msg err">Turn on at least one keyword.</div>';
  h += '<div class="addrow"><input class="t" id="kwin" placeholder="Add a keyword" aria-label="Add a keyword"><select class="t" id="kwm" style="width:auto" aria-label="Match type"><option value="phrase">Phrase</option><option value="exact">Exact</option></select><button type="button" class="btn" data-addkw>Add</button></div></div>';
  h += '<div><h3>Negative keywords <span class="muted small">('+c.neg.length+')</span></h3><p class="small muted">Searches containing these never show the ad. The default list is pre-loaded, plus extras for this template.</p><div class="chips">';
  c.neg.forEach(function(n, i){ h += '<span class="chip neg" title="'+(n.base?'Default list':'Template extra')+'">'+esc(n.k)+'<button type="button" aria-label="Remove negative '+esc(n.k)+'" data-rmneg="'+i+'">×</button></span>'; });
  h += '</div><div class="addrow"><input class="t" id="negin" placeholder="Add a negative keyword" aria-label="Add a negative keyword"><button type="button" class="btn" data-addneg>Add</button></div><p style="margin-top:8px"><button type="button" class="btn sm t" data-resetneg>Restore default list</button></p></div></div>';
  h += '<div class="msg info" style="margin-top:12px">Once the campaign is live, new search terms show up under <b>Live · search terms</b>, where irrelevant ones can be excluded. <button type="button" class="btn sm" data-go="live">Preview search terms</button></div>';
  return h;
}
function rsaErrors(){
  var c = S.c, e = [];
  var hs = c.h.filter(function(x){return x.trim();}), ds = c.d.filter(function(x){return x.trim();});
  if (hs.length < 3) e.push("Add at least 3 headlines.");
  if (hs.length > 15) e.push("Use no more than 15 headlines.");
  if (c.h.some(function(x){return x.length > 30;})) e.push("A headline is over 30 characters.");
  if (ds.length < 2) e.push("Add at least 2 descriptions.");
  if (ds.length > 4) e.push("Use no more than 4 descriptions.");
  if (c.d.some(function(x){return x.length > 90;})) e.push("A description is over 90 characters.");
  if (c.p1.length > 15 || c.p2.length > 15) e.push("A display path is over 15 characters.");
  if (!c.p1 && c.p2) e.push("Fill display path 1 before path 2.");
  var lh = hs.map(function(x){return x.trim().toLowerCase();});
  if (lh.some(function(x,i){return lh.indexOf(x)!==i;})) e.push("Two headlines are the same.");
  return e;
}
function step4(){
  var c = S.c;
  var h = '<h2>Step 4 · Responsive search ad</h2><p class="muted">Google limits: 3–15 headlines of up to 30 characters, 2–4 descriptions of up to 90 characters, and 2 display paths of up to 15 characters.</p>';
  h += '<div class="rsa"><div>';
  h += '<div class="between"><h3>Headlines <span class="muted small">('+c.h.length+' / 15)</span></h3><button type="button" class="btn sm" data-ai>✨ AI write assist</button></div>';
  c.h.forEach(function(x, i){ var o = x.length > 30; h += '<div class="aline"><input class="t'+(o?' bad':'')+'" value="'+esc(x)+'" data-h="'+i+'" aria-label="Headline '+(i+1)+'"><span class="cnt'+(o?' over':'')+'" data-cnt="h'+i+'">'+x.length+' / 30</span><button type="button" class="rm" data-rmh="'+i+'" aria-label="Remove headline '+(i+1)+'" '+(c.h.length<=1?'disabled':'')+'>×</button></div>'; });
  h += '<button type="button" class="btn sm" data-addh '+(c.h.length>=15?'disabled':'')+'>+ Add headline</button>';
  h += '<h3 style="margin-top:16px">Descriptions <span class="muted small">('+c.d.length+' / 4)</span></h3>';
  c.d.forEach(function(x, i){ var o = x.length > 90; h += '<div class="aline"><textarea class="t'+(o?' bad':'')+'" rows="2" data-d="'+i+'" aria-label="Description '+(i+1)+'">'+esc(x)+'</textarea><span class="cnt'+(o?' over':'')+'" data-cnt="d'+i+'">'+x.length+' / 90</span><button type="button" class="rm" data-rmd="'+i+'" aria-label="Remove description '+(i+1)+'" '+(c.d.length<=1?'disabled':'')+'>×</button></div>'; });
  h += '<button type="button" class="btn sm" data-addd '+(c.d.length>=4?'disabled':'')+'>+ Add description</button>';
  h += '<h3 style="margin-top:16px">Display path</h3><div class="row"><span class="muted">yourfirmname.example.com /</span><span><input class="t'+(c.p1.length>15?' bad':'')+'" style="width:150px" value="'+esc(c.p1)+'" data-p="1" aria-label="Display path 1"><div class="cnt'+(c.p1.length>15?' over':'')+'" data-cnt="p1">'+c.p1.length+' / 15</div></span><span class="muted">/</span><span><input class="t'+(c.p2.length>15?' bad':'')+'" style="width:150px" value="'+esc(c.p2)+'" data-p="2" aria-label="Display path 2"><div class="cnt'+(c.p2.length>15?' over':'')+'" data-cnt="p2">'+c.p2.length+' / 15</div></span></div>';
  h += '<label class="f">Final URL</label><div><code>'+esc(finalUrl())+'</code></div>';
  var errs = rsaErrors();
  h += '<div id="rsaerr">' + (errs.length ? '<div class="msg err"><b>Fix before continuing:</b><ul style="margin:4px 0 0 18px">'+errs.map(function(e){return '<li>'+e+'</li>';}).join("")+'</ul></div>' : '<div class="msg ok">Ad meets Google\'s limits.</div>') + '</div>';
  h += '</div><div class="side"><div class="prevtog"><h3 style="margin:0">Live Google Search preview</h3><div class="seg"><button type="button" data-prev="mobile" class="'+(S.preview==="mobile"?'on':'')+'">Mobile</button><button type="button" data-prev="desktop" class="'+(S.preview==="desktop"?'on':'')+'">Desktop</button></div></div><div id="gprev">'+preview()+'</div>';
  h += '<div class="crails"><b class="ph">[COMPLIANCE PLACEHOLDER]</b> · Compliance guidance rail<br>[COMPLIANCE PLACEHOLDER] Required ad disclaimer or disclosure text, if any, to be supplied and approved by compliance.<br>[COMPLIANCE PLACEHOLDER] Words or claims that ads for this advisor must not use.<br><span class="muted">Placeholder only. No compliance wording has been drafted.</span></div>';
  h += '</div></div>';
  return h;
}
function preview(){
  var c = S.c, mob = S.preview === "mobile";
  var hs = c.h.filter(function(x){return x.trim();});
  var ds = c.d.filter(function(x){return x.trim();});
  var pick = hs.slice(0, 3).map(esc).join(" | ") || "Headline 1 | Headline 2 | Headline 3";
  var path = "yourfirmname.example.com" + (c.p1 ? " › " + esc(c.p1) : "") + (c.p1 && c.p2 ? " › " + esc(c.p2) : "");
  var h = '<div class="gprev'+(mob?' mob':'')+'"><div class="gbar"><span>'+esc(T[c.tpl].name.toLowerCase())+' advisor</span><span>🔍</span></div><div class="gad"><div class="spons">Sponsored</div>';
  h += '<div class="url"><span class="fav">YF</span><span class="dom">Your Firm Name<small>'+path+'</small></span></div>';
  h += '<div class="hl">'+pick+'</div><div class="ds">'+ds.slice(0, mob?2:2).map(esc).join(" ")+'</div>';
  h += '<div class="sl"><span>Book a Call</span><span>About the Advisor</span>'+(mob?'':'<span>Our Services</span>')+'</div><div class="co">Local advisor · Discovery call · Your Firm Name</div></div>';
  h += '<div class="organic"><div class="small">yourfirmname.example.com</div><div class="t">'+esc(T[c.tpl].lp)+'</div><div>Sample organic result, shown for context.</div></div></div>';
  h += '<p class="small muted" style="margin:6px 0 0">Preview is approximate. Google rotates and combines headlines and descriptions, and may shorten text on some devices. Display URL uses the advisor\'s own domain.</p>';
  return h;
}
function finalUrl(){
  return "https://" + LANDINGS[S.c.landing].url + "?utm_source=google&utm_medium=cpc&utm_campaign=" + T[S.c.tpl].slug + "&utm_term={keyword}";
}
function step5(){
  var c = S.c;
  var h = '<h2>Step 5 · Budget, landing page & lead routing</h2><p class="muted">Preset monthly budgets in CAD. Estimates are illustrative examples, not forecasts or guarantees.</p><div class="tiers">';
  Object.keys(TIERS).forEach(function(k){ var t = TIERS[k];
    h += '<button type="button" class="tier'+(c.tier===k?' on':'')+'" data-tier="'+k+'"><b>'+t.name+'</b><div class="amt">'+cad(t.m)+'<span class="small muted" style="font-weight:400"> / month</span></div><dl><dt>Media spend (paid to Google)</dt><dd>'+cad(t.m)+'</dd><dt>FTT fee</dt><dd>'+cad(FEE)+'</dd><dt>Est. clicks / month</dt><dd>'+t.clicks+'</dd><dt>Est. leads / month</dt><dd>'+t.leads+'</dd><dt>Est. CPL</dt><dd>'+t.cpl+'</dd></dl></button>'; });
  h += '</div><p class="small muted">Tier amounts are proposed defaults for Alex to OK. FTT fee is shown as $0 CAD during experimental v1 (proposed).</p>';
  h += '<div class="grid3"><div><label class="f" for="daily">Daily cap (CAD)</label><input class="t" id="daily" type="number" min="1" data-in="daily" value="'+c.daily+'"><div class="small muted">About monthly ÷ 30.4</div></div><div><label class="f" for="life">Lifetime cap (CAD)</label><input class="t" id="life" type="number" min="1" data-in="lifetime" value="'+c.lifetime+'"></div><div><label class="f" for="st">Start – end</label><div class="row"><input class="t" id="st" type="date" data-in="start" value="'+c.start+'" style="width:auto"><input class="t" type="date" data-in="end" value="'+c.end+'" style="width:auto" aria-label="End date"></div></div></div>';
  var t = TIERS[c.tier];
  h += '<div class="tblwrap" style="margin-top:12px"><table class="tb"><tbody><tr><td>Media spend (paid to Google)</td><td style="text-align:right">'+cad(t.m)+' / month</td></tr><tr><td>FTT fee</td><td style="text-align:right">'+cad(FEE)+' during experimental v1</td></tr><tr><td><b>Total</b></td><td style="text-align:right"><b>'+cad(t.m + FEE)+' / month</b></td></tr></tbody></table></div>';
  h += '<h3 style="margin-top:18px">Landing page & lead form</h3><div class="grid2"><div>';
  h += '<label class="f" for="lpsel">Advisor\'s Website landing page</label><select class="t" id="lpsel" data-in="landing">' + Object.keys(LANDINGS).map(function(k){ return '<option value="'+k+'"'+(c.landing===k?' selected':'')+'>'+LANDINGS[k].title+' · '+LANDINGS[k].url+'</option>'; }).join("") + '</select>';
  h += '<label class="f" for="fsel">FTT Mail form</label><select class="t" id="fsel" data-in="form"><option'+(c.form.indexOf("Discovery")===0?' selected':'')+'>Discovery call request (FTT Mail form)</option><option'+(c.form.indexOf("Contact")===0?' selected':'')+'>Contact form (FTT Mail form)</option></select>';
  h += '<label class="f">Automatic UTM tags on the ad URL</label><div><code>'+esc(finalUrl())+'</code></div><p class="small muted">{keyword} is filled in by Google with the matched keyword.</p>';
  h += '<label class="f">Lead routing</label><div class="flow"><span class="b">Google ad click</span>→<span class="b">Website landing page + form</span>→<span class="b">Contacts (tag: google_ads · '+esc(T[c.tpl].slug)+')</span>→<span class="b">Real CPL</span></div><p class="small muted">Real CPL = media spend ÷ leads in Contacts tagged with this campaign.</p>';
  h += '<p><a class="btn sm" href="landing.html?tpl='+c.landing+'" target="_blank" rel="noopener">Open client-facing landing page preview ↗</a></p></div>';
  h += '<div><div class="lp"><div class="top"><span>Your Firm Name</span><span class="small" style="font-weight:400">yourfirmname.example.com</span></div><div class="in"><b>'+esc(T[c.landing].lp)+'</b><p class="small muted">Book a discovery call with Jane Advisor.</p><div class="small">Full name</div><div class="fake"></div><div class="small">Email</div><div class="fake"></div><div class="casl">☐ [COMPLIANCE PLACEHOLDER] CASL consent checkbox text.</div><div style="margin-top:8px"><span class="btn sm p">Request my call</span></div><div class="small muted" style="margin-top:8px">White-label: no FC branding or links.</div></div></div></div></div>';
  return h;
}
function step6(){
  var c = S.c;
  var h = '<h2>Step 6 · Review, compliance approval & launch</h2>';
  h += '<div class="grid2"><div><h3>Campaign summary</h3><dl class="summ">';
  var rows = [["Template", T[c.tpl].name],["Goal / channel","Leads · Google Search"],["Geo", geoLong()],
    ["Keywords", c.kw.filter(function(k){return k.on;}).map(fmtKw).join(", ")],["Negative keywords", c.neg.map(function(n){return n.k;}).join(", ")],
    ["Headlines", c.h.filter(Boolean).length + " · Descriptions: " + c.d.filter(Boolean).length],["Display path", "yourfirmname.example.com/" + c.p1 + "/" + c.p2],
    ["Budget", TIERS[c.tier].name + " · " + cad(TIERS[c.tier].m) + " / month media spend · FTT fee " + cad(FEE)],["Daily / lifetime cap", cad(c.daily) + " / " + cad(c.lifetime)],["Dates", c.start + " to " + c.end],
    ["Landing page", LANDINGS[c.landing].url],["Form", c.form]];
  rows.forEach(function(r){ h += '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>'; });
  h += '</dl><div class="crails"><b class="ph">[COMPLIANCE PLACEHOLDER]</b> · Approval statement the reviewer confirms. Wording to be supplied by compliance.</div></div>';
  h += '<div><h3>Compliance approval '+statusPill(c.status)+'</h3>';
  if (c.status === "draft") h += '<p class="small">Mandatory before any spend. Submitting sends the campaign to the compliance reviewer, in the app and by email.</p><button type="button" class="btn p" data-submit>Submit for compliance approval</button>';
  if (c.status === "pending") {
    h += '<p class="small">Waiting for the compliance reviewer. Nothing can be launched or exported yet.</p><div class="msg info small">Reviewer view (mock): <button type="button" class="btn sm ok" data-approve>Approve</button> <button type="button" class="btn sm danger" data-rejectopen>Reject…</button> · or <a href="#" data-go="approve">review from the approval email</a></div>';
  }
  if (c.status === "rejected") h += '<div class="msg err"><b>Rejected:</b> '+esc(c.rejectReason)+'</div><button type="button" class="btn p" data-go="wizard" data-step="4">Edit ad & resubmit</button> <button type="button" class="btn" data-submit>Resubmit for approval</button>';
  if (c.status === "approved") h += '<div class="msg ok">Approved. Launch options unlock when the pre-flight checklist is ready.</div>';
  h += '<h3 style="margin-top:14px">Audit trail</h3><ul class="timeline">' + c.audit.map(function(a){ return '<li><span class="muted small">'+esc(a.at)+'</span> · '+esc(a.who)+' · '+esc(a.what)+'</li>'; }).join("") + '</ul></div></div>';
  h += '<hr style="border:0;border-top:1px solid #eef1f5;margin:16px 0">' + launchBlock();
  return h;
}
function launchBlock(){
  var c = S.c;
  var h = '<h3>Experimental v1 launch</h3><p class="small muted">No Google Ads API in v1. Send the approved campaign to FTT to load into Google Ads, or export a Google Ads Editor CSV. Live API and wallet billing are slice 2.</p>';
  h += '<div class="checks" style="margin-bottom:10px"><div class="row" style="gap:16px"><span>Pre-flight: G2 '+stPill(S.g2)+'</span><span>Landing + CASL '+stPill(S.lp)+'</span><span>Compliance '+statusPill(c.status)+'</span></div></div>';
  var reasons = [];
  if (S.g2 !== "ready") reasons.push("Google Financial Services verification (G2) is " + (S.g2 === "blocked" ? "blocked" : "not finished"));
  if (S.lp !== "ready") reasons.push("landing page + CASL is " + (S.lp === "blocked" ? "blocked" : "not ready"));
  if (c.status !== "approved") reasons.push(c.status === "pending" ? "compliance approval is pending" : (c.status === "rejected" ? "compliance rejected the campaign" : "the campaign hasn't been approved"));
  var ok = reasons.length === 0;
  if (!ok) h += '<div class="msg err" id="launchblocked"><b>Launch blocked:</b> ' + esc(reasons.join("; ")) + '. <a href="#" data-go="preflight">Open Ready for Google</a></div>';
  else h += '<div class="msg ok"><b>Ready to launch.</b> Checklist complete and compliance approved.</div>';
  h += '<div class="row"><button type="button" class="btn p'+(ok?'':' dis')+'" data-sendftt '+(ok?'':'disabled aria-disabled="true"')+'>Send to FTT to launch</button><button type="button" class="btn'+(ok?'':' dis')+'" data-csv '+(ok?'':'disabled aria-disabled="true"')+'>Export Google Ads Editor CSV</button><span class="small muted">Mock: change checklist items on <a href="#" data-go="preflight">Ready for Google</a>.</span></div>';
  if (c.sentFtt) h += '<div class="msg ok" id="fttok"><b>Sent to FTT to launch.</b> Handoff H-1042 created with the campaign summary, keywords, ad, budget, geo and landing URL. FTT marks it Live once it is running in Google Ads.</div>';
  if (S.showCsv && c.csv) h += '<div style="margin-top:10px"><div class="between"><b>Google Ads Editor CSV</b><button type="button" class="btn sm" data-dlcsv>Download CSV again</button></div><div class="csv" id="csvprev">'+esc(S.csvText)+'</div><p class="small muted">Sample built from this campaign with generic example.com data. Column names follow Google Ads Editor import format; FTT checks the import before posting.</p></div>';
  return h;
}
function vLaunch(){
  var h = '<h1 class="page">Launch & export <span class="xb">Experimental</span></h1><p class="muted">'+esc(T[S.c.tpl].name)+' campaign · '+statusPill(S.c.status)+'</p>' + subnav();
  h += '<div class="card">' + launchBlock() + '</div>';
  h += '<div class="card"><h2>Slice 2 (not in this build)</h2><p class="small muted">Live Google Ads API launch, automated wallet or card billing, performance sync from the API, and automated G2 status checks.</p></div>';
  return h;
}
function vLive(){
  var c = S.c;
  var h = '<h1 class="page">Live · search terms <span class="xb">Experimental</span></h1><p class="muted">Sample live campaign: RRSP / TFSA · Vancouver, BC. Search terms are entered or uploaded by FTT in v1 (proposed).</p>' + subnav();
  h += '<div class="card"><div class="between"><h2>Search terms · last 7 days</h2><span class="small muted">Illustrative sample data</span></div><div class="tblwrap"><table class="tb"><thead><tr><th>Search term</th><th>Matched keyword</th><th>Clicks</th><th>Cost</th><th>Leads</th><th>Action</th></tr></thead><tbody>';
  SEARCH_TERMS.forEach(function(r, i){
    var ex = c.excluded.indexOf(r.t) >= 0;
    h += '<tr><td data-l="Search term">'+esc(r.t)+(r.sug && !ex?' <span class="pill s-action">contains “'+esc(r.sug)+'”</span>':'')+'</td><td data-l="Matched keyword"><code>'+esc(r.kw)+'</code></td><td data-l="Clicks">'+r.clicks+'</td><td data-l="Cost">$'+r.cost.toFixed(2)+' CAD</td><td data-l="Leads">'+r.leads+'</td><td data-l="Action">'+(ex?'<span class="pill s-rejected">Excluded</span> <button type="button" class="btn sm t" data-unexclude="'+i+'">Undo</button>':'<button type="button" class="btn sm" data-exclude="'+i+'">Exclude</button>')+'</td></tr>';
  });
  h += '</tbody></table></div>';
  var pend = c.excluded.length;
  h += '<div style="margin-top:12px"><h3>Exclusions to apply</h3>';
  if (!pend) h += '<p class="small muted">No exclusions yet. Click <b>Exclude</b> on an irrelevant search term to add it as a negative keyword.</p>';
  else {
    h += '<div class="chips">' + c.excluded.map(function(t){ return '<span class="chip neg">['+esc(t)+']</span>'; }).join("") + '</div>';
    h += '<div class="msg warn small">In v1 these are queued for FTT to add in Google Ads (proposed). Automatic sync is slice 2.</div><button type="button" class="btn sm" data-sendexcl>Send exclusions to FTT</button>';
  }
  h += '</div></div>';
  return h;
}

/* emails */
function emailShell(from, to, subject, body){
  return '<div class="email"><div class="eh"><div><b>From</b> '+from+'</div><div><b>To</b> '+to+'</div><div><b>Subject</b> '+subject+'</div></div><div class="eb">'+body+'</div></div>';
}
function vEmails(){
  var h = '<h1 class="page">Email options alongside the tab <span class="xb">Experimental</span></h1><p class="muted">Three emails offered alongside the Ads tab, not instead of it. All three are FC system emails to advisors, reviewers or FTT, so normal FC email branding applies. Nothing a client sees comes from these emails.</p>' + subnav();
  h += '<div class="mailwrap"><div class="mlist">';
  [["approval","Compliance approval email","Reviewer approves or rejects from a link"],["lead","Instant new-lead alert","To the advisor when a form lead arrives"],["digest","Weekly performance digest","Spend, clicks, leads, CPL, search terms"]].forEach(function(m){
    h += '<button type="button" data-mail="'+m[0]+'" class="'+(S.mail===m[0]?'on':'')+'"><b>'+m[1]+'</b><small>'+m[2]+'</small></button>'; });
  h += '<div class="card small"><b>Client-facing surfaces</b><br>The landing page and form confirmation are white-label. <a href="landing.html?tpl='+S.c.tpl+'" target="_blank" rel="noopener">Landing page preview ↗</a></div></div><div>';
  h += S.mail === "approval" ? mailApproval() : (S.mail === "lead" ? mailLead() : mailDigest());
  return h + '</div></div>';
}
function mailApproval(){
  var c = S.c;
  var b = '<div class="brand">FC Library</div><p>Hello,</p><p><b>'+esc(actor().replace(" (acting for Jane Advisor)",""))+'</b> submitted a Google Search campaign for compliance approval.</p>';
  b += '<table class="tb"><tbody><tr><td>Advisor</td><td>Jane Advisor · Your Firm Name</td></tr><tr><td>Campaign</td><td>'+esc(T[c.tpl].name)+' · Google Search · Leads</td></tr><tr><td>Geo</td><td>'+esc(geoLong())+'</td></tr><tr><td>Budget</td><td>'+cad(TIERS[c.tier].m)+' / month media spend</td></tr><tr><td>Ad preview</td><td>'+esc(c.h.slice(0,3).join(" | "))+'</td></tr></tbody></table>';
  b += '<p style="margin-top:14px"><a class="cta" href="#" data-go="approve">Review campaign</a></p><p class="small muted">The link opens a review page. Nothing is approved or rejected until the reviewer confirms on that page, so email scanners can\'t approve by accident (existing scanner-safe approval pattern).</p><p class="small muted">[COMPLIANCE PLACEHOLDER] Any footer wording required by compliance.</p>';
  return '<h2>1 · Email-based compliance approval</h2>' + emailShell("FC Library &lt;noreply@example.com&gt;", "Compliance reviewer", "Approval needed: Google Search campaign for Jane Advisor", b) + '<p style="margin-top:10px"><button type="button" class="btn" data-go="approve">Open the review page from the email</button></p>';
}
function mailLead(){
  var c = S.c;
  var b = '<div class="brand">FC Library</div><p>Hi Jane,</p><p>You have a new lead from your Google Search campaign.</p>';
  b += '<table class="tb"><tbody><tr><td>Name</td><td>Alex Client</td></tr><tr><td>Email</td><td>alex.client@example.com</td></tr><tr><td>Phone</td><td>604-555-0100</td></tr><tr><td>Campaign</td><td>'+esc(T[c.tpl].name)+' · <code>utm_campaign='+T[c.tpl].slug+'</code></td></tr><tr><td>Keyword</td><td><code>utm_term='+esc(T[c.tpl].phrase[1].replace(/ /g,"+"))+'</code></td></tr><tr><td>Source</td><td><code>utm_source=google · utm_medium=cpc</code></td></tr><tr><td>CASL consent</td><td>Checked · Jan 6, 2027 10:42 AM PT</td></tr></tbody></table>';
  b += '<p style="margin-top:14px"><a class="cta" href="#" data-noop>View in Contacts</a></p><p class="small muted">Sent to the advisor only. Turn these alerts off in notification settings (proposed default: on).</p>';
  return '<h2>2 · Instant new-lead email alert</h2>' + emailShell("FC Library &lt;noreply@example.com&gt;", "Jane Advisor &lt;jane@example.com&gt;", "New lead from Google Ads: "+T[c.tpl].name, b);
}
function mailDigest(){
  var b = '<div class="brand">FC Library</div><p>Hi Jane,</p><p>Here is how your Google Search campaigns did last week (Dec 28, 2026 – Jan 3, 2027).</p>';
  b += '<div class="kpis"><div class="kpi"><b>$284.60</b><span>Media spend (CAD)</span></div><div class="kpi"><b>48</b><span>Clicks</span></div><div class="kpi"><b>4</b><span>Leads (Contacts)</span></div><div class="kpi"><b>$71.15</b><span>Real CPL (CAD)</span></div></div>';
  b += '<p class="small muted">Illustrative sample numbers. Real CPL = media spend ÷ leads tagged with the campaign in Contacts. FTT fee: $0 CAD during experimental v1.</p>';
  b += '<h3>Top search terms</h3><table class="tb"><thead><tr><th>Search term</th><th>Clicks</th><th>Leads</th></tr></thead><tbody><tr><td>retirement planner vancouver</td><td>14</td><td>2</td></tr><tr><td>retirement income planning</td><td>9</td><td>1</td></tr><tr><td>retirement planning jobs</td><td>6</td><td>0</td></tr><tr><td>free retirement calculator</td><td>5</td><td>0</td></tr></tbody></table>';
  b += '<p style="margin-top:14px"><a class="cta" href="#" data-go="live">Review & exclude search terms</a> <a class="cta" style="background:#fff;color:#1976d2;border:1px solid #1976d2" href="#" data-noop>View campaigns</a></p><p class="small muted">Proposed default: sent Monday mornings, can be turned off.</p>';
  return '<h2>3 · Weekly performance email digest</h2>' + emailShell("FC Library &lt;noreply@example.com&gt;", "Jane Advisor &lt;jane@example.com&gt;", "Your weekly Google Ads summary", b);
}
function vApprove(){
  var c = S.c;
  var h = '<div class="confirm"><div class="brand" style="color:#1565c0;font-weight:700">FC Library · Compliance review</div>';
  if (S.mailStage === "done") {
    h += S.mailDecision === "approved" ? '<div class="msg ok"><b>Approved.</b> The campaign can move to launch once the Ready for Google checklist is complete.</div>' : '<div class="msg err"><b>Rejected.</b> Reason sent to the advisor: '+esc(c.rejectReason)+'</div>';
    h += '<p><button type="button" class="btn" data-go="launch">Back to the campaign</button></p></div>';
    return chrome(h);
  }
  h += '<h2>Review Google Search campaign</h2><p class="small muted">Opened from the approval email. Confirm below; opening this page does not approve anything.</p>';
  h += '<dl class="summ"><dt>Advisor</dt><dd>Jane Advisor · Your Firm Name</dd><dt>Campaign</dt><dd>'+esc(T[c.tpl].name)+' · Google Search</dd><dt>Status</dt><dd>'+statusPill(c.status)+'</dd><dt>Budget</dt><dd>'+cad(TIERS[c.tier].m)+' / month media spend</dd></dl>';
  h += '<div style="margin:12px 0">'+preview()+'</div><div class="crails"><b class="ph">[COMPLIANCE PLACEHOLDER]</b> · Review checklist wording to be supplied by compliance.</div>';
  if (c.status !== "pending") h += '<div class="msg warn">This campaign is not waiting for approval right now (status: '+c.status+'). Submit it from step 6 first.</div>';
  h += '<label class="f" for="rr">Reason (required to reject)</label><textarea class="t" id="rr" rows="2" placeholder="Explain what needs to change">'+esc(S.rrDraft||"")+'</textarea><div id="rrerr"></div>';
  h += '<div class="row" style="margin-top:12px"><button type="button" class="btn ok" data-mailapprove '+(c.status!=="pending"?'disabled':'')+'>Approve</button><button type="button" class="btn danger" data-mailreject '+(c.status!=="pending"?'disabled':'')+'>Reject</button><button type="button" class="btn t" data-go="emails">Back to email</button></div></div>';
  return chrome(h);
}

/* ---------- CSV ---------- */
function csvCell(v){ v = String(v==null?"":v); return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; }
function buildCsv(){
  var c = S.c, t = T[c.tpl];
  var camp = "YF - " + t.name + " - Search - v1";
  var ag = t.name;
  var cols = ["Campaign","Campaign Type","Budget","Campaign Status","Ad Group","Keyword","Criterion Type","Ad type"].concat([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(function(i){return "Headline "+i;})).concat(["Description 1","Description 2","Description 3","Description 4","Path 1","Path 2","Final URL","Location","Status"]);
  var rows = [cols];
  function blank(){ var r = []; for (var i=0;i<cols.length;i++) r.push(""); return r; }
  var r = blank(); r[0]=camp; r[1]="Search"; r[2]=Number(c.daily).toFixed(2); r[3]="Paused"; r[cols.length-1]="Paused"; rows.push(r);
  r = blank(); r[0]=camp; r[4]=ag; rows.push(r);
  c.kw.filter(function(k){return k.on;}).forEach(function(k){ r=blank(); r[0]=camp; r[4]=ag; r[5]=k.k; r[6]=k.m==="exact"?"Exact":"Phrase"; rows.push(r); });
  c.neg.forEach(function(n){ r=blank(); r[0]=camp; r[5]=n.k; r[6]="Campaign Negative Broad"; rows.push(r); });
  if (c.geoMode === "radius") { r=blank(); r[0]=camp; r[cols.length-2]=c.radius+" km around "+c.address; rows.push(r); }
  else if (c.geoMode === "city") c.cities.forEach(function(ci){ r=blank(); r[0]=camp; r[cols.length-2]=ci+", Canada"; rows.push(r); });
  else c.fsas.forEach(function(f){ r=blank(); r[0]=camp; r[cols.length-2]=f+", Canada (postal code)"; rows.push(r); });
  r = blank(); r[0]=camp; r[4]=ag; r[7]="Responsive search ad";
  var hs = c.h.filter(Boolean); for (var i=0;i<15;i++) r[8+i] = hs[i] || "";
  var ds = c.d.filter(Boolean); for (var j=0;j<4;j++) r[23+j] = ds[j] || "";
  r[27]=c.p1; r[28]=c.p2; r[29]=finalUrl(); rows.push(r);
  return rows.map(function(row){ return row.map(csvCell).join(","); }).join("\r\n") + "\r\n";
}
function download(name, text){
  var blob = new Blob([text], {type:"text/csv;charset=utf-8"});
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ---------- mock bar ---------- */
function mockbar(){
  function b(attr, val, label, on){ return '<button type="button" '+attr+'="'+val+'" class="'+(on?'on':'')+'">'+label+'</button>'; }
  var h = '<a href="index.html">← #1344 hub</a><span class="grp"><span class="lbl">View as</span>';
  h += b('data-view-as',"admin","Admin · experimental on", S.who==="admin"&&S.session==="self"&&S.exp);
  h += b('data-view-as',"lia","Log in as · admin toggle on", S.who==="admin"&&S.session==="lia"&&S.exp);
  h += b('data-view-as',"off","Admin · experimental off", S.who==="admin"&&S.session==="self"&&!S.exp);
  h += b('data-view-as',"advisor","Advisor (always hidden)", S.who==="advisor");
  h += '</span><span class="grp"><span class="lbl">Screen</span>';
  h += b('data-phone',"0","Desktop", !S.phone) + b('data-phone',"1","Phone 390", S.phone);
  h += '</span><span class="grp"><span class="lbl">Demo</span><select data-demosel aria-label="Demo state"><option value="normal">Normal</option><option value="empty">Empty</option><option value="loading">Loading</option><option value="error">Load error</option><option value="verr">Validation error on Next</option></select></span>';
  h += '<span class="sp"></span><button type="button" data-reset>Reset mock</button><a href="build-contract.html">Build contract</a>';
  $("#mockbar").innerHTML = h;
  $("[data-demosel]").value = S.demo === "verr" ? "verr" : S.demo;
}

function render(){
  mockbar();
  document.body.classList.toggle("phone", !!S.phone);
  var st = $("#stage"), inner;
  var gated = ["home","preflight","wizard","launch","live","emails","approve"].indexOf(S.view) >= 0;
  if (S.view === "content") inner = chrome(vContent());
  else if (gated && !expVisible()) inner = chrome(vHidden());
  else if (S.view === "preflight") inner = chrome(vPreflight());
  else if (S.view === "wizard") inner = chrome(vWizard());
  else if (S.view === "launch") inner = chrome(vLaunch());
  else if (S.view === "live") inner = chrome(vLive());
  else if (S.view === "emails") inner = chrome(vEmails());
  else if (S.view === "approve") inner = vApprove();
  else inner = chrome(vHome());
  st.innerHTML = inner;
  save();
}
function edited(){
  var c = S.c;
  if (c.status === "approved" || c.status === "pending") { c.audit.push({at:nowStr(), who:actor(), what:"Campaign edited; approval cleared, back to Draft"}); c.status = "draft"; c.sentFtt = false; }
}

/* ---------- validation ---------- */
function validateStep(n){
  var c = S.c;
  if (S.demo === "verr") { S.forceErr = true; }
  if (n === 2) {
    if (c.geoMode === "radius" && !c.address.trim()) return false;
    if (c.geoMode === "city" && !c.cities.length) return false;
    if (c.geoMode === "fsa" && !c.fsas.length) return false;
    if (S.demo === "verr") return false;
  }
  if (n === 3 && !c.kw.some(function(k){return k.on;})) return false;
  if (n === 4 && rsaErrors().length) return false;
  if (n === 5 && (!(c.daily > 0) || !(c.lifetime > 0) || c.end < c.start)) return false;
  return true;
}

/* ---------- events ---------- */
document.addEventListener("click", function(e){
  var el = e.target.closest("button, a");
  if (!el) return;
  var c = S.c;
  if (el.hasAttribute("data-noop")) { e.preventDefault(); toast("Placeholder link in this mock."); return; }
  if (el.dataset.go) {
    e.preventDefault();
    S.view = el.dataset.go; if (el.dataset.step) S.step = +el.dataset.step;
    if (S.view === "approve") { S.mailStage = "email"; }
    render(); window.scrollTo(0,0); return;
  }
  if (el.dataset.viewAs) {
    var v = el.dataset.viewAs;
    S.who = v === "advisor" ? "advisor" : "admin"; S.session = v === "lia" ? "lia" : "self"; S.exp = !(v === "off");
    render(); return;
  }
  if (el.dataset.set) { var p = el.dataset.set.split(":"); S[p[0]] = p[1]; render(); return; }
  if (el.dataset.phone) { S.phone = el.dataset.phone === "1"; render(); return; }
  if (el.dataset.demo) { S.demo = el.dataset.demo; S.forceErr = false; render(); return; }
  if (el.hasAttribute("data-reset")) { try{ localStorage.removeItem(KEY); }catch(x){} location.href = "wizard.html"; return; }
  if (el.dataset.check) {
    var q = el.dataset.check.split(":");
    if (q[0] === "comp") { S.compOverride = null; c.status = q[1] === "ready" ? "approved" : (q[1] === "blocked" ? "rejected" : "pending"); if (c.status === "rejected" && !c.rejectReason) c.rejectReason = "Sample reason: please review the ad text with compliance."; if (c.status !== "approved") c.sentFtt = false; }
    else S[q[0]] = q[1];
    render(); return;
  }
  if (el.dataset.tpl) {
    if (c.tpl !== el.dataset.tpl) { var keep = {status:c.status, audit:c.audit, geoMode:c.geoMode}; var n = fresh(el.dataset.tpl); n.status = keep.status; n.audit = keep.audit; n.geoMode = keep.geoMode; n.address = c.address; n.radius = c.radius; n.cities = c.cities; n.fsas = c.fsas; S.c = n; edited(); toast(T[n.tpl].name + " template loaded."); }
    render(); return;
  }
  if (el.dataset.geo) { c.geoMode = el.dataset.geo; edited(); render(); return; }
  if (el.dataset.city) { var ci = el.dataset.city, ix = c.cities.indexOf(ci); if (ix>=0) c.cities.splice(ix,1); else c.cities.push(ci); edited(); render(); return; }
  if (el.hasAttribute("data-addfsa")) {
    var inp = $("#fsain"), v = (inp.value||"").trim().toUpperCase();
    if (!/^[A-Z]\d[A-Z]$/.test(v)) { $("#fsaerr").innerHTML = '<div class="msg err">Enter an FSA like V6B (letter, digit, letter).</div>'; return; }
    if (c.fsas.indexOf(v) < 0) { c.fsas.push(v); edited(); }
    render(); return;
  }
  if (el.dataset.rmfsa) { c.fsas.splice(+el.dataset.rmfsa, 1); edited(); render(); return; }
  if (el.hasAttribute("data-addkw")) {
    var kv = ($("#kwin").value||"").trim().replace(/^["\[]|["\]]$/g,""); var km = $("#kwm").value;
    if (kv) { c.kw.push({k:kv, m:km, on:true, custom:true}); edited(); }
    render(); return;
  }
  if (el.dataset.rmneg) { c.neg.splice(+el.dataset.rmneg, 1); edited(); render(); return; }
  if (el.hasAttribute("data-addneg")) { var nv = ($("#negin").value||"").trim(); if (nv && !c.neg.some(function(n){return n.k.toLowerCase()===nv.toLowerCase();})) { c.neg.push({k:nv}); edited(); } render(); return; }
  if (el.hasAttribute("data-resetneg")) { c.neg = BASE_NEG.concat(T[c.tpl].extraNeg).map(function(k){return {k:k, base:BASE_NEG.indexOf(k)>=0};}); edited(); render(); return; }
  if (el.hasAttribute("data-addh")) { if (c.h.length < 15) { c.h.push(""); edited(); } render(); var ins = $$("[data-h]"); if (ins.length) ins[ins.length-1].focus(); return; }
  if (el.dataset.rmh) { c.h.splice(+el.dataset.rmh, 1); edited(); render(); return; }
  if (el.hasAttribute("data-addd")) { if (c.d.length < 4) { c.d.push(""); edited(); } render(); return; }
  if (el.dataset.rmd) { c.d.splice(+el.dataset.rmd, 1); edited(); render(); return; }
  if (el.dataset.prev) { S.preview = el.dataset.prev; render(); return; }
  if (el.hasAttribute("data-ai")) {
    var t = T[c.tpl]; c.aiN = (c.aiN || 0) + 1;
    var pool = t.ai.concat(t.h.slice().reverse());
    var added = 0;
    for (var i = 0; i < pool.length && c.h.length < 15 && added < 2; i++) { var cand = pool[(i + c.aiN) % pool.length]; if (cand.length <= 30 && c.h.indexOf(cand) < 0) { c.h.push(cand); added++; } }
    if (c.aiN % 2 === 0 && c.d.length < 4) { var nd = "Questions about " + t.name.toLowerCase() + "? Book a discovery call with Jane Advisor at Your Firm Name."; if (nd.length <= 90 && c.d.indexOf(nd) < 0) c.d.push(nd); }
    edited(); render(); toast("AI write assist added suggestions (mock, no live API). Review before approval."); return;
  }
  if (el.dataset.tier) { c.tier = el.dataset.tier; c.daily = Math.round(TIERS[c.tier].m/30.4); c.lifetime = TIERS[c.tier].m*3; edited(); render(); return; }
  if (el.hasAttribute("data-wback")) { if (S.step > 1) S.step--; S.forceErr = false; render(); window.scrollTo(0,0); return; }
  if (el.hasAttribute("data-wnext")) {
    if (!validateStep(S.step)) { if (S.demo === "verr" && S.step === 2 && S.c.geoMode === "radius") { S.c.address = ""; } render(); toast("Please fix the highlighted fields."); return; }
    S.forceErr = false; if (S.step < 6) S.step++; render(); window.scrollTo(0,0); return;
  }
  if (el.hasAttribute("data-submit")) {
    var errs = rsaErrors(); if (errs.length) { S.step = 4; render(); toast("Fix the ad before submitting."); return; }
    c.status = "pending"; c.audit.push({at:nowStr(), who:actor(), what:"Submitted for compliance approval; approval email sent to reviewer"}); render(); toast("Submitted. Approval email sent to the compliance reviewer."); return;
  }
  if (el.hasAttribute("data-approve")) { c.status = "approved"; c.audit.push({at:nowStr(), who:"Compliance reviewer", what:"Approved in app"}); render(); return; }
  if (el.hasAttribute("data-rejectopen")) { var d = $("#rejdlg"); $("#rejreason").value = ""; $("#rejerr").innerHTML = ""; d.showModal(); return; }
  if (el.hasAttribute("data-rejconfirm")) {
    var rr = $("#rejreason").value.trim(); if (!rr) { $("#rejerr").innerHTML = '<div class="msg err">A reason is required to reject.</div>'; return; }
    c.status = "rejected"; c.rejectReason = rr; c.audit.push({at:nowStr(), who:"Compliance reviewer", what:"Rejected: " + rr}); $("#rejdlg").close(); render(); return;
  }
  if (el.hasAttribute("data-rejcancel")) { $("#rejdlg").close(); return; }
  if (el.hasAttribute("data-sendftt")) { if (!launchReady()) return; c.sentFtt = true; c.audit.push({at:nowStr(), who:actor(), what:"Sent to FTT to launch (handoff H-1042)"}); render(); return; }
  if (el.hasAttribute("data-csv") || el.hasAttribute("data-dlcsv")) {
    if (!launchReady()) return;
    S.csvText = buildCsv(); S.showCsv = true;
    if (!c.csv) { c.csv = true; c.audit.push({at:nowStr(), who:actor(), what:"Google Ads Editor CSV exported"}); }
    download("google-ads-editor-" + T[c.tpl].slug + ".csv", S.csvText); render(); toast("CSV downloaded."); return;
  }
  if (el.dataset.exclude) { var st = SEARCH_TERMS[+el.dataset.exclude].t; if (c.excluded.indexOf(st) < 0) c.excluded.push(st); render(); return; }
  if (el.dataset.unexclude) { var st2 = SEARCH_TERMS[+el.dataset.unexclude].t; c.excluded = c.excluded.filter(function(x){return x !== st2;}); render(); return; }
  if (el.hasAttribute("data-sendexcl")) { toast("Exclusions queued for FTT (mock)."); return; }
  if (el.dataset.mail) { S.mail = el.dataset.mail; render(); return; }
  if (el.hasAttribute("data-mailapprove")) { if (c.status !== "pending") return; c.status = "approved"; c.audit.push({at:nowStr(), who:"Compliance reviewer", what:"Approved from approval email"}); S.mailStage = "done"; S.mailDecision = "approved"; render(); return; }
  if (el.hasAttribute("data-mailreject")) {
    if (c.status !== "pending") return;
    var r3 = $("#rr").value.trim(); if (!r3) { $("#rrerr").innerHTML = '<div class="msg err">A reason is required to reject.</div>'; return; }
    c.status = "rejected"; c.rejectReason = r3; c.audit.push({at:nowStr(), who:"Compliance reviewer", what:"Rejected from approval email: " + r3}); S.mailStage = "done"; S.mailDecision = "rejected"; render(); return;
  }
});
document.addEventListener("change", function(e){
  var el = e.target, c = S.c;
  if (el.matches("[data-demosel]")) { S.demo = el.value; S.forceErr = false; render(); return; }
  if (el.dataset.kw) { c.kw[+el.dataset.kw].on = el.checked; edited(); render(); return; }
  if (el.dataset.in) {
    var k = el.dataset.in;
    c[k] = (k === "radius" || k === "daily" || k === "lifetime") ? Number(el.value) : el.value;
    if (k !== "landing" && k !== "form") edited(); else edited();
    render(); return;
  }
});
document.addEventListener("input", function(e){
  var el = e.target, c = S.c, touched = false;
  if (el.dataset.h !== undefined) { c.h[+el.dataset.h] = el.value; touched = true; upd("h"+el.dataset.h, el.value.length, 30, el); }
  else if (el.dataset.d !== undefined) { c.d[+el.dataset.d] = el.value; touched = true; upd("d"+el.dataset.d, el.value.length, 90, el); }
  else if (el.dataset.p) { if (el.dataset.p === "1") c.p1 = el.value; else c.p2 = el.value; touched = true; upd("p"+el.dataset.p, el.value.length, 15, el); }
  else if (el.dataset.in === "radius") { c.radius = Number(el.value); var rv = $("#radv"); if (rv) rv.textContent = c.radius + " km"; return; }
  else if (el.id === "rr") { S.rrDraft = el.value; return; }
  if (touched) {
    if (!el.dataset.wasEdited) { el.dataset.wasEdited = "1"; if (c.status === "approved" || c.status === "pending") { c.status = "draft"; c.sentFtt = false; c.audit.push({at:nowStr(), who:actor(), what:"Ad edited; approval cleared, back to Draft"}); } }
    var gp = $("#gprev"); if (gp) gp.innerHTML = preview();
    var re = $("#rsaerr"); if (re) { var errs = rsaErrors(); re.innerHTML = errs.length ? '<div class="msg err"><b>Fix before continuing:</b><ul style="margin:4px 0 0 18px">'+errs.map(function(x){return '<li>'+x+'</li>';}).join("")+'</ul></div>' : '<div class="msg ok">Ad meets Google\'s limits.</div>'; }
    save();
  }
});
function upd(id, len, max, el){ var s = $('[data-cnt="'+id+'"]'); if (s) { s.textContent = len + " / " + max; s.classList.toggle("over", len > max); } el.classList.toggle("bad", len > max); }
document.addEventListener("keydown", function(e){ if (e.key === "Enter" && e.target.id === "fsain") { e.preventDefault(); $("[data-addfsa]").click(); } if (e.key === "Enter" && e.target.id === "kwin") { e.preventDefault(); $("[data-addkw]").click(); } if (e.key === "Enter" && e.target.id === "negin") { e.preventDefault(); $("[data-addneg]").click(); } });

/* ---------- init from URL ---------- */
load();
var qs = new URLSearchParams(location.search);
if (qs.get("view")) S.view = qs.get("view");
if (qs.get("step")) S.step = Math.min(6, Math.max(1, +qs.get("step") || 1));
if (qs.get("mail")) S.mail = qs.get("mail");
if (qs.get("phone")) S.phone = qs.get("phone") === "1";
if (qs.get("preview")) S.preview = qs.get("preview");
var va = qs.get("as");
if (va) { S.who = va === "advisor" ? "advisor" : "admin"; S.session = va === "lia" ? "lia" : "self"; S.exp = va !== "off"; }
if (qs.get("status")) S.c.status = qs.get("status");
if (qs.get("reset")) { S.c = fresh("retirement"); S.g2 = "ready"; S.lp = "ready"; S.demo = "normal"; S.showCsv = false; }
if (location.search) history.replaceState(null, "", location.pathname);
render();
window.FC1344 = { state:S, csv:buildCsv };
})();
