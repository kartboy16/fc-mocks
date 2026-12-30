
(function(){
const DIR=document.body.dataset.dir;
const HOME='https://www.yourfirmname.example.com';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ERR='Enter a valid http or https link, for example https://example.com/guide.pdf.';
let S, timer=null;

function load(kind){
 clearTimeout(timer);
 const existing=kind==='existing'||kind==='hosted';
 S={kind,usage:kind==='hosted'?'hosted':'embed',editing:existing,style:'styled',
 name:kind==='hosted'?'Shareable sign-up page':existing?'Website newsletter':'Get our planning guide',
 list:'Newsletter',tag:'',button:'Subscribe',color:'#1976d2',theme:'light',
 heading:'Subscribe to our newsletter',blurb:'Monthly articles on retirement, tax and markets.',
 success:'Thank you for subscribing!',url:HOME,
 on:false,state:'form',device:'desktop',mtab:'settings',open:true,
 save:null,touched:false};
}
function check(raw){
 const s=String(raw||'').trim();
 if(!s)return {type:'empty',url:''};
 if(/\s/.test(s)||s.startsWith('//')||s.includes('\\'))return {type:'invalid',url:''};
 const scheme=/^[a-z][a-z0-9+.-]*:/i.test(s);
 if(scheme&&!/^https?:\/\//i.test(s))return {type:'invalid',url:''};
 try{
  const u=new URL(scheme?s:'https://'+s);
  if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.username||u.password)return {type:'invalid',url:''};
  return {type:'valid',url:u.href,pdf:/\.pdf$/i.test(u.pathname)};
 }catch(e){return {type:'invalid',url:''};}
}
function enabled(){return S.usage==='hosted'||S.on;}
function fieldVisible(){
 if(DIR==='B')return true;
 return enabled();
}
function sw(){
 return '<div class="sw '+(S.on?'on':'')+'" role="switch" aria-checked="'+S.on+'" tabindex="0" data-action="toggle"><i></i><span>Also redirect embedded forms after signup</span></div>';
}
function feedback(){
 const c=check(S.url);
 if(!fieldVisible())return '';
 if(c.type==='invalid'){
   return '<div class="help bad" data-feedback="invalid">'+ERR+'</div>';
 }
 if(c.type==='empty'){
   if(S.usage==='embed'||S.usage==='api'||S.on)
    return '<div class="help warn" data-feedback="empty">No link entered. You can still save, but visitors will stay where they are and see the thank-you message. <button type="button" class="btn sm" data-url="'+HOME+'">Use your Website</button></div>';
   return '<div class="help" data-feedback="empty">No link entered. Visitors will stay on the sign-up page and see the thank-you message.</div>';
 }
 if(enabled()){
   return '<div class="help ok" data-feedback="valid">'+(c.pdf?'PDF: ':'Link: ')+esc(c.url)+'</div>';
 }
 return '<div class="help" data-feedback="stored">Saved for the sign-up page. Embedded forms and your own form show the thank-you message until you turn this on.</div>';
}
function urlField(){
 const c=check(S.url);
 return '<div class="tf '+(c.type==='invalid'?'bad':'')+'" data-urlwrap><label for="redirect">Redirect on success</label><input id="redirect" type="text" data-k="url" value="'+esc(S.url)+'" placeholder="https://example.com" aria-invalid="'+(c.type==='invalid')+'"></div>'
 +'<div class="help">After signing up on the page, visitors go here. Defaults to your website.</div>'
 +((S.on||S.usage!=='hosted')?'<div class="help"><b>Any http(s) link works, including a PDF.</b> Example: https://example.com/guide.pdf</div>':'')
 +'<div data-feedback-slot>'+feedback()+'</div>'
 +'<div data-local-save-slot>'+(S.save?saveAlert():'')+'</div>'
 +'<div class="presets"><span>Try:</span><button type="button" data-url="'+HOME+'/thank-you">Web page</button><button type="button" data-url="https://example.com/guide.pdf">PDF</button><button type="button" data-url="ftp://example.com/guide.pdf">Invalid link</button><button type="button" data-url="">Empty</button></div>';
}
function copyNote(){
 if(!S.on||S.usage==='hosted')return '';
 if(S.usage==='api')return '<div class="alert i">Have your own form use the redirect link returned after a successful signup. The sample code includes this after you save.</div>';
 return '<div class="alert i">After saving, copy the embed code again and replace the code on your Website. Code you copied earlier keeps showing the thank-you message.</div>';
}
function sharedNote(){
 if(!fieldVisible())return '';
 if(S.on&&S.usage==='hosted')return '<div class="help">Your sign-up page always uses this link. Turning this off only changes embedded forms and your own form.</div>';
 if(S.on)return '<div class="help">One link for this form: the same link is used if you switch this form to a sign-up page.</div>';
 return '';
}
function controls(){
 let h='<div class="redirect-block'+(DIR==='B'?' shared':'')+'" data-redirect-controls>';
 if(DIR==='B'){
   h+='<span class="overline">After signup</span>'+sw();
   if(S.usage==='hosted')h+='<div class="help">Your sign-up page redirects visitors after signup, whether this is on or off.</div>';
   h+=urlField();
 }else if(DIR==='C'){
   h+='<span class="overline">After signup</span><div role="radiogroup" aria-label="Embedded form after signup">'
   +'<label class="radio"><input type="radio" name="after" value="message" data-after '+(S.on?'':'checked')+'> Show thank-you message</label>'
   +'<label class="radio"><input type="radio" name="after" value="redirect" data-after '+(S.on?'checked':'')+'> Redirect to a page</label></div>';
   if(S.on)h+=urlField();
   else h+='<div class="help">Visitors stay on your Website. Your sign-up page, if you switch to one, still redirects as before.</div>';
 }else{
   h+=sw();
   if(S.on)h+=urlField();
   else h+='<div class="help">Off: visitors stay on your Website and see the thank-you message.</div>';
 }
 h+=sharedNote()+copyNote()+'</div>';
 return h;
}
function tf(label,k,help){
 return '<div class="tf"><label for="f-'+k+'">'+label+'</label><input id="f-'+k+'" type="text" data-k="'+k+'" value="'+esc(S[k])+'"></div>'+(help?'<div class="help">'+help+'</div>':'');
}
function select(label,k,opts){
 return '<div class="tf"><label for="f-'+k+'">'+label+'</label><select id="f-'+k+'" data-k="'+k+'">'+opts.map(o=>'<option value="'+o[0]+'" '+(S[k]===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>';
}
function look(){
 return '<div class="row2">'+tf('Button Text','button')+'<div class="tf narrow"><label for="f-color">Button Color</label><input id="f-color" type="color" data-k="color" value="'+esc(S.color)+'"></div></div>'
 +select('Theme Preset','theme',[['light','Light'],['dark','Dark'],['minimal','Minimal']]);
}
function saveAlert(){
 if(!S.save)return '';
 if(S.save==='invalid')return '<div class="alert e" role="alert" data-save-alert="invalid"><b>Not saved.</b> Fix the "Redirect on success" link or clear it, then save again. Your previously saved form is unchanged.</div>';
 if(S.save==='empty')return '<div class="alert w" role="status" data-save-alert="empty"><b>Saved without a redirect link.</b> Visitors will see the thank-you message and stay on the same page.</div>';
 if(S.save==='code')return '';
 return '<div class="alert ok" role="status" data-save-alert="ok"><b>Saved.</b> '+(enabled()?'After signing up, visitors go to '+esc(check(S.url).url)+'.':'Embedded visitors see the thank-you message and stay on your Website.')+'</div>';
}
function settings(){
 let h='<div data-alert-slot>'+saveAlert()+'</div>';
 if(S.kind==='existing')h+='<div class="scenario-note">Existing form, created before this option existed. Its redirect option starts off.</div>';
 if(DIR==='B')h+=controls();
 if(S.usage!=='api')h+='<span class="overline" style="margin-top:6px">Step 1</span>';
 h+='<div class="subt">How will you use this form?</div><div class="chooser" role="radiogroup" aria-label="How will you use this form?">'
 +[['embed','Embed on my website','Paste our code'],['hosted','Share a sign-up page','We host the page'],['api','Connect my own form','Your site sends sign-ups']].map(o=>'<div class="opt" role="radio" tabindex="0" aria-checked="'+(S.usage===o[0])+'" data-usage="'+o[0]+'"><b>'+o[1]+'</b><span>'+o[2]+'</span></div>').join('')+'</div>';
 if(S.usage==='api'){
   h+='<span class="overline">Settings</span>'+tf('Form name','name')
   +select('Target list','list',[['Newsletter','Newsletter'],['Monthly Market Update','Monthly Market Update']])
   +tf('Success message','success')
   +'<div class="help">Your own form sends sign-ups to the URL created when you save. Double opt-in is always on.</div>';
   if(DIR!=='B')h+=controls();
   return h;
 }
 h+='<span class="overline">Step 2 · Basics</span>'+tf('Form Name','name','Internal name for this form')
 +select('Target List','list',[['Newsletter','Newsletter'],['Monthly Market Update','Monthly Market Update']]);
 if(S.usage==='embed'){
   h+='<div data-section="embed"><span class="overline">Step 3 · Look and code</span>'
   +select('Embed style','style',[['styled','Styled (uses the colours below)'],['unstyled','Unstyled (plain HTML, your site styles it)']])
   +look()+(DIR==='A'?controls():'')
   +'<span class="caption" style="margin-top:8px">After saving, use Get Embed Code in the list to copy the code for your website. Some hosts, like Squarespace Basic, block embeds. Use a sign-up page instead.</span></div>';
 }else{
   h+='<div data-section="hosted"><span class="overline">Step 3 · Your sign-up page</span>'
   +'<span class="caption">After saving, use Copy Hosted Link in the list to share the page.</span>'
   +look()+tf('Page Heading','heading')+tf('Page Blurb','blurb');
   if(DIR!=='B')h+='<div data-hosted-redirect>'+urlField()+'</div>';
   h+='<div class="help" style="margin-top:12px">Custom form hostname: subscribe.yourfirmname.example.com</div></div>';
   if(DIR!=='B')h+='<div class="redirect-block" data-redirect-controls>'+(DIR==='C'?
      '<span class="overline">Embedded form after signup</span><div role="radiogroup" aria-label="Embedded form after signup"><label class="radio"><input type="radio" name="after" value="message" data-after '+(S.on?'':'checked')+'> Show thank-you message</label><label class="radio"><input type="radio" name="after" value="redirect" data-after '+(S.on?'checked':'')+'> Redirect to a page</label></div>'
      :sw())
      +'<div class="help">Your sign-up page redirects using the link above either way. This option only affects embedded forms.</div></div>';
 }
 const successField=tf('Success Message','success');
 h+='<span class="overline">Consent, interests and notifications</span>'
 +'<div class="tf"><label>Consent wording</label><textarea readonly>I agree to receive emails from {firmName}. You can unsubscribe at any time.</textarea></div>'
 +successField+(DIR==='C'&&S.usage==='embed'?controls():'')
 +'<div class="sw on"><i></i><span>Require double opt-in (new subscribers confirm by email first)</span></div>'
 +(S.editing?'<div class="sw on"><i></i><span>Form active (accepting submissions)</span></div>':'');
 return h;
}
function brand(){return '<span class="firmlogo">Your Firm Name</span>';}
function browser(url,inner){
 return '<div class="browser '+S.device+'"><div class="bbar"><i></i><i></i><i></i><span class="url" data-browser-url>'+esc(url)+'</span></div>'+inner+'</div>';
}
function preview(){
 const c=check(S.url);
 const dark=S.theme==='dark';
 const vars=dark?'--bg:#1f1f1f;--text:#f5f5f5;--muted:#c9c9c9;--border:#4a4a4a;--ibg:#2b2b2b;--itext:#f5f5f5;--success:#81c784;--error:#ef9a9a;--btn:'+esc(S.color)
 :'--bg:'+(S.theme==='minimal'?'transparent':'#fff')+';--text:#222;--muted:#666;--border:#ddd;--ibg:#fff;--itext:#222;--success:#2e7d32;--error:#d32f2f;--btn:'+esc(S.color);
 const isDest=S.state==='destination'&&enabled()&&c.type==='valid';
 let body;
 if(isDest){
   const pdf=c.pdf;
   body=browser(c.url,'<div class="dest"><div class="pdf" data-destination="'+(pdf?'pdf':'page')+'">'+brand()+'<p><span class="kind" '+(pdf?'':'style="background:#e3f2fd;color:#1565c0"')+'>'+(pdf?'PDF':'Web page')+'</span></p><h2>'+(pdf?'Your planning guide':'Thanks for joining us')+'</h2><p>'+(pdf?'A few simple steps to help you plan for retirement.':'You are subscribed to updates from Your Firm Name.')+'</p><div class="fake"><div class="ln"></div><div class="ln" style="width:90%"></div><div class="ln" style="width:75%"></div></div></div></div>');
 }else{
   const done=S.state==='success'||S.state==='destination';
   let msg=done?'<div class="msg ok">'+esc(S.success||'Thank you for subscribing!')+'</div>':(S.state==='error'?'<div class="msg bad">Invalid email address</div>':'');
   const form='<div class="sf '+((S.usage==='embed'&&S.style==='unstyled')?'unstyled':'')+'" style="'+vars+'"><form class="root" data-visitor novalidate>'
    +'<div class="fld"><label>Email *</label><input type="email" value="pat@example.com" readonly aria-label="Email"></div>'
    +'<div class="fld"><label>First Name</label><input type="text" value="Pat" readonly aria-label="First Name"></div>'
    +'<div class="fld"><label>Last Name</label><input type="text" readonly aria-label="Last Name"></div>'
    +'<div class="gdpr"><label><input type="checkbox" checked aria-label="Consent"><span>I agree to receive emails from Your Firm Name. You can unsubscribe at any time.</span></label></div>'
    +'<button type="submit" data-action="submit">'+esc(S.button||'Subscribe')+'</button>'+msg+'</form></div>';
   if(S.usage==='hosted'){
     body=browser('https://subscribe.yourfirmname.example.com/f/abc123','<div class="hosted" style="background:#f5f5f5"><div class="shell"><div class="logo">'+brand()+'</div><h1 style="color:#222">'+esc(S.heading||S.name)+'</h1><p class="blurb" style="color:#666">'+esc(S.blurb)+'</p>'+form+'</div></div>');
   }else{
     body=browser(HOME+'/news','<div class="site"><div class="site-hd">'+brand()+'<div class="site-nav"><span>Home</span><span>About</span><span>News page</span><span>Contact</span></div></div><div class="site-bd single"><div class="site-intro"><h3>Stay in touch</h3></div>'
      +(S.usage==='api'?'<div class="slot-label">Example only · your Website styles this form</div>':'')+form+'</div></div>');
   }
 }
 let note='', cls='info';
 if(S.state==='error'){note='The signup failed. The visitor stays on the same page and sees the error.';}
 else if(enabled()&&c.type==='invalid'){note='The redirect link is invalid. Fix it before saving. The visitor preview will not redirect.';cls='warn';}
 else if(enabled()&&c.type==='empty'){note='No redirect link. Visitors see the thank-you message and stay on the same page.';cls='warn';}
 else if(enabled()){note=isDest?'Visitor reached the '+(c.pdf?'PDF':'redirect page')+' after 1.5 seconds.':'After 1.5 seconds the visitor is redirected to <code>'+esc(c.url)+'</code>.';}
 else{note='Redirect is off. Visitors see the thank-you message and stay on your Website.';}
 return '<div class="pv" data-preview><div class="pv-head"><b>Preview</b><span class="live">● Updates as you edit</span><span class="seg"><button type="button" data-device="desktop" class="'+(S.device==='desktop'?'on':'')+'">Desktop</button><button type="button" data-device="mobile" class="'+(S.device==='mobile'?'on':'')+'">Mobile</button></span></div>'
 +'<div class="states">'+[['form','Form'],['success','After subscribing'],['destination','Redirect destination'],['error','Error']].filter(x=>x[0]!=='destination'||(enabled()&&c.type==='valid')).map(x=>'<button type="button" data-state="'+x[0]+'" class="'+(S.state===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'
 +'<div class="stage" data-stage data-preview-state="'+(isDest?'destination':(S.state==='destination'?'success':S.state))+'">'+body+'</div>'
 +'<div class="pv-note '+cls+'" data-preview-note>'+note+'</div>'
 +'<div class="comp"><div><b>Embedded form · redirect off</b>Thank-you message on your Website. Visitor stays there. This is how existing forms behave.</div><div><b>Embedded form · redirect on</b>'+(c.type==='valid'?'Thank-you message, then <code>'+esc(c.url)+'</code> after 1.5 seconds.':'No valid link yet, so the visitor would stay on your Website.')+'</div></div>'
 +'</div>';
}
function render(){
 const old=document.querySelector('[data-settings]'); const scroll=old?old.scrollTop:0;
 const oldp=document.querySelector('.pvcol');const pscroll=oldp?oldp.scrollTop:0;
 document.body.classList.toggle('show-settings',S.mtab==='settings');
 document.body.classList.toggle('show-preview',S.mtab==='preview');
 document.querySelectorAll('[data-scenario]').forEach(b=>b.classList.toggle('on',b.dataset.scenario===S.kind));
 const app=document.getElementById('app');
 app.innerHTML='<div class="app"><div class="main"><div class="top"><span class="brand">Email Campaigns</span><span class="sp"></span><span class="who">Jane Advisor · Your Firm Name</span></div><div class="page"><h1 style="font-size:20px">Subscription Forms</h1></div></div></div>'
 +(S.open?'<div class="backdrop"><div class="dlg wide" role="dialog" aria-modal="true" aria-label="'+(S.editing?'Edit Subscription Form':'Create Subscription Form')+'"><h2>'+(S.editing?'Edit Subscription Form':'Create Subscription Form')+'</h2>'
 +'<div class="mtabs"><button type="button" data-mtab="settings" class="'+(S.mtab==='settings'?'on':'')+'">Settings</button><button type="button" data-mtab="preview" class="'+(S.mtab==='preview'?'on':'')+'">Preview</button></div>'
 +'<div class="split"><div class="content" data-settings>'+settings()+'</div><div class="pvcol">'+preview()+'</div></div>'
 +'<div class="actions"><button type="button" class="btn" data-action="cancel">Cancel</button><button type="button" class="btn c" data-action="save">'+(S.editing?'Update Form':'Create Form')+'</button></div></div></div>'
 :'<div class="closed"><div class="paper"><p>Dialog closed.</p><button type="button" class="btn c" data-action="reopen">Reopen form</button></div></div>');
 const n=document.querySelector('[data-settings]');if(n)n.scrollTop=scroll;
 const p=document.querySelector('.pvcol');if(p)p.scrollTop=pscroll;
}
function refresh(){
 const p=document.querySelector('.pvcol');
 if(p){const st=p.scrollTop;p.innerHTML=preview();p.scrollTop=st;}
}
function submit(){
 clearTimeout(timer);S.state='success';refresh();
 if(enabled()&&check(S.url).type==='valid'){
   timer=setTimeout(()=>{if(S.state==='success'&&enabled()&&check(S.url).type==='valid'){S.state='destination';refresh();}},1500);
 }
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-usage],[data-action=toggle]');
 if(!t)return;
 const d=t.dataset;
 if(d.scenario){load(d.scenario);render();focusControls();return;}
 if(d.usage){clearTimeout(timer);S.usage=d.usage;S.state='form';S.save=null;render();focusControls();return;}
 if(d.action==='toggle'){clearTimeout(timer);S.on=!S.on;S.save=null;if(S.state==='destination')S.state='success';render();const x=document.querySelector('[data-action=toggle]');if(x)x.focus({preventScroll:true});return;}
 if(d.url!==undefined){clearTimeout(timer);S.url=d.url;S.save=null;if(S.state==='destination')S.state='success';render();return;}
 if(d.device){S.device=d.device;refresh();return;}
 if(d.state){clearTimeout(timer);S.state=d.state;refresh();return;}
 if(d.mtab){S.mtab=d.mtab;render();return;}
 if(d.action==='submit'){submit();return;}
 if(d.action==='cancel'){load(S.kind);S.open=false;render();return;}
 if(d.action==='reopen'){S.open=true;render();focusControls();return;}
 if(d.action==='save'){
   const c=check(S.url);
   const invalid=c.type==='invalid'&&(S.on||S.usage==='hosted');
   if(invalid){
      S.save='invalid';S.mtab='settings';render();
      const f=document.getElementById('redirect');if(f){f.scrollIntoView({block:'center'});f.focus({preventScroll:true});}
      return;
   }
   S.save=enabled()&&c.type==='empty'?'empty':'ok';render();
   const a=document.querySelector('[data-local-save-slot]')||document.querySelector('[data-alert-slot]');if(a)a.scrollIntoView({block:'nearest'});
 }
});
document.addEventListener('submit',e=>{e.preventDefault();});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-usage],[data-action=toggle]')){e.preventDefault();e.target.click();}
});
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.k;
 if(el.hasAttribute('data-after')){
   clearTimeout(timer);S.on=el.value==='redirect';S.save=null;if(S.state==='destination')S.state='success';render();
   const x=document.querySelector('[data-after]:checked');if(x)x.focus({preventScroll:true});return;
 }
 if(!k)return;
 S[k]=el.value;
 if(k==='url'){
   clearTimeout(timer);S.save=null;
   if(S.state==='destination')S.state='success';
   const invalid=check(S.url).type==='invalid';
   document.querySelector('[data-urlwrap]').classList.toggle('bad',invalid);
   el.setAttribute('aria-invalid',String(invalid));
   document.querySelector('[data-feedback-slot]').innerHTML=feedback();
   document.querySelector('[data-alert-slot]').innerHTML=saveAlert();document.querySelectorAll('[data-local-save-slot]').forEach(x=>x.innerHTML=saveAlert());
 }
 refresh();
});
document.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){S[e.target.dataset.k]=e.target.value;refresh();}});
function focusControls(){
 const col=document.querySelector('[data-settings]');
 if(!col)return;
 if(DIR==='B'){col.scrollTop=0;return;}
 const target=col.querySelector(S.usage==='hosted'?'[data-hosted-redirect]':(DIR==='A'&&S.usage==='embed'?'[data-section=embed]':'[data-redirect-controls]'))||col.querySelector('[data-redirect-controls]');
 if(target&&window.innerWidth>599){
   const top=target.getBoundingClientRect().top-col.getBoundingClientRect().top+col.scrollTop;
   col.scrollTop=Math.max(0,top-8);
 }else col.scrollTop=0;
}
const q=new URLSearchParams(location.search);
load(['new','existing','hosted'].includes(q.get('scenario'))?q.get('scenario'):'new');
if(['embed','hosted','api'].includes(q.get('usage')))S.usage=q.get('usage');
if(q.get('on')==='1')S.on=true;
if(q.has('url'))S.url=q.get('url');
if(q.get('state'))S.state=q.get('state');
if(q.get('style')==='unstyled')S.style='unstyled';
render();focusControls();
})();
