// Shared raid deck. Both sandboxed frames use this same printer.
function raidDeck(){
const pipShapes={
 '♥':'M24 43C21 39 2 25 2 14C2 1 18 -1 24 10C30 -1 46 1 46 14C46 25 27 39 24 43Z',
 '♦':'M24 1L46 23L24 45L2 23Z',
 '♠':'M24 1C29 8 46 18 46 29C46 39 33 42 26 33Q26 39 32 45H16Q22 39 22 33C15 42 2 39 2 29C2 18 19 8 24 1Z',
 '♣':'M22 32C20 43 1 40 1 28C1 20 8 16 16 19C6 11 14 1 24 1S42 11 32 19C40 16 47 20 47 28C47 40 28 43 26 32Q26 39 32 45H16Q22 39 22 32Z'
};
function printedFace(c){
 const pip='<svg class="suitInk" aria-hidden="true" viewBox="0 0 48 46"><path fill="currentColor" d="'+pipShapes[c.suit]+'"/></svg>';
 const width=c.rank==='10'?56:/[AKQ]/.test(c.rank)?48:/[J]/.test(c.rank)?36:40;
 return '<span class="id printed"><svg class="rankInk" preserveAspectRatio="none" aria-hidden="true" viewBox="0 0 60 70"><text fill="currentColor" x="30" y="56" text-anchor="middle" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+c.rank+'</text></svg>'+pip+'</span>'+pip
}

function draw(c,j){
 if(!j)return printedFace(c);
 return '<svg class="jokerInk" aria-hidden="true" viewBox="0 0 44 202" fill="currentColor"><text x="22" y="29 60 91 122 153" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="33"><tspan x="22">J</tspan><tspan x="22">O</tspan><tspan x="22">K</tspan><tspan x="22">E</tspan><tspan x="22">R</tspan></text><path d="M5 172L14 180 22 166 30 180 39 172 35 191H9ZM9 194H35V198H9Z"/><circle cx="22" cy="164" r="3"/><circle cx="4" cy="170" r="3"/><circle cx="40" cy="170" r="3"/></svg>'
}
function examFace(card,cls,label){
 const j=card>=52,r=cardName(card),s=suit(card);
 const props=label?'aria-label="'+s+r+'"':'aria-hidden="true"';
 return '<span class="'+cls+' deckFace'+(red(card)?' rouge':'')+(j?' joker':'')+'" '+props+'>'+draw({rank:r,suit:s},j)+'</span>'
}
return {draw,examFace}
}
const raidPrinter=raidDeck();
const deckScript='const raidPrinter=('+raidDeck.toString()+')();';
