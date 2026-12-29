/* Subscription form live preview mock. Static, no network calls. */
(function(){
const DIR = document.body.dataset.dir || 'A';
const FIRM = 'Your Firm Name';
const DEFAULT_CONSENT = 'I agree to receive emails from {firmName}. You can unsubscribe at any time.';
const THEMES = {
  light:{bg:'#ffffff',text:'#222222',muted:'#666666',border:'#dddddd',ibg:'#ffffff',itext:'#222222',success:'#2e7d32',error:'#d32f2f'},
  dark:{bg:'#1f1f1f',text:'#f5f5f5',muted:'#c9c9c9',border:'#4a4a4a',ibg:'#2b2b2b',itext:'#f5f5f5',success:'#81c784',error:'#ef9a9a'},
  minimal:{bg:'transparent',text:'#222222',muted:'#666666',border:'#c7c7c7',ibg:'transparent',itext:'#222222',success:'#2e7d32',error:'#d32f2f'}
};
const USAGE = [
  {v:'embed',label:'Embed on my website',help:'Paste our code'},
  {v:'hosted',label:'Share a sign-up page',help:'We host the page'},
  {v:'api',label:'Connect my own form',help:'Your site sends sign-ups'}
];
const LISTS = ['Newsletter','Monthly Market Update'];
const TAGS = ['Website sign-up','Retirement'];

function fresh(){
  return {usage:'embed',name:'Website newsletter',list:'Newsletter',tag:'Website sign-up',embedStyle:'styled',
    buttonText:'Subscribe',buttonColor:'#1976d2',theme:'light',logo:false,pageHeading:'',pageBlurb:'',pageBg:'#f5f5f5',
    redirect:'',hostname:'',consent:DEFAULT_CONSENT,interests:[{value:'',tag:''}],notify:[''],
    success:'Thank you for subscribing!',doubleOptIn:true,recaptcha:false,turnstile:false,failOpen:false,active:true,
    allowed:'www.yourfirmname.example.com',editing:false,saved:false};
}
let S = fresh();
let P = {device:'desktop',state:'form',msg:null,vals:{}};
let ui = {open:true,mtab:'settings',drawer:false,listError:false,dialogError:'',moreOpen:false,devOpen:false,snack:''};

const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fill = t => String(t||DEFAULT_CONSENT).replace(/\{firmName\}/g, FIRM).split('Your Firm Name').join(FIRM);
const LOGO = `<span class="firmlogo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#1f3b63"/><path d="M11 26 L18 17 L23 22 L29 13" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>Your Firm Name</span>`;

function themeVars(){
  const t = THEMES[S.theme]||THEMES.light;
  const bg = (S.theme!=='light') ? t.bg : '#ffffff';
  return `--bg:${bg};--text:${t.text};--muted:${t.muted};--border:${t.border};--ibg:${t.ibg};--itext:${t.itext};--success:${t.success};--error:${t.error};--btn:${S.buttonColor}`;
}
function themeText(){return (THEMES[S.theme]||THEMES.light);}

function fieldsHtml(unstyled){
  const v = P.vals;
  const f = (label,name,type,req)=> unstyled
    ? `<p class="fld"><label>${label}</label><input type="${type}" name="${name}" value="${esc(v[name]||'')}" data-in="${name}"></p>`
    : `<div class="fld"><label>${label}${req?' *':''}</label><input type="${type}" name="${name}" value="${esc(v[name]||'')}" data-in="${name}"></div>`;
  let h = f('Email','email','email',true)+f('First Name','firstName','text')+f('Last Name','lastName','text');
  const ints = S.interests.filter(r=>r.value.trim() && (S.usage==='api' || r.tag));
  if (ints.length && S.usage!=='api'){
    const opts = '<option value="">Select an interest</option>'+ints.map(r=>`<option ${v.interest===r.value?'selected':''}>${esc(r.value)}</option>`).join('');
    h += unstyled ? `<p class="fld"><label>Interest</label><select data-in="interest">${opts}</select></p>` : `<div class="fld"><label>Interest</label><select data-in="interest">${opts}</select></div>`;
  }
  return h;
}
function msgHtml(){
  if (P.state==='submitting') return `<div class="msg">Submitting...</div>`;
  if (P.state==='success') return `<div class="msg ok">${esc(S.success||'Thank you for subscribing!')}</div>`;
  if (P.state==='error') return `<div class="msg bad">${esc(P.msg||'You must agree to the terms to subscribe')}</div>`;
  return '';
}
function botHtml(){
  let h='';
  if (S.turnstile) h += `<div class="turnstile"><span class="box">✓</span><span>Success!</span><small>Bot check</small></div>`;
  if (S.recaptcha && S.usage!=='api') h += `<div class="recap">Protected against spam by a bot check.</div>`;
  return h;
}
function formHtml(){
  const un = S.usage==='embed' && S.embedStyle==='unstyled';
  const consent = esc(fill(S.consent));
  const checked = P.vals.consent ? 'checked' : '';
  const hp = `<div class="hp"><input type="text" tabindex="-1" autocomplete="off"></div>`;
  if (un){
    return `<div class="sf unstyled"><form class="root" onsubmit="return false">${hp}${fieldsHtml(true)}<p class="gdpr"><label><input type="checkbox" data-in="consent" ${checked}> ${consent}</label></p>${botHtml()}<p><button type="submit" data-submit>${esc(S.buttonText||'Subscribe')}</button></p>${msgHtml()}</form></div>`;
  }
  return `<div class="sf" style="${themeVars()}"><form class="root" onsubmit="return false">${hp}${fieldsHtml(false)}<div class="gdpr"><label><input type="checkbox" data-in="consent" ${checked}><span>${consent}</span></label></div>${botHtml()}<button type="submit" data-submit>${esc(S.buttonText||'Subscribe')}</button>${msgHtml()}</form></div>`;
}
function siteWrap(inner, url){
  return `<div class="browser ${P.device}"><div class="bbar"><i></i><i></i><i></i><span class="url">${esc(url)}</span></div><div class="site"><div class="site-hd">${LOGO}<div class="site-nav"><span>Home</span><span>About</span><span>News page</span><span>Contact</span></div></div><div class="site-bd"><div class="fake"><h3>Plan ahead with confidence</h3><p>Welcome to Your Firm Name. Read our latest articles on the news page.</p><div class="ln" style="width:92%"></div><div class="ln" style="width:80%"></div><div class="ln" style="width:86%"></div></div><div><div class="slot-label">Newsletter sign-up</div>${inner}</div></div></div></div>`;
}
function hostedUrl(){
  const h = S.hostname.trim().replace(/^https?:\/\//,'').split('/')[0];
  return h ? `https://${h}/f/abc123` : 'Sign-up page link (shown after saving)';
}
function hostedWrap(inner){
  const t = themeText();
  const bg = S.pageBg || (S.theme==='dark' ? '#121212' : '#f5f5f5');
  const heading = S.pageHeading.trim() || S.name.trim() || 'Subscribe';
  return `<div class="browser ${P.device}"><div class="bbar"><i></i><i></i><i></i><span class="url">${esc(hostedUrl())}</span></div><div class="hosted" style="background:${esc(bg)};color:${t.text}"><div class="shell">${S.logo?`<div class="logo">${LOGO}</div>`:''}<h1>${esc(heading)}</h1>${S.pageBlurb.trim()?`<p class="blurb" style="color:${t.muted}">${esc(S.pageBlurb)}</p>`:''}${inner}</div></div></div>`;
}
function plainBrowser(inner,url){
  return `<div class="browser ${P.device}"><div class="bbar"><i></i><i></i><i></i><span class="url">${esc(url)}</span></div>${inner}</div>`;
}
function apiExample(){
  const v=P.vals;
  let msg='';
  if (P.state==='success') msg = `<div class="msg" style="color:#2e7d32">${esc(S.success||'Thank you for subscribing!')}</div>`;
  if (P.state==='error') msg = `<div class="msg" style="color:#d32f2f">${esc(P.msg)}</div>`;
  if (P.state==='submitting') msg = `<div class="msg">Submitting...</div>`;
  return `<div class="api-ex"><div class="tag">Example only · your Website styles this form</div><h4>Stay in touch</h4><label>Your name</label><input type="text" data-in="firstName" value="${esc(v.firstName||'')}"><label>Email address</label><input type="email" data-in="email" value="${esc(v.email||'')}"><div class="cs"><input type="checkbox" data-in="consent" ${v.consent?'checked':''}><span>${esc(fill(S.consent))}</span></div>${S.turnstile?botHtml():''}<button type="button" data-submit>Sign me up</button>${msg}</div>`;
}

function renderPreview(){
  let body='', notes=[];
  const inactive = S.editing && !S.active;
  if (inactive && P.state!=='confirm' && P.state!=='email'){
    if (S.usage==='hosted') body = plainBrowser(`<div class="na"><div><h1>Form not available</h1><p>This subscription form is inactive or does not exist.</p></div></div>`, hostedUrl());
    else if (S.usage==='embed') body = siteWrap(formHtml(), 'https://www.yourfirmname.example.com/news');
    else body = siteWrap(apiExample(), 'https://www.yourfirmname.example.com/contact');
    if (S.usage!=='hosted') notes.push(['warn','This form is off. If a visitor submits it, they see: "This form is not currently active" (existing app message).']);
    else notes.push(['warn','Form is off: visitors to the sign-up page see "Form not available".']);
  } else if (P.state==='confirm'){
    body = plainBrowser(`<div class="confirm"><div><div class="ic">✓</div><h1>Subscription Confirmed!</h1><p>Your subscription has been confirmed. You'll now receive updates at <strong>${esc(P.vals.email||'pat@example.com')}</strong></p></div></div>`, 'Confirmation link from the email');
    notes.push(['info','Shown after the visitor clicks the link in the confirmation email. Existing app page.']);
  } else if (P.state==='email'){
    body = plainBrowser(`<div style="background:#f1f3f4;padding:18px"><div class="mailpv"><div class="mh">From: Your Firm Name &lt;jane@example.com&gt;<br>Subject: Confirm Your Subscription</div><h2>Confirm Your Subscription</h2><p>Hi Pat,</p><p>Please confirm your email address by clicking the button below:</p><p><a class="cb" href="#" onclick="return false">Confirm Subscription</a></p><p>Or copy and paste this link: [confirmation link]</p><p>This link expires in 24 hours.</p><p style="font-size:12px;color:#666;margin-top:24px">This email was sent by Your Firm Name.<br>Mailing address: 123 Example St, Vancouver, BC<br><a href="#" onclick="return false">Unsubscribe</a></p></div></div>`, 'Visitor\'s inbox');
    notes.push(['info','Existing double opt-in email. The confirm link uses the form\'s own sending domain.']);
  } else if (S.usage==='hosted'){
    let inner = formHtml();
    body = hostedWrap(inner);
    if (P.state==='success' && S.redirect.trim()) notes.push(['info',`After 1.5 seconds the visitor is redirected to ${esc(/^https?:/.test(S.redirect)?S.redirect:'https://'+S.redirect)}.`]);
    if (!S.hostname.trim()) notes.push(['warn','No custom form hostname yet. The sign-up page link is created when you save.']);
  } else if (S.usage==='api'){
    body = siteWrap(apiExample(), 'https://www.yourfirmname.example.com/contact');
    if (!S.saved && !S.editing) notes.push(['warn','Your form\'s URL is shown after you save. Until then the preview shows an example of your own form.']);
    notes.push(['info','Connect my own form: your Website controls the look. Only the consent wording and success message from this dialog appear on it. Double opt-in is always on for this type.']);
  } else {
    body = siteWrap(formHtml(), 'https://www.yourfirmname.example.com/news');
    if (S.embedStyle==='unstyled') notes.push(['info','Unstyled: plain HTML with no colours. Your Website\'s own styles decide the final look, so this is the browser default.']);
  }
  const doi = (S.usage==='api' || S.doubleOptIn);
  if (P.state==='success' && doi && !inactive) notes.push(['info','Double opt-in is on: the visitor now gets the confirmation email and is added to the list only after confirming.']);
  if (P.state==='success' && !doi && !inactive) notes.push(['info','Double opt-in is off: the visitor is added to the list right away.']);
  return {body, notes};
}

function stateChips(){
  const doi = (S.usage==='api' || S.doubleOptIn);
  const list = [['form','Form'],['success','After subscribing'],['error','Error']];
  if (doi) list.push(['email','Confirmation email'],['confirm','Confirmed page']);
  return `<div class="states" role="group" aria-label="Preview state">${list.map(([k,l])=>`<button type="button" data-state="${k}" class="${P.state===k?'on':''}">${l}</button>`).join('')}</div>`;
}
function previewPanel(){
  const {body,notes} = renderPreview();
  return `<div class="pv" data-preview>
    <div class="pv-head"><b>Preview</b><span class="live">● Updates as you edit</span>
      <span class="seg" role="group" aria-label="Preview size"><button type="button" data-device="desktop" class="${P.device==='desktop'?'on':''}">Desktop</button><button type="button" data-device="mobile" class="${P.device==='mobile'?'on':''}">Mobile</button></span></div>
    ${stateChips()}
    <div class="stage" data-stage>${body}</div>
    <div data-notes>${notes.map(([k,t])=>`<div class="pv-note ${k}">${t}</div>`).join('')}</div>
    <div class="pv-note">Try it: fill in the preview and press its button to see what a visitor sees.</div>
  </div>`;
}

/* ---------- settings form ---------- */
const tf = (label,key,opts={})=>`<div class="tf ${opts.cls||''}"><label>${label}</label>${opts.area?`<textarea data-k="${key}" placeholder="${esc(opts.ph||'')}">${esc(S[key])}</textarea>`:`<input type="${opts.type||'text'}" data-k="${key}" value="${esc(S[key])}" placeholder="${esc(opts.ph||'')}">`}</div>${opts.help?`<div class="help">${opts.help}</div>`:''}`;
const sel = (label,key,options)=>`<div class="tf"><label>${label}</label><select data-k="${key}">${options.map(([v,l])=>`<option value="${esc(v)}" ${S[key]===v?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;
const sw = (label,key,show=true)=> show ? `<div class="sw ${S[key]?'on':''}" role="switch" aria-checked="${S[key]}" tabindex="0" data-sw="${key}"><i></i><span>${label}</span></div>` : '';

function lookFields(){
  return `<div class="row2">${tf('Button Text','buttonText')}<div class="tf narrow"><label>Button Color</label><input type="color" data-k="buttonColor" value="${esc(S.buttonColor)}"></div></div>
  ${sel('Theme Preset','theme',[['light','Light'],['dark','Dark'],['minimal','Minimal']])}`;
}
function interestsHtml(){
  return `<div class="sub2">Interest values → tags</div>` + S.interests.map((r,i)=>`<div class="row2" style="align-items:flex-start"><div class="tf" style="flex:1"><label>Interest value</label><input type="text" data-int="${i}" data-ik="value" value="${esc(r.value)}" placeholder="markets"></div><div class="tf" style="flex:1"><label>Tag</label><select data-int="${i}" data-ik="tag"><option value="">No tag</option>${TAGS.map(t=>`<option ${r.tag===t?'selected':''}>${t}</option>`).join('')}</select></div>${S.interests.length>1?`<button type="button" class="btn" data-rmint="${i}" style="margin-top:22px">Remove</button>`:''}</div>`).join('') + `<button type="button" class="btn sm" data-addint>Add interest mapping</button>`;
}
function notifyHtml(api){
  return `<div class="sub2">${api?'Notify me at <span class="muted" style="font-weight:400">Optional</span>':'Notify these addresses when someone subscribes'}</div>
  ${api?'':`<span class="caption" style="margin-bottom:6px">Default is empty (no notification). Sent only for a real new signup, never for blocked sign-ups (website not on your list, failed bot check, spam trap or too many tries).</span>`}
  ${S.notify.map((a,i)=>`<div class="row2"><div class="tf" style="flex:1"><label>${api?'':'Notification email'+(i?' '+(i+1):'')}</label><input type="email" data-notify="${i}" value="${esc(a)}" placeholder="${api?'name@example.com':'notify@example.com'}" aria-label="Notification email"></div>${S.notify.length>1?`<button type="button" class="btn" data-rmnotify="${i}" style="margin-top:22px">Remove</button>`:''}</div>`).join('')}
  <button type="button" class="btn sm" data-addnotify>${api?'+ ':''}Add another address</button>${api?'<span class="caption">We email you about each new subscriber.</span>':''}`;
}

function apiSection(){
  const saved = S.editing || S.saved;
  return `<div data-section="api">
  ${saved?`<div class="urlbox"><b>Your form's URL</b><span class="caption">Your website sends sign-ups here.</span><code>/api/ses/forms/submit/abc123</code></div>`:`<div class="urlbox unsaved"><b>Your form's URL</b><div class="muted">Save the form to get its URL.</div></div>`}
  <span class="overline">Settings</span>
  ${tf('Form name','name')}
  <div class="tf ${ui.listError?'bad':''}" data-listfield><label>Target list</label><select data-k="list"><option value="">Choose a list</option>${LISTS.map(l=>`<option ${S.list===l?'selected':''}>${l}</option>`).join('')}</select></div><div class="help ${ui.listError?'bad':''}">${ui.listError?'Choose a target list.':'Required'}</div>
  ${sel('Attach tag (optional)','tag',[['','No tag'],...TAGS.map(t=>[t,t])])}
  <button type="button" class="btn sm">+ Create tag</button>
  <div class="sub2">Allowed websites</div>
  <div class="tf" style="margin-top:6px"><textarea data-k="allowed" aria-label="Allowed websites" placeholder="www.example.com">${esc(S.allowed)}</textarea></div><div class="help">One website per line. Only these sites can send sign-ups.</div>
  ${notifyHtml(true)}
  ${tf('Success message','success','',)}
  <div class="help">Shown after someone signs up.</div>
  <div class="sect"><button type="button" data-more>More options<span class="h">Consent wording, form on/off</span></button>${ui.moreOpen?`<div class="body">${tf('Consent wording','consent',{area:true})}<div class="help">Shows as: "${esc(fill(S.consent))}"</div>${sw('Form is on (accepting sign-ups)','active',S.editing)}</div>`:''}</div>
  <div class="sect"><button type="button" data-dev>Developer details<span class="h">For whoever builds your website form</span></button>${ui.devOpen?`<div class="body"><p class="muted">Send a POST (JSON or form-encoded) to your form's URL. Fields: <code>email</code> (required), <code>consent</code> = <code>on</code> (required), name (optional), <code>interest</code> (optional), <code>sourceUrl</code> (optional), hidden spam-trap field.</p>${tf('Spam-trap field name (optional)','honeypot',{ph:'website_url'})}<div class="help">Change only if your site already uses website_url.</div>${sw('Cloudflare Turnstile bot check','turnstile')}<span class="caption" style="margin-left:44px">Needed for new interest tags. Your developer adds the widget.</span>${sw('Let sign-ups through if the bot check is down','failOpen')}</div>`:''}</div>
  </div><!--PV-->`;
}
if (S.honeypot===undefined) S.honeypot='';

function settingsHtml(){
  let h='';
  if (ui.dialogError) h += `<div class="alert e">${esc(ui.dialogError)}</div>`;
  if (S.usage!=='api') h += `<span class="overline" style="margin-top:6px">Step 1</span>`;
  h += `<div class="subt">How will you use this form?</div><div class="chooser" role="radiogroup" aria-label="How will you use this form?">${USAGE.map(o=>`<div class="opt" role="radio" tabindex="0" aria-checked="${S.usage===o.v}" data-usage="${o.v}"><b>${o.label}</b><span>${o.help}</span></div>`).join('')}</div>`;
  if (S.usage==='api') return h + apiSection();
  h += `<span class="overline">Step 2 · Basics</span>
    ${tf('Form Name','name',{help:'Internal name for this form'})}
    <div class="tf ${ui.listError?'bad':''}" data-listfield><label>Target List</label><select data-k="list"><option value="">Choose a list</option>${LISTS.map(l=>`<option ${S.list===l?'selected':''}>${l}</option>`).join('')}</select></div><div class="help ${ui.listError?'bad':''}">${ui.listError?'Choose a target list.':'Required'}</div>
    ${sel('Attach tag','tag',[['','No tag'],...TAGS.map(t=>[t,t])])}
    <button type="button" class="btn sm">Create tag</button>`;
  if (S.usage==='embed'){
    h += `<div data-section="embed"><span class="overline">Step 3 · Look and code</span>
      ${sel('Embed style','embedStyle',[['styled','Styled (uses the colours below)'],['unstyled','Unstyled (plain HTML, your site styles it)']])}
      ${lookFields()}
      <span class="caption" style="margin-top:8px">After saving, use Get Embed Code in the list to copy the code for your website. Some hosts, like Squarespace Basic, block embeds. Use a sign-up page instead.</span></div>`;
  } else {
    h += `<div data-section="hosted"><span class="overline">Step 3 · Your sign-up page</span>
      <span class="caption" style="margin-bottom:6px">After saving, use Copy Hosted Link in the list to share the page.</span>
      ${lookFields()}
      <div style="margin:14px 0 6px"><div class="muted" style="margin-bottom:6px">Logo at the top of the sign-up page.</div>
        <button type="button" class="btn o" data-logo>${S.logo?'Replace logo':'Upload logo'}</button> ${S.logo?'<button type="button" class="btn sm err" data-rmlogo>Remove</button>':''}
        ${S.logo?`<div class="logo-prev" style="margin-top:8px"><span class="caption" style="margin-bottom:4px">Preview</span>${LOGO}</div>`:''}</div>
      ${tf('Page Heading','pageHeading',{ph:'Subscribe to our newsletter'})}
      ${tf('Page Blurb','pageBlurb',{area:true,ph:'Short supporting text under the heading'})}
      <div class="tf" style="max-width:160px"><label>Page Background Color</label><input type="color" data-k="pageBg" value="${esc(S.pageBg)}"></div>
      ${tf('Redirect on success','redirect',{ph:'https://example.com',help:'After signing up on the page, visitors go here. Defaults to your website.'})}
      ${tf('Custom form hostname','hostname',{ph:'subscribe.example.com',help:'Your own domain for the sign-up page link (no https:// or path).'})}
    </div>`;
  }
  h += `<!--PV--><span class="overline">Consent, interests and notifications</span>
    ${tf('Consent wording','consent',{area:true,help:`Visitors tick this box to subscribe (CASL). We record the wording, time and page. {firmName} becomes ${FIRM}.`})}
    ${interestsHtml()}
    ${notifyHtml(false)}
    ${tf('Success Message','success')}
    <div style="margin-top:14px">
      ${sw('Require double opt-in (new subscribers confirm by email first)','doubleOptIn')}
      ${sw('Enable reCAPTCHA bot protection','recaptcha')}
      ${sw('Enable Cloudflare Turnstile (optional)','turnstile')}
      ${sw('Fail open if bot check is unreachable (default: fail closed)','failOpen')}
      ${sw('Form active (accepting submissions)','active',S.editing)}
    </div>`;
  return h;
}

function dialogHtml(){
  const title = S.editing ? 'Edit Subscription Form' : 'Create Subscription Form';
  const save = S.editing ? 'Update Form' : 'Create Form';
  let inner='';
  if (DIR==='A'){
    inner = `<div class="mtabs"><button type="button" data-mtab="settings" class="${ui.mtab==='settings'?'on':''}">Settings</button><button type="button" data-mtab="preview" class="${ui.mtab==='preview'?'on':''}">Preview</button></div>
      <div class="split"><div class="content" data-settings>${settingsHtml()}</div><div class="pvcol">${previewPanel()}</div></div>`;
  } else if (DIR==='B'){
    inner = `<div class="content" data-settings>${settingsHtml().replace('<!--PV-->', `<div class="inline-pv">${previewPanel()}</div>`)}</div>`;
  } else {
    inner = `<div class="content" data-settings>${settingsHtml()}</div><aside class="drawer ${ui.drawer?'open':''}" data-drawer aria-label="Form preview"><div style="display:flex;justify-content:flex-end"><button type="button" class="btn sm" data-closedrawer>Close preview ✕</button></div>${previewPanel()}</aside>`;
  }
  const prevBtn = DIR==='C' ? `<button type="button" class="btn o pvbtn" data-toggledrawer aria-expanded="${ui.drawer}">${ui.drawer?'Hide preview':'Preview'}</button>` : '';
  return `<div class="dlg ${DIR==='A'?'wide':''} ${DIR==='C'&&ui.drawer?'c-open':''}" role="dialog" aria-modal="true" aria-label="${title}">
    <h2>${title}</h2>${inner}
    <div class="actions">${prevBtn}<button type="button" class="btn" data-cancel>Cancel</button><button type="button" class="btn c" data-save>${save}</button></div></div>`;
}

function listHtml(){
  const rows = [
    ['Website newsletter','Website embed','Newsletter','Website sign-up',true,42,0,'embed'],
    ['Sign-up page (Squarespace)','Sign-up page','Newsletter','',true,17,1,'hosted'],
    ['Contact page form','Own form (API)','Monthly Market Update','',false,3,2,'api']
  ];
  return `<div class="listhead"><div><h6>Subscription Forms</h6><div class="muted">Create embeddable forms or a hosted signup page (for Squarespace Basic and similar hosts that block JavaScript embeds)</div></div><button type="button" class="btn c" data-create>+ Create Form</button></div>
  <div class="paper"><table class="forms"><thead><tr><th>Name</th><th>Used on</th><th>Target List</th><th>Tag</th><th style="text-align:center">Status</th><th style="text-align:center">Submissions</th><th style="text-align:center">Blocked</th><th style="text-align:right">Actions</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td>${r[0]}</td><td><span class="chip">${r[1]}</span></td><td>${r[2]}</td><td>${r[3]}</td><td style="text-align:center"><span class="chip ${r[4]?'ok':'off'}">${r[4]?'Active':'Inactive'}</span></td><td style="text-align:center">${r[5]}</td><td style="text-align:center">${r[6]}</td><td style="text-align:right;white-space:nowrap"><button type="button" class="btn sm" data-edit="${r[7]}">Edit</button>${r[7]==='api'?'<button type="button" class="btn sm">Copy form URL</button>':'<button type="button" class="btn sm">Get Embed Code</button><button type="button" class="btn sm">Copy Hosted Link</button>'}</td></tr>`).join('')}
  </tbody></table></div>`;
}

function render(){
  const app = document.getElementById('app');
  const focusKey = document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.k || (document.activeElement.dataset.in?('in:'+document.activeElement.dataset.in):null) || (document.activeElement.dataset.int!==undefined?('int:'+document.activeElement.dataset.int+':'+document.activeElement.dataset.ik):null)) : null;
  const selStart = document.activeElement && document.activeElement.selectionStart;
  const scroll = document.querySelector('[data-settings]'); const st = scroll?scroll.scrollTop:0;
  app.innerHTML = `<div class="app"><nav class="side"><div class="it">Content Library</div><div class="grp">Email</div><div class="it">Campaigns</div><div class="it">Contacts</div><div class="it">Lists</div><div class="it on">Subscription Forms</div><div class="it">Settings</div></nav>
  <div class="main"><div class="top"><span class="brand">Email Campaigns</span><span class="sp"></span><span class="who">Jane Advisor · Your Firm Name</span></div>
  <div class="page"><div class="tabs"><span>Campaigns</span><span>Contacts</span><span>Lists</span><span class="on">Subscription Forms</span><span>Settings</span></div>${listHtml()}</div></div></div>
  <div class="backdrop" ${ui.open?'':'hidden'} data-backdrop>${ui.open?dialogHtml():''}</div>
  ${ui.snack?`<div class="snack">${esc(ui.snack)}</div>`:''}`;
  document.body.classList.toggle('show-settings', ui.mtab==='settings');
  document.body.classList.toggle('show-preview', ui.mtab==='preview');
  const s2 = document.querySelector('[data-settings]'); if (s2) s2.scrollTop = st;
  if (focusKey){
    let el=null;
    if (focusKey.startsWith('in:')) el = document.querySelector(`[data-stage] [data-in="${focusKey.slice(3)}"]`);
    else if (focusKey.startsWith('int:')){const [,i,k]=focusKey.split(':'); el=document.querySelector(`[data-int="${i}"][data-ik="${k}"]`);}
    else el = document.querySelector(`[data-settings] [data-k="${focusKey}"]`);
    if (el){ el.focus(); try{ if (selStart!=null && el.setSelectionRange) el.setSelectionRange(selStart,selStart);}catch(e){} }
  }
}
function refreshPreview(){
  const host = document.querySelector('[data-preview]');
  if (!host) return;
  const tmp = document.createElement('div'); tmp.innerHTML = previewPanel();
  host.replaceWith(tmp.firstElementChild);
}

function submitPreview(){
  const email = (P.vals.email||'').trim();
  if (S.editing && !S.active){ P.state='error'; P.msg='This form is not currently active'; return; }
  if (!email){ P.state='error'; P.msg='Email is required'; return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ P.state='error'; P.msg='Invalid email address'; return; }
  if (!P.vals.consent){ P.state='error'; P.msg='You must agree to the terms to subscribe'; return; }
  P.state='success'; P.msg=null;
}

function loadEdit(kind){
  S = fresh(); S.editing = true; S.saved = true;
  if (kind==='hosted'){ S.usage='hosted'; S.name='Sign-up page (Squarespace)'; S.tag=''; S.logo=true; S.pageHeading='Subscribe to our newsletter'; S.pageBlurb='Monthly articles on retirement, tax and markets.'; S.hostname='subscribe.yourfirmname.example.com'; S.redirect='https://www.yourfirmname.example.com/thank-you'; }
  else if (kind==='api'){ S.usage='api'; S.name='Contact page form'; S.list='Monthly Market Update'; S.tag=''; S.active=false; }
  else { S.interests=[{value:'Retirement',tag:'Retirement'},{value:'Markets',tag:'Website sign-up'}]; }
  P = {device:P.device,state:'form',msg:null,vals:{}};
}

const SCENARIOS = {
  new(){ S=fresh(); ui.open=true; P.state='form'; P.vals={}; },
  embed(){ loadEdit('embed'); ui.open=true; },
  hosted(){ loadEdit('hosted'); ui.open=true; },
  api(){ loadEdit('api'); ui.open=true; },
  nolist(){ S=fresh(); S.list=''; ui.open=true; ui.listError=true; ui.dialogError='Choose a target list before saving.'; },
  phone(){ /* handled by viewport */ }
};

document.addEventListener('click', e=>{
  const t = e.target.closest('button,[role=radio],[role=switch],[data-logo]');
  if (!t) return;
  const d = t.dataset;
  if (d.usage){ S.usage=d.usage; P.state='form'; P.msg=null; render(); return; }
  if (d.sw){ S[d.sw]=!S[d.sw]; if ((d.sw==='doubleOptIn') && (P.state==='email'||P.state==='confirm') && !S.doubleOptIn && S.usage!=='api') P.state='form'; render(); return; }
  if (d.device){ P.device=d.device; refreshPreview(); return; }
  if (d.state){ P.state=d.state; if (d.state==='error') P.msg = P.msg && P.msg!=='You must agree to the terms to subscribe' ? P.msg : 'You must agree to the terms to subscribe'; if (d.state==='success' && !(P.vals.email)) P.vals.email='pat@example.com'; render(); return; }
  if (t.hasAttribute('data-submit')){ submitPreview(); refreshPreview(); return; }
  if (d.mtab){ ui.mtab=d.mtab; render(); return; }
  if (t.hasAttribute('data-toggledrawer')){ ui.drawer=!ui.drawer; render(); return; }
  if (t.hasAttribute('data-closedrawer')){ ui.drawer=false; render(); return; }
  if (t.hasAttribute('data-create')){ S=fresh(); ui.open=true; ui.listError=false; ui.dialogError=''; P.state='form'; P.vals={}; if (DIR==='C') ui.drawer=false; render(); return; }
  if (d.edit){ loadEdit(d.edit); ui.open=true; ui.listError=false; ui.dialogError=''; if (DIR==='C') ui.drawer=false; render(); return; }
  if (t.hasAttribute('data-cancel')){ ui.open=false; render(); return; }
  if (t.hasAttribute('data-save')){
    if (!S.list){ ui.listError=true; ui.dialogError='Choose a target list before saving.'; render(); return; }
    ui.snack = S.editing ? 'Form updated' : 'Form created'; S.saved=true; if (!S.editing) ui.open=false; render(); setTimeout(()=>{ui.snack='';render();},2200); return; }
  if (t.hasAttribute('data-logo')){ S.logo=true; render(); return; }
  if (t.hasAttribute('data-rmlogo')){ S.logo=false; render(); return; }
  if (t.hasAttribute('data-addint')){ S.interests.push({value:'',tag:''}); render(); return; }
  if (d.rmint!==undefined){ S.interests.splice(+d.rmint,1); render(); return; }
  if (t.hasAttribute('data-addnotify')){ S.notify.push(''); render(); return; }
  if (d.rmnotify!==undefined){ S.notify.splice(+d.rmnotify,1); render(); return; }
  if (t.hasAttribute('data-more')){ ui.moreOpen=!ui.moreOpen; render(); return; }
  if (t.hasAttribute('data-dev')){ ui.devOpen=!ui.devOpen; render(); return; }
  if (d.scenario){ const f=SCENARIOS[d.scenario]; if (f){ ui.listError=false; ui.dialogError=''; f(); if (DIR==='C' && d.scenario!=='new') ui.drawer=true; render(); } document.querySelectorAll('[data-scenario]').forEach(b=>b.classList.toggle('on',b===t)); return; }
  if (d.preset){
    if (d.preset==='dark'){ S.theme='dark'; }
    if (d.preset==='interests'){ S.interests=[{value:'Retirement',tag:'Retirement'},{value:'Markets',tag:'Website sign-up'}]; }
    render(); return; }
});
document.addEventListener('keydown', e=>{
  if ((e.key==='Enter'||e.key===' ') && e.target.matches('[role=radio],[role=switch]')){ e.preventDefault(); e.target.click(); }
});
function onInput(e){
  const el = e.target; const d = el.dataset;
  if (d.k){ S[d.k] = el.value; if (d.k==='list' && el.value){ ui.listError=false; ui.dialogError=''; render(); return; } if (d.k==='consent' && S.usage==='api'){ render(); return; } refreshPreview(); return; }
  if (d.int!==undefined){ S.interests[+d.int][d.ik] = el.value; refreshPreview(); return; }
  if (d.notify!==undefined){ S.notify[+d.notify] = el.value; return; }
  if (d.in){ if (d.in==='consent') P.vals.consent = el.checked; else P.vals[d.in] = el.value; return; }
}
document.addEventListener('input', onInput);
document.addEventListener('change', e=>{ if (e.target.tagName==='SELECT' || e.target.type==='checkbox' || e.target.type==='color') onInput(e); });

// URL presets for review links
const q = new URLSearchParams(location.search);
if (q.get('scenario') && SCENARIOS[q.get('scenario')]) SCENARIOS[q.get('scenario')]();
if (q.get('usage')) S.usage = q.get('usage');
if (q.get('style')) S.embedStyle = q.get('style');
if (q.get('theme')) S.theme = q.get('theme');
if (q.get('device')) P.device = q.get('device');
if (q.get('state')) P.state = q.get('state');
if (q.get('drawer')==='1') ui.drawer = true;
if (q.get('interests')==='1') S.interests=[{value:'Retirement',tag:'Retirement'},{value:'Markets',tag:'Website sign-up'}];
render();
})();
