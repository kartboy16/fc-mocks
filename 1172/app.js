(function(){
var q=new URLSearchParams(location.search);
var OPT=document.body.getAttribute("data-opt");
var phone=q.has("phone"), state=q.get("state")||"list";
var TARGET="mc2", MANUAL="soc1";
if(phone)document.body.classList.add("phone");
if(phone&&q.get("d")==="1")document.body.classList.add("det");
var PRI={man:0,stuck:1,auto:2};
ITEMS.sort(function(a,b){return PRI[a.status]-PRI[b.status]||b.ageMin-a.ageMin});
var rs={}; /* row state: run | ok | fail */
if(state==="retrying")rs[TARGET]="run";if(state==="ok")rs[TARGET]="ok";if(state==="failagain")rs[TARGET]="fail";
var sel={}; var expanded={}; var fType=q.get("type")||"all", fStat=q.get("st")||"any", search="";
var cur=q.get("id")||(state==="manual"?MANUAL:(["retrying","ok","failagain"].indexOf(state)>=0?TARGET:ITEMS[0].id));
if(state==="manual"){expanded[MANUAL]=1;if(OPT==="a")fStat="man";}
if(["retrying","ok","failagain"].indexOf(state)>=0)expanded[TARGET]=1;
if(state==="bulk"){sel.mc2=1;sel.mc3=1;sel.web1=1;}
var bulkOpen=state==="bulk", bulkMsg="";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function byId(id){return ITEMS.filter(function(i){return i.id===id})[0]}
function srcTag(it){var s=SRC[it.src];return '<span class="src '+s.c+'"><i></i>'+s.s+'</span>'}
function stChip(it){var r=rs[it.id];if(r==="run")return '<span class="st st-run">Retrying…</span>';if(r==="ok")return '<span class="st st-ok">Done</span>';var s=ST[it.status];return '<span class="st '+s[0]+'">'+s[1]+'</span>'}
function nextText(it){return rs[it.id]==="fail"?it.failNext:it.next}
function exTag(it){return it.ex?'<span class="ex">'+esc(it.ex)+'</span>':''}
function result(it){var r=rs[it.id];
 if(r==="run")return '<div class="result run"><span class="spin"></span> Sent the retry. Waiting for the queue to pick it up…</div>';
 if(r==="ok")return '<div class="result ok">✓ '+esc(it.okMsg)+'</div>';
 if(r==="fail")return '<div class="result bad">✕ '+esc(it.failMsg)+'<br>'+esc(it.failNext)+'</div>';return ''}
function actions(it,big){var r=rs[it.id],h='';
 if(!it.retry)h+='<button class="btn sm" disabled title="'+esc(it.noRetry)+'">Retry</button>';
 else if(r==="run")h+='<button class="btn sm p busy" disabled><span class="spin"></span> Retrying…</button>';
 else if(r==="ok")h+='<button class="btn sm" disabled>Retried</button>';
 else h+='<button class="btn sm p" data-retry="'+it.id+'">'+(r==="fail"?"Retry again":esc(it.retryLabel||"Retry"))+'</button>';
 h+=' <a class="btn sm t" href="#" onclick="return false" title="Opens the item in FC Admin">'+esc(it.link)+' ↗</a>';
 if(!it.retry)h+='<div class="todo">'+esc(it.noRetry)+'</div>';
 return '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">'+h+'</div>'}
function details(it){var h='<div class="kv">';it.kv.forEach(function(k){h+='<div><span>'+esc(k[0])+'</span><b>'+esc(k[1])+'</b></div>'});h+='</div>';
 if(it.todo)h+='<div class="todo" style="font-size:13px;margin:6px 0"><b>What to do:</b> '+esc(it.todo)+'</div>';
 h+='<div class="small muted" style="margin:8px 0 2px">Retry history (newest first, PT)</div><ul class="hist">';
 if(rs[it.id]==="ok"||rs[it.id]==="fail")h+='<li><span class="t">Dec 8, 10:41 PM</span><span class="w"><b>Pat Admin</b></span><span>'+(rs[it.id]==="ok"?"Retry: done":"Retry: failed again")+'</span></li>';
 if(rs[it.id]==="run")h+='<li><span class="t">Dec 8, 10:41 PM</span><span class="w"><b>Pat Admin</b></span><span>Retry requested…</span></li>';
 it.hist.forEach(function(x){h+='<li><span class="t">'+x[0]+'</span><span class="w">'+x[1]+'</span><span>'+esc(x[2])+'</span></li>'});
 return h+'</ul>'}
function visible(){return ITEMS.filter(function(it){return(fType==="all"||it.src===fType)&&(fStat==="any"||it.status===fStat)&&(!search||(it.advisor+" "+it.title).toLowerCase().indexOf(search)>=0)})}
function count(f){return ITEMS.filter(f).length}
/* ---------- shell ---------- */
function shell(inner){var n=state==="empty"?"":'<span class="cnt">'+ITEMS.length+'</span>';
 return '<div class="app"><nav class="rail"><div class="logo">FC ADMIN<small>Staff only</small></div><div class="ri"><span class="ico">👥</span>Advisors</div><div class="ri"><span class="ico">✉</span>Email campaigns</div><div class="ri"><span class="ico">🔗</span>Social</div><div class="ri"><span class="ico">🌐</span>Websites</div><div class="ri on"><span class="ico">⚠</span>Needs attention'+n+'</div></nav><div class="col"><div class="mbar">☰ <span>Needs attention'+(state==="empty"?"":" ("+ITEMS.length+")")+'</span><span class="av">PA</span></div><main class="main"><div class="crumb">Signed in as Pat Admin · Admin</div><h1 class="page">Needs attention</h1><p class="sub">Queue items that failed or are stuck, across Mailchimp campaigns, scheduled emails, social posts and website publishes. Most urgent first. <span class="live"><i></i>Live · checked '+NOW.replace("Dec 8, ","")+'</span></p>'+inner+'</main></div></div>'}
function loading(){var r='';for(var i=0;i<6;i++)r+='<tr><td><div class="skel" style="width:70%"></div><div class="skel" style="width:40%;margin-top:6px"></div></td><td class="hidep"><div class="skel" style="width:80px"></div></td><td class="hidep"><div class="skel"></div></td><td class="hidep"><div class="skel" style="width:60px"></div></td></tr>';
 return '<div class="tblwrap"><table><tbody>'+r+'</tbody></table></div><p class="small muted" style="margin-top:8px">Loading the queues…</p>'}
function errorState(){return '<div class="banner bad"><span><b>Couldn’t load the list.</b> The server didn’t answer in time. Nothing was retried or changed.</span><button class="btn sm" onclick="location.search=location.search.replace(/state=error/,\'state=list\')">Try again</button></div><div class="card empty" style="padding:30px"><div class="muted">No data to show. If this keeps happening, the queue-health alerts in Slack still run.</div></div>'}
function emptyState(){return '<div class="card empty"><div class="big">✓</div><h2>All clear</h2><p class="muted" style="max-width:520px;margin:0 auto">Nothing has failed or is stuck in Mailchimp campaigns, scheduled emails, social posts or website publishes.</p><p class="small muted">Checked '+NOW+'. This page updates live.</p></div>'}
/* ---------- A: unified table ---------- */
function renderA(){
 if(state==="loading")return shell(filtersA(true)+loading());
 if(state==="error")return shell(errorState());
 if(state==="empty")return shell(emptyState());
 var v=visible(),ns=Object.keys(sel).filter(function(k){return sel[k]}).length;
 var h=filtersA(false);
 if(ns&&!phone)h+='<div class="bulkbar"><b>'+ns+' selected</b><button class="btn sm p" data-bulk="1">Retry selected</button><button class="btn sm t" data-clear="1">Clear</button><span class="small muted">Items that can’t be retried are skipped. Max 25 at a time.</span></div>';
 if(bulkMsg)h+='<div class="banner info">'+bulkMsg+'</div>';
 h+='<div class="tblwrap"><table><thead><tr><th class="hidep" style="width:28px"><input type="checkbox" disabled title="Select visible"></th><th>Item</th><th class="hidep">Advisor</th><th class="hidep">Status</th><th class="hidep">Last error · next step</th><th class="hidep">Age</th><th class="hidep" style="width:210px">Actions</th></tr></thead><tbody>';
 if(!v.length)h+='<tr><td colspan="7" class="muted" style="padding:24px;text-align:center">No items match these filters. <a href="#" data-reset="1">Show all</a></td></tr>';
 v.forEach(function(it){
  h+='<tr class="row'+(sel[it.id]?' sel':'')+'"><td class="hidep"><input type="checkbox" data-sel="'+it.id+'"'+(sel[it.id]?' checked':'')+(it.retry?'':' disabled title="Can’t be retried"')+'></td>'+
  '<td>'+srcTag(it)+' <span class="small muted">'+esc(it.where)+'</span><div style="font-weight:500;margin-top:2px">'+esc(it.title)+'</div><div class="pm small muted">'+esc(it.advisor)+' · '+it.age+'</div><div class="pm" style="margin:4px 0">'+stChip(it)+'</div><div class="pm"><span class="err">'+esc(it.err)+'</span><div class="next">'+esc(it.next)+'</div></div><div class="pm" style="margin-top:6px">'+actions(it)+'</div><div class="pm">'+result(it)+'</div><a href="#" class="small" data-exp="'+it.id+'">'+(expanded[it.id]?'Hide details ▾':'Details and history ▸')+'</a></td>'+
  '<td class="hidep">'+esc(it.advisor)+'</td><td class="hidep">'+stChip(it)+'<div class="next" style="margin-top:3px">'+esc(it.tries)+'</div></td>'+
  '<td class="hidep" style="max-width:330px"><span class="err">'+esc(it.err)+'</span><div class="next">'+esc(it.next)+exTag(it)+'</div>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')+'</td>'+
  '<td class="hidep" style="white-space:nowrap">'+it.age+'</td><td class="hidep">'+actions(it)+result(it)+'</td></tr>';
  if(expanded[it.id])h+='<tr class="expand"><td class="hidep"></td><td colspan="6">'+details(it)+'</td></tr>';
 });
 h+='</tbody></table><div class="small muted" style="padding:8px 12px">'+v.length+' of '+ITEMS.length+' · oldest first within each status · capped at 200 rows</div></div>';
 if(bulkOpen)h+=bulkDialog();
 return shell(h)}
function filtersA(dis){var types=[["all","All",ITEMS.length]].concat(["mc","ses","soc","web"].map(function(k){return[k,SRC[k].s,count(function(i){return i.src===k})]}));
 var sts=[["any","Any status",ITEMS.length],["man","Needs manual action",count(function(i){return i.status==="man"})],["stuck","Stuck",count(function(i){return i.status==="stuck"})],["auto","Retrying automatically",count(function(i){return i.status==="auto"})]];
 function ch(arr,key,curv){return arr.map(function(t){return '<span class="fchip'+(curv===t[0]?' on':'')+'" data-'+key+'="'+t[0]+'">'+t[1]+(dis?'':'<b>'+t[2]+'</b>')+'</span>'}).join('')}
 return '<div class="toolbar"><div class="chips">'+ch(types,"ft",fType)+'</div><input class="search" placeholder="Search advisor or item" data-search="1" value="'+esc(search)+'"></div><div class="chips" style="margin-bottom:12px">'+ch(sts,"fs",fStat)+'</div>'}
function bulkDialog(){var ids=Object.keys(sel).filter(function(k){return sel[k]}),its=ids.map(byId);
 var li=its.map(function(it){return '<li>'+SRC[it.src].s+': '+esc(it.title)+' ('+esc(it.advisor)+')'+(it.src==="ses"?' resumes for recipients who haven’t got it':'')+'</li>'}).join('');
 return '<div class="ov"><div class="dlg" role="dialog" aria-modal="true"><h3>Retry '+its.length+' items?</h3><div class="small">Each item goes back into its queue now. Items that are already running are skipped, and nothing is sent twice.</div><ul>'+li+'</ul><div class="small muted">Results show on each row. You can leave this page; retries keep going.</div><div class="acts"><button class="btn" data-bulkno="1">Cancel</button><button class="btn p" data-bulkgo="1">Retry '+its.length+' items</button></div></div></div>'}
/* ---------- B: grouped by source ---------- */
var PL={mc:"Mailchimp campaigns",ses:"Scheduled emails (SES)",soc:"Social posts",web:"Website publishes"};
var HEALTH={mc:["hl-stuck","Queue stuck since 9:42 PM PT"],ses:["hl-warn","Warning: send stalled"],soc:["hl-warn","Warning: 1 slow post"],web:["hl-warn","Warning: 1 stale publish"]};
var COLS={
 mc:[["Campaign",function(it){return '<b style="font-weight:500">'+esc(it.title)+'</b>'}],["Advisor",function(it){return esc(it.advisor)}],["Stage",function(it){return '<span class="chip">'+it.stage+'</span>'}],["Last error",function(it){return '<span class="err">'+esc(it.err)+'</span>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')}],["Fails",function(it){return esc(it.tries.replace(" fails","").replace(" fail",""))}],["Next retry",function(it){return esc(it.nextShort)+exTag(it)}]],
 ses:[["Email",function(it){return '<b style="font-weight:500">'+esc(it.title)+'</b>'}],["Advisor",function(it){return esc(it.advisor)}],["Scheduled",function(it){return esc(it.where.replace("Scheduled ",""))}],["Progress",function(it){return esc(it.tries)}],["Last error",function(it){return '<span class="err">'+esc(it.err)+'</span>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')}]],
 soc:[["Post",function(it){return '<b style="font-weight:500">'+esc(it.title)+'</b>'}],["Advisor",function(it){return esc(it.advisor)}],["Network · time",function(it){return esc(it.where)}],["Tries",function(it){return esc(it.tries)}],["Last error",function(it){return '<span class="err">'+esc(it.err)+'</span>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')}]],
 web:[["Post",function(it){return '<b style="font-weight:500">'+esc(it.title)+'</b>'}],["Advisor",function(it){return esc(it.advisor)}],["Site",function(it){return esc(it.where)}],["Tries",function(it){return esc(it.tries)}],["Last error",function(it){return '<span class="err">'+esc(it.err)+'</span>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')}]]};
