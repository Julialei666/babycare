import {activityCatalog as original} from './growth-categories.mjs';
import {growthSources} from './growth-activities.mjs';
export const categories=[
 {id:'gross',name:'大运动',intro:'抬头、翻身与地面移动。',ability:'颈部控制 · 身体协调',color:'#dfe9dc',note:'跟随已有动作，不拉手脚、不强迫站立。'},
 {id:'fine',name:'精细动作',intro:'小手的抓握、传递与堆叠。',ability:'双手协调 · 手眼探索',color:'#eee2ce',note:'选完整的大号玩具，不用小珠子或可脱落零件。'},
 {id:'sensory',name:'感官探索',intro:'看见、听见，感受不同触感。',ability:'视觉追踪 · 听觉与触觉',color:'#dfe9eb',note:'一次只给一个温和提示，转开或烦躁时休息。'},
 {id:'cognitive',name:'协调与认知',intro:'从物体探索到简单的小发现。',ability:'因果探索 · 轮流与分类',color:'#e8e5d8',note:'不以答对或完成为目标，给宝宝等待的时间。'}
];
export const ageGroups=[{min:0,max:3,label:'0–3个月',theme:'感官唤醒 · 基础运动',ids:['tummy','look','grasp']},{min:4,max:6,label:'4–6个月',theme:'动作发展 · 主动探索',ids:['roll','reach','feet']},{min:7,max:9,label:'7–9个月',theme:'爬行探索 · 手眼协调',ids:['crawl','transfer','put-in']},{min:10,max:12,label:'10–12个月',theme:'站立探索 · 目标意识',ids:['stand','cruise','stack']},{min:13,max:18,label:'13–18个月',theme:'行走发展 · 动作协调',ids:['carry','squat','roll-ball']},{min:19,max:24,label:'19–24个月',theme:'综合运动 · 简单任务',ids:['obstacle','kick','sort']}];
for(const [key,month]of [['cdc12','1-year'],['cdc15','15-months'],['cdc18','18-months'],['cdc24','2-years']])growthSources[key]={name:'CDC · '+({'1-year':'1岁','15-months':'15个月','18-months':'18个月','2-years':'2岁'})[month]+'陪玩建议',url:'https://www.cdc.gov/act-early/milestones/'+month+'.html'};
const get=id=>original.find(a=>a.id===id);
function from(id,change){return {...get(id),...change}}
const core=[
 from('tummy',{name:'小小抬头',band:0,min:0}),from('look',{name:'追踪小玩具',band:0,min:0}),
 {id:'grasp',name:'小手握一握',category:'fine',band:0,min:0,motion:'grasp',intro:'把大号轻质摇铃放在手边，等待自然抓握。',ability:'触觉 · 手部感知',condition:'清醒、舒适，仰卧时头背有支撑。可以只看或挥手，不要求主动握住。',steps:['把完整的大号轻质摇铃放到手边。','等待自然触碰或抓握，不掰开手掌。','短暂停留，转开或不适就收起。'],observe:['看向了摇铃','碰到了玩具','自然握住了一会儿'],sources:['aap','cdc6']},
 from('roll',{name:'翻翻身',band:1,min:4}),from('reach',{name:'伸手够一够',band:1,min:4}),
 {id:'feet',name:'小脚蹬蹬',category:'gross',band:1,min:4,motion:'kick-lying',intro:'仰卧时在脚边放一个柔软目标，观察自主蹬踢。',ability:'下肢活动 · 身体感知',condition:'清醒且仰卧舒适。头、背贴住平面，不固定腿脚，也不把玩具绑在身上。',steps:['确认脚边没有硬物、绳带。','把大号软目标放在容易碰到的近处。','等待宝宝自然动腿，不抵压脚底。'],observe:['自主动了动腿','脚碰到了软玩具','放松下来休息'],sources:['aap','cdc6']},
 from('crawl',{name:'爬爬小路',band:2,min:7}),from('transfer',{band:2,min:7,motion:'grasp'}),from('put-in',{band:2,min:7,category:'cognitive'}),
 {id:'stand',name:'扶站小探索',category:'gross',band:3,min:10,motion:'stand',requires:'standing',zone:'open',intro:'扶着稳固低矮支撑物，探索身体重心。',ability:'重心控制 · 平衡',condition:'已经自主扶起并能维持站姿。使用成人核对过不倾倒的支撑物，不拉着手臂站起来。',steps:['在围栏外平整防滑的地面准备稳固支撑物。','等宝宝自己扶起，成人近身保护。','观察重心变化，想坐下时及时保护。'],observe:['主动扶住了支撑物','尝试调整重心','自己坐回去了'],sources:['cdc12']},
 {id:'cruise',name:'横向移动',category:'gross',band:3,min:10,motion:'cruise',requires:'standing',zone:'open',intro:'扶住稳定支撑物，试着向侧面挪一步。',ability:'身体协调 · 重心转移',condition:'能自主稳定扶站并已尝试挪脚。成人近身保护，不用带轮的家具或学步车。',steps:['清空稳固支撑物旁的地面。','在近处一侧回应，等待自主挪动。','不拉手、不推身体，不要求跨出一步。'],observe:['看向了侧方','尝试挪动脚','扶稳后停了下来'],sources:['cdc12']},
 {id:'stack',name:'积木叠叠乐',category:'fine',band:3,min:10,motion:'stack',requires:'sitting',intro:'用两块大积木，试一试放上去、拿下来。',ability:'手眼协调 · 空间探索',condition:'能自主稳定独坐，已尝试抓取和放开物品。不要求在这个月龄叠成。',steps:['先在地垫上放一块完整大积木。','示范一次轻放另一块。','等宝宝尝试，倒了也能继续探索。'],observe:['拿起了一块积木','尝试放到另一块上','对倒下的积木感兴趣'],sources:['cdc15']},
 {id:'carry',name:'小小搬运工',category:'gross',band:4,min:13,motion:'carry',requires:'walking',zone:'open',intro:'把轻软的大积木搬到近处的篮子旁。',ability:'行走协调 · 目标探索',condition:'已能自主稳定走路。清空较宽地面，使用轻软玩具，不挡住视线。',steps:['在围栏外留出短而通畅的路线。','把轻软大积木放在容易拿到的位置。','等宝宝自己搬运，不用玩具引着追赶。'],observe:['主动拿起了积木','抱着积木移动','把积木交给了家长'],sources:['cdc15','cdc18']},
 {id:'squat',name:'蹲下捡玩具',category:'gross',band:4,min:13,motion:'squat',requires:'walking',zone:'open',intro:'在稳定站立时，试着蹲下拿起软球。',ability:'平衡 · 下肢控制',condition:'能自主站稳、走稳，已尝试弯身或下蹲。成人守在旁边，不追求蹲姿深度。',steps:['把大软球放在脚边的平整地面。','等待自主弯身或下蹲。','身体不稳就支持并结束，不催促站起。'],observe:['看向了地面的玩具','尝试弯身或下蹲','拿到玩具后站稳了'],sources:['cdc18']},
 {id:'roll-ball',name:'球球滚一滚',category:'cognitive',band:4,min:13,motion:'sit',requires:'sitting',intro:'面对面坐好，把软球轻轻滚向对方。',ability:'轮流互动 · 手眼协调',condition:'能稳定坐住，愿意看向对方。用完整的大软球，不追求接住或滚准。',steps:['在地垫上面对面坐好，留短距离。','缓慢滚一次软球，停下来等待。','跟随宝宝的回应再开始下一轮。'],observe:['看向滚来的球','尝试碰球','把球推回了一点'],sources:['cdc15']},
 {id:'obstacle',name:'小小障碍路线',category:'gross',band:5,min:19,motion:'walk',requires:'walking',zone:'open',intro:'在宽敞地面，绕过一个很低的软垫。',ability:'平衡 · 空间协调',condition:'能自主稳定走路，已经愿意探索方向。只设很低、稳定且不滑动的软垫，成人近身保护。',steps:['在围栏外清出宽敞短路线。','先示范绕过低软垫，不要求跨越或跳。','等待自主选择路线，不设置速度或完成目标。'],observe:['注意到了软垫','试着绕向一侧','选择了自己的路线'],sources:['cdc18','cdc24']},
 {id:'kick',name:'踢踢小球',category:'gross',band:5,min:19,motion:'kick',requires:'walking',zone:'open',intro:'站稳后，试着用脚轻轻碰一下软球。',ability:'下肢控制 · 动作协调',condition:'能自主稳定走路，成人近身保护。球大、轻、软；不要求踢远、踢准或连续单脚站立。',steps:['在防滑的围栏外空地放一只软球。','示范轻轻碰球一次。','等待自主尝试，不拉腿或摆动身体。'],observe:['看向脚边的球','尝试用脚碰球','碰球后重新站稳'],sources:['cdc24']},
 {id:'sort',name:'玩具分类',category:'cognitive',band:5,min:19,motion:'sit',requires:'sitting',intro:'把两种大玩具分别放进浅筐，发现相同与不同。',ability:'分类探索 · 手眼协调',condition:'愿意取放物品即可。一次只比较一个特征，不考核颜色名称或分对数量。',steps:['准备两只浅筐、两种完整大积木。','先放一个作示范，等宝宝选择。','跟随宝宝的分类方式聊一聊，不纠错催促。'],observe:['看向了不同玩具','尝试放进篮子','注意到相似的玩具'],sources:['cdc24']}
];
const supplements=[from('imitate',{category:'cognitive',band:0,min:0}),{...get('look'),id:'sound',name:'声音在哪里',band:0,min:0,category:'sensory',intro:'在近处一侧轻轻摇响摇铃，停下来等待回应。',ability:'听觉寻找 · 轮流回应',steps:['将摇铃放在近处，远离耳朵。','轻轻摇响一次，停下来等待。','留意注视、转头或声音，不突然大声。'],observe:['注意到了声音','看向了声源','用声音回应了'],sources:['cdc6']},{...get('reach'),id:'touch',name:'摸摸软软的',band:0,min:0,category:'sensory',intro:'让手边出现一块干净完整的软布，感受触感。',ability:'触觉探索 · 手部感知',steps:['准备不掉毛、无绳带的完整软布。','放在手边，不覆盖口鼻或头部。','等待触碰，结束后收起。'],observe:['碰到了软布','尝试用手探索','表现出自己的喜好'],sources:['cdc6']},from('sit',{band:2,min:7})];
export const activityCatalog=[...core,...supplements].map(a=>({requires:null,zone:'mat',prepare:'清空的平整防滑地垫、完整大号玩具；成人近距离全程陪伴。',...a}));
export function currentAgeGroup(month){return ageGroups.find(g=>month<=g.max)||ageGroups.at(-1)}
export function ageBand(month){return currentAgeGroup(month).label}
export function activitiesForCategory(category,month,abilities={}){const current=currentAgeGroup(month);return activityCatalog.filter(a=>a.category===category&&a.min<=month).sort((a,b)=>Number(current.ids.includes(b.id))-Number(current.ids.includes(a.id))||b.band-a.band).slice(0,4).map(a=>({...a,ready:!a.requires||abilities[a.requires]==='yes',current:current.ids.includes(a.id)}));}
