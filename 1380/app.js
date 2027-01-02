// Direction A: Chosen (Alex, Jan 1).
(function(){
const DIR=document.body.dataset.dir;
const NOW=new Date('2027-01-01T21:27:00-07:00');
const MIN_LEAD_MS=15*60*1000;
const APPROVAL_LEAD_MS=24*60*60*1000;
const ZONES={
  PT:{id:'America/Vancouver',label:'PT',name:'Pacific Time'},
  ET:{id:'America/New_York',label:'ET',name:'Eastern Time'},
  MT:{id:'America/Denver',label:'MT',name:'Mountain Time'}
};
const ADVISORS=[
  {id:'jane',name:'Jane Advisor',firm:'Your Firm Name',social:true,approval:false,zone:'PT',site:'WordPress'},
  {id:'sam',name:'Sam Advisor',firm:'Sample Advisory',social:true,approval:true,zone:'ET',site:'WordPress'},
  {id:'riley',name:'Riley Advisor',firm:'Example Wealth',social:true,approval:true,zone:'MT',site:'PHP'},
  {id:'morgan',name:'Morgan Advisor',firm:'Example Planning',social:false,approval:false,zone:'PT',site:'WordPress'}
];
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function parts(date, zone){
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true,weekday:'short'});
  const o={};
  fmt.formatToParts(date).forEach(p=>{o[p.type]=p.value;});
  return o;
}
function fmt(date, zoneKey){
  if(!date) return '—';
  const z=ZONES[zoneKey]||ZONES.PT;
  const p=parts(date,z.id);
  return p.weekday+', '+p.month+' '+p.day+', '+p.year+', '+p.hour+':'+p.minute+' '+p.dayPeriod+' '+z.label;
}
function fmtShort(date, zoneKey){
  if(!date) return '—';
  const z=ZONES[zoneKey]||ZONES.PT;
  const p=parts(date,z.id);
  return p.month+' '+p.day+', '+p.hour+':'+p.minute+' '+p.dayPeriod+' '+z.label;
}
function ymd(date, zoneKey){
  const z=ZONES[zoneKey]||ZONES.PT;
  const f=new Intl.DateTimeFormat('en-CA',{timeZone:z.id,year:'numeric',month:'2-digit',day:'2-digit'});
  return f.format(date);
}
function localInputToDate(dateStr, timeStr, zoneKey){
  if(!dateStr||!timeStr) return null;
  const z=ZONES[zoneKey]||ZONES.PT;
  const guess=new Date(dateStr+'T'+timeStr+':00Z');
  if(Number.isNaN(guess.getTime())) return null;
  const p=parts(guess,z.id);
  // compute offset by comparing formatted wall time
  const asUTC=Date.UTC(+dateStr.slice(0,4), +dateStr.slice(5,7)-1, +dateStr.slice(8,10), +timeStr.slice(0,2), +timeStr.slice(3,5));
  const shown=new Date(guess.toLocaleString('en-US',{timeZone:z.id}));
  const utcShown=new Date(guess.toLocaleString('en-US',{timeZone:'UTC'}));
  const offset=shown.getTime()-utcShown.getTime();
  return new Date(asUTC-offset);
}

