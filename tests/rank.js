async () => {
  const assert=(cond,why)=>{if(!cond)throw Error(why+' '+[view,phase,modal].join('/'))};
  const until=async f=>{
    const end=performance.now()+11000;
    while (!f()) {
      if(performance.now()>end)throw Error('timeout '+f);
      await new Promise(requestAnimationFrame);
    }
  };
  const click=name=>document.querySelector('button[data-a="'+name+'"]').click();
  const stored=()=>localStorage.getItem('dp-lucky-arena-1228-v1');
  await until(()=>$('lcEntry').firstChild);
  const before=stored();
  const inspect=()=>{
    const row=$('lcLine');
    row.querySelector('.rankInfo').click();
    const help=$('lcAgentHelp'), clock=$('lcRankTime'), back=document.querySelector('.infoReturn');
    assert(clock && help && back?.textContent==='返回结算','missing panel controls');
    assert(!document.querySelector('#lcPane [data-a="lcLab"]'),'trial leaked into details');
    const skin=el=>{
      const s=getComputedStyle(el);
      return [s.borderRadius,s.backgroundImage,s.color,s.textShadow,s.boxShadow].join('|');
    };
    assert(skin(back)===skin(document.querySelector('#lcActions .retryArena')),'main primary style');
    assert(skin(help)===skin(document.querySelector('#lcActions .leaveArena')),'main secondary style');
    const clockBounds=clock.parentElement.getBoundingClientRect(), canvas=$('lcCanvas').getBoundingClientRect();
    const [x,y]=point({clientX:clockBounds.x+clockBounds.width/2,clientY:clockBounds.y+clockBounds.height/2});
    assert(Math.abs(x-800)<2 && Math.abs(y-641)<3 && /^\d\d:\d\d:\d\d$/.test(clock.textContent),'countdown alignment');
    const corner=point({clientX:canvas.left,clientY:canvas.top});
    const rotated=Math.abs(corner[1])>1;
    const hitX=1207/1672, hitY=672/941;
    $('lcCanvas').dispatchEvent(new MouseEvent('click',{
      clientX:canvas.left+canvas.width*(rotated?1-hitY:hitX),
      clientY:canvas.top+canvas.height*(rotated?hitX:hitY)
    }));
    assert(back.isConnected && !$('lcMask').hidden,'removed trial button still responds');
    help.click();
    assert(help.getAttribute('aria-expanded')==='true','agent details unavailable');
    back.click();
    assert($('lcMask').hidden && !$('dock').inert && stored()===before,'details exit');
  };
  const receipt=(tier)=>{
    const row=$('lcLine');
    assert(!modal && !$('dock').inert && !$('reel').parentNode.inert,'locked');
    assert(row.dataset.tier===String(tier)&&row.classList.contains('rankLanded'),'landing');
    assert(row.querySelector('img').alt===(tier===1?'白银':'黄金') && row.querySelector('.lcTrack b').textContent==='0/3','next target');
    assert(!row.querySelector('.lcTrack').closest('button') && !row.querySelector('.clock9').closest('button'),'progress shares the rank button');
    assert(row.querySelector('.rankName').closest('button').dataset.a==='lcInfo','missing rank details');
    const ms=Number(row.querySelector('.clock9').dataset.end)-Date.now();
    assert(ms>7150000&&ms<=7200000,'invalid expiry');
    const anims=row.getAnimations({subtree:true}).map(a=>a.animationName);
    assert(reduced ? !anims.length : anims.includes('rankCatch') && anims.includes('rankRise'),'local feedback');
    assert(stored()===before,'practice changed live progress');
    click('factors');
    assert(!$('factorPanel').hidden,'input intercepted');
    const factors=[...$('factorPanel').querySelectorAll('li b')].map(n=>+n.innerText.replace('×',''));
    assert(factors.reduce((a,b)=>a*b,1)===historyList.at(-1).factor,'preview multiplier');
    click('factors');
  };
  for(const tier of [1,2]){
    click('lcLab');
    const panel=document.querySelector('.motionLab');
    assert(panel.scrollHeight<=panel.clientHeight+1,'trial overflow');
    click('lcUpgrade'+(tier-1));
    await until(()=>$('lcLine')?.classList.contains('rankIncoming'));
    const row=$('lcLine'), icon=row.querySelector('img');
    assert(!reduced || icon.complete,'missing tier image');
    const bounds=icon.getBoundingClientRect();
    const p=point({clientX:bounds.left+bounds.width/2,clientY:bounds.top+bounds.height/2});
    assert(p[0]>550 && p[0]<950 && p[1]>660 && p[1]<720,'wrong target');
    await until(()=>$('lcMask').hidden);
    receipt(tier);
    inspect();
  }
  click('lcLab');click('lcUpgrade0');
  $('lcCanvas').click();receipt(1);
  click('lcLab');click('lcCase2');
  await until(() => !$('lcCanvas').hidden && !$('lcMask').hidden);
  $('lcCanvas').click();
  assert($('lcLine').classList.contains('rankIncoming') && !$('lcMask').hidden,'draw skip skipped promotion');
  $('lcCanvas').click();receipt(1);
  click('lcLab');click('lcCase4');
  await until(() => !$('lcCanvas').hidden && !$('lcMask').hidden);
  $('lcCanvas').click();
  assert($('lcLine').className==='rankRenewed' && $('lcLine').dataset.tier==='2','false promotion');
  assert(!document.querySelector('.rankIncoming')&&stored()===before,'dangling film');
  return 'both tiers, destination, time, skip, renewal, input and live isolation';
}
