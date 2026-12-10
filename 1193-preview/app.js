(function(){
const OPT=document.body.dataset.opt; // 'a' | 'b'
const NAMES={a:'A. Error inside the preview card',b:'B. Slim warning row, card collapsed'};
const FILES={a:'a-inline-card.html',b:'b-warning-row.html'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IC={
 lock:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/></svg>',
 linkoff:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 2.98l1.46 1.46C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73L13 15.27V17h1.73l4.01 4L20 19.74 3.27 3 2 4.27z"/></svg>',
 file:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 14H3V5h18v12zm-5-6-7 4V7z"/></svg>',
 warn:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
 info:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>'
};
const TEXT="Quick read on what this week's rate decision could mean for your mortgage renewal. ";
// kind -> url, copy, server mapping
const K={
 ok:{url:'https://example.com/insights/rate-decision-renewals'},
 loading:{url:'https://example.com/insights/rate-decision-renewals'},
 private_ip:{url:'http://192.168.1.10/newsletter/december',ic:'lock',tone:'blk',retry:false,
   h:'Cannot preview local or private network URLs',
   d:"This link only opens inside one network, so your clients won't be able to open it either. Check that you copied the public link.",
   srv:['invalid-url','Cannot preview local or private network URLs'],
   src:'isLinkPreviewUrlBlocked() (scheme, port, credentials, IP literal) or a blocked-* SafeFetchError, including a public name that resolves to a private address ("Link resolves to a local or private network address")'},
 private_local:{url:'http://localhost:3000/preview/december-update',ic:'lock',tone:'blk',retry:false},
 generic:{url:'https://news.example.org/insights/december-outlook',ic:'linkoff',tone:'warn',retry:true,
   h:"Couldn't preview this link",d:"The site couldn't be read right now.",
   srv:['preview-failed','anything not listed below, e.g. "Request failed", "The link redirected too many times", "Unsupported content encoding", "Could not fetch link preview"'],src:'safeFetchText() falls through to the outer catch'},
 http404:{url:'https://example.com/insights/old-rate-note',ic:'linkoff',tone:'warn',retry:false,
   h:"Couldn't preview this link",d:'The page returned an error (404). Check that the link is right.',
   srv:['preview-failed','Could not fetch URL (404)'],src:'SafeFetchError http-status. 5xx shows "The site had a problem (503). Try again in a minute." with Try again.'},
 timeout:{url:'https://slow.example.net/insights/december-outlook',ic:'linkoff',tone:'warn',retry:true,
   h:"Couldn't preview this link",d:'The site took too long to respond.',
   srv:['preview-failed','Timed out reading the link'],src:'SafeFetchError timeout (10 s)'},
 dns:{url:'https://example.cmo/insights/december-outlook',ic:'linkoff',tone:'warn',retry:false,
   h:"Couldn't preview this link",d:"We couldn't find that website. Check the spelling of the link.",
   srv:['preview-failed','Could not resolve the link host'],src:'SafeFetchError dns-failed'},
 notpage:{url:'https://example.com/files/december-outlook.pdf',ic:'file',tone:'blk',retry:false,
   h:'No preview for this kind of link',d:"It's a file (PDF), not a web page. The link itself still works in your post.",
   srv:['preview-failed','The link is not a web page (application/pdf)'],src:'SafeFetchError content-type'},
 youtube:{url:'https://www.youtube.com/@yourfirmname',ic:'video',tone:'warn',retry:false,
   h:"Couldn't read this YouTube link",d:'Use a link to one video, like youtube.com/watch?v=… or youtu.be/…',
   srv:['invalid-url','Could not parse YouTube video URL'],src:'resolveLinkPreviewFromUrl() YouTube branch. Today the client swallows this one, because isYoutubeUrl() needs a video id.'},
 vimeo:{url:'https://vimeo.com/000000000',ic:'video',tone:'warn',retry:true,
   h:"Couldn't preview this Vimeo video",d:'It may be private or removed.',
   srv:['preview-failed','Could not fetch Vimeo preview'],src:'Vimeo oEmbed. Today this is the one error that shows, as a warning Alert.'}
};
K.private_local=Object.assign({},K.private_ip,{url:K.private_local.url});
const FAIL=k=>!!K[k].h;
const qs=new URLSearchParams(location.search);
const S={s:qs.get('s')||'private',v:qs.get('v')||'',step:qs.get('step')||'compose',today:qs.get('today')==='1',phone:qs.get('phone')==='1',removed:false,detail:false,msg:null};
const SUBS={private:[['private_ip','192.168.1.10'],['private_local','localhost:3000']],fail:[['generic','General'],['http404','404'],['timeout','Timed out'],['dns','Site not found'],['notpage','Not a web page']]};
function kind(){
  if(S.s==='private') return S.v&&S.v.startsWith('private')?S.v:'private_ip';
  if(S.s==='fail') return SUBS.fail.some(x=>x[0]===S.v)?S.v:'generic';
  return S.s;
}
function msg(){return S.msg!=null?S.msg:TEXT+(K[kind()]||K.ok).url;}
function curUrl(k){const m=msg().match(/https?:\/\/[^\s<>"']+/i);return m?m[0]:K[k].url;}
function host(u){try{const x=new URL(u);return x.host+x.pathname.replace(/\/$/,'')}catch{return u}}
function classify(t){
  const m=t.match(/https?:\/\/[^\s<>"']+/i);if(!m)return null;const u=m[0];
  if(/\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u))return u.includes('localhost')?'private_local':'private_ip';
  if(/youtube\.com|youtu\.be/i.test(u))return /[?&]v=|youtu\.be\//.test(u)?'ok':'youtube';
  if(/vimeo\.com/i.test(u))return 'vimeo';
  if(/\.pdf(\?|#|$)/i.test(u))return 'notpage';
  if(/\.cmo\b/i.test(u))return 'dns';
  if(/slow\./i.test(u))return 'timeout';
  if(/old-/i.test(u))return 'http404';
  if(/\/\/(www\.)?example\.com/i.test(u))return 'ok';
  return 'generic';
}
// ---------- pieces ----------
function skeleton(){return `<div class="lpc"><div class="row" style="padding-right:0"><div class="sk" style="width:${S.phone?72:120}px;height:${S.phone?48:68}px;flex-shrink:0"></div><div style="flex:1"><div class="sk" style="width:80%;height:14px;margin:2px 0 8px"></div><div class="sk" style="width:40%;height:11px"></div></div></div><div class="cap">Loading preview…</div></div>`;}
function okCard(compact){return `<div class="lpc">${compact?'':'<button class="x" aria-label="Remove link preview" data-act="remove">×</button>'}<div class="row" ${compact?'style="padding-right:0"':''}><div class="th" ${compact?'style="width:72px;height:48px"':''}></div><div style="flex:1;min-width:0"><div class="tt">What this week's rate decision means for your renewal</div>${compact?'':'<div class="ds">A plain-language look at fixed vs variable renewals after the latest announcement, and three questions to ask before you sign.</div>'}<span class="chip">example.com</span></div></div>${compact?'':'<div class="cap">This link will appear as a preview card when posted.</div>'}</div>`;}
function goneLine(){return `<div class="gone">${IC.info}<span>Preview removed. The link stays in your post as plain text.</span><button class="btn tx" data-act="undo">Show preview</button></div>`;}
function cardA(k){
  const c=K[k];
  return `<div class="lpc err ${c.tone==='blk'?'blk':''}" role="status"><button class="x" aria-label="Remove link preview" data-act="remove">×</button>
  <div class="row"><div class="eth">${IC[c.ic]}</div><div style="flex:1;min-width:0">
  <div class="tt">${esc(c.h)}</div><div style="font-size:12.5px;color:rgba(0,0,0,.66);line-height:1.4;margin-bottom:6px">${esc(c.d)}</div>
  <span class="chip mono" title="${esc(curUrl(k))}">${esc(host(curUrl(k)))}</span></div></div>
  <div class="acts">${c.retry?'<button class="btn tx" data-act="retry">↻ Try again</button>':''}<button class="btn tx" data-act="edit">✎ Edit link</button><button class="btn tx" data-act="remove">Remove preview</button></div>
  <div class="cap">You can still post. The link goes out without a preview card.</div></div>`;
}
function rowB(k){
  const c=K[k];
  return `<div class="alert ${c.tone==='blk'?'blk':''}" role="status"><span class="ai">${IC[c.tone==='blk'?'info':'warn']}</span>
  <div class="am"><span class="h">${esc(c.h)}.</span> <span>Your post will go out without a preview card.</span> <button class="tg" data-act="detail">${S.detail?'Hide details':'Why?'}</button>${S.detail?`<div class="d">${esc(c.d)}</div>`:''}</div>
  <div class="aa">${c.retry?'<button class="btn tx wa" data-act="retry">Try again</button>':''}<button class="btn tx wa" data-act="edit">Edit link</button><button class="ax" aria-label="Remove link preview" data-act="remove">×</button></div></div>`;
}
function todayBlock(k){
  if(k==='ok')return okCard();if(k==='loading')return skeleton();
  if(k==='vimeo')return `<div class="alert today"><span class="ai">${IC.warn}</span><div class="am">Could not fetch Vimeo preview</div><div class="aa"><button class="ax" data-act="remove">×</button></div></div>`;
  return '';
}
function previewBlock(){
  const k=kind();if(!K[k])return '';
  if(S.today){const t=todayBlock(k);return t?`<div class="lpb">${t}</div>`:'';}
  if(S.removed)return `<div class="lpb">${goneLine()}</div>`;
  if(k==='ok')return `<div class="lpb">${okCard()}</div>`;
  if(k==='loading')return `<div class="lpb">${skeleton()}</div>`;
  return `<div class="lpb">${OPT==='a'?cardA(k):rowB(k)}</div>`;
}
function compose(){
  return `<h2 class="sub1">Compose your post</h2><div class="lab">Post content</div>
  <textarea class="ta" id="ta" placeholder="What do you want to say? Paste a link for a preview card.">${esc(msg())}</textarea>
  <div class="help"><button class="btn ct1" style="text-transform:none" data-dest="Help me write a post (AI panel)">✦ Help me write a post</button></div>
  ${previewBlock()}
  <div class="toolbar"><button class="btn ol" data-dest="Image menu">🖼 Image</button><button class="btn ol" data-dest="Video menu">▶ Video</button></div>
  <div class="foot"><button class="btn ct1 big" data-act="next">Next: When to post</button></div>`;
}
function confirmStep(){
  const k=kind(),m=S.msg!=null?S.msg:(K[k]?msg():''),ok=(k==='ok'&&!S.removed);
  const body=esc(m).replace(/(https?:\/\/[^\s<]+)/,'<a href="#" onclick="return false">$1</a>');
  const note=(S.today||ok||k==='loading'||!K[k])?'':`<div class="gone">${IC.info}<span>No preview card. The link shows as plain text in the post.</span></div>`;
  return `<h2 class="sub1">Confirm</h2><div class="cfm"><div style="font-weight:600;margin-bottom:6px">Live preview</div><div class="tabs"><span class="on">LinkedIn</span><span>Facebook</span><span>X</span></div>
  <div class="pd">Post date: Fri, Dec 11, 2026, 9:00 AM</div><div class="who"><div class="av">JA</div><div><div style="font-weight:600">Jane Advisor</div><div style="font-size:12px;color:rgba(0,0,0,.6)">Your Firm Name</div></div></div>
  <div class="msg">${body}</div>${ok?okCard(true):note}</div>
  <div class="foot"><button class="btn" data-act="back">Back</button><button class="btn ct1 big" data-dest="Schedule post">Schedule post</button></div>`;
}
function ann(){
  const k=kind();const c=K[k];if(!c)return '';
  const L=[];
  if(S.today){L.push('<b>Today on staging.</b> '+(k==='vimeo'?'Only YouTube/Vimeo errors show, as a warning Alert under the box.':(FAIL(k)?'The loading card disappears and nothing replaces it. The advisor gets no reason and no hint that the post will go out without a card.':'Same as the new design.')));}
  if(FAIL(k)){L.push(`<b>Server:</b> <code>${esc(c.srv[0])}</code> · reason <code>${esc(c.srv[1])}</code>`);L.push(`<b>From:</b> ${esc(c.src)}`);
    L.push(`<b>Shown:</b> “${esc(c.h)}” + “${esc(c.d)}”. Try again: ${c.retry?'yes (transient)':'no (the same link would fail again)'}. Edit link selects the URL in the box. Remove preview = today's ✕ (<code>linkPreviewDismissedUrl</code>).`);
    L.push('Next stays enabled. A failed preview never blocks posting.');}
  else if(k==='ok')L.push('Unchanged from staging (<code>LinkPreviewCard</code>).');
  else if(k==='loading')L.push('Unchanged skeleton. After the 500 ms debounce, then up to 10 s on the server.');
  L.push('Type in the box to try other links: localhost, 192.168.x.x, a .pdf, youtube.com/@name, vimeo.com/…, "slow." or "old-" in the URL, or a .cmo typo.');
  return `<div class="box"><b>Notes</b><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
}
function bar(){
  const b=(key,v,l,on)=>`<button data-k="${key}" data-v="${v}" class="${on?'on':''}">${esc(l)}</button>`;
  const st=[['ok','Success'],['loading','Loading'],['private','Private / local URL'],['fail',"Can't read"],['youtube','YouTube error'],['vimeo','Vimeo error']];
  let sub='';
  if(SUBS[S.s])sub=`<span class="grp"><span class="lbl">Case</span>${SUBS[S.s].map(([v,l])=>b('v',v,l,kind()===v)).join('')}</span>`;
  const other=OPT==='a'?'b':'a';
  return `<a href="index.html">#1193 preview hub</a><b>${NAMES[OPT]}</b>
  <span class="grp"><span class="lbl">State</span>${st.map(([v,l])=>b('s',v,l,S.s===v&&S.msg==null)).join('')}</span>${sub}
  <span class="grp"><span class="lbl">Step</span>${b('step','compose','Compose',S.step==='compose')}${b('step','confirm','Confirm',S.step==='confirm')}</span>
  <span class="grp"><button data-t="today" class="bug ${S.today?'on':''}">Show today</button><button data-t="phone" class="${S.phone?'on':''}">390 phone</button></span>
  <span class="sp"></span><span class="grp"><a href="${FILES[other]}?${params()}">${other.toUpperCase()}</a> · <a href="build-contract.html">contract</a></span>`;
}
function params(){const p=new URLSearchParams({s:S.s});if(S.v)p.set('v',S.v);if(S.step!=='compose')p.set('step',S.step);if(S.today)p.set('today','1');if(S.phone)p.set('phone','1');return p.toString();}
function render(){
  document.getElementById('bar').innerHTML=bar();
  const dev=document.getElementById('dev');dev.className=S.phone?'phone isphone':'';
  dev.innerHTML=`<div class="crumb">Social Media › <b>Post for multiple advisors</b></div><div class="ct"><div class="paper">
  <div class="stepper"><div class="st ${S.step==='compose'?'on':''}"><span class="n">1</span>Compose</div><div class="ln"></div><div class="st"><span class="n">2</span>When to post</div><div class="ln"></div><div class="st ${S.step==='confirm'?'on':''}"><span class="n">3</span>Confirm</div></div>
  ${S.step==='compose'?compose():confirmStep()}</div></div><div class="ann">${ann()}</div>`;
  history.replaceState(null,'','?'+params());
}
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.style.display='block';clearTimeout(window._tt);window._tt=setTimeout(()=>el.style.display='none',2600);}
function setKind(k){
  if(k.startsWith('private')){S.s='private';S.v=k;}else if(SUBS.fail.some(x=>x[0]===k)){S.s='fail';S.v=k;}else{S.s=k;S.v='';}
}
let deb;
document.addEventListener('input',e=>{
  if(e.target.id!=='ta')return;S.msg=e.target.value;S.removed=false;S.detail=false;
  const k=classify(S.msg);clearTimeout(deb);
  if(!k){S.s='none';const b=document.querySelector('.lpb');if(b)b.remove();return;}
  const pos=e.target.selectionStart;
  const target=k;S.s='loading';S.v='';const lb=document.querySelector('.lpb');
  const html=`<div class="lpb">${skeleton()}</div>`;
  if(lb)lb.outerHTML=html;else document.querySelector('.help').insertAdjacentHTML('afterend',html);
  deb=setTimeout(()=>{const keep=S.msg;setKind(target);S.msg=keep;render();const ta=document.getElementById('ta');ta.focus();ta.setSelectionRange(pos,pos);},1100);
});
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.dataset.k){S[t.dataset.k]=t.dataset.v;if(t.dataset.k==='s'){S.v='';S.msg=null;}S.removed=false;S.detail=false;render();return;}
  if(t.dataset.t){S[t.dataset.t]=!S[t.dataset.t];render();return;}
  const a=t.dataset.act;
  if(a==='remove'){S.removed=true;render();return;}
  if(a==='undo'){S.removed=false;render();return;}
  if(a==='detail'){S.detail=!S.detail;render();return;}
  if(a==='next'){S.step='confirm';render();return;}
  if(a==='back'){S.step='compose';render();return;}
  if(a==='edit'){const ta=document.getElementById('ta');const m=ta.value.match(/https?:\/\/[^\s<>"']+/i);ta.focus();if(m){ta.setSelectionRange(m.index,m.index+m[0].length);}toast('Edit link: the link is selected in the box. Paste a new one to replace it.');return;}
  if(a==='retry'){const k=kind(),keep=S.msg;S.s='loading';S.v='';render();toast('Mock: Try again calls social.resolveLinkPreview again.');setTimeout(()=>{setKind(k);S.msg=keep;render();},1100);return;}
  if(t.dataset.dest){toast('Mock only. Would open: '+t.dataset.dest);}
});
if(S.s==='none')S.s='private';
render();
})();
