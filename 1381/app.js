// Direction B: Chosen (Alex, Jan 1).

(function(){
const A=document.body.dataset.dir==='A';
const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
const key=s=>clean(s).toLowerCase();
const slug=s=>clean(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S;
function reset(){
 S={cats:['Article','Family','RRSP','Tax Free Savings Account','financial planning','personal finances','tax'].map(name=>({name,slug:slug(name),isNew:false})),
 selected:['Article'],open:A,dialog:false,q:'',notice:'',attempted:false,sent:false,sites:[]};
}
function check(){
 const n=clean(S.q),sl=slug(n);
 if(!n)return {error:'Enter a category name.'};
 if(n.length>100)return {error:'Category names can be up to 100 characters ('+n.length+' now).'};
 if(!sl)return {error:'Use at least one letter or number in the category name.'};
 const dup=S.cats.find(c=>key(c.name)===key(n)||c.slug===sl);
 return {n,sl,dup};
}
function slugPreview(){
 const c=check();
 if(c.dup)return 'Existing category: <b>'+esc(c.dup.name)+'</b> · Slug: <code>'+esc(c.dup.slug)+'</code>';
 return c.n&&c.sl?'Slug: <code>'+esc(c.sl)+'</code> · generated automatically':'Slug is generated automatically from the name.';
}
function options(){
 const c=check(),q=key(S.q);
 let list=S.cats.filter(x=>!A||!q||key(x.name).includes(q)||key(x.name)===q);
 if(A&&c.dup)list=S.cats.filter(x=>x===c.dup);
 if(A&&S.q.length&&!q)list=[];
 let h=list.map(x=>'<button type="button" class="opt" data-toggle="'+esc(x.name)+'"><span>'+esc(x.name)+'</span><span class="muted">'+(S.selected.includes(x.name)?'✓ Selected':'')+'</span></button>').join('');
 if(A){
   if(c.dup)h+='<button type="button" class="opt add" data-add>Select existing “'+esc(c.dup.name)+'”</button>';
   else if(c.error){
     if(S.q.length||S.attempted)h+='<div class="opt add" style="display:block"><span data-error role="alert" style="color:#c62828">'+esc(c.error)+'</span></div><button type="button" class="opt" disabled>Add new category</button>';
   }else h+='<button type="button" class="opt add" data-add><span><b>Add “'+esc(c.n)+'”</b><br><span class="muted">Slug: <code>'+esc(c.sl)+'</code></span></span></button>';
 }else h+='<button type="button" class="opt add" data-new>+ New category</button>';
 return h;
}
function dialogFeedback(){
 const c=check();
 return '<p class="muted" data-slug>'+slugPreview()+(c.dup?'<br>This category already exists. It will be selected instead of creating another.':'')+'</p>'+
 '<div class="err" role="alert">'+(c.error&&(S.attempted||S.q.length)?esc(c.error):'')+'</div><div class="muted">'+clean(S.q).length+'/100 characters</div>';
}
function render(){
 const chips=S.selected.map(n=>'<span class="chip">'+esc(n)+'<button type="button" data-remove="'+esc(n)+'" aria-label="Remove '+esc(n)+'">×</button></span>').join('');
 document.getElementById('app').innerHTML=
 '<div class="appbar">Content</div><main><h1>Edit HTML Post</h1><div class="muted">Five questions to ask before retirement</div><div class="grid"><section>'+
 '<div class="card"><h2>Post</h2><label>Title</label><input type="text" value="Five questions to ask before retirement" readonly><label>Content</label><div class="contentbox">A short checklist to help you plan for retirement.</div></div>'+
 '<div class="card"><h2>Classification</h2><div class="row">'+(A?'<label style="margin:0" for="q">Post Categories</label>':'<label style="margin:0">Post Categories</label>')+
 (!A?'<button type="button" class="btn link" data-new>+ New category</button>':'')+'</div>'+
 '<div class="row"></div>'+
 '<div class="box">'+chips+(A?'<input class="search" id="q" value="'+esc(S.q)+'" placeholder="Search or add a category" autocomplete="off" aria-label="Search or add a post category">':'<button type="button" class="toggle" data-open>'+(S.open?'Close list':'Choose categories')+' ▾</button>')+'</div>'+
 (S.open?'<div class="drop" id="drop">'+options()+'</div>':'')+
 (S.notice?'<div class="notice" role="status" data-notice>'+esc(S.notice)+'</div>':'')+
 '<p class="muted" style="margin-bottom:0;margin-top:12px">New categories are saved to the FC category list right away. When the post is sent, the category is created on each advisor’s WordPress site if it is missing there.</p>'+
 '<label>Advisor Sources</label><div class="contentbox">All advisors</div></div>'+
 '</section><aside><div class="card"><h2>FC category list</h2><table><thead><tr><th>Category</th><th>Slug</th></tr></thead><tbody data-list>'+
 S.cats.map(c=>'<tr><td>'+esc(c.name)+(c.isNew?'<span class="tag">New</span>':'')+'</td><td><code>'+esc(c.slug)+'</code></td></tr>').join('')+
 '</tbody></table><p class="muted">Saving a new category here does not change any advisor site yet.</p></div>'+
 '<div class="card"><h2>Send post to advisors</h2><p class="muted">Mock preview of the existing WordPress create-if-missing behavior.</p><button class="btn primary" data-send>Simulate sending</button>'+
 (S.sent?'<div data-sent><p>Jane Advisor · Your Firm Name<br><span class="muted">yourfirmname.example.com</span></p>'+S.sites.map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>':'')+'</div></aside></div></main>'+
 (S.dialog?'<div class="overlay"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dt"><h2 id="dt">New post category</h2><label for="q">Category name</label><input type="text" id="q" value="'+esc(S.q)+'" placeholder="Retirement planning" autocomplete="off"><div id="feedback" style="margin-top:8px">'+dialogFeedback()+'</div><div class="row"><div class="actions"><button class="btn" data-cancel>Cancel</button><button class="btn primary" data-add>'+(check().dup?'Select existing category':'Add category')+'</button></div></div></div></div>':'');
}
function focusInput(){const i=document.getElementById('q');if(i){i.focus();const n=i.value.length;i.setSelectionRange(n,n);}}
function select(name){if(!S.selected.includes(name))S.selected.push(name);}
function submit(){
 S.attempted=true;const c=check();
 if(c.error){render();focusInput();return;}
 if(c.dup){select(c.dup.name);S.notice='“'+c.dup.name+'” already exists. Selected the existing category.';}
 else{
 S.cats.push({name:c.n,slug:c.sl,isNew:true});select(c.n);
 S.notice='Added “'+c.n+'” to the FC category list and selected it for this post.';
 }
 S.q='';S.dialog=false;S.open=false;S.attempted=false;S.sent=false;render();
}
document.addEventListener('input',e=>{
 if(e.target.id!=='q')return;
 S.q=e.target.value;
 if(A){S.open=true;let d=document.getElementById('drop');if(!d){render();focusInput();}else d.innerHTML=options();}
 else{document.getElementById('feedback').innerHTML=dialogFeedback();document.querySelector('.dialog [data-add]').textContent=check().dup?'Select existing category':'Add category';}
});
document.addEventListener('click',e=>{
 const t=e.target.closest('button');
 if(!t){if(e.target.id==='q'&&A&&!S.open){S.open=true;render();focusInput();}return;}
 const d=t.dataset;
 if(d.toggle!==undefined){const n=d.toggle;if(S.selected.includes(n))S.selected=S.selected.filter(x=>x!==n);else select(n);S.q='';S.notice='';S.sent=false;render();return;}
 if(d.remove!==undefined){S.selected=S.selected.filter(x=>x!==d.remove);S.notice='';S.sent=false;render();return;}
 if(d.open!==undefined){S.open=!S.open;render();return;}
 if(d.new!==undefined){S.dialog=true;S.open=false;S.q='';S.attempted=false;S.notice='';render();focusInput();return;}
 if(d.add!==undefined){submit();return;}
 if(d.cancel!==undefined){S.dialog=false;S.q='';S.attempted=false;render();return;}
 if(d.reset!==undefined){reset();render();return;}
 if(d.sample!==undefined){
   const v={new:'Retirement planning',dup:'  FAMILY  ',empty:'   ',long:'Retirement planning and saving '.repeat(4).trim()}[d.sample];
   S.q=v;S.attempted=false;S.notice='';
   if(A)S.open=true;else{S.dialog=true;S.open=false;}
   render();focusInput();return;
 }
 if(d.send!==undefined){
   S.sent=true;
   S.sites=S.selected.map(n=>n+(S.cats.find(c=>c.name===n).isNew?' — created on this advisor’s WordPress site':' — existing WordPress category reused'));
   if(!S.sites.length)S.sites=['No post categories selected.'];
   render();
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){S.open=false;S.dialog=false;S.q='';render();return;}
 if(e.target.id==='q'&&e.key==='Enter'){
   e.preventDefault();
   if(A){
     const c=check();
     if(!c.dup&&!c.error){
       const partial=S.cats.filter(x=>key(x.name).includes(key(S.q)));
       if(partial.length===1){select(partial[0].name);S.q='';S.open=false;S.notice='Selected “'+partial[0].name+'”.';render();return;}
     }
   }
   submit();
 }
});
reset();render();
})();