let S;
function socialAdvisors(){return ADVISORS.filter(a=>a.social);}
function fresh(){
  S={
    view:'extras',
    webMode:'now',
    webDate:'2027-01-06',
    webTime:'08:00',
    socialOn:true,
    socialMode:'now',
    date:'2027-01-05',
    time:'09:00',
    zoneMode:'admin',
    spread:DIR==='B',
    windowHours:3,
    emailReminder:true,
    headsUp:false,
    miss:'hold',
    overrides:{},
    cancelled:{},
    moved:{},
    approved:{},
    late:false,
    panel:null,
    panelId:null,
    editDate:'2027-01-07',
    editTime:'10:00',
    toast:'',
    calWho:'jane',
    sent:false
  };
}
function webAt(){
  if(S.webMode!=='schedule') return new Date(NOW.getTime());
  return localInputToDate(S.webDate,S.webTime,'PT');
}
function baseSocial(){
  if(S.socialMode!=='later') return null;
  return localInputToDate(S.date,S.time,'PT');
}
function advisorSocialAt(a){
  if(!a.social||S.cancelled[a.id]) return null;
  if(S.moved[a.id]) return S.moved[a.id];
  if(S.socialMode!=='later') return null;
  const base=baseSocial();
  if(!base) return null;
  const list=socialAdvisors();
  const idx=list.findIndex(x=>x.id===a.id);
  let at=base;
  if(DIR==='B' && S.spread && list.length>1){
    const span=Number(S.windowHours)||3;
    at=new Date(base.getTime() + (idx*(span*3600000/(list.length-1))));
  }
  if(DIR==='C' && S.overrides[a.id]){
    at=localInputToDate(S.overrides[a.id].date,S.overrides[a.id].time,'PT')||at;
  }
  if(S.zoneMode==='local' && a.zone!=='PT'){
    // interpret the PT wall clock as the advisor's local wall clock
    const wallDate=ymd(at,'PT');
    const p=parts(at,ZONES.PT.id);
    let hh=p.hour;
    const ap=p.dayPeriod;
    let h=Number(hh)%12;
    if(ap==='PM') h+=12;
    const mm=p.minute;
    const timeStr=String(h).padStart(2,'0')+':'+mm;
    const local=localInputToDate(wallDate,timeStr,a.zone);
    if(local) at=local;
  }
  return at;
}
function earliestSocial(){
  const times=socialAdvisors().map(advisorSocialAt).filter(Boolean);
  if(!times.length) return null;
  return new Date(Math.min.apply(null,times.map(d=>d.getTime())));
}
function problems(){
  const out=[];
  if(!S.socialOn || S.socialMode!=='later') return out;
  const base=baseSocial();
  if(!base){out.push({level:'err',text:'Pick a social date and time.'});return out;}
  const times=socialAdvisors().map(a=>({a,at:advisorSocialAt(a)})).filter(x=>x.at);
  times.forEach(({a,at})=>{
    if(at.getTime()<=NOW.getTime()) out.push({level:'err',text:a.name+': the social time is in the past. Pick a later time, or choose Post now.'});
    else if(at.getTime()-NOW.getTime()<MIN_LEAD_MS) out.push({level:'err',text:a.name+': schedule at least 15 minutes from now, or choose Post now.'});
    const w=webAt();
    if(at.getTime()>NOW.getTime() && w && at.getTime()<w.getTime()) out.push({level:'err',text:a.name+': the social post cannot go out before the Website post is published ('+fmt(w,'PT')+').'});
  });
  const approvalSoon=times.some(({a,at})=>a.approval && at.getTime()-NOW.getTime()<APPROVAL_LEAD_MS && at.getTime()>NOW.getTime());
  if(approvalSoon) out.push({level:'warn',text:'Some advisors need to approve social posts, and this time is less than 24 hours away. They may not approve in time.'});
  return out;
}
function blocked(){return problems().some(p=>p.level==='err');}

function statusOf(a){
  if(!a.social) return {key:'skip',label:'No social',detail:'HTML post only'};
  if(S.cancelled[a.id]) return {key:'bad',label:'Cancelled',detail:'Social post cancelled'};
  if(S.socialMode!=='later') return {key:'ok',label:'Post now',detail:a.site==='WordPress'?'About 5 minutes after the article is live':'With the Website publish time'};
  if(a.approval && !S.approved[a.id]){
    if(S.late){
      if(S.miss==='skip') return {key:'sk',label:'Skipped',detail:'Not approved by the scheduled time'};
      return {key:'hold',label:'Held',detail:'Not approved in time. Posts when approved.'};
    }
    return {key:'wa',label:'Waiting for approval',detail:'Must be approved before '+fmtShort(advisorSocialAt(a),'PT')};
  }
  if(a.approval && S.approved[a.id]) return {key:'ok',label:'Approved · scheduled',detail:'Approved'};
  return {key:'ok',label:'Scheduled',detail:'Goes out at the scheduled time'};
}

function zoneNote(){
  if(S.zoneMode==='local') return 'Each advisor’s local time. The clock time you pick is read in that advisor’s zone.';
  return 'Admin time: Pacific Time (PT). Every advisor posts at that same moment.';
}

