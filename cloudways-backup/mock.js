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
