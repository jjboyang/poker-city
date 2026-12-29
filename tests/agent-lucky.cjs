const fs=require('fs'),vm=require('vm'), assert=require('assert/strict');
const code=fs.readFileSync(require('path').join(__dirname, '../dist/斗牌城_Agent升级与晋升.html'),'utf8').split('<script>')[1].split('</script>')[0];
const nodes={},ctx=vm.createContext({console,assert,document:{body:{appendChild(){}},createElement:()=>({setAttribute(){},addEventListener(){},style:{},focus(){},remove(){}}),head:{appendChild(){}},getElementById:id=>nodes[id]??={dataset:{},setAttribute(){},style:{setProperty(){}},addEventListener(){}}},addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},innerWidth:1366,innerHeight:768});
vm.runInContext(code,ctx);
vm.runInContext("animateB=()=>{};stagePoint=()=>[1,1];document.getElementById('modal').firstElementChild={querySelector(){}};document.getElementById('modal').querySelectorAll=()=>[];lobbyGainB=()=>{};document.getElementById('modal').querySelector=()=>({getBoundingClientRect:()=>({})});",ctx);
const run=s=>vm.runInContext(s,ctx);
// Exercise the shipped arena ledger against the real parent handlers without canvas animation.
for (const plan of ['A','B']) {
  run("mode='"+plan+"';freshPlan();go('lobby');enterArena()");
  const html=run("raidSession.frame.srcdoc");
  const cut=(a,b)=>{
    const i=html.indexOf(a),j=html.indexOf(b,i+1);
    assert(i>=0&&j>i,a);
    return html.slice(i,j);
  };
  const room=vm.createContext({
    assert,clearTimeout(){},addEventListener(){},$:()=>({}),
    parent:{postMessage(ev){
      ctx.ev=ev;
      const handler=ev.action==='cards'?'receiveCards':'recordArena';
      // A duplicate notification cannot grant a second payout.
      run(handler+'(raidSession,ev);'+handler+'(raidSession,ev)');
    }}
  });
  const play=s=>vm.runInContext(s,room);
  play(cut('const hallState=','function requestExit')+
    "let practice=false,profileFame=hallState.fame,nm=[],titles=[],starDrop=false,battle=null,reportRound=null;function close(){}function present(){}"+
    cut('const LIMIT = 3,','const metals =')+
    cut("const entry = $('lcEntry')",'function avatar8(')+
    cut('function drawResult(','function shopSettle(')+
    cut('function strikeGold(','function priceStrike(')+
    cut('function commitHit(','// 偷袭使用室内场景')+
    cut('const handled = new WeakSet()', 'function presentRound(')+
    'const lucky={alignWallet,rememberGrowth};Math.random=()=>0;start(false);');
  const start=run('career.gold');
  const check=()=>{
    assert.equal(play('live.coins'),run('career.gold'));
    assert.equal(play('hallState.gold'),run('career.gold'));
    assert.equal(play('saveSeq'),run('raidSession.seq'));
  };
  play('const win={teamGain:200,fame:10};reportToHall(win);settle(win);settle(win);assert(live.pending);assert.equal(live.pts,0)');
  check();
  assert.equal(run('career.gold'),start+200);
  play('battle={};commitHit(0);commitHit(0);endStrike();assert.equal(live.pts,1);');
  check();
  assert.equal(run('career.gold'),start+210);
  play('const lose={teamGain:-100,fame:-10};reportToHall(lose);settle(lose);assert.equal(live.tier,1);assert.equal(live.pts,0);assert(live.last.coins>0)');
  check();
  assert.equal(run('career.gold'),start+110+play('live.last.coins'));
  const persisted=run('JSON.stringify([venue.cardStore,career])');
  play('practice=true;settle({teamGain:-100,fame:-10},3);assert.equal(state.shield,1);assert.equal(live.shield,0)');
  assert.equal(run('JSON.stringify([venue.cardStore,career])'),persisted);
  play('state=live;expire(live.end+1);assert.equal(live.tier,0);assert.equal(live.goal,2)');
  check();
  run("raidSession=null;go('lobby');enterArena()");
  assert.equal(JSON.parse(run("raidSession.frame.srcdoc").split('const hallState=')[1].split(';')[0]).cache['dp-lucky-arena-1228-v1'],play('JSON.stringify(live)'));
  run('raidSession=null');
  console.log(plan,'PASS attack, tier payout, wallet, preview, expiry and re-entry');
}
