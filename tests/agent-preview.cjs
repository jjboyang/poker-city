const fs=require('fs'),vm=require('vm'), assert=require('assert/strict');
const code=fs.readFileSync(require('path').join(__dirname, '../dist/斗牌城_Agent升级与晋升.html'),'utf8').split('<script>')[1].split('</script>')[0];
const nodes={},ctx=vm.createContext({console,assert,document:{body:{appendChild(){}},createElement:()=>({setAttribute(){},addEventListener(){},style:{},focus(){},remove(){}}),head:{appendChild(){}},getElementById:id=>nodes[id]??={dataset:{},setAttribute(){},style:{setProperty(){}},addEventListener(){}}},addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},innerWidth:1366,innerHeight:768});
vm.runInContext(code,ctx);
vm.runInContext("animateB=()=>{};stagePoint=()=>[1,1];document.getElementById('modal').firstElementChild={querySelector(){}};document.getElementById('modal').querySelectorAll=()=>[];lobbyGainB=()=>{};document.getElementById('modal').querySelector=()=>({getBoundingClientRect:()=>({})});",ctx);
vm.runInContext(`
$('scene').querySelector=()=>null;
for(const capped of [false,true]){
 mode='A';freshPlan();go('lobby');
 if(capped){career.lv=30;career.gold=0;career.books=[0,0,0]}
 const snapshot=()=>JSON.stringify([career,venue,hours,mode,bag]);
 let before=snapshot();
 for(let i=0;i<2;i++){
 handle('debug');assert($('modal').innerHTML.includes('模拟攻擂胜利结算'));
 handle('previewRaidA');assert.equal(screen,'arena');assert.equal(dialog,'');
 const session=raidSession;
 handle('previewRaidA');assert.equal(raidSession,session);
 assert.equal(JSON.parse(session.frame.srcdoc.split('const hallState=')[1].split(';')[0]).preview.growth.ready,true);
 exitArena();assert.equal(screen,'lobby');assert.equal(snapshot(),before)
 }
}
mode='B';freshPlan();go('lobby');handle('debug');assert(!$('modal').innerHTML.includes('模拟攻擂胜利结算'));
handle('previewRaidA');assert(!raidSession);assert.equal(dialog,'trialPanel')
`,ctx);
console.log('PASS preview-only on PLAN A, no mutation, normal & capped/broke, repeat & exit')
vm.runInContext(`
go('home');assert($('panel').innerHTML.includes('data-act="raidH"'));assert($('panel').innerHTML.includes('去攻擂'));
handle('raidH');assert.equal(screen,'arena');assert(raidSession);assert.equal(JSON.parse(raidSession.frame.srcdoc.split('const hallState=')[1].split(';')[0]).preview,null);
exitArena();go('home');career.gold=25;handle('raidH');assert(!raidSession);assert($('modal').innerHTML.includes('金币不足'));
`,ctx)
console.log('PASS B profile opens real match and checks available coins')
