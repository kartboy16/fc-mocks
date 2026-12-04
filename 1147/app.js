(function(){
const DIR=window.DIR||'A';
const FILES={A:'a-fill-and-tell.html',B:'b-review-step.html',C:'c-suggest-accept.html'};
const NAMES={A:'A. Fill, then tell (recommended)',B:'B. One-time review step',C:'C. Suggest, advisor accepts'};
const P=new URLSearchParams(location.search);
if(P.has('phone')||innerWidth<700)document.body.classList.add('phone');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const svg=s=>'data:image/svg+xml;utf8,'+encodeURIComponent(s);
const LOGO=svg('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96" viewBox="0 0 320 96"><rect width="320" height="96" fill="#fff"/><rect x="12" y="20" width="56" height="56" rx="12" fill="#256aa6"/><text x="40" y="58" font-family="Arial" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">YF</text><text x="82" y="57" font-family="Arial" font-size="24" font-weight="700" fill="#1e2a4a">Your Firm Name</text></svg>');
const LOGO2=svg('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96" viewBox="0 0 320 96"><rect width="320" height="96" fill="#fff"/><circle cx="40" cy="48" r="28" fill="#2e7d6b"/><text x="40" y="57" font-family="Arial" font-size="24" font-weight="700" fill="#fff" text-anchor="middle">YF</text><text x="82" y="57" font-family="Arial" font-size="24" font-weight="700" fill="#2e7d6b">Your Firm Name</text></svg>');
const HEAD=svg('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#cfd8e3"/><circle cx="200" cy="160" r="70" fill="#8a9bb0"/><ellipse cx="200" cy="360" rx="130" ry="110" fill="#8a9bb0"/></svg>');
const HEAD2=svg('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#e6d8c8"/><circle cx="200" cy="160" r="70" fill="#a58a6e"/><ellipse cx="200" cy="360" rx="130" ry="110" fill="#a58a6e"/></svg>');
const SITES={live:{u:'https://example-advisor.ca',l:'your live website'},cfg:{u:'https://old-site.example',l:'the website in your settings'},prof:{u:'https://profile-site.example',l:'the website in your profile'}};
const host=u=>String(u||'').replace(/^https?:\/\//,'').replace(/\/$/,'');
const SCN=[['ok','Found everything'],['loading','Looking…'],['nologo','No logo found'],['nohead','No headshot found'],['small','Image too small'],['format','Wrong format'],['unreach','Site unreachable'],['nosite','No website on file'],['kept','Already set'],['mismatch','Websites differ'],['mismatch2','No live site (fallback)']];
const row=(o)=>Object.assign({val:'',orig:'',src:'none',st:'filled',edited:false,applied:true,note:''},o);
function scenario(k){
 const R={
  company:row({val:'Your Firm Name',orig:'Your Firm Name',src:'profile'}),
  fromName:row({val:'Jane Advisor',orig:'Jane Advisor',src:'profile'}),
  logo:row({val:LOGO,orig:LOGO,src:'web',note:'320 \u00d7 96 px \u00b7 PNG'}),
  head:row({val:HEAD,orig:HEAD,src:'web',note:'400 \u00d7 400 px \u00b7 JPG'})
 };
 const sites={live:SITES.live.u,cfg:'',prof:''};let used='live';
 const no=(r,st,extra)=>Object.assign(r,{val:'',orig:'',src:'none',st},extra||{});
 if(k==='loading'){no(R.logo,'loading');no(R.head,'loading');}
 if(k==='nologo')no(R.logo,'nf');
 if(k==='nohead')no(R.head,'nf');
 if(k==='small')no(R.logo,'small',{detail:'48 \u00d7 48 px'});
 if(k==='format'){no(R.logo,'svg');R.head.note='Converted from WebP to JPG';}
 if(k==='unreach'){no(R.logo,'unreach');no(R.head,'unreach');}
 if(k==='nosite'){sites.live='';used='';no(R.logo,'nosite');no(R.head,'nosite');}
 if(k==='kept'){Object.assign(R.company,{val:'Your Firm Name Inc.',orig:'',src:'mine',st:'kept'});Object.assign(R.logo,{val:LOGO2,orig:'',src:'mine',st:'kept',note:'Your existing logo'});}
 if(k==='mismatch'){sites.cfg=SITES.cfg.u;sites.prof=SITES.prof.u;}
 if(k==='mismatch2'){sites.live='';sites.cfg=SITES.cfg.u;sites.prof=SITES.prof.u;used='cfg';}
 return {R,sites,used};
}
let S={v:P.get('v')||'setup',state:P.get('state')||'ok',ls:P.get('ls')||'none',play:P.get('play')||'',dlg:P.get('dlg')==='1',toast:'',up:'',upErr:'',pick:P.get('pick')==='1',banner:'on',applied:false,sugOK:false,lname:'General',ldef:true,created:false,defs:{},swdlg:P.get('v')==='switch'&&P.get('dlg')!=='0',lsug:''};
let M=scenario(S.state);
function applyDir(){
 const R=M.R;
 Object.keys(R).forEach(k=>{const r=R[k];
  if(r.st==='filled'&&r.val&&r.src!=='mine'){
   if(DIR==='A')r.applied=true;
   if(DIR==='B')r.applied=S.applied;
   if(DIR==='C'){r.applied=false;r.st='sug';}
  }});
}
applyDir();
{const pvw=S.v==='preview'&&P.get('pend')!=='1'&&!S.play;if(pvw&&DIR==='B'){S.applied=true;applyDir();}if(pvw&&DIR==='C'){useAll();}}
if(S.play){const fin=S.play;S.state='loading';M=scenario('loading');applyDir();later(2200,()=>{S.state=fin;M=scenario(fin);S.applied=false;applyDir();render();});}
function later(ms,fn){setTimeout(fn,ms)}
function href(o){const q=Object.assign({v:S.v,state:S.state,ls:S.ls},o||{});const p=new URLSearchParams();
 if(q.v!=='setup')p.set('v',q.v);if(q.state!=='ok')p.set('state',q.state);if(q.v==='lists'&&q.ls!=='none')p.set('ls',q.ls);if(q.dlg)p.set('dlg','1');if(q.play)p.set('play',q.play);if(q.pend)p.set('pend','1');
 if(P.has('phone'))p.set('phone','1');const s=p.toString();return (o&&o.file||location.pathname.split('/').pop())+(s?'?'+s:'');}
function bar(){
 const dirs=['A','B','C'].map(x=>`<a class="b ${x===DIR?'on':''}" href="${FILES[x]}${location.search}">${x}</a>`).join('');
 const views=[['switch','Switch to FTT Mail'],['setup','Sender profile'],['lists','Lists'],['preview','Email preview']].map(([k,l])=>`<a class="b ${S.v===k?'on':''}" href="${href({v:k,dlg:0})}">${l}</a>`).join('');
 let extra='';
 if(S.v==='lists'){extra=`<span class="lab">Lists</span><span class="grp">${[['none','No lists yet'],['has','Already has lists'],['dlg','Create dialog']].map(([k,l])=>k==='dlg'?`<a class="b ${S.dlg?'on':''}" href="${href({ls:'none',dlg:1})}">${l}</a>`:`<a class="b ${!S.dlg&&S.ls===k?'on':''}" href="${href({ls:k,dlg:0})}">${l}</a>`).join('')}</span>`;}
 else extra=`<span class="lab">${S.v==='switch'?'Website result after switch':'Scenario'}</span><span class="grp">${SCN.map(([k,l])=>`<a class="b ${S.state===k?'on':''}" href="${href({state:k,dlg:S.v==='switch'?1:0,play:0})}">${l}</a>`).join('')}</span>`;
 if(S.v==='preview'&&DIR!=='A'){const pe=P.get('pend')==='1';extra+=`<span class="lab">${DIR==='B'?'Review step':'Suggestions'}</span><span class="grp"><a class="b ${!pe?'on':''}" href="${href({pend:0})}">${DIR==='B'?'After confirm':'Accepted'}</a><a class="b ${pe?'on':''}" href="${href({pend:1})}">${DIR==='B'?'Before confirm':'Not accepted yet'}</a></span>`;}
 const ph=P.has('phone');const p=new URLSearchParams(location.search);if(ph)p.delete('phone');else p.set('phone','1');
 return `<div class="mockbar"><span class="lab">Direction</span><span class="grp">${dirs}</span><span class="lab">View</span><span class="grp">${views}</span>${extra}<span class="sp"></span><a class="b" href="./">Hub</a><a class="b ${ph?'on':''}" href="${location.pathname.split('/').pop()}?${p.toString()}">Phone 390</a></div>
 <div class="banner">Design mock for issue #1147 \u00b7 ${esc(NAMES[DIR])} \u00b7 Nothing is saved or sent \u00b7 Dashed outline or amber underline = new UI or new copy to confirm \u00b7 Generic names only</div>`;
}
const ph=t=>`<span class="ph" title="Proposed copy, needs a confirm">${t}</span>`;
function siteInfo(){const k=M.used;return k?{u:M.sites[k],l:SITES[k].l,h:host(M.sites[k])}:{u:'',l:'',h:''};}
/* ---------- badges ---------- */
function meta(k){
 const r=M.R[k];let h='';
 const orig=k==='company'||k==='fromName';
 if(r.st==='sug')h+=`<span class="bd sug new">Suggestion${r.src==='web'?' \u00b7 from your website':' \u00b7 from your profile'}</span>`;
 else if(r.edited)h+=`<span class="bd mine new">Edited by you</span>`;
 else if(r.val&&r.src==='web'&&r.applied)h+=`<span class="bd web new">\u2713 From your website</span><span style="color:var(--muted)">${esc(siteInfo().h)}</span>`;
 else if(r.val&&r.src==='profile'&&r.applied)h+=`<span class="bd prof new">\u2713 From your profile</span>`;
 else if(r.val&&r.src==='mine'&&r.st==='kept')h+=`<span class="bd kept new">Yours \u00b7 left as is</span>`;
 if(r.edited&&r.orig)h+=`<button class="lk" data-act="reset" data-k="${k}">${orig?'Reset to \u201c'+esc(r.orig)+'\u201d':'Reset to the one from your website'}</button>`;
 if(DIR==='C'&&r.st==='dismissed'&&r.orig)h+=`<button class="lk" data-act="again" data-k="${k}">Show the suggestion again</button>`;
 return h;
}
/* ---------- rows ---------- */
const LAB={company:['Company name','Shown in your emails'],fromName:['From Name','What recipients see as the sender'],logo:['Logo','Email header'],head:['Headshot','Email footer']};
function textRow(k){
 const r=M.R[k];let val;
 if(r.st==='sug'){val=`<div class="sugbox"><div style="font-size:15px;font-weight:500">${esc(r.val)}</div><div class="btns" style="margin-top:8px"><button class="mb sm pri" data-act="use" data-k="${k}">Use this</button><button class="mb sm" data-act="no" data-k="${k}">Not this</button></div></div>`;}
 else val=`<input class="inp" data-k="${k}" value="${esc(r.val)}" placeholder="${k==='company'?'Your company name':'Your name'}">`;
 return `<div class="fr" id="r-${k}"><div class="fl"><label>${LAB[k][0]}</label><span class="hint">${LAB[k][1]}</span></div><div>${val}</div><div class="fm" data-meta="${k}">${meta(k)}</div></div>`;
}
function imgRow(k){
 const r=M.R[k];const isL=k==='logo';const nm=isL?'logo':'headshot';const s=siteInfo();
 let val='';
 const up=(txt)=>`<button class="mb sm ol" data-act="up" data-k="${k}">${txt}</button>`;
 const thumb=(src,cls)=>`<div class="thumb ${cls}"><img src="${src}" alt="${isL?'Your Firm Name logo':'Jane Advisor headshot'}"></div>`;
 const none=`<div class="thumb ${isL?'logo':'head'} empty">No ${nm}<br>yet</div>`;
 if(r.st==='loading')val=`<div class="fetching"><div class="skel" style="width:${isL?160:84}px;height:${isL?64:84}px;${isL?'':'border-radius:50%'}"></div><div>Looking for your ${nm} on ${esc(s.h||'your website')}\u2026<br><span style="font-size:12.5px">You can keep going, we\u2019ll fill it in when we find it.</span></div></div>`;
 else if(r.st==='sug')val=`<div class="sugbox"><div class="imgbox">${thumb(r.val,isL?'logo':'head')}<div><div style="font-size:13px;color:var(--muted)">Found on ${esc(s.h)}${r.note?'<br>'+esc(r.note):''}</div><div class="btns" style="margin-top:8px"><button class="mb sm pri" data-act="use" data-k="${k}">Use this</button><button class="mb sm" data-act="no" data-k="${k}">Not this one</button></div></div></div></div>`;
 else if(r.val)val=`<div class="imgbox">${thumb(r.val,isL?'logo':'head')}<div><div style="font-size:13px;color:var(--muted)">${esc(r.note||'')}</div><div class="btns" style="margin-top:6px">${up('Replace')}<button class="mb sm" data-act="rm" data-k="${k}">Remove</button></div></div></div>`;
 else if(r.st==='nf')val=`<div class="al warn">${ph(`We couldn\u2019t find a ${nm} on ${esc(s.h)}.`)}<div class="btns">${up('Upload '+nm)}</div></div>`;
 else if(r.st==='small')val=`<div class="al warn">${ph(`We found a ${nm} on ${esc(s.h)} but it\u2019s too small (${esc(r.detail||'48 \u00d7 48 px')}). We need at least ${isL?'100 \u00d7 32':'150 \u00d7 150'} px.`)}<div class="btns">${up('Upload a larger '+nm)}</div></div>`;
 else if(r.st==='svg')val=`<div class="al warn">${ph(`The ${nm} on your website is an SVG. Outlook can\u2019t show SVG images in email. Upload a PNG or JPG version.`)}<div class="btns">${up('Upload '+nm)}</div></div>`;
 else if(r.st==='unreach')val=`<div class="al err">${ph(`We couldn\u2019t reach ${esc(s.h)} just now.`)} Your name and company are filled in. You can add your ${nm} yourself, or try again.<div class="btns"><button class="mb sm pri" data-act="retry">Try again</button>${up('Upload '+nm)}</div></div>`;
 else if(r.st==='nosite')val=`<div class="al info">${ph('Add your website above and we\u2019ll look for your '+nm+'.')} Or add one yourself.<div class="btns">${up('Upload '+nm)}</div></div>`;
 else val=`<div class="imgbox">${none}<div><div class="btns">${up('Upload '+nm)}</div><div class="helper">JPG, PNG or GIF, up to 5 MB.</div></div></div>`;
 return `<div class="fr" id="r-${k}"><div class="fl"><label>${LAB[k][0]}</label><span class="hint">${LAB[k][1]}</span></div><div>${val}</div><div class="fm" data-meta="${k}">${meta(k)}</div></div>`;
}
function siteRow(){
 const s=siteInfo();let val;
 if(!M.used){val=`<div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="siteIn" style="flex:1;min-width:180px" placeholder="https://" value=""><button class="mb pri" data-act="savesite">Save and look</button></div><div class="helper">${ph('We\u2019ll use this to find your logo and headshot.')}</div>`;}
 else{
  const others=Object.keys(M.sites).filter(k=>M.sites[k]&&k!==M.used);
  val=`<div class="sitebar"><span>Looked on <b>${esc(s.h)}</b> (${esc(s.l)})</span><button class="lk" data-act="pick">Use a different website</button></div>`;
  if(others.length&&!S.pick)val+=`<div class="helper">${ph('We also have '+others.map(k=>host(M.sites[k])+' ('+SITES[k].l+')').join(' and ')+' on file.')}</div>`;
  if(S.pick){val+=`<div class="sitepick">${Object.keys(M.sites).filter(k=>M.sites[k]).map(k=>`<label><input type="radio" name="sp" value="${k}" ${k===M.used?'checked':''}><span><span class="u">${esc(host(M.sites[k]))}</span><br><span class="w">${esc(SITES[k].l)}${k===M.used?' \u00b7 in use':''}</span></span></label>`).join('')}<div class="btns" style="margin-top:8px"><button class="mb sm pri" data-act="lookagain">Look again</button><button class="mb sm" data-act="pick">Cancel</button></div><div class="helper">${ph('Only fills a logo or headshot you haven\u2019t set. Anything you\u2019ve added stays.')}</div></div>`;}
 }
 return `<div class="fr" id="r-site"><div class="fl"><label>Website</label><span class="hint">Where we look for images</span></div><div>${val}</div><div class="fm"></div></div>`;
}
/* ---------- banners ---------- */
function banner(){
 if(DIR!=='A'||S.banner==='off')return '';
 const s=siteInfo();let t,tone='ok',act='';
 const st=S.state;
 if(S.banner==='undone'){tone='info';t=ph('Auto-fill undone. Your sender profile is back to how it was.');act=`<button class="mb sm ol" data-act="redo">Fill again</button>`;}
 else if(st==='loading'){tone='info';t=ph(`Setting up your sender profile from ${esc(s.h||'your profile')}\u2026`);}
 else if(st==='unreach'){tone='warn';t=ph(`We couldn\u2019t read ${esc(s.h)}. We filled in your name and company; add your logo and headshot below.`);act=`<button class="mb sm ol" data-act="retry">Try again</button>`;}
 else if(st==='nosite'){tone='info';t=ph('We filled in your name and company. Add your website and we\u2019ll look for your logo and headshot.');}
 else if(st==='kept'){t=ph('We filled in the blanks and left what you\u2019d already set alone. Change anything, anytime.');act=`<button class="mb sm ol" data-act="undo">Undo</button>`;}
 else if(['nologo','nohead','small','format'].includes(st)){tone='warn';t=ph(`We filled in what we could from ${esc(s.h)} and your profile. Add the rest below, and change anything, anytime.`);act=`<button class="mb sm ol" data-act="undo">Undo</button>`;}
 else{t=ph(`We filled in your sender profile from ${esc(s.h)} and your profile. Check it, and change anything, anytime.`);act=`<button class="mb sm ol" data-act="undo">Undo</button>`;}
 return `<div class="tb ${tone} new"><span>${t}</span><span class="btns">${act}<button class="x" data-act="bx" aria-label="Dismiss">\u00d7</button></span></div>`;
}
/* ---------- email preview ---------- */
function useVal(k){const r=M.R[k];return r.applied&&r.val?r.val:'';}
function preview(opts){
 const logo=useVal('logo'),head=useVal('head'),fn=useVal('fromName')||'',co=useVal('company')||'';
 const eh=logo?`<img src="${logo}" alt="Logo">`:`<div class="noimg" style="width:150px;height:44px">No logo yet</div>`;
 const ef=`${head?`<img class="hs" src="${head}" alt="Headshot">`:`<div class="noimg" style="width:56px;height:56px;border-radius:50%;font-size:10px">No photo</div>`}<div><div class="nm">${esc(fn||'Your name')}</div><div>${esc(co||'Your company')}</div><div>123 Example Street, Vancouver, BC</div></div>`;
 return `<div class="eframe"><div class="ehead"><div><b>From</b>${esc(fn||'(no name)')} &lt;jane@example-advisor.ca&gt;</div><div><b>To</b>John Sample</div><div><b>Subject</b>December market update</div></div><div class="ebody"><div class="em"><div class="eh">${eh}</div><div class="ec"><p>Hi John,</p><p>Sample message text goes here. This is only a stand-in so you can see the header and footer around it.</p></div><div class="ef">${ef}</div></div></div></div>
 <div class="cap">${opts&&opts.cap||'Sample email. Header, footer and the unsubscribe wording come from your existing template, unchanged by this proposal.'}</div>`;
}
/* ---------- views ---------- */
function reviewCard(){ // B
 const R=M.R;const s=siteInfo();const loading=R.logo.st==='loading';
 const rows=['company','fromName'].map(textRow).join('')+siteRow()+['logo','head'].map(imgRow).join('');
 return `<div class="rev new"><h2>${ph('Review your sender profile')}</h2><div class="cs">${ph('We found these from '+esc(s.h||'your profile')+'. Nothing goes into your emails until you confirm. Edit anything first.')}</div>${rows}
 <div class="foot"><button class="mb" data-act="skipB">${ph('Skip, I\u2019ll fill these in myself')}</button><button class="mb pri" data-act="apply" ${loading?'disabled':''}>${ph('Looks good, use these')}</button></div></div>`;
}
function setupView(){
 const R=M.R;
 let left;
 if(DIR==='B'&&!S.applied&&S.bskip!==true)left=reviewCard();
 else{
  let head='';
  if(DIR==='C'){const n=Object.keys(R).filter(k=>R[k].st==='sug').length;if(n)head=`<div class="tb info new"><span>${ph(`We found ${n} suggestion${n>1?'s':''} for your sender profile. Nothing is used until you accept it.`)}</span><span class="btns"><button class="mb sm pri" data-act="useall">${ph('Use all suggestions')}</button></span></div>`;}
  if(DIR==='B'&&S.applied)head=`<div class="tb ok new"><span>${ph('Sender profile saved. Change anything, anytime.')}</span><button class="x" data-act="bx">\u00d7</button></div>`;
  left=`${head}<div class="card"><h2>Sender profile</h2><div class="cs">What recipients see on your FTT Mail emails.</div>${['company','fromName'].map(textRow).join('')}${siteRow()}${['logo','head'].map(imgRow).join('')}</div>`;
 }
 const other=`<div class="card stub"><h2>Email address</h2><div class="cs">Sending address and domain. Unchanged by this proposal.</div><input class="inp ro" value="jane@example-advisor.ca" readonly></div>`;
 return `<div class="main"><div class="pagehead"><div><h1>FTT Mail</h1><p>Sender profile, lists and sending settings.</p></div></div><div class="tabs"><span class="on">Settings</span><span>Lists</span><span>Contacts</span><span>Campaigns</span></div>
 ${DIR==='A'?banner():''}<div class="grid2"><div>${left}${other}</div><div class="sticky"><div class="pvbar"><b>Email preview</b><span class="newtag">live</span></div>${preview()}</div></div></div>`;
}
function previewView(){
 const R=M.R;
 const rowsT=[['From Name','fromName',r=>r.val?(r.applied?`Shown as the sender: ${esc(r.val)}`:'Not used yet'):'Empty'],['Company name','company',r=>r.val?(r.applied?`Shown in the footer: ${esc(r.val)}`:'Not used yet'):'Empty'],['Logo','logo',r=>r.val?(r.applied?'In the header, '+(r.src==='web'?'from your website':r.src==='mine'?'added by you':''):'Not used yet'):'None, header shows an empty box'],['Headshot','head',r=>r.val?(r.applied?'In the footer, '+(r.src==='web'?'from your website':r.src==='mine'?'added by you':''):'Not used yet'):'None, footer shows an empty box']];
 const list=rowsT.map(([l,k,f])=>`<tr><td><b>${l}</b></td><td>${f(R[k])}</td></tr>`).join('');
 return `<div class="main"><div class="pagehead"><div><h1>Email preview</h1><p>Your header and footer with the sender profile filled in.</p></div><a class="mb ol" style="text-decoration:none;display:inline-flex;align-items:center" href="${href({v:'setup'})}">Edit sender profile</a></div>
 <div class="grid2"><div>${preview({cap:'Sample email. Header, footer and the unsubscribe wording come from your existing template, unchanged by this proposal.'})}</div><div><div class="card"><h2>What\u2019s in your emails</h2><div class="cs">Updates as you edit.</div><table><tbody>${list}</tbody></table></div></div></div></div>`;
}
function switchView(){
 const dlg=S.swdlg?`<div class="ov"><div class="dlg"><div class="dt">Switch to FTT Mail?</div><div class="db">You\u2019re about to switch your email provider to FTT Mail. Your Mailchimp data stays in Mailchimp \u2014 only future sends in this app will use FTT Mail. A future tool will help you import your Mailchimp contacts.<div style="margin-top:10px" class="new">${ph('We\u2019ll also fill in your sender profile from your website and profile. You can change all of it afterwards.')}</div> Continue?</div><div class="df"><button class="mb" data-act="swx">Cancel</button><button class="mb pri" style="background:#ed6c02" data-act="swgo">Switch</button></div></div></div>`:'';
 return `<div class="main"><div class="pagehead"><div><h1>Email Campaigns</h1><p>Mailchimp settings.</p></div></div><div class="tabs"><span class="on">Settings</span><span>Campaigns</span></div>
 <div class="card stub"><h2>Compliance</h2><div class="cs">Unchanged.</div></div>
 <div class="card" style="background:#f3f6fa"><h2>Email provider</h2><div class="cs">Switch future sends in this app to FTT Mail. Your Mailchimp data stays in Mailchimp.</div><button class="mb ol" style="color:#ed6c02;border-color:#ed6c02" data-act="swopen">Switch to FTT Mail</button></div></div>${dlg}`;
}
function listsView(){
 const none=S.ls==='none'&&!S.created;
 let rows=`<tr><td><b>All subscribers</b><div class="sub" style="font-size:12.5px;color:var(--muted)">Everyone on FTT Mail</div></td><td>${none?'0':'160'}</td><td></td><td class="r"></td></tr>`;
 const mk=(id,n,c,d)=>{const def=S.defs[id]!==undefined?S.defs[id]:d;return `<tr><td><b>${esc(n)}</b></td><td>${c}</td><td>${def?`<span class="mc success new">Default</span>`:''}</td><td class="r"><button class="lk" data-act="${def?'rmdef':'mkdef'}" data-id="${id}">${def?'Remove default':'Make default'}</button></td></tr>`;};
 if(S.ls==='has'||S.ls==='second'){rows+=mk('l1','Clients',120,false)+mk('l2','Prospects',40,false);}
 if(S.created)rows+=mk('gen',S.lname||'General',0,S.ldef);
 const empty=none?`<div class="empty"><b>No lists yet</b><br>Create a list to group your contacts.<div style="margin-top:12px"><button class="mb pri" data-act="mklist">Create list</button></div></div>`:'';
 let dlg='';
 if(S.dlg){
  const first=S.ls==='none';
  let inner;
  if(DIR==='C'&&first&&!S.sugOK&&!S.lsugNo){
   inner=`<div class="sugbox new"><div style="font-weight:600">${ph('Suggested: name it General and make it your default list')}</div><div class="helper">${ph('A default list is pre-selected when you send a campaign. You can change this anytime.')}</div><div class="btns" style="margin-top:8px"><button class="mb sm pri" data-act="usesug">${ph('Use suggestion')}</button><button class="mb sm" data-act="nosug">${ph('I\u2019ll choose myself')}</button></div></div>`;
  }else{
   const pre=first&&!(DIR==='C'&&S.lsugNo);
   inner=`<label class="lbl">List name</label><input class="inp" id="lname" value="${esc(S.lnameDraft!=null?S.lnameDraft:(pre?'General':''))}" placeholder="List name"><label class="lbl">Description (optional)</label><input class="inp" id="ldesc" value=""><label class="chk ${first?'new':''}"><input type="checkbox" id="ldef" ${(S.ldefDraft!=null?S.ldefDraft:(first&&DIR!=='C'||S.sugOK))?'checked':''}><span>${ph('Use as my default list')}<div class="helper">${ph('A default list is pre-selected when you send a campaign. Change it anytime from the lists table.')}</div></span></label>`;
  }
  dlg=`<div class="ov"><div class="dlg"><div class="dt">Create list</div><div class="db">${inner}</div><div class="df"><button class="mb" data-act="lx">Cancel</button><button class="mb pri" data-act="lcreate">Create</button></div></div></div>`;
 }
 return `<div class="main"><div class="pagehead"><div><h1>FTT Mail</h1><p>Sender profile, lists and sending settings.</p></div><button class="mb pri" data-act="mklist">Create list</button></div><div class="tabs"><span>Settings</span><span class="on">Lists</span><span>Contacts</span><span>Campaigns</span></div>
 <div class="card" style="padding:6px 8px"><table><thead><tr><th>List</th><th>Contacts</th><th>Default</th><th class="r">Action</th></tr></thead><tbody>${rows}</tbody></table>${empty}</div>
 <p class="cap">${DIR==='C'?'First list: the dialog suggests General and a default; nothing is applied until the advisor accepts.':'First list: the name is pre-filled with General and \u201cUse as my default list\u201d is ticked. Rename or untick before Create. Later lists are not default.'} Default lists are pre-selected when sending, same as today\u2019s Default lists setting.</p></div>${dlg}`;
}
/* ---------- upload dialog ---------- */
function upDlg(){
 if(!S.up)return '';const k=S.up;const isL=k==='logo';const nm=isL?'logo':'headshot';
 return `<div class="ov"><div class="dlg"><div class="dt">${isL?'Upload logo':'Upload headshot'}</div><div class="db"><div class="helper" style="margin:0 0 8px">JPG, PNG or GIF, up to 5 MB.</div>${S.upErr?`<div class="al err">${S.upErr}</div>`:''}<div class="sample"><div class="helper">This mock can\u2019t open your files. Pick a sample:</div><button class="mb ol" data-act="up-ok">Sample ${nm} (works)</button><button class="mb ol" data-act="up-small">Sample ${nm}, too small</button><button class="mb ol" data-act="up-bad">Sample ${nm}.svg (wrong format)</button></div></div><div class="df"><button class="mb" data-act="up-x">Cancel</button></div></div></div>`;
}
/* ---------- render ---------- */
function render(){
 const body=({switch:switchView,setup:setupView,lists:listsView,preview:previewView})[S.v]();
 document.getElementById('root').innerHTML=bar()+body+(S.v!=='lists'?upDlg():upDlg())+(S.toast?`<div class="snack">${esc(S.toast)}</div>`:'');
 const ov=document.querySelector('.ov');if(ov){const b=document.querySelector('.mockbar'),n=document.querySelector('.banner');ov.style.top=(b.offsetHeight+n.offsetHeight)+'px';}
}
function toast(t){S.toast=t;render();later(2600,()=>{S.toast='';render();});}
function useAll(){Object.keys(M.R).forEach(k=>{const r=M.R[k];if(r.st==='sug'){r.st='filled';r.applied=true;}});}
function look(finalKey,ms){Object.assign(M.R.logo,{st:'loading',val:'',orig:''});Object.assign(M.R.head,{st:'loading',val:'',orig:''});render();later(ms||1800,()=>{const f=scenario(finalKey);['logo','head'].forEach(k=>{if(!M.R[k].edited||M.R[k].val==='')M.R[k]=f.R[k];});S.state=finalKey;applyDir();render();});}
document.addEventListener('input',e=>{
 const k=e.target.dataset&&e.target.dataset.k;if(!k)return;
 const r=M.R[k];r.val=e.target.value;r.edited=r.orig?r.val!==r.orig:r.val!=='';if(r.edited&&r.src!=='mine'&&r.src!=='none'){}
 if(r.src==='none'&&r.val)r.src='mine';
 const el=document.querySelector(`[data-meta="${k}"]`);if(el)el.innerHTML=r.edited?`<span class="bd mine new">Edited by you</span>${r.orig?`<button class="lk" data-act="reset" data-k="${k}">Reset to \u201c${esc(r.orig)}\u201d</button>`:''}`:meta(k);
 const pv=document.querySelector('.sticky');if(pv&&S.v==='setup'){const bar=pv.querySelector('.pvbar').outerHTML;pv.innerHTML=bar+preview();}
 if(e.target.id==='lname')S.lnameDraft=e.target.value;
});
document.addEventListener('change',e=>{if(e.target.id==='ldef')S.ldefDraft=e.target.checked;});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,k=t.dataset.k,r=k&&M.R[k];
 if(a==='reset'){r.val=r.orig;r.edited=false;r.src=(k==='logo'||k==='head')?'web':'profile';if(r.st==='removed')r.st='filled';r.st='filled';render();toast('Back to the original');}
 else if(a==='undo'){Object.keys(M.R).forEach(x=>{const q=M.R[x];if(q.src==='web'||q.src==='profile'){q.val='';q.applied=false;q.src='none';q.st=q.st==='filled'?'dismissed':q.st;q.orig=q.orig;}});S.banner='undone';render();}
 else if(a==='redo'){const f=scenario(S.state);Object.keys(M.R).forEach(x=>{const q=M.R[x];if(!q.val&&f.R[x].val&&!q.edited){M.R[x]=f.R[x];}});applyDir();S.banner='on';render();}
 else if(a==='bx'){S.banner='off';S.applied=S.applied;render();}
 else if(a==='up'){S.up=k;S.upErr='';render();}
 else if(a==='up-x'){S.up='';render();}
 else if(a==='up-ok'){const q=M.R[S.up];if(!q.orig&&q.src==='web')q.orig='';q.val=S.up==='logo'?LOGO2:HEAD2;q.src='mine';q.st='filled';q.edited=true;q.applied=true;q.note='Added by you';S.up='';render();toast((S.up==='logo'?'Logo':'Image')+' saved');}
 else if(a==='up-small'){S.upErr=ph('This image is too small ('+(S.up==='logo'?'48 \u00d7 48 px':'80 \u00d7 80 px')+'). Use one at least '+(S.up==='logo'?'100 \u00d7 32':'150 \u00d7 150')+' px.');render();}
 else if(a==='up-bad'){S.upErr='Outlook cannot display this image format. Use JPG, PNG, or GIF (AVIF/WebP are converted automatically when your browser can read them).';render();}
 else if(a==='rm'){if(r.orig===''||r.src==='mine')r.orig=r.orig||'';r.val='';r.st='removed';r.edited=!!r.orig;render();}
 else if(a==='retry'){look('ok',1800);}
 else if(a==='savesite'){const v=(document.getElementById('siteIn').value||'').trim()||'https://example-advisor.ca';M.sites.cfg=v;M.used='cfg';SITES.cfg.u=v;look('ok',1800);}
 else if(a==='pick'){S.pick=!S.pick;render();}
 else if(a==='lookagain'){const c=document.querySelector('input[name=sp]:checked');if(c){M.used=c.value;}S.pick=false;look('ok',1600);}
 else if(a==='use'){r.st='filled';r.applied=true;render();toast('Added to your sender profile');}
 else if(a==='no'){r.st='dismissed';r.applied=false;r.val='';render();}
 else if(a==='again'){const f=scenario(S.state);Object.assign(r,f.R[k]);r.st='sug';r.applied=false;render();}
 else if(a==='useall'){useAll();render();toast('Suggestions added');}
 else if(a==='apply'){S.applied=true;applyDir();Object.keys(M.R).forEach(x=>{if(M.R[x].val)M.R[x].applied=true;});render();toast('Sender profile saved');}
 else if(a==='skipB'){Object.keys(M.R).forEach(x=>{const q=M.R[x];if(q.src!=='mine'){q.val='';q.applied=false;q.src='none';q.edited=false;}if(q.st==='filled')q.st='dismissed';});S.bskip=true;render();}
 else if(a==='swopen'){S.swdlg=true;render();}
 else if(a==='swx'){S.swdlg=false;render();}
 else if(a==='swgo'){location.href=href({v:'setup',state:S.state,play:S.state==='loading'?'ok':S.state,file:FILES[DIR].replace(/\?.*/,'')});}
 else if(a==='mklist'){S.dlg=true;S.lnameDraft=null;S.ldefDraft=null;S.sugOK=false;S.lsugNo=false;if(S.ls!=='none')S.ldefDraft=false;render();}
 else if(a==='lx'){S.dlg=false;render();}
 else if(a==='usesug'){S.sugOK=true;S.lnameDraft='General';S.ldefDraft=true;render();}
 else if(a==='nosug'){S.lsugNo=true;render();}
 else if(a==='lcreate'){const nm=(document.getElementById('lname')||{}).value;const d=document.getElementById('ldef');if(DIR==='C'&&S.ls==='none'&&!S.sugOK&&!S.lsugNo)return;S.lname=(nm||'').trim()||'General';S.ldef=d?d.checked:false;S.created=true;S.dlg=false;render();toast(S.ldef?'List created and set as default':'List created');}
 else if(a==='mkdef'){S.defs[t.dataset.id]=true;render();toast('Default list added');}
 else if(a==='rmdef'){S.defs[t.dataset.id]=false;render();toast('Default list removed');}
});
render();
addEventListener('load',()=>render());addEventListener('resize',()=>{const ov=document.querySelector('.ov');if(ov){const b=document.querySelector('.mockbar'),n=document.querySelector('.banner');ov.style.top=(b.offsetHeight+n.offsetHeight)+'px';}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{const ov=document.querySelector('.ov');if(ov){const b=document.querySelector('.mockbar'),n=document.querySelector('.banner');ov.style.top=(b.offsetHeight+n.offsetHeight)+'px';}});
})();
