const {ctx, vm, assert} = require('./agent-context.cjs');
const run = code => vm.runInContext(code, ctx);
const speed = run('speedDocument');
assert(!/@@\w+@@|\/\*(DECK_STYLE|RAID_PRINTER)\*\//.test(speed));
const script = speed.split('<script>')[1].split('</script>')[0];
new vm.Script(script);
const model = script.slice(0, script.indexOf('const $=id=>'));
vm.runInNewContext(model + `
for (const [need, expected] of [[8, 120], [12, 180]]) {
  const game = new CourseGame(() => .44);
  const tile = game.belt.find(t => rank(t.card) === need);
  game.swipe(tile.id);
  assert.equal(game.score, expected);
  game.swipe(tile.id);
  assert.equal(game.hits, 1);
  game.tick(31);
  assert(game.done);
  game.swipe(game.belt[0].id);
  assert.equal(game.score, expected);
}
`, {assert});
run(`
for(const plan of ['A','B']){
  mode=plan;
  freshPlan();
  Object.assign(career,{rank:0,lv:10,xp:0,raids:3});
  go('hall');
  const saved=JSON.stringify(career);
  const finish=(source,score)=>emit('message',{source,data:{
    channel:'blue-speed', type:'finish', hits:5, best:3, wilds:1, score
  }});
  enterRecognition(true);
  finish(speedFrame.contentWindow,900);
  assert(exam.preview && exam.passed && dialog==='result');
  assert.equal(JSON.stringify(career),saved);
  exitRecognition();
  handle('start');
  assert.equal(screen,'recognition');
  const oldFrame=speedFrame.contentWindow;
  finish({},900);
  finish(oldFrame,5000);
  assert(!exam.over);
  finish(oldFrame,899);
  assert(!exam.passed && dialog==='result');
  assert.equal(JSON.stringify(career),saved);
  handle('speedAgain');
  finish(oldFrame,900);
  assert(!exam.over);
  const again=speedFrame.contentWindow;
  finish(again,900);
  assert.equal(career.rank,1);
  assert.equal(dialog,'success');
  assert($('modal').innerHTML.includes('passReport'));
  const after=JSON.stringify(career);
  finish(again,900);
  assert.equal(JSON.stringify(career),after);
  for(const rank of [1,3]){
    freshPlan();
    Object.assign(career,{rank,lv:10*(rank+1),xp:0,raids:3});
    go('hall');
    handle('start');
    assert(teamExamOnly(exam));
    handle('skipTeamExam');
    assert.equal(career.rank,rank+1);
    assert.equal(dialog,'success');
  }
  console.log('PASS',plan,'recognition scoring, preview, retry, automatic promotion and team exams');
}
`);
