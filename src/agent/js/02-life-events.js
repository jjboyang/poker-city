const city=(()=>{// Content only. Keys are stable save identifiers. Resolved copy and loot are
// snapshotted on each entry so balancing new rolls never changes an old gift.
                
                                        
const memories={
    loss:36, win:24, defend:48, friend:72, visit:24, host:24, failed:120,
    promoted:48, near:72, reunion:48, collection:48
};
                                   
                                                                       
                                                                                  
// A quiet beat still advances its thread and contact history.
const quiet=(event       )       =>({...event,storyOnly:true});
const play=(title       ,detail       ,tag        )       =>({kind:0,title,detail,tag});
const talk=(title       ,detail       ,tag        )       =>({kind:1,title,detail,tag});
const work=(title       ,detail       ,tag        )       =>({kind:2,title,detail,tag});
const routine           =[
    [play('练习算牌','记下了每轮打出的关键牌'),play('残局推演','试着把单张留到最后'),play('研究顺子','练了几种拆顺子的时机'),
     play('练习配合','琢磨怎样把牌权交给搭档'),play('拆牌练习','试着把散牌拼成连对'),play('翻阅牌谱','研究了高手的开局'),
     play('研究叫分','比较了几手有底气的起手牌'),play('练习收尾','反复试了三手牌的出法')],
    [talk('拜访{友}','一起切磋了一局残局'),talk('偶遇{友}','聊起各自的拿手牌型'),talk('约见{友}','在广场分享牌桌趣事'),
     quiet(talk('和{友}喝茶','聊到下次想试的配合')),talk('向{友}请教','交换了记牌的小窍门'),talk('给{友}捎信','分享了新发现的好牌谱'),
     quiet(talk('和{友}观战','一起猜高手会先出哪张牌')),quiet(talk('约{友}散步','路上聊起了有趣的对局'))],
    [work('招待牌客','为新手讲解了牌馆规则'),work('布置赛场','帮广场友谊赛摆好了牌桌'),work('商业街跑腿','帮店主送去一箱新牌'),
     work('帮忙整理','给学院牌谱分门别类'),work('准备茶点','给等候开局的客人送去点心'),work('临时记分员','为友谊赛记下每局得分'),
     quiet(work('帮忙带路','带新来的牌友熟悉城区')),work('整理展柜','把珍藏品擦得闪闪发亮','collect')]
];
                                                                 
const plans                    ={
    replay:{later:["想换个顺序再打一遍残局"],wish:'想想怎么赢回{对}那一局',steps:[play('重看和{对}的牌局','又看了一遍最后几手','review'),play('换个出法','试着换个顺序打完残局')],end:'那一局，我想换个出法再试试！'},
    comfort:{later:["想和{友}切磋几手","想试试{友}教我的办法"],wish:'输给{对}了，想找{友}聊聊',steps:[talk('找{友}聊聊','说起输给{对}的那一局','comfort'),talk('和{友}切磋','试了试朋友教的应对办法'),play('再试一次','把新办法用在模拟残局里')],end:'有朋友陪着练，输一局也没关系！'},
    earn:{later:["还想再接个记分的活"],wish:'想把输掉的金币慢慢挣回来',steps:[work('主动接活','输给{对}后去广场帮忙'),work('当起记分员','记好每轮的比分，拿到报酬')],end:'今天也帮你挣回一些金币！'},
    victory:{later:["想和{友}聊聊那手牌"],wish:'想记住赢下{对}的那一手',steps:[play('回味胜局','又看了一遍和{对}的对局','review'),talk('和{友}分享','一起讨论赢下那局的出法')],end:'下次咱们再来一次！'},
    defense:{later:["想把复盘心得用在守馆上"],wish:'想研究{对}怎么攻破牌馆的',steps:[play('查看防守战报','重看{对}进攻时的出法','review'),work('帮忙布防','把防守心得交给了值班员','guard')],end:'我把守馆要注意的地方记下了。'},
    bond:{later:["想和{友}组队打一场"],wish:'想跟{友}多熟悉一点',steps:[talk('拜访{友}','互相介绍了自己的拿手牌'),talk('和{友}组队','一起参加广场友谊赛','buddy')],end:'和{友}越来越有默契啦！'},
    returnVisit:{later:["点心包好了，去看看{友}吧"],wish:'想给{友}带个小礼物',steps:[work('帮店主打包','顺便学了一手包装小技巧'),talk('回访{友}','带去了一份亲手包的点心','buddy')],end:'{友}说下次还要一起玩！'},
    guest:{later:["想把买来的茶点摆好"],wish:'想给下次来访的客人备点茶',steps:[work('采购茶点','挑了几款适合牌馆的点心'),work('整理待客区','给等候区备好了热茶','guard')],end:'下次有客人来就能喝上热茶啦！'},
    exam:{later:["想再试试上次的考题"],wish:'想再练练考官那道难题',steps:[play('重看考核','把上次没过的考核想了一遍'),play('模拟考核','练了几种对付地主的出法')],end:'下次考核时，我想试试新办法。'},
    rank:{later:["想再练练收尾的时机"],wish:'想在晋升前练熟残局',steps:[play('准备考核','列出几种常见的收尾局面'),play('练习收尾','练了把牌权留给搭档的时机')],end:'我准备好和你一起考核啦！'},
    celebrate:{later:["想约{友}打一场庆祝一下"],wish:'想把晋升的好消息告诉{友}',steps:[talk('分享喜讯','和{友}聊起这次晋升'),talk('约{友}庆祝','打了一局轻松的友谊赛','buddy')],end:'{友}也替咱们高兴！'},
    collect:{later:["想去展馆打听一下碎片的线索"],wish:'想找找牌局皮肤的最后几片',steps:[work('逛收藏市集','帮摊主整理了牌面样品','collect'),work('整理收藏','帮展馆修补了画册','collect')],end:'我又打听到了一点收藏线索！'},
    practice:{later:["挑好了题，想试试送牌"],wish:'想试试新的收尾方式',steps:[quiet(play('挑选残局','找了几道只剩三手牌的题')),play('演练收尾','试着先送搭档一手小对子')],end:'想和你试试刚想到的配合！'},
    fair:{later:["想去帮忙给获胜的牌友发奖"],wish:'想去广场帮忙办场友谊赛',steps:[work('筹备比赛','在广场摆好了牌桌'),work('帮忙发奖','把奖品一份一份送到选手手里','collect')],end:'第一次帮忙办比赛，还挺有趣！'}
};
const reactions                         ={
    loss:['replay','comfort','earn'],win:['victory'],defend:['defense'],friend:['bond'],visit:['returnVisit'],
    host:['guest'],failed:['exam'],promoted:['celebrate'],near:['rank'],reunion:['bond'],collection:['collect']
};
const defaults=['practice','bond','fair'];
const skinCost=5;
const items={
    shield:{name:'护盾保护卡',icon:'ui/life-shield',hint:'启用后，抵消下次守馆失利的金币和耐久损失。'},
    skin:{name:'牌局皮肤碎片',icon:'ui/life-skin',hint:'集齐 '+skinCost+' 片，合成攻擂牌面「星海流金」。'},
    cat:{name:'招财猫碎片',icon:'',hint:'牌馆珍藏 · 招财猫的收藏碎片。'}
};
                               
                                              
                                                    
                                                                            
// A tagged row only participates at the matching story step. Generic results
// are still possible. Each successful roll supplies the event's only reward.
const drops       =[
    {tag:'comfort',id:'shield',weight:110,count:1,message:'{友}送了我一张护盾保护卡！'},
    {tag:'guard',id:'shield',weight:50,count:1,message:'帮忙布置时收到护盾保护卡！'},
    {tag:'buddy',id:'skin',weight:26,count:2,message:'{友}把珍藏的牌面碎片送给我了！'},
    {tag:'collect',id:'skin',weight:52,count:2,message:'发现了两片星海流金碎片！'},
    {tag:'review',id:'skin',weight:35,count:1,message:'复盘时翻到了牌局皮肤碎片！'},
    {kind:0,id:'growth',weight:19,count:50,message:'突然想通了另一种打法！'},
    {kind:1,id:'bonds',weight:18,count:25,message:'和{友}聊得很投缘！'},
    {kind:2,id:'coins',weight:20,count:550,message:'忙了一阵，收到了额外酬谢！'},
    {kind:1,friendOnly:true,id:'shield',weight:8,count:1,message:'{友}送了我一张护盾保护卡！'},
    {kind:0,id:'skin',weight:12,count:1,message:'书页里夹着一片牌局皮肤碎片！'},
    {kind:2,id:'cat',weight:10,count:2,message:'收到一对招财猫碎片！'},
    {id:'coins',weight:6,count:450,message:'今天收获了一袋金币！'},
    {id:'skin',weight:13,count:1,message:'拿到了星海流金的皮肤碎片！'},
    {id:'cat',weight:7,count:1,message:'找到了一片招财猫碎片！'}
];



const hour=3600000;
                                                                                                              
           
                                                                                          
                                                                                      
  
              
                                                                                                       
                      
  
                                                       
                                                                                      
const ordinary                  =[{id:'growth',count:30},{id:'bonds',count:15},{id:'coins',count:350}];
const newMind=()     =>({recent:[],thoughts:[],quietUntil:0,lastTitle:'',lastPlan:'',dry:0,lastContact:{}});
const timing={normal:24,important:48,maxMemories:16,guarantee:10};
const mix={trait:.60,memory:.25,wish:.15};
const mentor={key:'mentor',owner:'学院导师'};
function choose   (rows    ,weight                       ,ctx        ){
    const weights=rows.map(weight);
    let n=ctx.random()*weights.reduce((a,b)=>a+b,0);
    return rows.find((_,i)=>(n-=weights[i])<0)??rows[rows.length-1];
}
function words(s       ,friend         ,source        ){
    return s.replace(/\{友\}/g,friend.owner).replace(/\{对\}/g,source?.person?.owner??'对手');
}
function wish(t        ){
    const plan=plans[t.key];
    return words(plan.later[t.step-1]??plan.wish,t.friend,t.source);
}
function contact(m     ,at       ,c        ,except        ){
    const friends=c.friends.filter(f=>f.key!==except);
    return friends.length?choose(friends,f=>{
        const away=(at-(m.lastContact[f.key]??at))/hour;
        return 1+Math.min(2,(c.bonds[f.key]||0)/40)+Math.min(3,Math.max(0,away/24));
    },c):mentor;
}
function prune(m     ,at       ,c        ){
    m.recent=m.recent.filter(s=>s.at+memories[s.type]*hour>at);
    if(c.skin)m.recent=m.recent.filter(s=>s.type!=='collection');
    m.thoughts=m.thoughts.filter(t=>(!c.skin||t.key!=='collect')&&plans[t.key]?.steps[t.step]&&t.expires>at&&
        (t.friend.key===mentor.key||c.friends.some(f=>f.key===t.friend.key)));
}
function create(m     ,key       ,at       ,c        ,source        ){
    const person=source?.person;
    const friend=person&&['friend','visit','reunion'].includes(source .type)&&c.friends.some(f=>f.key===person.key)
        ?person:contact(m,at,c,person?.key);
    const duration=source?Math.min(timing.important,memories[source.type]):timing.normal;
    const t        ={key,step:0,born:at,expires:at+duration*hour,friend,source,missed:0};
    m.thoughts=[t,...m.thoughts.filter(v=>v.key!==key)].slice(0,2);
}
function reaction(s       ,c        ){
    // The same defeat can lead to analysis, reaching out, or earning back coins.
    return reactions[s.type].filter(k=>k!=='comfort'||c.friends.some(f=>f.key!==s.person?.key));
}
function rememberEvent(m     ,s       ,c        ){
    prune(m,s.at,c);
    if(s.person&&['visit','friend'].includes(s.type))m.lastContact[s.person.key]=s.at;
    // A real visit can fulfil the social step. Never pay for it a second time.
    if(s.type==='visit'&&s.person){
        const visit=m.thoughts.find(t=>t.friend.key===s.person .key&&plans[t.key].steps[t.step].kind===1);
        if(visit){
            visit.step++;visit.missed=0;
            prune(m,s.at,c);
            m.recent=[s,...m.recent.filter(v=>v.type!==s.type||v.person?.key!==s.person?.key)].slice(0,timing.maxMemories);
            return;
        }
    }
    if(s.type==='promoted'){
        m.thoughts=m.thoughts.filter(t=>!['rank','exam'].includes(t.key));
        m.recent=m.recent.filter(t=>!['near','failed'].includes(t.type));
    }
    if(s.type==='win'||s.type==='loss'){
        const relevant=(t       )=>['loss','win'].includes(t.type)&&t.person?.key===s.person?.key;
        m.recent=m.recent.filter(t=>!relevant(t));
        m.thoughts=m.thoughts.filter(t=>!t.source||!relevant(t.source));
    }
    m.recent=[s,...m.recent.filter(v=>v.type!==s.type||v.person?.key!==s.person?.key)].slice(0,timing.maxMemories);
    if(s.type==='near'&&m.thoughts.length)return;
    const choices=reaction(s,c);
    const key=choose(choices,k=>c.odds[plans[k].steps[0].kind]**2,c);
    create(m,key,s.at,c,s);
}
function maintain(m     ,at       ,c        ){
    prune(m,at,c);
    if(m.thoughts.length||m.quietUntil>at)return;
    const old=c.friends.find(f=>c.bonds[f.key]>=40&&m.lastContact[f.key]&&at-m.lastContact[f.key]>48*hour);
    if(old){rememberEvent(m,{type:'reunion',at,person:old},c);return;}
    const key=choose(defaults.filter(k=>k!==m.lastPlan),k=>c.odds[plans[k].steps[0].kind],c);
    create(m,key,at,c);
}
function activityOdds(m     ,at       ,c        ){
    const scores=[0,0,0];
    let strength=0;
    for(const s of m.recent){
        const age=(at-s.at)/(memories[s.type]*hour);
        if(age<0||age>=1)continue;
        strength=Math.max(strength,1-age);
        const keys=reaction(s,c);
        for(const k of keys){
            const i=plans[k].steps[0].kind;
            scores[i]+=(1-age)*c.odds[i]/keys.length;
        }
    }
    const sum=scores.reduce((a,b)=>a+b,0);
    const t=m.thoughts[0],goal=t&&plans[t.key].steps[t.step].kind;
    return c.odds.map((base,i)=>mix.trait*base+
        mix.memory*(sum?strength*scores[i]/sum+(1-strength)*base:base)+mix.wish*(t?Number(goal===i):base));
}
function gift(m     ,c        ,step       ,friend         )               {
    // One independent roll per completed hour. A ceiling protects against long dry spells.
    if(c.random()>=c.luck&&++m.dry<timing.guarantee)return;
    m.dry=0;
    const pool=drops.filter(d=>(!d.tag||d.tag===step.tag)&&(d.kind===undefined||d.kind===step.kind)
        &&!(c.full&&d.id==='growth')&&!(c.skin&&d.id==='skin')&&!(friend.key===mentor.key&&d.friendOnly));
    const result=choose(pool,d=>d.weight*(d.id===m.lastGift&&!d.tag ? .16:1),c);
    m.lastGift=result.id;
    return {id:result.id,count:result.count,message:words(result.message,friend)};
}
function nextEvent(m     ,at       ,c        ){
    maintain(m,at,c);
    const odds=activityOdds(m,at,c);
    const goal=m.thoughts[0];
    const kind     =goal&&goal.missed>=2?plans[goal.key].steps[goal.step].kind:choose([0,1,2]          ,k=>odds[k],c);
    const t=m.thoughts.find(v=>plans[v.key].steps[v.step].kind===kind);
    if(goal&&t!==goal)goal.missed++;
    const step=t?plans[t.key].steps[t.step]:choose(routine[kind].filter(v=>v.title!==m.lastTitle),()=>1,c);
    const friend=t?.friend??contact(m,at,c);
    if(kind===1)m.lastContact[friend.key]=at;
    // A story-only event pays nothing. Other events choose a surprise OR a regular reward.
    const reward=step.storyOnly?undefined:gift(m,c,step,friend)??(kind===0&&c.full?undefined:ordinary[kind]);
    const story      ={title:words(step.title,friend,t?.source),detail:words(step.detail,friend,t?.source),
        reward,thread:t?.key};
    if(step.tag==='review'&&t?.source?.lastPlay)story.detail='复盘最后一手'+t.source.lastPlay+'的出法';
    if(t){
        t.missed=0;
        if(++t.step===plans[t.key].steps.length){
            story.comment=words(plans[t.key].end,friend,t.source);
            m.thoughts=m.thoughts.filter(v=>v!==t);
            m.lastPlan=t.key;m.quietUntil=at+2*hour;
        }
    }
    m.lastTitle=step.title;
    return {at,kind,variant:0,friend:kind===1?friend:undefined,story,storyOnly:step.storyOnly};
}

return {newMind,nextEvent,rememberEvent}})();
