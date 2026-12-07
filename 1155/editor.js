/* 2–5. Editor save status (A text / B pill), close behavior, Draft restored, existing campaigns Hold vs Block */
(function(){
const I = FCI;
const gi = (s, sz)=>`<span class="gi" style="display:inline-flex;width:${sz||16}px;height:${sz||16}px">${s}</span>`;

/* ---------- save status indicator ---------- */
function status(variant, state){
  if(state==='none') return '';
  const pill = variant==='B' ? ' pill' : '';
  if(state==='saving') return `<span class="ss${pill} newflag"><span class="spin"></span>Saving…</span>`;
  if(state==='saved') return `<span class="ss${pill} ok newflag">${gi(I.cloudDone)}Saved · 2 min ago</span>`;
  if(state==='retry') return `<span class="ss${pill} warn newflag">${gi(I.cloudOff)}<span>Not saved — retrying<span class="sub2">Your work is kept on this device</span></span></span>`;
  return '';
}

/* ---------- surfaces ---------- */
const field = (label, value, ph)=>`<div class="tf"><label>${label}</label><input value="${value||''}" placeholder="${ph||''}" readonly></div>`;

function contentBlock(o){
  const body = o.emptyBody
    ? (o.mc ? `<p class="muted">Hello *|FNAME|*</p>` : `<p class="muted">Write your email…</p>`)
    : `<p>Hi *|FNAME|*,</p><p>Here's a short look at markets this month, what it means for your plan, and a reminder about the RRSP contribution deadline.</p><p>As always, reply to this email if you'd like to talk anything through.</p><p>Jane Advisor<br>Your Firm Name</p><p>Markets can be noisy from month to month. What matters more is staying on track with the plan we built together, and small, steady steps tend to add up over time.</p><p>If anything in this update raises a question, just reply and we'll find a time to talk.</p>`;
  return `<div class="sec-t">Email Content</div>
  <div class="emailbox">
    <div class="etoolbar">
      <button class="btn c sm">✦ Create with AI</button>
      <button class="btn o sm">🖼 Create image with AI</button>
      <button class="btn o sm">Insert template</button>
    </div>
    <div class="ehead">Your Firm Name</div>
    <div class="ebody">${body}</div>
    <div class="efoot">Jane Advisor · Your Firm Name · 123 Example Street<br>[PLACEHOLDER: existing unsubscribe and compliance footer wording, unchanged]</div>
  </div>`;
}

function surfaceShell(o){
  // o: {title, surface:'sesDialog'|'editor'|'mc', statusHtml, notices, closeHandler, actions}
  return `<div class="fsdlg">
    <div class="dtitle">${o.title}</div>
    <div class="dbody">
      ${o.notices||''}
      ${field('Campaign Name', o.name)}
      ${field('Subject', o.subject)}
      <div class="two">${field('From Name','Jane Advisor')}${field('From Email','jane.advisor@example.com')}</div>
      ${o.mc ? field('Audience','Newsletter (248 contacts)') : field('Send to List','Newsletter (248 subscribers)')}
      ${contentBlock(o)}
    </div>
    <div class="dactions between">
      <div class="grp-l">${o.statusHtml||''}</div>
      <div class="grp-r">${o.actions}</div>
    </div>
  </div>`;
}

const closeAttr = (mode)=>`onclick="tryClose('${mode}')"`;
window.tryClose = function(mode){
  if(mode==='saved'){ toast('Kept in Drafts as Auto-saved.'); }
  else if(mode==='unsaved'){ openDlg(closeWarnDlg()); }
  else { toast('Closed.'); }
};
window.closeWarnDlg = ()=>`<div class="dlg" role="dialog" aria-modal="true"><div class="dc" style="padding-top:20px;color:#2C3E50">Your latest changes aren't saved yet. Close anyway?</div><div class="da"><button class="btn t" onclick="closeDlg()">Keep editing</button><button class="btn t" onclick="closeDlg()">Close anyway</button></div></div>`;

function actionsFor(surface){
  if(surface==='sesDialog') return `<button class="btn grey" ${closeAttr('saved')}>Cancel</button><button class="btn c">Create</button>`;
  if(surface==='mc') return `<button class="btn grey" ${closeAttr('saved')}>Cancel</button><button class="btn c">Save to pipeline</button>`;
  return `<button class="btn grey" ${closeAttr('saved')}>Cancel</button>
    <button class="btn o">Save Draft</button>
    <button class="btn o">⚗ Send Test</button>
    <button class="btn o">✉ Send Approval Email</button>
    <button class="btn grad">➤ Send Now</button>`;
}
function titleFor(surface, edit){
  if(surface==='mc') return edit ? 'Edit Mailchimp Campaign' : 'Create Mailchimp Campaign';
  if(surface==='editor') return edit ? 'Edit Campaign' : 'Create New Campaign';
  return 'Create New Campaign';
}

/* status scenes: s = st-<variant>-<surface>-<state> */
['a','b'].forEach(v=>{
  ['sesDialog','editor','mc'].forEach(sf=>{
    ['none','saving','saved','retry'].forEach(stt=>{
      scene(`st-${v}-${sf}-${stt}`, ()=>{
        const empty = stt==='none';
        const acts = actionsFor(sf).replace(closeAttr('saved'), closeAttr(stt==='saved'||stt==='none' ? 'saved' : 'unsaved'));
        return surfaceShell({
          title:titleFor(sf), surface:sf, mc: sf==='mc',
          name: empty ? '' : 'December market update',
          subject: empty ? '' : 'Your December market update',
          emptyBody: empty,
          statusHtml: status(v.toUpperCase(), stt),
          actions: acts
        });
      });
    });
  });
});

/* 3. close behavior */
scene('close-saved', ({phone})=>{
  const inner = phone
    ? `<div class="lh"><h2>Campaigns</h2><button class="btn c"><span class="ic">＋</span> Create Campaign</button></div><div class="cards">
       <div class="card"><div class="t">December market update</div><div class="cap">Your December market update</div><div class="meta"><span class="chip auto">${gi(I.cloudDone,14)}Auto-saved</span><span class="muted" style="font-size:12.5px">Edited just now</span></div><div class="rowact"><button class="btn o sm">Resume</button><button class="btn danger t sm">Discard</button></div></div>
       <div class="card"><div class="t">November market update</div><div class="meta"><span class="chip sent">sent</span></div></div></div>`
    : listMini(false).replace('Edited 1 min ago','Edited just now');
  return shell(inner, 'ses') + `<div class="toast">Kept in Drafts as Auto-saved.<button class="tx">DISMISS</button></div>`;
});
scene('close-unsaved', ()=> surfaceShell({title:'Create New Campaign', name:'December market update', subject:'Your December market update',
  statusHtml: status('A','retry'), actions: actionsFor('sesDialog').replace(closeAttr('saved'), closeAttr('unsaved'))}) + `<div class="scrim">${closeWarnDlg()}</div>`);
scene('close-saving', ()=> surfaceShell({title:'Edit Campaign', name:'December market update', subject:'Your December market update',
  statusHtml: status('A','saving'), actions: actionsFor('editor').replace(closeAttr('saved'), closeAttr('unsaved'))}) + `<div class="scrim">${closeWarnDlg()}</div>`);

/* provider switch toast, shown in the new hub's Campaigns list */
const listMini = (mc)=> mc
  ? `<div class="lh"><h2>Mailchimp Campaigns</h2><div style="display:flex;gap:8px"><button class="btn o">↻ Refresh</button><button class="btn c">Create Campaign</button></div></div>
     <div class="paper tw"><table class="ct" style="min-width:700px"><thead><tr><th>Title</th><th>Status</th><th>Send time</th><th class="r">Actions</th></tr></thead><tbody>
     <tr><td>December market update</td><td><span class="chip auto">${gi(I.cloudDone,14)}Auto-saved</span></td><td>Edited 1 min ago</td><td class="r actcell"><div class="acts nw"><button class="btn o sm">Resume</button><button class="btn danger t sm">Discard</button></div></td></tr>
     <tr><td>November market update<span class="cap">Your November market update</span></td><td><span class="chip sent">Sent</span></td><td>Nov 28, 2026, 08:30 AM</td><td class="r"><div class="acts"><button class="ib">${I.eye}</button></div></td></tr>
     </tbody></table></div>`
  : `<div class="lh"><h2>Campaigns</h2><button class="btn c"><span class="ic">＋</span> Create Campaign</button></div>
     <div class="paper tw"><table class="ct" style="min-width:700px"><thead><tr><th>Name</th><th>Subject</th><th>Status</th><th>Created</th><th class="r">Actions</th></tr></thead><tbody>
     <tr><td>December market update</td><td>Your December market update</td><td><span class="chip auto">${gi(I.cloudDone,14)}Auto-saved</span></td><td>Edited 1 min ago</td><td class="r actcell"><div class="acts nw"><button class="btn o sm">Resume</button><button class="btn danger t sm">Discard</button></div></td></tr>
     <tr><td>November market update<span class="cap">List: Newsletter · 245 subscribers</span></td><td>Your November market update</td><td><span class="chip sent">sent</span></td><td>Nov 28, 2026, 08:30 AM</td><td class="r"><div class="acts"><button class="ib">${I.eye}</button></div></td></tr>
     </tbody></table></div>`;

scene('switch-toast', ({phone, p})=>{
  const mc = p.get('to')==='mc';
  const inner = phone
    ? `<div class="lh"><h2>${mc?'Mailchimp Campaigns':'Campaigns'}</h2><button class="btn c"><span class="ic">＋</span> Create Campaign</button></div><div class="cards">
       <div class="card"><div class="t">December market update</div><div class="cap">Your December market update</div><div class="meta"><span class="chip auto">${gi(I.cloudDone,14)}Auto-saved</span><span class="muted" style="font-size:12.5px">Edited 1 min ago</span></div><div class="rowact"><button class="btn o sm">Resume</button><button class="btn danger t sm">Discard</button></div></div>
       <div class="card"><div class="t">November market update</div><div class="meta"><span class="chip sent">sent</span></div></div></div>`
    : listMini(mc);
  return shell(inner, mc?'mc':'ses') + `<div class="toast">Your unsaved campaign was kept in Drafts.<button class="tx">DISMISS</button></div>`;
});

/* 4. Draft restored notice */
const restoredNotice = ()=>`<div class="alert info newflag" role="status"><span class="ai">${gi(I.history,20)}</span><span><b>Draft restored</b> · last edited Dec 7, 1:40 PM</span><button class="ax" aria-label="Dismiss" onclick="this.closest('.alert').remove()">×</button></div>`;
scene('restored', ({p})=>{
  const sf = p.get('sf') || 'sesDialog';
  return surfaceShell({title:titleFor(sf), mc: sf==='mc', name:'December market update', subject:'Your December market update',
    notices: restoredNotice(), statusHtml: status('A','saved'), actions: actionsFor(sf)});
});

/* 5. Existing (scheduled) campaigns: Hold vs Block */
const holdPrompt = ()=>`<div class="scrim"><div class="dlg" role="dialog" aria-modal="true"><div class="dc" style="padding-top:20px;color:#2C3E50">You have unsaved changes from Dec 7, 1:40 PM.</div><div class="da"><button class="btn danger t">Discard</button><button class="btn c">Restore</button></div></div></div>`;
scene('hold', ({p})=>{
  const done = p.get('after');
  const notices = done==='restore'
    ? restoredNotice()
    : (done==='discard' ? `<div class="alert grey">Held changes discarded. You're editing the saved version.</div>` : '');
  return surfaceShell({title:'Edit Campaign', name:'Year-end tax planning', subject:'Year-end tax planning checklist',
    notices, statusHtml: done==='restore' ? status('A','saved') : '', actions: actionsFor('editor').replace('>Save Draft<','>Save<')})
    + (done ? '' : holdPrompt());
});
const blockNote = ()=>`<div class="alert warn newflag" role="note"><span class="ai">ⓘ</span><span>This campaign is scheduled. Changes aren't auto-saved; click Save to update it.</span></div>`;
scene('block', ()=> surfaceShell({title:'Edit Campaign', name:'Year-end tax planning', subject:'Year-end tax planning checklist',
  notices: blockNote(), statusHtml: '', actions: actionsFor('editor').replace('>Save Draft<','>Save<')}));
})();
