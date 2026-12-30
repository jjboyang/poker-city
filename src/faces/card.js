function mini(c,vert=false){let j=c.value>51;return '<span class="tiny '+(red(c)?'heart':'')+'">'+c.rank+(vert?'<br>':'')+(j?'王':c.suit)+'</span>'}
function card(c,n,kind='show'){
 const j=c.value>51,own=kind==='hand',t=own?'button':'div';
 return '<'+t+' data-v="'+c.value+'" data-suit="'+c.suit+'" class="card '+(j?'joker ':'')+(red(c)?'heart ':'')+'" style="--k:'+n+'" '+(own?'aria-label="'+c.rank+c.suit+'" aria-pressed="false"':'')+'>' + (!j&&(own||kind==='table')?printedFace(c):'<span class="id"><span class="rank '+(c.rank==='10'?'ten':'')+'">'+(j?(kind==='dense'?c.rank+'王':'JOKER'):c.rank)+'</span><span class="pip">'+(j?'♛':c.suit)+'</span></span>')+'</'+t+'>'
}
