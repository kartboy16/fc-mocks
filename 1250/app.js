(function(){
const OPT=document.body.dataset.opt;
const NAMES={a:'A. Popover on the chip',b:'B. Send details dialog (chosen)',c:'C. Side drawer with timeline'};
const FILES={a:'a-popover.html',b:'b-dialog.html',c:'c-drawer.html'};
const qs=new URLSearchParams(location.search);
const STATES=[['both','Both emails'],['post','Website post only'],['campaign','Campaign only'],['partial','Copy failed'],['rebuilt','Older send (details only)'],['loading','Loading'],['error','Error']];
const S={st:qs.get('st')||'both',entry:qs.get('entry')||'card',open:qs.get('open')!=='0',email:qs.get('email')||'',phone:qs.get('phone')==='1',today:qs.get('today')==='1',nonew:qs.get('nonew')==='1',acc:{}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const POST='Year-End Tax Tips for Individuals';
const AT='Dec 11, 2026, 9:12 AM PT';
const PDF1={n:'post-year-end-tax-tips-for-individuals-jane-advisor.pdf',s:'412 KB',t:'Website post PDF'};
const PDF2={n:'email-campaign-year-end-tax-tips-for-individuals.pdf',s:'286 KB',t:'Email campaign PDF'};
const CBODY=(extra)=>(extra||'')+'<p>Hi John Sample,</p><p>Here\'s the website post update for Jane Advisor:</p><p><strong>'+POST+'</strong></p><p>Please see attached for a copy of the update and let us know if you require any changes.</p><p>Thanks!</p>';
const NOTE='<p style="color:#555;font-size:13px">Sent to compliance: compliance@example.com</p>';
function data(){
  const st=S.st;
  const cmp={id:'cmp',kind:'Compliance email',to:'compliance@example.com',who:'John Sample (compliance officer)',at:'9:12 AM',status:'Delivered · opened 9:40 AM',ok:true,
    subject:'Compliance: '+POST+' [ADV1042-HTML-q7Hk2]',from:'FC Notifications &lt;notifications@example.com&gt;',att:st==='post'?[PDF1]:[PDF1,PDF2],body:CBODY()};
  const copy={id:'copy',kind:'Advisor copy',to:'jane@example.com',who:'Jane Advisor',at:'9:12 AM',status:st==='partial'?'Failed: mailbox unavailable (550)':'Delivered',ok:st!=='partial',
    subject:cmp.subject,from:cmp.from,att:cmp.att,body:CBODY(NOTE)};
  const rev={id:'rev',kind:'Campaign compliance copy',to:'compliance@example.com',who:'John Sample (compliance officer)',at:'8:47 AM',status:'Delivered',ok:true,
    subject:'[Review] Year-end tax tips: five things to do before Dec 31',from:'FC Review &lt;review@example.com&gt;',att:[],
    body:'<div style="background:#eef3f8;padding:10px;font-size:12px;color:#555;margin-bottom:10px">Review copy of an email campaign. Will be sent as Jane Advisor, Your Firm Name.</div><p style="font-size:18px;font-weight:bold">Year-end tax tips: five things to do before Dec 31</p><p>[Sample campaign content: the campaign body as the advisor\'s subscribers will see it.]</p><p style="font-size:11px;color:#777;border-top:1px solid #ddd;padding-top:8px">Your Firm Name · 123 Example Street · Unsubscribe</p>'};
  if(st==='campaign') return {title:'Year-end tax tips (email campaign)',src:'Email campaign compliance step',emails:[rev],went:{post:false,camp:'sep'},chain:false};
  return {title:POST,src:'Website post (news page) · Send to multiple advisors',emails:[cmp,copy],went:{post:true,camp:st==='post'?false:'att'},chain:st!=='post'};
}
function EM(id){return data().emails.find(e=>e.id===id);}
const NEW=(h,tag)=>S.today?h:'<span class="new" style="display:inline-block"><span class="newtag">'+(tag||'NEW')+'</span>'+h+'</span>';
const NEWB=(h,tag)=>S.today?h:'<div class="new"><span class="newtag">'+(tag||'NEW')+'</span>'+h+'</div>';
/* ---------- background surfaces ---------- */
function cardSurface(){
  const chipLbl=S.st==='partial'?'Compliance · sent':'Compliance · sent';
  const c1='<div class="card"><div class="th">News page post</div><div class="cb2"><div class="ct">'+POST+'</div><div class="cm">Sent to 1 advisor · Dec 11, 2026</div><div class="strip"><span class="chip o ok">Published</span><span class="chip o">Advisor notified</span><span class="chip o ok click '+(S.open&&S.entry==='card'?'anch':'')+'" id="anchor-card" data-act="openc" title="Sent '+AT+' · click for send details">'+chipLbl+'</span></div></div></div>';
  const c2='<div class="card"><div class="th b">News page post</div><div class="cb2"><div class="ct">Year-End Tax Tips for Business Owners</div><div class="cm">Sent to 1 advisor · Dec 11, 2026</div><div class="strip"><span class="chip o ok">Published</span><span class="chip o ok">Compliance · sent</span></div></div></div>';
  const c3='<div class="card"><div class="th c">Email</div><div class="cb2"><div class="ct">December Market Update</div><div class="cm">Draft · Dec 9, 2026</div><div class="strip"><span class="chip o">Draft</span></div></div></div>';
  return '<div class="appbar"><span class="lg"></span>FC · Content Library</div><div class="page"><div class="h4">Content Library</div><div class="tabs"><span class="on">All posts</span><span>News page</span><span>Email</span><span>Social</span></div><div class="lib">'+c1+c2+c3+'</div>'+(S.today?'':'<div class="legend"><span>The card chip is unchanged. It opens the new send details instead of today\'s status dialog.</span></div>')+'</div>';
}
function cchip(label,cls,cap,id){return '<span class="chip o '+cls+'"'+(id?' id="'+id+'"':'')+'>'+label+'</span>'+(cap?'<span class="cap">'+cap+'</span>':'');}
function listSurface(){
  const sentChip=(i)=>S.today?(i===0?'—':cchip('Pending confirmation','warn','',''))
    :NEW('<span class="chip o ok click '+(i===0&&S.open&&S.entry==='list'?'anch':'')+'" '+(i===0?'id="anchor-list" ':'')+'data-act="openl" title="Sent '+AT+' · click for details">✓ Sent</span><span class="cap">Dec 11, 9:12 AM</span>','NEW: Sent');
  const rows=[
    [POST,'Year-end tax tips: five things to do before Dec 31','Sent',sentChip(0),'—','1','62%','9%','Dec 11'],
    ['Year-End Tax Tips for Business Owners','Year-end checklist for business owners','Sent',sentChip(1),'—','1','58%','7%','Dec 11'],
    ['December Market Update','What moved markets in November','Draft',cchip('Pending confirmation','warn'),'—','—','—','—','Dec 9'],
    ['Holiday Office Hours','Our holiday hours','Scheduled',cchip('Scheduled','info','Dec 15, 8:00 AM'),'—','—','—','—','Dec 8'],
    ['Client Newsletter, Q4','Your Q4 newsletter','Draft',cchip('Copy failed','err'),'—','—','—','—','Dec 7'],
    ['Welcome Series #2','Getting started with Your Firm Name','Sent',cchip('Confirmed','fill-ok'),cchip('Approved','ok'),'1','71%','12%','Dec 2'],
    ['Office Move Notice','We\'re moving','Sent','<span title="Compliance not required">—</span>','—','1','49%','3%','Nov 28']];
  const th=['Name','Subject','Status','Compliance','Approval','Sent','Opens','Clicks','Created','Actions'];
  return '<div class="appbar"><span class="lg"></span>FC · Email Campaigns</div><div class="page"><div class="h4">Email Campaigns</div><div class="tabs"><span class="on">Campaigns</span><span>Contacts</span><span>Settings</span></div><div class="tblw"><table class="mt"><tr>'+th.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr><td><b style="font-weight:500">'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td class="c">'+r[5]+'</td><td class="c">'+r[6]+'</td><td class="c">'+r[7]+'</td><td>'+r[8]+'</td><td>⋯</td></tr>').join('')+'</table></div>'+
   '<div class="legend"><b>Compliance column states:</b> '+(S.today?'':NEW('<span class="chip o ok">✓ Sent</span> compliance email went out, no confirmation step','NEW'))+' <span><span class="chip o warn">Pending confirmation</span> sent, waiting for the officer</span> <span><span class="chip o info">Scheduled</span></span> <span><span class="chip o err">Copy failed</span></span> <span><span class="chip fill-ok">Confirmed</span></span> <span>— not required</span></div>'+
   (S.today?'<div class="alert err" style="margin-top:12px"><span class="ai">!</span><div class="am"><b>Today:</b> the compliance email for this post went out with the website post, but the column shows "—" (SES campaign never stamped) or "Pending confirmation" (copy sent, no "Sent" state exists).</div></div>':'')+'</div>';
}
/* ---------- shared details pieces ---------- */
function wentList(d,compact){
  const w=d.went;const rows=[];
  rows.push(w.post?['✓','','Website post PDF','Attached to the compliance email'+(compact?'':' · '+PDF1.n)]:['–','no','Website post PDF','No website post with this campaign']);
  if(w.camp==='att') rows.push(['✓','','Email campaign compliance copy','Attached as a PDF to the same email'+(compact?'':' · '+PDF2.n)]);
  else if(w.camp==='sep') rows.push(['✓','','Email campaign compliance copy','Sent as its own review email, 8:47 AM']);
  else rows.push(['–','no','Email campaign compliance copy','No linked email campaign']);
  return '<div class="went">'+rows.map(r=>'<div class="wi"><span class="ic '+r[1]+'">'+r[0]+'</span><div class="wt"><b>'+r[2]+'</b><div class="m">'+esc(r[3])+'</div></div></div>').join('')+'</div>';
}
function emailRows(d,act){
  return '<div class="went">'+d.emails.map(e=>'<div class="wi"><span class="ic '+(e.ok?'':'x')+'">'+(e.ok?'✓':'!')+'</span><div class="wt"><b>'+e.kind+'</b> <span class="m">· '+e.at+'</span><div class="m">To '+esc(e.to)+' · '+esc(e.status)+'</div></div><div class="wa">'+(S.st==='rebuilt'?'<span class="m" style="font-size:12.5px;color:rgba(0,0,0,.55)" title="Sent before FC saved compliance emails">Email not saved</span>':e.ok||S.st!=='partial'?'<button class="btn" data-act="'+(act||'view')+'" data-id="'+e.id+'">View email</button>':'<button class="btn" data-act="resendcopy">Resend</button>')+'</div></div>').join('')+'</div>';
}
function summaryKV(d,short){
  const e=d.emails[0];
  return '<dl class="kv"><dt>Sent</dt><dd>'+(S.st==='campaign'?'Dec 11, 2026, 8:47 AM PT':AT)+'</dd><dt>To</dt><dd>'+esc(e.to)+(short?'':'<br><span style="font-size:12.5px;color:rgba(0,0,0,.6)">'+esc(e.who)+'</span>')+'</dd>'+(d.emails[1]?'<dt>Copy to</dt><dd>'+esc(d.emails[1].to)+(S.st==='partial'?' <span class="chip o err" style="height:20px;font-size:11.5px">failed</span>':'')+'</dd>':'')+(short?'':'<dt>Advisor</dt><dd>Jane Advisor · Your Firm Name</dd><dt>Sent with</dt><dd>'+esc(d.src)+'</dd>')+'</dl>';
}
function partialAlert(){return S.st==='partial'?'<div class="alert warn"><span class="ai">!</span><div class="am">The compliance email went out. The advisor\'s own copy failed: mailbox unavailable (550).</div></div>':'';}
function loadingBody(){return '<div class="spin"></div><div class="sk" style="width:70%"></div><div class="sk" style="width:90%"></div><div class="sk" style="width:55%"></div><p style="text-align:center;color:rgba(0,0,0,.55);font-size:13px">Loading send details…</p>';}
function errorBody(){return '<div class="alert err"><span class="ai">!</span><div class="am">Couldn\'t load the send details. Check your connection and try again.<div class="acts"><button class="lk2" data-act="retry">Try again</button></div></div></div><p style="font-size:12.5px;color:rgba(0,0,0,.6)">The chip still shows the last known status (Sent '+AT+').</p>';}
function mailView(e){
  if(S.st==='rebuilt') return '<div class="alert info"><span class="ai">i</span><div class="am"><b>Email not saved.</b> This was sent before FC started saving compliance emails, so only the send details are available.</div></div>';
  return '<div class="mail"><div class="mh"><div style="margin-bottom:6px"><span class="tag st">Copy of the sent email</span> <span style="font-size:11.5px;color:rgba(0,0,0,.55)">Saved for 7 years</span></div><div class="sj">'+esc(e.subject)+'</div><div class="r"><span>From</span><span>'+e.from+'</span><span>To</span><span>'+esc(e.to)+'</span><span>Date</span><span>'+(e.id==='rev'?'Dec 11, 2026, 8:47 AM PT':AT)+'</span></div></div>'+
   '<div class="mb">'+e.body+'</div>'+(e.att.length?'<div class="ma"><div class="secl" style="margin-bottom:4px">Attachments</div>'+e.att.map(a=>'<span class="att" data-act="pdf" data-n="'+a.n+'"><span class="pdf">PDF</span><span class="n">'+a.n+'</span><span style="color:rgba(0,0,0,.5)">'+a.s+'</span></span>').join('')+'</div>':'')+'</div>';
}
function crossLink(){return S.st==='campaign'?'':(S.entry==='card'?'<button class="btn" data-act="go" data-to="Email Campaigns › '+POST+'">Open campaign</button>':'<button class="btn" data-act="go" data-to="Content Library › '+POST+'">Open post</button>');}
/* ---------- direction renderers ---------- */
function overlay(){
  if(!S.open||S.today&&OPT!=='x') return S.open&&S.today?todayOverlay():'';
  return OPT==='a'?optA():OPT==='b'?optB():optC();
}
function todayOverlay(){
  if(S.entry==='list') return '';
  return '<div class="scrim"><div class="dlg"><div class="dt">Compliance Email</div><div class="dc"><span class="chip o ok">Compliance · sent</span><div class="tf sm" style="margin-top:16px"><label>Recipients</label><input value="compliance@example.com"></div><div class="help">Comma-separated email addresses</div><div style="display:flex;gap:24px;flex-wrap:wrap;margin:12px 0"><div><div class="cap">Sent</div>Dec 11, 2026, 9:12 AM</div><div><div class="cap">Delivered</div>Dec 11, 2026, 9:12 AM</div><div><div class="cap">Opens</div>1</div><div><div class="cap">Clicks</div>0</div></div><div class="secl">Event history</div><div class="hist"><span>Opened</span><span class="m">Dec 11, 9:40 AM</span></div><div class="alert err" style="margin-top:10px"><span class="ai">!</span><div class="am"><b>Today:</b> no way to see the email, its attachments, the advisor copy, or that the campaign copy went with it.</div></div></div><div class="da"><button class="btn" data-act="close">Close</button><button class="btn ct">Resend</button></div></div></div>';
}
function optA(){
  const d=data();const ph=S.phone||innerWidth<560;
  let inner;
  if(S.st==='loading') inner=loadingBody(); else if(S.st==='error') inner=errorBody();
  else inner='<div class="ph">Compliance email sent</div><div style="font-size:12.5px;color:rgba(0,0,0,.6)">'+esc(d.title)+'</div>'+summaryKV(d,true)+partialAlert()+'<div class="secl">What went out</div>'+wentList(d,true)+'<div class="secl">Emails</div>'+emailRows(d)+'<div class="pf">'+crossLink()+'<button class="btn" data-act="close">Close</button></div>';
  let h;
  if(ph) h='<div class="scrim end"><div class="sheet"><div class="grab"></div>'+inner+'</div></div>';
  else h='<div class="scrim clear" data-act="close" style="padding:0"></div><div class="pop" id="pop" style="visibility:hidden">'+inner+'</div>';
  if(S.email){const e=EM(S.email);h+='<div class="scrim'+(ph?' full':'')+'" style="z-index:50"><div class="dlg md"><div class="dt">View email</div><div class="dc">'+mailView(e)+'</div><div class="da"><button class="btn" data-act="closeemail">Back</button></div></div></div>';}
  return h;
}
function optB(){
  const d=data();const wide=!(S.phone||innerWidth<900);
  let body;
  const left=()=>summaryKV(d)+partialAlert()+'<div class="secl">What went out</div>'+wentList(d)+'<div class="secl">Emails sent</div>'+emailRows(d);
  if(S.st==='loading') body=loadingBody();
  else if(S.st==='error') body=errorBody();
  else if(S.email&&wide) body='<div class="split"><div class="l">'+left()+'</div><div class="rp">'+NEWB(mailView(EM(S.email)),'View email pane')+'</div></div>';
  else if(S.email) body='<button class="lk2 back" data-act="closeemail">← Send details</button>'+mailView(EM(S.email));
  else body=left();
  const lg=S.email&&wide&&S.st!=='loading'&&S.st!=='error';
  return '<div class="scrim full"><div class="dlg '+(lg?'lg':'md')+'"><div class="dt">Compliance email sent<span class="sub">'+esc(d.title)+' · Jane Advisor</span></div><div class="dc">'+body+'</div><div class="da">'+(S.st==='campaign'||S.st==='loading'||S.st==='error'?'':'<button class="btn" data-act="resend" style="margin-right:auto">Resend</button>')+crossLink()+'<button class="btn" data-act="close">Close</button></div></div></div>';
}
function optC(){
  const d=data();
  let body;
  if(S.st==='loading') body=loadingBody(); else if(S.st==='error') body=errorBody();
  else{
    const tl=S.st==='campaign'?[['','Campaign compliance copy sent to compliance@example.com','8:47 AM'],['','Delivered','8:47 AM'],['no','Waiting for the officer to confirm','']]
     :[['','Sent to advisors (Send to multiple advisors)','9:10 AM'],['','Compliance email sent to compliance@example.com','9:12 AM · '+(d.went.camp?'2 PDFs attached':'1 PDF attached')],[S.st==='partial'?'x':'','Advisor copy to jane@example.com'+(S.st==='partial'?' failed (550)':' sent'),'9:12 AM'],...(d.chain?[['','Email campaign marked compliance Sent','9:12 AM']]:[]),['','Delivered · opened by compliance','9:12 AM · 9:40 AM']];
    body=summaryKV(d,true)+partialAlert()+'<div class="secl">Timeline</div><ul class="tl">'+tl.map(t=>'<li class="'+t[0]+'">'+t[1]+(t[2]?'<div class="m">'+t[2]+'</div>':'')+'</li>').join('')+'</ul><div class="secl">What went out</div>'+wentList(d,true)+'<div class="secl">Emails</div>'+
     d.emails.map(e=>{const o=S.acc[e.id]??(e.id===(S.email||d.emails[0].id));return '<div class="acc"><div class="ah" data-act="acc" data-id="'+e.id+'"><span style="color:'+(e.ok?'#2e7d32':'#d32f2f')+';font-weight:700">'+(e.ok?'✓':'!')+'</span><div class="t"><b>'+e.kind+'</b><div class="m">To '+esc(e.to)+' · '+e.at+' · '+esc(e.status)+'</div></div><span>'+(o?'▴':'▾')+'</span></div>'+(o?'<div class="ab">'+(e.ok?mailView(e):'<button class="btn ol" data-act="resendcopy">Resend copy</button>')+'</div>':'')+'</div>';}).join('');
  }
  return '<div class="scrim drw"><div class="drawer"><div class="dh"><div class="tt">Compliance email sent<small>'+esc(d.title)+' · Jane Advisor</small></div><button class="x" data-act="close" aria-label="Close">×</button></div><div class="db">'+body+'</div><div class="df">'+(S.st==='campaign'||S.st==='loading'||S.st==='error'?'':'<button class="btn" data-act="resend" style="margin-right:auto">Resend</button>')+crossLink()+'<button class="btn" data-act="close">Close</button></div></div></div>';
}
function note(){
  const N={both:'Both emails: the website-post compliance email carried the post PDF and the linked campaign PDF (#824), plus the advisor copy (#768). This is the Year-End Tax Tips case Alex sent.',post:'Website post only: no linked campaign, so one PDF and the campaign line is greyed.',campaign:'Campaign only: a campaign that went through its own compliance review copy (SES). Opened from the Email Campaigns list.',partial:'Copy failed: compliance got it, the advisor copy bounced. The chip stays Sent; the advisor copy shows a Resend.',rebuilt:'Older send (confirmed by Alex): sent before FC saved emails, so only the details show; View email is replaced by "Email not saved". From now on the exact email and PDF are saved for 7 years.',loading:'Loading: the read method is in flight.',error:'Error: the read method failed. Try again re-runs it.'};
  return '<div class="note">'+(S.today?'<b>Show today:</b> staging as it is. ':'')+N[S.st]+' Both entry points (the card chip and the list chip) open the same view; switch with <b>Entry</b>. Purple dashed outlines mark new UI. Fixtures are generic. The email body is the app\'s existing template; nothing compliance-related was written.</div>';
}
function bar(){
  const oth=['a','b','c'].filter(x=>x!==OPT);
  return '<a href="index.html">← #1250 hub</a><b>'+NAMES[OPT]+'</b><span class="grp"><span class="lbl">State</span>'+STATES.map(([k,l])=>'<button data-k="st" data-v="'+k+'" class="'+(S.st===k?'on':'')+'">'+l+'</button>').join('')+'</span><span class="grp"><span class="lbl">Entry</span><button data-k="entry" data-v="card" class="'+(S.entry==='card'?'on':'')+'">Content library card</button><button data-k="entry" data-v="list" class="'+(S.entry==='list'?'on':'')+'">Email Campaigns list</button></span><span class="grp"><button data-t="phone" class="'+(S.phone?'on':'')+'">390 phone</button><button data-t="today" class="bug '+(S.today?'on':'')+'">Show today</button><button data-t="nonew" class="'+(S.nonew?'':'on')+'">Mark new</button></span><span class="sp"></span>'+oth.map(o=>'<a href="'+FILES[o]+'?st='+S.st+'&entry='+S.entry+'">Option '+o.toUpperCase()+' →</a>').join(' ');
}
function placePop(){
  const p=document.getElementById('pop');if(!p)return;
  const a=document.getElementById(S.entry==='card'?'anchor-card':'anchor-list');const dev=document.getElementById('dev');
  if(!a){p.style.visibility='visible';return;}
  const ar=a.getBoundingClientRect(),dr=dev.getBoundingClientRect();
  let left=ar.left-dr.left-16;const maxL=dev.clientWidth-p.offsetWidth-8;if(left>maxL)left=maxL;if(left<8)left=8;
  p.style.left=left+'px';p.style.top=(ar.bottom-dr.top+dev.scrollTop+10)+'px';p.style.setProperty('--ax',Math.max(12,ar.left-dr.left-left+ar.width/2-6)+'px');p.style.visibility='visible';
}
function render(){
  document.getElementById('bar').innerHTML=bar();
  document.body.classList.toggle('nonew',S.nonew);
  const d=document.getElementById('dev');d.className=S.phone?'phone':(innerWidth<560?'narrow':'');
  if(S.st==='campaign'&&S.entry==='card') S.entry='list';
  d.innerHTML='<div class="surf"><div>'+(S.entry==='card'?cardSurface():listSurface())+'</div>'+overlay()+'</div>';
  document.getElementById('notes').innerHTML=note();
  placePop();
  const u=new URL(location);u.searchParams.set('st',S.st);u.searchParams.set('entry',S.entry);S.open?u.searchParams.delete('open'):u.searchParams.set('open','0');S.email?u.searchParams.set('email',S.email):u.searchParams.delete('email');['phone','today'].forEach(k=>S[k]?u.searchParams.set(k,'1'):u.searchParams.delete(k));history.replaceState(null,'',u);
}
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600);}
document.addEventListener('click',ev=>{
  const t=ev.target.closest('button,[data-act]');if(!t)return;
  if(t.dataset.k){S[t.dataset.k]=t.dataset.v;S.email='';S.acc={};S.open=true;render();return;}
  if(t.dataset.t){S[t.dataset.t]=!S[t.dataset.t];render();return;}
  const a=t.dataset.act;
  if(a==='openc'){S.entry='card';S.open=true;S.email='';render();return;}
  if(a==='openl'){if(S.today){toast('Today: no Sent chip, nothing to click.');return;}S.entry='list';S.open=true;S.email='';render();return;}
  if(a==='close'){S.open=false;S.email='';render();return;}
  if(a==='view'){S.email=t.dataset.id;render();return;}
  if(a==='closeemail'){S.email='';render();return;}
  if(a==='acc'){const id=t.dataset.id;const d=data();const cur=S.acc[id]??(id===(S.email||d.emails[0].id));S.acc[id]=!cur;render();return;}
  if(a==='pdf'){toast('Mock: downloads the saved '+t.dataset.n);return;}
  if(a==='retry'){S.st='loading';render();setTimeout(()=>{S.st='both';render();},900);return;}
  if(a==='resend'){toast('Mock: opens the existing "Resend compliance email?" confirm (unchanged).');return;}
  if(a==='resendcopy'){toast('Mock: resends the advisor copy to jane@example.com.');return;}
  if(a==='go'){toast('Mock: opens '+t.dataset.to);return;}
});
addEventListener('resize',()=>{clearTimeout(render.t);render.t=setTimeout(render,150);});
render();
})();
