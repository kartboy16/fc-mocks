(function(){
const OPT=document.body.dataset.opt; // 'a' | 'b'
const NAMES={a:'A. Picker of your saved addresses',b:'B. Text box with a note and inline check'};
const FILES={a:'a-picker.html',b:'b-textbox-note.html'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SETTINGS='Email Campaigns › Settings tab › Compliance Settings › Compliance Email';
const BASE={cs:['compliance@example.com'],st:['jane@example.com','office@example.com'],ac:['jane.advisor@example.com'],stored:''};
const SC={
 default:Object.assign({},BASE),
 several:Object.assign({},BASE,{cs:['compliance@example.com','review@example.com']}),
 one:{cs:['jane@example.com'],st:['jane@example.com'],ac:['jane@example.com'],stored:''},
 empty:{cs:[],st:['office@example.com'],ac:['jane@example.com'],stored:''},
 outside:Object.assign({},BASE,{stored:'officer@example.net'}),
 confirm:Object.assign({},BASE)
};
const STATES=[['default','Default'],['several','Several addresses'],['one','Only one'],['empty','None saved'],['outside','Typed outside address'],['confirm','Confirm / summary']];
const GROUPS=[['cs','Compliance Email','from Settings, the default'],['st','Send-to addresses','set on your account'],['ac','Account email','the address you sign in with']];
const qs=new URLSearchParams(location.search);
const S={s:qs.get('s')||'default',surf:qs.get('surf')||'create',phone:qs.get('phone')==='1',today:qs.get('today')==='1',nonew:qs.get('nonew')==='1',menu:false,confirm:false,sent:false,sel:null,typed:null};
if(!SC[S.s])S.s='default';
function sc(){return SC[S.s];}
function allowed(){const c=sc(),seen={},out=[];GROUPS.forEach(([k])=>c[k].forEach(a=>{a=a.toLowerCase();if(seen[a]){seen[a].also.push(k);return;}seen[a]={addr:a,src:k,also:[]};out.push(seen[a]);}));return out;}
function isEmail(e){return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(e);}
function split(t){return String(t||'').split(/[,;\n]+/).map(x=>x.trim().toLowerCase()).filter(Boolean);}
function resolve(raw){
  const al=new Set(allowed().map(x=>x.addr)),en=split(raw);
  const invalid=en.filter(e=>!isEmail(e)),valid=en.filter(isEmail);
  const kept=[...new Set(valid.filter(e=>al.has(e)))],dropped=valid.filter(e=>!al.has(e));
  return {to:(kept.length?kept:sc().cs),kept,dropped,invalid,fallback:!kept.length};
}
function init(){
  const c=sc();
  S.menu=S.s==='several'&&OPT==='a';S.confirm=false;S.sent=false;
  if(c.stored){const r=resolve(c.stored);S.sel=r.kept.length?r.kept:c.cs.slice();}else S.sel=c.cs.slice();
  S.typed=c.stored||c.cs.join(', ');
  if(S.s==='confirm'&&S.surf==='mc')S.confirm=true;
}
const SRC={cs:'Compliance Email',st:'Send-to',ac:'Account'};
const NEW=(h,tag)=>S.today?h:`<div class="new"><span class="newtag">${tag||'NEW'}</span>${h}</div>`;
const setLink=(label)=>`<button class="lk2" data-dest="${esc(SETTINGS)}">${label||'Change in Settings'}</button>`;

/* ---------- the field itself ---------- */
function goesLine(to,where){
  const mc=S.surf==='mc';
  if(!to.length) return `<div class="goes skip"><span class="gi">✉</span><div>${mc?'Choose an address to send the compliance copy.':'<b>No compliance copy will be sent</b> until you choose an address or save a Compliance Email in Settings.'}</div></div>`;
  const srcs=to.map(a=>{const f=allowed().find(x=>x.addr===a);return f?SRC[f.src]:'';});
  return `<div class="goes"><span class="gi">✉</span><div>Compliance copy goes to <b>${to.map(esc).join(', ')}</b>${where===false?'':` <span class="m" style="color:rgba(0,0,0,.6)">(${[...new Set(srcs)].join(', ')})</span>`}</div></div>`;
}
function fieldA(small){
  const c=sc(),al=allowed(),sz=small?' sm':'';
  const lbl=S.surf==='mc'?'Compliance email':'Compliance Email';
  let h='';
  if(S.s==='empty') h+=`<div class="alert info"><span class="ai">i</span><div class="am"><b>No Compliance Email saved yet.</b> Save one in Settings and it becomes the default here. Until then, choose one of your own addresses below.<div class="acts">${setLink('Add one in Settings')}</div></div></div>`;
  if(c.stored&&!al.some(x=>x.addr===c.stored)) h+=`<div class="alert warn"><span class="ai">!</span><div class="am">This campaign was saved with <b>${esc(c.stored)}</b>, which isn't one of your saved addresses, so it can't get the compliance copy. We've switched it to <b>${esc(c.cs.join(', '))}</b>. To use ${esc(c.stored)}, save it as your Compliance Email first.<div class="acts">${setLink('Change in Settings')}</div></div></div>`;
  if(al.length===1){
    h+=`<div class="tf${sz} ro"><label>${lbl}</label><div class="v">${esc(al[0].addr)}</div><span class="lk" title="Your only saved address">🔒</span></div>`;
    h+=`<div class="help">This is your only saved address. ${setLink()}</div>`;
    return h;
  }
  const chips=S.sel.length?S.sel.map(a=>`<span class="chip">${esc(a)}</span>`).join(''):`<span style="color:rgba(0,0,0,.45)">Choose an address</span>`;
  h+=`<div style="position:relative"><div class="tf${sz} sel${S.menu?' focus':''}" data-act="menu" role="button" aria-haspopup="listbox"><label>${lbl}</label><div class="v">${chips}</div></div>`;
  if(S.menu){
    h+='<div class="menu" role="listbox" aria-multiselectable="true">';
    GROUPS.forEach(([k,name,sub])=>{
      const items=al.filter(x=>x.src===k);
      h+=`<div class="sh">${name}<small>${sub}</small></div>`;
      if(!items.length){h+=`<div class="mi" style="cursor:default;color:rgba(0,0,0,.45);font-size:13.5px;padding-left:44px">${k==='cs'?'None saved':'None'}</div>`;return;}
      items.forEach(x=>{const on=S.sel.includes(x.addr);h+=`<div class="mi${on?' sel':''}" data-addr="${esc(x.addr)}" role="option" aria-selected="${on}"><span class="cb"><i class="${on?'on':''}">${on?'✓':''}</i></span><span class="ad">${esc(x.addr)}</span>${x.also.map(a=>`<span class="src">also ${SRC[a]}</span>`).join(' ')}</div>`;});
    });
    h+=`<div class="dv"></div><div class="mi lnk" data-dest="${esc(SETTINGS)}">＋ Add or change an address in Settings ↗</div></div>`;
  }
  h+=`</div><div class="help">Only your saved addresses can get the compliance copy. ${setLink()}</div>`;
  return h;
}
function fieldB(small){
  const c=sc(),al=allowed(),sz=small?' sm':'';
  const lbl=S.surf==='mc'?'Compliance email':'Compliance Email';
  const r=resolve(S.typed);
  let cls='',help='';
  if(S.today){help=S.surf==='mc'?'Recipient for the next compliance review email':'';}
  else if(r.invalid.length){cls=' warn';help=`<span class="help warn" style="margin:0;color:#d32f2f">"${esc(r.invalid[0])}" isn't an email address.</span>`;}
  else if(!split(S.typed).length){help=c.cs.length?`<span class="help warn" style="margin:0">Empty: the copy goes to your Compliance Email, <b>${esc(c.cs.join(', '))}</b>.</span>`:`<span class="help warn" style="margin:0">Type one of your saved addresses, or ${setLink('add a Compliance Email in Settings')}.</span>`;}
  else if(r.dropped.length){
    cls=' warn';
    const who=r.dropped.map(esc).join(', ');
    if(r.kept.length) help=`<span class="help warn" style="margin:0">⚠ <b>${who}</b> isn't one of your saved addresses and will be skipped. The copy goes to <b>${r.kept.map(esc).join(', ')}</b>.</span>`;
    else if(c.cs.length) help=`<span class="help warn" style="margin:0">⚠ <b>${who}</b> isn't one of your saved addresses. The copy will go to <b>${esc(c.cs.join(', '))}</b> instead. <button class="lk2 wa" data-act="usecs">Use ${esc(c.cs[0])}</button> · ${setLink()}</span>`;
    else help=`<span class="help warn" style="margin:0">⚠ <b>${who}</b> isn't one of your saved addresses, and you have no Compliance Email saved, so ${S.surf==='mc'?'it can\'t be sent':'no copy will be sent'}. ${setLink('Add one in Settings')}</span>`;
  } else {cls=' ok';const f=al.find(x=>x.addr===r.kept[0]);help=`<span class="help ok" style="margin:0">✓ Saved address (${SRC[f.src]}${r.kept.length>1?' and others':''})</span>`;}
  let h='';
  if(!S.today) h+=`<div class="alert info" style="margin-top:4px"><span class="ai">i</span><div class="am">Compliance copies only go to your saved addresses: your Compliance Email, your send-to addresses and your account email. Anything else is replaced. ${setLink()}${S.s==='several'||S.s==='empty'||S.s==='one'?`<div class="acts" style="gap:6px">${al.map(x=>`<button class="chip o" style="cursor:pointer;font:inherit;font-size:12.5px" data-fill="${esc(x.addr)}" title="Use this address">${esc(x.addr)}</button>`).join('')}</div>`:''}</div></div>`;
  h+=`<div class="tf${sz}${cls}"><label>${lbl}</label><input id="tb" type="email" value="${esc(S.typed)}" aria-label="${lbl}"></div>`;
  h+=`<div class="help" id="tbhelp">${help}</div>`;
  return h;
}
function curTo(){
  if(S.today) return split(S.typed);
  if(OPT==='a') return S.sel;
  const r=resolve(S.typed);return r.invalid.length?[]:r.to;
}
/* ---------- surfaces ---------- */
function createSurface(){
  const c=sc(),edit=!!c.stored;
  const sendOk=!S.today&&!curTo().length;
  let comp=`<div class="cmpbox"><span class="cb" data-act="noop"><i class="on">✓</i>Send copy to compliance?</span>
   <div class="cmpgrid"><div class="c1"><div class="tf sm"><label>Compliance Officer Name</label><div class="v">Pat Reviewer</div></div></div>
   <div class="c2">${S.today?`<div class="tf sm"><label>Compliance Email</label><input id="tb" type="email" value="${esc(S.typed)}"></div>`:(OPT==='a'?NEW(fieldA(true),'NEW: picker'):NEW(fieldB(true),'NEW: note + check'))}</div></div>
   ${S.today?'':NEW(goesLine(curTo()),'NEW: summary')}</div>`;
  let h=`<div class="fsd"><div class="dt">${edit?'Edit Campaign':'Create New Campaign'}</div><div class="dc">
   <div class="tf"><label>Campaign Name *</label><div class="v">December market update</div></div>
   <div class="tf"><label>Subject *</label><div class="v">Your December market update</div></div>
   <div class="row2"><div class="tf"><label>From Name</label><div class="v">Jane Advisor</div></div><div class="tf"><label>From Email *</label><div class="v">jane@example.com</div></div></div>
   <div class="tf sel"><label>Send to List</label><div class="v">All subscribers (248 contacts)</div></div>
   <div class="tf sel"><label>Send to Tags</label><div class="v"><span style="color:rgba(0,0,0,.45)"> </span></div></div>
   <div class="help" style="margin-top:-4px">Choose a list or one or more tags to send to.</div>
   ${comp}
   <div style="margin-top:18px;border:1px dashed rgba(0,0,0,.2);border-radius:6px;padding:28px;text-align:center;color:rgba(0,0,0,.45);font-size:13px">Email content editor (unchanged)</div>
  </div><div class="da">${S.s==='confirm'&&!S.today?NEW(goesLine(curTo()),'NEW: footer summary'):''}
   <button class="btn gy" data-dest="close">Cancel</button><button class="btn ol" data-act="save">Save Draft</button><button class="btn ol" data-dest="send test">Send Test</button><button class="btn gr" data-act="sendnow"${sendOk?' disabled':''}>Send Now</button></div></div>`;
  if(S.confirm){
    h+=`<div class="scrim" style="align-items:center"><div class="dlg xs"><div class="dt">Confirm compliance approval</div><div class="dc"><p style="margin:0 0 10px;color:rgba(0,0,0,.6);font-size:14px">This campaign must be approved by your compliance officer before sending. Confirm that you have received approval, then type <strong>APPROVED</strong> below to continue.</p>
     ${S.today?'':NEW(goesLine(curTo(),false),'NEW')}
     <div class="tf sm" style="margin-top:14px"><label>Type APPROVED</label><div class="v" style="color:rgba(0,0,0,.4)">APPROVED</div></div></div>
     <div class="da"><button class="btn" data-act="cancelc">Cancel</button><button class="btn ct" data-act="dosend">Confirm and send</button></div></div></div>`;
  }
  return h;
}
function mcSurface(){
  const c=sc(),to=curTo();
  const hist=c.stored?[['Dec 3, 2026, 10:14 AM',c.stored,'Initial']]:[['Dec 8, 2026, 09:42 AM',(c.cs[0]||c.ac[0]),'Initial']];
  const canSend=S.today?!!split(S.typed).length:!!to.length;
  let h=`<div><div class="appbar"><span class="lg"></span>Your Firm Name</div><div class="page"><div class="h4">Email Campaigns</div>
   <div class="tabs"><span class="on">Campaigns</span><span>Audiences</span><span>Reports</span><span>Settings</span></div>
   <div class="paper">${['Your December market update','Year-end planning checklist','November market recap'].map((t,i)=>`<div class="listrow"><div><div class="t">${t}</div><div class="m">${['Scheduled Dec 12, 9:00 AM','Draft','Sent Nov 28'][i]}</div></div><span class="chip o">Compliance</span></div>`).join('')}</div></div></div>
   <div class="scrim"><div class="dlg"><div class="dt">Compliance email</div><div class="dc">
   <div style="color:rgba(0,0,0,.6);font-size:14px;margin-bottom:14px">Your December market update</div>
   ${S.sent?`<div class="snack">Compliance copy sent to ${esc((S.today?resolve(S.typed).to:to).join(', '))}</div>`:''}
   <div style="margin-bottom:18px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px"><span class="chip o info">Sent</span><span style="color:rgba(0,0,0,.6);font-size:14px">Last sent ${c.stored?'7d':'2d'} ago</span></div><div style="color:rgba(0,0,0,.6);font-size:14px">Officer: Pat Reviewer</div></div>
   <div class="secl">Next send to</div>
   ${S.today?`<div class="tf sm"><label>Compliance email</label><input id="tb" type="email" value="${esc(S.typed)}"></div><div class="help">Recipient for the next compliance review email</div>`:(OPT==='a'?NEW(fieldA(true),'NEW: picker'):NEW(fieldB(true),'NEW: note + check'))}
   ${S.today?'':NEW(goesLine(to),'NEW: summary')}
   <div class="secl" style="margin-top:20px">Send history</div>
   ${hist.map(x=>`<div class="hist"><div><div>${x[0]}</div><div class="m">${esc(x[1])}</div></div><span class="chip o">${x[2]}</span></div>`).join('')}
   </div><div class="da"><button class="btn" data-dest="close">Close</button><button class="btn ct" data-act="resend"${canSend?'':' disabled'}>➤ Resend now</button></div></div></div>`;
  if(S.confirm){
    const shown=S.today?split(S.typed):to;
    const r=resolve(S.typed);
    h+=`<div class="scrim" style="background:rgba(0,0,0,.3);z-index:40;align-items:center"><div class="dlg xs"><div class="dt">Resend compliance email?</div><div class="dc"><p style="margin:0;color:rgba(0,0,0,.6);font-size:14px">Send the compliance review email now to <strong>${esc(shown.join(', ')||'configured recipient')}</strong>?</p>
     ${!S.today&&OPT==='b'&&r.dropped.length?NEW(`<div class="alert warn" style="margin-top:10px"><span class="ai">!</span><div class="am">You typed ${esc(r.dropped.join(', '))}, which isn't one of your saved addresses, so it won't get this copy.</div></div>`,'NEW'):''}
     ${S.today&&r.dropped.length?`<div class="alert err" style="margin-top:10px"><span class="ai">!</span><div class="am"><b>Today's bug:</b> this says ${esc(shown.join(', '))}, but since PR #1227 the server sends to ${esc(r.to.join(', '))}.</div></div>`:''}
     </div><div class="da"><button class="btn" data-act="cancelc">Cancel</button><button class="btn ct" data-act="dosend">Send</button></div></div></div>`;
  }
  return h;
}
/* ---------- notes ---------- */
function note(){
  const c=sc(),al=allowed();
  const N={
   default:`Default: the advisor's <code>advisorPreferences.complianceEmail</code> is pre-selected, as today. Allowed list = Compliance Email + send-to (<code>sendToEmails</code>) + account emails, de-duplicated, from a new read-only method.`,
   several:`Several addresses: ${al.length} saved addresses in three groups. ${OPT==='a'?'Multi-select, because the server keeps every own address in a comma list. An address in more than one group shows once with an "also" tag.':'The saved addresses show as chips in the note. Clicking one fills the box.'}`,
   one:`Only one: every source is the same address (jane@example.com), so ${OPT==='a'?'the field is read-only with a lock. There is nothing to choose.':'the note lists the one address and the box is checked against it.'}`,
   empty:`None saved: no Compliance Email in Settings. The send-to and account emails are still allowed, so nothing is pre-selected. SES skips the copy if nothing is chosen (as today); Mailchimp's server would fall back to the system default, but the UI blocks Send instead (open question).`,
   outside:`Typed outside address: a campaign saved before PR #1227 with officer@example.net. The server now sends to ${esc(c.cs.join(', '))}. ${OPT==='a'?'A switches the selection and says why once.':'B keeps the text and warns inline; one click swaps it.'}`,
   confirm:`Confirm / summary: the "goes to" line is the same everywhere: under the field, ${S.surf==='create'?'in the dialog footer and in the existing "Confirm compliance approval" dialog (its copy is unchanged).':'and in the existing resend confirm, which today shows the typed address. The success snackbar already shows the real address from the server.'}`
  };
  const today=S.today?`<b>Show today:</b> staging after PR #1227. The box accepts anything, and nothing says the server will replace an outside address. ${S.s==='outside'&&S.surf==='mc'?'Click Resend now to see the confirm show the wrong address.':''}<br>`:'';
  return `<div class="note">${today}${N[S.s]} "Change in Settings" opens <i>${esc(SETTINGS)}</i> (SES: <code>SESSettings.jsx</code>, Mailchimp: <code>MailchimpSettings.jsx</code>) in a new tab. Purple dashed outlines mark new UI. Fixtures are generic. No compliance copy was written.</div>`;
}
function bar(){
  const other=OPT==='a'?'b':'a';
  return `<a href="index.html">← #1225 hub</a><b>${NAMES[OPT]}</b>
   <span class="grp"><span class="lbl">State</span>${STATES.map(([k,l])=>`<button data-k="s" data-v="${k}" class="${S.s===k?'on':''}">${l}</button>`).join('')}</span>
   <span class="grp"><span class="lbl">Surface</span><button data-k="surf" data-v="create" class="${S.surf==='create'?'on':''}">Create campaign</button><button data-k="surf" data-v="mc" class="${S.surf==='mc'?'on':''}">Mailchimp compliance dialog</button></span>
   <span class="grp"><button data-t="phone" class="${S.phone?'on':''}">390 phone</button><button data-t="today" class="bug ${S.today?'on':''}">Show today</button><button data-t="nonew" class="${S.nonew?'':'on'}">Mark new</button></span>
   <span class="sp"></span><a href="${FILES[other]}?s=${S.s}&surf=${S.surf}">Option ${other.toUpperCase()} →</a>`;
}
function render(){
  document.getElementById('bar').innerHTML=bar();
  document.body.classList.toggle('nonew',S.nonew);
  const d=document.getElementById('dev');d.className=S.phone?'phone':(innerWidth<560?'narrow':'');
  d.innerHTML=`<div class="surf">${S.surf==='mc'?mcSurface():createSurface()}</div>`;document.getElementById('notes').innerHTML=note();
  const u=new URL(location);u.searchParams.set('s',S.s);u.searchParams.set('surf',S.surf);['phone','today'].forEach(k=>S[k]?u.searchParams.set(k,'1'):u.searchParams.delete(k));history.replaceState(null,'',u);
}
function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600);}
document.addEventListener('input',e=>{
  if(e.target.id!=='tb')return;S.typed=e.target.value;const pos=e.target.selectionStart;S.sent=false;render();
  const t=document.getElementById('tb');if(t){t.focus();t.setSelectionRange(pos,pos);}
});
document.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-act],[data-addr],[data-dest]');
  if(!t){if(S.menu){S.menu=false;render();}return;}
  if(t.dataset.k){S[t.dataset.k]=t.dataset.v;init();render();return;}
  if(t.dataset.t){S[t.dataset.t]=!S[t.dataset.t];if(t.dataset.t==='today')init();render();return;}
  if(t.dataset.addr){const a=t.dataset.addr;S.sel=S.sel.includes(a)?S.sel.filter(x=>x!==a):[...S.sel,a];render();return;}
  if(t.dataset.fill){S.typed=t.dataset.fill;render();return;}
  if(t.dataset.dest){if(t.dataset.dest===SETTINGS)toast('Mock only. Opens '+SETTINGS+' in a new tab; this list refreshes when you come back.');else toast('Mock only: '+t.dataset.dest);return;}
  const a=t.dataset.act;
  if(a==='menu'){S.menu=!S.menu;render();return;}
  if(a==='usecs'){S.typed=sc().cs[0];render();return;}
  if(a==='resend'||a==='sendnow'){S.confirm=true;S.sent=false;render();return;}
  if(a==='cancelc'){S.confirm=false;render();return;}
  if(a==='dosend'){S.confirm=false;if(S.surf==='mc'){S.sent=true;render();}else{render();toast('Mock: campaign sent. Compliance copy to '+(S.today?resolve(S.typed).to:curTo()).join(', '));}return;}
  if(a==='save'){if(!S.today&&!curTo().length){toast('Choose a compliance address, or add a Compliance Email in Settings.');return;}toast('Mock: draft saved. Compliance copy to '+(S.today?resolve(S.typed).to:curTo()).join(', '));return;}
  if(S.menu&&!t.closest('.menu')){S.menu=false;render();}
});
init();render();
})();
