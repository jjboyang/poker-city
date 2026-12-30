function textMini(c){
 return '<span class="tiny '+(c.value>=52?'isJ ':'')+(red(c)?'heart':'')+'">'+raidPrinter.draw(c,c.value>=52)+'</span>'
}
