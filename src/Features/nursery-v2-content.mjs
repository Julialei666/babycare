export const cribTopics=[
 {id:'hold',title:'正确抱宝宝',image:'/illustrations/nursery-cards-v2/hold.webp',tag:'抱持与交接',subtitle:'把小小的身体稳稳接住',description:'在简洁的展示区观察成人手部如何承托头颈与臀部，再试着分步核对和交接。',note:'成人保持清醒，口鼻始终露出；不拉扯宝宝的手脚。',color:'#e5eee3'},
 {id:'cry',title:'宝宝哭闹怎么办',image:'/illustrations/nursery-cards-v2/cry.webp',tag:'理解与回应',subtitle:'从可能的需要慢慢找起',description:'看看饥饿、想靠近你、尿布不舒服、困倦和冷热等常见原因，再了解不同的应对办法。',note:'哭声不能直接诊断原因，也不要求一次安抚就停止哭泣。',color:'#f1e8da'},
 {id:'sleep',title:'睡姿与哄睡',image:'/illustrations/nursery-cards-v2/sleep.webp',tag:'观察与睡前准备',subtitle:'先看一看，宝宝想睡了吗',description:'先观察一段随机的宝宝状态动画，判断适合休息、陪玩，还是先回应其他需要，再进入下一步。',note:'每次放下睡觉都从仰卧开始；不把闭眼当作已经入睡。',color:'#e3edf0'}
];
export const cryReasons=[
 {id:'hungry',title:'可能饿了',tag:'喂养需要',subtitle:'先看觅食与喂养线索',description:'观察觅食、张嘴、手靠近嘴等线索，结合平时的喂养情况判断。哭闹本身不能证明饥饿。',how:['母乳喂养时，回应喂养需要，帮助宝宝获得舒适的含接。','配方奶按包装说明准备，成人抱稳喂养；不用固定加量来止哭。','转开头、闭口或放慢吸吮时尊重饱足信号，不强迫喝完。'],note:'喂养明显变差、精神异常或你持续担心时，及时咨询医疗人员。',art:'milk',action:'feeding'},
 {id:'close',title:'想要你在身旁',tag:'安全与亲近',subtitle:'听见你的声音，感受靠近',description:'宝宝有时需要熟悉的声音、目光和抱持。离开照护者后不安，不代表被“惯坏了”。',how:['靠近宝宝，轻声说话，先留出回应的停顿。','需要抱起时，承托头颈和臀部，保持口鼻可见。','成人困倦或难以承受时，安全放下宝宝，再请可信赖的人支持。'],note:'不通过加速摇晃让宝宝安静，绝不摇晃婴儿。',art:'hands',action:'hold'},
 {id:'wet',title:'尿布或衣物不舒服',tag:'日常照护',subtitle:'先备齐用品，再检查',description:'潮湿、脏污、衣物勒压都可能让宝宝不舒服。先准备干净尿布、软布、替换衣物和处理位置。',how:['查看尿布是否需要更换，检查衣物松紧和是否潮湿。','成人始终在旁；用品漏拿时先安全安置宝宝，再去取。','温和清洁、轻拍干，换好后继续观察是否舒适。'],note:'皮肤破损、渗液或持续红肿时寻求专业建议。',art:'diaper',action:'kit'},
 {id:'tired',title:'有些累了',tag:'休息需要',subtitle:'打哈欠、目光移开、动作变慢',description:'疲倦有时也会表现为烦躁。先减少持续逗玩，不需要追求马上入睡。',how:['留意打哈欠、移开目光等线索，温柔地减少刺激。','换好舒适衣物，调整柔和光线，可以轻声安抚。','检查独立睡眠空间，每次由成人放下都从仰卧开始。'],note:'困倦不等于生病；明显反应异常、难以唤醒需要及时求助。',art:'moon',action:'sleep'},
 {id:'warm',title:'太热或太冷',tag:'环境与穿衣',subtitle:'室内环境比室外气温更直接',description:'先看当前房间与衣物，观察胸背是否温热、有无出汗，不只根据手脚凉就加衣。',how:['核对实际室内环境，不把城市天气直接当作室温。','检查衣物层数与松紧，按实际情况温和增减。','调整后继续观察，避免一直加厚造成捂热。'],note:'网站情景温度不是体温测量，也不据此诊断发热。',art:'temperature',action:'environment'},
 {id:'wind',title:'喂后有些不适',tag:'继续观察',subtitle:'先抱稳，看看宝宝的需要',description:'部分宝宝喂养后可能不舒服。结合喂养情况观察，不把所有哭闹都归因为“肠胀气”。',how:['先抱稳、轻声回应，保持头颈和躯干承托。','需要时按宝宝的接受情况温柔帮助排气，不用力按压腹部。','反复疼痛、喷射性或异常颜色呕吐等情况应寻求医疗建议。'],note:'不在游戏中推荐药物、剂量或偏方。',art:'bubble',action:'hold'},
 {id:'overload',title:'刺激有点多',tag:'安静一下',subtitle:'光、声音与持续逗玩一起减少',description:'宝宝可能对持续声光或过多逗玩感到疲倦。先少做一点，再观察回应。',how:['关掉持续刺激，放轻声音，减少同时出现的目标。','停一停，观察宝宝是愿意继续还是想转开。','不强迫完成一轮游戏，不用更响的音乐盖过哭声。'],note:'安抚不一定立即奏效；你也可以请求另一位照护者支持。',art:'leaf',action:'environment'},
 {id:'unknown',title:'暂时还不确定',tag:'陪伴与支持',subtitle:'一时找不到原因，也可以求助',description:'有时即使认真观察，也无法立刻分辨原因。先排查常见需要，温柔陪伴。',how:['看看喂养、尿布、冷热和是否需要休息。','如果你难以承受，先安全放下宝宝，再短暂平复、请人支持并回来查看。','哭声明显不同、持续无法安抚或出现不适时，寻求医疗建议。'],note:'呼吸困难、发青或难以唤醒时，及时联系当地急救服务。',art:'question',action:'help'}
];
export const babyStates=['sleepy','awake','unsettled'];
export function randomBabyState(previous='',random=Math.random){const pool=babyStates.filter(x=>x!==previous);return pool[Math.min(pool.length-1,Math.floor(Math.max(0,Math.min(.999999,random()))*pool.length))]}
export function observationFeedback(state,answer){const expected=state==='sleepy'?'sleep':state==='awake'?'play':'care';const cues=state==='sleepy'?'宝宝打了哈欠，眼皮渐渐沉下来。':state==='awake'?'宝宝睁着眼睛，持续看周围，小手还在活动。':'宝宝皱着眉、有些不安，需要先看看其他需要。';return{expected,matched:answer===expected,text:cues+(answer===expected?' 可以跟随这些线索，继续下一步。':' 先多观察一会儿，再选择休息、陪玩或回应需要；没有必要催促宝宝。')}}
