// Direction A: Chosen (Alex, Jan 1).

(function(){
const DIR=document.body.dataset.dir;
const OWN='jane@example.com';
const MESSY='jane@example.com, ops@yourfirmname.example.com; bad@, jane@example.com';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let S;

function valid(v){
 if(!v||v.length>254||v.includes('..')||v.startsWith('.')||v.endsWith('.'))return false;
 return /^[A-Za-z0-9.!#$%&'*+\/=?^_{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(v)
   && /\.[A-Za-z]{2,}$/.test(v);
}
function load(kind){
 const prefill=DIR!=='B';
 S={kind,editing:kind!=='new'&&kind!=='admin',name:'Website newsletter',
 chips:[],entry:'',optout:false,stashed:[],notice:'',error:'',edit:-1,editValue:'',usage:'embed',
 mtab:'settings',dialog:null,view:'editor',saved:null,admin:kind==='admin',noEmail:kind==='noemail'};
 if((kind==='new'||kind==='admin')&&prefill)S.chips=[OWN];
 if(kind==='filled')S.chips=[OWN,'ops@yourfirmname.example.com'];
 if(kind==='admin')S.admin=true;
}
function add(raw){
 const tokens=String(raw||'').split(/[\s,;]+/).map(x=>x.trim()).filter(Boolean);
 const dup=[], over=[];
 tokens.forEach(t=>{
   const v=t.toLowerCase();
   if(S.chips.some(c=>c.toLowerCase()===v)){if(!dup.includes(t))dup.push(t);return;}
   if(S.chips.length>=20){over.push(t);return;}
   S.chips.push(t);
 });
 let notes=[];
 if(dup.length)notes.push('Skipped '+(dup.length===1?'1 duplicate':dup.length+' duplicates')+': '+dup.join(', ')+'.');
 if(over.length)S.error='A form can notify up to 20 addresses. Not added: '+over.join(', ')+'.';
 else S.error='';
 if(tokens.length)S.notice=notes.join(' ');
 return tokens.length;
}
function flush(){
 if(S.entry.trim()){add(S.entry);S.entry='';}
 else S.entry='';
}
function invalids(){return S.chips.filter(c=>!valid(c));}
function prefilled(){return !S.editing&&DIR!=='B'&&S.chips.includes(OWN);}

function notifyHtml(){
 let h='<section class="notify '+(S.error?'error':'')+'" id="notify" data-notify>';
 h+='<h3>'+(S.usage==='api'?'Notify me at':'Notify these addresses when someone subscribes')+'</h3>';
 h+='<p class="nhelp">Sent only for a real new signup, never for blocked sign-ups (website not on your list, failed bot check, spam trap or too many tries).</p>';
 if(S.optout){
   h+='<div class="alert i" data-optout-state><b>Nobody will be notified.</b> New subscribers are still added to your list. You can see them under Contacts.</div>';
 }else{
   h+='<div class="chipbox" data-chipbox>';
   S.chips.forEach((c,i)=>{
     const ok=valid(c);
     h+='<span class="echip '+(ok?'':'bad')+'" data-chip="'+esc(c)+'" data-valid="'+ok+'"><span class="addr">'+esc(c)+'</span>'
       +(ok&&c.toLowerCase()===OWN?'<span class="you">Advisor</span>':'')
       +(!ok?'<button type="button" data-fix="'+i+'">Fix</button><button type="button" data-remove="'+i+'">Remove</button>'
            :'<button type="button" data-remove="'+i+'" aria-label="Remove '+esc(c)+'">✕</button>')
       +'</span>';
   });
   h+='<input id="entry" type="text" autocomplete="off" spellcheck="false" aria-label="Notification email addresses" placeholder="'+(S.chips.length?'Add another address':'jane@example.com, ops@yourfirmname.example.com')+'" value="'+esc(S.entry)+'">';
   h+='</div>';
   h+='<p class="nhelp">Type an address and press Enter, or paste a list separated by commas, semicolons, spaces or new lines. Up to 20 addresses.</p>';
   if(S.edit>=0){
     h+='<div class="editline"><label for="fixinput" class="nhelp">Fix '+esc(S.chips[S.edit])+'</label><input id="fixinput" type="text" value="'+esc(S.editValue)+'"><button type="button" class="btn c sm" data-action="fixsave">Save fix</button><button type="button" class="btn sm" data-action="fixcancel">Cancel</button></div>';
   }
   const bad=invalids();
   if(bad.length)h+='<div class="alert e local-alert" data-invalid-note>'+(bad.length===1?'1 address isn\'t a valid email. Fix or remove it before saving.':bad.length+' addresses aren\'t valid emails. Fix or remove them before saving.')+'</div>';
   if(S.notice)h+='<div class="alert i local-alert" role="status" data-notice>'+esc(S.notice)+'</div>';
   if(prefilled())h+='<p class="nhelp" data-prefill>'+(S.admin?'Filled in with Jane Advisor\'s email, the advisor this form belongs to.':'Filled in with your email.')+' Remove it or add others if someone else should hear about signups.</p>';
   if(!S.chips.length){
     let text='';
     if(DIR==='B')text='Add at least one email address, or choose "Don\'t notify anyone".';
     else if(S.noEmail)text='We couldn\'t find an email address in your profile. Add the address that should hear about new subscribers.';
     else if(S.editing)text='This form doesn\'t notify anyone yet. Add an email address to hear about new subscribers.';
     else text='No notification addresses. Add one to hear about new subscribers.';
     h+='<div class="alert w local-alert" data-empty>'+text+'</div>';
   }
   if(!S.noEmail&&!S.chips.some(c=>c.toLowerCase()===OWN)){
     h+='<div class="actionsline"><button type="button" class="btn o sm" data-action="own">'+(S.admin?'Add the advisor\'s email':'Add my email')+' ('+OWN+')</button></div>';
   }
 }
 if(S.error)h+='<div class="alert e local-alert" role="alert" data-error>'+esc(S.error)+'</div>';
 h+='<label class="optout"><input type="checkbox" id="optout" '+(S.optout?'checked':'')+'><span><b>Don\'t notify anyone</b><br><span class="nhelp">Signups still go to your list, but no notification email is sent.</span></span></label>';
 h+='<div class="tools"><span>Mock shortcuts:</span><button type="button" data-action="messy" '+(S.optout?'disabled':'')+'>Paste messy list</button><button type="button" data-action="clear" '+(S.optout?'disabled':'')+'>Clear all</button></div>';
 h+='</section>';
 return h;
}
function field(label,k,readonly){
 return '<div class="tf"><label for="f-'+k+'">'+label+'</label><input id="f-'+k+'" type="text" '+(k==='name'?'data-name':'readonly')+' value="'+esc(k==='name'?S.name:readonly)+'"></div>';
}
function statusOf(list){return list.optout?'off':(list.chips.length?'on':'empty');}
function checklist(data,compact){
 const st=statusOf(data);
 return '<div class="checklist" data-checklist><b>'+(compact?'Before you save':'Subscription form setup')+'</b>'
  +'<div class="checkrow done"><span class="dot">✓</span><span class="txt">Choose a target list</span></div>'
  +'<div class="checkrow '+(st!=='empty'?'done':'')+'"><span class="dot">'+(st!=='empty'?'✓':'!')+'</span><span class="txt"><b>Form notification emails</b><br>'
  +(st==='on'?data.chips.length+' '+(data.chips.length===1?'address receives':'addresses receive')+' new-subscriber notifications.':st==='off'?'You chose not to notify anyone.':'Nobody is notified when someone subscribes to '+esc(S.name)+'.')
  +'</span>'+(st==='empty'&&!compact?'<button type="button" class="btn o sm" data-action="reopen">Add addresses</button>':'')+'</div></div>';
}
function settings(){
 let h='';
 if(S.admin)h+='<div class="scenario-note">Admin viewing the editor for Jane Advisor.</div>';
 h+='<span class="overline" style="margin-top:6px">Step 1</span><div class="subt">How will you use this form?</div><div class="chooser" role="radiogroup" aria-label="How will you use this form?">'
 +[['embed','Embed on my website','Paste our code'],['hosted','Share a sign-up page','We host the page'],['api','Connect my own form','Your site sends sign-ups']].map(o=>'<div class="opt" role="radio" tabindex="0" aria-checked="'+(S.usage===o[0])+'" data-usage="'+o[0]+'"><b>'+o[1]+'</b><span>'+o[2]+'</span></div>').join('')+'</div>';
 h+='<span class="overline">'+(S.usage==='api'?'Settings':'Step 2 · Basics')+'</span>'+field(S.usage==='api'?'Form name':'Form Name','name')+field('Target List','list','Newsletter');
 if(S.usage!=='api'){
   h+='<span class="overline">'+(S.usage==='embed'?'Step 3 · Look and code':'Step 3 · Your sign-up page')+'</span><div class="row2">'+field('Button Text','button','Subscribe')+'</div>';
   h+='<span class="overline">Consent, interests and notifications</span><div class="tf"><label>Consent wording</label><textarea readonly>I agree to receive emails from {firmName}. You can unsubscribe at any time.</textarea></div>';
 }
 h+=notifyHtml();
 if(DIR==='C')h+='<div style="margin-top:14px">'+checklist(S,true).replace('new subscriber','new-subscriber')+'</div>';
 h+=field('Success Message','success','Thank you for subscribing!');
 return h.replaceAll('new subscriber','new-subscriber').replaceAll('receive new subscriber','receive new subscriber').replaceAll('receives new subscriber','receives new subscriber');
}
function preview(){
 const recipients=S.optout?[]:S.chips.filter(valid);
 let h='<div class="pv"><div class="pv-head"><b>Preview</b><span class="live">● Updates as you edit</span></div>';
 h+='<div class="stage"><div class="browser desktop"><div class="bbar"><i></i><i></i><i></i><span class="url">https://www.yourfirmname.example.com/news</span></div><div class="site"><div class="site-hd"><span class="firmlogo">Your Firm Name</span><div class="site-nav"><span>Home</span><span>Contact</span></div></div><div style="padding:16px"><div class="sf" style="--bg:#fff;--text:#222;--muted:#666;--border:#ddd;--ibg:#fff;--itext:#222;--success:#2e7d32;--error:#d32f2f;--btn:#1976d2"><div class="root"><div class="fld"><label>Email *</label><input type="email" aria-label="Visitor email" placeholder="pat@example.com"></div><div class="gdpr"><label><input type="checkbox"><span>I agree to receive emails from Your Firm Name. You can unsubscribe at any time.</span></label></div><button type="button">Subscribe</button><div class="msg ok">Thank you for subscribing!</div></div></div></div></div></div></div>';
 h+='<div class="sub2" style="margin-top:16px">Notification email · only you and your team see this</div>';
 if(recipients.length){
   h+='<div class="mailcard" data-mail><div class="mailmeta">To: <span data-recipients>'+esc(recipients.join(', '))+'</span><br>Subject: New subscriber on '+esc(S.name)+'</div><h2>New subscriber</h2><p>Pat Example (pat@example.com) signed up through '+esc(S.name)+'.</p></div>';
 }else{
   h+='<div class="mailcard" data-mail-none><b>No notification email will be sent.</b><p class="nhelp">New subscribers are still added to Newsletter.</p></div>';
 }
 return h+'</div>';
}
function dialog(){
 if(!S.dialog)return '';
 if(S.dialog==='confirm')return '<div class="confback"><div class="conf" role="alertdialog" aria-modal="true" aria-labelledby="ct"><h3 id="ct">Save without notification emails?</h3><p>No one will get an email when someone subscribes through '+esc(S.name)+'. Subscribers will still be added to your list.</p><div class="confactions">'
 +(!S.noEmail?'<button type="button" class="btn c" data-action="conf-own">Notify '+OWN+' and save</button>':'')
 +'<button type="button" class="btn o" data-action="conf-back">Go back and add addresses</button>'
 +'<button type="button" class="btn" data-action="conf-none">Don\'t notify anyone and save</button></div></div></div>';
 if(S.dialog==='replace')return '<div class="confback"><div class="conf" role="alertdialog" aria-modal="true" aria-labelledby="ct"><h3 id="ct">Don\'t notify anyone?</h3><p>This form currently notifies '+S.chips.length+' '+(S.chips.length===1?'address':'addresses')+'. Saving with this option removes those recipients.</p><div class="confactions"><button type="button" class="btn c" data-action="opt-confirm">Turn off notifications</button><button type="button" class="btn o" data-action="opt-cancel">Keep notifying</button></div></div></div>';
 return '';
}
function listview(){
 const d=S.saved;
 const list=d.optout?[]:d.chips;
 return '<div class="app"><div class="main"><div class="top"><span class="brand">Email Campaigns</span><span class="sp"></span><span class="who">Jane Advisor · Your Firm Name</span></div><div class="page listview">'
 +'<div class="alert '+(list.length?'i':'w')+'" role="status" data-saved><b>Form saved.</b> '+(list.length?'Notifications go to '+esc(list.join(', '))+'.':'No one will be notified about new subscribers.')+'</div>'
 +(DIR==='C'?checklist(d,false):'<div style="height:12px"></div>')
 +'<div class="listhead"><div><h6>Subscription Forms</h6></div><button type="button" class="btn c" data-scenario-btn="new">+ Create Form</button></div>'
 +'<div class="paper"><table class="forms"><thead><tr><th>Name</th><th>Target List</th><th>Notifications</th><th style="text-align:right">Actions</th></tr></thead><tbody><tr><td>'+esc(S.name)+'</td><td>Newsletter</td><td>'+(d.optout?'Don\'t notify anyone':list.length?esc(list.join(', ')):'None')+'</td><td style="text-align:right"><button type="button" class="btn sm" data-action="reopen">Edit</button></td></tr></tbody></table></div>'
 +'</div></div></div>';
}
function render(opts={}){
 const active=document.activeElement;
 const id=active&&active.id;
 let start=null,end=null;
 if(active&&typeof active.selectionStart==='number'){try{start=active.selectionStart;end=active.selectionEnd;}catch(e){}}
 const col=document.querySelector('[data-settings]');const top=col?col.scrollTop:0;
 const pc=document.querySelector('.pvcol');const pt=pc?pc.scrollTop:0;
 document.body.classList.toggle('show-settings',S.mtab==='settings');
 document.body.classList.toggle('show-preview',S.mtab==='preview');
 document.querySelector('.mobile-scenario').value=S.kind;
 document.querySelectorAll('.mockbar [data-scenario]').forEach(b=>b.classList.toggle('on',b.dataset.scenario===S.kind));
 const app=document.getElementById('app');
 if(S.view==='list'){app.innerHTML=listview();return;}
 const title=S.editing?'Edit Subscription Form':'Create Subscription Form';
 app.innerHTML='<div class="top"><span class="brand">Email Campaigns</span><span class="sp"></span><span class="who">Jane Advisor · Your Firm Name</span></div>'
 +'<div class="backdrop"><div class="dlg wide" role="dialog" aria-modal="true" aria-label="'+title+'"><h2>'+title+'</h2>'
 +'<div class="mtabs"><button type="button" data-mtab="settings" class="'+(S.mtab==='settings'?'on':'')+'">Settings</button><button type="button" data-mtab="preview" class="'+(S.mtab==='preview'?'on':'')+'">Preview</button></div>'
 +'<div class="split"><div class="content" data-settings>'+settings()+'</div><div class="pvcol">'+preview()+'</div></div>'
 +'<div class="actions"><button type="button" class="btn" data-action="cancel">'+(S.saved?'Close':'Cancel')+'</button><button type="button" class="btn c" data-action="save">'+(S.editing?'Update Form':'Create Form')+'</button></div></div></div>'
 +dialog();
 const c=document.querySelector('[data-settings]');if(c)c.scrollTop=top;
 const p=document.querySelector('.pvcol');if(p)p.scrollTop=pt;
 const focus=opts.focus||id;
 if(focus&&!S.dialog){
   const el=document.getElementById(focus);
   if(el){el.focus({preventScroll:true});if(focus===id&&start!=null&&!opts.focus){try{el.setSelectionRange(start,end);}catch(e){}}
   }
 }
}
function showNotify(){
 const c=document.querySelector('[data-settings]'),n=document.getElementById('notify');
 if(c&&n)c.scrollTop=Math.max(0,n.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-70);
}
function finish(){
 S.dialog=null;
 S.saved={chips:S.optout?[]:S.chips.slice(),optout:S.optout};
 S.view='list';
 render();
}
function save(){
 if(S.edit>=0){S.error='Save or cancel the address you are fixing before saving the form.';reveal();return;}
 if(!S.optout)flush();
 if(!S.name.trim()){S.error='Form name is required';reveal();return;}
 if(!S.optout&&invalids().length){S.error='Not saved. Fix or remove the invalid notification email'+(invalids().length===1?'':'s')+'.';reveal();return;}
 if(!S.optout&&!S.chips.length){
   if(DIR==='A'){S.dialog='confirm';S.error='';render();const b=document.querySelector('[data-action=conf-own],[data-action=conf-back]');if(b)b.focus();return;}
   if(DIR==='B'){S.error='Not saved. Add at least one notification email, or choose "Don\'t notify anyone".';reveal();return;}
 }
 if(S.error&&S.error.startsWith('A form can notify')){reveal();return;}
 finish();
}
function reveal(){S.mtab='settings';render();showNotify();}
function turnOff(){
 S.stashed=S.chips.slice();S.chips=[];S.entry='';S.optout=true;S.edit=-1;S.error='';S.notice='';S.dialog=null;
}
function reopen(){
 const d=S.saved;
 S.view='editor';S.editing=true;S.dialog=null;S.mtab='settings';S.error='';S.notice='';S.edit=-1;S.entry='';
 if(d){S.chips=d.chips.slice();S.optout=d.optout;}
 render();showNotify();
}
document.addEventListener('click',e=>{
 const usage=e.target.closest('[data-usage]');
 if(usage){flush();S.usage=usage.dataset.usage;render();showNotify();return;}
 const sc=e.target.closest('[data-scenario],[data-scenario-btn]');
 if(sc){load(sc.dataset.scenario||sc.dataset.scenarioBtn);render();showNotify();return;}
 const t=e.target.closest('button');
 if(!t){
   if(e.target.closest('[data-chipbox]')&&e.target.id!=='entry'){const x=document.getElementById('entry');if(x)x.focus();}
   return;
 }
 const d=t.dataset;
 if(d.mtab){S.mtab=d.mtab;render();if(S.mtab==='settings')showNotify();return;}
 if(d.remove!==undefined){S.chips.splice(+d.remove,1);S.notice='';S.error='';if(S.edit===+d.remove)S.edit=-1;else if(S.edit>+d.remove)S.edit--;render({focus:'entry'});return;}
 if(d.fix!==undefined){S.edit=+d.fix;S.editValue=S.chips[S.edit];render({focus:'fixinput'});return;}
 switch(d.action){
 case 'own':add(OWN);render({focus:'entry'});break;
 case 'messy':add(MESSY);render({focus:'entry'});break;
 case 'clear':S.chips=[];S.entry='';S.notice='';S.error='';S.edit=-1;render({focus:'entry'});break;
 case 'fixsave':fixSave();break;
 case 'fixcancel':S.edit=-1;render({focus:'entry'});break;
 case 'save':save();break;
 case 'conf-own':S.chips=[OWN];S.optout=false;finish();break;
 case 'conf-none':turnOff();finish();break;
 case 'conf-back':S.dialog=null;S.mtab='settings';render({focus:'entry'});showNotify();break;
 case 'opt-confirm':turnOff();render();break;
 case 'opt-cancel':S.dialog=null;render();break;
 case 'reopen':reopen();break;
 case 'cancel':
   if(S.saved){S.chips=S.saved.chips.slice();S.optout=S.saved.optout;S.entry='';S.view='list';render();}
   else{load(S.kind);render();showNotify();}
   break;
 }
});
function fixSave(){
 const v=S.editValue.trim();
 if(!valid(v)){S.error='That address still isn\'t a valid email. Correct it or remove the chip.';render({focus:'fixinput'});return;}
 const i=S.edit;
 const duplicate=S.chips.some((c,j)=>j!==i&&c.toLowerCase()===v.toLowerCase());
 if(duplicate){S.chips.splice(i,1);S.notice='Skipped 1 duplicate: '+v+'.';}
 else{S.chips[i]=v;S.notice='';}
 S.edit=-1;S.error='';render({focus:'entry'});
}
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='entry'){
   const v=t.value;
   if(/[\s,;]/.test(v)){
     const parts=v.split(/[\s,;]/);
     const tail=parts.pop();
     add(parts.join(' '));
     S.entry=tail;
     render({focus:'entry'});
   }else S.entry=v;
 }else if(t.id==='fixinput'){S.editValue=t.value;}
 else if(t.hasAttribute('data-name')){S.name=t.value;}
});
document.addEventListener('paste',e=>{
 if(e.target.id!=='entry')return;
 const text=(e.clipboardData||window.clipboardData).getData('text');
 if(!text)return;
 e.preventDefault();
 const t=e.target;
 const a=t.selectionStart==null?t.value.length:t.selectionStart;
 const b=t.selectionEnd==null?t.value.length:t.selectionEnd;
 add(t.value.slice(0,a)+text+t.value.slice(b));
 S.entry='';
 render({focus:'entry'});
});
document.addEventListener('change',e=>{
 if(e.target.id==='optout'){
   if(e.target.checked){
     flush();
     if(S.chips.length){S.dialog='replace';render();}
     else{turnOff();render();}
   }else{
     S.optout=false;S.chips=S.stashed.slice();S.stashed=[];S.error='';render({focus:'entry'});
   }
 }
});
document.addEventListener('keydown',e=>{
 const t=e.target;
 if(e.key==='Escape'&&S.dialog){S.dialog=null;render();return;}
 if(t.id==='entry'){
   if(e.key==='Enter'){e.preventDefault();if(S.entry.trim()){flush();render({focus:'entry'});}}
   else if(e.key==='Backspace'&&!t.value&&S.chips.length){S.chips.pop();S.notice='';S.error='';render({focus:'entry'});}
 }else if(t.id==='fixinput'&&e.key==='Enter'){e.preventDefault();fixSave();}
 else if((e.key==='Enter'||e.key===' ')&&t.matches('[data-usage]')){e.preventDefault();t.click();}
});
const mobileSelect=document.createElement('select');
mobileSelect.className='mobile-scenario';
mobileSelect.setAttribute('aria-label','Mock scenario');
mobileSelect.innerHTML='<option value="new">Mock: New form</option><option value="existing">Mock: Existing form, no addresses</option><option value="filled">Mock: Existing form, with addresses</option><option value="admin">Mock: Admin for advisor</option><option value="noemail">Mock: No advisor email</option>';
document.querySelector('.mockbar').appendChild(mobileSelect);
mobileSelect.addEventListener('change',()=>{load(mobileSelect.value);render();showNotify();});
window.addEventListener('load',()=>{mobileSelect.value=S.kind;});
const q=new URLSearchParams(location.search);
load(['new','existing','filled','admin','noemail'].includes(q.get('scenario'))?q.get('scenario'):'new');
if(q.get('messy')==='1')add(MESSY);
if(q.get('optout')==='1')turnOff();
render();showNotify();
})();
