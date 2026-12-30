function textMini(c){
 return c.value>=52?'<span class="tiny isJ '+(red(c)?'heart':'')+'">'+c.rank+'<br>王</span>':mini(c,true)
}
