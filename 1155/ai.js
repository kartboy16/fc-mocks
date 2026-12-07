/* 6–8. AI chat notices, Delete chat, AI chats list, Start over with typed input */
(function(){
const I = FCI;
const gi = (s, sz)=>`<span class="gi" style="display:inline-flex;width:${sz||16}px;height:${sz||16}px">${s}</span>`;

function editorBehind(){
  return `<div class="fsdlg" style="z-index:20">
    <div class="dtitle">Create New Campaign</div>
    <div class="dbody">
      <div class="tf"><label>Campaign Name</label><input value="December market update" readonly></div>
      <div class="tf"><label>Subject</label><input value="Your December market update" readonly></div>
      <div class="sec-t">Email Content</div>
      <div class="emailbox">
        <div class="etoolbar"><button class="btn c sm">✦ Create with AI</button><button class="btn o sm">🖼 Create image with AI</button></div>
        <div class="ehead">Your Firm Name</div>
        <div class="ebody"><p>Hi *|FNAME|*,</p><p>Here's a short look at markets this month…</p></div>
      </div>
    </div>
    <div class="dactions between"><div class="grp-l"><span class="ss">${gi(I.cloudDone)}Saved · 2 min ago</span></div><div class="grp-r"><button class="btn grey">Cancel</button><button class="btn o">Save Draft</button><button class="btn grad">➤ Send Now</button></div></div>
  </div><div class="dscrim"></div>`;
}

const notice = (kind, html, extra)=>`<div class="alert ${kind} dnotice newflag" role="status"><span class="ai">${kind==='info'?'ⓘ':'⚠'}</span><span>${html}</span>${extra===false?'':`<button class="ax" aria-label="Dismiss" onclick="this.closest('.alert').remove()">×</button>`}</div>`;

function textChat(o){
  const msgs = o.empty ? '' : `
    <div class="bub u">Write a short December market update for clients. Friendly tone.</div>
    <div class="bub a"><div>Hi *|FNAME|*, here's a quick look at markets this month and what it means for your plan…</div><div class="ba"><button class="btn c sm">Use this</button><button class="btn o sm">Copy</button></div></div>
    <div class="bub u">Make it shorter and add an RRSP deadline reminder.</div>
    <div class="bub a"><div>Hi *|FNAME|*, markets moved this month. The RRSP contribution deadline is coming up, so now's a good time to review your plan.</div><div class="ba"><button class="btn c sm">Use this</button><button class="btn o sm">Copy</button></div></div>`;
  const showStartOver = o.typed || !o.empty;
  return `<div class="drawer">
    <div class="dh"><h2>Create email copy with AI</h2><div style="display:flex;align-items:center;gap:4px"><button class="btn t sm newflag" onclick="location.href='ai.html#s=chats'">Your AI chats</button><button class="ib" aria-label="Close">×</button></div></div>
    ${o.notices||''}
    <div class="dmsgs">${msgs}</div>
    <div class="dcomp">
      <textarea readonly placeholder="Describe the email you want…">${o.typed ? 'Add a line about booking a year-end review' : ''}</textarea>
      ${o.saveHint ? `<div class="saveline newflag">${gi(I.cloudOff,14)}Not saved to your account yet. Retrying.</div>` : ''}
      <div class="crow">
        <div class="cl">
          <button class="btn t sm">Cancel</button>
          ${showStartOver ? `<button class="btn t sm${o.startOverNew?' newflag':''}">Start over</button>` : ''}
          ${o.deleteChat ? `<button class="btn danger t sm newflag" onclick="openDlg(deleteChatDlg())">Delete chat</button>` : ''}
        </div>
        <button class="btn c sm">Send</button>
      </div>
    </div>
  </div>`;
}

function imageChat(o){
  const msgs = o.empty ? '' : `
    <div class="bub u">A calm winter landscape with soft light, for a December update.</div>
    <div class="bub a"><div class="imgph">Generated image (sample)</div><button class="btn c sm">Use this</button></div>`;
  const showStartOver = o.typed || !o.empty;
  return `<div class="drawer">
    <div class="dh"><h2>Create image with AI</h2><div style="display:flex;align-items:center;gap:4px"><button class="btn t sm newflag" onclick="location.href='ai.html#s=chats'">Your AI chats</button><button class="ib" aria-label="Close">×</button></div></div>
    ${o.notices||''}
    <div class="dmsgs">${msgs}</div>
    <div class="dcomp img">
      <textarea readonly placeholder="Describe the image you want…">${o.typed ? 'Make the colors warmer' : ''}</textarea>
      ${o.saveHint ? `<div class="saveline newflag">${gi(I.cloudOff,14)}Not saved to your account yet. Retrying.</div>` : ''}
      <div class="crow">
        <div class="cl">
          <button class="btn t sm">Cancel</button>
          ${showStartOver ? `<button class="btn t sm${o.startOverNew?' newflag':''}">Start over</button>` : ''}
          ${o.deleteChat ? `<button class="btn danger t sm newflag" onclick="openDlg(deleteChatDlg())">Delete chat</button>` : ''}
        </div>
        <button class="btn c sm">Send</button>
      </div>
    </div>
  </div>`;
}

window.deleteChatDlg = ()=>`<div class="dlg" role="dialog" aria-modal="true"><div class="dc" style="padding-top:20px;color:#2C3E50">Delete this AI chat? This permanently deletes it. It can't be recovered.</div><div class="da"><button class="btn t" onclick="closeDlg()">Cancel</button><button class="btn danger c" onclick="closeDlg()">Delete</button></div></div>`;

const newer = ()=>notice('info', 'A newer copy of this chat was loaded from another window.');
const restored = ()=>notice('info', '<b>Chat restored</b> · last edited Dec 7, 1:40 PM');

const mk = (fn, o, overlay)=>()=>editorBehind() + fn(o) + (overlay||'');

scene('text-newer', mk(textChat, {notices: newer() + (''), typed:true, deleteChat:true}));
scene('text-retry', mk(textChat, {saveHint:true, deleteChat:true}));
scene('text-restored', mk(textChat, {notices: restored(), deleteChat:true}));
scene('text-delete', mk(textChat, {deleteChat:true}, `<div class="scrim" style="z-index:90">${deleteChatDlg()}</div>`));
scene('text-startover-typed', mk(textChat, {empty:true, typed:true, startOverNew:true}));
scene('text-empty', mk(textChat, {empty:true}));

scene('image-newer', mk(imageChat, {notices: newer(), typed:true, deleteChat:true}));
scene('image-retry', mk(imageChat, {saveHint:true, deleteChat:true}));
scene('image-restored', mk(imageChat, {notices: restored(), deleteChat:true}));
scene('image-delete', mk(imageChat, {deleteChat:true}, `<div class="scrim" style="z-index:90">${deleteChatDlg()}</div>`));
scene('image-startover-typed', mk(imageChat, {empty:true, typed:true, startOverNew:true}));

/* 7. AI chats list — recommended home: Email Campaigns › Settings › "AI chats" */
const CHATS = [
  {campaign:'December market update', kind:'Text', where:'Email body', provider:'FTT Mail', updated:'Dec 7, 2026, 1:40 PM', n:6},
  {campaign:'December market update', kind:'Image', where:'Email body', provider:'FTT Mail', updated:'Dec 7, 2026, 1:32 PM', n:2},
  {campaign:'Unsaved campaign', kind:'Text', where:'Email body', provider:'Mailchimp', updated:'Dec 7, 2026, 12:55 PM', n:3, unsaved:true},
  {campaign:'Campaign deleted', kind:'Text', where:'Email body', provider:'FTT Mail', updated:'Nov 30, 2026, 4:10 PM', n:8, deleted:true},
  {campaign:'Q1 RRSP reminder', kind:'Text', where:'Header', provider:'FTT Mail', updated:'Nov 21, 2026, 9:05 AM', n:4},
  {campaign:'Campaign deleted', kind:'Image', where:'Email body', provider:'FTT Mail', updated:'Nov 12, 2026, 2:20 PM', n:3, deleted:true},
];
function chatRow(c, phone){
  const name = c.deleted ? `<span class="muted" style="font-style:italic">Campaign deleted</span>` : (c.unsaved ? `<span class="muted">Unsaved campaign</span>` : c.campaign);
  const type = `<span class="typechip">${c.kind==='Image'?'🖼':'✦'} ${c.kind}</span>`;
  if(phone){
    return `<div class="card"><div class="t">${name}</div><div class="meta">${type}<span class="muted" style="font-size:12.5px">${c.where} · ${c.provider}</span></div><div class="cap">${c.n} messages · ${c.updated}</div><div class="rowact"><button class="btn danger t sm newflag" onclick="openDlg(deleteChatDlg())">Delete</button></div></div>`;
  }
  return `<tr><td>${name}</td><td>${type}</td><td>${c.where}</td><td>${c.provider}</td><td>${c.n}</td><td style="white-space:nowrap">${c.updated}</td><td class="r"><button class="btn danger t sm newflag" onclick="openDlg(deleteChatDlg())">Delete</button></td></tr>`;
}
function settingsPage(phone, o){
  window.__tabOn = 'Settings';
  const list = o.empty
    ? `<div class="empty"><p>No AI chats yet. Chats from Create with AI and Create image with AI will show up here.</p></div>`
    : (phone ? `<div class="cards">${CHATS.map(c=>chatRow(c,true)).join('')}</div>`
      : `<div class="tw"><table class="chats"><thead><tr><th>Campaign</th><th>Chat</th><th>Part of email</th><th>Provider</th><th>Messages</th><th>Last updated</th><th class="r"></th></tr></thead><tbody>${CHATS.map(c=>chatRow(c,false)).join('')}</tbody></table></div>`);
  const html = `<div class="setcard"><h2 style="font-size:20px;margin:0 0 4px;font-weight:600">Email Settings</h2><p class="muted" style="margin:0 0 20px">Configure your email sending settings for FTT Mail.</p>
    <div class="acc"><div class="ah"><span>Email Campaign From Settings</span><span>⌄</span></div></div>
    <div class="acc"><div class="ah"><span>Email Approvals</span><span>⌄</span></div></div>
    <div class="acc"><div class="ah"><span>Compliance Settings</span><span>⌄</span></div></div>
    <div class="acc open newflag"><div class="ah"><span><b>AI chats</b> <span class="muted" style="font-weight:400">· ${o.empty?0:CHATS.length}</span></span><span>⌃</span></div>
      <div class="ab"><p class="muted" style="margin:6px 0 10px;font-size:13.5px">Your chats from Create with AI and Create image with AI are saved to your account. They're kept until you delete them, even if the campaign is deleted.</p>${list}</div></div>
    <div class="acc"><div class="ah"><span>Email Provider</span><span>⌄</span></div></div>
  </div>`;
  const out = shell(html, 'ses');
  window.__tabOn = null;
  return out;
}
scene('chats', ({phone})=>settingsPage(phone, {}));
scene('chats-delete', ({phone})=>settingsPage(phone, {}) + `<div class="scrim">${deleteChatDlg()}</div>`);
scene('chats-empty', ({phone})=>settingsPage(phone, {empty:true}));

/* Alternative home: a small panel opened from "Your AI chats" in the AI drawer, listing the same rows */
scene('chats-alt', ({phone})=>{
  const list = phone ? `<div class="cards">${CHATS.map(c=>chatRow(c,true)).join('')}</div>`
    : `<table class="chats"><thead><tr><th>Campaign</th><th>Chat</th><th>Last updated</th><th class="r"></th></tr></thead><tbody>${CHATS.map(c=>{
      const name = c.deleted ? `<span class="muted" style="font-style:italic">Campaign deleted</span>` : (c.unsaved ? `<span class="muted">Unsaved campaign</span>` : c.campaign);
      return `<tr><td>${name}</td><td><span class="typechip">${c.kind==='Image'?'🖼':'✦'} ${c.kind}</span></td><td style="white-space:nowrap">${c.updated}</td><td class="r"><button class="btn danger t sm newflag">Delete</button></td></tr>`}).join('')}</tbody></table>`;
  return editorBehind() + `<div class="drawer">
    <div class="dh"><h2><button class="ib" aria-label="Back">←</button> Your AI chats</h2><button class="ib" aria-label="Close">×</button></div>
    <div class="dmsgs"><p class="muted" style="margin:0;font-size:13.5px">All your AI chats, including chats for unsaved or deleted campaigns. Chats are kept until you delete them.</p>${list}</div>
  </div>`;
});
})();
