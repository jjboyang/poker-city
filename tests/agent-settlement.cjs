const fs=require('fs'),vm=require('vm'), assert=require('assert/strict');
const code=fs.readFileSync(require('path').join(__dirname, '../dist/斗牌城_Agent升级与晋升.html'),'utf8').split('<script>')[1].split('</script>')[0];
const nodes={},ctx=vm.createContext({console,assert,document:{body:{appendChild(){}},createElement:()=>({setAttribute(){},addEventListener(){},style:{},focus(){},remove(){}}),head:{appendChild(){}},getElementById:id=>nodes[id]??={dataset:{},setAttribute(){},style:{setProperty(){}},addEventListener(){}}},addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},innerWidth:1366,innerHeight:768});
vm.runInContext(code,ctx);
vm.runInContext("animateB=()=>{};stagePoint=()=>[1,1];document.getElementById('modal').firstElementChild={querySelector(){}};document.getElementById('modal').querySelectorAll=()=>[];lobbyGainB=()=>{};document.getElementById('modal').querySelector=()=>({getBoundingClientRect:()=>({})});",ctx);
const run=s=>vm.runInContext(s,ctx);
for(const plan of ["A","B"]){
 run("mode='"+plan+"';freshPlan();go('lobby');enterArena()");
 const html=run("raidSession.frame.srcdoc");
 const cut=(a,b)=>{const j=html.indexOf(a);assert(j>0);const k=html.indexOf(b,j);assert(k>j);return html.slice(j,k)}
 let receive;
 const testCtx=vm.createContext({console,assert,view:"outcome",addEventListener(t,f){receive=f},parent:{postMessage(ev){assert.equal(ev.action,"settle");ctx.ev=ev;run("recordArena(raidSession,ev);recordArena(raidSession,ev)")}}})
 ctx.sendRise=d=>receive({source:testCtx.parent,data:d});run("raidSession.frame.contentWindow={postMessage:sendRise};if(inB())career.xp=900");
 vm.runInContext(cut('const hallState=','function requestExit')+cut('const titles=[','const panorama=')+cut('function saveRound(', 'const fameIcon=')+`
 // These suites isolate base match rewards. agent-lucky covers the activity ledger.
 const lucky={alignWallet(){},rememberGrowth(){},settle(){}},example='',isTeamDemo=()=>false;
 let rendered='',count=0;
 const report={querySelector(){return !!rendered},insertAdjacentHTML(where,s){rendered=s;count++}};
 const $=id=>({querySelector:selector=>{assert.equal(selector,'.teamEnd .reportBlock');return report}});
 assert(!roundRise(null));assert(!roundRise({start:27,lv:27}));
 let nm=['我','小蓝','小金','凌锋'],historyList=[],points,round,roundFactors=[],phase='played',p={winner:'landlord'},initialIds=[0,2,1],ids=[0,2,3],landlord=0,mult=8,high=()=>2,practice=false,appliedResult=null,profileFame=hallState.fame,ping=()=>{},announceWinner=()=>{};
 finish();assert(historyList.at(-1).growth);if(hallState.books)assert(roundRise(historyList.at(-1).growth).includes('可升级'));if(!hallState.books)assert(roundRise(historyList.at(-1).growth).includes('Lv.28'));reportToHall(historyList.at(-1));assert.equal(hallState.gold,14460);
 assert.equal(count,1);assert(rendered.includes('levelRibbon'));assert(!rendered.includes('rrTag'));assert(rendered.includes(hallState.books?'小蓝可升级':'小蓝升级'));assert(!rendered.includes('经验'));
 showRoundRise(historyList.at(-1));assert.equal(count,1);
 p.winner='farmers';mult=12;finish();assert.equal(hallState.gold,12060);assert(!historyList.at(-1).growth);
 practice=true;finish();assert.equal(paidRounds,2);assert.equal(hallState.gold,12060);assert(!historyList.at(-1).growth);
 `,testCtx)
 run("assert.equal(career.gold,12060);assert.equal(venue.fame,1520);assert.equal(career.raids,5);assert.equal(venue.inbox.length,8);assert.equal(career.books[1],inB()?0:17);assert.equal(career.xp,inB()?100:300);raidSession=null")
 console.log(plan,'PASS official scoring, no duplicate credit, demo excluded, plan growth');
}
run(`
mode='A';freshPlan();go('lobby');handle('debug');assert(!$('modal').innerHTML.includes('模拟离线'));
career.books=[1,1,0];career.gold=9800;assert(!canTrainAfterRaid());career.books[0]++;assert(canTrainAfterRaid());career.gold=139;assert(!canTrainAfterRaid());career.gold=140;assert(canTrainAfterRaid());career.gold=9999;career.books=[0,0,1];career.lv=29;assert(!canTrainAfterRaid());career.lv=30;assert(!canTrainAfterRaid());
mode='B';freshPlan();go('lobby');handle('debug');assert(!/任务奖励|离线收益|模拟离线/.test($('modal').innerHTML));assert($('modal').innerHTML.includes('升一级'));
`)
console.log('PASS: stock, gold, overflow, level cap and hidden scenarios')
