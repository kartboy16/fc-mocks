(function(){
const OPT=document.body.dataset.opt;
const NAMES={a:'A. Approve in the Sent details dialog (recommended)',b:'B. Approve + Decline in the Sent details dialog',c:'C. Approve / Decline links in the compliance email'};
const FILES={a:'a-approve.html',b:'b-approve-decline.html',c:'c-email.html'};
const qs=new URLSearchParams(location.search);
const S={stage:qs.get('stage')||'sent',role:qs.get('role')||'owner',det:qs.get('det')==='1',conf:qs.get('conf')||'',typed:qs.get('typed')||'',reason:'',busy:false,err:'',sim:qs.get('sim')||'ok',view:qs.get('view')||'list',link:qs.get('link')||'open',phone:qs.get('phone')==='1',today:qs.get('today')==='1',nonew:qs.get('nonew')==='1',how:qs.get('how')||''};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const POST='Year-End Tax Tips for Individuals';
const SENT='Dec 11, 2026, 9:12 AM PT';const NOW='Dec 12, 2026, 8:05 AM PT';
const NEW=(h,tag)=>S.today?h:'<span class="new" style="display:inline-block"><span class="newtag">'+(tag||'NEW')+'</span>'+h+'</span>';
const NEWB=(h,tag)=>S.today?h:'<div class="new"><span class="newtag">'+(tag||'NEW')+'</span>'+h+'</div>';
const PH=t=>'<span class="mock-ph" title="Placeholder wording, not approved copy">PLACEHOLDER</span> '+t;
const canAct=()=>S.role==='owner'||S.role==='admin';
const decl=()=>OPT!=='a';
function chip(stage,o){
  o=o||{};const id=o.id?' id="'+o.id+'"':'';const c=o.click?' click" data-act="det':'';
  if(stage==='sent') return '<span class="mc oo'+c+'"'+id+' title="Sent '+SENT+' · click for details">✓ Sent</span>';
  if(stage==='approved') return '<span class="mc ok'+c+'"'+id+' title="Confirmed '+NOW+'">Confirmed</span>';
  return '<span class="mc err'+c+'"'+id+' title="Declined by compliance">Declined by compliance</span>';
}
function cell(){
  const st=S.stage;
  let h='<div class="cellw">'+chip(st,{click:canAct()&&OPT!=='c'||(OPT==='c'&&canAct())})+'</div>';
  if(st==='sent') h+='<span class="cap">Dec 11, 9:12 AM</span>'+(OPT==='c'?NEW('<span class="cap" style="color:#01579b">Awaiting compliance reply</span>',''):'');
  else h+='<span class="cap">'+(OPT==='c'?'by compliance (email link)':'by '+(S.role==='admin'?'Admin':'Jane Advisor'))+'</span>';
  return h;
}
function listSurface(){
  const rows=[
   [POST,'Year-end tax tips: five things to do before Dec 31','Sent',cell(),'—','1','62%','9%','Dec 11'],
   ['December Market Update','What moved markets in November','Draft','<span class="mc warn">Pending confirmation</span>','—','—','—','—','Dec 9'],
   ['Holiday Office Hours','Our holiday hours','Scheduled','<span class="mc info">Scheduled</span><span class="cap">Dec 15, 8:00 AM</span>','—','—','—','—','Dec 8'],
   ['Client Newsletter, Q4','Your Q4 newsletter','Draft','<span class="mc err">Copy failed</span>','—','—','—','—','Dec 7'],
   ['Welcome Series #2','Getting started with Your Firm Name','Sent','<span class="mc ok">Confirmed</span>','<span class="mc oo">Approved</span>','1','71%','12%','Dec 2']];
  const th=['Name','Subject','Status','Compliance','Approval','Sent','Opens','Clicks','Created','Actions'];
  return '<div class="appbar"><span class="lg"></span>FC · Email Campaigns</div><div class="page"><div class="h4">Email Campaigns</div><div class="tabs"><span class="on">Campaigns</span><span>Contacts</span><span>Settings</span></div><div class="tblw"><table class="mt"><tr>'+th.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr><td><b style="font-weight:500">'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td><td class="c">'+r[5]+'</td><td class="c">'+r[6]+'</td><td class="c">'+r[7]+'</td><td>'+r[8]+'</td><td>⋯</td></tr>').join('')+'</table></div>'+
   '<div class="legend"><b>Real Compliance chips (staging):</b> <span class="mc warn">Pending confirmation</span> <span class="mc info">Scheduled</span> <span class="mc err">Copy failed</span> <span class="mc ok">Confirmed</span> <span class="mc oo">✓ Sent</span> <span class="mc err">Declined by compliance</span> <span class="mc def">Stopped</span> <span>— not required</span></div></div>';
}
function decisionBlock(){
  const st=S.stage;
  const who=OPT==='c'?'by John Sample (compliance officer), through the email link':'recorded by '+(S.role==='admin'?'Admin (acting for Jane Advisor)':'Jane Advisor')+' after compliance approved';
  if(st==='approved') return '<div class="dec good"><b>Confirmed</b><div class="m">'+NOW+' · '+who+'</div></div>';
  if(st==='declined') return '<div class="dec bad"><b>Declined by compliance</b><div class="m">'+NOW+' · '+who.replace('after compliance approved','')+'<br>Reason: '+(S.reason?esc(S.reason):'none given')+'</div></div>';
  let m,x='';
  if(!canAct()) m='Only the advisor who owns this, and admins, can record a decision.';
  else if(OPT==='c'){m='Approve and Decline links went to compliance@example.com on '+SENT+'. They work once and expire Dec 18, 2026 (default 7 days). Jane Advisor\'s own copy has no links.';x='<div style="margin-top:6px"><button class="lk2" data-act="resendlinks">Resend the links</button> · <button class="lk2" data-act="view-email">See the email</button> · <button class="lk2" data-act="view-landing">See the page they open</button></div>';}
  else m='Once your compliance officer has answered, record it with '+(decl()?'Approve or Decline':'Approve')+' below.';
  return '<div class="dec wait"><b>Waiting for a compliance decision</b><div class="m">'+m+'</div>'+x+'</div>';
}
function detailsDlg(){
  let foot='';
  if(OPT!=='c'&&S.stage==='sent'&&canAct()){
    foot=(decl()?NEW('<button class="btn no2" data-act="decl">Decline</button>','NEW: Decline'):'')+NEW('<button class="btn ct" data-act="aprv">Approve</button>','NEW: Approve');
  }
  return '<div class="scrim full"><div class="dlg md"><div class="dt">Compliance email sent<span class="sub">'+POST+' · Jane Advisor</span></div><div class="dc">'+
   '<dl class="kv"><dt>Sent</dt><dd>'+SENT+'</dd><dt>To</dt><dd>compliance@example.com<br><span style="font-size:12.5px;color:rgba(0,0,0,.6)">John Sample (compliance officer)</span></dd><dt>Copy to</dt><dd>jane@example.com</dd><dt>Advisor</dt><dd>Jane Advisor · Your Firm Name</dd></dl>'+
   '<div class="secl">Compliance decision</div>'+NEWB(decisionBlock(),'NEW')+
   '<div class="secl">What went out</div><div class="went"><div class="wi"><span class="ic">✓</span><div class="wt"><b>Website post PDF</b><div class="m">Attached to the compliance email</div></div></div><div class="wi"><span class="ic">✓</span><div class="wt"><b>Email campaign compliance copy</b><div class="m">Attached as a PDF to the same email</div></div></div></div>'+
   '<div class="sub2">The rest is the #1250 B dialog, unchanged (emails sent, View email, Resend). It opens from the card chip and the list chip.</div>'+
   '</div><div class="da"><button class="btn gy" data-act="closedet" style="margin-right:auto">Close</button>'+foot+'</div></div></div>';
}
function confirmDlg(){
  const a=S.conf==='A';const ok=a?(S.typed.trim().toUpperCase()==='APPROVED'):true;
  let body;
  if(a) body='<p style="margin:0 0 16px;font-size:14px">This campaign must be approved by your compliance officer before sending. Confirm that you have received approval, then type <strong>APPROVED</strong> below to continue.</p><div class="tf'+(S.err?' er':(S.typed?' focus':''))+'" style="margin-top:8px"><label>Type APPROVED to confirm</label><input id="tb" value="'+esc(S.typed)+'" autocomplete="off"></div>'+(S.err?'<div class="help err">'+esc(S.err)+'</div>':'');
  else body='<p style="margin:0 0 12px;font-size:14px">'+PH('Record that your compliance officer declined this. The advisor and admins will see it on the chip.')+'</p><div class="tf"><label>Reason (optional)</label><textarea id="rs">'+esc(S.reason)+'</textarea></div>'+(S.err?'<div class="alert err"><span class="ai">!</span><div class="am">'+esc(S.err)+'</div></div>':'');
  const real=a?'<div class="sub2" style="padding:0 24px 8px">Existing dialog, same title, text and button as the regular chip\'s send/schedule gate. Its "before sending" wording is kept as-is (open question 3).</div>':'<div class="sub2" style="padding:0 24px 8px">New. There is no Decline for compliance in the app today.</div>';
  return '<div class="scrim" style="z-index:60"><div class="dlg xs"><div class="dt">'+(a?'Confirm compliance approval':'Decline compliance')+'</div><div class="dc">'+body+'</div>'+real+'<div class="da"><button class="btn" data-act="cancelc"'+(S.busy?' disabled':'')+'>Cancel</button><button class="btn '+(a?'ct':'er')+'" data-act="doconf"'+((!ok||S.busy)?' disabled':'')+'>'+(S.busy?'Saving…':(a?'Confirm':'Decline'))+'</button></div></div></div>';
}
function emailView(){
  return '<div class="page"><div class="mail" style="max-width:640px;margin:0 auto"><div class="mh"><div class="sj">Compliance: '+POST+' [ADV1042-HTML-q7Hk2]</div><div class="r"><span>From</span><span>Compliance Review &lt;review@example.com&gt;</span><span>To</span><span>John Sample &lt;compliance@example.com&gt;</span><span>Date</span><span>'+SENT+'</span></div></div><div class="mb"><p>Hi John Sample,</p><p>Here\'s the website post update for Jane Advisor:</p><p><strong>'+POST+'</strong></p><p>Please see attached for a copy of the update and let us know if you require any changes.</p>'+
   NEWB('<div style="border:1px solid #cfd8e3;border-radius:6px;padding:12px 14px;margin:14px 0;background:#f8fafc"><p style="margin:0 0 10px">'+PH('Once you have reviewed the attachment, please let us know your decision:')+'</p><a class="lbtn g" data-act="view-landing" data-go="approve" style="display:inline-block;text-decoration:none;margin-right:8px">Approve</a><a class="lbtn r" data-act="view-landing" data-go="decline" style="display:inline-block;text-decoration:none">Decline</a><p style="margin:10px 0 0;font-size:12px;color:#666">'+PH('This link works once and expires Dec 18, 2026. Please don\'t forward this email.')+'</p></div>','NEW: links')+
   '<p>Thanks!</p></div><div class="ma"><div class="secl" style="margin-bottom:4px">Attachments</div><span class="att"><span class="pdf">PDF</span><span class="n">post-year-end-tax-tips-for-individuals-jane-advisor.pdf</span><span style="color:rgba(0,0,0,.5)">412 KB</span></span><span class="att"><span class="pdf">PDF</span><span class="n">email-campaign-year-end-tax-tips-for-individuals.pdf</span><span style="color:rgba(0,0,0,.5)">286 KB</span></span></div></div><div class="sub2" style="margin-top:8px;text-align:center">White-label: the sender, the links and the page carry no FC name or domain. Jane Advisor\'s own copy (to jane@example.com) is the same email with <b>no links</b>.</div></div></div>';
}
function landingView(){
  const l=S.link;let inner;
  if(l==='expired'&&S.stage==='sent') inner='<h2>This link has expired</h2><p>'+PH('This review link expired on Dec 18, 2026. Please ask Jane Advisor to send a new one.')+'</p>';
  else if(l==='used'||S.stage!=='sent') inner='<h2>'+(l==='used'&&S.stage==='sent'?'This link was already used':(S.stage==='declined'?'Declined':'Approved'))+'</h2><p>'+PH(l==='used'&&S.stage==='sent'?'A decision was already recorded for this item. No further action is needed.':'Your decision was recorded on '+NOW+'. Thank you. No further action is needed.')+'</p>';
  else if(S.how==='decline') inner='<h2>Decline this update?</h2><p>'+POST+' · Jane Advisor, Your Firm Name</p><div class="tf"><label>Reason (optional)</label><textarea id="rs">'+esc(S.reason)+'</textarea></div><div class="big"><button class="lbtn r" data-act="landdo" data-v="declined">Confirm decline</button><button class="lbtn o" data-act="landback">Back</button></div>';
  else if(S.how==='approve') inner='<h2>Approve this update?</h2><p>'+POST+' · Jane Advisor, Your Firm Name</p><p class="sub2">'+PH('By approving, you confirm you have reviewed the attached copy.')+'</p><div class="big"><button class="lbtn g" data-act="landdo" data-v="approved">Confirm approval</button><button class="lbtn o" data-act="landback">Back</button></div>';
  else inner='<h2>Compliance review</h2><p><b>'+POST+'</b><br>Sent by Jane Advisor, Your Firm Name on Dec 11, 2026</p><p class="sub2">'+PH('Please review the copy attached to the email, then choose.')+'</p><div class="big"><button class="lbtn g" data-act="landgo" data-go="approve">Approve</button><button class="lbtn r" data-act="landgo" data-go="decline">Decline</button></div>';
  return '<div class="page"><div class="browser"><div class="bar">🔒 example.com/compliance-review/Xk9… (one-time token)</div><div class="bd">'+inner+'</div></div><div class="sub2" style="text-align:center">Opening the link only shows this page. The decision is recorded on the second click (POST), so a mail scanner that opens links can\'t decide for compliance.</div></div>';
}
function note(){
  const O={a:'A: the Sent details dialog gets one Approve button. It opens the existing "Confirm compliance approval" dialog (type APPROVED) and the chip goes ✓ Sent → Confirmed. Nothing about Decline.',
   b:'B: A, plus a Decline button with a short dialog (optional reason). The chip goes ✓ Sent → Declined by compliance, a label that already exists in staging but nothing sets it yet.',
   c:'C: compliance answers from one-time links in the compliance email. Use <b>Step</b> to walk it: the email, the page the link opens, then Email Campaigns, where the chip updates by itself. The advisor\'s own copy has no links.'};
  return '<div class="note"><b>What the regular chip does today:</b> it has no Approve or Decline on the chip. When the advisor presses Send or Schedule, a "Confirm compliance approval" dialog opens (type APPROVED, owner or admin only), and the chip then reads Confirmed. Clicking "Pending confirmation" after the copy went out only opens a read-only review dialog. There is no Decline for compliance anywhere yet. '+O[OPT]+' Purple dashed outlines mark new UI. <span class="mock-ph">PLACEHOLDER</span> marks wording that is not approved copy. Fixtures are generic.</div>';
}
function bar(){
  const oth=['a','b','c'].filter(x=>x!==OPT);
  const B=(k,v,l,cur)=>'<button data-k="'+k+'" data-v="'+v+'" class="'+(cur===v?'on':'')+'">'+l+'</button>';
  let h='<a href="index.html">← #1250 approve hub</a><b>'+NAMES[OPT]+'</b>';
  h+='<span class="grp"><span class="lbl">Chip</span>'+B('stage','sent','Before: ✓ Sent',S.stage)+B('stage','approved','After: Confirmed',S.stage)+(decl()||OPT==='c'?B('stage','declined','After: Declined',S.stage):'')+'</span>';
  h+='<span class="grp"><span class="lbl">Viewing as</span>'+B('role','owner','Jane Advisor (owner)',S.role)+B('role','admin','Admin',S.role)+B('role','none','Other user',S.role)+'</span>';
  if(OPT!=='c') h+='<span class="grp"><span class="lbl">Result</span>'+B('sim','ok','Works',S.sim)+B('sim','error','Error',S.sim)+B('sim','already','Already handled',S.sim)+'</span>';
  else h+='<span class="grp"><span class="lbl">Step</span>'+B('view','email','1 Email',S.view)+B('view','landing','2 Page',S.view)+B('view','list','3 Email Campaigns',S.view)+'</span><span class="grp"><span class="lbl">Link</span>'+B('link','open','Open',S.link)+B('link','used','Used',S.link)+B('link','expired','Expired',S.link)+'</span>';
  h+='<span class="grp"><button data-t="phone" class="'+(S.phone?'on':'')+'">390 phone</button><button data-t="today" class="bug '+(S.today?'on':'')+'">Show today</button><button data-t="nonew" class="'+(S.nonew?'':'on')+'">Mark new</button></span><span class="sp"></span>'+oth.map(o=>'<a href="'+FILES[o]+'?stage='+S.stage+'">Option '+o.toUpperCase()+' →</a>').join(' ')+' <a href="../1250/">#1250</a>';
  return h;
}
function baStrip(){
  return '<div class="ba"><div><span class="lbl2">Before</span>'+chip('sent')+'<span class="cap" style="display:inline;margin-left:6px">Dec 11, 9:12 AM</span></div><span class="arrow">→</span><div><span class="lbl2">After approve</span>'+chip('approved')+'</div>'+(OPT!=='a'?'<span style="color:#7a8ba3">or</span><div><span class="lbl2">After decline</span>'+chip('declined')+'</div>':'')+'<div class="sub2" style="flex:1;min-width:200px">Real chip look: small MUI chip. "Confirmed" and "Declined by compliance" are the regular chip\'s own labels and colours (filled success / error). The Sent chip is outlined success.</div></div>';
}
function render(){
  document.getElementById('bar').innerHTML=bar();
  document.body.classList.toggle('nonew',S.nonew);
  const d=document.getElementById('dev');d.className=S.phone?'phone':(innerWidth<560?'narrow':'');
  let main;const steps=OPT==='c'&&S.view!=='list';
  if(S.today){S.det=false;S.conf='';main=listSurface().replace(cell(),'<span class="mc oo">✓ Sent</span><span class="cap">Dec 11, 9:12 AM</span>')+'<div class="page" style="padding-top:0"><div class="alert err"><span class="ai">!</span><div class="am"><b>Today:</b> once the compliance copy went out with the post, the chip is just "✓ Sent". The details dialog has no way to record the officer\'s answer, and the chip never becomes Confirmed. (The regular send/schedule gate doesn\'t apply to these campaigns.)</div></div></div>';}
  else if(steps&&S.view==='email') main='<div class="appbar" style="background:#455a64"><span class="lg"></span>Compliance officer\'s inbox (compliance@example.com)</div>'+emailView();
  else if(steps) main='<div class="appbar" style="background:#455a64"><span class="lg"></span>Compliance officer\'s browser</div>'+landingView();
  else main=listSurface();
  const top=(S.today||steps)?'':'<div style="padding:0 20px;max-width:1100px;margin:0 auto">'+baStrip()+'</div>';
  const ov=(!steps&&S.det?detailsDlg():'')+(S.conf?confirmDlg():'');
  d.innerHTML='<div class="surf"><div>'+top+main+'</div>'+ov+'</div>';
  document.getElementById('notes').innerHTML=note();
  const u=new URL(location);u.searchParams.set('stage',S.stage);['role','sim','view','link'].forEach(k=>{const dv={role:'owner',sim:'ok',view:'list',link:'open'}[k];S[k]&&S[k]!==dv?u.searchParams.set(k,S[k]):u.searchParams.delete(k);});S.det?u.searchParams.set('det','1'):u.searchParams.delete('det');S.conf?u.searchParams.set('conf',S.conf):u.searchParams.delete('conf');['phone','today'].forEach(k=>S[k]?u.searchParams.set(k,'1'):u.searchParams.delete(k));history.replaceState(null,'',u);
}
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3200);}
function submit(v){
  S.busy=true;S.err='';render();
  setTimeout(()=>{
    S.busy=false;
    if(S.sim==='error'){S.err=v==='approved'?'Failed to confirm':"Couldn't record this. Check your connection and try again.";render();return;}
    S.stage=v;S.conf='';S.typed='';render();
    toast(S.sim==='already'?'Already recorded by someone else at 8:01 AM. Showing the saved decision.':(v==='approved'?'Mock: recorded. Chip now reads Confirmed.':'Mock: recorded. Chip now reads Declined by compliance.'));
  },700);
}
document.addEventListener('input',e=>{
  if(e.target.id==='tb'){S.typed=e.target.value;const p=e.target.selectionStart;S.err='';render();const t=document.getElementById('tb');if(t){t.focus();t.setSelectionRange(p,p);}}
  if(e.target.id==='rs'){S.reason=e.target.value;}
});
document.addEventListener('click',ev=>{
  const t=ev.target.closest('button,[data-act]');if(!t)return;
  if(t.dataset.k){S[t.dataset.k]=t.dataset.v;if(t.dataset.k==='stage'||t.dataset.k==='role'){S.det=false;S.conf='';S.typed='';S.err='';}S.how='';render();return;}
  if(t.dataset.t){S[t.dataset.t]=!S[t.dataset.t];render();return;}
  const a=t.dataset.act;
  if(a==='det'){if(!canAct())return;S.det=true;render();return;}
  if(a==='closedet'){S.det=false;render();return;}
  if(a==='aprv'){S.conf='A';S.typed='';S.err='';render();return;}
  if(a==='decl'){S.conf='D';S.err='';render();return;}
  if(a==='cancelc'){S.conf='';S.typed='';S.err='';render();return;}
  if(a==='doconf'){submit(S.conf==='A'?'approved':'declined');return;}
  if(a==='resendlinks'){toast('Mock: sends a fresh email with new links. The old links stop working.');return;}
  if(a==='view-email'){S.det=false;S.view='email';render();return;}
  if(a==='view-landing'){S.det=false;S.view='landing';S.how=t.dataset.go||'';render();return;}
  if(a==='landgo'){S.how=t.dataset.go;render();return;}
  if(a==='landback'){S.how='';render();return;}
  if(a==='landdo'){S.stage=t.dataset.v;S.how='';S.link='open';render();toast('Mock: decision recorded. In Email Campaigns the chip now reads '+(t.dataset.v==='approved'?'Confirmed':'Declined by compliance')+'.');return;}
});
addEventListener('resize',()=>{clearTimeout(render.t);render.t=setTimeout(render,150);});
render();
})();
