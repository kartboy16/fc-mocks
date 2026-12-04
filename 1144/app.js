(function(){
const DIR=window.DIR||'A';
const P=new URLSearchParams(location.search);
const D={
 A:{name:'A. Quiet link, staff-only undo (recommended)',btns:false,advisorUndo:false,declinePage:false},
 B:{name:'B. Two equal buttons, advisor can change their mind',btns:true,advisorUndo:true,declinePage:false},
 C:{name:'C. Own decline page, staff-only undo',btns:false,advisorUndo:false,declinePage:true}
}[DIR];
const NOW='Dec 4, 2026, 10:15 AM';
if(P.has('phone'))document.body.classList.add('phone');
const S={
 v:P.get('v')||'list', cs:P.get('cs')||'pending', ls:P.get('ls')||'confirm', link:P.get('link')||'approve',
 state:P.get('state')||'normal', dlg:P.get('dlg')==='1'||P.get('v')==='dialog', mark:P.get('mark')==='1',
 as:P.get('as')==='advisor'?'advisor':'staff', chip:P.get('chip')==='today'?'today':'new',
 note:'', toast:'', saving:false, err:'', scanner:false, undone:false, noteOpen:P.get('link')==='decline'
};
if(S.v==='dialog')S.v='list';
const HIST0=[{t:'Dec 1, 2026, 9:00 AM',k:'Initial'},{t:'Dec 2, 2026, 9:00 AM',k:'Auto \u00b7 1d'},{t:'Dec 4, 2026, 9:00 AM',k:'Auto \u00b7 3d'}];
function mk(o){return Object.assign({st:'draft',opens:3,clicks:1,note:'',by:'',byLine:'',at:'',via:'',hist:HIST0.slice(),to:'jane@example-advisor.ca',aud:'All subscribers'},o)}
const C={
 c1:mk({id:'c1',name:'December market update',subject:'December market update',appr:'pending'}),
 c2:mk({id:'c2',name:'Client survey follow-up',subject:'A quick favour: 2 minutes',appr:'declined',by:'advisor',byLine:'the advisor',via:'email link',at:'Dec 3, 2026, 2:14 PM',note:'Please hold this one, the survey link is broken.',opens:2,clicks:2}),
 c3:mk({id:'c3',name:'Year-end tax planning checklist',subject:'Your year-end tax checklist',appr:'declined',by:'staff',byLine:'Support Staff (admin)',via:'Approval email dialog',at:'Dec 3, 2026, 4:40 PM',note:'Advisor replied "Decline please" to the reminder email.'}),
 c4:mk({id:'c4',name:'Retirement income webinar invite',subject:'Join our retirement income webinar',appr:'approved',at:'Dec 2, 2026, 11:20 AM',opens:5,clicks:3,st:'scheduled'}),
 c5:mk({id:'c5',name:'Holiday greeting from Your Firm Name',subject:'Season\u2019s greetings',appr:'notsent',hist:[]}),
 c6:mk({id:'c6',name:'Q4 newsletter',subject:'Your Q4 newsletter',appr:'failed',opens:0,clicks:0})
};
const c1=C.c1;
if(S.cs==='declined'){c1.appr='declined';c1.by='advisor';c1.byLine='the advisor';c1.via='email link';c1.at='Dec 4, 2026, 10:02 AM';c1.note='Not this month, please hold.';}
if(S.cs==='declined-staff'){c1.appr='declined';c1.by='staff';c1.byLine='Support Staff (admin)';c1.via='Approval email dialog';c1.at='Dec 4, 2026, 10:02 AM';c1.note='Advisor replied "Decline please" to the Day 3 reminder.';}
if(S.cs==='approved'){c1.appr='approved';c1.at='Dec 4, 2026, 9:40 AM';}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const who=c=>c.by==='staff'?'our team on your behalf':'you';
function href(o){const q=Object.assign({v:S.v,cs:S.cs,ls:S.ls,link:S.link,state:S.state,as:S.as,chip:S.chip},o||{});const p=new URLSearchParams();
 if(q.v!=='list')p.set('v',q.v);if(q.cs!=='pending')p.set('cs',q.cs);if(q.v==='landing'&&q.ls!=='confirm')p.set('ls',q.ls);if(q.v==='landing'&&q.link!=='approve')p.set('link',q.link);if(q.state!=='normal')p.set('state',q.state);
 if(q.as==='advisor')p.set('as','advisor');if(q.chip==='today')p.set('chip','today');if(q.dlg)p.set('dlg','1');if(q.mark)p.set('mark','1');
 if(P.has('phone'))p.set('phone','1');const s=p.toString();return location.pathname.split('/').pop()+(s?'?'+s:'');}
function chipFor(c){
 if(c.appr==='declined'){
  if(S.chip==='today')return {l:'Declined',cls:'warning',tip:c.note?'Reason: '+c.note:'Reminders stopped'};
  return {l:'Declined',cls:'o-error',cap:'by '+c.by+' \u00b7 '+c.at.split(',').slice(0,1).join(''),tip:'Declined by '+c.byLine+' \u00b7 '+c.at+(c.note?' \u00b7 Reason: '+c.note:'')+' \u00b7 Reminders stopped'};}
 if(c.appr==='approved')return {l:'Approved',cls:'success',tip:'Approved '+c.at+' \u00b7 Opens '+c.opens+' \u00b7 Clicks '+c.clicks};
 if(c.appr==='failed')return {l:'Failed',cls:'error',tip:'Approval email failed to send'};
 if(c.appr==='notsent')return {l:'Not sent',cls:'warning',tip:'Approval enabled but not sent yet'};
 return {l:'Sent',cls:'info',tip:'Sent Dec 4, 2026 \u00b7 Opens '+c.opens+' \u00b7 Clicks '+c.clicks};
}
function bar(){
 const f={A:'a-quiet-link',B:'b-two-buttons',C:'c-decline-page'};
 const dirs=['A','B','C'].map(x=>`<a class="b ${x===DIR?'on':''}" href="${f[x]}.html${location.search}">${x}</a>`).join('');
 const views=[['list','Campaigns list'],['dlg','Approval dialog'],['email','Approval email'],['reminder','Reminder email'],['landing','Link page']].map(([k,l])=>{
  const on=k==='dlg'?(S.v==='list'&&S.dlg):(k==='list'?(S.v==='list'&&!S.dlg):S.v===k);
  const h=k==='dlg'?href({v:'list',dlg:1}):href({v:k});return `<a class="b ${on?'on':''}" href="${h}">${l}</a>`}).join('');
 let extra='';
 const camp=[['pending','awaiting'],['declined','declined (advisor)'],['declined-staff','declined (staff)'],['approved','approved']];
 if(S.v==='list'){
  extra=`<span class="lab">State</span><span class="grp">${['normal','loading','empty','error'].map(s=>`<a class="b ${S.state===s?'on':''}" href="${href({state:s,dlg:S.dlg})}">${s}</a>`).join('')}</span>`;
  extra+=`<span class="lab">December update is</span><span class="grp">${camp.map(([k,l])=>`<a class="b ${S.cs===k?'on':''}" href="${href({cs:k,dlg:S.dlg})}">${l}</a>`).join('')}</span>`;
  extra+=`<span class="lab">Chip</span><span class="grp"><a class="b ${S.chip==='new'?'on':''}" href="${href({chip:'new',dlg:S.dlg})}">proposed</a><a class="b ${S.chip==='today'?'on':''}" href="${href({chip:'today',dlg:S.dlg})}">on staging today</a></span>`;
  if(S.dlg)extra+=`<span class="lab">Viewing as</span><span class="grp"><a class="b ${S.as==='staff'?'on':''}" href="${href({as:'staff',dlg:1})}">staff</a><a class="b ${S.as==='advisor'?'on':''}" href="${href({as:'advisor',dlg:1})}">advisor</a></span>`;
 }
 if(S.v==='landing'){
  const opts=[['confirm','Link opened'],['declined-now','Just declined'],['approved-now','Just approved'],['old-declined','Link after decline'],['decline-after-approve','Decline link after approve'],['used','Link already used'],['expired','Expired'],['error','Error'],['sent','Already sent']];
  extra=`<span class="lab">Page shows</span><span class="grp">${opts.map(([k,l])=>`<a class="b ${S.ls===k?'on':''}" href="${href({ls:k})}">${l}</a>`).join('')}</span>`;
  if(S.ls==='confirm')extra+=`<span class="lab">Opened from</span><span class="grp"><a class="b ${S.link==='approve'?'on':''}" href="${href({link:'approve'})}">Approve link</a><a class="b ${S.link==='decline'?'on':''}" href="${href({link:'decline'})}">Don\u2019t approve link</a></span>`;
  extra+=`<span class="lab">Campaign</span><span class="grp">${camp.slice(0,3).map(([k,l])=>`<a class="b ${S.cs===k?'on':''}" href="${href({cs:k})}">${l}</a>`).join('')}</span>`;
 }
 const ph=P.has('phone');
 const pl=(()=>{const p=new URLSearchParams(location.search);if(ph)p.delete('phone');else p.set('phone','1');const s=p.toString();return location.pathname.split('/').pop()+(s?'?'+s:'')})();
 return `<div class="mockbar"><span class="lab">Direction</span><span class="grp">${dirs}</span><span class="lab">View</span><span class="grp">${views}</span>${extra}<span class="sp"></span><a class="b" href="./">Hub</a><a class="b ${ph?'on':''}" href="${pl}">Phone 390</a></div>
 <div class="banner">Design mock for issue #1144 \u00b7 ${esc(D.name)} \u00b7 Nothing is sent or saved \u00b7 Generic names only</div>`;
}
/* ---------- list ---------- */
function listView(){
 let body='';
 if(S.state==='loading')body=`<tbody>${[1,2,3,4].map(()=>`<tr>${'<td><div class="skel"></div></td>'.repeat(9)}</tr>`).join('')}</tbody>`;
 else if(S.state==='error')return `<div class="alert err">Couldn\u2019t load campaigns. Check your connection and reload.</div>`;
 else if(S.state==='empty')return `<div class="card empty"><b>No campaigns yet</b><br>Create your first email campaign to see approval status here.</div>`;
 else body='<tbody>'+Object.values(C).map(c=>{
  const ch=chipFor(c);const dec=c.appr==='declined';
  const isNewChip=dec&&S.chip==='new';
  const sendTip=dec?'Declined. Undo the decline before sending.':'Send campaign';
  const stl=c.st==='scheduled'?'Scheduled':'Draft';
  return `<tr><td><div class="nm">${esc(c.name)}</div><div class="sub">${esc(c.subject)}</div></td><td><span class="mc def">${stl}</span></td><td>${esc(c.aud)}</td>
  <td><span class="${isNewChip?'new':''}" style="display:inline-block"><span class="mc ${ch.cls}" title="${esc(ch.tip)}">${ch.l}</span>${ch.cap?`<span class="cap">${esc(ch.cap)}</span>`:''}</span></td>
  <td class="c">0</td><td class="c">0</td><td class="c">0</td><td>Dec 1, 2026</td>
  <td class="r"><div class="acts"><button class="ib" title="Edit">\u270e</button><button class="ib" title="Send test email">\u2697</button><button class="ib ${dec?'':''}" ${dec?'disabled':''} title="${sendTip}">\u27a4</button>${c.appr==='notsent'||c.appr==='failed'?'':`<button class="ib" title="Manage approval email" data-act="open" data-id="${c.id}">\u2709</button>`}<button class="ib red" title="Delete">\ud83d\uddd1</button></div></td></tr>`}).join('')+'</tbody>';
 return `<div class="card tw"><table><thead><tr><th>Campaign</th><th>Status</th><th>Recipients</th><th>Approval</th><th class="c">Sent</th><th class="c">Opens</th><th class="c">Clicks</th><th>Created</th><th class="r">Actions</th></tr></thead>${body}</table></div>
 <p class="pn">Click the envelope icon on a row to open <b>Manage approval email</b>. Hover a chip for its tooltip. A dashed outline marks what is new in this proposal. The Send arrow on a declined row is disabled (proposed; today the send-now path doesn\u2019t check for a decline).</p>`;
}
function listPage(){return `<div class="main"><div class="pagehead"><div><h1>Email Campaigns</h1><p>Campaigns, approval status and sending.</p></div><button class="btn">Create campaign</button></div>${listView()}</div>${S.dlg?dialog():''}${S.toast?`<div class="snack">${esc(S.toast)}</div>`:''}`}
/* ---------- dialog (mirrors the staging dialog built in #909) ---------- */
function histRows(c){return c.hist.map(h=>`<div class="h"><span>${h.t}</span><span class="mc ${h.k.startsWith('Auto')?'o-warning':'o-def'}">${h.k}</span></div>`).join('')||'<div class="sub" style="margin-bottom:16px">No approval email sent yet</div>'}
function dialog(){
 const c=c1;const dec=c.appr==='declined',appr=c.appr==='approved',staff=S.as==='staff';
 const status=dec?`<span class="mc o-error">Declined</span>`:appr?`<span class="mc o-success">Approved</span>`:`<span class="mc o-warning">Pending approval</span>`;
 let inner;
 if(S.state==='loading')inner=`<div class="skel" style="height:18px;margin:14px 0"></div><div class="skel" style="height:80px;margin:14px 0"></div><div class="skel" style="height:120px"></div>`;
 else inner=`${S.state==='error'&&!S.mark?`<div class="alert err">Couldn\u2019t load approval details. Some information may be missing.</div>`:''}
  ${dec?`<div class="alert dec"><b>This approval request has been declined.</b> All reminder emails have been stopped.${c.note?' Reason: '+esc(c.note):''}</div>`:''}
  <div style="margin:10px 0 16px"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:4px">${status}<span class="sub">Last sent 2h ago</span></div>
   ${dec?`<div style="font-weight:600;font-size:14px;margin-bottom:2px">Declined by ${esc(c.byLine)} \u00b7 ${c.at}</div>`:''}<div class="sub">Opens ${c.opens} \u00b7 Clicks ${c.clicks}</div></div>
  <div class="sl">Next send to</div><div class="chips"><span class="pill">${esc(c.to)}</span></div>
  <div class="acc"><span>Customize before send</span><span>\u25be</span></div>
  <div class="sl">Send history</div><div class="hist">${histRows(c)}</div>
  ${appr?'':`<div class="box"><div class="row" style="flex-wrap:nowrap"><div><h4>Automatic reminders</h4><p>${dec?'Reminders stopped because this request was declined':'At 1, 3, 7, and 14 days if not approved.'}</p>${S.undone&&!dec?'<p style="margin-top:6px">Reminders are off. Turn them back on if this request should be reminded again.</p>':''}</div><div class="sw ${dec||S.undone?'':'on'}" style="opacity:${dec?.5:1}"></div></div></div>`}
  ${!dec&&!appr&&staff&&!S.mark?`<p class="sub" style="margin:10px 0 0">Admins can decline on the advisor\u2019s behalf. Declining stops all reminders.</p>`:''}
  ${S.mark&&staff&&!dec?`<div class="box" style="border:1px solid #c62828;background:#fff;margin-top:14px"><h4>Decline this approval request?</h4><p>The request will be marked declined, and automatic reminders will be turned off. No further reminder emails will be sent.</p>
   <label class="lbl">Reason (optional)</label><textarea class="ta" id="mn" placeholder="Add a note for the audit log">${esc(S.note)}</textarea>
   ${S.err?`<div class="alert err" style="margin:10px 0 0">${esc(S.err)}</div>`:''}
   <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="mb" data-act="mark-x" ${S.saving?'disabled':''}>Cancel</button><button class="mb olr" data-act="mark-ok" ${S.saving?'disabled':''}>${S.saving?'Saving\u2026':'Decline request'}</button></div></div>`:''}`;
 let foot;
 if(dec)foot=`<button class="mb" data-act="close">Close</button>${staff?`<button class="mb" data-act="undo">Undo decline</button>`:''}`;
 else if(S.mark&&staff)foot=`<button class="mb" data-act="close">Close</button>`;
 else foot=`${staff&&!appr?`<button class="mb olr" style="margin-right:auto" data-act="mark">Decline request</button>`:''}<button class="mb" data-act="close">Close</button><button class="mb pri" ${appr?'disabled':''}>\u27a4 Resend now</button>`;
 return `<div class="ov" data-act="bg"><div class="dlg"><div class="dt">Approval email</div><div class="ds">${esc(c.subject)}</div><div class="db">${inner}</div><div class="df">${foot}</div></div></div>`;
}
/* ---------- emails ---------- */
function emailPage(rem){
 const sub=(rem?'[Reminder - Newsletter Approval] ':'[Newsletter Approval] ')+'December market update';
 const hdr=rem?'Reminder: an email campaign is ready for your approval':'An email campaign is ready for your approval';
 const L=(k)=>href({v:'landing',link:k,ls:'confirm',cs:'pending'});
 const actions=D.btns
  ?`<p style="margin:0 0 8px"><a href="${L('approve')}" style="display:inline-block;background:#1f7a4d;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:700;margin:0 8px 8px 0">Review &amp; approve</a><span class="new" style="display:inline-block;border-radius:10px;padding:2px"><a href="${L('decline')}" style="display:inline-block;background:#fff;color:#8a2020;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:700;border:2px solid #c9a0a0">Don\u2019t approve</a></span></p>`
  :`<p style="margin:0 0 8px"><a href="${L('approve')}" style="display:inline-block;background:#1f7a4d;color:#fff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:700;margin-right:14px">Review &amp; approve</a><span class="new" style="padding:4px 6px;display:inline-block"><a href="${L('decline')}">Don\u2019t approve</a></span></p>`;
 const note=`<span class="ph" title="Proposed copy to confirm. Today: Opens a page where you click Approve to finish. Nothing is approved until then.">Both links open a page where you click a button to finish. Nothing is approved or declined until then.</span>`;
 const what=DIR==='C'
  ?[['Review &amp; approve','Landing page with Approve campaign and Don\u2019t approve buttons (as today)','No. Only the Approve button (POST) approves.'],['Don\u2019t approve','Its own decline-only page: reason box and one Don\u2019t approve button. No Approve button on it.','No. Only that Don\u2019t approve button (POST) declines.']]
  :[['Review &amp; approve','Landing page with Approve campaign and Don\u2019t approve buttons (as today)','No. Only the Approve button (POST) approves.'],['Don\u2019t approve','Same landing page, optional note box already open','No. Only the Don\u2019t approve button (POST) declines.']];
 return `<div class="main"><div class="pagehead"><div><h1>${rem?'Reminder email (Day 3)':'Approval email'}</h1><p>What the advisor receives. Both links only open a page; nothing changes until a button on that page is clicked.</p></div><button class="btn" data-act="scan">Simulate a link scanner</button></div>
 ${S.scanner?`<div class="alert info">Scanner fetched both links (GET). The campaign is still <b>Pending approval</b>. Nothing was recorded and no token was used.</div>`:''}
 <div class="ewrap"><div class="eframe"><div class="ehead"><div><b>From</b>Your Firm Name Approvals &lt;approvals@example.com&gt;</div><div><b>To</b>jane@example-advisor.ca</div><div><b>Subject</b>${esc(sub)}</div><div><b>Date</b>${rem?'Dec 4, 2026, 9:00 AM':'Dec 1, 2026, 9:00 AM'}</div></div>
 <div class="ebody"><div class="eb"><div class="h">${hdr}</div><div class="p"><p>Hi Jane, please review and approve before it sends.</p><p class="ws"><strong>This campaign will send as</strong> Your Firm Name &lt;news@example-advisor.ca&gt; when approved and sent to subscribers.</p>
 <table role="presentation" style="margin:0 0 14px;font-size:15px;border-collapse:collapse"><tr><td style="padding:3px 12px 3px 0;color:#666">Campaign</td><td><strong>December market update</strong></td></tr><tr><td style="padding:3px 12px 3px 0;color:#666">Subject</td><td>December market update</td></tr><tr><td style="padding:3px 12px 3px 0;color:#666">To</td><td><strong>All subscribers</strong></td></tr><tr><td style="padding:3px 12px 3px 0;color:#666">Recipients</td><td>412</td></tr><tr><td style="padding:3px 12px 3px 0;color:#666">Sends</td><td>Dec 8, 2026, 9:00 AM</td></tr></table>
 ${actions}<p style="margin:0 0 12px;color:#555;font-size:14px">${note}</p><p style="margin:0;color:#666;font-size:13px">This link expires in 30 days and works once.</p></div></div><hr style="border:0;border-top:1px solid #e0e0e0;margin:0 0 20px">
 <div class="camp"><h2>December market update</h2><p>Hello {{first_name}},</p><p>Markets ended November on a steady note. Here is what we are watching this month and a few year-end planning reminders.</p><p><b>1. Year-end contributions.</b> Review your registered plan room before the deadline.</p><p><b>2. Rebalancing.</b> A short note on keeping your mix on target.</p><div class="efoot">Your Firm Name \u00b7 123 Example Street, Example City<br>Unsubscribe</div></div></div></div>
 <div class="side"><h3>What the two links do</h3><p class="pn">Mock note, not part of the email.</p><table><thead><tr><th>Link</th><th>Opens</th><th>Writes?</th></tr></thead><tbody>${what.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
 <p style="font-size:13px;margin-top:12px">Both links carry the same per-recipient, single-use token that the approve link uses today (<code>api/ses/campaign-approval/&lt;id&gt;?advisorId=\u2026&amp;token=\u2026&amp;from=email</code>, plus <code>&amp;intent=decline</code> on the second). Whichever button is pressed uses the token.</p>
 <h3 style="margin-top:14px">Reminders</h3><p style="font-size:13px;margin:0">The first email and every reminder (1, 3, 7, 14 days) carry both links. After a decline or an approval, no more reminders go out.</p></div></div></div>`;
}
/* ---------- link pages (mirror imports/utils/emailActionConfirmPages.js) ---------- */
function summary(){return `<dl class="summary"><dt>Subject</dt><dd>December market update</dd><dt>From</dt><dd>Your Firm Name \u00b7 news@example-advisor.ca</dd><dt>To</dt><dd>All subscribers</dd><dt>Recipients</dt><dd>412 recipients</dd><dt>Sends</dt><dd>Dec 8, 2026, 9:00 AM</dd></dl>`}
function preview(){return `<details class="preview" id="pv" open><summary class="ph2"><span>Preview of what you\u2019re approving</span><span>Hide</span></summary><div class="pb camp"><h2>December market update</h2><p>Hello John Sample,</p><p>Markets ended November on a steady note. Here is what we are watching this month and a few year-end planning reminders.</p><p><b>1. Year-end contributions.</b> Review your registered plan room before the deadline.</p></div></details><p class="foot">Preview only. Viewing changes nothing.</p>`}
function landing(){
 const c=c1;let st=S.ls;let main='';
 if(st==='confirm'&&c.appr==='declined')st='old-declined';
 const undoBlock=`<div class="chg"><b>Changed your mind?</b><p style="margin:6px 0 12px" class="foot"><span class="ph" title="New copy to confirm">You can still approve until the campaign has been sent. Nothing happens until you click.</span></p><button class="b ap" data-act="approve-ok">Approve campaign</button></div>`;
 if(st==='confirm'&&D.declinePage&&S.link==='decline'){
  main=`<h1>Don\u2019t approve \u201cDecember market update\u201d?</h1><p class="lede" style="margin:0 0 14px"><span class="ph" title="New copy to confirm">This campaign won\u2019t send. We\u2019ll let our team know. Nothing happens until you click the button.</span></p>
  <label for="rs" style="font-weight:600;font-size:14px">Optional note</label><textarea id="rs" placeholder="Optional note"></textarea>
  <div class="actions" style="margin-top:14px"><button class="b dg big" data-act="decline-ok">Don\u2019t approve</button></div>
  <p class="foot" style="margin:4px 0 14px">Not what you meant? <a href="${href({link:'approve'})}">Review and approve instead</a></p>${summary()}${preview()}`;
 }else if(st==='confirm'){
  const dc=S.link==='decline';
  main=`<div class="bn">One more step: click ${dc?'Don\u2019t approve':'Approve campaign'} to finish.</div><h1>Approve \u201cDecember market update\u201d?</h1>
  <div class="actions"><button class="b ap big" data-act="approve-ok">Approve campaign</button><button class="b gh" data-act="dtoggle">Don\u2019t approve</button></div>
  <form class="note ${S.noteOpen?'open':''}" id="nf" onsubmit="return false"><label for="rs">Optional note</label><textarea id="rs" placeholder="Optional note"></textarea><div class="actions"><button class="b dg" data-act="decline-ok">Don\u2019t approve</button></div></form>
  <p class="lede">Nothing happens until you click a button. Approving as jane@example-advisor.ca. <a href="#pv">See the preview \u2193</a></p>${summary()}${preview()}`;
 }else if(st==='declined-now'){
  main=`<div class="status"><h1>Not approved</h1><p>This campaign won\u2019t send. We\u2019ve let our team know${S.hadNote?', with your note':''}.</p>${D.advisorUndo?undoBlock:''}</div>`;
 }else if(st==='approved-now'){
  main=`<div class="status"><h1 class="ok">Campaign approved</h1><p>Approved by jane@example-advisor.ca. It sends Dec 8, 2026, 9:00 AM to 412 recipients.</p></div>`;
 }else if(st==='old-declined'){
  const by=c.appr==='declined'?who(c):'you';const at=c.appr==='declined'?c.at:'Dec 4, 2026, 10:02 AM';
  main=`<div class="status"><h1>Not approved</h1><p><span class="ph" title="New copy to confirm. Today this page only says: This campaign won\u2019t send. We\u2019ve let our team know.">This campaign was marked not approved on ${at} by ${by}. It won\u2019t send.</span>${D.advisorUndo?'':` <span class="ph" title="New copy to confirm">If that\u2019s not right, reply to the approval email.</span>`}</p>${D.advisorUndo?undoBlock:''}</div>`;
 }else if(st==='decline-after-approve'){
  main=`<div class="status"><h1 class="ok">Already approved</h1><p><span class="ph" title="New copy to confirm">Approved by jane@example-advisor.ca on Dec 3, 2026, 2:14 PM. It\u2019s too late to decline from this link. Reply to the approval email and our team will help.</span></p></div>`;
 }else if(st==='used'){
  main=`<div class="status"><h1>This link was already used</h1><p><span class="ph" title="New copy to confirm. Today this page wrongly says: Already approved.">Nothing changed on this campaign. Check the latest approval email for a current link, or reply to it.</span></p></div>`;
 }else if(st==='expired'){
  main=`<div class="status"><h1>This link has expired</h1><p>Approval links work for 30 days and only once. Nothing was approved.</p><p><a class="btn" href="#" style="display:inline-block;text-decoration:none">Sign in to approve in the app</a></p></div>`;
 }else if(st==='error'){
  main=`<div class="status"><h1 class="warn">Nothing was recorded</h1><p>We couldn\u2019t save your choice. Try again, or sign in to approve in the app.</p><p><button class="b gh" data-act="retry">Try again</button></p></div>`;
 }else if(st==='sent'){
  main=`<div class="status"><h1>Already sent</h1><p>This campaign was already sent. Nothing new will go out.</p></div>`;
 }
 const sticky=st==='confirm'&&!(D.declinePage&&S.link==='decline')?`<div class="sticky"><button class="b ap" data-act="approve-ok">Approve campaign</button><button class="b gh" data-act="dtoggle">Don\u2019t approve</button></div>`:'';
 return `<div class="main" style="max-width:860px"><p class="pn">This is the page the advisor sees when they click a link in the email. It is a plain page with no app navigation, no product branding and no product links.</p><div class="lp"><div class="wrap">${main}<p class="foot">Opening this page changes nothing. Only your click does.</p></div>${sticky}</div></div>`;
}
function render(){
 let h=bar();
 if(S.v==='list')h+=listPage();else if(S.v==='email')h+=emailPage(false);else if(S.v==='reminder')h+=emailPage(true);else h+=landing();
 document.getElementById('root').innerHTML=h;
 const ov=document.querySelector('.ov');if(ov){const m=document.querySelector('.mockbar'),b=document.querySelector('.banner');ov.style.top=(m.offsetHeight+b.offsetHeight)+'px';}
}
function toast(m){S.toast=m;render();setTimeout(()=>{S.toast='';render()},2600)}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
 if(a==='bg'){if(e.target!==t)return;S.dlg=false;return render()}
 if(a==='open'){S.dlg=true;S.mark=false;S.err='';S.undone=false;return render()}
 if(a==='close'){S.dlg=false;S.mark=false;return render()}
 if(a==='mark'){S.mark=true;return render()}
 if(a==='mark-x'){S.mark=false;S.err='';return render()}
 if(a==='mark-ok'){const n=document.getElementById('mn');S.note=n?n.value:'';S.saving=true;S.err='';render();
  setTimeout(()=>{S.saving=false;
   if(S.state==='error'){S.err='Could not decline this request. Nothing was changed.';return render()}
   c1.appr='declined';c1.by='staff';c1.byLine='Support Staff (admin)';c1.via='Approval email dialog';c1.at=NOW;c1.note=S.note.trim();S.mark=false;S.note='';render();toast('Approval request declined. Reminders are off.')},700);return}
 if(a==='undo'){c1.appr='pending';c1.note='';S.undone=true;render();toast('Decline undone. Reminders stay off until you turn them back on.');return}
 if(a==='scan'){S.scanner=true;return render()}
 if(a==='dtoggle'){S.noteOpen=!S.noteOpen;const nf=document.getElementById('nf');if(nf)nf.classList.toggle('open',S.noteOpen);return}
 if(a==='decline-ok'){const r=document.getElementById('rs');S.hadNote=!!(r&&r.value.trim());c1.appr='declined';c1.by='advisor';c1.byLine='the advisor';c1.via='email link';c1.at=NOW;c1.note=r?r.value.trim():'';S.ls='declined-now';return render()}
 if(a==='approve-ok'){c1.appr='approved';S.ls='approved-now';return render()}
 if(a==='retry'){S.ls='confirm';return render()}
});
render();
})();