var openG=q.get("open")?q.get("open").split(","):["mc","ses","soc","web"];
function renderB(){
 if(state==="error")return shell(errorState());
 if(state==="empty")return shell(emptyState().replace("This page updates live.","All four queues healthy. This page updates live."));
 var h='<div class="summary">'+["mc","ses","soc","web"].map(function(k){var n=count(function(i){return i.src===k}),m=count(function(i){return i.src===k&&i.status==="man"});
  return '<div class="card"><span class="src '+SRC[k].c+'"><i></i>'+SRC[k].n+'</span>'+(state==="loading"?'<div class="skel" style="width:40px;height:22px;margin:4px 0"></div>':'<b>'+n+'</b><span>'+m+' need manual action</span>')+'</div>'}).join('')+'</div>';
 if(state==="loading")return shell(h+loading());
 ["mc","ses","soc","web"].forEach(function(k){var its=ITEMS.filter(function(i){return i.src===k}),open=openG.indexOf(k)>=0,cols=COLS[k];
  h+='<div class="grp'+(open?' open':'')+'"><div class="ghead" data-g="'+k+'"><span class="car">'+(open?'▾':'▸')+'</span><h3>'+PL[k]+'</h3><span class="chip">'+its.length+'</span><span class="health"><span class="hl '+HEALTH[k][0]+'">'+HEALTH[k][1]+'</span></span></div><div class="gbody"><div class="tblwrap"><table><thead><tr>';
  cols.forEach(function(c,i){h+='<th'+(i>0?' class="hidep"':'')+'>'+c[0]+'</th>'});h+='<th class="hidep">Status</th><th class="hidep">Age</th><th class="hidep" style="width:200px">Actions</th></tr></thead><tbody>';
  its.forEach(function(it){h+='<tr class="row">';cols.forEach(function(c,i){
    if(i===0)h+='<td>'+c[1](it)+'<div class="pm small muted">'+esc(it.advisor)+' · '+esc(it.where)+' · '+it.age+'</div><div class="pm" style="margin:4px 0">'+stChip(it)+'</div><div class="pm"><span class="err">'+esc(it.err)+'</span><div class="next">'+esc(it.next)+'</div>'+(it.todo?'<div class="todo">'+esc(it.todo)+'</div>':'')+'</div><div class="pm" style="margin-top:6px">'+actions(it)+result(it)+'</div><div><a href="#" class="small" data-exp="'+it.id+'">'+(expanded[it.id]?'Hide history ▾':'History ▸')+'</a></div></td>';
    else h+='<td class="hidep" style="'+(c[0]==="Last error"?'max-width:300px':'')+'">'+c[1](it)+'</td>'});
   h+='<td class="hidep">'+stChip(it)+'</td><td class="hidep" style="white-space:nowrap">'+it.age+'</td><td class="hidep">'+actions(it)+result(it)+'</td></tr>';
   if(expanded[it.id])h+='<tr class="expand"><td colspan="'+(cols.length+3)+'">'+details(it)+'</td></tr>';});
  h+='</tbody></table></div></div></div>'});
 h+='<div class="small muted">Queue health comes from the stuck-queue checker (#1172 sub-issue 2). Sections with nothing waiting collapse and show “Nothing waiting ✓”.</div>';
 return shell(h)}
