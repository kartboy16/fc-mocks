(function(){
"use strict";
var opt = document.body.getAttribute("data-opt"); // a | b | c
var q = new URLSearchParams(location.search);

var S = {
  who: q.get("who") || "admin",
  session: q.get("session") || "self",
  flag: q.get("flag") !== "off",
  menu: q.get("menu") === "1",
  panel: q.get("panel") || (opt === "c" ? "chat" : "closed"), // closed | chat | setup | email | support | sent
  view: q.get("view") || "empty",   // empty | loading | wp | admin | offtopic | error | limit | down
  mail: q.get("mail") || "",       // answer | support (email preview page inside stage)
  fb: q.get("fb") || "",
  phone: q.has("phone"),
  grad: q.get("grad") === "1",
  toast: "",
  typed: ""
};
if (["admin","advisor"].indexOf(S.who) < 0) S.who = "admin";
if (["self","lia","acting"].indexOf(S.session) < 0) S.session = "self";

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
function lia(){ return S.session === "lia"; }
function isAdminViewer(){ return S.who === "admin" && !lia(); }
// #1337 decision (Alex, Dec 28): experimental features show during Log in as when the admin's own toggle is on.
function chatAvailable(){ if (!S.flag) return false; if (S.who === "admin") return true; return S.grad; }
function answerRole(){ // role the server uses for the answer
  if (S.who !== "admin") return "advisor";
  if (lia()) return "lia";
  return "admin";
}
function userEmail(){ return (S.who === "admin" && !lia()) ? "pat.admin@example.com" : "jane.advisor@example.com"; }
function userName(){ return (S.who === "admin" && !lia()) ? "Pat Admin" : "Jane Advisor"; }

function syncUrl(){
  var u = new URLSearchParams();
  if (S.who !== "admin") u.set("who", S.who);
  if (S.session !== "self") u.set("session", S.session);
  if (!S.flag) u.set("flag","off");
  if (S.menu) u.set("menu","1");
  var defP = opt === "c" ? "chat" : "closed";
  if (S.panel !== defP) u.set("panel", S.panel);
  if (S.view !== "empty") u.set("view", S.view);
  if (S.mail) u.set("mail", S.mail);
  if (S.fb) u.set("fb", S.fb);
  if (S.phone) u.set("phone","1");
  if (S.grad) u.set("grad","1");
  var s = u.toString();
  history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
}

/* ---------- chrome ---------- */
function railItem(ico, label, on){
  return '<div class="ri'+(on?' on':'')+'"><span class="ico">'+ico+'</span>'+label+'</div>';
}
function profileMenu(){
  var admin = isAdminViewer();
  var h = '<div class="pmenu" role="menu" aria-label="Profile menu">';
  h += '<div class="who"><span class="av">'+(admin||S.session==="acting"?"PA":"JA")+'</span><div><b>'+userName()+'</b><span>'+userEmail()+'</span></div></div>';
  h += '<div class="mi"><span class="ic">👤</span><span class="tx">View Profile</span></div>';
  h += '<div class="mi"><span class="ic">⚙</span><span class="tx">Branding &amp; settings</span></div>';
  if (admin || S.session === "acting") {
    h += '<div class="msec"><span class="cap">ADMIN</span>';
    [["📊","View Analytics"],["🛡","User Approvals"],["👥","View User List"],["📁","Manage Categories"]].forEach(function(it){ h += '<div class="mi"><span class="ic">'+it[0]+'</span><span class="tx">'+it[1]+'</span></div>'; });
    h += '<div class="mi exp"><span class="ic">⚗</span><span class="tx">Show experimental features<small>Only you see these. Off by default.</small></span><button type="button" class="sw" role="switch" aria-checked="'+S.flag+'" aria-label="Show experimental features" data-flagtoggle></button></div>';
    h += '</div>';
  }
  var chat = chatAvailable();
  h += '<div class="mi" data-help'+(chat?' style="background:#fffdf5"':'')+'><span class="ic">❓</span><span class="tx">Help &amp; Support'+(chat?'<small>Ask how to do something</small>':'')+'</span>'+(chat?'<span class="xb">Experimental</span>':'')+'</div>';
  h += '<div class="mi danger"><span class="ic">⎋</span><span class="tx">Sign Out</span></div></div>';
  return h;
}

function contentScreen(){
  var h = '<h1 class="page">Content</h1><div class="muted">Library posts for Your Firm Name.</div>';
  if (S.who === "admin" && !S.flag) h += '<div class="flagbar" style="margin-top:12px">Experimental features are off for you, so the help chat is hidden. Turn on <b>Show experimental features</b> in the profile menu to try it.</div>';
  h += '<div class="tabs"><span class="on">All posts</span><span>Favorites</span><span>My posts</span></div><div class="posts">';
  [["Year-end tax checklist","Tax"],["Making sense of market swings","Investing"],["Talking to family about money","Planning"]].forEach(function(p, i){
    h += '<div class="post"><div class="img"></div><div class="pb"><b>'+p[0]+'</b><span class="muted small">'+p[1]+' · Your Firm Name</span><div style="margin-top:8px"><button type="button" class="btn sm">Share ▾</button>'+(i===0 && isAdminViewer() ? ' <span class="muted small">Share menu includes “Send to multiple advisors” (admin only)</span>' : '')+'</div></div></div>';
  });
  return h + '</div>';
}

function helpPageToday(){
  return '<div class="helpold"><h1 class="page">Help &amp; Support</h1><button type="button" class="btn p">✉ Email Support</button><p class="muted small">Get in touch at: <a href="#">support@example.com</a></p><p class="muted small" style="margin-top:18px">Today’s Help &amp; Support page: an email link only.</p></div>';
}

/* ---------- chat content ---------- */
var STARTERS_ADV = ["How do I connect a WordPress site?", "How do I schedule a social post?", "How do I send an email campaign?"];
var STARTERS_SETUP = ["How do I connect a WordPress site?", "How do I connect my social accounts?", "How do I set up email sending?"];

function starters(setup){
  var list = setup ? STARTERS_SETUP : STARTERS_ADV.slice();
  var r = answerRole();
  if (opt === "a") {
    // Proposed defaults: four role-filtered starters.
    var a;
    if (setup) a = STARTERS_SETUP.concat(["How do I add my logo and branding?"]);
    else if (r === "admin") a = ["How do I connect a WordPress site?", "How do I schedule a social post?", "How do I send a post to multiple advisors?", "How do I approve new users?"];
    else a = STARTERS_ADV.concat(["How do I add my logo and branding?"]);
    var out = '<div class="starters"><span class="lbl">'+(setup?'Setup questions':'Try asking')+'</span>';
    a.forEach(function(st){
      var adm = st.indexOf("multiple advisors") >= 0;
      out += '<button type="button" class="starter'+(adm?' adm':'')+'" data-ask="'+(adm?'admin':'wp')+'">'+esc(st)+(adm?' <span class="xb">Admin</span>':'')+'</button>';
    });
    return out + '</div>';
  }
  var h = '<div class="starters"><span class="lbl">'+(setup?'Setup questions':'Try asking')+'</span>';
  list.forEach(function(s){ h += '<button type="button" class="starter" data-ask="wp">'+esc(s)+'</button>'; });
  if (r === "admin") h += '<button type="button" class="starter adm" data-ask="admin">How do I send a post to multiple advisors? <span class="xb">Admin</span></button>';
  else h += '<button type="button" class="starter" data-ask="admin">How do I send a post to multiple advisors?</button>';
  return h + '</div>';
}

function feedback(extra){
  var h = '<div class="fb"><span>Was this helpful?</span><button type="button" data-fb="up" class="'+(S.fb==="up"?"on":"")+'" aria-label="Thumbs up">👍</button><button type="button" data-fb="down" class="'+(S.fb==="down"?"on":"")+'" aria-label="Thumbs down">👎</button>';
  if (S.fb === "up") h += '<span>Thanks for the feedback.</span>';
  if (S.fb === "down") h += '<span>Thanks. We’ll review this answer.</span>';
  h += '<span class="sep">·</span><button type="button" class="lnk" data-email-answer>✉ Email me this answer</button>'+(extra||'')+'</div>';
  return h;
}

function wpAnswer(){
  return '<div class="bub bot"><b>Connect a WordPress site</b><ol><li>Open <b>Website</b> and go to the <b>Settings</b> tab.</li><li>Open <b>WordPress setup</b> and choose your hosting: automatic, or manual for other hosts.</li><li>Enter your Website URL, WordPress username and password.</li><li>Select <b>Test connection</b>. When it succeeds, the Website shows WordPress as connected.</li></ol>'
    + '<a class="golink" href="#" data-nav>Open Website settings →</a>'
    + '<div class="src">Source: Help article “Connect a WordPress site” · Website › Settings</div>' + feedback() + '</div>';
}
function adminSteps(){
  return '<ol><li>Open <b>Content</b> and find the post.</li><li>Select <b>Share</b>, then <b>Send to multiple advisors</b> (below Email; admins only).</li><li><b>Advisors:</b> search or filter by category and select who gets the post.</li><li><b>Extras:</b> choose Website, Social or Email delivery for each advisor, based on what they have.</li><li><b>Review</b> the plan and any skipped advisors, then confirm. <b>Done</b> shows progress and results.</li></ol>';
}
function adminAnswer(){
  var r = answerRole();
  if (r === "admin") {
    return '<div class="bub bot"><b>Send a post to multiple advisors</b> <span class="xb">Admin</span>' + adminSteps()
      + '<a class="golink" href="#" data-nav>Open Content →</a><div class="src">Source: Help article “Send to multiple advisors” (admin) · Content › Share</div>' + feedback() + '</div>';
  }
  var h = '<div class="bub bot noacc"><b>Send to multiple advisors</b><p style="margin:6px 0">You don’t have access to this feature. It’s only available to admins. If you need a post sent to several advisors, contact support and we’ll help.</p>'
    + '<button type="button" class="golink" data-support>Still stuck? Email support</button>'
    + '<div class="src">Source: Help article “Send to multiple advisors”</div>' + feedback() + '</div>';
  if (r === "lia") {
    h += '<div class="anote"><span class="tag">ADMIN NOTE · ONLY YOU SEE THIS</span><div>Jane Advisor sees the reply above. From your own admin account you can send a post to several advisors:</div>' + adminSteps() + '<a class="golink" href="#" data-nav>Open Content →</a></div>';
  }
  return h;
}
function offtopic(){
  return '<div class="bub bot"><p style="margin:0 0 8px">I can only help with how to use the app, so I can’t help with that. I can’t give financial, investment, tax or legal advice. Here are some things I can help with:</p>' + starters(false) + '</div>';
}

function chatBody(setup){
  var h = '';
  if (S.view === "empty") {
    h += '<div class="bub bot hello"><b>Hi '+esc(userName().split(" ")[0])+', what would you like to do?</b>Ask me how to do something in the app. I can explain the steps and point you to the right screen. I can’t make changes for you.</div>';
    h += starters(setup);
  } else if (S.view === "loading") {
    h += '<div class="bub me">How do I connect a WordPress site?</div><div class="bub bot"><span class="typing" aria-label="Looking up the answer"><i></i><i></i><i></i></span> <span class="muted small">Looking that up…</span></div>';
  } else if (S.view === "wp") {
    h += '<div class="bub me">How do I connect a WordPress site?</div>' + wpAnswer();
  } else if (S.view === "admin") {
    h += '<div class="bub me">How do I send a post to multiple advisors?</div>' + adminAnswer();
  } else if (S.view === "offtopic") {
    h += '<div class="bub me">What will the stock market do next week?</div>' + offtopic();
  } else if (S.view === "error") {
    h += '<div class="bub me">How do I connect a WordPress site?</div><div class="bub bot"><div class="msg err" style="margin:0">Sorry, I couldn’t get an answer just now. <button type="button" class="btn sm" data-retry>Try again</button></div></div>';
  } else if (S.view === "limit") {
    h += '<div class="bub me">How do I schedule a social post?</div><div class="bub bot"><div class="msg warn" style="margin:0"><b>You’ve asked a lot of questions in a short time.</b> Please wait a few minutes and try again, or email support.</div><button type="button" class="golink" data-support>Still stuck? Email support</button></div>';
  } else if (S.view === "daily") {
    h += '<div class="bub me">How do I connect a WordPress site?</div><div class="bub bot"><div class="msg warn" style="margin:0"><b>You’ve reached today’s limit of help chat questions.</b> You can ask again tomorrow.</div><button type="button" class="golink" data-support>Still stuck? Email support</button></div>';
  } else if (S.view === "monthly") {
    h += '<div class="bub bot"><div class="msg warn" style="margin:0"><b>The help chat has reached its limit for this month, so it’s paused for now.</b> Our team can still help.</div><button type="button" class="golink" data-support>Still stuck? Email support</button></div>';
  } else if (S.view === "down") {
    h += '<div class="bub bot"><div class="msg warn" style="margin:0"><b>The help chat isn’t available right now.</b> You can still email support.</div><button type="button" class="golink" data-support>Email support</button></div>';
  }
  return h;
}

function roleLine(){
  var r = answerRole();
  if (r === "admin") return '<div class="role">Answering as <b>admin</b>'+(S.session==="acting"?' (acting as Jane Advisor)':'')+' · admin how-tos included</div>';
  if (r === "lia") return '<div class="role">Logged in as <b>Jane Advisor</b> · answers match what the advisor sees, plus <b>admin notes</b> only you see</div>';
  return '<div class="role">Answering as <b>advisor</b></div>';
}

function chatShell(kind, setup){
  // kind: drawer | pop | inline
  var h = '<section class="'+(kind==="pop"?"pop":kind==="inline"?"":"drawer")+'" aria-label="Help chat">';
  h += '<div class="ch"><div><h2>Help <span class="xb">Experimental</span></h2><div class="sub">How-to answers for using the app</div></div><span class="sp"></span><button type="button" title="Start over" data-restart aria-label="Start over">↺</button>'+(kind==="inline"?'':'<button type="button" data-close aria-label="Close help">✕</button>')+'</div>';
  h += roleLine();
  h += '<div class="cb">' + chatBody(setup) + '</div>';
  var dis = (S.view === "limit" || S.view === "down" || S.view === "daily" || S.view === "monthly");
  h += '<div class="cf"><form data-form><input type="text" placeholder="Ask how to do something…" aria-label="Your question"'+(dis?' disabled':'')+'><button type="submit" class="send"'+(dis?' disabled':'')+'>Send</button></form><div class="foot"><span>How-to help only. It can’t make changes for you.</span><button type="button" data-support>Still stuck? Email support</button></div></div>';
  if (S.toast) h += '<div class="toast2" role="status"><span>'+esc(S.toast)+'</span>'+(S.toast.indexOf("Emailed")===0?'<button type="button" data-mail="answer">View email</button>':'')+'</div>';
  h += '</section>';
  return h;
}

function supportForm(){
  var h = '<section class="'+(opt==="b"?"pop":opt==="c"?"":"drawer")+'" aria-label="Email support">';
  h += '<div class="ch"><button type="button" data-back aria-label="Back to chat">←</button><div><h2>Email support</h2><div class="sub">We’ll reply by email</div></div><span class="sp"></span>'+(opt==="c"?'':'<button type="button" data-close aria-label="Close">✕</button>')+'</div>';
  if (S.panel === "sent") {
    h += '<div class="okbox"><div class="big">✓</div><h2 style="margin:6px 0">Sent to support</h2><p class="muted">We’ll reply to <b>'+userEmail()+'</b>.</p><button type="button" class="btn" data-back>Back to chat</button></div></section>';
    return h;
  }
  var question = S.view === "admin" ? "How do I send a post to multiple advisors?" : S.view === "offtopic" ? "What will the stock market do next week?" : "How do I connect a WordPress site?";
  var transcript = "You: " + question + "\n";
  if (S.view === "admin" && answerRole() !== "admin") transcript += "Help: You don’t have access to this feature. It’s only available to admins. If you need a post sent to several advisors, contact support and we’ll help.\n";
  else if (S.view === "admin") transcript += "Help: Send a post to multiple advisors — 1. Open Content… (admin answer)\n";
  else if (S.view === "wp") transcript += "Help: Connect a WordPress site — 1. Open Website and go to the Settings tab…\n";
  else if (S.view === "offtopic") transcript += "Help: I can only help with how to use the app, so I can’t help with that…\n";
  else transcript += "(No answer yet)\n";
  if (S.view === "admin" && answerRole() === "lia") transcript += "[Admin note shown to the admin only: omitted from the advisor-facing reply]\n";
  transcript += "Asked by: " + (answerRole()==="admin" ? "admin" : answerRole()==="lia" ? "admin logged in as advisor" : "advisor");
  h += '<div class="form"><label for="sq">Your question</label><input id="sq" value="'+esc(question)+'">';
  h += '<label for="sm">Anything to add? (optional)</label><textarea id="sm" style="min-height:60px" placeholder="Tell us what you tried"></textarea>';
  h += '<label for="st">Chat included with your message</label><textarea id="st" class="ro" readonly>'+esc(transcript)+'</textarea>';
  h += '<label>Reply to</label><input class="ro" readonly value="'+userEmail()+'">';
  h += '<div class="frow"><button type="button" class="btn" data-back>Cancel</button><button type="button" class="btn p" data-send-support>Send to support</button></div></div></section>';
  return h;
}

function setupPanel(){
  var h = '<section class="drawer setup" aria-label="Setup help"><div class="ch"><div><h2>Setup help</h2><div class="sub">Social is connected. Email and WordPress still need a hand.</div></div><span class="sp"></span><button type="button" data-close aria-label="Close panel">✕</button></div>';
  h += '<div class="cb"><div class="ch2 ok"><div><b>Social</b><div class="muted small">LinkedIn</div></div><span class="st">Connected</span></div>';
  h += '<div class="ch2"><div><b>Email</b><div class="muted small">Not connected yet · <a href="#">Email settings</a></div></div><span class="st">Not connected</span></div>';
  h += '<div class="ch2"><div><b>WordPress</b><div class="muted small">Not connected yet · <a href="#">Website / WordPress</a></div></div><span class="st">Not connected</span></div>';
  if (chatAvailable()) {
    h += '<div class="xpanel" style="margin-top:6px"><h3 style="font-size:14px">Ask how to set these up <span class="xb">Experimental</span></h3><div class="muted small">Get step-by-step help for connecting Email or WordPress.</div><div style="margin-top:8px"><button type="button" class="btn sm p" data-ask-setup>Ask the help chat</button></div></div>';
  }
  h += '<p class="muted small">Need help? <a href="#">support@example.com</a></p></div>';
  h += '<div class="cf"><button type="button" class="btn p" style="width:100%">Contact us to help set up</button><div style="text-align:center;margin-top:6px"><button type="button" class="lnk" data-close>I’ll do this later</button></div></div></section>';
  return h;
}

function emailPreview(kind){
  var h = '<div style="padding:14px 18px"><p><button type="button" class="btn sm" data-mailback>← Back to the chat</button> <span class="muted small">Preview of the email. Nothing is sent from this mock.</span></p></div><div class="mailwrap"><div class="mail">';
  if (kind === "answer") {
    h += '<div class="mh"><div><b>From:</b> '+'FinancialContent (existing FC system sender)'+'</div><div><b>To:</b> '+(lia() && S.who==="admin" ? 'pat.admin@example.com' : userEmail())+'</div><div><b>Subject:</b> Your help answer: '+(S.view==="admin"?'Send a post to multiple advisors':'Connect a WordPress site')+'</div></div>';
    h += '<div class="fcbrand"><span class="fclogo">FC</span> FinancialContent</div><div class="mb">';
    h += '<p>Hi '+(lia() && S.who==="admin" ? 'Pat' : esc(userName().split(" ")[0]))+',</p><p>Here is the answer you asked for in Help.</p>';
    if (S.view === "admin") {
      if (answerRole() === "admin") h += '<p><b>Send a post to multiple advisors</b></p>' + adminSteps() + '<p><a href="#" data-nav>Open Content →</a> (financialcontent.ca)</p>';
      else {
        h += '<p><b>Send to multiple advisors</b></p><p>You don’t have access to this feature. It’s only available to admins. If you need a post sent to several advisors, contact support and we’ll help.</p>';
        if (answerRole() === "lia") h += '<div class="anote"><span class="tag">ADMIN NOTE · ONLY YOU SEE THIS</span>' + adminSteps() + '</div>';
      }
    } else {
      h += '<p><b>Connect a WordPress site</b></p><ol><li>Open <b>Website</b> and go to the <b>Settings</b> tab.</li><li>Open <b>WordPress setup</b> and choose your hosting.</li><li>Enter your Website URL, WordPress username and password.</li><li>Select <b>Test connection</b>.</li></ol><p><a href="#" data-nav>Open Website settings →</a> (financialcontent.ca)</p>';
    }
    h += '<p class="muted small">Source: Help articles</p></div><div class="mf">'+'FinancialContent · Sent because you chose “Email me this answer” in Help. This email was sent only to you.'+'</div>';
  } else {
    h += '<div class="mh"><div><b>From:</b> App notifications &lt;no-reply@example.com&gt;</div><div><b>To:</b> Support</div><div><b>Subject:</b> Help chat: '+(S.view==="admin"?'How do I send a post to multiple advisors?':'How do I connect a WordPress site?')+'</div></div>';
    h += '<div class="mb"><p><b>From:</b> '+userName()+' &lt;'+userEmail()+'&gt; · <b>Role:</b> '+(answerRole()==="admin"?"admin":answerRole()==="lia"?"admin logged in as advisor":"advisor")+'</p><p><b>Question:</b> '+(S.view==="admin"?'How do I send a post to multiple advisors?':'How do I connect a WordPress site?')+'</p><p><b>Added:</b> (none)</p><p><b>Chat:</b></p><pre style="white-space:pre-wrap;background:#f5f7fa;padding:8px;border-radius:4px;font-size:12.5px">You: …\nHelp: …</pre><p class="muted small">Internal email to support; may include admin notes.</p></div>';
  }
  return h + '</div></div>';
}

/* ---------- help page (C) ---------- */
function helpPageChat(){
  if (!chatAvailable()) return helpPageToday();
  var right;
  if (S.panel === "support" || S.panel === "sent") right = supportForm();
  else right = chatShell("inline", false);
  var h = '<h1 class="page">Help &amp; Support <span class="xb">Experimental</span></h1><div class="helppage"><div>';
  h += '<div class="card"><h2>How-to topics</h2>';
  ["Connect a WordPress site","Schedule a social post","Send an email campaign","Add your logo and branding"].forEach(function(t){ h += '<div class="topic"><span>'+t+'</span><button type="button" class="btn sm" data-ask="wp">Ask</button></div>'; });
  if (answerRole()==="admin") h += '<div class="topic"><span>Send a post to multiple advisors <span class="xb">Admin</span></span><button type="button" class="btn sm" data-ask="admin">Ask</button></div>';
  h += '</div><div class="card"><h2>Contact support</h2><p class="muted small">Prefer email? Send your question and the chat to support.</p><button type="button" class="btn" data-support>Still stuck? Email support</button></div></div>';
  h += '<div class="chatcol">'+right+'</div></div>';
  return h;
}

/* ---------- mock bar ---------- */
function bar(){
  function b(attr, val, label, on){ return '<button type="button" data-'+attr+'="'+val+'" class="'+(on?'on':'')+'">'+label+'</button>'; }
  var h = '<a href="index.html">← #1338 hub</a>';
  h += '<span class="grp"><span class="lbl">Signed in as</span>'+b("who","admin","Admin",S.who==="admin")+b("who","advisor","Advisor",S.who==="advisor")+'</span>';
  h += '<span class="grp"><span class="lbl">Session</span>'+b("session","self","Own account",S.session==="self")+b("session","lia","Log in as advisor",S.session==="lia")+b("session","acting","Acting as advisor",S.session==="acting")+'</span>';
  h += '<span class="grp"><span class="lbl">Experimental flag</span>'+b("flag","on","On",S.flag)+b("flag","off","Off",!S.flag)+b("grad","1",S.grad?"Graduated ✓":"Graduated (advisors too)",S.grad)+'</span>';
  h += '<span class="grp"><span class="lbl">Profile menu</span>'+b("menu","1","Open",S.menu)+b("menu","0","Closed",!S.menu)+'</span>';
  var p = S.panel;
  h += '<span class="grp"><span class="lbl">Panel</span>'+b("panel", opt==="c"?"chat":"closed","Closed", p==="closed" || (opt==="c" && p==="chat" && false))+b("panel","chat", opt==="c"?"Chat":"Chat open", p==="chat" && !S.mail)+(opt!=="c"?b("panel","setup","Setup ? panel", p==="setup"):'')+b("panel","support","Support form", p==="support")+b("panel","sent","Support sent", p==="sent")+'</span>';
  h += '<span class="grp"><span class="lbl">Chat</span>'+b("view","empty","First open",S.view==="empty")+b("view","loading","Typing",S.view==="loading")+b("view","wp","WordPress answer",S.view==="wp")+b("view","admin","Admin-only question",S.view==="admin")+b("view","offtopic","Off-topic",S.view==="offtopic")+b("view","error","Error",S.view==="error")+b("view","limit","Rate-limited",S.view==="limit")+(opt==="a"?b("view","daily","Daily limit",S.view==="daily")+b("view","monthly","Monthly cap",S.view==="monthly"):'')+b("view","down","Unavailable",S.view==="down")+'</span>';
  h += '<span class="grp"><span class="lbl">Email preview</span>'+b("mail","answer","Answer email",S.mail==="answer")+b("mail","support","Support email",S.mail==="support")+'</span>';
  h += '<span class="sp"></span><span class="grp">'+b("phone","0","Desktop",!S.phone)+b("phone","1","390 phone",S.phone)+'</span>';
  return h;
}

/* ---------- render ---------- */
function render(){
  document.body.classList.toggle("phone", S.phone);
  var chat = chatAvailable();
  var initials = (S.who === "admin" && !lia()) ? "PA" : "JA";
  var h = '<div class="app">';
  if (lia()) h += '<div class="supbar"><span><b>'+(S.who==="admin"?"Pat Admin":"Support")+' is signed in as Jane Advisor for support.</b></span><button type="button">Return to my account</button></div>';
  h += '<div class="body"><nav class="rail"><div class="logo">FC<small>Library</small></div>';
  h += railItem("📄","Content", true) + railItem("🖥","Website") + railItem("🔗","Social Media") + railItem("✉","Email Campaigns") + railItem("🗓","Calendar") + railItem("⚙",'Settings &amp;<br>Branding');
  h += '<div class="grow"></div><button type="button" class="rprof'+(S.menu?' open':'')+'" data-menu aria-label="Open profile menu"><span class="av">'+initials+'</span><span style="margin-top:6px">Profile</span></button></nav>';
  h += '<div class="col"><div class="mbar"><button type="button" class="ham" aria-label="Open navigation">☰</button><span>FC Library</span><span class="sp"></span><button type="button" class="avb" data-menu aria-label="Open profile menu"><span class="av">'+initials+'</span></button></div><main class="main">';
  if (S.session === "acting") h += '<div class="acting"><span>Acting as: <strong>Jane Advisor</strong></span><button type="button" class="btn sm">Exit acting as</button></div>';
  if (S.mail) h += emailPreview(S.mail);
  else if (opt === "c" && (S.panel === "chat" || S.panel === "support" || S.panel === "sent")) h += helpPageChat();
  else if (S.panel === "helpold" || (opt === "c" && !chat)) h += helpPageToday();
  else h += contentScreen();
  h += '</main></div>';

  var overlay = "";
  if (!S.mail && opt !== "c") {
    if (S.panel === "chat") overlay = (opt === "a" ? '<div class="dscrim" data-close></div>' : '') + chatShell(opt === "b" ? "pop" : "drawer", S.setup);
    if (S.panel === "support" || S.panel === "sent") overlay = (opt === "a" ? '<div class="dscrim" data-close></div>' : '') + supportForm();
    if (S.panel === "setup") overlay = setupPanel();
  }
  if (opt === "c" && S.panel === "setup") overlay = setupPanel();
  // floating ? : setup help shows while a channel is disconnected (mock assumes Email + WordPress not connected)
  if (!S.mail && S.panel !== "chat" && S.panel !== "support" && S.panel !== "sent") {
    overlay += '<button type="button" class="fab'+(chat && opt==="b" ? ' chat':'')+'" data-fab aria-label="Open setup help" title="Setup help">?</button>';
  } else if (!S.mail && opt === "b") {
    overlay += '<button type="button" class="fab chat" data-fab aria-label="Close help">✕</button>';
  }
  h += overlay;
  if (S.menu) h += '<div class="scrim" data-menuclose></div>' + profileMenu();
  h += '</div></div>';

  document.getElementById("bar").innerHTML = bar();
  var stage = document.getElementById("stage");
  stage.innerHTML = h;
  if (!S.phone && S.menu) {
    var m = stage.querySelector(".pmenu");
    if (m) { m.style.left = "98px"; m.style.bottom = "12px"; }
  }
  document.getElementById("notes").innerHTML = notes();
  bind();
  syncUrl();
}

function notes(){
  var r = answerRole();
  var who = lia() ? (S.who==="admin" ? "Admin logged in as Jane Advisor" : "Support logged in as Jane Advisor") : S.session==="acting" ? "Admin acting as Jane Advisor" : S.who==="admin" ? "Admin on own account" : "Advisor";
  var h = '<h3>What this state shows</h3><p><b>'+who+'.</b> Experimental flag: <b>'+(S.flag?'on':'off')+'</b>. Help chat: <b>'+(chatAvailable()?'available':'hidden (Help &amp; Support works as today)')+'</b>.';
  if (S.view === "admin" && chatAvailable()) {
    h += ' Admin-only question “How do I send a post to multiple advisors?”: <b>' + (r==="admin" ? "full admin answer" : r==="lia" ? "advisor’s no-access answer + admin note only the admin sees" : "no access, contact support") + '</b>.';
  }
  h += '</p>';
  if (!S.flag && S.who === "admin") h += '<p>Flag off: the profile menu item opens today’s Help &amp; Support page, and the floating ? keeps today’s setup panel.</p>';
  if (S.who === "advisor" && !S.grad) h += '<p>While the chat is experimental, advisors don’t see it. Turn on <b>Graduated</b> in the bar to preview the advisor chat after launch; advisor answers never include admin-only steps.</p>';
  if (S.who === "advisor" && S.grad) h += '<p>Preview after graduation: advisors get the chat with advisor answers only.</p>';
  return h;
}

var toastT;
function toast(t){ S.toast = t; render(); clearTimeout(toastT); toastT = setTimeout(function(){ S.toast = ""; render(); }, 5000); }

function ask(kind){
  S.view = "loading"; S.fb = ""; render();
  setTimeout(function(){ S.view = kind; render(); }, 900);
}

function bind(){
  var all = function(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  all("[data-who]").forEach(function(b){ b.onclick = function(){ S.who = b.getAttribute("data-who"); S.toast=""; render(); }; });
  all("[data-session]").forEach(function(b){ b.onclick = function(){ S.session = b.getAttribute("data-session"); S.toast=""; render(); }; });
  all(".mockbar [data-grad]").forEach(function(b){ b.onclick = function(){ S.grad = !S.grad; render(); }; });
  all(".mockbar [data-flag]").forEach(function(b){ b.onclick = function(){ S.flag = b.getAttribute("data-flag") === "on"; render(); }; });
  all("[data-flagtoggle]").forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); S.flag = !S.flag; render(); }; });
  all(".mockbar [data-menu]").forEach(function(b){ b.onclick = function(){ S.menu = b.getAttribute("data-menu") === "1"; render(); }; });
  all(".mockbar [data-panel]").forEach(function(b){ b.onclick = function(){ var v = b.getAttribute("data-panel"); S.mail = ""; S.setup = false; if (opt==="c" && v==="closed") { S.panel = "helpold"; } else S.panel = v; render(); }; });
  all(".mockbar [data-view]").forEach(function(b){ b.onclick = function(){ S.view = b.getAttribute("data-view"); S.fb=""; S.mail=""; if (S.panel !== "support" && S.panel !== "sent") S.panel = "chat"; render(); }; });
  all(".mockbar [data-mail]").forEach(function(b){ b.onclick = function(){ S.mail = b.getAttribute("data-mail"); S.menu = false; render(); }; });
  all(".mockbar [data-phone]").forEach(function(b){ b.onclick = function(){ S.phone = b.getAttribute("data-phone") === "1"; render(); }; });
  all(".app [data-menu]").forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); S.menu = !S.menu; render(); }; });
  all("[data-menuclose]").forEach(function(b){ b.onclick = function(){ S.menu = false; render(); }; });
  all("[data-help]").forEach(function(b){ b.onclick = function(){ S.menu = false; S.mail = ""; if (chatAvailable()) { S.panel = "chat"; S.setup = false; } else { S.panel = "helpold"; } render(); }; });
  all("[data-fab]").forEach(function(b){ b.onclick = function(){
    if (S.panel === "chat" || S.panel === "support" || S.panel === "sent") { S.panel = opt==="c" ? "chat" : "closed"; render(); return; }
    if (S.panel === "setup") { S.panel = "closed"; render(); return; }
    if (opt === "b" && chatAvailable()) { S.panel = "chat"; S.setup = true; }
    else S.panel = "setup";
    render(); }; });
  all("[data-ask-setup]").forEach(function(b){ b.onclick = function(){ S.panel = "chat"; S.setup = true; S.view = "empty"; render(); }; });
  all("[data-close]").forEach(function(b){ b.onclick = function(){ S.panel = opt==="c" ? "chat" : "closed"; render(); }; });
  all("[data-ask]").forEach(function(b){ b.onclick = function(){ ask(b.getAttribute("data-ask")); }; });
  all("[data-retry]").forEach(function(b){ b.onclick = function(){ ask("wp"); }; });
  all("[data-restart]").forEach(function(b){ b.onclick = function(){ S.view = "empty"; S.fb=""; render(); }; });
  all("[data-fb]").forEach(function(b){ b.onclick = function(){ S.fb = b.getAttribute("data-fb"); render(); }; });
  all("[data-email-answer]").forEach(function(b){ b.onclick = function(){ toast("Emailed to " + (lia() && S.who==="admin" ? "pat.admin@example.com (your admin address)" : userEmail())); }; });
  all("[data-support]").forEach(function(b){ b.onclick = function(){ S.panel = "support"; S.toast=""; render(); }; });
  all("[data-back]").forEach(function(b){ b.onclick = function(){ S.panel = "chat"; render(); }; });
  all("[data-send-support]").forEach(function(b){ b.onclick = function(){ S.panel = "sent"; render(); }; });
  all(".toast2 [data-mail]").forEach(function(b){ b.onclick = function(){ S.mail = "answer"; S.toast=""; render(); }; });
  all("[data-mailback]").forEach(function(b){ b.onclick = function(){ S.mail = ""; S.panel = "chat"; render(); }; });
  all("[data-nav]").forEach(function(b){ b.onclick = function(e){ e.preventDefault(); toast("Opens the FC screen (mock)"); }; });
  all("[data-form]").forEach(function(f){ f.onsubmit = function(e){ e.preventDefault(); var v = f.querySelector("input").value.toLowerCase(); if (!v.trim()) return; var kind = /multiple advisors|multi/.test(v) ? "admin" : /stock|weather|market|invest/.test(v) ? "offtopic" : "wp"; ask(kind); }; });
}
render();
})();
