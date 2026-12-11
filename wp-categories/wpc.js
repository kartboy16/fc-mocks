/* Mock only. No network, no real data. Fixtures are generic (example.com). */
const P1={id:'p1',title:'Year End Tax Tips for Individuals',date:'Dec 2, 2026'};
const P2={id:'p2',title:'Year End Tax Tips for Business Owners',date:'Dec 3, 2026'};
const POSTS={p1:P1,p2:P2};
const OLD={id:'p0',title:'Your November market update',date:'Nov 18, 2026'};
const MSG={
  unreach:"Site didn't respond (timed out). This is usually temporary.",
  auth:"Sign-in to this site expired. Reconnect the website in this advisor's settings, then retry.",
  gone:"This post is no longer on the site (it may have been deleted there).",
  nocats:"Skipped: this site is set not to receive categories.",
  already:"Skipped: this post already has the category."
};
// s(id,name,firm,host,blog,extraCats,cur,out,p2,noCats)
function mk(id,name,firm,host,blog,extra,cur,out,p2,noCats){return{id,name,firm,host,email:host.split('.')[0]+'@example.com',p2:!!p2,noCats:!!noCats,out:out||'ok',cur,cats:['Uncategorized'].concat(extra,blog?['blog']:[])};}
const SITES=[
 mk('s1','Jane Advisor','Your Firm Name','janeadvisor.example.com',1,['News','Tax Tips'],['Uncategorized'],'ok',1),
 mk('s2','John Sample','Sample Planning Group','johnsample.example.com',1,['News'],['Uncategorized'],'ok',1),
 mk('s3','Pat Example','Example Wealth Partners','patexample.example.com',0,['News'],['Uncategorized'],'ok',1),
 mk('s4','Riley Demo','Demo Advisory Inc','rileydemo.example.com',0,['News','Retirement Planning'],['News'],'ok',0),
 mk('s5','Sam Placeholder','Placeholder Financial','samplaceholder.example.com',1,['News','Tax Tips'],['Tax Tips','blog'],'ok',1),
 mk('s6','Taylor Test','Test Planning Co','taylortest.example.com',1,['News'],['Uncategorized'],'unreach',1),
 mk('s7','Morgan Sample','Sample Advisory Group','morgansample.example.com',0,['News'],['Uncategorized'],'ok',0),
 mk('s8','Casey Example','Example Financial Group','caseyexample.example.com',1,['Tax Tips'],['Tax Tips'],'ok',1),
 mk('s9','Jordan Demo','Demo Wealth','jordandemo.example.com',1,['News'],['Uncategorized'],'auth',1),
 mk('s10','Drew Sample','Sample Financial Services','drewsample.example.com',1,['News'],['Uncategorized'],'ok',0,1),
 mk('s11','Lee Placeholder','Placeholder Planning','leeplaceholder.example.com',1,['News'],['Uncategorized'],'ok',1),
 mk('s12','Robin Example','Example Advisory','robinexample.example.com',1,['News','Retirement Planning'],['News'],'ok',1),
 mk('s13','Avery Test','Test Financial Group','averytest.example.com',1,['News'],['blog'],'ok',0),
 mk('s14','Quinn Demo','Demo Planning Group','quinndemo.example.com',1,['News'],['Uncategorized'],'gone',0)
];
const SITE=Object.fromEntries(SITES.map(s=>[s.id,s]));
const sitesFor=pid=>pid==='p2'?SITES.filter(s=>s.p2):SITES;
const VISIBLE=['s1','s3','s6','s9'];
const ci=(a,b)=>a.toLowerCase()===b.toLowerCase();
const has=(arr,n)=>arr.some(x=>ci(x,n));
const qs=new URLSearchParams(location.search);
const DIR=document.body.dataset.dir;if(qs.get('nobar')==='1')document.body.classList.add('nobar');
const S={phone:qs.get('phone')==='1'||innerWidth<=600,mark:qs.get('mark')==='1',st:qs.get('s')||'default',applied:{},sel:{},allSel:{},pop:null,F:null,dlg:false,drawer:false,toast:null,timers:[]};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ICON={tag:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.41 11.58l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>',
 article:'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>',
 edit:'<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
 globe:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.08 16zm2.95-8H5.08a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.1-.66-.16-1.32-.16-2s.06-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>'};
const NW=(h,t)=>`<span class="nw">${h}</span>`;
const catKey=(sid,pid)=>sid+'|'+pid;
const curOf=(sid,pid)=>S.applied[catKey(sid,pid)]||SITE[sid].cur;

/* ---------- plan + run ---------- */
function newFlow(targets,o){return Object.assign({targets:targets.map(t=>({sid:t.sid,pid:t.pid,inc:true})),add:[],q:'',menu:false,phase:'edit',rows:[],lib:false,single:false},o||{});}
function sitesOf(F){return [...new Set(F.targets.map(t=>t.sid))].map(i=>SITE[i]);}
function planOf(F){
  const rows=F.targets.map(t=>{const s=SITE[t.sid];let kind='change';
    if(!t.inc)kind='off';else if(s.noCats)kind='nocats';else if(F.add.length&&F.add.every(a=>has(curOf(t.sid,t.pid),a)))kind='already';
    const creates=F.add.filter(a=>!has(s.cats,a));
    return Object.assign({},t,{kind,creates});});
  const ch=rows.filter(r=>r.kind==='change');
  const create={};F.add.forEach(a=>create[a]=new Set(ch.filter(r=>!has(SITE[r.sid].cats,a)).map(r=>r.sid)).size);
  return{rows,ch,skip:rows.filter(r=>r.kind==='nocats'||r.kind==='already'),off:rows.filter(r=>r.kind==='off'),create};
}
function clearTimers(){S.timers.forEach(clearTimeout);S.timers=[];}
function later(fn,ms){S.timers.push(setTimeout(fn,ms));}
function outcome(r,attempt){const s=SITE[r.sid];
  if(s.out==='unreach')return attempt>1?{state:'ok',note:'Worked on the second try.'}:{state:'fail',why:MSG.unreach,retry:true};
  if(s.out==='auth')return{state:'fail',why:attempt>1?'Still signed out. Reconnect the website first, then retry.':MSG.auth,retry:true};
  if(s.out==='gone')return{state:'fail',why:MSG.gone,retry:false};
  return{state:'ok'};}
function applyOk(r,F){const s=SITE[r.sid];r.state='ok';r.created=F.add.filter(a=>!has(s.cats,a));r.after=curOf(r.sid,r.pid).concat(F.add.filter(a=>!has(curOf(r.sid,r.pid),a)));S.applied[catKey(r.sid,r.pid)]=r.after;}
function startRun(F,{freeze}={}){
  const pl=planOf(F);F.rows=pl.rows.filter(r=>r.kind!=='off').map(r=>({sid:r.sid,pid:r.pid,state:r.kind==='change'?'queued':'skip',why:r.kind==='nocats'?MSG.nocats:r.kind==='already'?`Skipped: already has ${F.add.join(', ')}.`:'',attempt:0}));
  F.phase='run';F.total=F.rows.filter(r=>r.state!=='skip').length;
  const todo=F.rows.filter(r=>r.state==='queued');
  if(freeze){todo.forEach((r,i)=>{if(i<5){r.attempt=1;const o=outcome(r,1);if(o.state==='ok')applyOk(r,F);else Object.assign(r,o,{state:'fail'});}else if(i===5)r.state='run';});return;}
  todo.forEach((r,i)=>{later(()=>{r.state='run';r.attempt=1;render();},i*520);later(()=>{const o=outcome(r,1);if(o.state==='ok')applyOk(r,F);else Object.assign(r,o,{state:'fail'});if(todo.every(x=>x.state!=='run'&&x.state!=='queued'))F.phase='done';render();},i*520+760);});
}
function retryRow(F,r){r.state='run';r.attempt++;render();later(()=>{const o=outcome(r,r.attempt);if(o.state==='ok'){applyOk(r,F);r.note=o.note;}else Object.assign(r,o,{state:'fail'});render();},900);}
function retryAll(F){F.rows.filter(r=>r.state==='fail'&&r.retry).forEach((r,i)=>later(()=>retryRow(F,r),i*300));}
function finishNow(F,{allok}={}){ // preset: final results
  startRun(F,{freeze:true});F.rows.forEach(r=>{if(r.state==='queued'||r.state==='run'){r.attempt=1;const o=allok?{state:'ok'}:outcome(r,1);if(o.state==='ok')applyOk(r,F);else Object.assign(r,o,{state:'fail'});}});
  if(allok){F.rows.forEach(r=>{if(r.state==='fail'){applyOk(r,F);r.why='';}});}
  F.phase='done';
}

/* ---------- picker ---------- */
function universe(F){const sites=sitesOf(F);const m={};sites.forEach(s=>s.cats.forEach(c=>{const k=c.toLowerCase();m[k]=m[k]||{name:c,n:0};m[k].n++;}));
  F.add.forEach(a=>{const k=a.toLowerCase();if(!m[k])m[k]={name:a,n:0};});
  return Object.values(m).sort((a,b)=>b.n-a.n||a.name.localeCompare(b.name));}
function pickerHTML(F,{single}={}){
  const sites=sitesOf(F),N=sites.length,u=universe(F),q=F.q.trim();
  const ql=q.toLowerCase();
  const list=u.filter(c=>!ql||c.name.toLowerCase().includes(ql)&&true);
  const exact=u.some(c=>ci(c.name,q));
  const cnt=n=>single?(n?'on this site':'not on this site'):`on ${n} of ${N} sites`;
  let menu='';
  if(F.menu){
    menu='<div class="menu"><div class="mh">'+(single?'Categories on this site':'Categories found on these sites')+'</div>'+
    list.map(c=>`<div class="mi ${has(F.add,c.name)?'on':''}" data-act="tog" data-arg="${esc(c.name)}"><input type="checkbox" ${has(F.add,c.name)?'checked':''} tabindex="-1"><span class="n">${esc(c.name)}</span><span class="m">${cnt(c.n)}</span></div>`).join('')+
    (q&&!exact?`<div class="mi mk" data-act="tog" data-arg="${esc(q)}"><span class="pl">+</span><span class="n">Create “${esc(q)}”</span><span class="m">${single?'new on this site':'new category'}</span></div>`:'')+
    (!list.length&&!q?'<div class="mi"><span class="m">No categories found</span></div>':'')+'</div>';
  }
  const notes=F.add.map(a=>{const miss=sites.filter(s=>!has(s.cats,a)).length;const have=N-miss;
    if(single)return `<div class="pnote ${miss?'cr':''}"><b>${esc(a)}</b> · ${miss?'not on this site yet. <b>It will be created</b> when you save.':'already exists on this site.'}</div>`;
    return `<div class="pnote ${miss?'cr':''}"><b>${esc(a)}</b> · on ${have} of ${N} sites${miss?` · <b>will be created on ${miss} site${miss>1?'s':''}</b>`:' · nothing to create'}${miss&&miss<=4?`<span class="dim" style="display:block;color:inherit;opacity:.8">${sites.filter(s=>!has(s.cats,a)).map(s=>esc(s.name)).join(', ')}</span>`:''}</div>`;}).join('');
  return `<div class="pk"><label>Add categories</label><div class="pkbox ${F.menu?'focus':''}" data-act="openmenu">${F.add.map(a=>`<span class="cc plan x" data-act="tog" data-arg="${esc(a)}" title="Remove">${esc(a)} ✕</span>`).join('')}<input id="q" autocomplete="off" placeholder="${F.add.length?'Add another…':'Search or type a new category, e.g. blog'}" value="${esc(F.q)}"></div>${menu}${notes}<div class="hint">Existing categories on each post stay. Matching is by name, so “Blog” and “blog” count as the same.</div></div>`;
}

/* ---------- result/site rows ---------- */
function chipsHTML(sid,pid,addPlan,F){
  const cur=curOf(sid,pid);
  const base=S.applied[catKey(sid,pid)]?SITE[sid].cur:cur;
  return base.map(c=>`<span class="cc lock">${esc(c)}</span>`).join('')+
    (S.applied[catKey(sid,pid)]?S.applied[catKey(sid,pid)].filter(c=>!has(base,c)).map(c=>`<span class="cc new">${esc(c)}</span>`).join(''):'')+
    (addPlan||[]).filter(a=>!has(cur,a)).map(a=>`<span class="cc plan">+ ${esc(a)}</span>`).join('');
}
function pillFor(r){
  if(r.state==='queued')return '<span class="pill p-q">Waiting</span>';
  if(r.state==='run')return '<span class="pill p-run"><span class="spin"></span> In progress</span>';
  if(r.state==='ok')return '<span class="pill p-ok">✓ Updated</span>';
  if(r.state==='fail')return '<span class="pill p-fail">Failed</span>';
  return '<span class="pill p-skip">Skipped</span>';
}
function editRowsHTML(F,pl,multi){
  return '<div class="srows">'+pl.rows.map((r,i)=>{const s=SITE[r.sid];
    let note='';
    if(r.kind==='nocats')note=`<div class="why">${MSG.nocats}</div>`;
    else if(r.kind==='already')note=`<div class="why">Already has ${esc(F.add.join(', '))}. Nothing to change.</div>`;
    else if(r.kind==='change'&&r.creates.length)note=`<div class="why" style="color:#6d4c00">Will create “${esc(r.creates.join('”, “'))}” on this site first.</div>`;
    const pill=r.kind==='nocats'||r.kind==='already'?'<span class="pill p-skip">Will skip</span>':r.kind==='off'?'<span class="pill p-q">Not included</span>':F.add.length?'<span class="pill p-chg">Will update</span>':'';
    return `<div class="sr ${r.kind==='off'?'inactive':''}"><input type="checkbox" data-act="inc" data-arg="${i}" ${r.inc?'checked':''} ${r.kind==='nocats'?'disabled':''} aria-label="Include ${esc(s.name)}"><div class="who">${multi?`<span class="ptitle">${esc(POSTS[r.pid].title)}</span>`:''}<b>${esc(s.name)}</b><span>${esc(s.firm)}</span><span>${esc(s.host)}</span></div><div class="mid"><div class="cats">${chipsHTML(r.sid,r.pid,r.kind==='change'?F.add:[],F)}</div>${note}</div><div class="st">${pill}</div></div>`;}).join('')+'</div>';
}
function resultRowsHTML(F,multi){
  return '<div class="srows">'+F.rows.map((r,i)=>{const s=SITE[r.sid];
    let why='';
    if(r.state==='fail')why=`<div class="why bad">${esc(r.why)}</div>`;
    else if(r.state==='skip')why=`<div class="why">${esc(r.why)}</div>`;
    else if(r.state==='ok')why=`<div class="why">${r.created&&r.created.length?`Created “${esc(r.created.join('”, “'))}” and added it. `:''}${esc(r.note||'')}</div>`;
    const btn=r.state==='fail'?(r.retry?`<div style="margin-top:5px"><button class="btn sm" data-act="retry" data-arg="${i}">Retry</button></div>`:'<div class="dim" style="margin-top:4px">Nothing to retry</div>'):'';
    const chips=(r.state==='ok'&&r.after)?r.after.map(c=>S.applied[catKey(r.sid,r.pid)]&&!has(s.cur,c)?`<span class="cc new">${esc(c)}</span>`:`<span class="cc lock">${esc(c)}</span>`).join(''):curOf(r.sid,r.pid).map(c=>`<span class="cc lock">${esc(c)}</span>`).join('');
    return `<div class="sr"><div class="who">${multi?`<span class="ptitle">${esc(POSTS[r.pid].title)}</span>`:''}<b>${esc(s.name)}</b><span>${esc(s.host)}</span></div><div class="mid"><div class="cats">${chips}</div>${why}</div><div class="st">${pillFor(r)}${btn}</div></div>`;}).join('')+'</div>';
}

/* ---------- flow body (shared by B dialog and C drawer) ---------- */
function flowBody(F,{multi}){
  const ph=F.phase;
  if(ph==='loading')return `<div class="alert info"><span class="spin"></span><div class="am">Finding the sites that received ${multi?'these posts':'this post'} and reading each site's categories…</div></div><div class="srows">${[1,2,3,4,5].map(()=>'<div class="skrow"><div class="sk" style="width:36%"></div><div class="sk" style="width:40%"></div></div>').join('')}</div>`;
  if(ph==='error')return `<div class="alert err"><div class="am"><b>Couldn't load the site list.</b> Something went wrong on our side while checking which sites received this post. Nothing was changed.</div><button class="btn sm" data-act="reload">Try again</button></div>`;
  if(ph==='empty')return `<div style="text-align:center;padding:34px 12px;color:rgba(0,0,0,.65)"><div style="font-size:34px">🏷️</div><b style="display:block;font-size:16px;color:rgba(0,0,0,.87);margin:6px 0">No WordPress sites to update</b>This post hasn't been published to any advisor's WordPress site yet. Sites on the embed or PHP option have no WordPress categories to edit.</div>`;
  const pl=planOf(F);
  if(ph==='edit'){
    const nTarget=pl.rows.length;
    return `${pickerHTML(F)}<div class="sum"><b>${nTarget} site${nTarget>1?'s':''}</b> got ${multi?'these posts':'this post'}${pl.ch.length&&F.add.length?` · <span class="pill p-chg">${pl.ch.length} will update</span>`:''}${pl.skip.length?` <span class="pill p-skip">${pl.skip.length} will skip</span>`:''}${pl.off.length?` <span class="pill p-q">${pl.off.length} not included</span>`:''}</div><div class="hint" style="margin:0 0 4px">Untick a site to leave it alone. Chips show what each post has on its own site today.</div>${editRowsHTML(F,pl,multi)}
    <div class="opt nw"><label><input type="checkbox" data-act="lib" ${F.lib?'checked':''}><span><b>Also add to the library post</b><span class="tg">OPTIONAL</span><br><span style="color:rgba(0,0,0,.65)">Future and not-yet-published sends of ${multi?'these posts':'this post'} will then include ${F.add.length?'“'+esc(F.add.join('”, “'))+'”':'these categories'}, so this doesn't happen again. Off by default. Doesn't change sites that already have the post.</span></span></label></div>`;
  }
  if(ph==='confirm'){
    const names=a=>sitesOf(F).filter(s=>pl.ch.some(r=>r.sid===s.id)&&!has(s.cats,a)).map(s=>s.name);
    return `<div class="confirm"><h3>Add “${esc(F.add.join('”, “'))}” ${multi?`to ${pl.ch.length} published posts`:`on ${pl.ch.length} site${pl.ch.length>1?'s':''}`}?</h3><ul>
      <li>${multi?`${pl.ch.length} published posts`:'The published post'} will be updated <b>on each advisor's own WordPress site</b>. Visitors see the change right away.</li>
      ${F.add.map(a=>pl.create[a]?`<li>“${esc(a)}” doesn't exist on <b>${pl.create[a]} site${pl.create[a]>1?'s':''}</b> (${esc(names(a).join(', '))}). We'll create it there first.</li>`:'').join('')}
      <li>Categories ${multi?'the posts already have are':'the post already has is'} kept.</li>
      ${pl.skip.length?`<li>${pl.skip.length} site${pl.skip.length>1?'s':''} will be skipped (${pl.skip.filter(r=>r.kind==='already').length} already have it, ${pl.skip.filter(r=>r.kind==='nocats').length} set not to receive categories).</li>`:''}
      ${pl.off.length?`<li>${pl.off.length} site${pl.off.length>1?'s':''} you unticked won't be touched.</li>`:''}
      ${F.lib?'<li>The library post gets the same categories for future sends.</li>':''}
      </ul><div class="hint">Results show per site. Any that fail can be retried without redoing the rest.</div></div>`;
  }
  // run / done
  const rows=F.rows;const c=k=>rows.filter(r=>r.state===k).length;
  const done=rows.filter(r=>r.state==='ok'||r.state==='fail').length;
  const allok=ph==='done'&&c('fail')===0;
  return `${allok?`<div class="alert ok"><div class="am"><b>All ${c('ok')} sites updated.</b> ${multi?'These posts now carry':'This post now carries'} ${esc(F.add.join(', '))} on each site, so ${multi?'they':'it'} can show on the news page.${c('skip')?` ${c('skip')} skipped (nothing to change).`:''}</div></div>`:
  ph==='done'?`<div class="alert warn"><div class="am"><b>${c('ok')} of ${F.total} updated, ${c('fail')} failed.</b> The failed sites are unchanged. Retry them, or fix the cause first (for example reconnect the site).</div>${rows.some(r=>r.state==='fail'&&r.retry)?`<button class="btn sm" data-act="retryall">Retry ${rows.filter(r=>r.state==='fail'&&r.retry).length} failed</button>`:''}</div>`:
  `<div class="alert info"><span class="spin"></span><div class="am"><b>Updating ${F.total} sites…</b> You can close this; it keeps going and the results stay here.</div></div>`}
  <div class="bar ${allok?'done':''}"><i style="width:${F.total?Math.round(done/F.total*100):0}%"></i></div>
  <div class="sum"><span class="dim" style="font-size:12.5px">${done} of ${F.total} done</span>${c('ok')?`<span class="pill p-ok">${c('ok')} updated</span>`:''}${c('run')?`<span class="pill p-run">${c('run')} in progress</span>`:''}${c('queued')?`<span class="pill p-q">${c('queued')} waiting</span>`:''}${c('fail')?`<span class="pill p-fail">${c('fail')} failed</span>`:''}${c('skip')?`<span class="pill p-skip">${c('skip')} skipped</span>`:''}</div>${resultRowsHTML(F,multi)}`;
}
function flowFoot(F,{multi}){
  const pl=planOf(F);
  if(F.phase==='edit')return `<span class="l">${F.add.length?`${pl.ch.length} update · ${pl.skip.length} skip${pl.off.length?' · '+pl.off.length+' not included':''}`:'Pick a category to continue.'}</span><button class="btn txt" data-act="close">Cancel</button><button class="btn pri" data-act="review" ${F.add.length&&pl.ch.length?'':'disabled'}>Review changes</button>`;
  if(F.phase==='confirm')return `<button class="btn txt" data-act="back">Back</button><button class="btn pri" data-act="apply">Update ${pl.ch.length} ${multi?'posts':'site'+(pl.ch.length>1?'s':'')}</button>`;
  if(F.phase==='run')return `<span class="l">Safe to close. Progress is kept.</span><button class="btn" data-act="close">Close</button>`;
  if(F.phase==='done')return `<button class="btn pri" data-act="close">Done</button>`;
  return `<button class="btn txt" data-act="close">Close</button>`;
}

/* ---------- MAP shell ---------- */
function postItem(sid,p){
  const s=SITE[sid];const old=p.id==='p0';
  const cats=chipsHTML(sid,p.id,[],null);
  const sel=S.sel[catKey(sid,p.id)]||S.allSel[p.id];
  let pre='',post='',catline='';
  if(DIR==='b'&&!old)pre=`<input type="checkbox" class="ck nw" data-act="psel" data-arg="${sid}|${p.id}" ${sel?'checked':''} aria-label="Select ${esc(p.title)} for ${esc(s.name)}">`;
  if(DIR==='a')post=`<button class="tagb nw" data-act="popen" data-arg="${sid}|${p.id}" title="Edit categories" aria-label="Edit categories">${ICON.tag}</button>`;
  if(DIR==='c')catline=`<div class="cats">${cats}<button class="elink nw" data-act="dopen" data-arg="${sid}|${p.id}">${ICON.edit} Edit categories</button></div>`;
  else catline=`<div class="cats">${cats}</div>`;
  return `<div class="pi">${pre}<div class="ico">Web</div><div class="tt"><a href="#" onclick="return false">${esc(p.title)}</a><div class="d">${p.date} · Web</div>${catline}</div>${post}</div>`;
}
function advRow(sid,i){
  const s=SITE[sid];const posts=[P1].concat(s.p2?[P2]:[],[OLD]);
  const cols=S.phone?'':`<td><span class="sch">Tax content</span><span class="sch">Retirement</span></td><td><span class="sch">Tax planning</span><span class="sch">Retirement planning</span></td>`;
  const acts=S.phone?'':`<td><div class="acts"><button class="btn sm">▶ Suggest posts</button><button class="btn sm">✦ Pick for me</button><button class="btn sm">Choose services</button><button class="btn sm txt">${ICON.globe} ${i<2?'Reload from WP':'Load from WP'}</button></div></td>`;
  return `<tr><td class="adv"><b>${esc(s.name)}</b><span class="c">${esc(s.firm)}</span><span class="c">${esc(s.email)}</span><a href="#" onclick="return false">${esc(s.host)}</a></td>${cols}<td><div class="cap">Past · ${posts.length}</div><div class="pastbox">${posts.map(p=>postItem(sid,p)).join('')}</div><div class="cap" style="margin-top:6px">Upcoming · 0 <span class="dim" style="font-weight:400;letter-spacing:0">No scheduled posts</span></div></td>${acts}<td></td></tr>`;
}
function mapShell(){
  const head=S.phone?`<th style="width:140px">Advisor</th><th>Posts (6 mo past · 12 mo future)</th><th style="width:20px"></th>`:`<th style="width:240px">Advisor</th><th style="width:130px">Sources</th><th style="width:210px">Services &amp; products</th><th>Posts (6 mo past · 12 mo future)</th><th style="width:148px">Actions</th><th style="width:48px"></th>`;
  return `<h1 class="h5">${ICON.article} Manage Advisor Posts</h1><p class="sub">Filter the advisor list by source, filter suggested posts by source and topics, review the past 6 months and upcoming posts, then schedule without logging in.</p>
  <div class="paper filters"><div class="tf" style="min-width:210px"><i>Search</i>tax</div><button class="btn">≡ Filters</button><div class="tf"><i>Post history</i>6 months ▾</div><div class="tf"><i>Default schedule date</i>Dec 18, 2026, 9:00 AM</div></div>
  <div class="paper"><div class="tblw"><table class="map" style="${S.phone?'min-width:0':''}"><thead><tr>${head}</tr></thead><tbody>${VISIBLE.map(advRow).join('')}</tbody></table></div><div class="pag"><span>Rows per page: 50</span><span>1–4 of 14</span></div></div>
  ${S.phone?'<p class="hint">Phone preview shows Advisor and Posts only. The live table scrolls sideways.</p>':''}`;
}

/* ---------- direction A: popover ---------- */
function popHTML(){
  const P=S.pop;if(!P)return '';const s=SITE[P.sid],p=POSTS[P.pid];const F=P.F;
  let body='',foot='';
  const cur=curOf(P.sid,P.pid);
  const chips=`<label style="font-size:12px;font-weight:600;color:rgba(0,0,0,.6);text-transform:uppercase;letter-spacing:.04em;display:block;margin:2px 0 4px">On this post now</label><div class="cats" style="margin:0 0 6px">${cur.map(c=>`<span class="cc lock">${esc(c)}</span>`).join('')}</div>`;
  if(P.phase==='loading')body=`<div class="alert info"><span class="spin"></span><div class="am">Reading categories from ${esc(s.host)}…</div></div><div class="sk" style="width:70%"></div><div class="sk" style="width:50%"></div>`,foot='<span class="l"></span><button class="btn txt" data-act="close">Cancel</button>';
  else if(P.phase==='error')body=`<div class="alert err"><div class="am"><b>${P.err==='auth'?"Can't sign in to this site.":"Can't reach this site."}</b> ${P.err==='auth'?MSG.auth:MSG.unreach}</div></div>`,foot='<span class="l"></span><button class="btn txt" data-act="close">Close</button><button class="btn" data-act="reload">Try again</button>';
  else if(P.phase==='saving')body=chips+pickerHTML(F,{single:true})+`<div class="alert info"><span class="spin"></span><div class="am">${F.add.some(a=>!has(s.cats,a))?'Creating the category, then saving…':'Saving…'}</div></div>`,foot='<span class="l"></span><button class="btn txt" disabled>Cancel</button><button class="btn pri" disabled>Saving…</button>';
  else if(P.phase==='ok')body=chips.replace('On this post now','On this post now')+`<div class="alert ok"><div class="am"><b>Saved.</b> ${esc(p.title)} now has ${esc(F.add.join(', '))} on ${esc(s.host)}. It can show on that site's news page.</div></div>`,foot='<span class="l"></span><button class="btn pri" data-act="close">Done</button>';
  else if(P.phase==='fail')body=chips+`<div class="alert err"><div class="am"><b>Not saved.</b> ${P.err==='auth'?MSG.auth:P.err==='gone'?MSG.gone:MSG.unreach} Nothing changed on the site.</div></div>`,foot=`<span class="l"></span><button class="btn txt" data-act="close">Close</button>${P.err==='gone'?'':'<button class="btn" data-act="psave">Retry</button>'}`;
  else body=chips+(s.noCats?`<div class="alert warn"><div class="am">This site is set not to receive categories from us. Saving here will still change it, because you asked for it directly.</div></div>`:'')+pickerHTML(F,{single:true}),foot=`<span class="l">This post, this site only.</span><button class="btn txt" data-act="close">Cancel</button><button class="btn pri" data-act="psave" ${F.add.length?'':'disabled'}>Save</button>`;
  const pos=`left:${P.left}px;top:${P.top}px`;
  return `<div class="stage-scrim" data-act="close"></div><div class="sheet ${innerWidth<=600?'bot':''}" style="${pos}"><div class="sh">Edit categories</div><div class="ss">${esc(p.title)} · ${esc(s.name)} · ${esc(s.host)}</div><div class="sb">${body}</div><div class="sf">${foot}</div></div>`;
}
function openPop(sid,pid,btn,phase){
  const r=btn.getBoundingClientRect(),d=$('dev').getBoundingClientRect();
  let left,top;
  if(innerWidth<=600){left=8;top=0;}
  else if(S.phone){left=8;top=Math.max(8,Math.min(r.top-d.top-34,330));}
  else{top=Math.max(70,Math.min(r.top-20,innerHeight-520));left=Math.max(8,r.left-366);}
  S.pop={sid,pid,phase:phase||'loading',left,top,err:'unreach',F:newFlow([{sid,pid}],{single:true})};
  if(S.pop.phase==='loading')later(()=>{if(S.pop&&S.pop.phase==='loading'){S.pop.phase='edit';render();}},900);
}
function saveA(){
  const P=S.pop,s=SITE[P.sid];P.phase='saving';render();
  later(()=>{const o=outcome({sid:P.sid},P.attempt=(P.attempt||0)+1);
    if(o.state==='ok'){applyOk({sid:P.sid,pid:P.pid},P.F);P.phase='ok';}else{P.phase='fail';P.err=s.out;}
    render();},1100);
}

/* ---------- direction B: select + bulk dialog ---------- */
function selCount(){const t=selTargets();return{n:t.length,posts:[...new Set(t.map(x=>x.pid))].length};}
function selTargets(){const out=[];const seen={};
  Object.keys(S.allSel).filter(k=>S.allSel[k]).forEach(pid=>sitesFor(pid).forEach(s=>{out.push({sid:s.id,pid});seen[catKey(s.id,pid)]=1;}));
  Object.keys(S.sel).filter(k=>S.sel[k]&&!seen[k]).forEach(k=>{const [sid,pid]=k.split('|');out.push({sid,pid});});
  return out;}
function bulkBar(){
  const {n,posts}=selCount();if(!n)return '';
  const anyP=['p1','p2'].find(pid=>!S.allSel[pid]&&Object.keys(S.sel).some(k=>S.sel[k]&&k.endsWith('|'+pid)));
  const link=anyP?`<button class="lk" data-act="selall" data-arg="${anyP}">Select “${esc(POSTS[anyP].title)}” on all ${sitesFor(anyP).length} sites</button>`:'';
  const tot=selTargets();const sites=new Set(tot.map(t=>t.sid)).size;
  return `<div class="bulkbar nw"><span class="n">${n} post${n>1?'s':''} selected · ${sites} site${sites>1?'s':''}</span>${link}<span class="sp"></span><button class="btn txt" data-act="clearsel">Clear</button><button class="btn pri" data-act="bopen">${ICON.tag} Edit categories</button></div>`;
}
function dlgHTML(){
  const F=S.F;if(!S.dlg||!F)return '';
  const t=F.targets;const multi=new Set(t.map(x=>x.pid)).size>1;
  const posts=[...new Set(t.map(x=>x.pid))].map(p=>POSTS[p].title);
  const sub=['loading','error','empty'].includes(F.phase)?'':`${posts.join(' + ')} · ${new Set(t.map(x=>x.sid)).size} sites`;
  return `<div class="scrim" data-act="scrim"><div class="dlg"><div class="dh"><div>Edit categories on published posts<small>${esc(sub)}</small></div><span class="sp"></span><button class="xb" data-act="close" aria-label="Close">×</button></div><div class="db">${flowBody(F,{multi})}</div><div class="dfoot">${flowFoot(F,{multi})}</div></div></div>`;
}

/* ---------- direction C: drawer ---------- */
function drawerHTML(){
  const F=S.F;if(!S.drawer||!F)return '';
  const pid=F.targets[0]?F.targets[0].pid:S.drawerPid;const p=POSTS[pid];
  const n=F.phase==='loading'||F.phase==='error'||F.phase==='empty'?'':`Sent to ${new Set(F.targets.map(x=>x.sid)).size} WordPress sites`;
  return `<div class="stage-scrim" data-act="scrim"></div><div class="drawer"><div class="dh"><div>${esc(p.title)}<small>Edit categories · ${esc(n||'Checking sites…')}</small></div><span class="sp"></span><button class="xb" data-act="close" aria-label="Close">×</button></div><div class="db">${flowBody(F,{multi:false})}</div><div class="dfoot">${flowFoot(F,{multi:false})}</div></div>`;
}
function openFlow(targets,phase,o){
  clearTimers();S.F=newFlow(targets,Object.assign({phase:'loading'},o||{}));
  if(phase)S.F.phase=phase;
  if(S.F.phase==='loading')later(()=>{if(S.F&&S.F.phase==='loading'){S.F.phase='edit';render();}},1000);
}

/* ---------- render + events ---------- */
function render(){
  const act=document.activeElement,id=act&&act.id,pos=act&&act.selectionStart;
  $('app').innerHTML=mapShell()+(DIR==='b'?bulkBar():'');
  let ov='';
  if(DIR==='a')ov=popHTML();
  if(DIR==='b')ov=dlgHTML();
  if(DIR==='c')ov=drawerHTML();
  $('ov').innerHTML=ov+(S.toast?`<div class="toast">${esc(S.toast)}</div>`:'');
  const mb=document.querySelector('.mockbar'),ow=document.querySelector('.ovw');ow.style.top=(S.phone&&innerWidth>600)?'':(mb?mb.offsetHeight:0)+'px';
  document.querySelectorAll('.mockbar [data-st]').forEach(b=>b.classList.toggle('on',b.dataset.st===S.st));
  $('btnPhone').classList.toggle('on',S.phone);$('btnMark').classList.toggle('on',S.mark);
  $('dev').classList.toggle('phone',S.phone&&innerWidth>600);$('dev').classList.toggle('narrow',S.phone);document.body.classList.toggle('mk',S.mark);
  if(id){const e=$(id);if(e){e.focus();try{e.setSelectionRange(pos,pos);}catch(_){}}}
}
function flowOf(){return DIR==='a'?(S.pop&&S.pop.F):S.F;}
function toggleAdd(F,name){name=name.trim();if(!name)return;const i=F.add.findIndex(a=>ci(a,name));if(i>=0)F.add.splice(i,1);else F.add.push(name);F.q='';}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,arg=el.dataset.arg;
  const F=flowOf();
  if(a==='openmenu'){if(F){F.menu=true;render();const q=$('q');if(q)q.focus();}return;}
  if(a==='tog'){toggleAdd(F,arg);F.menu=true;render();e.stopPropagation();return;}
  if(a==='inc'){F.targets[+arg].inc=el.checked;render();return;}
  if(a==='lib'){F.lib=el.checked;render();return;}
  if(a==='review'){F.phase='confirm';render();return;}
  if(a==='back'){F.phase='edit';render();return;}
  if(a==='apply'){startRun(F);render();return;}
  if(a==='retry'){retryRow(F,F.rows[+arg]);return;}
  if(a==='retryall'){retryAll(F);return;}
  if(a==='reload'){if(DIR==='a'){S.pop.phase='loading';render();later(()=>{S.pop.phase='edit';render();},900);}else{S.F.phase='loading';render();later(()=>{S.F.phase='edit';render();},900);}return;}
  if(a==='scrim'&&e.target!==el)return;
  if(a==='close'||a==='scrim'){clearTimers();S.pop=null;S.dlg=false;S.drawer=false;S.F=null;render();return;}
  if(a==='popen'){const [sid,pid]=arg.split('|');openPop(sid,pid,el,'loading');render();return;}
  if(a==='psave'){saveA();return;}
  if(a==='psel'){const [sid,pid]=arg.split('|');S.sel[arg]=el.checked;if(!el.checked&&S.allSel[pid]){S.allSel[pid]=false;sitesFor(pid).forEach(s=>{if(catKey(s.id,pid)!==arg)S.sel[catKey(s.id,pid)]=true;});}render();return;}
  if(a==='selall'){S.allSel[arg]=true;render();return;}
  if(a==='clearsel'){S.sel={};S.allSel={};render();return;}
  if(a==='bopen'){S.dlg=true;openFlow(selTargets());render();return;}
  if(a==='dopen'){const [sid,pid]=arg.split('|');S.drawer=true;S.drawerPid=pid;openFlow(sitesFor(pid).map(s=>({sid:s.id,pid})));render();return;}
});
document.addEventListener('change',e=>{const el=e.target;if(el.matches&&el.matches('input[type=checkbox][data-act]')){el.click&&0;}});
document.addEventListener('input',e=>{if(e.target.id==='q'){const F=flowOf();F.q=e.target.value;F.menu=true;render();}});
document.addEventListener('focusin',e=>{if(e.target.id==='q'){const F=flowOf();if(F&&!F.menu){F.menu=true;render();}}});
function setSt(st){location.search='?s='+st+(S.phone&&innerWidth>600?'&phone=1':'')+(S.mark?'&mark=1':'');}
function togg(k){const u=new URLSearchParams(location.search);u.set(k,u.get(k)==='1'?'0':'1');location.search=u.toString();}

