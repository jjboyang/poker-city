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
 ctx.sendRise=d=>receive({source:testCtx.parent,data:d});run("raidSession.frame.contentWindow={postMessage:sendRise};");
 vm.runInContext(cut('const hallState=','function requestExit')+cut('const titles=[','const panorama=')+cut('function saveRound(', 'const fameIcon=')+`
 // These suites isolate base match rewards. agent-lucky covers the activity ledger.
 const lucky={alignWallet(){},rememberGrowth(){},settle(){}},example='',isTeamDemo=()=>false;
 let rendered='',count=0;
 const report={querySelector(){return !!rendered},insertAdjacentHTML(where,s){rendered=s;count++}};
 const $=id=>({querySelector:selector=>{assert.equal(selector,'.teamEnd .reportBlock');return report}});
 assert(!roundRise(null));assert(!roundRise({start:27,lv:27}));
 let nm=['我','小蓝','小金','凌锋'],historyList=[],points,round,roundFactors=[],phase='played',p={winner:'landlord'},initialIds=[0,2,1],ids=[0,2,3],landlord=0,mult=8,high=()=>2,practice=false,appliedResult=null,profileFame=hallState.fame,ping=()=>{},announceWinner=()=>{};

 for(let n=1;n<=28;n++){
  historyList=[];paidRecord=null;rendered='';count=0;appliedResult=null;
  p.winner=n%2?'farmers':'landlord';view='outcome';finish();
  const expected=hallState.books?n%2===0:[7,17,27].includes(n);
  assert.equal(count,+expected);
  if(n<=3||(!hallState.books&&expected))console.log(n,p.winner,rendered.match(/aria-label="(.*?)"/)?.[1]||'-')
 }
 assert.equal(paidRounds,28)
 `,testCtx);
 console.log(plan,run('JSON.stringify({lv:career.lv,xp:career.xp,round:raidSession.round,medium:career.books[1]})'));run('raidSession=null');
}
