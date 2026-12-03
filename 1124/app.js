(function(){
const DIR = window.DIR || 'A';
const P = new URLSearchParams(location.search);
const S = {
  role: P.get('role')==='advisor' ? 'advisor' : 'admin',
  v: P.get('v') || 'log',
  state: P.get('state') || 'normal',
  open: P.get('open') || '',
  tab: P.get('tab') || 'rcpt',
  q: P.get('q') || '',
  qtab: P.get('qtab') || (DIR==='B' ? 'confirm' : 'needs'),
  em: P.get('em') || '',
  search:'', fstatus:'', ftype:'', qsearch:''
};
if (P.has('phone')) document.body.classList.add('phone');
const DEC = {approved:'Approved', changes:'Changes Requested', declined:'Declined', awaiting:'Awaiting', ambiguous:'Unclear'};
const $ = (s,el)=> (el||document).querySelector(s);
const esc = s => String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ph = (t,why) => `<span class="ph" title="Placeholder copy, to be confirmed: ${esc(why||'wording not approved')}">${t}</span>`;
const chip = (d,extra) => `<span class="chip ${d==='changes'?'changes':d}">${DEC[d]||d}${extra||''}</span>`;

/* ---------- data (generic fixtures) ---------- */
const CONTACT = {name:'Your Dealer Compliance', email:'compliance@example.com'};
const RILEY = {name:'Riley Reviewer', email:'riley@example.com'};
const emails = {
 e1:{id:'e1', fromName:CONTACT.name, from:CONTACT.email, to:'compliance@example.com', at:'Dec 2, 2026, 11:47 AM PT', subject:'Re: Compliance: Spring TFSA checklist [ADVjane01-HTML-q8f3a]',
   body:'Hello Jane,\n\n<span class="hl">Approved</span> for publication as written. Please keep the disclaimer in the footer.\n\nYour Dealer Compliance<span class="q">On Dec 2, 2026 at 9:14 AM, Your Firm Name Compliance wrote:\n&gt; Please review the attached post for Jane Advisor.</span>',
   atts:[{n:'Spring-TFSA-checklist-approved.pdf',size:'184 KB',st:'stored'}], by:'Tracking ID in subject', msgId:'&lt;msg-20441@mail.example.com&gt;', read:{d:'approved',c:99,why:'Contains “Approved” and no change request'}, auto:true},
 e2:{id:'e2', fromName:RILEY.name, from:RILEY.email, to:'compliance@example.com', at:'Dec 1, 2026, 1:05 PM PT', subject:'Re: Compliance: November money update [ADVjane01-SES-c41d9]',
   body:'Hi Jane,\n\nThanks for sending this over. <span class="hl">Please change the second paragraph</span> before it goes out: the RRSP deadline wording needs to match the dealer template. Marked-up copy attached.\n\nRiley',
   atts:[{n:'Marked-up-copy.pdf',size:'312 KB',st:'stored'}], by:'Tracking ID in subject', msgId:'&lt;msg-20398@mail.example.com&gt;', read:{d:'changes',c:97,why:'Contains a change request (“please change”)'}, auto:true},
 e3:{id:'e3', fromName:CONTACT.name, from:CONTACT.email, to:'compliance@example.com', at:'Dec 2, 2026, 9:20 AM PT', subject:'Re: Compliance: Retirement income guide (PDF) [ADVjohn01-UPL-r72k1]',
   body:'Hello John,\n\nSee attached for our notes. We <span class="hl">cannot approve</span> this version. We will review again once the performance table is removed.\n\n&gt; Earlier draft: “Approved pending minor edits”\n\nYour Dealer Compliance',
   atts:[], mentionsAtt:true, by:'Tracking ID in subject', msgId:'&lt;msg-20431@mail.example.com&gt;', read:{d:'approved',c:93,why:'Matched “Approved” in an earlier quoted line, not the new reply'}, auto:true},
 e5:{id:'e5', fromName:CONTACT.name, from:CONTACT.email, to:'compliance@example.com', at:'Dec 3, 2026, 8:41 AM PT', subject:'Re: Compliance: Market update: December [ADVjohn01-HTML-m3c9d]',
   body:'Hello John,\n\n<span class="hl">Approved.</span> Signed copy attached.\n\nYour Dealer Compliance',
   atts:[{n:'Signed-approval-scan.pdf',size:'28.4 MB',st:'large'}], by:'Tracking ID in subject', msgId:'&lt;msg-20502@mail.example.com&gt;', read:{d:'approved',c:98,why:'Contains “Approved.”'}, auto:true}
};
const LOG = [
 {id:'L-1046',name:'Market update: December',type:'Website post',adv:'John Sample',sent:'Dec 2, 2026, 4:30 PM PT',tag:'[ADVjohn01-HTML-m3c9d]',rc:[{...CONTACT,role:'Dealer compliance',d:'approved',at:'Dec 3, 2026, 8:41 AM PT',src:'email',em:'e5'}],tl:[
   ['Dec 2, 4:30 PM','Sent to 1 compliance contact','sys'],['Dec 3, 8:41 AM','Email captured from compliance@example.com','sys'],['Dec 3, 8:41 AM','Matched by tracking ID in subject','sys'],['Dec 3, 8:41 AM','Read as Approved (98%) and recorded automatically','sys'],['Dec 3, 8:41 AM','Attachment not stored: 28.4 MB is over the size limit','sys']]},
 {id:'L-1045',name:'Year-end planning',type:'Email campaign',adv:'Jane Advisor',sent:'Dec 3, 2026, 7:50 AM PT',tag:'[ADVjane01-SES-y5n2b]',rc:[{...CONTACT,role:'Dealer compliance',d:'awaiting'}],tl:[['Dec 3, 7:50 AM','Sent to 1 compliance contact','sys']]},
 {id:'L-1044',name:'RRSP deadline reminder',type:'Website post',adv:'John Sample',sent:'Dec 2, 2026, 3:02 PM PT',tag:'[ADVjohn01-HTML-w9p4e]',rc:[{...CONTACT,role:'Dealer compliance',d:'awaiting'}],tl:[['Dec 2, 3:02 PM','Sent to 1 compliance contact','sys']]},
 {id:'L-1043',name:'Retirement income guide (PDF)',type:'Advisor content',adv:'John Sample',sent:'Dec 1, 2026, 4:12 PM PT',tag:'[ADVjohn01-UPL-r72k1]',rc:[{...CONTACT,role:'Dealer compliance',d:'declined',at:'Dec 2, 2026, 9:20 AM PT',src:'email',em:'e3',fixed:true}],tl:[
   ['Dec 1, 4:12 PM','Sent to 1 compliance contact','sys'],['Dec 2, 9:20 AM','Email captured from compliance@example.com','sys'],['Dec 2, 9:20 AM','Matched by tracking ID in subject','sys'],['Dec 2, 9:20 AM','Read as Approved (93%) from a quoted earlier line and recorded automatically','sys'],['Dec 2, 10:05 AM','Corrected by Pat Admin: Approved → Declined. Reason: “Reply says ‘cannot approve’; the Approved line was quoted text.” Original reading kept.','fix']]},
 {id:'L-1042',name:'November money update',type:'Email campaign',adv:'Jane Advisor',sent:'Dec 1, 2026, 9:14 AM PT',tag:'[ADVjane01-SES-c41d9]',rc:[{...RILEY,role:'Dealer compliance',d:'changes',at:'Dec 1, 2026, 1:05 PM PT',src:'email',em:'e2'},{...CONTACT,role:'Dealer compliance',d:'awaiting'}],tl:[
   ['Dec 1, 9:14 AM','Sent to 2 compliance contacts','sys'],['Dec 1, 1:05 PM','Email captured from riley@example.com','sys'],['Dec 1, 1:05 PM','Matched by tracking ID in subject','sys'],['Dec 1, 1:05 PM','Read as Changes Requested (97%) and recorded automatically','sys']]},
 {id:'L-1041',name:'Spring TFSA checklist',type:'Website post',adv:'Jane Advisor',sent:'Dec 2, 2026, 9:14 AM PT',tag:'[ADVjane01-HTML-q8f3a]',rc:[{...CONTACT,role:'Dealer compliance',d:'approved',at:'Dec 2, 2026, 11:47 AM PT',src:'email',em:'e1'},{...RILEY,role:'Dealer compliance',d:'approved',at:'Dec 2, 2026, 2:10 PM PT',src:'link'}],tl:[
   ['Dec 2, 9:14 AM','Sent to 2 compliance contacts','sys'],['Dec 2, 11:47 AM','Email captured from compliance@example.com','sys'],['Dec 2, 11:47 AM','Matched by tracking ID in subject','sys'],['Dec 2, 11:47 AM','Read as Approved (99%) and recorded automatically','sys'],['Dec 2, 2:10 PM','Riley Reviewer approved on the review page','sys']]}
];
const byId = id => LOG.find(l=>l.id===id);
if (DIR==='B'){ // every capture waits for confirmation
  const l=byId('L-1046'); l.rc[0].d='awaiting'; l.rc[0].pending='q5'; l.rc[0].at=''; l.tl=[['Dec 2, 4:30 PM','Sent to 1 compliance contact','sys'],['Dec 3, 8:41 AM','Email captured; waiting for staff to confirm the match','sys']];
}
const QI = {
 q1:{id:'q1',em:{id:'q1',fromName:CONTACT.name,from:CONTACT.email,to:'compliance@example.com',at:'Dec 3, 2026, 9:02 AM PT',subject:'Re: Compliance: RRSP deadline reminder',body:'Hi John,\n\n<span class="hl">Approved.</span> Thanks.\n\nYour Dealer Compliance',atts:[],msgId:'&lt;msg-20517@mail.example.com&gt;'},
   flags:['No tracking ID'],read:{d:'approved',c:96,why:'Contains “Approved.” and no change request'},
   why:{A:'No tracking ID in the subject and no reply thread found.',B:'No tracking ID in the subject and no reply thread found.',C:'Sent to the shared inbox, not to a submission reply address.'},
   sug:[{rec:'L-1044',pct:92,why:'Title in subject · sender is a listed compliance contact for John Sample · only open submission with this title'},{rec:'L-1045',pct:18,why:'Same sender · different title'}], status:'open'},
 q2:{id:'q2',em:{id:'q2',fromName:'Jane Advisor',from:'jane@example-advisor.ca',to:'compliance-log@example.com',at:'Dec 3, 2026, 10:18 AM PT',subject:'Fwd: Re: November money update',body:'Forwarding the reply I got from my compliance desk.\n\n<span class="q">---------- Forwarded message ----------\nFrom: Your Dealer Compliance &lt;compliance@example.com&gt;\n<span class="hl">Looks fine to me, but please double check the disclaimer before sending.</span></span>',atts:[{n:'Dealer-reply.pdf',size:'96 KB',st:'stored'}],msgId:'&lt;msg-20533@mail.example-advisor.ca&gt;'},
   flags:['Forwarded by advisor','Decision unclear'],read:{d:'ambiguous',c:41,why:'Mixed wording (“looks fine” and “double check”). Not guessed.'},
   why:{A:'Forwarded email: the tracking ID is not in the subject.',B:'Forwarded email: the tracking ID is not in the subject.',C:'Forwarded to the shared inbox instead of Jane Advisor’s own forwarding address.'},
   sug:[{rec:'L-1042',pct:88,why:'Forwarded by Jane Advisor · title in quoted text · Your Dealer Compliance has not replied yet on this submission',rcpt:CONTACT.email},{rec:'L-1045',pct:22,why:'Same advisor · different title'}], needsDecision:true, status:'open'},
 q3:{id:'q3',em:{id:'q3',fromName:'Unknown Sender',from:'someone@example.org',to:'compliance@example.com',at:'Dec 3, 2026, 11:05 AM PT',subject:'Re: Compliance: Spring TFSA checklist [ADVjane01-HTML-q8f3a]',body:'<span class="hl">Approved.</span>\n\nSent from my phone',atts:[],msgId:'&lt;msg-20541@mail.example.org&gt;'},
   flags:['Unknown sender'],read:{d:'approved',c:90,why:'Contains “Approved.”'},
   why:{A:'Tracking ID matches, but the sender is not a listed compliance contact for this submission.',B:'Tracking ID matches, but the sender is not a listed compliance contact for this submission.',C:'Reply address token matches, but the sender is not a listed compliance contact.'},
   unknownSender:true, sug:[{rec:'L-1041',pct:74,why:'Tracking ID matches · sender is not one of the 2 listed contacts'}], status:'open'},
 q5:{id:'q5',em:emails.e5,flags:['Attachment over size limit'],read:emails.e5.read,confirm:true,
   why:{B:'Matched by tracking ID (99%). Waiting for staff to confirm.'},sug:[{rec:'L-1046',pct:99,why:'Tracking ID in subject · sender is the listed compliance contact'}],status:'open'},
 q4:{id:'q4',em:{id:'q4',fromName:RILEY.name,from:RILEY.email,to:'compliance@example.com',at:'Dec 1, 2026, 1:06 PM PT',subject:'Re: Compliance: November money update [ADVjane01-SES-c41d9]',body:'(Same message as the one captured Dec 1, 1:05 PM)',atts:[],msgId:'&lt;msg-20398@mail.example.com&gt;'},
   flags:['Duplicate'],read:null,why:{A:'Same Message-ID as an email already saved on L-1042.',B:'Same Message-ID as an email already saved on L-1042.',C:'Same Message-ID as an email already saved on L-1042.'},sug:[],status:'dup',dupOf:'L-1042'},
 q7:{id:'q7',em:{id:'q7',fromName:'Mail System',from:'noreply@example.org',to:'compliance@example.com',at:'Dec 2, 2026, 5:00 PM PT',subject:'Automatic reply: Out of office',body:'I am out of the office until Dec 8.',atts:[],msgId:'&lt;msg-20466@mail.example.org&gt;'},
   flags:['Auto-reply'],read:null,why:{A:'Looks like an automatic reply.',B:'Looks like an automatic reply.',C:'Looks like an automatic reply.'},sug:[],status:'dismissed',dismissedBy:'Pat Admin, Dec 2, 5:12 PM PT'}
};
if (DIR!=='B'){ delete QI.q5; } else { QI.q1.confirm=true; byId('L-1044').rc[0].pending='q1'; }
const linkedLog = []; // {qid, rec}

/* ---------- helpers ---------- */
function rollup(l){ const ds=l.rc.filter(r=>!r.unlisted).map(r=>r.d); if(ds.includes('declined'))return 'declined'; if(ds.includes('changes'))return 'changes'; if(ds.length && ds.every(d=>d==='approved'))return 'approved'; return 'awaiting'; }
function visibleLog(){ let r = LOG.slice(); if(S.role==='advisor') r=r.filter(l=>l.adv==='Jane Advisor'); return r; }
function pendingFor(l){ return l.rc.some(r=>r.pending); }
function statusChip(l){
  if(pendingFor(l)) return S.role==='admin' ? `<span class="chip review">Reply received · to confirm</span>` : `<span class="chip review">${ph('Reply received · being checked','advisor wording for unconfirmed reply (B)')}</span>`;
  return chip(rollup(l));
}
function emailCount(l){ return l.rc.filter(r=>r.em && !r.pending).length; }
function openQ(){ return Object.values(QI).filter(q=>q.status==='open'&&!q.confirm); }
function confirmQ(){ return Object.values(QI).filter(q=>q.status==='open'&&q.confirm); }
function toast(msg, undo){ const t=$('#toast'); t.innerHTML=`<span>${msg}</span>`+(undo?`<button id="undo">Undo</button>`:''); t.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove('show'),6000); if(undo) $('#undo').onclick=()=>{undo();t.classList.remove('show');}; }
function setUrl(){ const p=new URLSearchParams(); if(S.role!=='admin')p.set('role',S.role); if(S.v!=='log')p.set('v',S.v); if(S.state!=='normal')p.set('state',S.state); if(S.open)p.set('open',S.open); if(S.open&&S.tab!=='rcpt')p.set('tab',S.tab); if(S.q)p.set('q',S.q); if(P.has('phone'))p.set('phone','1'); history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')); }

/* ---------- shell ---------- */
function shell(){
  const adm = S.role==='admin';
  const nq = DIR==='B' ? confirmQ().length+openQ().length : openQ().length;
  document.body.classList.toggle('drawer-open', !!S.open);
  $('#root').innerHTML = `
  <div class="mockbar">
    <a class="b" href="./">← #1124 hub</a>
    <span class="grp"><span class="lab">View as</span>
      <button data-role="admin" class="${adm?'on':''}">FTT admin</button><button data-role="advisor" class="${!adm?'on':''}">Advisor (Jane Advisor)</button></span>
    <span class="grp"><span class="lab">State</span>
      ${['normal','loading','empty','error'].map(s=>`<button data-state="${s}" class="${S.state===s?'on':''}">${s}</button>`).join('')}</span>
    <span class="sp"></span><span class="muted">Direction ${DIR}: ${{A:'Auto-match + unmatched inbox',B:'Confirm every capture',C:'Reply address per submission'}[DIR]}</span>
  </div>
  <div class="banner">Proposal mockup, not on the live site. Example data only. Nothing is sent. Dashed amber text is placeholder copy that still needs approval.</div>
  <button class="menu" id="menuBtn">☰ Menu</button>
  <div class="app">
    <aside class="side">
      <div class="brand"><span class="logo">Y</span><span class="txt">Your Firm Name</span></div>
      <nav class="nav">
        ${adm?`<div class="sec">Admin</div>
        <button data-v="log" class="${S.v==='log'?'on':''}"><span class="ic">▤</span><span class="txt">Compliance Log</span></button>
        <button data-v="queue" class="${S.v==='queue'?'on':''}"><span class="ic">✉</span><span class="txt">${DIR==='B'?'Capture review':'Unmatched emails'}</span>${nq?`<span class="badge">${nq}</span>`:''}</button>
        ${DIR==='C'?`<button data-v="addr" class="${S.v==='addr'?'on':''}"><span class="ic">@</span><span class="txt">Approval addresses</span></button>`:''}
        <button data-x="1"><span class="ic">⚙</span><span class="txt">Other admin pages</span></button>`
        :`<button data-x="1"><span class="ic">⌂</span><span class="txt">Home</span></button>
        <button data-x="1"><span class="ic">▣</span><span class="txt">Content Library</span></button>
        <button data-x="1"><span class="ic">✉</span><span class="txt">Email Campaigns</span></button>
        <button data-v="log" class="on"><span class="ic">✓</span><span class="txt">Compliance</span></button>`}
      </nav>
      <div class="sp"></div>
      <button class="collapse" id="collapse" title="Collapse sidebar">◀ <span class="txt">Collapse</span></button>
      <div class="who"><span class="av">${adm?'PA':'JA'}</span><span class="txt">${adm?'Pat Admin<br><span class="muted small">FTT staff</span>':'Jane Advisor<br><span class="muted small">Advisor</span>'}</span></div>
    </aside>
    <main class="main" id="main"></main>
  </div>
  <div class="drawer-bg" id="dbg"></div><aside class="drawer" id="drawer"></aside>
  <div class="modal-bg" id="modal"></div><div class="toast" id="toast"></div>`;
  $('#dbg').onclick=closeDrawer;
  document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{S.role=b.dataset.role; if(S.role==='advisor'&&S.v!=='log')S.v='log'; S.open=''; render();});
  document.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{S.state=b.dataset.state; render();});
  document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{S.v=b.dataset.v; S.open=''; S.q=''; document.body.classList.remove('menu-open'); render();});
  document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>toast('Mock: this page is not part of #1124.'));
  $('#menuBtn').onclick=()=>document.body.classList.toggle('menu-open');
  $('#collapse').onclick=()=>document.body.classList.toggle('collapsed');
}
function render(){ shell(); const m=$('#main'); if(S.v==='queue'&&S.role==='admin') queuePage(m); else if(S.v==='addr'&&DIR==='C'&&S.role==='admin') addrPage(m); else logPage(m); if(S.open) drawer(); setUrl(); }
function stateBlock(kind){
  if(S.state==='loading') return `<div class="card" style="padding:16px">${'<div class="sk"></div><div class="sk" style="width:80%"></div><div class="sk" style="width:60%"></div>'.repeat(3)}</div>`;
  if(S.state==='error') return `<div class="card note bad" style="padding:24px;text-align:center"><b>We couldn’t load ${kind}.</b><br>${ph('Something went wrong on our side. Your data is safe.','error copy')}<br><br><button class="btn primary" id="retry">Try again</button></div>`;
  return '';
}
function bindRetry(){ const r=$('#retry'); if(r) r.onclick=()=>{S.state='normal'; render();}; }

