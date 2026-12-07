/* Shared shell + helpers for #1155 / #1154 mocks */
(function(){
const I = {
  cloudDone:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zm-9.07 6.49-2.75-2.75.71-.71 2.04 2.04 4.71-4.71.71.71-5.42 5.42z"/></svg>',
  cloudSync:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM12 17l-3-3h2v-3h2v3h2l-3 3z"/></svg>',
  cloudOff:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46a5.5 5.5 0 0 1 8.05 4.87v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2L21 20.73 4.27 4 3 5.27zM7.73 10l8 8H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h1.73z"/></svg>',
  history:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 1 1 2.05 4.95l-1.42 1.42A9 9 0 1 0 13 3zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
  edit:'✎', science:'⚗', send:'➤', trash:'🗑', copy:'⧉', eye:'👁', close:'×'
};
window.FCI = I;

const SVG = {
 doc:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>',
 pc:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
 mail:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>'
};
const rail = `
<aside class="rail" aria-hidden="true">
  <div class="lg"><i>${SVG.mail}</i>Your Firm<br>Name</div>
  <div class="ri"><span class="ric">${SVG.doc}</span>Content</div>
  <div class="ri"><span class="ric">${SVG.pc}</span>Website</div>
  <div class="ri"><span class="ric">${SVG.share}</span>Social Media</div>
  <div class="ri on"><span class="ric">${SVG.mail}</span>Email Campaigns</div>
  <div class="ri"><span class="ric">${SVG.cal}</span>Calendar</div>
  <div class="ri"><span class="ric">${SVG.gear}</span>Settings &amp; Branding</div>
  <div class="prof"><div class="av">JA</div>Profile</div>
</aside>`;

window.shell = function(inner, provider){
  const mc = provider === 'mc';
  return `<div class="app">${rail}<div class="col"><div class="mbar"><span>☰</span><span>Email Campaigns</span></div><div class="main">
    <h1 class="page">Email Marketing</h1>
    <p class="sub">${mc ? 'Manage your Mailchimp campaigns, audiences, templates, and reports' : 'Manage your email lists, subscribers, campaigns, and forms (FTT Mail)'}</p>
    <div class="tabs">${(mc ? ['Campaigns','Audiences','Templates','Reports','Settings'] : ['Campaigns','Lists','Default Lists','Subscribers','Forms','Reports','Settings']).map((t,i)=>`<div class="tab${(window.__tabOn? t===window.__tabOn : i===0)?' on':''}">${t}</div>`).join('')}</div>
    ${inner}
  </div></div></div>`;
};

/* ---------- scenes ---------- */
const scenes = {};
window.scene = function(id, fn){ scenes[id] = fn; };

function parseHash(){
  const h = location.hash.replace(/^#/, '');
  const p = new URLSearchParams(h);
  return p;
}
window.parseHash = parseHash;
window.setHash = function(obj){
  const p = parseHash();
  Object.keys(obj).forEach(k=>{ if(obj[k]==null) p.delete(k); else p.set(k,obj[k]); });
  history.replaceState(null,'', '#' + p.toString());
  render();
};

window.render = function(){
  const p = parseHash();
  const stage = document.getElementById('stage');
  const dev = p.get('dev') || 'desk';
  stage.classList.toggle('phone', dev === 'phone');
  const s = p.get('s') || document.body.dataset.default;
  const fn = scenes[s] || scenes[document.body.dataset.default];
  stage.innerHTML = fn ? fn({dev, p, phone: dev==='phone'}) : '';
  document.querySelectorAll('.mockbar [data-k]').forEach(b=>{
    const k = b.dataset.k, v = b.dataset.v;
    const cur = k==='dev' ? dev : (k==='s' ? s : p.get(k));
    b.classList.toggle('on', cur === v);
  });
};

document.addEventListener('click', function(e){
  const b = e.target.closest('.mockbar [data-k]');
  if(b){ const o={}; o[b.dataset.k]=b.dataset.v; window.setHash(o); return; }
});
window.addEventListener('hashchange', render);

/* dialogs inside the stage */
window.openDlg = function(html){
  const stage = document.getElementById('stage');
  closeDlg();
  const d = document.createElement('div');
  d.className = 'scrim live-dlg';
  d.innerHTML = html;
  stage.appendChild(d);
};
window.closeDlg = function(){ document.querySelectorAll('.live-dlg,.live-toast').forEach(n=>n.remove()); };
window.toast = function(text){
  const stage = document.getElementById('stage');
  document.querySelectorAll('.live-toast').forEach(n=>n.remove());
  const t = document.createElement('div');
  t.className = 'toast live-toast';
  t.innerHTML = `<span>${text}</span><button class="tx" onclick="closeDlg()">DISMISS</button>`;
  stage.appendChild(t);
};
document.addEventListener('click', function(e){
  if(e.target.classList && e.target.classList.contains('scrim') && e.target.classList.contains('live-dlg')) closeDlg();
});

window.dlgHtml = function(title, body, buttons){
  return `<div class="dlg" role="dialog" aria-modal="true"><h3>${title}</h3><div class="dc">${body}</div><div class="da">${buttons}</div></div>`;
};
window.discardDlg = function(){
  return `<div class="dlg" role="dialog" aria-modal="true"><div class="dc" style="padding-top:20px;color:#2C3E50">Discard this auto-saved campaign? This can't be undone.</div><div class="da"><button class="btn t" onclick="closeDlg()">Cancel</button><button class="btn danger c" onclick="closeDlg()">Discard</button></div></div>`;
};
})();