function timingBlock(){
  let h='<div class="xblk" data-social-block><h3>Send as a social post</h3>';
  h+='<label class="choice"><input type="checkbox" data-k="socialOn" '+(S.socialOn?'checked':'')+'> <span><b>Include a social post</b><br><span class="note">Composed once. Attached for Social, Social - Basic, or Social - Main. The link is each advisor’s own article.</span></span></label>';
  if(!S.socialOn) return h+'</div>';
  h+='<p class="note" style="margin:8px 0 2px"><b>When should the social post go out?</b></p>';
  h+='<label class="choice"><input type="radio" name="sm" data-mode="now" '+(S.socialMode==='now'?'checked':'')+'> <span><b>Post now</b> <span class="note">(default, same as today)</span><br><span class="note">Goes out with the Website publish. On WordPress, about 5 minutes after the article is live.</span></span></label>';
  h+='<label class="choice"><input type="radio" name="sm" data-mode="later" '+(S.socialMode==='later'?'checked':'')+'> <span><b>Schedule for later</b><br><span class="note">Pick a date and time for the social post, separate from the Website publish time.</span></span></label>';
  if(S.socialMode==='later'){
    h+='<div class="when"><div><label for="sdate">Social date</label><input id="sdate" type="date" data-k="date" value="'+esc(S.date)+'"></div>';
    h+='<div><label for="stime">Social time</label><input id="stime" type="time" data-k="time" value="'+esc(S.time)+'"></div>';
    h+='<div><label for="szone">Time zone</label><select id="szone" data-k="zoneMode"><option value="admin" '+(S.zoneMode==='admin'?'selected':'')+'>Admin time · Pacific Time (PT)</option><option value="local" '+(S.zoneMode==='local'?'selected':'')+'>Each advisor’s local time</option></select></div></div>';
    h+='<p class="note"><span class="zone">'+(S.zoneMode==='local'?'Advisor local time':'PT')+'</span> '+zoneNote()+' Advisor zones are not stored today; this mock uses sample zones so the difference is visible.</p>';
    if(DIR==='B'){
      h+='<p class="note" style="margin-top:8px"><b>Spread</b></p>';
      h+='<label class="choice"><input type="radio" name="sp" data-spread="0" '+(!S.spread?'checked':'')+'> <span>Same time for every advisor</span></label>';
      h+='<label class="choice"><input type="radio" name="sp" data-spread="1" '+(S.spread?'checked':'')+'> <span>Spread posts across a window, starting at this time</span></label>';
      if(S.spread){
        h+='<div class="when"><div><label for="win">Window</label><select id="win" data-k="windowHours"><option value="2" '+(S.windowHours==2?'selected':'')+'>2 hours</option><option value="3" '+(S.windowHours==3?'selected':'')+'>3 hours</option><option value="6" '+(S.windowHours==6?'selected':'')+'>6 hours</option><option value="24" '+(S.windowHours==24?'selected':'')+'>1 day</option></select></div></div>';
        h+='<p class="note">Advisors are spaced evenly through the window, in list order.</p>';
      }
    }
    if(DIR==='A') h+='<p class="note">One social time for the whole send. You can change one advisor later from the batch.</p>';
    if(DIR==='C') h+='<p class="note">This is the default time. On Review you can change the social time for one advisor.</p>';
    h+=planTable(false);
    problems().forEach(p=>{h+='<div class="res '+(p.level==='err'?'err':'warn')+'" data-problem="'+p.level+'">'+esc(p.text)+'</div>';});
    h+='<label class="choice"><input type="checkbox" data-k="emailReminder" '+(S.emailReminder?'checked':'')+'> <span><b>Email advisors who must approve</b><br><span class="note">Sends the existing approval email when the batch is scheduled, and a reminder 24 hours before their social time if it is still waiting.</span></span></label>';
    h+='<div class="when"><div><label for="miss">If approval is still missing at the scheduled time</label><select id="miss" data-k="miss"><option value="hold" '+(S.miss==='hold'?'selected':'')+'>Hold and post when approved (today’s behavior)</option><option value="skip" '+(S.miss==='skip'?'selected':'')+'>Skip that advisor’s social post and notify the admin</option></select></div></div>';
  }
  h+='</div>';
  return h;
}

