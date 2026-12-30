// A fresh offline document per suite. Time advances only when the test asks for it.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../dist/斗牌城_Agent升级与晋升.html'), 'utf8');
const nodes = new Map();
const events = new Map();
const clock = {now: 0};
function element() {
  return {
    dataset: {}, style: {setProperty() {}}, classList: {toggle() {}},
    setAttribute() {}, addEventListener() {}, focus() {}, remove() {}
  };
}
const document = {
  body: {appendChild() {}}, head: {appendChild() {}},
  createElement: () => ({...element(), contentWindow: {postMessage() {}}}),
  getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, element());
    return nodes.get(id);
  }
};
document.getElementById('deckStyle').textContent = html.split('<style id="deckStyle">')[1].split('</style>')[0];
const ctx = vm.createContext({
  console, assert, document, clock, matchMedia: () => ({matches: true}), performance: {now: () => clock.now},
  addEventListener(type, listener) {
    if (!events.has(type)) events.set(type, []);
    events.get(type).push(listener);
  },
  emit(type, event) {for (const fn of events.get(type) || []) fn(event)},
  setTimeout() {}, clearTimeout() {}, setInterval() {}, innerWidth: 1366, innerHeight: 768
});
ctx.window = ctx;
vm.runInContext(html.split('<script>')[1].split('</script>')[0], ctx);
vm.runInContext(`
  animateB=()=>{};
  stagePoint=()=>[1,1];
  lobbyGainB=()=>{};
  $('modal').firstElementChild={querySelector(){}};
  $('modal').querySelectorAll=()=>[];
  $('modal').querySelector=()=>({getBoundingClientRect:()=>({}),querySelector:()=>({})});
`, ctx);
module.exports = {ctx, vm, assert};
