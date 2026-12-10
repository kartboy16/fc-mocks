(function(){
const D=window.FC1208, opt=document.body.dataset.opt; // a | b | c
const q=new URLSearchParams(location.search);
const rows=JSON.parse(JSON.stringify(D.rows)).map(r=>Object.assign({tries:0},r));
const S={tab:q.get('tab')==='published'?'published':(q.get('tab')==='all'?'all':'scheduled'),viewer:['member','admin'].includes(q.get('viewer'))?q.get('viewer'):'owner',
  outcome:q.get('outcome')||'row',load:q.get('state')||'ok',drawer:q.get('open')||null,confirm:null,toast:null,open:{},phone:q.get('phone')==='1'};
if(q.get('state')==='empty'){rows.forEach(r=>{if(r.status!=='published')r.hidden=true;});}
if(S.load==='emptypub'){rows.forEach(r=>{if(r.status==='published')r.hidden=true;});S.tab='published';}
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={
 globe:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-3a15.6 15.6 0 00-1.4-3.6A8 8 0 0118.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 010-4h3.4a16.6 16.6 0 000 4zm.8 2h3a15.6 15.6 0 001.4 3.6A8 8 0 015.1 16zm3-8h-3a8 8 0 014.3-3.6A15.6 15.6 0 008.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 010-4h4.6a14.7 14.7 0 010 4zm.2 5.6c.6-1.1 1.1-2.3 1.4-3.6h3a8 8 0 01-4.4 3.6zm1.8-5.6a16.6 16.6 0 000-4h3.4a8.2 8.2 0 010 4z"/></svg>',
 share:'<svg viewBox="0 0 24 24"><path d="M18 16.1c-.8 0-1.5.3-2 .8L8.9 12.7a3 3 0 000-1.4L15.9 7.2A3 3 0 1015 5c0 .2 0 .5.1.7L8.1 9.8a3 3 0 100 4.4l7.1 4.2a3 3 0 102.8-2.3z"/></svg>',
 mail:'<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 4l-8 5-8-5V6l8 5 8-5z"/></svg>',
 warn:'<svg viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2zm0-4h-2v-4h2z"/></svg>',
 err:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2zm0-4h-2V7h2z"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7z"/></svg>'
};
function ago(m){if(m>=1440)return Math.floor(m/1440)+' days';if(m>=60)return Math.floor(m/60)+' h';return m+' min';}
function st(r){ // effective website state
  if(r.ui==='retrying')return'retrying';
  if(r.ui==='queued')return'queued';
  if(r.status==='published')return'live';
  if(r.status==='failed')return'failed';
  if(r.status==='processing')return r.ageMin>=D.stuckMin?'stuck':'publishing';
  return'scheduled';
}
function chipHtml(r,asBtn){
  const s=st(r);
  const m={scheduled:['c-sched','globe','Website · scheduled'],publishing:['c-run','spin','News page · publishing…'],queued:['c-run','spin','News page · retry queued'],retrying:['c-run','spin','News page · retrying…'],
    stuck:['c-stuck','warn','News page · stuck'],failed:['c-fail','err','News page · failed'],live:['c-live','globe','Website · published']}[s];
  const icon=m[1]==='spin'?'<span class="spin" style="width:10px;height:10px;border-width:2px"></span>':IC[m[1]];
  const tip=s==='stuck'?'Publishing for '+ago(r.ageMin)+', no result. '+(opt==='c'?'Click for details':'')
    :s==='failed'?'Could not publish. '+(r.err?r.err.plain:''):s==='publishing'?'Publishing now (started '+r.since+')':s==='scheduled'?r.sub:s==='live'?r.sub:'';
  const tag=asBtn?'button':'span';
  return `<${tag} class="chip ${m[0]}" title="${esc(tip)}" ${asBtn?`data-act="drawer" data-id="${r.id}"`:''}>${icon}${m[2]}</${tag}>`;
}
function otherChips(r){
  let h='';
  if(r.soc){const w=/waiting/.test(r.soc);h+=`<span class="chip ${w?'c-wait':(/live/.test(r.soc)?'c-soclive':'c-soc')}" title="${w?'Goes out after the news page post is live':''}">${IC.share}${esc(r.soc)}</span>`;}
  if(r.em)h+=`<span class="chip c-em">${IC.mail}${esc(r.em)}</span>`;
  return h;
}
function isAttn(r){return !r.hidden&&(r.status==='failed'||(r.status==='processing'&&r.ageMin>=D.stuckMin));}
function okres(r){return r.res&&r.res.kind!=='bad';}
function badres(r){return r.res&&r.res.kind==='bad';}
function retryBtn(r,cls){
  const s=st(r);
  if(s==='retrying')return `<button class="btn sm ${cls||''}" disabled><span class="spin"></span>Retrying…</button>`;
  if(s==='queued')return `<button class="btn sm" disabled><span class="spin"></span>Publishing…</button>`;
  if(S.viewer==='member')return `<button class="btn sm dis" aria-disabled="true" title="${esc(D.copy.nonOwner)}" data-act="noop">Retry</button>`;
  return `<button class="btn sm ${cls||''}" data-act="retry" data-id="${r.id}">↻ Retry</button>`;
}
function hintNonOwner(r){return (S.viewer==='member'&&isAttn(r))?`<div class="hint" style="margin-top:2px">${esc(D.copy.nonOwner)}</div>`:'';}
function resBox(r){
  if(!r.res)return'';
  const k=r.res.kind;
  return `<div class="stline ${k==='bad'?'fail':'ok'}" role="status"><span class="msg"><b>${k==='bad'?'Retry did not work.':(k==='adopt'?'Already live.':'Published.')}</b> ${esc(r.res.text)}${k==='bad'?'<span class="ex">PLACEHOLDER</span>':''}</span>${k==='bad'?'':''}</div>`;
}
function detailHtml(r,style){
  if(S.viewer==='admin')return `<div class="tech" ${style||''}><span class="ex" style="margin:0 6px 0 0">Admins only</span>${esc(r.err.tech)} <span class="ex">PLACEHOLDER</span></div>`;
  return `<div class="tech friendly" ${style||''}>${esc(r.err.more||'')} <span class="ex">PLACEHOLDER</span></div>`;
}
/* ---- A: inline status line ---- */
function statusLineA(r){
  const s=st(r);
  if(okres(r))return resBox(r);
  if(s==='publishing')return `<div class="stline run"><span class="spin"></span><span class="msg"><b>Publishing to your news page</b> · started ${esc(r.since)}. This usually takes under a minute.</span></div>`;
  if(s==='retrying'||s==='queued')return `<div class="stline run"><span class="spin"></span><span class="msg"><b>${s==='retrying'?'Retrying…':'Retry queued.'}</b> Checking your news page first${s==='queued'?', then publishing now':''}.</span></div>`;
  if(s==='stuck'||s==='failed'){
    const open=r.det;
    return `<div class="stline ${s==='stuck'?'stuck':'fail'}"><span class="msg"><b>${badres(r)?'Retry did not work. ':''}${s==='stuck'?'Stuck':'Failed'}${s==='stuck'?' · publishing for '+ago(r.ageMin):''}.</b> ${esc(r.err.plain)} <button class="lnk" data-act="det" data-id="${r.id}">${open?'Hide details':'Details'}</button>
      ${r.attempts>1&&s==='failed'?'':''}${hintNonOwner(r)}</span>${retryBtn(r)}${open?detailHtml(r):''}</div>`;
  }
  return'';
}
/* ---- card ---- */
function card(r,mode){
  const s=st(r);const a=isAttn(r)&&!okres(r);
  const cls=a?(s==='failed'?'attn':'warn'):'';
  const showA=(opt==='a');
  let chips=chipHtml(r,opt==='c'&&(isAttn(r)||s==='publishing'||s==='queued'||s==='retrying'||okres(r)));
  chips+=otherChips(r);
  let extra='';
  if(showA)extra=statusLineA(r);
  if(opt==='b'&&okres(r))extra=resBox(r);
  if(opt==='c'&&okres(r))extra=resBox(r);
  if(opt==='c'&&isAttn(r)&&!okres(r))extra=`<div class="hint" style="margin-top:6px"><button class="lnk" data-act="drawer" data-id="${r.id}">See what happened${S.viewer!=='member'?' and retry':''}</button></div>`;
  return `<div class="card post ${cls}" id="card-${r.id}"><div class="thumb" style="background:linear-gradient(135deg,${r.col[0]},${r.col[1]})">${r.g}</div>
   <div class="pbody"><div class="psub">${esc(r.sub)}</div><div class="ptop"><h3>${esc(r.title)}</h3><button class="actbtn">☰ Actions</button></div>
   <p class="pex">${esc(r.ex)}</p><div class="pbtns"><button class="prevbtn">Preview</button></div>
   <div class="strip">${chips}</div>${extra}</div></div>`;
}
/* ---- B: needs attention panel ---- */
function attnPanel(list){
  if(!list.length)return'';
  return `<div class="attnbox" id="attn"><div class="attnhead"><span style="color:#d32f2f;display:inline-flex;width:18px">${IC.err}</span><b>Needs attention · ${list.filter(isAttn).length} news page post${list.filter(isAttn).length>1?'s':''}</b><span class="sp"></span><span class="hint">${esc(D.copy.retryHelp)}</span></div>
   ${list.map(r=>{const s=st(r);return `<div class="arow"><div class="t"><b>${esc(r.title)}</b><span>${esc(r.sub)}</span>${okres(r)?resBox(r):`<div class="hint" style="margin-top:3px;color:#8a1c1c">${badres(r)?'<b>Retry did not work.</b> ':''}${esc(r.err.plain)} <button class="lnk" data-act="det" data-id="${r.id}">${r.det?'Hide':'Details'}</button></div>`}
      ${r.det&&!okres(r)?detailHtml(r,'style="background:#fdf6f6"'):''}</div>
      <div class="ch">${chipHtml(r)}</div><div class="acts">${okres(r)?'':retryBtn(r)}${okres(r)?'':hintNonOwner(r)}</div></div>`;}).join('')}</div>`;
}
/* ---- C: drawer ---- */
function drawerHtml(r){
  const s=st(r);
  const tl=[];
  tl.push(`<li class="ok">Queued<span>${esc(r.sub.replace('Scheduled ','').replace('Publishing now','Today'))}</span></li>`);
  if(r.status==='processing'||r.status==='failed')tl.push(`<li class="run">Started publishing<span>${esc(r.since&&r.status==='processing'?r.since:'on schedule')}</span></li>`);
  if(s==='stuck')tl.push(`<li class="warn">No result after ${ago(D.stuckMin)}. Marked stuck<span>${r.ageMin>=D.oldMin?'Automatic recovery does not run on posts this old':'Automatic recovery may still pick this up'}</span></li>`);
  if(r.status==='failed'){for(let i=1;i<=r.attempts;i++)tl.push(`<li class="bad">Attempt ${i} failed<span>PLACEHOLDER: timeout</span></li>`);tl.push(`<li class="bad">Out of automatic tries. Marked failed<span>Needs a manual retry</span></li>`);}
  if(s==='retrying'||s==='queued')tl.push(`<li class="run">Retry requested by ${esc(D.owner)}<span>Just now</span></li>`);
  if(r.res)tl.push(`<li class="${r.res.kind==='bad'?'bad':'ok'}">${r.res.kind==='bad'?'Retry failed':(r.res.kind==='adopt'?'Found already live. Marked published':'Published')}<span>Just now</span></li>`);
  const soc=r.soc?`<div class="chrow"><span class="nm">Social</span><span class="chip ${/waiting/.test(r.soc)?'c-wait':'c-soc'}">${IC.share}${esc(r.soc.replace('Social · ',''))}</span><span class="d">${/waiting/.test(r.soc)?'Goes out after the news page post is live.':''}</span></div>`:'';
  const em=r.em?`<div class="chrow"><span class="nm">Email</span><span class="chip c-em">${IC.mail}${esc(r.em.replace('Email · ',''))}</span><span class="d">Not affected. Sends on its own schedule.</span></div>`:'';
  const dis=S.viewer==='member';
  return `<div class="scrim" data-act="close"></div><aside class="drawer" role="dialog" aria-label="Publishing details"><div class="dhead"><h2>${esc(r.title)}</h2><button class="xb" data-act="close" aria-label="Close">×</button></div>
  <div class="dbody"><div class="dsec"><h4>Status by channel</h4>
    <div class="chrow"><span class="nm">News page</span>${chipHtml(r)}<span class="d">${esc((r.err&&isAttn(r)?r.err.plain:s==='publishing'?'Publishing now.':''))}</span></div>${soc}${em}</div>
   ${r.err&&isAttn(r)?`<div class="dsec"><h4>What went wrong</h4>${detailHtml(r,'style="margin-top:0;background:#fdf6f6"')}</div>`:''}
   ${r.res?`<div class="dsec">${resBox(r)}</div>`:''}
   <div class="dsec"><h4>History</h4><ul class="tl">${tl.join('')}</ul></div>
   <div class="dsec"><h4>Details</h4><div class="kv"><div><span>Channel</span><b>News page</b></div><div><span>Tries so far</span><b>${r.attempts} automatic${r.tries?' · '+r.tries+' manual':''}</b></div></div></div></div>
  <div class="dfoot">${isAttn(r)||st(r)==='retrying'||st(r)==='queued'?retryBtn(r,'p'):''}<span class="hint" style="flex:1;min-width:160px">${dis&&isAttn(r)?esc(D.copy.nonOwner):(isAttn(r)?esc(D.copy.retryHelp):'')}</span></div></aside>`;
}
/* ---- shell ---- */
function sched(){return rows.filter(r=>!r.hidden&&(r.status!=='published'||r.flash));}
function pub(){return rows.filter(r=>!r.hidden&&r.status==='published'&&!r.flash);}
function render(){
  const sl=sched(),pl=pub();
  const nS=rows.filter(r=>!r.hidden&&(r.status!=='published'||r.flash)).length,nP=pl.length;
  const attn=sl.filter(isAttn);
  let body='';
  if(S.tab==='all')body=`<div class="stub">All Content is unchanged by this mock.<br>Chips on cards there use the same labels as the Scheduled tab.</div>`;
  else if(S.load==='loading')body='<div class="center"><span class="spin"></span></div>';
  else if(S.load==='error')body=`<div class="banner"><span><b>Could not load your ${S.tab} posts.</b> Check your connection and try again. <span class="ex">PLACEHOLDER</span></span><button class="btn sm" data-act="reload">Try again</button></div>`;
  else if(S.tab==='scheduled'){
    if(!sl.length)body='<div class="empty"><h2>Nothing scheduled</h2>Schedule a post from the library and it will show up here until it goes live.</div>';
    else{
      let list=sl;
      if(opt==='b'){body+=attnPanel(attn.concat(sl.filter(r=>okres(r)&&!attn.includes(r))));list=sl.filter(r=>!isAttn(r)&&!okres(r));}
      body+=`<div class="plist">${list.map(r=>card(r)).join('')}</div>`;
    }
  }else{
    const note=(opt==='b'&&attn.length)?`<div class="slimnote"><span style="color:#d32f2f;display:inline-flex;width:16px">${IC.err}</span><b>${attn.length} news page post${attn.length>1?'s':''} need${attn.length>1?'':'s'} attention.</b><span class="sp"></span><button class="btn sm" data-act="tab" data-tab="scheduled">View in Scheduled</button></div>`:'';
    if(!pl.length)body=note+'<div class="empty"><h2>Nothing published yet</h2>Posts live on your news page appear here. Publish from a card to get started.</div>';
    else body=note+`<div class="plist">${pl.map(r=>card(r)).join('')}</div>`;
  }
  const attnBadge=attn.length?`<span class="n att" title="${attn.length} need attention">⚠ ${attn.length}</span>`:'';
  const tabs=`<div class="tg"><button data-act="tab" data-tab="all" class="${S.tab==='all'?'on':''}">All</button><button class="sch ${S.tab==='scheduled'?'on':''}" data-act="tab" data-tab="scheduled">Scheduled <span class="n">${S.load==='ok'||S.load==='empty'?nS:0}</span>${attnBadge}</button><button class="pub ${S.tab==='published'?'on':''}" data-act="tab" data-tab="published">Published <span class="n">${nP}</span></button></div>`;
  const rail=`<div class="rail"><div class="logo">Your Firm Name</div><div class="ri on"><span class="ico">▤</span>Library</div><div class="ri"><span class="ico">✎</span>My posts</div><div class="ri"><span class="ico">☷</span>Calendar</div><div class="ri"><span class="ico">⚙</span>Settings</div></div>`;
  const mbar=`<div class="mbar"><span>☰</span><span>Content Library</span><span class="av">JA</span></div>`;
  const dr=S.drawer&&opt==='c'?rows.find(r=>r.id===S.drawer):null;
  const conf=S.confirm?rows.find(r=>r.id===S.confirm):null;
  $('#stage').innerHTML=`<div class="app">${rail}<div class="col">${mbar}<div class="main"><div class="lhead"><div class="l"><h1 class="page">${S.tab==='scheduled'?'Scheduled':S.tab==='published'?'Published':'All Content'}</h1>${tabs}</div><div class="lr"><div class="search">Search posts…</div></div></div>${body}</div></div>
   ${dr?drawerHtml(dr):''}
   ${conf?`<div class="modal"><div class="dlg" role="alertdialog"><h3>Retry “${esc(conf.title)}”?</h3><p style="margin:0 0 6px">This post has been stuck for ${ago(conf.ageMin)}. ${esc(D.copy.retryHelp)}</p><div class="f"><button class="btn t" data-act="cancelc">Cancel</button><button class="btn p" data-act="doretry" data-id="${conf.id}">Retry</button></div></div></div>`:''}
   ${S.toast?`<div class="toast" role="status">${esc(S.toast)}</div>`:''}`;
  document.body.classList.toggle('phone',S.phone);
  document.querySelectorAll('[data-state]').forEach(b=>b.classList.toggle('on',b.dataset.state===S.load&&!(S.load==='ok'&&false)));
  document.querySelectorAll('[data-viewer]').forEach(b=>b.classList.toggle('on',b.dataset.viewer===S.viewer));
  document.querySelectorAll('[data-dev]').forEach(b=>b.classList.toggle('on',(b.dataset.dev==='phone')===S.phone));
  const sel=$('#outsel');if(sel)sel.value=S.outcome;
  fit();
}
function fit(){ // keep drawer / dialog inside the visible part of a tall stage
  const st=$('#stage'),r=st.getBoundingClientRect(),bar=document.querySelector('.mockbar').offsetHeight;
  const top=Math.max(0,bar-r.top),h=Math.min(st.offsetHeight-top,window.innerHeight-Math.max(bar,r.top));
  st.querySelectorAll('.drawer,.modal,.scrim').forEach(el=>{el.style.top=top+'px';el.style.bottom='auto';el.style.height=(el.classList.contains('drawer')&&document.body.classList.contains('phone')?Math.round(h*.88):h)+'px';if(el.classList.contains('drawer')&&document.body.classList.contains('phone'))el.style.top=(top+Math.round(h*.12))+'px';});
}
function toast(t){S.toast=t;render();clearTimeout(toast.t);toast.t=setTimeout(()=>{S.toast=null;render();},3600);}
function startRetry(id){
  const r=rows.find(x=>x.id===id);if(!r||S.viewer==='member')return;
  S.confirm=null;r.ui='retrying';r.res=null;r.tries++;render();
  setTimeout(()=>{
    let o=S.outcome==='row'?r.outcome:S.outcome;
    if(o==='fail2'){o=r.tries===1?'fail':'ok';}
    if(o==='fail'){
      r.ui=null;r.status='failed';r.err=D.failAgain;r.res={kind:'bad',text:D.failAgain.plain+' You can try again, or contact support if it keeps failing.'};render();toast('Retry did not work for “'+r.title+'”.');
      return;
    }
    r.ui='queued';render();
    setTimeout(()=>{
      r.ui=null;r.status='published';r.flash=true;r.res={kind:o==='adopt'?'adopt':'ok',text:o==='adopt'?D.copy.adopt:D.copy.ok};r.sub='Published just now';render();
      toast(o==='adopt'?'Marked published. It was already live.':'Published. Moved to Published.');
      setTimeout(()=>{r.flash=false;r.res=null;render();},3500);
    },1500);
  },1200);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act],[data-state],[data-viewer],[data-dev]');if(!t)return;
  if(t.dataset.dev){S.phone=t.dataset.dev==='phone';render();return;}
  if(t.dataset.state){S.load=t.dataset.state;if(S.load==='ok'||S.load==='empty'){rows.forEach(r=>{r.hidden=false;});if(S.load==='empty')rows.forEach(r=>{if(r.status!=='published')r.hidden=true;});}render();return;}
  if(t.dataset.viewer){S.viewer=t.dataset.viewer;render();return;}
  const a=t.dataset.act,id=t.dataset.id;
  if(a==='tab'){S.tab=t.dataset.tab;S.load=S.load==='error'||S.load==='loading'?S.load:S.load;render();}
  else if(a==='det'){const r=rows.find(x=>x.id===id);r.det=!r.det;render();}
  else if(a==='retry'){const r=rows.find(x=>x.id===id);if(r.status==='processing'&&r.ageMin>=D.oldMin){S.confirm=id;render();}else startRetry(id);}
  else if(a==='doretry')startRetry(id);
  else if(a==='cancelc'){S.confirm=null;render();}
  else if(a==='drawer'){S.drawer=id;render();}
  else if(a==='close'){S.drawer=null;render();}
  else if(a==='reload'){S.load='loading';render();setTimeout(()=>{S.load='ok';render();},900);}
});
window.__setOutcome=v=>{S.outcome=v;};
if(window.innerWidth<700){S.phone=true;document.body.classList.add('real');}
render();
})();
