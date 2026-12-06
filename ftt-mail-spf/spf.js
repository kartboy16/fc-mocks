(function(){
var P=new URLSearchParams(location.search);
if(P.has('phone')||innerWidth<700)document.body.classList.add('phone');
document.addEventListener('click',function(e){
 var c=e.target.closest('[data-copy]');
 if(c){var v=c.getAttribute('data-copy');try{navigator.clipboard&&navigator.clipboard.writeText(v)}catch(x){}
  if(c.classList.contains('cp')){var t=c.querySelector('.t');c.classList.add('done');if(t)t.textContent='Copied';setTimeout(function(){c.classList.remove('done');if(t)t.textContent='Copy'},1600);}
  else{var o=c.textContent;c.textContent='Copied';setTimeout(function(){c.textContent=o},1600);}
 }
 var r=e.target.closest('[data-recheck]');
 if(r){var box=r.closest('.paper');var s=box.querySelector('.status');if(!s){s=document.createElement('div');r.parentNode.after(s)}
  s.className='status grey';s.innerHTML='<span class="spin sm"></span> Checking janefirm.ca\u2026';
  var n=(+r.getAttribute('data-n')||0)+1;r.setAttribute('data-n',n);
  setTimeout(function(){if(n%2===1){s.className='status grey';s.innerHTML='<span aria-hidden="true">\u25cb</span> Not found yet. DNS changes can take a few minutes.'}else{s.className='status ok';s.innerHTML='<span aria-hidden="true">\u2713</span> Found it. janefirm.ca now has one SPF record that includes FTT Mail.'}},1200);}
});
var cd=document.getElementById('cd');
if(cd){var n=40;setInterval(function(){n=n>0?n-1:40;cd.textContent=n;var c2=document.getElementById('cd2');if(c2)c2.textContent=n;},1000);}
})();