/* ---------- presets ---------- */
function preset(){
  const st=S.st;const first=()=>document.querySelector('[data-act="popen"],[data-act="dopen"]');
  if(DIR==='a'){
    if(st==='default')return;
    const btn=document.querySelector('[data-act="popen"][data-arg="s3|p1"]')||document.querySelector('[data-act="popen"]');
    const map={loading:'loading',edit:'edit',create:'edit',saving:'saving',ok:'ok',unreach:'fail',auth:'fail',gone:'fail',error:'error'};
    const sid=st==='create'||st==='saving'?'s3':st==='auth'||st==='gone'?'s9':st==='unreach'?'s6':'s1';
    const b=document.querySelector(`[data-act="popen"][data-arg="${sid}|p1"]`)||btn;
    const sidReal=b?b.dataset.arg.split('|')[0]:sid;
    openPop(sidReal,'p1',b,map[st]||'edit');clearTimers();
    const P=S.pop;
    if(st==='create'||st==='saving'||st==='ok'||st==='unreach'||st==='auth'||st==='gone')P.F.add=['blog'];
    if(st==='edit'){P.F.add=[];P.F.menu=true;}
    if(st==='create'){P.F.menu=false;}
    if(st==='ok'){applyOk({sid:sidReal,pid:'p1'},P.F);}
    if(st==='unreach'||st==='auth'||st==='gone'){P.err=st==='gone'?'gone':st;}
    if(st==='error'){P.err='unreach';}
    if(st==='auth'&&false){}
  }
  if(DIR==='b'){
    const pick=(sid,pid)=>{S.sel[catKey(sid,pid)]=true;};
    if(st==='default')return;
    if(st==='empty'){pick('s1','p1');S.dlg=true;openFlow([],'empty');return;}
    pick('s1','p1');
    if(st==='selected')return;
    S.allSel.p1=true;S.sel={};
    if(st==='selectedall')return;
    S.dlg=true;
    if(st==='loading'){openFlow(selTargets(),'loading');clearTimers();return;}
    if(st==='error'){openFlow(selTargets(),'error');return;}
    openFlow(selTargets(),'edit');clearTimers();
    const F=S.F;
    if(st==='dialog')return;
    F.add=['blog'];
    if(st==='picker'){F.add=[];F.menu=true;F.q='';return;}
    if(st==='create'){F.add=['blog'];return;}
    if(st==='confirm'){F.phase='confirm';return;}
    if(st==='run'){startRun(F,{freeze:true});return;}
    if(st==='results'){finishNow(F);return;}
    if(st==='allok'){F.targets.forEach(t=>{if(['s6','s9','s14'].includes(t.sid))t.inc=false;});finishNow(F,{allok:true});return;}
    if(st==='multi'){S.allSel.p2=true;openFlow(selTargets(),'edit');clearTimers();S.F.add=['blog'];S.F.phase='confirm';return;}
  }
  if(DIR==='c'){
    if(st==='default')return;
    const pid='p1';
    S.drawer=true;S.drawerPid=pid;
    if(st==='empty'){openFlow([],'empty');return;}
    if(st==='error'){openFlow(sitesFor(pid).map(s=>({sid:s.id,pid})),'error');return;}
    if(st==='loading'){openFlow(sitesFor(pid).map(s=>({sid:s.id,pid})),'loading');clearTimers();return;}
    openFlow(sitesFor(pid).map(s=>({sid:s.id,pid})),'edit');clearTimers();
    const F=S.F;
    if(st==='edit')return;
    F.add=['blog'];
    if(st==='picker'){F.add=[];F.menu=true;return;}
    if(st==='create')return;
    if(st==='confirm'){F.phase='confirm';return;}
    if(st==='run'){startRun(F,{freeze:true});return;}
    if(st==='results'){finishNow(F);return;}
    if(st==='allok'){F.targets.forEach(t=>{if(['s6','s9','s14'].includes(t.sid))t.inc=false;});finishNow(F,{allok:true});return;}
    if(st==='one'){F.targets.forEach(t=>{t.inc=t.sid==='s3';});return;}
  }
}
if(S.st==='empty'&&DIR==='c'){S.drawerPid='p1';}
window.addEventListener('DOMContentLoaded',()=>{render();preset();render();});