function planTable(review){
  let h='<table class="plan" data-plan><thead><tr><th>Advisor</th><th>Social time</th><th>Zone</th><th>Approval</th>'+(review&&DIR==='C'&&S.socialMode==='later'?'<th>Change</th>':'')+'</tr></thead><tbody>';
  ADVISORS.forEach(a=>{
    const st=statusOf(a);
    const at=advisorSocialAt(a);
    let when='—';
    if(!a.social) when='Not included';
    else if(S.cancelled[a.id]) when='Cancelled';
    else if(S.socialMode!=='later') when='Post now';
    else if(at){
      when=fmt(at,'PT');
      if(a.zone!=='PT') when+='<br><span class="note">'+fmt(at,a.zone)+' advisor local</span>';
      else when+='<br><span class="note">Advisor is also on PT</span>';
    }
    h+='<tr data-advisor="'+a.id+'"><td data-l="Advisor"><b>'+esc(a.name)+'</b><br><span class="note">'+esc(a.firm)+'</span></td>';
    h+='<td data-l="Social time">'+when+'</td>';
    h+='<td data-l="Zone">'+(a.social?ZONES[a.zone].label+' · '+ZONES[a.zone].name:'—')+'</td>';
    h+='<td data-l="Approval"><span class="pill '+st.key+'">'+esc(st.label)+'</span><br><span class="note">'+esc(st.detail)+'</span></td>';
    if(review&&DIR==='C'&&S.socialMode==='later'){
      h+='<td data-l="Change">';
      if(a.social && !S.cancelled[a.id]){
        const ov=S.overrides[a.id]||{date:S.date,time:S.time};
        h+='<input class="sm" type="date" data-ov-date="'+a.id+'" value="'+esc(ov.date)+'" aria-label="Social date for '+esc(a.name)+'"> <input class="sm" type="time" data-ov-time="'+a.id+'" value="'+esc(ov.time)+'" aria-label="Social time for '+esc(a.name)+'"> <span class="note">PT</span>';
      }
      h+='</td>';
    }
    h+='</tr>';
  });
  return h+'</tbody></table>';
}

function extras(){
  let h='<div class="xblk"><h3>Publish</h3><div class="row">';
  h+='<label class="choice"><input type="radio" name="web" data-web="now" '+(S.webMode==='now'?'checked':'')+'> Now</label>';
  h+='<label class="choice"><input type="radio" name="web" data-web="schedule" '+(S.webMode==='schedule'?'checked':'')+'> Schedule</label></div>';
  if(S.webMode==='schedule'){
    h+='<div class="when"><div><label for="wdate">Website date</label><input id="wdate" type="date" data-k="webDate" value="'+esc(S.webDate)+'"></div><div><label for="wtime">Website time</label><input id="wtime" type="time" data-k="webTime" value="'+esc(S.webTime)+'"></div></div>';
  }
  h+='<p class="note">Website publish: <b>'+(S.webMode==='schedule'?fmt(webAt(),'PT'):'Now')+'</b>. One shared Website time for every selected advisor. <span class="zone">PT</span></p></div>';
  h+=timingBlock();
  return h;
}

function review(){
  let h='<div class="xblk"><h3>Review</h3>';
  h+='<p>Website publish: <b>'+(S.webMode==='schedule'?fmt(webAt(),'PT'):'Now')+'</b> · Social: <b>'+( !S.socialOn?'Off': S.socialMode==='later'?'Scheduled for later':'Post now')+'</b></p>';
  h+='<p class="note">'+zoneNote()+'</p>';
  h+=planTable(true);
  problems().forEach(p=>{h+='<div class="res '+(p.level==='err'?'err':'warn')+'" data-problem="'+p.level+'">'+esc(p.text)+'</div>';});
  if(S.socialOn && S.socialMode==='later' && S.emailReminder) h+='<div class="res info">Approval reminder emails are on for advisors with social approval.</div>';
  h+='</div>';
  return h;
}

function batchActions(a){
  if(!a.social || S.cancelled[a.id] || S.socialMode!=='later') return '';
  let h='<div class="actions">';
  h+='<button type="button" class="btn sm" data-edit="'+a.id+'">Change time</button>';
  h+='<button type="button" class="btn sm danger" data-cancel="'+a.id+'">Cancel social</button>';
  if(a.approval && !S.approved[a.id]) h+='<button type="button" class="btn sm" data-remind="'+a.id+'">Send reminder</button>';
  h+='</div>';
  return h;
}

