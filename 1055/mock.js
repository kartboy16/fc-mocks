(function(){
  var qs=new URLSearchParams(location.search),s=qs.get("s"),ph=qs.get("phone")==="1";
  if(ph)document.documentElement.classList.add("phone");
  var sc=document.querySelectorAll(".scene");if(!sc.length)return;
  var cur=null;sc.forEach(function(x){if(x.dataset.s===s)cur=x});cur=cur||sc[0];cur.classList.add("on");
  document.querySelectorAll(".mockbar [data-s]").forEach(function(b){b.classList.toggle("on",b.dataset.s===cur.dataset.s);
    b.onclick=function(){var p=new URLSearchParams(location.search);p.set("s",b.dataset.s);location.search=p.toString();}});
  document.querySelectorAll(".mockbar [data-ph]").forEach(function(b){b.classList.toggle("on",(b.dataset.ph==="1")===ph);
    b.onclick=function(){var p=new URLSearchParams(location.search);if(b.dataset.ph==="1")p.set("phone","1");else p.delete("phone");if(!p.get("s"))p.set("s",cur.dataset.s);location.search=p.toString();}});
  var RE=/^[a-z0-9_-]{1,50}$/;
  function slug(v){return String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,50)}
  function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
  function tag(href,site,v){
    var m=href.match(/^(https?:)?\/\/([^\/?#:]+)(:\d+)?([^?#]*)(\?[^#]*)?(#.*)?$/i);
    if(!m||!site)return null;
    var h=m[2].toLowerCase().replace(/\.$/,"").replace(/^www\./,"");
    if(!(h===site||h.slice(-site.length-1)==="."+site))return null;
    var q=m[5]||"";if(/[?&]utm_[a-z_]+=/i.test(q))return {kept:true};
    var add="utm_source="+encodeURIComponent(v.source)+"&utm_medium="+encodeURIComponent(v.medium)+"&utm_campaign="+encodeURIComponent(v.campaign);
    var pre=(m[1]||"")+"//"+m[2]+(m[3]||"")+m[4];
    return {html:esc(pre+q)+'<span class="add">'+(q?"&amp;":"?")+esc(add)+'</span>'+esc(m[6]||"")};
  }
  document.querySelectorAll(".scene [data-utm]").forEach(function(box){
    var scene=box.closest(".scene"),site=box.dataset.site||"";
    var ins=box.querySelectorAll("input[data-k]");
    function run(){
      var v={},bad=false;
      ins.forEach(function(i){var raw=i.value;var low=raw.toLowerCase();if(low!==raw){i.value=low}
        var ok=RE.test(i.value);v[i.dataset.k]=i.value;i.classList.toggle("bad",!ok);
        var e=i.parentNode.querySelector(".err"),h=i.parentNode.querySelector(".hint");
        if(e){if(ok){e.classList.add("hidden");if(h)h.classList.remove("hidden")}else{e.classList.remove("hidden");if(h)h.classList.add("hidden");
          var sug=slug(i.value)||"newsletter";e.innerHTML=(i.value?"Use lowercase letters, numbers, - or _ only. No spaces or symbols. ":"Can't be blank. ")+'<button type="button" data-fix="'+esc(sug)+'">Use '+esc(sug)+'</button>';
          e.querySelector("button").onclick=function(){i.value=this.dataset.fix;run()}}}
        if(!ok)bad=true;
        if(i.dataset.k==="campaign"){var ch=scene.querySelectorAll(".edchip");ch.forEach(function(c){c.classList.toggle("hidden",i.value===i.dataset.auto)})}
      });
      scene.querySelectorAll("[data-href]").forEach(function(u){
        if(bad){u.innerHTML='<span style="color:#c62828">Fix the highlighted tag to see the preview.</span>';return}
        var r=tag(u.dataset.href,site,v);if(r&&r.html)u.innerHTML=r.html;});
      scene.querySelectorAll(".needs-valid").forEach(function(b){b.classList.toggle("dis",bad)});
      scene.querySelectorAll(".why-dis").forEach(function(w){w.classList.toggle("hidden",!bad)});
      scene.querySelectorAll("[data-vals]").forEach(function(c){c.textContent=v.source+" / "+v.medium+" / "+v.campaign});
    }
    ins.forEach(function(i){i.addEventListener("input",run)});
    box.querySelectorAll("[data-reset]").forEach(function(b){b.onclick=function(){ins.forEach(function(i){if(i.dataset.auto)i.value=i.dataset.auto});run()}});
    run();
  });
  document.querySelectorAll(".sw").forEach(function(w){w.onclick=function(){if(w.classList.contains("dis"))return;w.classList.toggle("on");
    var on=w.classList.contains("on"),sc=w.closest(".scene");w.setAttribute("aria-checked",on);
    sc.querySelectorAll(".when-on").forEach(function(x){x.classList.toggle("hidden",!on)});
    sc.querySelectorAll(".when-off").forEach(function(x){x.classList.toggle("hidden",on)});}});
  document.querySelectorAll("[data-toggle]").forEach(function(b){b.onclick=function(e){e.preventDefault();var t=document.getElementById(b.dataset.toggle);if(!t)return;t.classList.toggle("hidden");
    if(b.dataset.alt){var o=b.textContent;b.textContent=b.dataset.alt;b.dataset.alt=o}}});
  document.querySelectorAll("[data-open-drawer]").forEach(function(b){b.onclick=function(e){e.preventDefault();var sc=b.closest(".scene");sc.querySelectorAll(".drawer,.dscrim").forEach(function(x){x.classList.remove("hidden")})}});
  document.querySelectorAll("[data-close-drawer]").forEach(function(b){b.onclick=function(e){e.preventDefault();var sc=b.closest(".scene");sc.querySelectorAll(".drawer,.dscrim").forEach(function(x){x.classList.add("hidden")})}});
  document.querySelectorAll(".lfilter").forEach(function(f){f.querySelectorAll("button").forEach(function(b){b.onclick=function(){f.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});
    var k=b.dataset.lf;f.parentNode.querySelectorAll(".litem").forEach(function(it){it.classList.toggle("hidden",k!=="all"&&it.dataset.st!==k)})}})});
})();
