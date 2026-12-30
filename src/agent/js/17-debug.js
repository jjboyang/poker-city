const extraTrials=false;
const scenariosB={battle:['对局结算','hand'],task:['任务奖励','gift'],offline:['离线收益','time']};
function debugB(choices){
 const capped=full();
 const tabs=Object.entries(scenariosB).map(([k,[label,key]])=>btn('view_'+k,(k==='battle'?hallGlyph(key):journalGlyph(key))+label,'scenarioTab',false,'aria-pressed="'+(scenario===k)+'"')).join('');
 const picker=!extraTrials?'':'<div class="scenarioTabs">'+tabs+'</div>';
 const resetButton=btn('resetB','重置 PLAN B','resetB');
 let body=choices;
 if(capped){
   body+=offDebug()+'<div class="modeNote">小蓝已达 Lv.'+limit()+(master()?'，已满级。':'，通过晋升考试后可继续升级。')+'</div>';
   if(eligible(3))body+='<div class="endDebug"><label for="endNumber">残局题号</label><input id="endNumber" inputmode="numeric" maxlength="3" placeholder="随机抽题">'+btn('testEnd','进入残局','tryEnd')+'</div>';
 }else{
   body+=picker;
   if(scenario==='battle')body+=simulationFields();
   else{
     const task=scenario==='task';
     const opts=[[1,'+100'],[5,'+500'],[10,'+1,000'],[20,'+2,000'],[toCap(),'到上限']];
     batch=Math.max(1,Math.min(batch,toCap()));
     body+='<div class="selector simulator"><div class="split simHeading"><strong>'+journalGlyph(task?'gift':'time')+'模拟领取</strong><span>'+(task?'完成每日任务':awayBalance()?'待收下 '+awayBalance()+' 小时见闻':offTiming())+'</span></div><div class="amountB">小蓝经验 <b>+'+fmt(batch*perGame)+'</b></div><div class="presetLine">'+opts.map(([n,t],i)=>btn('gain_'+n+'_'+i,t,'quickGame',n>toCap(),'aria-pressed="'+(batch===n&&(i<4||![1,5,10,20].includes(n)))+'"')).join('')+'</div><div id="simPreview" class="split">'+forecast()+'</div></div>';
   }
 }
 body+='<div class="debugFoot"><span>两个方案独立存档</span>'+resetButton+'</div>';
 const primary=capped?(master()?btn('backFile','小蓝档案'):btn('examInfo','晋升考试')):btn('simulate',scenario==='battle'?'模拟 '+batch+' 局':scenario==='task'?'模拟领取任务奖励':awayBalance()?'查看离线见闻':'模拟离线回归','cta',false,'id="simGo"');
 show('trialPanel','调试 · 成长方案',examShortcut()+body,act(btn('lobbyH','回到牌馆','cta blue'),primary));
}
function actionB(id){
 if(dialog==='trialPanel'){
   if(id==='resetB'){show('reset','重置 PLAN B？','<p>请选择起点，本方案的进度和收益会清空。<br>PLAN A 的进度不受影响。</p>',act(btn('debug','取消','cta blue'),btn('rookieStart','Lv.10 见习'),btn('resetNowB','Lv.27 进阶')));return true}
   if(id.startsWith('view_')){
     scenario=id.slice(5);
     batch=Math.min(toCap(),scenario==='battle'?toNext():scenario==='task'?10:20);
     chooseMode();return true
   }
   if(id.startsWith('gain_')){batch=Number(id.split('_')[1]);chooseMode();return true}
 }
 if(dialog==='reset'&&id==='resetNowB'){freshPlan();allocation=exam=null;go('lobby');chooseMode();return true}
 if(id==='againDebug'){exam=null;go('lobby');chooseMode();return true}
 if(id==='takeB'){claimB();return true}
 if(id==='againPractice'){exam=null;go('home');startPractice();return true}
 if(id==='testB'){exam=null;hallFrom='lobby';go('hall');return true}
 if(id==='close'&&dialog==='takePrize')pendingB=null;
 if(id==='close'&&dialog==='battleEnd'){exam=null;go('lobby');return true}
 return hubAction(id)
}
function inventoryB(){
 const items=['skin','shield','cat'].map(k=>'<div class="hSlot">'+logPrize(k,'bagB')+'<strong>'+rewardLabels[k]+'</strong><small>× '+(received[k]||0)+'</small></div>');
 show('hBox','我的背包','<div class="hBag bInv">'+items.join('')+'</div>',act(backHub(),btn('life','见闻册')))
}