function done(){
  let h='<div class="xblk" data-batch><h3>Batch · Retirement mistakes to avoid</h3>';
  h+='<p class="note">Admin view of this multi-advisor send. Website posts are unchanged when you edit or cancel a social post.</p>';
  h+='<div class="actions" style="margin:8px 0">';
  if(S.socialMode==='later'){
    h+='<button type="button" class="btn sm" data-edit="batch">Change social time for the batch</button>';
    h+='<button type="button" class="btn sm danger" data-cancel="batch">Cancel social for the batch</button>';
  }
  h+='<button type="button" class="btn sm" data-view="calendar">See advisor calendar</button>';
  if(S.emailReminder && S.socialMode==='later') h+='<button type="button" class="btn sm" data-view="email">Preview approval email</button>';
  h+='</div>';
  if(S.panel){
    h+='<div class="subdlg" data-panel><b>'+(S.panel==='cancel'?'Cancel ':'Change time · ')+(S.panelId==='batch'?'whole batch':esc((ADVISORS.find(a=>a.id===S.panelId)||{}).name||''))+'</b>';
    if(S.panel==='edit'){
      h+='<div class="when"><div><label for="edate">New date</label><input id="edate" type="date" data-k="editDate" value="'+esc(S.editDate)+'"></div><div><label for="etime">New time</label><input id="etime" type="time" data-k="editTime" value="'+esc(S.editTime)+'"></div><div><span class="zone">PT</span></div></div>';
      h+='<div class="actions"><button type="button" class="btn c sm" data-save-edit>Save new time</button><button type="button" class="btn sm" data-close-panel>Back</button></div>';
    }else{
      h+='<p>Cancel the scheduled social post'+(S.panelId==='batch'?'s for every advisor in this batch':' for this advisor')+'? Website posts stay as they are.</p>';
      h+='<div class="actions"><button type="button" class="btn danger sm" data-confirm-cancel>Cancel social</button><button type="button" class="btn sm" data-close-panel>Keep scheduled</button></div>';
    }
    h+='</div>';
  }
  h+='<table class="plan"><thead><tr><th>Advisor</th><th>Social time</th><th>Status</th><th></th></tr></thead><tbody>';
  ADVISORS.forEach(a=>{
    const st=statusOf(a);
    const at=advisorSocialAt(a);
    let when=!a.social?'Not included':S.cancelled[a.id]?'Cancelled':S.socialMode!=='later'?'Post now':fmt(at,'PT');
    if(a.social && at && a.zone!=='PT' && !S.cancelled[a.id] && S.socialMode==='later') when+='<br><span class="note">'+fmt(at,a.zone)+'</span>';
    h+='<tr data-advisor="'+a.id+'"><td data-l="Advisor"><b>'+esc(a.name)+'</b><br><span class="note">'+esc(a.firm)+'</span></td><td data-l="Social time">'+when+'</td><td data-l="Status"><span class="pill '+st.key+'">'+esc(st.label)+'</span><br><span class="note">'+esc(st.detail)+'</span></td><td data-l="Actions">'+batchActions(a)+'</td></tr>';
  });
  h+='</tbody></table>';
  if(S.late) h+='<div class="res warn" data-late>Scheduled time has passed. Advisors who had not approved are '+(S.miss==='skip'?'skipped':'held until they approve')+'.</div>';
  h+='</div>';
  return h;
}

