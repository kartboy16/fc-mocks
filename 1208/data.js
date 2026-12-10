/* #1208 fixtures: generic names only. Error text is PLACEHOLDER copy. */
window.FC1208 = {
  owner: 'Jane Advisor',
  stuckMin: 15,            // proposed: processing for 15+ min = Stuck (matches the 15 min lease)
  oldMin: 1440,            // 24 h: past the auto-reclaim cutoff, ask for a confirm before retry
  rows: [
    {id:'r1', title:'What the federal budget means for your RRSP', sub:'Scheduled Nov 6, 2026 · 9:00 AM', ex:'A plain-language look at the changes that matter for retirement savers, and three things to review before year end.', col:['#3f51b5','#7986cb'], g:'B',
     status:'processing', ageMin:47520, since:'Nov 6, 9:00 AM', attempts:1, outcome:'ok', soc:'Social · Facebook waiting', em:null,
     err:{plain:'This post has been publishing for 33 days and never finished.', tech:'PLACEHOLDER: processing since 2026-11-06T09:00 (no result). No error recorded.', more:'Publishing started Nov 6 at 9:00 AM and never finished. It is past automatic recovery, so it needs a retry. Retry checks your news page first, so it will not post twice.'}},
    {id:'r2', title:'Year-end tax planning checklist', sub:'Scheduled Dec 8, 2026 · 8:00 AM', ex:'Ten items to tick off before December 31, from charitable gifts to RRSP contributions and TFSA room.', col:['#00897b','#4db6ac'], g:'Y',
     status:'failed', attempts:3, outcome:'fail2', soc:'Social · Facebook waiting', em:'Email · scheduled',
     err:{plain:'We could not reach your news page after 3 tries.', tech:'PLACEHOLDER: ETIMEDOUT contacting https://example.com/wp-json (30 s). 3 of 3 attempts used.', more:'We tried 3 times on Dec 8 between 8:00 and 8:20 AM and your news page did not answer. If your news page is online now, Retry should work. If it keeps failing, contact support.'}},
    {id:'r3', title:'Market update: week of December 7', sub:'Publishing now', ex:'A short note on what moved markets this week and what it means for long-term investors.', col:['#ef6c00','#ffb74d'], g:'M',
     status:'processing', ageMin:2, since:'2 min ago', attempts:1, outcome:'ok', soc:'Social · Facebook waiting', em:null, err:null},
    {id:'r4', title:'Holiday office hours and year-end deadlines', sub:'Scheduled Dec 9, 2026 · 4:45 PM', ex:'When the office is open over the holidays, plus the dates clients should send documents by.', col:['#6a1b9a','#ba68c8'], g:'H',
     status:'processing', ageMin:38, since:'38 min ago', attempts:1, outcome:'adopt', soc:null, em:null,
     err:{plain:'Publishing has been running for 38 minutes. It may be stuck.', tech:'PLACEHOLDER: processing since 2026-12-09T16:45, lease (15 min) expired, no heartbeat.', more:'Publishing started today at 4:45 PM and has not finished. Most posts finish in under a minute. Retry checks your news page first, so it will not post twice.'}},
    {id:'r5', title:'Five questions to ask before you retire', sub:'Scheduled Dec 11, 2026 · 9:00 AM', ex:'Retirement is a big step. These five questions can help you feel ready.', col:['#c62828','#e57373'], g:'Q',
     status:'pending', attempts:0, soc:'Social · Facebook scheduled', em:'Email · scheduled', err:null},
    {id:'r6', title:'TFSA or RRSP: which one first?', sub:'Scheduled Dec 15, 2026 · 7:30 AM', ex:'Both accounts help you save on tax. Here is a simple way to decide where the next dollar goes.', col:['#1565c0','#64b5f6'], g:'T',
     status:'pending', attempts:0, soc:null, em:null, err:null},
    {id:'p1', title:'Rate decision: what it means for your mortgage', sub:'Published Dec 8, 2026 · 10:00 AM', ex:'The latest rate announcement and how it may affect variable and fixed mortgage holders.', col:['#2e7d32','#81c784'], g:'R', status:'published', soc:'Social · 2 live', em:'Email · sent', err:null},
    {id:'p2', title:'Three habits of confident savers', sub:'Published Dec 5, 2026 · 9:00 AM', ex:'Small routines that make a big difference over time.', col:['#455a64','#90a4ae'], g:'S', status:'published', soc:null, em:null, err:null},
    {id:'p3', title:'Back to school: saving for education', sub:'Published Dec 1, 2026 · 8:00 AM', ex:'An overview of education savings options and how to get started.', col:['#ad1457','#f06292'], g:'E', status:'published', soc:'Social · Facebook live', em:null, err:null}
  ],
  failAgain:{plain:'Your news page still did not respond.', tech:'PLACEHOLDER: ETIMEDOUT contacting https://example.com/wp-json (30 s). Retry 1 of 1 manual.', more:'We tried again just now and your news page still did not answer. Check that your news page is online, then retry. If it keeps failing, contact support.'},
  copy:{
    retryHelp:'We check your news page first. If the post is already live there, we mark it published and do not post it again.',
    ok:'Published to your news page.',
    adopt:'This post was already live on your news page, so we marked it published. Nothing was posted twice.',
    nonOwner:'Only the account owner can retry. Ask Jane Advisor.'
  }
};
