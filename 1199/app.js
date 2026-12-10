// #1199 done-page mock. Static, no network. Generic fixtures only.
(function(){
const OPT=document.body.dataset.opt; // a | b | c
const F={subject:'March Market Update',list:'Goes to Clients (Main list) · 248 people',from:'Jane Advisor',firm:'Your Firm Name',
  owner:'Jane Advisor',ownerInit:'JA',other:'Sam Planner',at:'Thu, Dec 10, 9:14 AM PT',
  sendAt:'10:15 AM Pacific Time (Vancouver)',schedAt:'Tue, Dec 15, 8:00 AM Pacific Time (Vancouver)',
  reason:'Please hold this one. The rate table needs the March numbers.'};
const ACTIONS=[['approve','Approved'],['now','Approved, send in 1 h'],['schedule','Scheduled'],['decline','Declined'],['dont_send',"Don't send + reason"]];
const SESS=[['none','Not signed in'],['same','Signed in as approver'],['other','Signed in as another account']];
const NAMES={a:'A. Recorded for + "signed in as" note',b:'B. Link\'s approver only, ignore the session',c:'C. Neutral receipt, no names'};
const q=new URLSearchParams(location.search);
let S={a:q.get('a')||'decline',s:q.get('s')||'other',bug:q.get('bug')==='1',phone:q.get('phone')==='1'};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isNo=a=>a==='decline'||a==='dont_send';
// headings = approvalLinkDoneHeading() on main, unchanged
const HEAD={approve:'Campaign approved',now:'Approved, sending in 1 hour',schedule:'Scheduled',decline:'Declined',dont_send:"Won't be sent"};
// today's verbs = approvalLinkDoneVerb() on main
const VERB={approve:'approved',now:'approved and will send in 1 hour',schedule:'scheduled',decline:'declined',dont_send:'set not to send'};
function body(a){
  return {approve:`${F.subject} is approved.`,
    now:`${F.subject} is approved and will send at ${F.sendAt}. You can cancel before then.`,
    schedule:`${F.subject} is scheduled for ${F.schedAt}. You can cancel before then.`,
    decline:`${F.subject} is declined. Nothing will go out.`,
    dont_send:`${F.subject} won't be sent. Nothing will go out.`}[a];
}
function todayMsg(a,s){ // exact approvalLinkDoneMessage() output on main
  const v=VERB[a];
  if(s==='other')return `${esc(F.subject)} is ${v}. <mark class="bad">Approved for ${F.owner}.</mark> You're signed in as someone else.`;
  if(s==='same')return `${esc(F.subject)} is ${v}. You're signed in as ${F.owner}.`;
  return `${esc(F.subject)} is ${v}.`;
}
const icon=a=>isNo(a)?'<div class="ic no" aria-hidden="true">✕</div>':'<div class="ic ok" aria-hidden="true">✓</div>';
const prim=a=>isNo(a)?'bl':'g';
const btn=(cls,label,dest)=>`<button class="b ${cls}" data-dest="${esc(dest)}">${esc(label)}</button>`;
const reasonBox=a=>a==='dont_send'?`<div class="reason"><div class="l">Your reason</div>“${esc(F.reason)}”</div>`:'';
const sum=(who)=>`<div class="sum"><div class="t">${esc(F.subject)}</div><div class="m"><span>${esc(F.list)}</span>${OPT==='c'?'':`<span>From ${esc(F.from)}</span>`}</div>${who||''}</div>`;
const whoLine=(lab)=>`<div class="who"><span class="av">${F.ownerInit}</span><div><div>${lab} <b>${F.owner}</b> · ${F.firm}</div><div class="at">${F.at}</div></div></div>`;

function cardToday(){
  const a=S.a,s=S.s;
  return `<span class="bugtag">TODAY ON MAIN (bug)</span>${'<div class="ic ok" aria-hidden="true">✓</div>'}<h1>${HEAD[a]}</h1><p class="msg">${todayMsg(a,s)}</p>
  <div class="acts">${btn('g','Go to your campaigns','/content-library/email-campaigns (as '+(s==='other'?F.other:F.owner)+')')}${btn('','Open this campaign','?openCampaign=… (as '+(s==='other'?F.other:F.owner)+')')}</div>
  ${s!=='none'?`<div class="foot">${btn('','Not you? Sign out','/login')}</div>`:''}`;
}
function cardA(){
  const a=S.a,s=S.s;
  let h=icon(a)+`<h1>${HEAD[a]}</h1><p class="msg">${esc(body(a))}</p>`+reasonBox(a)+sum(whoLine('Recorded for'));
  if(s==='other'){
    h+=`<div class="note"><span class="i">i</span><div>You're signed in as <b>${F.other}</b> on this device. This was recorded for <b>${F.owner}</b>'s campaign, not ${F.other}'s.</div></div>`;
    h+=`<div class="acts">${btn(prim(a),'Switch to '+F.owner,'sign out, then sign-in page')}${btn('','Stay as '+F.other,'/content-library/email-campaigns (as '+F.other+')')}</div>`;
  }else{
    h+=`<div class="acts">${btn(prim(a),'Go to your campaigns',s==='none'?'sign-in page, then campaigns':'/content-library/email-campaigns')}${btn('','Open this campaign',s==='none'?'sign-in page, then campaign':'?openCampaign=…')}</div>`;
    if(s==='same')h+=`<div class="foot">Signed in as ${F.owner}. ${btn('','Not you? Sign out','/login')}</div>`;
  }
  return h;
}
function cardB(){
  const a=S.a,s=S.s;
  let h=icon(a)+`<h1>${HEAD[a]}</h1><p class="msg">${esc(body(a))}</p>`+reasonBox(a)+sum(whoLine('For'));
  if(s==='other'){
    h+=`<div class="acts">${btn(prim(a),'Open this campaign','existing "belongs to another account" screen with Switch account')}</div><div class="close">You can close this tab.</div>`;
  }else{
    h+=`<div class="acts">${btn(prim(a),'Go to your campaigns',s==='none'?'sign-in page, then campaigns':'/content-library/email-campaigns')}${btn('','Open this campaign',s==='none'?'sign-in page, then campaign':'?openCampaign=…')}</div>`;
    if(s==='same')h+=`<div class="foot">${btn('','Not you? Sign out','/login')}</div>`;
  }
  return h;
}
function cardC(){
  const a=S.a,s=S.s;
  let h=icon(a)+`<h1>${HEAD[a]}</h1><p class="msg">${esc(body(a))}</p>`+reasonBox(a)+sum(`<div class="who"><span style="color:rgba(0,0,0,.6)">Recorded ${F.at}</span></div>`);
  h+=`<div class="acts">${btn(prim(a),'Open this campaign',s==='same'?'?openCampaign=…':s==='none'?'sign-in page, then campaign':'existing "belongs to another account" screen')}</div><div class="close">You can close this tab.</div>`;
  if(s!=='none')h+=`<div class="foot">${btn('','Sign out of this device','/login')}</div>`;
  return h;
}
const ANN={
 a:{none:['Attribution comes from the link (campaign owner), never from the browser session.','"Recorded for" has no verb in it, so it can never say "Approved" after a Decline.'],
    same:['Same page as not signed in, plus a quiet "Signed in as … Not you? Sign out" footer (moved out of the sentence).'],
    other:['Grey info note (not a warning): names both accounts so nobody thinks Sam Planner approved or declined anything.','"Go to your campaigns" is replaced: it would open Sam Planner\'s campaigns. "Switch to Jane Advisor" signs out and opens sign-in.','Signed-in name comes from the current user on the client; no server change.']},
 b:{none:['Attribution comes from the link only. The browser session is ignored in the copy.'],
    same:['Identical to not signed in, plus today\'s "Not you? Sign out".'],
    other:['No mention of the other account at all.','Only "Open this campaign" is offered; it lands on the existing "This campaign belongs to another account" screen, which already has Switch account.','Smallest change: delete the existingSessionKept branch and hide one button.']},
 c:{none:['No names anywhere: heading, campaign, time recorded.','The same page in all three session states.'],
    same:['Only difference: a "Sign out of this device" link.'],
    other:['Nothing says whose approval it was, which is the safest on a shared device but leaves the approver unsure it went to the right account.','"Open this campaign" goes through the existing sign-in / mismatch screens.']}};
function annHtml(){
  if(S.bug)return `<div class="box"><b>Today on main</b> (<code>approvalLinkDoneMessage</code>, existingSessionKept branch): the sentence always says "Approved for …", and the icon is a green ✓ even after a Decline. Also, "Go to your campaigns" opens the <i>other</i> account's campaigns.</div>`;
  const items=[...ANN[OPT][S.s]];
  if(isNo(S.a))items.push('Decline and Don\'t send use a neutral grey ✕ instead of today\'s green ✓, and a blue (not green) main button.');
  if(S.a==='dont_send')items.push('The optional reason typed on the Don\'t send step is echoed back as "Your reason".');
  return `<div class="box"><b>${NAMES[OPT]}</b> · ${SESS.find(x=>x[0]===S.s)[1]} · ${ACTIONS.find(x=>x[0]===S.a)[1]}<ul>${items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`;
}
function bar(){
  const g=(key,list)=>list.map(([k,l])=>`<button data-k="${key}" data-v="${k}" class="${S[key]===k?'on':''}">${esc(l)}</button>`).join('');
  return `<a href="index.html">#1199 hub</a><b>${NAMES[OPT]}</b>
  <span class="grp"><span class="lbl">Action</span>${g('a',ACTIONS)}</span>
  <span class="grp"><span class="lbl">Session</span>${g('s',SESS)}</span>
  <span class="grp"><button data-t="bug" class="bug ${S.bug?'on':''}">Show today's bug</button><button data-t="phone" class="${S.phone?'on':''}">Phone frame</button></span>
  <span class="sp"></span><span class="grp">${['a','b','c'].filter(o=>o!==OPT).map(o=>`<a href="${{a:'a-recorded-for.html',b:'b-link-owner.html',c:'c-neutral.html'}[o]}?a=${S.a}&s=${S.s}">${o.toUpperCase()}</a>`).join(' · ')} · <a href="build-contract.html">contract</a></span>`;
}
function render(){
  document.getElementById('bar').innerHTML=bar();
  const card=S.bug?cardToday():({a:cardA,b:cardB,c:cardC}[OPT])();
  document.getElementById('dev').className=S.phone?'phone':'';
  document.getElementById('dev').innerHTML=`<div class="a-ct"><div class="a-card" data-action="${S.a}" data-session="${S.s}">${card}</div></div><div class="ann">${annHtml()}</div>`;
  const p=new URLSearchParams({a:S.a,s:S.s});if(S.bug)p.set('bug','1');if(S.phone)p.set('phone','1');
  history.replaceState(null,'','?'+p.toString());
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.dataset.k){S[t.dataset.k]=t.dataset.v;render();return;}
  if(t.dataset.t){S[t.dataset.t]=!S[t.dataset.t];render();return;}
  if(t.dataset.dest){const el=document.getElementById('toast');el.textContent='Mock only. Would go to: '+t.dataset.dest;el.style.display='block';clearTimeout(window._tt);window._tt=setTimeout(()=>el.style.display='none',2600);}
});
render();
})();