/* ---------- C: triage inbox ---------- */
function renderC(){
 if(state==="error")return shell(errorState());
 if(state==="empty")return shell(emptyState());
 var tabs='<div class="chips" style="margin-bottom:10px">'+[["any","All",ITEMS.length],["man","Manual action",count(function(i){return i.status==="man"})],["stuck","Stuck",count(function(i){return i.status==="stuck"})],["auto","Auto-retrying",count(function(i){return i.status==="auto"})]].map(function(t){return '<span class="fchip'+(fStat===t[0]?' on':'')+'" data-fs="'+t[0]+'">'+t[1]+'<b>'+t[2]+'</b></span>'}).join('')+'<select class="search" style="width:auto;margin-left:auto" data-type="1">'+[["all","All sources"],["mc","Mailchimp"],["ses","Scheduled email"],["soc","Social"],["web","Website"]].map(function(o){return '<option value="'+o[0]+'"'+(fType===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></div>';
 if(state==="loading"){var l='';for(var i=0;i<7;i++)l+='<div class="titem"><div class="skel" style="width:40%"></div><div class="skel" style="width:85%;margin-top:6px"></div><div class="skel" style="width:60%;margin-top:6px"></div></div>';
  return shell(tabs+'<div class="tri"><div class="tlist">'+l+'</div><div class="tdet"><div class="skel" style="width:50%;height:20px"></div><div class="skel" style="margin-top:12px"></div><div class="skel" style="margin-top:8px;width:80%"></div></div></div>')}
 var v=visible();if(!byId(cur)||v.indexOf(byId(cur))<0)cur=v.length?v[0].id:null;
 var l=v.map(function(it){return '<div class="titem'+(it.id===cur?' on':'')+'" data-pick="'+it.id+'"><div class="l1">'+srcTag(it)+stChip(it)+'</div><div class="nm">'+esc(it.title)+'</div><div class="l3"><span>'+esc(it.advisor)+'</span><span>'+it.age+'</span></div><div class="small" style="color:#8a1c1c;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(it.err)+'</div></div>'}).join('')||'<div class="muted" style="padding:20px">No items match.</div>';
 var it=byId(cur),d='';
 if(it){d='<a href="#" class="btn sm t back" data-back="1">‹ All items</a><div>'+srcTag(it)+' <span class="small muted">'+esc(it.where)+'</span></div><h2>'+esc(it.title)+'</h2><div class="small muted">'+esc(it.advisor)+' · waiting '+it.age+' · '+esc(it.tries)+'</div><div style="margin:10px 0">'+stChip(it)+' <span class="next">'+esc(nextText(it))+exTag(it)+'</span></div>'+actions(it,true)+result(it);
  if(it.todo)d+='<div class="banner" style="background:#fff8e1;border:1px solid #ffe0a3;color:#5d4500;margin-top:12px"><span><b>What to do:</b> '+esc(it.todo)+'</span></div>';
  d+='<h4>Details</h4><div class="kv">'+it.kv.map(function(k){return '<div><span>'+esc(k[0])+'</span><b>'+esc(k[1])+'</b></div>'}).join('')+'</div>';
  d+='<h4>Last error</h4><div class="logbox">'+esc(it.hist[0][0])+' PT  '+esc(SRC[it.src].s.toLowerCase())+'  '+esc(it.id)+'\n'+esc(it.err)+'</div>';
  d+='<h4>Retry history</h4>'+details(it).replace(/^[\s\S]*?<div class="small muted" style="margin:8px 0 2px">[^<]*<\/div>/,'');}
 return shell(tabs+'<div class="tri"><div class="tlist">'+l+'</div><div class="tdet">'+d+'</div></div>')}
/* ---------- wire ---------- */
function render(){document.getElementById("stage").innerHTML=OPT==="a"?renderA():OPT==="b"?renderB():renderC();wire()}
function retry(id){rs[id]="run";render();setTimeout(function(){rs[id]=byId(id).demo==="ok"?"ok":"fail";render()},1600)}
function wire(){var st=document.getElementById("stage");
 st.querySelectorAll("[data-retry]").forEach(function(b){b.onclick=function(){retry(b.getAttribute("data-retry"))}});
 st.querySelectorAll("[data-ft]").forEach(function(b){b.onclick=function(){fType=b.getAttribute("data-ft");render()}});
 st.querySelectorAll("[data-fs]").forEach(function(b){b.onclick=function(){fStat=b.getAttribute("data-fs");render()}});
 st.querySelectorAll("[data-type]").forEach(function(s){s.onchange=function(){fType=s.value;render()}});
 st.querySelectorAll("[data-search]").forEach(function(i){i.oninput=function(){search=i.value.toLowerCase();var p=i.selectionStart;render();var n=document.querySelector("[data-search]");n.focus();n.setSelectionRange(p,p)}});
 st.querySelectorAll("[data-reset]").forEach(function(a){a.onclick=function(e){e.preventDefault();fType="all";fStat="any";search="";render()}});
 st.querySelectorAll("[data-exp]").forEach(function(a){a.onclick=function(e){e.preventDefault();var k=a.getAttribute("data-exp");expanded[k]=!expanded[k];render()}});
 st.querySelectorAll("[data-sel]").forEach(function(c){c.onchange=function(){sel[c.getAttribute("data-sel")]=c.checked;render()}});
 st.querySelectorAll("[data-clear]").forEach(function(b){b.onclick=function(){sel={};render()}});
 st.querySelectorAll("[data-bulk]").forEach(function(b){b.onclick=function(){bulkOpen=true;render()}});
 st.querySelectorAll("[data-bulkno]").forEach(function(b){b.onclick=function(){bulkOpen=false;render()}});
 st.querySelectorAll("[data-bulkgo]").forEach(function(b){b.onclick=function(){bulkOpen=false;var ids=Object.keys(sel).filter(function(k){return sel[k]&&byId(k).retry});sel={};bulkMsg="Retrying "+ids.length+" items. Results show on each row.";ids.forEach(function(id){expanded[id]=0;retry(id)})}});
 st.querySelectorAll("[data-g]").forEach(function(g){g.onclick=function(){var k=g.getAttribute("data-g"),i=openG.indexOf(k);if(i>=0)openG.splice(i,1);else openG.push(k);render()}});
 st.querySelectorAll("[data-pick]").forEach(function(p){p.onclick=function(){cur=p.getAttribute("data-pick");if(phone)document.body.classList.add("det");render()}});
 st.querySelectorAll("[data-back]").forEach(function(a){a.onclick=function(e){e.preventDefault();document.body.classList.remove("det");render()}});
}
/* mockbar */
document.querySelectorAll(".mockbar button[data-state]").forEach(function(b){if(b.getAttribute("data-state")===state)b.classList.add("on");
 b.onclick=function(){var u=new URLSearchParams();u.set("state",b.getAttribute("data-state"));if(phone)u.set("phone","1");location.search=u.toString()}});
document.querySelectorAll(".mockbar button[data-dev]").forEach(function(b){if((b.getAttribute("data-dev")==="phone")===phone)b.classList.add("on");
 b.onclick=function(){var u=new URLSearchParams(location.search);if(b.getAttribute("data-dev")==="phone")u.set("phone","1");else{u.delete("phone");u.delete("d")}location.search=u.toString()}});
render();
})();
