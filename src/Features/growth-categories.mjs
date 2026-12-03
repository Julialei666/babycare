import {growthActivities,growthSources} from './growth-activities.mjs';
export const categories=[
 {id:'gross',name:'大运动',intro:'在小小地垫上，探索身体的移动。',ability:'抬头 · 侧身 · 坐姿 · 爬行',visual:'tummy',color:'#dfe9dc',note:'跟随宝宝已有的动作，不拉手脚、不推动身体。'},
 {id:'sensory',name:'感官互动',intro:'看一看、听一听，留一点回应的时间。',ability:'视觉追踪 · 轮流回应 · 模仿',visual:'track',color:'#dfe9eb',note:'一次只给一个温和的提示；转开、困倦或烦躁时就停下。'},
 {id:'fine',name:'精细动作',intro:'从伸手触碰，到取放与双手探索。',ability:'伸手 · 双手协调 · 手眼探索',visual:'sit',color:'#eee2ce',note:'只使用完整的大号玩具，不用小珠子、硬币或可脱落零件。'}
];
growthSources.cdc12={name:'CDC · 1岁陪玩建议',url:'https://www.cdc.gov/act-early/milestones/1-year.html'};
const extra=[
 {id:'look',name:'看向小玩具',category:'sensory',min:0,motion:'track',intro:'在近处慢慢移动软球，停下来等注视。',ability:'视觉追踪 · 注意与回应',condition:'清醒、舒适，用宝宝能够保持的体位；不要求持续盯看。',prepare:'平整地垫、大号完整软玩具；成人近身陪伴。',steps:['将软球放在容易看见的近处。','缓慢向一侧移动，停一停。','跟随注视回应，转开时休息。'],observe:['看向了玩具','目光跟随了一小段','转开想休息'],requires:null,sources:['aap','cdc6']},
 {id:'reach',name:'伸手碰一碰',category:'fine',min:0,motion:'track',intro:'把玩具放到容易触及的近处，等待小手探索。',ability:'伸手探索 · 手眼协调',condition:'使用宝宝能保持的舒适体位；早月龄可只观看或挥动双手，不要求抓握。',prepare:'平整地垫、大号完整软球，不把玩具绑在手上。',steps:['将软球放在小手近处。','等待主动挥手、触碰或抓取。','回应兴趣，不把玩具越移越远。'],observe:['看向了玩具','主动伸出手','触碰了玩具'],requires:null,sources:['cdc6']},
 {id:'transfer',name:'玩具传传乐',category:'fine',min:6,motion:'track',intro:'让玩具从一侧到另一侧，观察双手的探索。',ability:'双手协调 · 物体探索',condition:'已经会主动伸手接触或握住大玩具；仰卧也可以，不要求独坐或成功换手。',prepare:'适合抓握的大号完整软玩具，不用绳带悬挂。',steps:['先把大玩具放到一侧手边。','等宝宝握住，再在另一侧回应。','让宝宝自己尝试，两手碰一碰也可以。'],observe:['一只手握住了玩具','两只手一起探索','试着换了一只手'],requires:null,sources:['cdc9']},
 {id:'put-in',name:'积木放进去',category:'fine',min:9,motion:'sit',intro:'把大积木放进敞口盒，再拿出来看看。',ability:'手眼协调 · 容器探索',condition:'能自主稳定独坐，已有主动抓取与松手尝试。',prepare:'敞口浅盒、完整的大积木；成人在旁，不使用可吞咽的小物。',steps:['先把一块积木放在盒旁。','示范一次放入，等待宝宝尝试。','再拿出来，跟随兴趣继续。'],observe:['看向了盒子','尝试拿放积木','把积木放进去了'],requires:'sitting',sources:['cdc12']}
];
export const activityCatalog=[...growthActivities.filter(a=>a.id!=='track').map(a=>({...a,category:a.id==='imitate'?'sensory':'gross',min:({tummy:0,roll:4,sit:6,crawl:7,imitate:0})[a.id]||0,motion:a.id})),...extra];
export function activitiesForCategory(category,month,abilities={}){return activityCatalog.filter(a=>a.category===category&&month>=a.min&&(!a.requires||abilities[a.requires]==='yes'));}
export function ageBand(month){return month<=3?'0–3个月':month<=6?'4–6个月':month<=9?'7–9个月':month<=12?'10–12个月':month<=18?'13–18个月':month<=24?'19–24个月':'25个月以上';}
