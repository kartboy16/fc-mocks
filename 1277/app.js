(function(){
const OPT=document.body.dataset.opt;
const NAMES={a:'A. Rate-check card in the draft (recommended)',b:'B. Figures flagged inside the text',c:'C. One check before the draft is used'};
const FILES={a:'a-inline-card.html',b:'b-in-text-chips.html',c:'c-checkpoint.html'};
const qs=new URLSearchParams(location.search);
const NOW='Dec 9, 2026, 10:42 AM PT';
const S={view:qs.get('view')||'single',phone:qs.get('phone')==='1',today:qs.get('today')==='1',nonew:qs.get('nonew')==='1',sim:qs.get('sim')||'ok',
 n:+(qs.get('n')||(qs.get('view')==='sched'?3:2)),dec:{},busy:null,err:'',pop:qs.get('pop')||'',dlg:qs.get('dlg')==='1'||(OPT==='c'&&qs.get('view')==='sched'&&qs.get('dlg')!=='0'),
 sel:{},bulk:qs.get('bulk')==='1',used:false,log:[],toast:''};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const EFF_O='in effect since Oct 29, 2026', EFF_P='weekly figure, as of Dec 2, 2026';
const ITEM={
 s1:{k:'Overnight rate',d:'2.75%',b:'2.50%',e:EFF_O,post:'single'},
 s2:{k:'Prime rate',d:'4.95%',b:'4.70%',e:EFF_P,post:'single'},
 r2o:{k:'Overnight rate',d:'2.75%',b:'2.50%',e:EFF_O,post:'r2'},
 r2p:{k:'Prime rate',d:'4.95%',b:'4.70%',e:EFF_P,post:'r2'},
 r4o:{k:'Overnight rate',d:'3.00%',b:'2.50%',e:EFF_O,post:'r4'},
 r5p:{k:'Prime rate',d:'5.20%',b:'4.70%',e:EFF_P,post:'r5'}};
function singleIds(){return S.n>=2?['s1','s2']:['s1'];}
function schedIds(){return S.n>=3?['r2o','r2p','r4o','r5p']:['r2o','r2p'];}
function ids(){return S.view==='single'?singleIds():schedIds();}
function postsOf(){const m={};ids().forEach(i=>{(m[ITEM[i].post]=m[ITEM[i].post]||[]).push(i);});return m;}
const undec=()=>ids().filter(i=>!S.dec[i]);
function fig(id){
 const it=ITEM[id],d=S.dec[id];
 if(S.today) return it.b;
 if(d==='accepted'){return OPT==='a'?'<span class="fg ok">'+it.b+'</span>':OPT==='b'?'<button class="fchip ok" data-a="pop" data-id="'+id+'">✓ '+it.b+'</button>':it.b;}
 if(d==='rejected'){return OPT==='a'?'<span class="fg kept" title="Kept as written">'+it.d+'</span>':OPT==='b'?'<button class="fchip kept" data-a="pop" data-id="'+id+'">'+it.d+' · kept</button>':it.d;}
 if(OPT==='a')return '<span class="fg warn">'+it.d+'</span>';
 if(OPT==='b')return '<button class="fchip'+(S.pop===id?' on':'')+'" data-a="pop" data-id="'+id+'">'+it.d+' <small>≠ '+it.b+'</small></button>';
 return it.d;
}
function figC(id){return S.today?ITEM[id].b:(S.dec[id]==='accepted'?ITEM[id].b:ITEM[id].d);}
function singleText(){
 return 'Big news for savers and borrowers: the Bank of Canada has raised its overnight rate to '+fig('s1')+'.'+(S.n>=2?' Banks followed with prime at '+fig('s2')+', so variable-rate borrowers will see payments change.':' Variable-rate borrowers may see payments change.')+'\n\nNot sure what it means for your plan? Let\u2019s talk it through.\n\n#Planning #Canada';
}
function singlePlain(){
 const f=id=>figC(id);
 return 'Big news for savers and borrowers: the Bank of Canada has raised its overnight rate to '+f('s1')+'.'+(S.n>=2?' Banks followed with prime at '+f('s2')+', so variable-rate borrowers will see payments change.':' Variable-rate borrowers may see payments change.')+'\n\nNot sure what it means for your plan? Let\u2019s talk it through.\n\n#Planning #Canada';
}
const PL={
 r1:'Year-end checklist: three money moves to review before December 31. Book a quick call with Jane Advisor to go through yours.\n\n#Planning',
 r2:()=>'The Bank of Canada moved its overnight rate to '+fig('r2o')+', and prime now sits at '+fig('r2p')+'. Here is what that can mean for your variable-rate loan.',
 r3:'Holiday office hours at Your Firm Name: we are open Dec 22 to 24 and closed Dec 25 to 26.',
 r4:()=>'Rates in plain English: with the overnight rate at '+fig('r4o')+', it is a good week to review your cash and short-term savings.',
 r5:()=>'Borrowing for 2027? With prime at '+fig('r5p')+', a variable-rate line of credit costs more than a year ago. Let\u2019s look at your options.'};
const RAW={r2:'The Bank of Canada moved its overnight rate to 2.75%, and prime now sits at 4.95%. Here is what that can mean for your variable-rate loan.',r4:'Rates in plain English: with the overnight rate at 3.00%, it is a good week to review your cash and short-term savings.',r5:'Borrowing for 2027? With prime at 5.20%, a variable-rate line of credit costs more than a year ago. Let\u2019s look at your options.'};
const DATES={r1:'12/15/2026',r2:'12/17/2026',r3:'12/22/2026',r4:'12/29/2026',r5:'1/5/2027'};
function postText(k){const v=PL[k];return typeof v==='function'?v():v;}
function statusOf(list){const d=list.map(i=>S.dec[i]);if(d.some(x=>!x))return 'pend';if(d.every(x=>x==='accepted'))return 'acc';if(d.every(x=>x==='rejected'))return 'rej';return 'mix';}
function errBox(){return S.err?'<div class="alert err" style="margin:8px 0"><span class="ai">!</span><div class="am">Couldn\u2019t record your choice, so nothing was changed. Please try again.<div class="acts"><button class="lk2" data-a="clrerr">Dismiss</button></div></div></div>':'';}
const sp=()=>'<span class="spinsm"></span>';
function rrows(list){return list.map(i=>{const t=ITEM[i];return '<div class="rrow"><div class="k">'+t.k+'</div><div class="d"><small>In your draft</small><s>'+t.d+'</s></div><div class="b"><small>Bank of Canada feed</small><b>'+t.b+'</b><small>'+t.e+'</small></div></div>';}).join('');}
function recLine(list,ctx){
 const st=statusOf(list);const m=st==='acc'?'Used the Bank of Canada figure'+(list.length>1?'s':'')+' ('+list.map(i=>ITEM[i].b).join(', ')+')':st==='rej'?'Kept your figure'+(list.length>1?'s':'')+' ('+list.map(i=>ITEM[i].d).join(', ')+')':'Mixed: some accepted, some kept';
 return '<div class="rec'+(st==='rej'?' kept':'')+'"><span class="ck">✓</span><div><b>Recorded.</b> '+m+'<span class="m">'+NOW+' · Jane Advisor · '+ctx+'</span></div><button class="lk2" data-a="chg" data-ids="'+list.join(',')+'">Change</button></div>';
}
function busyOn(list,which){return S.busy&&S.busy.split(':')[0]===list.join(',')&&S.busy.endsWith(which);}
function cardA(list,compact){
 const dis=S.busy?' disabled':'';
 return '<div class="rcard"><div class="rh"><i>!</i>Rate check: '+list.length+' figure'+(list.length>1?'s differ':' differs')+' from the Bank of Canada</div>'+rrows(list)+errBox()+
  '<div class="ra"><button class="btn ct sm" data-a="acc" data-ids="'+list.join(',')+'"'+dis+'>'+(busyOn(list,'acc')?sp()+' Saving…':'Accept Bank of Canada figure'+(list.length>1?'s':''))+'</button><button class="btn ol sm" data-a="keep" data-ids="'+list.join(',')+'"'+dis+'>'+(busyOn(list,'keep')?sp()+' Saving…':'Keep my figure'+(list.length>1?'s':''))+'</button></div>'+
  (compact?'':'<div class="hint">The Bank of Canada feed can be a day behind on announcement days. If you know the new rate is already official, keep yours. Either choice is recorded.</div>')+'</div>';
}
function pop2(){
 if(!S.pop||!ITEM[S.pop]||!ids().includes(S.pop))return '';
 const i=S.pop,t=ITEM[i],d=S.dec[i];const dis=S.busy?' disabled':'';
 let body='<div class="ph">'+t.k+'</div><div class="pr"><span>In your draft</span><b>'+t.d+'</b></div><div class="pr"><span>Bank of Canada<small>'+t.e+'</small></span><b class="g">'+t.b+'</b></div>';
 if(!d) body+=errBox()+'<div class="ra"><button class="btn ct sm" data-a="acc" data-ids="'+i+'"'+dis+'>'+(busyOn([i],'acc')?sp()+' Saving…':'Accept '+t.b)+'</button><button class="btn ol sm" data-a="keep" data-ids="'+i+'"'+dis+'>'+(busyOn([i],'keep')?sp()+' Saving…':'Keep '+t.d)+'</button></div>';
 else body+='<div class="rec'+(d==='rejected'?' kept':'')+'" style="margin:8px 0 0"><span class="ck">✓</span><div><b>Recorded.</b> '+(d==='accepted'?'Used '+t.b:'Kept '+t.d)+'<span class="m">'+NOW+' · Jane Advisor</span></div><button class="lk2" data-a="chg" data-ids="'+i+'">Change</button></div>';
 body+='<div style="text-align:right;margin-top:6px"><button class="lk2" data-a="closepop">Close</button></div>';
 return '<div class="pop2" id="pop2">'+body+'</div>';
}
function radios(i){
 const t=ITEM[i],v=S.sel[i];
 return '<div class="rad'+(v==='accepted'?' on':'')+'" data-a="sel" data-id="'+i+'" data-v="accepted"><i></i><div>Use the Bank of Canada figure <b>'+t.b+'</b><small>'+t.e+'</small></div></div><div class="rad'+(v==='rejected'?' on':'')+'" data-a="sel" data-id="'+i+'" data-v="rejected"><i></i><div>Keep my figure <b>'+t.d+'</b></div></div>';
}
function checkpoint(){
 if(!S.dlg)return '';
 const list=ids();const posts=postsOf();const keys=Object.keys(posts);
 const left=list.filter(i=>!S.sel[i]).length;const busy=!!S.busy;
 let h='<div class="dlg'+(S.view==='sched'?' md':'')+'" id="ckdlg"><div class="dt">Check Bank of Canada rate figures<span class="sub">'+(S.view==='single'?'Your draft differs from the Bank of Canada feed in '+list.length+' place'+(list.length>1?'s':'')+'.':list.length+' figures in '+keys.length+' post'+(keys.length>1?'s':'')+' differ from the Bank of Canada feed.')+' Choose what '+(S.view==='single'?'the post':'each post')+' should say. Each choice is recorded.</span></div><div class="dc">';
 if(list.length>1) h+='<div class="grp2"><span>Apply to all</span><span><button class="lk2" data-a="selall" data-v="accepted">Use Bank of Canada figures</button> · <button class="lk2" data-a="selall" data-v="rejected">Keep mine</button></span></div>';
 if(S.view==='single'){ h+=list.map(i=>'<div class="ckrow"><div class="kh">'+ITEM[i].k+'</div>'+radios(i)+'</div>').join(''); }
 else keys.forEach((k,ix)=>{h+='<div class="ckrow"><div class="kh">Post '+(ix+1)+' of '+keys.length+' · '+DATES[k]+'</div><div class="ckpost">'+esc(RAW[k])+'</div>'+posts[k].map(i=>'<div class="sub2" style="margin-top:6px">'+ITEM[i].k+'</div>'+radios(i)).join('')+'</div>';});
 h+=errBox()+'<div class="sub2" style="margin-top:8px">The Bank of Canada feed can be a day behind on announcement days. If you know the new rate is already official, keep yours.</div></div><div class="da"><button class="btn gy" data-a="dlgclose">'+(S.view==='single'?'Back to draft':'Decide later')+'</button><button class="btn ct" data-a="apply"'+(left||busy?' disabled':'')+'>'+(busy?sp()+' Saving…':left?'Choose '+left+' more':(S.view==='single'?'Apply and use this post':'Apply and continue'))+'</button></div></div>';
 return '<div class="scrim" style="position:absolute;inset:0;z-index:50;align-items:center">'+h+'</div>';
}
function bgPage(){return '<div class="appbar"><span class="lg"></span>Your Firm Name · Create a post</div><div class="page"><div class="h4">Create a post</div><div class="paper" style="padding:16px"><div class="skl" style="width:40%"></div><div class="skl"></div><div class="skl" style="width:85%"></div><div class="skl" style="width:60%"></div></div></div>';}
function usedPage(){
 return '<div class="appbar"><span class="lg"></span>Your Firm Name · Create a post</div><div class="page"><div class="h4">Create a post</div><div class="post-comp"><div class="secl">Post text</div><div class="ta">'+esc(singlePlain())+'</div><div class="snack">Draft added to your post.'+(S.today?'':' Rate choices recorded ('+singleIds().length+').')+'</div><button class="btn ol" data-a="back">← Back to the chat</button></div></div>';
}
function singleBubble(){
 const list=singleIds();const st=statusOf(list);
 let h='<div class="bub a"><div class="bt" id="bt">'+singleText()+(OPT==='b'&&!S.today?pop2():'')+'</div>';
 if(S.today){h+='<div class="today t2"><b>Today (staging):</b> the post already says 2.50% / 4.70%. The server swapped the figures with no notice, and nothing is recorded. On announcement day that puts the old rate in the post.</div>';}
 else if(OPT==='a'){h+=st==='pend'?cardA(list,false):recLine(list,'AI chat');}
 else if(OPT==='b'){h+=st==='pend'?'<div class="rec" style="background:#fff4e5;border-color:#ffcc80;color:#663c00"><span class="ck" style="color:#ed6c02">!</span><div><b>'+undec().length+' rate figure'+(undec().length>1?'s':'')+' to check.</b> Click a highlighted figure.<span class="m">Or <button class="lk2" data-a="acc" data-ids="'+list.join(',')+'">accept all</button> · <button class="lk2" data-a="keep" data-ids="'+list.join(',')+'">keep all</button></span></div></div>'+(S.pop?'':errBox()):recLine(list,'AI chat');}
 else {h+=st==='pend'?'<div class="rec" style="background:#fff4e5;border-color:#ffcc80;color:#663c00"><span class="ck" style="color:#ed6c02">!</span><div><b>Rate check needed before you use this.</b><span class="m">We\u2019ll ask when you press Use this.</span></div></div>':recLine(list,'AI chat');}
 const blocked=!S.today&&OPT!=='c'&&st==='pend';
 h+='<button class="btn ct sm" data-a="use"'+(blocked?' disabled':'')+'>Use this</button>'+(blocked?' <span class="sub2" style="margin-left:6px">Check the rate figure'+(list.length>1?'s':'')+' first</span>':'')+'</div>';
 return h;
}
function drawer(){
 const user='<div class="bub u">Write a short post about the Bank of Canada rate announcement. Plain language, no hype.</div>';
 return '<div class="scrim drw" style="position:relative"><div class="drawer" style="position:relative"><div class="dh"><div class="tt">Create social post with AI</div><button class="x">×</button></div><div class="alert warn"><span class="ai">!</span><div class="am">AI-generated content is in Beta. Please double-check the output before posting.</div></div><div class="chat">'+user+singleBubble()+'</div><div class="chatin"><div class="tf sm"><input placeholder="Refine the draft (e.g. shorter, friendlier tone)…"></div><div style="display:flex;justify-content:space-between"><span><button class="btn gy sm">Cancel</button><button class="btn gy sm">Start over</button></span><button class="btn ct sm" disabled>Send</button></div></div></div></div>';
}
function singleSurface(){
 if(S.used)return '<div class="surf">'+usedPage()+'</div>';
 return '<div class="surf" style="position:relative"><div>'+bgPage()+'</div>'+drawer()+(OPT==='c'?checkpoint():'')+'</div>';
}
const ROWS=['r1','r2','r3','r4','r5'];
function rowCell(k){
 const list=postsOf()[k]||[];
 let h='<div style="white-space:pre-wrap;position:relative" class="msg" data-k="'+k+'">'+postText(k)+(OPT==='b'&&!S.today&&S.pop&&list.includes(S.pop)?pop2():'')+'</div>';
 if(!list.length||S.today)return h;
 const st=statusOf(list);
 if(OPT==='a')h+='<div style="margin-top:8px">'+(st==='pend'?cardA(list,true):recLine(list,'Calendar generator'))+'</div>';
 else if(OPT==='c')h+='<div style="margin-top:6px">'+(st==='pend'?'<span class="cstat">! Rate check needed <button class="lk2" data-a="dlgopen" style="margin-left:4px">Review</button></span>':'<span class="cstat'+(st==='rej'?' kept':' ok')+'">✓ Rate check recorded · '+(st==='acc'?'Bank of Canada figure':st==='rej'?'kept as written':'mixed')+' <button class="lk2" data-a="chg" data-ids="'+list.join(',')+'" style="margin-left:4px">Change</button></span>')+'</div>';
 else if(OPT==='b'&&st!=='pend')h+='<div style="margin-top:6px"><span class="cstat'+(st==='rej'?' kept':' ok')+'">✓ Recorded</span></div>';
 return h;
}
function schedBanner(){
 const all=ids(),left=undec(),np=Object.keys(postsOf()).length;
 if(S.today)return '<div class="today t2" style="margin:0 0 12px"><b>Today (staging):</b> '+np+' post'+(np>1?'s':'')+' already carry 2.50% / 4.70% after the server swapped them. There is no banner and nothing is recorded.</div>';
 if(!left.length)return '<div class="alert ok"><span class="ai">✓</span><div class="am"><b>All '+all.length+' rate check'+(all.length>1?'s':'')+' recorded</b> for '+np+' post'+(np>1?'s':'')+'. You can change any of them until you schedule the post.</div></div>';
 if(OPT==='c')return '<div class="alert warn"><span class="ai">!</span><div class="am"><b>'+left.length+' rate figure'+(left.length>1?'s':'')+' still to check</b> in '+np+' post'+(np>1?'s':'')+'.<div class="acts"><button class="lk2" data-a="dlgopen">Review rate figures</button></div></div></div>';
 return '<div class="alert warn"><span class="ai">!</span><div class="am"><b>'+np+' of 8 posts have '+(all.length>1?all.length+' ':'')+'rate figure'+(all.length>1?'s':'')+' that differ'+(all.length===1?'s':'')+' from the Bank of Canada.</b> '+left.length+' still to check.'+(S.pop||S.bulk?'':errBox())+'<div class="acts"><button class="lk2" data-a="'+(OPT==='b'?'next':'scrollto')+'">'+(OPT==='b'?'Review next':'Review one by one')+'</button><button class="lk2" data-a="bulkask">Accept all Bank of Canada figures</button><button class="lk2 wa" data-a="keep" data-ids="'+left.join(',')+'">Keep all as written</button></div></div></div>';
}
function bulkDlg(){
 if(!S.bulk)return '';
 const left=undec();const busy=!!S.busy;const np=new Set(left.map(i=>ITEM[i].post)).size;
 return '<div class="scrim" style="position:absolute;inset:0;z-index:50;align-items:center"><div class="dlg xs"><div class="dt">Use Bank of Canada figures?</div><div class="dc"><p style="margin:6px 0">This changes '+left.length+' figure'+(left.length>1?'s':'')+' in '+np+' post'+(np>1?'s':'')+': '+left.map(i=>ITEM[i].d+' → '+ITEM[i].b).join(', ')+'.</p><p class="sub2" style="margin:6px 0">Each change is recorded per figure. You can change any one afterwards.</p>'+errBox()+'</div><div class="da"><button class="btn gy" data-a="bulkno">Cancel</button><button class="btn ct" data-a="bulkyes"'+(busy?' disabled':'')+'>'+(busy?sp()+' Saving…':'Accept '+left.length+' figure'+(left.length>1?'s':''))+'</button></div></div></div>';
}
function actions(k){
 const list=postsOf()[k]||[];const block=!S.today&&list.length&&undec().some(i=>list.includes(i));
 return '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ct sm" data-a="sched" data-k="'+k+'"'+(block?' disabled':'')+'>Schedule this post</button><button class="btn ol sm">Edit</button><button class="btn ol sm">Add to ready-made posts</button></div>'+(block?'<div class="sub2" style="margin-top:4px">Check the rate figure'+(list.length>1?'s':'')+' first</div>':'');
}
function schedSurface(){
 let body='';
 if(!S.phone){
  body='<div class="paper" style="overflow:auto"><table class="mt sch"><thead><tr><th>Date</th><th>Message</th><th>Image</th><th>Actions</th></tr></thead><tbody>'+ROWS.map(k=>'<tr data-row="'+k+'"><td style="white-space:nowrap">'+DATES[k]+'</td><td style="max-width:520px">'+rowCell(k)+'</td><td><div class="imgph'+(k==='r3'?' e':'')+'">'+(k==='r3'?'Edit to add':'')+'</div></td><td style="min-width:170px">'+actions(k)+'</td></tr>').join('')+'<tr><td colspan="4" class="sub2" style="padding:10px 12px">+ 3 more posts with no rate figures</td></tr></tbody></table></div>';
 } else body=ROWS.map(k=>'<div class="schedcard" data-row="'+k+'"><div class="sub2"><b>'+DATES[k]+'</b></div><div style="margin:6px 0">'+rowCell(k)+'</div><div class="imgph'+(k==='r3'?' e':'')+'" style="width:100%;height:60px;margin-bottom:8px">'+(k==='r3'?'Edit to add':'')+'</div>'+actions(k)+'</div>').join('')+'<div class="sub2" style="padding:6px 2px 14px">+ 3 more posts with no rate figures</div>';
 return '<div class="surf" style="position:relative"><div><div class="appbar"><span class="lg"></span>Your Firm Name · Social calendar</div><div class="page"><div class="h4">Review your schedule</div><p class="sub2" style="margin:0 0 10px">8 posts for Jane Advisor · LinkedIn, Facebook · generated Dec 9, 2026</p>'+schedBanner()+body+'</div></div>'+bulkDlg()+(OPT==='c'?checkpoint():'')+'</div>';
}
function bar(){
 const B=(k,v,l,cur)=>'<button data-k="'+k+'" data-v="'+v+'" class="'+(String(cur)===String(v)?'on':'')+'">'+l+'</button>';
 const oth=['a','b','c'].filter(x=>x!==OPT);
 let h='<a href="index.html">← #1277 hub</a><b>'+NAMES[OPT]+'</b>';
 h+='<span class="grp"><span class="lbl">Flow</span>'+B('view','single','Single post (AI chat)',S.view)+B('view','sched','Calendar generator',S.view)+'</span>';
 h+=S.view==='single'?'<span class="grp"><span class="lbl">Mismatch</span>'+B('n','2','2 figures',S.n>=2?2:1)+B('n','1','1 figure',S.n>=2?2:1)+'</span>':'<span class="grp"><span class="lbl">Flagged posts</span>'+B('n','3','3 of 8',S.n>=3?3:1)+B('n','1','1 of 8',S.n>=3?3:1)+'</span>';
 h+='<span class="grp"><span class="lbl">Saving</span>'+B('sim','ok','Works',S.sim)+B('sim','err','Error',S.sim)+'</span>';
 h+='<span class="grp"><button data-t="phone" class="'+(S.phone?'on':'')+'">390 phone</button><button data-t="today" class="bug '+(S.today?'on':'')+'">Show today</button><button data-t="nonew" class="'+(S.nonew?'':'on')+'">Mark new</button><button data-t="reset">Reset</button></span><span class="sp"></span>'+oth.map(o=>'<a href="'+FILES[o]+'?view='+S.view+'">Option '+o.toUpperCase()+' →</a>').join(' ');
 return h;
}
function notes(){
 const last=S.log.slice(-3).map(r=>JSON.stringify(r)).join('\n');
 const txt={a:'<b>A.</b> The card sits inside the assistant bubble, right under the draft. <b>Use this</b> / <b>Schedule this post</b> stay disabled until the figures are decided, so nothing goes out unreviewed. One decision covers all flagged figures in a post; per figure is option B.',
  b:'<b>B.</b> Each flagged figure is a chip inside the text. Click it for a small popover with Accept / Keep for that figure alone. Shortcuts in the banner: Review next, Accept all, Keep all.',
  c:'<b>C.</b> The draft shows as the AI wrote it. The check happens at the hand-off: <b>Use this</b> (single post) or the end of generation (calendar). One dialog lists every figure with two choices each. Nothing is applied until Apply.'}[OPT];
 return '<div class="note">'+txt+' <b>Real code (staging):</b> the chat is <code>HelpWriteSocialPostDrawer</code> / <code>CreatePostFlow</code> (right drawer 480 px, "Use this") and the calendar review is <code>ScheduleReviewTable</code> / <code>ScheduleReviewCards</code> (Schedule this post, Edit, Add to ready-made posts). Purple dashed outline = new (toggle <i>Mark new</i>). Feed dates and figures are examples; all new wording is proposed copy for Alex.</div>'+(S.log.length?'<div class="note" style="background:#eef3ff;border-color:#c5d4f5;color:#1f2a44"><b>Record written so far</b> (one document per figure; latest 3):</div><div class="rec-log">'+esc(last)+'</div>':'');
}
function render(){
 document.getElementById('bar').innerHTML=bar();
 const dev=document.getElementById('dev');dev.className=S.phone?'phone':'';
 dev.innerHTML=S.view==='single'?singleSurface():schedSurface();
 document.getElementById('notes').innerHTML=notes();
 document.body.classList.toggle('nonew',S.nonew);
 if(!S.today&&!S.nonew)mark();
 place();
 const t=document.getElementById('toast');if(S.toast){t.textContent=S.toast;t.style.display='block';clearTimeout(S._tt);S._tt=setTimeout(()=>{S.toast='';t.style.display='none';},2200);}
}
function mark(){document.querySelectorAll('.rcard,.fchip,.pop2,#ckdlg,.rec,.cstat').forEach(el=>{el.style.outline='2px dashed #7e57c2';el.style.outlineOffset='2px';});}
function place(){
 const p=document.getElementById('pop2');if(!p)return;
 const chip=document.querySelector('.fchip[data-id="'+S.pop+'"]');const host=p.parentElement;
 if(!chip||!host)return;
 const hr=host.getBoundingClientRect(),cr=chip.getBoundingClientRect();
 const w=Math.min(340,hr.width);let left=cr.left-hr.left-10;
 if(left+w>hr.width)left=hr.width-w;if(left<0)left=0;
 p.style.left=left+'px';p.style.top=(cr.bottom-hr.top+8)+'px';p.style.width=w+'px';
 p.style.setProperty('--ax',Math.max(10,Math.min(w-30,cr.left-hr.left-left+10))+'px');
}
function record(id,val){
 const t=ITEM[id];
 S.log.push({reviewId:'brd_'+(1000+S.log.length+1),decision:val,figure:t.k,draftValue:t.d,bocValue:t.b,bocEffective:t.e,surface:S.view==='single'?'social-ai-chat':'calendar-generator',userId:'user_jane',actingAsAdvisorId:null,decidedAt:'2026-12-09T17:42:00Z'});
}
function decide(list,val,after){
 if(S.busy)return;
 S.busy=list.join(',')+':'+(val==='accepted'?'acc':'keep');S.err='';render();
 setTimeout(()=>{
  S.busy=null;
  if(S.sim==='err'){S.err='x';render();return;}
  list.forEach(i=>{S.dec[i]=val;record(i,val);});
  S.toast='Recorded ('+list.length+')';
  if(after)after();render();
 },550);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-k],button[data-t],[data-a]');if(!b)return;
 if(b.dataset.k){const k=b.dataset.k,v=b.dataset.v;if(k==='view'){S.view=v;S.n=v==='sched'?3:2;S.pop='';S.dlg=OPT==='c'&&v==='sched';S.sel={};S.dec={};S.used=false;}else if(k==='n'){S.n=+v;S.dec={};S.sel={};S.pop='';S.dlg=OPT==='c'&&S.view==='sched';}else if(k==='sim'){S.sim=v;S.err='';}render();return;}
 if(b.dataset.t){const t=b.dataset.t;if(t==='reset'){S.dec={};S.sel={};S.pop='';S.log=[];S.err='';S.used=false;S.bulk=false;S.dlg=OPT==='c'&&S.view==='sched';}else S[t]=!S[t];render();return;}
 const a=b.dataset.a;const L=(b.dataset.ids||'').split(',').filter(Boolean);
 if(a==='acc')decide(L,'accepted');
 else if(a==='keep')decide(L,'rejected');
 else if(a==='chg'){L.forEach(i=>{delete S.dec[i];delete S.sel[i];});S.err='';render();}
 else if(a==='pop'){S.pop=S.pop===b.dataset.id?'':b.dataset.id;S.err='';render();}
 else if(a==='closepop'){S.pop='';render();}
 else if(a==='clrerr'){S.err='';render();}
 else if(a==='next'){const n=undec()[0];if(n){S.pop=n;S.err='';render();const c=document.querySelector('.fchip.on');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center'});}}
 else if(a==='scrollto'){const first=document.querySelector('.rcard');if(first){first.scrollIntoView({block:'center'});}}
 else if(a==='use'){const st=statusOf(singleIds());if(S.today){S.used=true;render();}else if(OPT==='c'&&st==='pend'){S.dlg=true;render();}else if(st==='pend'){S.toast='Check the rate figures first';render();}else{S.used=true;render();}}
 else if(a==='back'){S.used=false;render();}
 else if(a==='dlgopen'){S.dlg=true;S.err='';render();}
 else if(a==='dlgclose'){S.dlg=false;S.err='';render();}
 else if(a==='sel'){S.sel[b.dataset.id]=b.dataset.v;S.err='';render();}
 else if(a==='selall'){ids().forEach(i=>{if(!S.dec[i])S.sel[i]=b.dataset.v;});render();}
 else if(a==='apply'){
  if(S.busy)return;S.busy='apply';S.err='';render();
  setTimeout(()=>{S.busy=null;if(S.sim==='err'){S.err='x';render();return;}ids().forEach(i=>{S.dec[i]=S.sel[i];record(i,S.sel[i]);});S.dlg=false;S.toast='Rate choices recorded ('+ids().length+')';if(S.view==='single')S.used=true;render();},600);}
 else if(a==='bulkask'){S.bulk=true;S.err='';render();}
 else if(a==='bulkno'){S.bulk=false;S.err='';render();}
 else if(a==='bulkyes'){const l=undec();decide(l,'accepted',()=>{S.bulk=false;});}
 else if(a==='sched'){S.toast='Scheduled (mock: nothing is sent)';render();}
});
window.addEventListener('resize',place);
render();
if(qs.get('done')==='acc'){ids().forEach(i=>S.dec[i]='accepted');render();}
if(qs.get('done')==='keep'){ids().forEach(i=>S.dec[i]='rejected');render();}
})();