function calendar(){
  const who=ADVISORS.find(a=>a.id===S.calWho)||ADVISORS[0];
  let h='<div class="xblk" data-calendar><h3>Calendar · '+esc(who.name)+'</h3>';
  h+='<p class="note">Advisor view. Scheduled social posts appear on the Content Calendar and in the scheduled list, in Pacific Time (PT), the calendar’s zone today.</p>';
  h+='<div class="when"><div><label for="calwho">Advisor</label><select id="calwho" data-k="calWho">'+ADVISORS.map(a=>'<option value="'+a.id+'" '+(a.id===who.id?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></div></div>';
  const start=new Date('2027-01-01T12:00:00-07:00');
  h+='<div class="cal"><div class="hd">Sun</div><div class="hd">Mon</div><div class="hd">Tue</div><div class="hd">Wed</div><div class="hd">Thu</div><div class="hd">Fri</div><div class="hd">Sat</div>';
  // Jan 1 2027 is Friday. Grid starts Sunday Dec 27.
  for(let i=0;i<35;i++){
    const d=new Date(Date.UTC(2026,11,27+i,20,0,0));
    const key=ymd(d,'PT');
    const dayNum=Number(key.slice(8,10));
    const month=key.slice(5,7);
    h+='<div class="day" data-day="'+key+'"><div class="n">'+(month==='01'?'Jan ':'Dec ')+dayNum+'</div>';
    if(key==='2027-01-01' || (S.webMode==='schedule' && key===S.webDate)){
      if(S.webMode==='now' && key==='2027-01-01') h+='<span class="ev web">Website post</span>';
      if(S.webMode==='schedule' && key===S.webDate) h+='<span class="ev web">Website scheduled</span>';
    }
    const at=advisorSocialAt(who);
    if(who.social && at && !S.cancelled[who.id] && S.socialMode==='later' && ymd(at,'PT')===key){
      const st=statusOf(who);
      const cls=st.key==='wa'||st.key==='hold'?'appr':'soc';
      h+='<span class="ev '+cls+'" data-social-event>'+esc(fmtShort(at,'PT'))+' · '+esc(st.label)+'</span>';
    }
    if(who.social && S.socialMode!=='later' && key==='2027-01-01' && !S.cancelled[who.id]) h+='<span class="ev soc">Social · Post now</span>';
    h+='</div>';
  }
  h+='</div>';
  h+='<h3 style="margin-top:14px">Scheduled list</h3>';
  const at=advisorSocialAt(who);
  if(!who.social) h+='<p class="note">No social post for this advisor.</p>';
  else if(S.cancelled[who.id]) h+='<p class="note">The scheduled social post was cancelled.</p>';
  else if(S.socialMode!=='later') h+='<p>Social post · Post now · with the Website publish.</p>';
  else {
    const st=statusOf(who);
    h+='<div class="wsline" data-scheduled-row><b>Social post</b> · Retirement mistakes to avoid<br>'+fmt(at,'PT')+(who.zone!=='PT'?'<br><span class="note">'+fmt(at,who.zone)+' in this advisor’s local time</span>':'')+'<br><span class="pill '+st.key+'">'+esc(st.label)+'</span> · From a multi-advisor send</div>';
  }
  h+='</div>';
  return h;
}

function email(){
  const a=ADVISORS.find(x=>x.id==='sam');
  const at=advisorSocialAt(a);
  let h='<div class="xblk" data-email><h3>Approval reminder email</h3>';
  h+='<p class="note">Sent to the advisor’s social approval recipients. This is an advisor email, not a client email. Compliance wording below is a PLACEHOLDER.</p>';
  h+='<div class="mail"><div class="mh2">To: '+esc(a.name)+' &lt;sam@example.com&gt;<br>Subject: Reminder: approve your scheduled social post</div><div class="bd">';
  h+='<h2>Please approve your social post</h2>';
  h+='<p>A social post for <b>Retirement mistakes to avoid</b> is scheduled for <b>'+fmt(at||baseSocial(),'PT')+'</b>'+(a.zone!=='PT'?' ('+fmt(at||baseSocial(),a.zone)+')':'')+'.</p>';
  h+='<p>It will not go out until you approve it. If it is still waiting at that time, it '+(S.miss==='skip'?'will be skipped.':'will be held and posted after you approve.')+'</p>';
  h+='<p><button type="button" class="btn c">Review and approve</button></p>';
  h+='<p class="note">PLACEHOLDER: compliance footer, if this advisor’s compliance settings require one.</p>';
  h+='<p class="note">Your Firm Name</p>';
  h+='</div></div></div>';
  return h;
}

function render(){
  const app=document.getElementById('app');
  let body='', foot='';
  if(S.view==='extras'){body=extras(); foot='<button type="button" class="btn" data-view="extras" disabled>Back</button><button type="button" class="btn c" data-go="review" '+(blocked()?'disabled':'')+'>Review</button>';}
  else if(S.view==='review'){body=review(); foot='<button type="button" class="btn" data-go="extras">Back</button><button type="button" class="btn c" data-go="done" '+(blocked()?'disabled':'')+'>'+(S.socialMode==='later'&&S.socialOn?'Schedule for advisors':'Send to advisors')+'</button>';}
  else if(S.view==='done'){body=done(); foot='<button type="button" class="btn" data-go="extras">Start over</button>';}
  else if(S.view==='calendar'){body=calendar(); foot='<button type="button" class="btn" data-view="done">Back to batch</button>';}
  else if(S.view==='email'){body=email(); foot='<button type="button" class="btn" data-view="done">Back to batch</button>';}
  const step=S.view==='extras'?2:S.view==='review'?3:4;
  app.innerHTML='<div class="wrap"><div class="views" role="tablist">'+
    [['extras','Send'],['review','Review'],['done','Batch'],['calendar','Advisor calendar'],['email','Approval email']].map(v=>'<button type="button" data-view="'+v[0]+'" class="'+(S.view===v[0]?'on':'')+'">'+v[1]+'</button>').join('')+
    '</div><div class="modal"><div class="mh"><div><b>Send to multiple advisors</b><small>Retirement mistakes to avoid · 4 advisors selected</small></div></div>'+
    '<div class="steps"><span class="done">1 Advisors</span><span class="'+(step===2?'on':step>2?'done':'')+'">2 Extras</span><span class="'+(step===3?'on':step>3?'done':'')+'">3 Review</span><span class="'+(step===4?'on':'')+'">4 Done</span></div>'+
    '<div class="mb">'+body+'</div><div class="mf">'+foot+'</div></div></div>';
  document.querySelectorAll('.mockbar [data-scenario]').forEach(b=>b.classList.toggle('on',b.dataset.scenario===scenarioName()));
}
function scenarioName(){
  if(S.late) return 'late';
  if(S.socialMode==='now') return 'now';
  if(S.date==='2026-12-30') return 'past';
  return 'later';
}
function applyScenario(name){
  fresh();
  if(name==='later'||name==='late'){S.socialMode='later';S.view=name==='late'?'done':'extras';S.late=name==='late';S.sent=name==='late';}
  if(name==='past'){S.socialMode='later';S.date='2026-12-30';S.time='09:00';}
  if(name==='soon'){S.socialMode='later';S.date='2027-01-01';S.time='21:35';}
  if(name==='now'){S.socialMode='now';}
  render();
}

document.addEventListener('click',e=>{
  const sc=e.target.closest('[data-scenario]');
  if(sc){applyScenario(sc.dataset.scenario);return;}
  const v=e.target.closest('[data-view]');
  if(v && !v.disabled){S.view=v.dataset.view;S.panel=null;render();return;}
  const g=e.target.closest('[data-go]');
  if(g && !g.disabled){S.view=g.dataset.go;if(S.view==='done')S.sent=true;render();return;}
  const ed=e.target.closest('[data-edit]');
  if(ed){S.panel='edit';S.panelId=ed.dataset.edit;render();return;}
  const ca=e.target.closest('[data-cancel]');
  if(ca){S.panel='cancel';S.panelId=ca.dataset.cancel;render();return;}
  if(e.target.closest('[data-close-panel]')){S.panel=null;render();return;}
  if(e.target.closest('[data-save-edit]')){
    const at=localInputToDate(S.editDate,S.editTime,'PT');
    if(!at || at.getTime()<=NOW.getTime()){alert('Pick a future date and time.');return;}
    if(S.panelId==='batch'){socialAdvisors().forEach(a=>{if(!S.cancelled[a.id])S.moved[a.id]=at;});}
    else S.moved[S.panelId]=at;
    S.panel=null;render();return;
  }
  if(e.target.closest('[data-confirm-cancel]')){
    if(S.panelId==='batch') socialAdvisors().forEach(a=>{S.cancelled[a.id]=true;});
    else S.cancelled[S.panelId]=true;
    S.panel=null;render();return;
  }
  const rm=e.target.closest('[data-remind]');
  if(rm){S.view='email';render();return;}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.mode){S.socialMode=t.dataset.mode;render();return;}
  if(t.dataset.web){S.webMode=t.dataset.web;render();return;}
  if(t.dataset.spread!=null){S.spread=t.dataset.spread==='1';render();return;}
  if(t.dataset.ovDate){const id=t.dataset.ovDate;S.overrides[id]=S.overrides[id]||{date:S.date,time:S.time};S.overrides[id].date=t.value;render();return;}
  if(t.dataset.ovTime){const id=t.dataset.ovTime;S.overrides[id]=S.overrides[id]||{date:S.date,time:S.time};S.overrides[id].time=t.value;render();return;}
  if(t.dataset.k){
    const k=t.dataset.k;
    if(t.type==='checkbox') S[k]=t.checked;
    else if(k==='windowHours') S[k]=Number(t.value);
    else S[k]=t.value;
    render();
  }
});
fresh();
const q=new URLSearchParams(location.search);
if(q.get('scenario')) applyScenario(q.get('scenario'));
else render();
})();
