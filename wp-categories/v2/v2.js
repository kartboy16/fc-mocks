/* Mock only. No network. Generic fixtures (example.com). One post on one advisor's site. */
const qs=new URLSearchParams(location.search);
const DIR=document.body.dataset.dir;if(qs.get('nobar')==='1')document.body.classList.add('nobar');
const MSG={unreach:"The site didn't respond (timed out). This is usually temporary.",auth:"Sign-in to this site has expired. Reconnect the website in this advisor's settings, then retry.",gone:"This post is no longer on the site (it may have been deleted there)."};
function site(id,name,firm,host,cats,out,flags){return Object.assign({id,name,firm,host,email:host.split('.')[0]+'@example.com',cats,out},flags||{});}
const SITES=[
 site('s1','Jane Advisor','Your Firm Name','janeadvisor.example.com',['Uncategorized','News','Tax Tips','blog','Retirement Planning'],'ok'),
 site('s3','Pat Example','Example Wealth Partners','patexample.example.com',['Uncategorized','News','Insurance'],'ok'),
 site('s6','Taylor Test','Test Planning Co','taylortest.example.com',['Uncategorized','News','blog'],'unreach'),
 site('s9','Jordan Demo','Demo Wealth','jordandemo.example.com',['Uncategorized','News','blog'],'auth'),
 site('s10','Drew Sample','Sample Financial Services','drewsample.example.com',['Uncategorized','News','blog'],'ok',{noCats:true})
];
const SITE=Object.fromEntries(SITES.map(s=>[s.id,s]));
// items per site: kind queue | wponly | nowpid
const ITEMS={
 s1:[{id:'i1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026',kind:'queue',cats:['Uncategorized']},{id:'i2',title:'Year End Tax Tips for Business Owners',date:'Dec 3, 2026',kind:'queue',cats:['Tax Tips']},{id:'i3',title:'Holiday office hours',date:'Nov 26, 2026',kind:'wponly',cats:['News']}],
 s3:[{id:'i1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026',kind:'queue',cats:['Uncategorized']},{id:'i4',title:'Your October market update',date:'Oct 21, 2026',kind:'nowpid',cats:[]}],
 s6:[{id:'i1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026',kind:'queue',cats:['Uncategorized']},{id:'i2',title:'Year End Tax Tips for Business Owners',date:'Dec 3, 2026',kind:'queue',cats:['Uncategorized']}],
 s9:[{id:'i1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026',kind:'queue',cats:['Uncategorized']}],
 s10:[{id:'i1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026',kind:'queue',cats:['Uncategorized']}]
};
const S={phone:qs.get('phone')==='1'||innerWidth<=600,mark:qs.get('mark')==='1',st:qs.get('s')||'default',E:null,timers:[],saved:{}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ci=(a,b)=>a.toLowerCase()===b.toLowerCase();const has=(a,n)=>a.some(x=>ci(x,n));
const later=(f,ms)=>S.timers.push(setTimeout(f,ms));const clearT=()=>{S.timers.forEach(clearTimeout);S.timers=[];};
const ICON={article:'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>',
 edit:'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
 globe:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'};
const curOf=(sid,it)=>S.saved[sid+'|'+it.id]||it.cats;

/* ---------- MAP shell (real layout) ---------- */
function postItem(sid,it){
  const cur=curOf(sid,it);
  const sub=it.kind==='wponly'?' · on WordPress':'';
  const chips=S.saved[sid+'|'+it.id]?cur.map(c=>`<span class="cc ${has(it.cats,c)?'':'new'}">${esc(c)}</span>`).join(''):cur.map(c=>`<span class="cc">${esc(c)}</span>`).join('');
  return `<div class="pi"><div class="ico">Web</div><div class="tt"><a href="#" onclick="return false">${esc(it.title)}</a><div class="d">${it.date} · Web${sub}</div>${S.saved[sid+'|'+it.id]?`<div class="cats">${chips}</div>`:''}</div><button class="editb nw" data-act="open" data-arg="${sid}|${it.id}" aria-label="Edit ${esc(it.title)}">${ICON.edit} Edit</button></div>`;
}
function advRow(sid,i){
  const s=SITE[sid],items=ITEMS[sid];
  const cols=S.phone?'':`<td><span class="sch">Tax content</span><span class="sch">Retirement</span></td><td><span class="sch">Tax planning</span><span class="sch">Retirement planning</span></td>`;
  const acts=S.phone?'':`<td><div class="acts"><button class="btn sm">▶ Suggest posts</button><button class="btn sm">✦ Pick for me</button><button class="btn sm">Choose services</button><button class="btn sm txt">${ICON.globe} Reload from WP</button></div></td>`;
  return `<tr><td class="adv"><b>${esc(s.name)}</b><span class="c">${esc(s.firm)}</span><span class="c">${esc(s.email)}</span><a href="#" onclick="return false">${esc(s.host)}</a></td>${cols}<td><div class="cap">Past · ${items.length}</div><div class="pastbox">${items.map(it=>postItem(sid,it)).join('')}</div><div class="cap" style="margin-top:6px">Upcoming · 0 <span class="dim" style="font-weight:400;letter-spacing:0">No scheduled posts</span></div></td>${acts}<td></td></tr>`;
}
function mapShell(){
  const head=S.phone?`<th style="width:118px">Advisor</th><th>Posts (6 mo past · 12 mo future)</th>`:`<th style="width:240px">Advisor</th><th style="width:130px">Sources</th><th style="width:210px">Services &amp; products</th><th>Posts (6 mo past · 12 mo future)</th><th style="width:148px">Actions</th><th style="width:48px"></th>`;
  return `<h1 class="h5">${ICON.article} Manage Advisor Posts</h1><p class="sub">Filter the advisor list by source, filter suggested posts by source and topics, review the past 6 months and upcoming posts, then schedule without logging in.</p>
  <div class="paper filters"><div class="tf" style="min-width:210px"><i>Search</i>tax</div><button class="btn">≡ Filters</button><div class="tf"><i>Post history</i>6 months ▾</div><div class="tf"><i>Default schedule date</i>Dec 18, 2026, 9:00 AM</div></div>
  <div class="paper"><div class="tblw"><table class="map" style="${S.phone?'min-width:0':''}"><thead><tr>${head}</tr></thead><tbody>${['s1','s3','s6','s9','s10'].map(advRow).join('')}</tbody></table></div><div class="pag"><span>Rows per page: 50</span><span>1–5 of 14</span></div></div>
  ${S.phone?'<p class="hint">Phone preview shows Advisor and Posts only. The live table scrolls sideways.</p>':''}`;
}

/* ---------- editor (one post, one site) ---------- */
function openEd(sid,iid,phase,o){
  clearT();const it=ITEMS[sid].find(x=>x.id===iid);const s=SITE[sid];
  const E=S.E=Object.assign({sid,it,phase:phase||'loading',add:[],rem:[],q:'',menu:false,err:null,attempt:0,block:null,loadAttempt:0},o||{});
  if(!phase){
    if(it.kind==='nowpid'){E.phase='blocked';E.block='nowpid';return;}
    if(s.noCats){E.phase='blocked';E.block='nocats';return;}
    E.phase='loading';later(()=>{if(S.E!==E)return;E.loadAttempt++;if(s.out==='auth'&&E.loadAttempt===1&&false){}E.phase='edit';render();},850);
  }
}
const nextCats=E=>curOf(E.sid,E.it).filter(c=>!has(E.rem,c)).concat(E.add.filter(a=>!has(curOf(E.sid,E.it),a)));
function editorBody(E){
  const s=SITE[E.sid],it=E.it,cur=curOf(E.sid,it);
  const ro=`<div class="ro"><div class="t">${esc(it.title)}</div><div class="m">${it.kind==='wponly'?'On WordPress (published outside FC)':'Published'} ${it.date} on ${esc(s.host)}${it.kind==='nowpid'?'':' · <a href="#" onclick="return false">View on site ↗</a>'}</div><div class="lock">🔒 Title, excerpt and image are read-only here. More fields coming later.</div></div>`;
  if(E.phase==='blocked'){
    const m={nowpid:["Can't edit this post here.","FC doesn't have this post's WordPress id (it was published before ids were saved, or the publish didn't finish). Click <b>Load from WP</b> on this advisor's row: if the post is on the site it shows up there with its own <b>Edit</b> button."],
      nocats:["Categories are turned off for this site.","This advisor is set not to receive categories from FC (“Do not send categories and tags” in their WordPress settings). Turn that off first, then edit here."],
      draft:["This post isn't live on the site.","It's a draft (or scheduled) in WordPress. Only live posts can be edited here."]}[E.block];
    return ro+`<div class="alert ${E.block==='nowpid'?'warn':'info'}"><div class="am"><b>${m[0]}</b> ${m[1]}</div></div>`;
  }
  if(E.phase==='loading')return ro+`<div class="secl">WordPress categories</div><div class="alert info"><span class="spin"></span><div class="am">Reading this post's categories from ${esc(s.host)}…</div></div><div class="sk" style="width:60%"></div><div class="sk" style="width:40%"></div>`;
  if(E.phase==='loaderr')return ro+`<div class="secl">WordPress categories</div><div class="alert err"><div class="am"><b>Couldn't read the categories.</b> ${MSG[E.err]} Nothing was changed.</div><button class="btn sm" data-act="reload">Retry</button></div>`;
  if(E.phase==='ok'){
    const before=E.before||it.cats;
    return ro+`<div class="alert ok"><div class="am"><b>Saved.</b> The post on ${esc(s.host)} now has these categories.${E.created&&E.created.length?` “${esc(E.created.join('”, “'))}” was created on the site first.`:''}</div></div><div class="secl">WordPress categories</div><div class="cbig">${cur.map(c=>`<span class="ch ${has(before,c)?'plain':'done'}">${esc(c)}</span>`).join('')}</div>${E.removed&&E.removed.length?`<div class="hint">Removed: ${esc(E.removed.join(', '))}</div>`:''}`;
  }
  // edit / saving / fail
  const lock=E.phase==='saving';
  const chips=cur.map(c=>has(E.rem,c)?`<span class="ch rm">${esc(c)}<button data-act="undo" data-arg="${esc(c)}" ${lock?'disabled':''}>Undo</button></span>`:`<span class="ch">${esc(c)}<button data-act="rm" data-arg="${esc(c)}" aria-label="Remove ${esc(c)}" ${lock?'disabled':''}>✕</button></span>`).join('')
   +E.add.map(a=>`<span class="ch add ${has(s.cats,a)?'':'cr'}">+ ${esc(a)}<button data-act="unadd" data-arg="${esc(a)}" aria-label="Don't add ${esc(a)}" ${lock?'disabled':''}>✕</button></span>`).join('');
  const q=E.q.trim(),ql=q.toLowerCase();
  const avail=s.cats.filter(c=>!has(cur,c)||has(E.rem,c)).filter(c=>!has(E.add,c)).filter(c=>!ql||c.toLowerCase().includes(ql));
  const exact=s.cats.some(c=>ci(c,q))||has(E.add,q);
  const menu=E.menu&&!lock?`<div class="menu"><div class="mh">Categories on this site</div>${avail.map(c=>`<div class="mi" data-act="add" data-arg="${esc(c)}"><span class="n">${esc(c)}</span><span class="m">${has(E.rem,c)?'undo remove':''}</span></div>`).join('')}${q&&!exact?`<div class="mi mk" data-act="add" data-arg="${esc(q)}"><span class="pl">+</span><span class="n">Create “${esc(q)}”</span><span class="m">new on this site</span></div>`:''}${!avail.length&&!q?'<div class="mi"><span class="m">All of this site\'s categories are already on the post. Type to create a new one.</span></div>':''}</div>`:'';
  const creates=E.add.filter(a=>!has(s.cats,a));
  const nx=nextCats(E);
  const changed=E.add.length||E.rem.length;
  let chg='';
  if(changed)chg=`<div class="chg">${E.add.length?`<div><b>Add:</b> ${esc(E.add.join(', '))}${creates.length?` <span style="color:#6d4c00">(“${esc(creates.join('”, “'))}” isn't on this site yet, so it will be created when you save)</span>`:''}</div>`:''}${E.rem.length?`<div><b>Remove:</b> ${esc(E.rem.join(', '))}</div>`:''}<div class="dim" style="margin-top:3px">After saving: ${nx.length?esc(nx.join(', ')):'<b style="color:#b71c1c">no categories</b>'}</div></div>`;
  const empty=changed&&!nx.length?`<div class="alert warn"><div class="am">A post needs at least one category. Add one before removing the last, or WordPress files it under its default category.</div></div>`:'';
  const status=E.phase==='saving'?`<div class="alert info"><span class="spin"></span><div class="am">${creates.length?'Creating the category on the site, then saving…':'Saving to the site…'}</div></div>`:
    E.phase==='fail'?`<div class="alert err"><div class="am"><b>Not saved.</b> ${MSG[E.err]} Nothing changed on the site; your edits are still here.</div></div>`:'';
  return ro+`<div class="secl">WordPress categories</div><div class="hint" style="margin:-4px 0 6px">On ${esc(s.host)}, loaded from WordPress just now.</div><div class="cbig">${chips||'<span class="dim">No categories</span>'}</div>
  <div class="pk"><div class="pkbox ${E.menu?'focus':''}" data-act="openmenu"><input id="q" autocomplete="off" placeholder="Add a category: search or type a new one, e.g. blog" value="${esc(E.q)}" ${lock?'disabled':''}></div>${menu}</div>
  <div class="hint">Changes apply to this post on this advisor's site only.</div>${chg}${empty}${status}`;
}
function editorFoot(E){
  const changed=E.add.length||E.rem.length,nx=nextCats(E);
  if(E.phase==='blocked'||E.phase==='loaderr')return `<span class="l"></span><button class="btn" data-act="close">Close</button>`;
  if(E.phase==='loading')return `<span class="l"></span><button class="btn txt" data-act="close">Cancel</button><button class="btn pri" disabled>Save</button>`;
  if(E.phase==='ok')return `<span class="l"></span><button class="btn pri" data-act="close">Done</button>`;
  if(E.phase==='saving')return `<span class="l"></span><button class="btn txt" disabled>Cancel</button><button class="btn pri" disabled>Saving…</button>`;
  const cnt=changed?`${E.add.length} to add · ${E.rem.length} to remove`:'No changes yet';
  if(E.phase==='fail')return `<span class="l">${cnt}</span><button class="btn txt" data-act="close">Cancel</button>${E.err==='gone'?'':'<button class="btn pri" data-act="save">Retry</button>'}`;
  return `<span class="l">${cnt}</span><button class="btn txt" data-act="close">Cancel</button><button class="btn pri" data-act="save" ${changed&&nx.length?'':'disabled'}>Save</button>`;
}
function overlay(){
  const E=S.E;if(!E)return '';const s=SITE[E.sid];
  const head=`<div class="dh"><div>Edit post<small>${esc(s.name)} · ${esc(s.host)}</small></div><span class="sp"></span><button class="xb" data-act="close" aria-label="Close">×</button></div>`;
  const inner=`${head}<div class="db">${editorBody(E)}</div><div class="dfoot">${editorFoot(E)}</div>`;
  if(DIR==='a')return `<div class="scrim" data-act="scrim"><div class="dlg" style="width:600px">${inner}</div></div>`;
  return `<div class="stage-scrim" data-act="scrim"></div><div class="drawer v2">${inner}</div>`;
}
function save(){
  const E=S.E,s=SITE[E.sid];E.phase='saving';render();
  later(()=>{E.attempt++;
    const out=s.out==='unreach'&&E.attempt>1?'ok':s.out;
    if(out==='ok'){const cur=curOf(E.sid,E.it);E.before=cur.slice();E.created=E.add.filter(a=>!has(s.cats,a));E.removed=E.rem.slice();
      E.created.forEach(c=>s.cats.push(c));S.saved[E.sid+'|'+E.it.id]=nextCats(E);E.add=[];E.rem=[];E.phase='ok';}
    else{E.phase='fail';E.err=out;}
    render();},1100);
}
/* ---------- render/events ---------- */
function render(){
  const act=document.activeElement,id=act&&act.id,pos=act&&act.selectionStart;
  $('app').innerHTML=mapShell();$('ov').innerHTML=overlay();
  const mb=document.querySelector('.mockbar'),ow=document.querySelector('.ovw');ow.style.top=(S.phone&&innerWidth>600)?'':(mb?mb.offsetHeight:0)+'px';
  document.querySelectorAll('.mockbar [data-st]').forEach(b=>b.classList.toggle('on',b.dataset.st===S.st));
  $('btnPhone').classList.toggle('on',S.phone);$('btnMark').classList.toggle('on',S.mark);
  $('dev').classList.toggle('phone',S.phone&&innerWidth>600);$('dev').classList.toggle('narrow',S.phone);document.body.classList.toggle('mk',S.mark);
  if(id){const e=$(id);if(e){e.focus();try{e.setSelectionRange(pos,pos);}catch(_){}}}
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');const E=S.E;
  if(E&&E.menu&&!e.target.closest('.pk')){E.menu=false;if(!el){render();return;}}
  if(!el)return;const a=el.dataset.act,arg=el.dataset.arg;
  if(a==='scrim'&&e.target!==el)return;
  if(a==='close'||a==='scrim'){clearT();S.E=null;render();return;}
  if(a==='open'){const [sid,iid]=arg.split('|');openEd(sid,iid);render();return;}
  if(a==='openmenu'){E.menu=true;render();const q=$('q');if(q)q.focus();return;}
  if(a==='add'){if(has(E.rem,arg))E.rem=E.rem.filter(x=>!ci(x,arg));else E.add.push(arg);E.q='';E.menu=false;if(E.phase==='fail')E.phase='edit';render();return;}
  if(a==='unadd'){E.add=E.add.filter(x=>!ci(x,arg));render();return;}
  if(a==='rm'){E.rem.push(arg);render();return;}
  if(a==='undo'){E.rem=E.rem.filter(x=>!ci(x,arg));render();return;}
  if(a==='save'){save();return;}
  if(a==='reload'){E.phase='loading';render();later(()=>{E.phase='edit';render();},850);return;}
});
document.addEventListener('input',e=>{if(e.target.id==='q'&&S.E){S.E.q=e.target.value;S.E.menu=true;render();}});
document.addEventListener('keydown',e=>{if(e.target.id==='q'&&e.key==='Enter'&&S.E&&S.E.q.trim()){const q=S.E.q.trim();const m=SITE[S.E.sid].cats.find(c=>ci(c,q));S.E.add.push(m||q);S.E.q='';S.E.menu=false;render();}});
function setSt(st){location.search='?s='+st+(S.phone&&innerWidth>600?'&phone=1':'')+(S.mark?'&mark=1':'');}
function togg(k){const u=new URLSearchParams(location.search);u.set(k,u.get(k)==='1'?'0':'1');location.search=u.toString();}
function preset(){
  const st=S.st;if(st==='default')return;
  const P={loading:['s1','i1','loading'],edit:['s1','i1','edit'],picker:['s3','i1','edit'],create:['s3','i1','edit'],saving:['s3','i1','saving'],ok:['s3','i1','ok'],
    unreach:['s6','i1','fail'],auth:['s9','i1','fail'],gone:['s1','i2','fail'],loaderr:['s9','i1','loaderr'],empty:['s1','i2','edit'],nowpid:['s3','i4','blocked'],wponly:['s1','i3','edit'],nocats:['s10','i1','blocked'],draft:['s1','i1','blocked']}[st];
  if(!P)return;openEd(P[0],P[1],P[2]);const E=S.E;
  if(st==='picker'){E.menu=true;E.q='blog';}
  if(['create','saving','unreach','auth'].includes(st)){E.add=['blog'];E.rem=['Uncategorized'];}
  if(st==='gone'){E.add=['blog'];E.err='gone';}
  if(st==='unreach')E.err='unreach';if(st==='auth'||st==='loaderr')E.err='auth';
  if(st==='ok'){const s=SITE.s3;E.before=['Uncategorized'];E.created=['blog'];E.removed=['Uncategorized'];s.cats.push('blog');S.saved['s3|i1']=['blog'];}
  if(st==='empty'){E.rem=['Tax Tips'];}
  if(st==='wponly'){E.add=['blog'];}
  if(st==='nowpid')E.block='nowpid';if(st==='nocats')E.block='nocats';if(st==='draft')E.block='draft';
}
window.addEventListener('DOMContentLoaded',()=>{render();preset();render();});