/* ---------- Compliance Log ---------- */
function logPage(m){
  const adm=S.role==='admin';
  let rows = visibleLog().filter(l=>(!S.search|| (l.name+l.adv+l.id).toLowerCase().includes(S.search.toLowerCase())) && (!S.fstatus|| rollup(l)===S.fstatus) && (!S.ftype|| l.type===S.ftype));
  if(S.state==='empty') rows=[];
  const head = `<div class="pagehead"><div><h1>${adm?'Compliance Log':'Compliance'}</h1><p>${adm?'Every compliance send, all advisors.':'Your submissions to compliance and what they decided.'} <span class="muted">(Part 1 list, with saved approval emails added by this issue)</span></p></div>
   <div class="rel"><button class="btn" id="exp">Export ▾</button><div class="menu-pop" id="expm"><button data-t="Mock: CSV of the filtered list would download.">Export list (CSV)</button><button data-t="Mock: PDF of the filtered list would download.">Export list (PDF)</button></div></div></div>`;
  let body;
  if(S.state==='loading'||S.state==='error') body = stateBlock('the Compliance Log');
  else {
    const fwd = adm ? '' : `<div class="note">${DIR==='C'?`Got an approval by email outside FC? Forward it to <span class="addr">jane-advisor@approvals.example.com</span> and we’ll add it to the right submission.`:`Got an approval by email outside FC? Forward it to <span class="addr">compliance-log@example.com</span> and we’ll add it to the right submission.`} <span class="muted">${ph('Address and wording to be confirmed','forwarding address and copy')}</span></div>`;
    body = `${adm?'':`<div class="note">You see your own submissions only.</div>`}${fwd}
    <div class="filters"><input id="fs" placeholder="${adm?'Search submission, advisor or ID':'Search submission or ID'}" value="${esc(S.search)}">
      <select id="ft"><option value="">All statuses</option>${['awaiting','approved','changes','declined'].map(s=>`<option value="${s}" ${S.fstatus===s?'selected':''}>${DEC[s]}</option>`).join('')}</select>
      <select id="fy"><option value="">All types</option>${['Website post','Email campaign','Advisor content'].map(s=>`<option ${S.ftype===s?'selected':''}>${s}</option>`).join('')}</select></div>
    <div class="card tw">${rows.length?`<table class="resp"><thead><tr><th>Submission</th>${adm?'<th>Advisor</th>':''}<th>Type</th><th>Sent</th><th>Decision</th><th>Emails</th></tr></thead><tbody>
      ${rows.map(l=>`<tr class="row ${S.open===l.id?'sel':''}" data-id="${l.id}"><td><b>${esc(l.name)}</b><br><span class="muted small">${l.id}</span></td>${adm?`<td>${esc(l.adv)}</td>`:''}<td><span class="chip type">${l.type}</span></td><td class="small">${l.sent}</td><td>${statusChip(l)}</td><td>${emailCount(l)?`📎 ${emailCount(l)}`:'<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table>
      <div class="pager"><span>Showing 1–${rows.length} of ${rows.length}</span><span>25 per page · Page 1 of 1</span></div>`
      : `<div class="empty"><div class="big">✓</div><b>${S.state==='empty'||!visibleLog().length?'No compliance submissions yet':'No submissions match your filters'}</b><br>${S.state==='empty'?ph('When you send something to compliance it will show up here.','empty copy'):'<button class="btn link" id="clr">Clear filters</button>'}</div>`}</div>`;
  }
  m.innerHTML = head+body;
  $('#exp').onclick=e=>{e.stopPropagation();$('#expm').classList.toggle('show')};
  document.querySelectorAll('#expm button').forEach(b=>b.onclick=()=>toast(b.dataset.t));
  document.querySelectorAll('tr.row').forEach(r=>r.onclick=()=>{S.open=r.dataset.id; S.tab='rcpt'; S.em=''; render();});
  const fs=$('#fs'); if(fs){ fs.oninput=()=>{S.search=fs.value; logPage(m); const f=$('#fs'); f.focus(); f.setSelectionRange(f.value.length,f.value.length); bindRows();}; $('#ft').onchange=e=>{S.fstatus=e.target.value;render()}; $('#fy').onchange=e=>{S.ftype=e.target.value;render()}; }
  const c=$('#clr'); if(c) c.onclick=()=>{S.search=S.fstatus=S.ftype='';render()};
  bindRetry();
}
function bindRows(){ document.querySelectorAll('tr.row').forEach(r=>r.onclick=()=>{S.open=r.dataset.id; S.tab='rcpt'; render();}); const e=$('#exp'); if(e) e.onclick=ev=>{ev.stopPropagation();$('#expm').classList.toggle('show')}; }
function closeDrawer(){ S.open=''; render(); }

/* ---------- drawer ---------- */
function drawer(){
  const l=byId(S.open); const adm=S.role==='admin'; const d=$('#drawer');
  if(!l){ d.innerHTML=''; return; }
  const ec = l.rc.filter(r=>r.em&&!r.pending);
  d.innerHTML = `<div class="dh"><div><div class="muted small">${l.id} · ${l.type}${adm?` · ${esc(l.adv)}`:''}</div><h2>${esc(l.name)}</h2><div style="margin-top:6px">${statusChip(l)}</div></div><button class="x" id="cx" aria-label="Close">×</button></div>
  <div class="tabs"><button data-t="rcpt" class="${S.tab==='rcpt'?'on':''}">Recipients</button><button data-t="mail" class="${S.tab==='mail'?'on':''}">Saved emails<span class="n">${ec.length}</span></button><button data-t="tl" class="${S.tab==='tl'?'on':''}">Audit trail</button></div>
  <div class="db" id="db"></div>`;
  $('#cx').onclick=closeDrawer;
  d.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t; drawer(); setUrl();});
  const db=$('#db');
  if(S.state==='loading'){ db.innerHTML='<div class="sk"></div><div class="sk" style="width:70%"></div><div class="sk"></div><div class="sk" style="width:50%"></div>'; return; }
  if(S.state==='error'){ db.innerHTML=`<div class="note bad"><b>We couldn’t load this record.</b> ${ph('Try again in a moment.','error copy')}<br><br><button class="btn primary" id="retry2">Try again</button></div>`; $('#retry2').onclick=()=>{S.state='normal';render();}; return; }
  if(S.tab==='rcpt') db.innerHTML = rcptTab(l,adm);
  if(S.tab==='mail') db.innerHTML = mailTab(l,adm);
  if(S.tab==='tl') db.innerHTML = tlTab(l,adm);
  db.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>reclass(l.id,+b.dataset.fix));
  db.querySelectorAll('[data-em]').forEach(b=>b.onclick=()=>{S.tab='mail';S.em=b.dataset.em;drawer();setUrl();});
  db.querySelectorAll('[data-toast]').forEach(b=>b.onclick=()=>toast(b.dataset.toast));
  db.querySelectorAll('[data-gq]').forEach(b=>b.onclick=()=>{S.v='queue';S.q=b.dataset.gq;S.open='';render();});
  db.querySelectorAll('[data-mail]').forEach(b=>b.onclick=()=>{S.em=b.dataset.mail;drawer();});
  const ex=db.querySelector('#exm'); if(ex) ex.onclick=e=>{e.stopPropagation();$('#exmm').classList.toggle('show')};
  db.querySelectorAll('#exmm button').forEach(b=>b.onclick=()=>{$('#exmm').classList.remove('show');toast(b.dataset.t)});
  const hd=db.querySelector('#hdr'); if(hd) hd.onclick=()=>{$('#hdrbox').style.display=$('#hdrbox').style.display==='block'?'none':'block'};
}
function rcptTab(l,adm){
  return `<div class="muted small">Submission sent ${l.sent}${adm?` · tracking ID <span class="addr">${esc(l.tag)}</span>`:''}</div>
  <div class="sect">Compliance recipients and decisions</div>
  ${l.rc.map((r,i)=>`<div class="rcpt"><div><div class="nm">${esc(r.name)}${r.unlisted?' <span class="chip flag">Unlisted sender</span>':''}</div><div class="muted small">${esc(r.email)} · ${r.role||'Compliance'}</div>
    <div class="muted small">${r.at?`${DEC[r.d]} ${r.at} · ${r.src==='email'?'from a saved email':r.src==='link'?'on the review page':r.src==='linked'?'from an email linked by staff':''}`:(r.pending?'Reply received, waiting for staff to confirm':'No decision yet')}${r.fixed?' · <b>corrected by staff</b>':''}</div></div>
    <div style="text-align:right">${r.pending?'<span class="chip review">To confirm</span>':chip(r.d)}<div style="margin-top:6px">
      ${r.em&&!r.pending?`<button class="btn sm" data-em="${r.em}">View email</button> `:''}${adm&&r.d!=='awaiting'?`<button class="btn sm" data-fix="${i}">Change decision</button>`:''}${!adm&&r.d!=='awaiting'?`<button class="btn link" data-toast="Mock: opens a request to FTT staff to review this decision.">${ph('Ask staff to review','advisor correction path')}</button>`:''}</div></div></div>`).join('')}
  <div class="note">Submission status: ${chip(rollup(l))} <span class="muted small">Declined beats Changes Requested beats Approved; Approved only when every listed recipient approved. ${ph('Rollup rule to be confirmed','rollup rule')}</span></div>
  <div class="sect">Sent copy</div><button class="btn sm" data-toast="Mock: Part 1 shows the snapshot of what was sent.">View what was sent (Part 1)</button>`;
}
function mailTab(l,adm){
  const ec=l.rc.filter(r=>r.em&&!r.pending).map(r=>emails[r.em]||(Object.values(QI).find(q=>q.em.id===r.em)||{}).em).filter(Boolean);
  if(!ec.length) return `<div class="empty"><div class="big">✉</div><b>No approval email saved yet</b><br>${ph('When a compliance reply is captured it will be saved here.','empty copy')}${l.rc.some(r=>r.src==='link')?'<br><span class="small">Decisions on this record came from the review page, which has no email to save.</span>':''}</div>`;
  const cur = ec.find(e=>e.id===S.em) || ec[0];
  const picker = ec.length>1 ? `<div class="seg">${ec.map(e=>`<button data-mail="${e.id}" class="${e.id===cur.id?'on approved':''}">${esc(e.fromName)}</button>`).join('')}</div>` : '';
  const found = l.rc.find(r=>r.em===cur.id); const rd = (emails[cur.id]||{}).read; const dec = found?found.d:'awaiting';
  const mentions = cur.mentionsAtt && !cur.atts.length;
  return `${picker}<div class="mail"><div class="mh">
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(cur.subject)}</b>
    <div class="rel"><button class="btn sm primary" id="exm">Export ▾</button><div class="menu-pop" id="exmm"><button data-t="Mock: readable PDF of this email would download.">PDF (readable copy)</button><button data-t="Mock: original .eml with headers and attachments would download.">.eml (original, with attachments)</button><button data-t="Mock: .zip of every saved email on this record would download.">All emails on this record (.zip)</button></div></div></div>
    <dl class="kv"><dt>From</dt><dd>${esc(cur.fromName)} &lt;${esc(cur.from)}&gt;</dd><dt>To</dt><dd>${esc(cur.to)}</dd><dt>Received</dt><dd>${cur.at}</dd><dt>Decision</dt><dd>${chip(dec)} ${adm&&rd?`<span class="muted small">read automatically at ${rd.c}% · ${esc(rd.why)}</span>`:''}</dd>
    ${adm?`<dt>Matched by</dt><dd>${DIR==='C'&&cur.by==='Tracking ID in subject'?'Reply address token':esc(cur.by||'Linked by staff')}</dd>`:''}</dl>
    ${adm?`<button class="btn link" id="hdr">Show headers</button><div id="hdrbox" style="display:none" class="addr small">Message-ID: ${cur.msgId}<br>From: ${esc(cur.from)}<br>To: ${esc(cur.to)}<br>Date: ${cur.at}<br>SPF/DKIM: ${ph('result stored if provider gives it','whether provider reports SPF/DKIM')}</div>`:''}</div>
    <div class="mb">${cur.body}</div></div>
  <div class="sect">Attachments</div>
  ${cur.atts.map(a=>`<div class="att ${a.st!=='stored'?'bad':''}"><span class="fi">PDF</span><div class="sp"><b>${esc(a.n)}</b><br><span class="muted small">${a.size}${a.st==='large'?' · not stored: over the size limit (limit to be set)':''}</span></div>${a.st==='stored'?`<button class="btn sm" data-toast="Mock: attachment would download.">Download</button>`:`<span class="chip flag">Not saved</span>`}</div>`).join('')||(mentions?'':'<div class="muted small">No attachments on this email.</div>')}
  ${mentions?`<div class="note warn"><b>This email mentions an attachment, but none arrived.</b> ${ph('Ask compliance to send it again, or upload it on the record.','missing-attachment copy')}</div>`:''}
  ${cur.atts.some(a=>a.st==='large')?`<div class="note warn"><b>One attachment was too large to save.</b> The email body is saved. ${ph('Ask compliance to resend a smaller file, or upload it by hand.','too-large copy')}</div>`:''}`;
}
function tlTab(l,adm){
  return `<div class="sect">Audit trail</div><ul class="tl">${l.tl.map(t=>`<li class="${t[2]}"><div class="t">${t[0]}, 2026 PT</div>${esc(t[1])}</li>`).join('')}</ul>
  <div class="muted small">${adm?'Corrections add a new line. The original automatic reading and the email are never overwritten.':'Staff corrections appear here with the reason.'}</div>`;
}
function reclass(id,idx){
  const l=byId(id), r=l.rc[idx]; const mm=$('#modal');
  mm.classList.add('show');
  mm.innerHTML=`<div class="modal"><h2>Change decision for ${esc(r.name)}</h2><p class="muted small" style="margin:0">Currently ${DEC[r.d]}. The saved email and the original automatic reading are kept.</p>
  <label>New decision</label><div class="seg" id="sg">${['approved','changes','declined'].map(d=>`<button data-d="${d}" class="${r.d===d?'on '+d:''}">${DEC[d]}</button>`).join('')}</div>
  <label for="rs">Reason (required, shown in the audit trail)</label><textarea id="rs" placeholder="${ph('Why is this being changed?','placeholder text').replace(/<[^>]+>/g,'')}"></textarea>
  <div class="acts"><button class="btn" id="mc">Cancel</button><button class="btn primary" id="ms" disabled>Save change</button></div></div>`;
  let nd=r.d;
  mm.querySelectorAll('#sg button').forEach(b=>b.onclick=()=>{nd=b.dataset.d;mm.querySelectorAll('#sg button').forEach(x=>x.className=''); b.className='on '+nd; chk();});
  const chk=()=>{ $('#ms').disabled = !($('#rs').value.trim().length>2 && nd!==r.d); };
  $('#rs').oninput=chk; $('#mc').onclick=()=>mm.classList.remove('show');
  $('#ms').onclick=()=>{ const old=r.d; r.d=nd; r.fixed=true; l.tl.push(['Dec 3, 12:40 PM',`Corrected by Pat Admin: ${DEC[old]} → ${DEC[nd]}. Reason: “${$('#rs').value.trim()}” Original reading kept.`,'fix']); mm.classList.remove('show'); toast('Decision changed and added to the audit trail.',()=>{r.d=old; l.tl.pop(); render();}); render(); };
}

/* ---------- Unmatched / capture queue ---------- */
function qlistFor(){
  const all=Object.values(QI);
  if(S.qtab==='confirm') return all.filter(q=>q.status==='open'&&q.confirm);
  if(S.qtab==='needs') return all.filter(q=>q.status==='open'&&!q.confirm);
  if(S.qtab==='linked') return all.filter(q=>q.status==='linked');
  if(S.qtab==='dismissed') return all.filter(q=>q.status==='dismissed');
  if(S.qtab==='dup') return all.filter(q=>q.status==='dup');
  return [];
}
function queuePage(m){
  const tabs = DIR==='B' ? [['confirm','To confirm',confirmQ().length],['needs','Unmatched',openQ().length],['linked','Linked',Object.values(QI).filter(q=>q.status==='linked').length],['dismissed','Dismissed',1],['dup','Duplicates',1]]
    : [['needs','Needs a link',openQ().length],['linked','Linked',Object.values(QI).filter(q=>q.status==='linked').length],['dismissed','Dismissed',1],['dup','Duplicates',1]];
  const list = S.state==='empty' ? [] : qlistFor();
  const sel = QI[S.q];
  const intro = {A:'Replies we couldn’t match with confidence. High-confidence matches are recorded automatically in the Compliance Log; only these need a person.',
                 B:'Every captured reply waits here until staff confirm the match. Nothing is written to the Compliance Log before you confirm.',
                 C:'Replies that didn’t arrive through a submission reply address or an advisor forwarding address. Replies to a submission’s own address are recorded automatically.'}[DIR];
  let left;
  if(S.state==='loading') left = `<div class="card" style="padding:14px">${'<div class="sk"></div><div class="sk" style="width:70%"></div>'.repeat(4)}</div>`;
  else if(S.state==='error') left = stateBlock('the email queue');
  else left = `<div class="card"><div class="tabs" style="flex-wrap:wrap">${tabs.map(t=>`<button data-qt="${t[0]}" class="${S.qtab===t[0]?'on':''}">${t[1]}<span class="n">${t[2]}</span></button>`).join('')}</div>
   <div style="padding:10px 12px"><input class="in" style="width:100%" id="qs" placeholder="Search sender, subject or advisor" value="${esc(S.qsearch)}"></div>
   ${list.filter(q=>!S.qsearch||(q.em.subject+q.em.from+q.em.fromName).toLowerCase().includes(S.qsearch.toLowerCase())).map(q=>`<button class="qitem ${S.q===q.id?'sel':''}" data-q="${q.id}"><span class="muted small">${q.em.at}</span><span class="s">${esc(q.em.subject)}</span><span class="small">${esc(q.em.fromName)}</span> ${q.flags.map(f=>`<span class="chip flag">${f}</span>`).join(' ')}</button>`).join('')||`<div class="empty"><div class="big">✓</div><b>${S.qtab==='needs'||S.qtab==='confirm'?'You’re all caught up':'Nothing here'}</b><br>${S.qtab==='needs'||S.qtab==='confirm'?ph('No emails are waiting for a person.','empty copy'):''}</div>`}
   <div class="pager"><span>Showing ${list.length?`1–${list.length}`:'0'} of ${list.length}</span><span>25 per page · Page 1 of 1</span></div></div>`;
  let right = '';
  if(S.state==='normal' && sel) right = qDetail(sel); else if(S.state==='normal') right=`<div class="card empty"><div class="big">✉</div>Select an email to read it and link it.</div>`;
  m.innerHTML=`<div class="pagehead"><div><h1>${DIR==='B'?'Capture review':'Unmatched emails'}</h1><p>${intro}</p></div></div>
   ${DIR==='A'||DIR==='C'?`<div class="note">${ph('6 emails were recorded automatically today.','auto-recorded summary')} <button class="btn link" id="toLog">See them in the Compliance Log</button></div>`:''}
   <div class="split ${sel&&S.state==='normal'?'has-sel':''}"><div class="qlist">${left}</div><div class="qdetail">${right}</div></div>`;
  document.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{S.qtab=b.dataset.qt;S.q='';render();});
  document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{S.q=b.dataset.q;render();});
  const qs=$('#qs'); if(qs) qs.oninput=()=>{S.qsearch=qs.value;queuePage(m);const f=$('#qs');f.focus();f.setSelectionRange(f.value.length,f.value.length);};
  const tl=$('#toLog'); if(tl) tl.onclick=()=>{S.v='log';render();};
  bindRetry(); if(sel) bindDetail(sel);
}
function sugCard(q,s,i){
  const l=byId(s.rec); const top=i===0;
  const btn = DIR==='B'&&q.confirm ? 'Confirm match' : 'Link and record';
  const dis = (q.needsDecision && !q.chosen) ? 'disabled' : '';
  return `<div class="sug ${top?'top':''}"><div><b>${esc(l.adv)}</b> · ${esc(l.name)} <span class="chip type">${l.type}</span><div class="muted small">${l.id} · sent ${l.sent}</div></div>
   <div style="text-align:right"><span class="pct">${s.pct}%</span> <button class="btn sm ${top?'primary':''}" data-link="${l.id}" ${dis}>${btn}</button></div><div class="why">${esc(s.why)}</div></div>`;
}
function qDetail(q){
  const e=q.em; const rd=q.read; const chosen = q.chosen || (rd&&rd.d!=='ambiguous'?rd.d:null);
  if(q.status==='linked'){ const l=byId(q.linkedTo); return `<div class="card" style="padding:18px"><div class="note ok"><b>Linked and recorded.</b> ${esc(l.adv)} now sees this email on the Compliance page for “${esc(l.name)}”. ${ph('The advisor is not emailed about this.','whether to notify the advisor')}</div>
   <p>Recorded as ${chip(q.chosen||'approved')} · ${q.linkedAt}</p><button class="btn primary" data-golog="${l.id}">View in Compliance Log</button> <button class="btn" data-asadv="${l.id}">See what the advisor sees</button> <button class="btn" data-unlink="${q.id}">Undo link</button></div>`; }
  if(q.status==='dup') return `<div class="card" style="padding:18px"><button class="btn link back" data-back>← Back to list</button><h2 style="font-size:18px">${esc(e.subject)}</h2><div class="note">Duplicate. ${q.why[DIR]} We kept the first copy and ignored this one. No action needed.</div><button class="btn" data-golog="${q.dupOf}">View L-1042</button></div>`;
  if(q.status==='dismissed') return `<div class="card" style="padding:18px"><button class="btn link back" data-back>← Back to list</button><h2 style="font-size:18px">${esc(e.subject)}</h2><div class="note">Dismissed by ${q.dismissedBy}. ${q.why[DIR]} The email is kept for the audit record.</div><button class="btn" data-restore="${q.id}">Move back to the queue</button></div>`;
  const dsel = q.needsDecision||q.confirm||true;
  return `<div class="card" style="padding:18px"><button class="btn link back" data-back>← Back to list</button>
   <div class="muted small">${e.at}</div><h2 style="font-size:18px;margin:2px 0 6px">${esc(e.subject)}</h2>
   <div>${q.flags.map(f=>`<span class="chip flag">${f}</span>`).join(' ')}</div>
   <div class="note ${q.unknownSender?'warn':''}" style="margin-top:10px"><b>Why it’s here:</b> ${q.why[DIR]||''}${q.unknownSender?`<br>Linking records this reply on the submission as an “Unlisted sender” row. It does <b>not</b> change the submission’s status. ${ph('Rule to be confirmed with compliance.','unlisted sender rule')}`:''}</div>
   <div class="mail"><div class="mh"><dl class="kv" style="margin:0"><dt>From</dt><dd>${esc(e.fromName)} &lt;${esc(e.from)}&gt;</dd><dt>To</dt><dd>${esc(e.to)}</dd></dl></div><div class="mb">${e.body}</div></div>
   ${e.atts.map(a=>`<div class="att ${a.st!=='stored'?'bad':''}"><span class="fi">PDF</span><div class="sp"><b>${esc(a.n)}</b><br><span class="muted small">${a.size}${a.st==='large'?' · will not be saved: over the size limit':''}</span></div></div>`).join('')}
   <div class="sect">How we read the reply</div>
   ${rd?`<div class="small">${rd.d==='ambiguous'?'<b>Not clear enough to guess.</b>':`Read as ${chip(rd.d)} (${rd.c}%).`} ${esc(rd.why)}</div>`:''}
   <div style="margin:6px 0">${q.needsDecision?'<span class="small"><b>Pick the decision to record:</b></span><br>':'<span class="small">Decision to record:</span><br>'}
   <div class="seg" id="qsg">${['approved','changes','declined'].map(d=>`<button data-qd="${d}" class="${chosen===d?'on '+d:''}">${DEC[d]}</button>`).join('')}</div></div>
   <div class="sect">${DIR==='B'&&q.confirm?'Suggested match':'Link to advisor and submission'}</div>
   ${q.sug.map((s,i)=>sugCard(q,s,i)).join('')}
   ${DIR==='B'&&q.confirm?'':`<div class="sect">Or search</div><input class="in" style="width:100%" id="sq" placeholder="Search advisor or submission name" value="${esc(q.qs||'')}"><div id="sres"></div>`}
   <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn danger" data-dismiss="${q.id}">Not a compliance reply</button></div></div>`;
}
function bindDetail(q){
  const D=$('#main');
  D.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{S.q='';render();});
  D.querySelectorAll('[data-qd]').forEach(b=>b.onclick=()=>{q.chosen=b.dataset.qd;render();});
  D.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>doLink(q,b.dataset.link));
  D.querySelectorAll('[data-golog]').forEach(b=>b.onclick=()=>{S.v='log';S.open=b.dataset.golog;S.tab='mail';S.em=q.em.id;S.role='admin';render();});
  D.querySelectorAll('[data-asadv]').forEach(b=>b.onclick=()=>{S.role='advisor';S.v='log';S.open=b.dataset.asadv;S.tab='mail';S.em=q.em.id;render();});
  D.querySelectorAll('[data-unlink]').forEach(b=>b.onclick=()=>undoLink(q));
  D.querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>{q.status='open';S.qtab=DIR==='B'?'needs':'needs';render();toast('Moved back to the queue.');});
  D.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>{q.status='dismissed';q.dismissedBy='Pat Admin, Dec 3, 12:40 PM PT';S.q='';render();toast('Dismissed. The email is kept for the audit record.',()=>{q.status='open';render();});});
  const sq=$('#sq'); if(sq){ const res=()=>{ const v=sq.value.trim().toLowerCase(); q.qs=sq.value; $('#sres').innerHTML = v? (LOG.filter(l=>(l.name+l.adv+l.id).toLowerCase().includes(v)).map(l=>`<div class="sug"><div><b>${esc(l.adv)}</b> · ${esc(l.name)} <span class="chip type">${l.type}</span><div class="muted small">${l.id} · ${DEC[rollup(l)]}</div></div><button class="btn sm" data-link2="${l.id}" ${(q.needsDecision&&!q.chosen)?'disabled':''}>Link and record</button></div>`).join('')||`<div class="muted small" style="padding:8px">No advisor or submission matches “${esc(sq.value)}”. ${ph('Try a different name.','no-results copy')}</div>`):''; $('#sres').querySelectorAll('[data-link2]').forEach(b=>b.onclick=()=>doLink(q,b.dataset.link2)); }; sq.oninput=res; if(sq.value) res(); }
}
function doLink(q,recId){
  const l=byId(recId); const d = q.chosen || (q.read&&q.read.d!=='ambiguous'?q.read.d:'approved');
  const e=q.em; const snap = JSON.stringify(l.rc), tlen=l.tl.length;
  let r = l.rc.find(x=>x.email===e.from) ;
  if(!r){ r={name:e.fromName,email:e.from,role:'Unlisted sender',unlisted:true,d:'awaiting'}; l.rc.push(r); }
  const hadPending = l.rc.find(x=>x.pending);
  r.d=d; r.at=e.at; r.src='linked'; r.em=e.id; delete r.pending; emails[e.id]=emails[e.id]||{...e,by:DIR==='B'&&q.confirm?'Confirmed by Pat Admin':'Linked by Pat Admin',read:q.read,atts:e.atts};
  l.tl.push(['Dec 3, 12:40 PM',`Email captured from ${e.from}`,'sys'],['Dec 3, 12:40 PM',`${DIR==='B'&&q.confirm?'Match confirmed':'Linked to this submission'} by Pat Admin and recorded as ${DEC[d]}`,'fix']);
  q.status='linked'; q.linkedTo=recId; q.chosen=d; q.linkedAt='Dec 3, 2026, 12:40 PM PT by Pat Admin'; q._snap=snap; q._tlen=tlen;
  S.qtab='linked'; S.q=q.id; render();
  toast(`Linked to ${esc(l.adv)} · ${esc(l.name)}. Recorded as ${DEC[d]}.`,()=>undoLink(q));
}
function undoLink(q){
  const l=byId(q.linkedTo); l.rc=JSON.parse(q._snap); l.tl.length=q._tlen; q.status='open'; q.chosen=null; S.qtab=q.confirm?'confirm':'needs'; S.q=q.id; render();
}

