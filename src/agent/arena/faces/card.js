function card(c,n,kind='show'){
 const j=c.value>51,own=kind==='hand',t=own?'button':'div';
 return '<'+t+' data-v="'+c.value+'" data-suit="'+c.suit+'" class="card '+(j?'joker ':'')+(red(c)?'heart ':'')+'" style="--k:'+n+'" '+(own?'aria-label="'+c.rank+c.suit+'" aria-pressed="false"':'')+'>' + raidPrinter.draw(c,j)+'</'+t+'>'
}
