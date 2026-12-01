(function(){
  var q=new URLSearchParams(location.search);
  var s=q.get("s")||document.body.getAttribute("data-default");
  var phone=q.has("phone");
  if(phone)document.body.classList.add("phone");
  var el=document.querySelector('.scene[data-s="'+s+'"]')||document.querySelector('.scene');
  el.classList.add("on");s=el.getAttribute("data-s");
  document.querySelectorAll('.mockbar button[data-s]').forEach(function(b){
    if(b.getAttribute("data-s")===s)b.classList.add("on");
    b.onclick=function(){go(b.getAttribute("data-s"))};});
  document.querySelectorAll('.mockbar button[data-dev]').forEach(function(b){
    if((b.getAttribute("data-dev")==="phone")===phone)b.classList.add("on");
    b.onclick=function(){var u=new URLSearchParams(location.search);u.set("s",s);if(b.getAttribute("data-dev")==="phone")u.set("phone","1");else u.delete("phone");location.search=u.toString();};});
  function go(x){var u=new URLSearchParams(location.search);u.set("s",x);location.search=u.toString();}
  window.FCgo=go;
  document.querySelectorAll('[data-go]').forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();go(a.getAttribute("data-go"));});});
  /* A picker: switch export type and its CSV preview */
  document.querySelectorAll('.scene.on .opts').forEach(function(box){
    var sc=box.closest('.scene');
    function upd(){var v=(box.querySelector('input:checked')||{}).value;
      box.querySelectorAll('.opt').forEach(function(o){o.classList.toggle("on",o.querySelector('input').checked)});
      sc.querySelectorAll('[data-p]').forEach(function(p){p.style.display=p.getAttribute("data-p")===v?"":"none"});
      sc.querySelectorAll('[data-priv]').forEach(function(p){p.style.display=v==="recipients"?"":"none"});}
    box.querySelectorAll('input').forEach(function(i){i.onchange=upd});upd();});
  /* real sample CSV download */
  document.querySelectorAll('.dlsample').forEach(function(a){a.onclick=function(e){e.preventDefault();
    var t=a.getAttribute("data-t"),d=(window.CSVS||{})[t];if(!d)return;
    var bl=new Blob([d.body],{type:"text/csv"}),u=URL.createObjectURL(bl),l=document.createElement("a");l.href=u;l.download=d.name;document.body.appendChild(l);l.click();l.remove();};});
})();