/* ---------- C: approval addresses ---------- */
function addrPage(m){
  m.innerHTML=`<div class="pagehead"><div><h1>Approval addresses</h1><p>Each submission sent to compliance gets its own reply address, and each advisor gets a forwarding address. Mail sent to either is matched without a tracking ID.</p></div></div>
  <div class="note warn">Needs a mail domain and wildcard inbound routing that don’t exist today. ${ph('Domain: approvals.example.com is a stand-in.','domain not chosen')}</div>
  <div class="card tw"><table class="resp"><thead><tr><th>Submission</th><th>Advisor</th><th>Reply-to address (in the email sent to compliance)</th><th>Replies</th></tr></thead><tbody>
  ${LOG.map(l=>`<tr class="row" data-id="${l.id}"><td><b>${esc(l.name)}</b><br><span class="muted small">${l.id}</span></td><td>${esc(l.adv)}</td><td><span class="addr">approvals+${l.tag.replace(/[\[\]]/g,'').slice(-5).toLowerCase()}@example.com</span></td><td>${l.rc.filter(r=>r.em).length}</td></tr>`).join('')}</tbody></table>
  <div class="pager"><span>Showing 1–${LOG.length} of ${LOG.length}</span><span>25 per page · Page 1 of 1</span></div></div>
  <div class="sect">Advisor forwarding addresses</div>
  <div class="card" style="padding:14px"><div class="rcpt"><div><b>Jane Advisor</b><br><span class="addr">jane-advisor@approvals.example.com</span></div><button class="btn sm" data-toast="Mock: address copied.">Copy</button></div>
  <div class="rcpt"><div><b>John Sample</b><br><span class="addr">john-sample@approvals.example.com</span></div><button class="btn sm" data-toast="Mock: address copied.">Copy</button></div>
  <div class="muted small">Forwarded mail to an advisor’s address is linked to that advisor automatically; staff only choose the submission when the email can’t tell.</div></div>`;
  m.querySelectorAll('[data-toast]').forEach(b=>b.onclick=()=>toast(b.dataset.toast));
  m.querySelectorAll('tr.row').forEach(r=>r.onclick=()=>{S.v='log';S.open=r.dataset.id;S.tab='mail';render();});
}
document.addEventListener('click',e=>{ const p=$('#expm'); if(p&&!e.target.closest('.rel')) p.classList.remove('show'); const p2=$('#exmm'); if(p2&&!e.target.closest('.rel')) p2.classList.remove('show'); });
window.addEventListener('DOMContentLoaded',()=>{ if(P.get('q')&&!S.v) S.v='queue'; if(P.get('q')) {S.v='queue'; const q=QI[S.q]; if(q) S.qtab=q.status==='open'?(q.confirm?'confirm':'needs'):q.status==='dup'?'dup':q.status;} render(); });
})();
