const speedDocument={{speed}}.replace(/@@(\w+)@@/g,(_,k)=>art[k]).replace('/*RAID_PRINTER*/',()=>deckScript).replace('/*DECK_STYLE*/',()=>$('deckStyle').textContent);
const arenaDocument={{arena}}.replace('/*RAID_PRINTER*/',()=>deckScript);
bootLife();
