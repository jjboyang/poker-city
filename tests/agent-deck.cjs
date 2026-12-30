const {ctx, vm, assert} = require('./agent-context.cjs');
const run = code => vm.runInContext(code, ctx);
const {arenaDocument, speedDocument, matchCard, cardName, suit, red} =
  run('({arenaDocument, speedDocument, matchCard, cardName, suit, red})');
const script = page => page.split('<script>')[1].split('</script>')[0];
const arena = script(arenaDocument);
const speed = script(speedDocument);
for (const doc of [arenaDocument, speedDocument]) {
  assert(!/\/\*(RAID_PRINTER|DECK_STYLE)\*\/|\{\{asset:/.test(doc));
  new vm.Script(script(doc));
}

// Run only the actual renderers, without starting a table or attaching DOM listeners.
function between(src, start, end) {
  const i = src.indexOf(start), j = src.indexOf(end, i + start.length);
  assert(i >= 0 && j > i, start);
  return src.slice(i, j);
}
const line = (src, start) => between(src, start, '\n') + '\n';
const speedFace = vm.runInNewContext(
  speed.slice(0, speed.indexOf('const $=id=>')) + line(speed, 'function face(card)') + 'face');
const raid = vm.runInNewContext(
  between(arena, 'const raidPrinter=', 'function roleCorner()') +
  line(arena, 'const byRank=') + line(arena, "const ranks=['3'") +
  between(arena, 'function textMini(c)', 'function updateHUD()') +
  between(arena, 'function card(c,n,', 'function pickedMove()') + '({card,textMini,ranks,suits})');
const unique = new Set();
for (let id = 0; id < 54; id++) {
  const face = matchCard(id), ink = face.slice(face.indexOf('>') + 1, -7);
  unique.add(face);
  assert.equal(face.includes(' rouge'), red(id));
  assert(ink.includes('<svg') && !ink.includes('undefined'));
  if (id < 52) assert(ink.includes('>' + cardName(id) + '</text>'));
  else assert(ink.includes('jokerInk'));
  // The table and the exams number suits in different orders.
  const value = id < 52 ? 4 * (id >> 2) + raid.suits.indexOf(suit(id)) : id;
  const c = {value, rank: id < 52 ? raid.ranks[value >> 2] : cardName(id)[0], suit: suit(id) || '王'};
  const versions = [speedFace(id), raid.textMini(c), ...['hand','table','show'].map(k => raid.card(c,0,k))];
  versions.forEach((html,i) => {
    assert(html.includes(ink), 'SVG mismatch for card ' + id);
    assert.equal(html.includes(i ? 'heart' : 'rouge'), red(id));
  });
}
assert.equal(unique.size, 54);
console.log('PASS 54 cards, 270 comparisons across exam, speed, HUD, hand, play and reveal');
run(`
  assert.equal(endBank.length,476);
  let turns=0;
  for(const q of endBank){
    const ex=new OpenExam(q,true);
    for(let i=0;!ex.over;i++){
      assert(i<55, 'stalled puzzle '+q.id);
      const h=ex.hand;
      const cards=h.turn?undefined:ex.brain.intent(h.hands,h.previous).cards;
      assert(ex.step(cards),'invalid move in puzzle '+q.id);
      turns++;
    }
  }
  console.log('PASS',endBank.length,'endgames,',turns,'turns');
`);
