/* 1. Drafts list "Auto-saved" rows — Option A (Status-column tag) and Option B (tag under the subject) */
(function(){
const I = FCI;
const svg = (s)=>`<span class="gi" style="display:inline-flex;width:14px;height:14px">${s}</span>`;

/* rows, newest edited first (Auto-saved and real drafts interleaved by last edited) */
const ROWS = [
  {kind:'auto', name:'Untitled', subject:'—', edited:'Edited 5 min ago'},
  {kind:'draft', name:'December market update', subject:'Your December market update', status:'draft', list:'List: Newsletter · 248 subscribers', created:'Dec 7, 2026, 12:10 PM'},
  {kind:'auto', name:'Q1 RRSP reminder', subject:'Don\'t miss the RRSP deadline', edited:'Edited 32 min ago'},
  {kind:'sched', name:'Year-end tax planning', subject:'Year-end tax planning checklist', status:'scheduled', list:'List: Clients · 312 subscribers', created:'Dec 5, 2026, 09:15 AM', sched:'Scheduled for Dec 15, 2026, 9:00 AM'},
  {kind:'auto', name:'Holiday office hours', subject:'Our holiday office hours', edited:'Edited 3 hours ago'},
  {kind:'sent', name:'November market update', subject:'Your November market update', status:'sent', list:'List: Newsletter · 245 subscribers', created:'Nov 28, 2026, 08:30 AM', sent:243, opens:131, clicks:22},
];
const MCROWS = [
  {kind:'auto', name:'Untitled', subject:'', edited:'Edited 5 min ago'},
  {kind:'draft', name:'December market update', subject:'Your December market update', status:'Draft', created:'Dec 7, 2026, 12:10 PM'},
  {kind:'auto', name:'Q1 RRSP reminder', subject:'Don\'t miss the RRSP deadline', edited:'Edited 32 min ago'},
  {kind:'queued', name:'Year-end tax planning', subject:'Year-end tax planning checklist', status:'Queued', created:'Dec 6, 2026, 03:40 PM'},
  {kind:'auto', name:'Holiday office hours', subject:'Our holiday office hours', edited:'Edited 3 hours ago'},
  {kind:'sent', name:'November market update', subject:'Your November market update', status:'Sent', created:'Nov 28, 2026, 08:30 AM', opens:131, clicks:22},
];

const autoChip = ()=>`<span class="chip auto newflag">${svg(I.cloudDone)}Auto-saved</span>`;
const statusChip = (r)=>{
  if(r.status==='draft'||r.status==='Draft') return `<span class="chip def">${r.status==='draft'?'draft':'Draft'}</span>`;
  if(r.status==='scheduled') return `<span class="chip sched">scheduled</span>`;
  if(r.status==='Queued') return `<span class="chip warn-o">Queued</span>`;
  if(r.status==='sent'||r.status==='Sent') return `<span class="chip sent">${r.status}</span>`;
  return '';
};
const draftActions = ()=>`<div class="acts"><button class="ib" title="Edit">${I.edit}</button><button class="ib" title="Send test email">${I.science}</button><button class="ib p" title="Send / schedule">${I.send}</button><button class="ib" title="Duplicate campaign">${I.copy}</button><button class="ib e" title="Delete">${I.trash}</button></div>`;
const sentActions = ()=>`<div class="acts"><button class="ib" title="View campaign">${I.eye}</button><button class="ib" title="Duplicate campaign">${I.copy}</button><button class="ib e" title="Delete">${I.trash}</button></div>`;
const autoActions = (phone)=> phone
  ? `<button class="btn o sm" onclick="setHash({s:'editor-restored'})">Resume</button><button class="btn danger t sm" onclick="openDlg(discardDlg())">Discard</button>`
  : `<div class="acts nw" style="gap:10px"><button class="btn o sm newflag" onclick="setHash({s:'editor-restored'})">Resume</button><button class="btn danger t sm newflag" onclick="openDlg(discardDlg())">Discard</button></div>`;

function fttRow(r, opt){
  if(r.kind==='auto'){
    const discard = opt.discardOnRow ? ' data-discard="1"' : '';
    if(opt.variant==='A'){
      return `<tr class="auto-row"${discard}>
        <td><span class="nm${r.name==='Untitled'?' muted':''}">${r.name}</span></td>
        <td class="${r.subject==='—'?'muted':''}">${r.subject}</td>
        <td>${autoChip()}</td>
        <td class="muted">—</td><td class="muted">—</td><td class="muted">—</td>
        <td class="c muted">—</td><td class="c muted">—</td><td class="c muted">—</td>
        <td style="white-space:nowrap">${r.edited}</td>
        <td class="r actcell">${autoActions(false)}</td></tr>`;
    }
    return `<tr class="auto-row"${discard}>
      <td><span class="nm${r.name==='Untitled'?' muted':''}">${r.name}</span><div style="margin-top:5px">${autoChip()}</div><span class="cap">${r.edited}</span></td>
      <td class="${r.subject==='—'?'muted':''}">${r.subject}</td><td class="muted">—</td>
      <td class="muted">—</td><td class="muted">—</td><td class="muted">—</td>
      <td class="c muted">—</td><td class="c muted">—</td><td class="c muted">—</td>
      <td class="muted">—</td>
      <td class="r actcell">${autoActions(false)}</td></tr>`;
  }
  return `<tr>
    <td><span class="nm">${r.name}</span><span class="cap">${r.list}</span></td>
    <td>${r.subject}</td>
    <td>${statusChip(r)}${r.sched?`<span class="cap">${r.sched}</span>`:''}</td>
    <td><span class="chip ok-o">✓ OK</span></td>
    <td class="muted">—</td><td class="muted">—</td>
    <td class="c">${r.sent||0}</td><td class="c">${r.opens||0}</td><td class="c">${r.clicks||0}</td>
    <td>${r.created}</td>
    <td class="r">${r.kind==='sent'?sentActions():draftActions()}</td></tr>`;
}

function fttPhoneCard(r, opt){
  if(r.kind==='auto'){
    const subj = r.subject && r.subject!=='—' ? `<div class="cap">${r.subject}</div>` : '';
    if(opt.variant==='A'){
      return `<div class="card"><div class="t${r.name==='Untitled'?' muted':''}">${r.name}</div>${subj}
        <div class="meta">${autoChip()}<span class="muted" style="font-size:12.5px">${r.edited}</span></div>
        <div class="rowact">${autoActions(true)}</div></div>`;
    }
    return `<div class="card"><div class="t${r.name==='Untitled'?' muted':''}">${r.name}</div>${subj}
      <div class="meta">${autoChip()}</div><div class="cap">${r.edited}</div>
      <div class="rowact">${autoActions(true)}</div></div>`;
  }
  return `<div class="card"><div class="t">${r.name}</div><div class="cap">${r.subject}</div>
    <div class="meta">${statusChip(r)}<span class="muted" style="font-size:12.5px">${r.list}</span></div>
    <div class="rowact">${r.kind==='sent'?'<button class="btn t sm">View</button><button class="btn t sm">Duplicate</button>':'<button class="btn t sm">Edit</button><button class="btn t sm">Send test</button><button class="btn t sm">Send</button>'}</div></div>`;
}

function fttList(opt, phone){
  const head = `<div class="lh"><h2>Campaigns</h2><button class="btn c"><span class="ic">＋</span> Create Campaign</button></div>`;
  if(opt.empty){
    return head + `<div class="paper empty"><p>No campaigns yet. Create your first email campaign to get started.</p></div>`;
  }
  if(phone){
    return head + `<div class="cards">${ROWS.map(r=>fttPhoneCard(r,opt)).join('')}</div>`;
  }
  return head + `<div class="paper tw"><table class="ct"><colgroup><col style="width:15%"><col style="width:15%"><col style="width:11%"><col style="width:7%"><col style="width:9%"><col style="width:8%"><col style="width:5%"><col style="width:5%"><col style="width:5%"><col style="width:9%"><col style="width:11%"></colgroup><thead><tr>
    <th>Name</th><th>Subject</th><th>Status</th><th>Links</th><th>Compliance</th><th>Approval</th><th class="c">Sent</th><th class="c">Opens</th><th class="c">Clicks</th><th>Created</th><th class="r">Actions</th>
  </tr></thead><tbody>${ROWS.map(r=>fttRow(r,opt)).join('')}</tbody></table></div>`;
}

/* Mailchimp list */
function mcRow(r, opt){
  if(r.kind==='auto'){
    const sub = r.subject ? `<span class="cap">${r.subject}</span>` : '';
    const title = opt.variant==='A'
      ? `<span class="nm${r.name==='Untitled'?' muted':''}">${r.name}</span>${sub}`
      : `<span class="nm${r.name==='Untitled'?' muted':''}">${r.name}</span>${sub}<div style="margin-top:5px">${autoChip()}</div><span class="cap">${r.edited}</span>`;
    return `<tr>
      <td>${title}</td>
      <td>${opt.variant==='A'?autoChip():'<span class="muted">—</span>'}</td>
      <td class="muted">—</td><td class="muted">—</td>
      <td style="white-space:nowrap">${opt.variant==='A'?r.edited:'<span class="muted">—</span>'}</td>
      <td class="muted">—</td><td class="muted">—</td><td class="muted">—</td><td class="muted">—</td>
      <td class="r actcell">${autoActions(false)}</td></tr>`;
  }
  return `<tr>
    <td><span class="nm">${r.name}</span><span class="cap">${r.subject}</span></td>
    <td>${statusChip(r)}</td>
    <td class="muted">—</td><td class="muted">—</td>
    <td>${r.created}</td>
    <td>${r.opens||'—'}</td><td>${r.clicks||'—'}</td>
    <td class="muted">—</td><td class="muted">—</td>
    <td class="r"><div class="acts"><button class="ib" title="Edit">${I.edit}</button><button class="ib" title="Duplicate campaign">${I.copy}</button></div></td></tr>`;
}
function mcPhoneCard(r, opt){
  if(r.kind==='auto'){
    return `<div class="card"><div class="t${r.name==='Untitled'?' muted':''}">${r.name}</div>${r.subject?`<div class="cap">${r.subject}</div>`:''}
      ${opt.variant==='B' ? `<div class="meta">${autoChip()}</div><div class="cap">${r.edited}</div>` : `<div class="meta">${autoChip()}<span class="muted" style="font-size:12.5px">${r.edited}</span></div>`}
      <div class="rowact">${autoActions(true)}</div></div>`;
  }
  return `<div class="card"><div class="t">${r.name}</div><div class="cap">${r.subject}</div>
    <div class="meta">${statusChip(r)}<span class="muted" style="font-size:12.5px">${r.created}</span></div>
    <div class="rowact"><button class="btn t sm">Edit</button><button class="btn t sm">Duplicate</button></div></div>`;
}
const filters = ()=>`<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:16px">${[['All','9'],['Queued','1'],['Draft','2'],['Scheduled','0'],['Sent','6'],['Paused','0']].map(([l,n],i)=>`<span class="btn o sm" style="${i===0?'background:#e3f2fd;':''}border-radius:6px">${l} <span class="chip def" style="height:20px;font-size:12px">${n}</span></span>`).join('')}</div>`;

function mcList(opt, phone){
  const head = `<div class="lh"><h2>Mailchimp Campaigns</h2><div style="display:flex;gap:8px"><button class="btn o">↻ Refresh</button><button class="btn c">Create Campaign</button></div></div>`;
  if(opt.empty){
    return head + filters() + `<div class="paper empty"><p>No campaigns yet. Create your first Mailchimp campaign to get started.</p></div>`;
  }
  if(phone){
    return head + filters() + `<div class="cards">${MCROWS.map(r=>mcPhoneCard(r,opt)).join('')}</div>`;
  }
  return head + filters() + `<div class="paper tw"><table class="ct"><colgroup><col style="width:20%"><col style="width:12%"><col style="width:9%"><col style="width:10%"><col style="width:14%"><col style="width:6%"><col style="width:6%"><col style="width:7%"><col style="width:6%"><col style="width:10%"></colgroup><thead><tr>
    <th>Title</th><th>Status</th><th>Approval</th><th>Compliance</th><th>Send time</th><th>Opens</th><th>Clicks</th><th>Schedule</th><th>Send</th><th class="r">Actions</th>
  </tr></thead><tbody>${MCROWS.map(r=>mcRow(r,opt)).join('')}</tbody></table></div>
  <p class="cap" style="margin-top:8px">Saved campaigns appear here immediately as Queued (editable), then as Mailchimp drafts after the upload pipeline finishes (~1 min).</p>`;
}

const discardOverlay = ()=>`<div class="scrim">${discardDlg()}</div>`;

function legend(opt){
  return `<p class="legend">Amber outline = new UI (#1155). Auto-saved rows sit in the same list as real drafts, ordered by last edited. Nothing is saved, sent or deleted in this mock.</p>`;
}

function make(opt){
  return ({phone})=>{
    const inner = (opt.provider==='mc' ? mcList(opt, phone) : fttList(opt, phone));
    return shell(inner, opt.provider) + (opt.discard ? discardOverlay() : '');
  };
}
scene('a-ftt', make({variant:'A'}));
scene('a-ftt-discard', make({variant:'A', discard:true}));
scene('a-empty', make({variant:'A', empty:true}));
scene('a-mc', make({variant:'A', provider:'mc'}));
scene('a-mc-discard', make({variant:'A', provider:'mc', discard:true}));
scene('b-ftt', make({variant:'B'}));
scene('b-ftt-discard', make({variant:'B', discard:true}));
scene('b-empty', make({variant:'B', empty:true}));
scene('b-mc', make({variant:'B', provider:'mc'}));
scene('b-mc-discard', make({variant:'B', provider:'mc', discard:true}));

/* Resume from an Auto-saved row opens the editor with the Draft restored notice */
scene('editor-restored', ({phone})=>{ location.replace('editor.html#s=restored' + (phone?'&dev=phone':'')); return ''; });
})();
