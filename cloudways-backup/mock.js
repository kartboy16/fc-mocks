(function(){
  var q=new URLSearchParams(location.search);
  var s=q.get("s")||document.body.getAttribute("data-default");
  var phone=q.has("phone");
  /* old scene keys that were renamed keep working: data-alias="old:new,old2:new2" */
  (document.body.getAttribute("data-alias")||"").split(",").forEach(function(p){var kv=p.split(":");if(kv[0]&&s===kv[0])s=kv[1];});
  if(phone)document.body.classList.add("phone");
  var el=document.querySelector('.scene[data-s="'+s+'"]')||document.querySelector('.scene');
  el.classList.add("on");s=el.getAttribute("data-s");
  function go(x){var u=new URLSearchParams(location.search);u.set("s",x);location.search=u.toString();}
  document.querySelectorAll('.mockbar button[data-s]').forEach(function(b){
    if(b.getAttribute("data-s")===s)b.classList.add("on");
    b.onclick=function(){go(b.getAttribute("data-s"))};});
  document.querySelectorAll('.mockbar button[data-dev]').forEach(function(b){
    if((b.getAttribute("data-dev")==="phone")===phone)b.classList.add("on");
    b.onclick=function(){var u=new URLSearchParams(location.search);u.set("s",s);if(b.getAttribute("data-dev")==="phone")u.set("phone","1");else u.delete("phone");location.search=u.toString();};});
  document.querySelectorAll('[data-go]').forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();go(a.getAttribute("data-go"));});});
  /* typed confirmation: the action stays disabled until the exact text is typed */
  document.querySelectorAll('.scene.on input[data-confirm]').forEach(function(i){
    var want=i.getAttribute("data-confirm"),bs=document.querySelectorAll('.scene.on .needs-type'),m=i.parentNode.querySelector('.tmsg');
    function u(){var ok=i.value.trim().toLowerCase()===want.toLowerCase();i.classList.toggle("okv",ok);bs.forEach(function(b){b.classList.toggle("dis",!ok)});
      if(m)m.textContent=(i.value&&!ok)?"That doesn't match. Type "+want+" exactly.":"";}
    i.oninput=u;u();});
  /* restore point radios highlight their row */
  document.querySelectorAll('.scene.on .pts input[type=radio]').forEach(function(r){r.onchange=function(){
    r.closest('.pts').querySelectorAll('li').forEach(function(li){li.classList.remove("sel")});r.closest('li').classList.add("sel");};});
})();
/* #1313: in the restore pick step, changing the chosen day/version swaps the homepage screenshot */
(function(){
  var sc=document.querySelector('.scene.on'); if(!sc) return;
  var pane=sc.querySelector('.shotpane'); if(!pane) return;
  var vars=sc.querySelector('.hpvars');
  sc.querySelectorAll('.picklist .pts li[data-var]').forEach(function(li){
    var r=li.querySelector('input[type=radio]'); if(!r||r.disabled) return;
    li.addEventListener('click',function(e){ if(e.target!==r){ r.checked=true; } show(li); });
    r.addEventListener('change',function(){ show(li); });
  });
  var kind=pane.getAttribute('data-kind');
  var noun=kind==='st'?'version':'backup';
  var early=!!sc.querySelector('.pickgrid')&&/screenshots started on/.test((sc.querySelector('.pickgrid').previousElementSibling||{}).textContent||'');
  function show(li){
    sc.querySelectorAll('.picklist .pts li').forEach(function(x){x.classList.remove('sel')}); li.classList.add('sel');
    var fr=pane.querySelector('.shotframe');
    var stt=li.getAttribute('data-state')||'ok';
    pane.querySelector('.t-when').textContent=li.getAttribute('data-when');
    pane.querySelector('.t-shot').textContent=stt==='ok'?li.getAttribute('data-shot'):'\u2013';
    var sc2=pane.querySelector('.shot-scroll');
    fr.removeAttribute('aria-busy');
    if(stt==='ok'){
      var t=vars&&vars.querySelector('template[data-var="'+li.getAttribute('data-var')+'"]');
      fr.className='shotframe'; fr.innerHTML=t?t.innerHTML:'';
      if(sc2) sc2.style.display='';
    }else{
      if(sc2) sc2.style.display='none';
      if(stt==='load'){ fr.className='shotframe loading'; fr.setAttribute('aria-busy','true');
        fr.innerHTML='<div class="shotmsg"><span class="spin big"></span><b>Loading the homepage screenshot\u2026</b></div>'; }
      else if(stt==='fail'){ fr.className='shotframe empty';
        fr.innerHTML='<div class="shotmsg"><span class="shotico err">!</span><b>We couldn\u2019t take a screenshot of your homepage for this '+noun+'.</b><span>You can still restore this '+noun+'.</span></div>'; }
      else { fr.className='shotframe empty';
        var why=early?('Homepage screenshots started when this feature launched on <b>Nov 22, 2026</b>. '+(kind==='st'?'Versions published':'Backups from')+' before then don\u2019t have one.'):(kind==='st'?'No homepage screenshot was saved for this version.':'We couldn\u2019t match a homepage screenshot to this backup.');
        fr.innerHTML='<div class="shotmsg"><span class="shotico">\u2013</span><b>No screenshot for this '+noun+'</b><span>'+why+' You can still restore this '+noun+'.</span></div>'; }
    }
    fr.scrollTop=0;
  }
})();
/* #1313 (Alex, Dec 23): click any homepage screenshot, list thumbnail or pick-step preview, for a full-size view */
(function(){
  var stage=document.getElementById('stage'); if(!stage) return;
  var ov=null, opener=null, saved=[];
  function noteFor(kind){
    return kind==='st'
      ? 'We take the screenshot right after each publish, so it has its own time, usually a minute or so later. It shows your homepage only, not the rest of your site.'
      : 'The screenshot has its own time. We take it close to each backup, but not at the same moment, so your homepage may have changed slightly in between. It shows your homepage only, not the rest of your site.';
  }
  function kindOf(el){
    var sc=el.closest('.scene'); if(!sc) return 'wp';
    var p=sc.querySelector('.shotpane'); if(p) return p.getAttribute('data-kind')||'wp';
    return /^static/.test(sc.getAttribute('data-s')||'')?'st':'wp';
  }
  function label(kind){ return kind==='st'?'Version published':'Backup'; }
  function build(){
    ov=document.createElement('div'); ov.className='fsov'; ov.hidden=true;
    ov.innerHTML='<div class="fsdlg" role="dialog" aria-modal="true" aria-labelledby="fstitle">'+
      '<div class="fsbar"><div class="grow"><b id="fstitle">Homepage screenshot, full size</b><span class="fs-times"><span><i class="fs-lbl"></i> <b class="fs-when"></b></span><span><i>Screenshot taken</i> <b class="fs-shot"></b></span></span></div>'+
      '<div class="fszoom" role="group" aria-label="Zoom"><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="fit">Fit width</button><button type="button" data-z="full">Full size</button><button type="button" data-z="in" aria-label="Zoom in">+</button></div>'+
      '<button type="button" class="fsx" aria-label="Close full-size view">×</button></div>'+
      '<p class="fsnote small"></p>'+
      '<div class="fsbody" tabindex="0" aria-label="Full homepage, scroll to see all of it"><div class="fssizer"><div class="fsinner"></div></div></div></div>';
    stage.appendChild(ov);
    ov.querySelector('.fsx').addEventListener('click',close);
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    ov.querySelectorAll('.fszoom button').forEach(function(b){ b.addEventListener('click',function(){ zoom(b.getAttribute('data-z')); }); });
  }
  var scale=1, BASE=960;
  function apply(){
    var inner=ov.querySelector('.fsinner'), sz=ov.querySelector('.fssizer');
    inner.style.transform='scale('+scale+')';
    sz.style.width=(BASE*scale)+'px';
    sz.style.height=(inner.offsetHeight*scale)+'px';
  }
  function fitScale(){ var body=ov.querySelector('.fsbody'); return Math.min(1,(body.clientWidth-2)/BASE); }
  function zoom(z){
    if(z==='in') scale=Math.min(2,scale*1.25);
    else if(z==='out') scale=Math.max(0.2,scale/1.25);
    else if(z==='fit') scale=fitScale();
    else scale=1;
    apply();
  }
  function scrollables(){
    var els=[document.scrollingElement, document.querySelector('.stagewrap')];
    document.querySelectorAll('.scene.on .dlg, .scene.on .shotframe, .scene.on .picklist .pts, .scene.on .main').forEach(function(e){els.push(e)});
    return els.filter(Boolean);
  }
  /* remember scroll positions before the press, because a tap can scroll the image into view before click fires */
  var pre=null;
  function snapshot(){ var sv=scrollables().map(function(e){return [e,e.scrollTop,e.scrollLeft]}); sv.win=[window.scrollX,window.scrollY]; return sv; }
  /* automation and some browsers scroll the tapped image into view before pointerdown; keep the positions from just before any recent scroll */
  var lastSnap=null, prevSnap=null, lastScrollT=-1e9;
  function track(){ if(ov && !ov.hidden) return; prevSnap=lastSnap; lastSnap=snapshot(); lastScrollT=performance.now(); }
  window.addEventListener('scroll',track,true);
  document.addEventListener('scroll',track,true);
  setTimeout(function(){ lastSnap=snapshot(); },0);
  function beforePress(){
    var now=snapshot();
    if(prevSnap && performance.now()-lastScrollT<400){
      var moved=now.win[1]!==prevSnap.win[1] || now.some(function(x,i){return Array.isArray(x)&&prevSnap[i]&&x[1]!==prevSnap[i][1];});
      if(moved) return prevSnap;
    }
    return now;
  }
  document.addEventListener('pointerdown',function(e){ if(e.target.closest && e.target.closest('.shotbtn')) pre=beforePress(); },true);
  document.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ') && document.activeElement && document.activeElement.classList.contains('shotbtn')) pre=snapshot(); },true);
  function open(btn, hpHtml, when, shot, kind){
    if(!ov) build();
    opener=btn;
    saved=pre||snapshot(); pre=null;
    ov.querySelector('.fs-lbl').textContent=label(kind);
    ov.querySelector('.fs-when').textContent=when||'–';
    var shotWrap=ov.querySelector('.fs-shot').parentNode;
    if(shot){ shotWrap.style.display=''; ov.querySelector('.fs-shot').textContent=shot; } else { shotWrap.style.display='none'; }
    ov.querySelector('.fsnote').textContent=noteFor(kind);
    ov.querySelector('.fsinner').innerHTML=hpHtml;
    ov.hidden=false;
    place();
    document.body.classList.add('fsopen');
    scale = document.body.classList.contains('phone') ? 1 : fitScale();
    if(!document.body.classList.contains('phone') && scale>0.999) scale=1;
    ov.querySelector('.fsbody').scrollTop=0; ov.querySelector('.fsbody').scrollLeft=0;
    apply();
    ov.querySelector('.fsx').focus();
  }
  /* the mock stage is taller than the window, so size the overlay to the part of the stage that is on screen */
  function place(){
    var r=stage.getBoundingClientRect();
    var top=Math.max(0,-r.top);
    var bottom=Math.min(r.height, window.innerHeight-r.top);
    var h=Math.max(320, bottom-top);
    ov.style.top=top+'px'; ov.style.bottom='auto'; ov.style.height=h+'px';
  }
  window.addEventListener('resize',function(){ if(ov && !ov.hidden){ place(); apply(); } });
  function close(){
    if(!ov||ov.hidden) return;
    ov.hidden=true; document.body.classList.remove('fsopen');
    saved.forEach(function(x){ if(Array.isArray(x)){ x[0].scrollTop=x[1]; x[0].scrollLeft=x[2]; } });
    function restore(){
      saved.forEach(function(x){ if(Array.isArray(x)){ x[0].scrollTop=x[1]; x[0].scrollLeft=x[2]; } });
      if(saved.win) window.scrollTo(saved.win[0],saved.win[1]);
    }
    restore();
    if(opener && document.contains(opener)) opener.focus({preventScroll:true});
    /* touch taps can scroll the tapped image into view after the click; put the scroll back */
    restore();
    requestAnimationFrame(restore); setTimeout(restore,60);
  }
  document.addEventListener('keydown',function(e){
    if(!ov||ov.hidden) return;
    if(e.key==='Escape'){ e.preventDefault(); close(); return; }
    if(e.key==='Tab'){
      var f=Array.prototype.filter.call(ov.querySelectorAll('button, [tabindex="0"]'),function(x){return x.offsetParent!==null});
      if(!f.length) return;
      var i=f.indexOf(document.activeElement);
      if(e.shiftKey && i<=0){ e.preventDefault(); f[f.length-1].focus(); }
      else if(!e.shiftKey && (i===f.length-1 || i===-1)){ e.preventDefault(); f[0].focus(); }
    }
  });
  /* list thumbnails */
  document.querySelectorAll('.scene td.thc > .thmb').forEach(function(t){
    if(t.classList.contains('none')||t.classList.contains('load')) return;
    var row=t.closest('tr'); var b=row.querySelector('td:nth-child(2) b'); var when=b?b.textContent.trim():'';
    var btn=document.createElement('button'); btn.type='button'; btn.className='shotbtn thumb';
    var kind=kindOf(t);
    var shotT=(t.closest('td.thc')||{}).getAttribute?t.closest('td.thc').getAttribute('data-shot')||'':'';
    btn.setAttribute('aria-label','View homepage screenshot for the '+(kind==='st'?'version published ':'backup from ')+when+', taken '+shotT+', full size');
    btn.title='View full size';
    t.parentNode.insertBefore(btn,t); btn.appendChild(t); t.removeAttribute('aria-hidden');
    var hint=document.createElement('span'); hint.className='fshint'; hint.setAttribute('aria-hidden','true'); hint.textContent='⤢'; btn.appendChild(hint);
    btn.addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      var inner=t.querySelector('.thmb-in');
      open(btn, inner?inner.innerHTML:'', when, shotT, kind);
    });
  });
  /* pick-step preview */
  document.querySelectorAll('.scene .shotpane').forEach(function(p){
    var fr=p.querySelector('.shotframe'); if(!fr) return;
    var btn=document.createElement('button'); btn.type='button'; btn.className='shotbtn preview';
    btn.title='View full size';
    fr.parentNode.insertBefore(btn,fr); btn.appendChild(fr); fr.removeAttribute('tabindex');
    var hint=document.createElement('span'); hint.className='fshint big'; hint.setAttribute('aria-hidden','true'); hint.innerHTML='⤢ <span>View full size</span>'; btn.appendChild(hint);
    function sync(){
      var ok=fr.classList.contains('shotframe') && !fr.classList.contains('empty') && !fr.classList.contains('loading') && fr.querySelector('.hp');
      btn.disabled=!ok; btn.classList.toggle('off',!ok); hint.style.display=ok?'':'none';
      var shot=p.querySelector('.t-shot'); 
      btn.setAttribute('aria-label', ok?('View homepage screenshot taken '+(shot?shot.textContent.trim():'')+' full size'):'Homepage screenshot');
      if(!ok) btn.setAttribute('tabindex','-1'); else btn.removeAttribute('tabindex');
    }
    sync();
    new MutationObserver(sync).observe(fr,{attributes:true,childList:true,subtree:false});
    btn.addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      if(btn.disabled) return;
      var hp=fr.querySelector('.hp'); if(!hp) return;
      var keep=fr.scrollTop;
      open(btn, hp.outerHTML, p.querySelector('.t-when').textContent.trim(), p.querySelector('.t-shot').textContent.trim(), p.getAttribute('data-kind')||'wp');
      fr.scrollTop=keep;
    });
  });
})();
