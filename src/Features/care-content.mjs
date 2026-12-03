export const sources={food:'https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html',iron:'https://www.cdc.gov/infant-toddler-nutrition/vitamins-minerals/iron.html',bath:'https://www.nhs.uk/best-start-in-life/baby/baby-basics/caring-for-your-baby/bathing-your-baby/',skin:'https://www.aad.org/public/everyday-care/skin-care-basics/care/newborn-bathing',sleep:'https://safetosleep.nichd.nih.gov/safe-sleep/environment',play:'https://www.nhs.uk/baby/babys-development/play-and-learning/baby-and-toddler-play-ideas/',toys:'https://www.healthychildren.org/English/ages-stages/baby/Pages/What-to-Look-for-in-a-Toy.aspx',read:'https://www.healthychildren.org/English/ages-stages/baby/Pages/how-to-share-books-with-your-baby.aspx',parent:'https://www.aap.org/Caring-for-Your-Baby-and-Young-Child-Birth-to-Age-5-8th-Edition-Paperback',bear:'https://us.macmillan.com/books/9780805047905/brownbearbrownbearwhatdoyousee/'};
export const todayKey=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
export function dailyLesson(months,domain='food',day=todayKey()){
 const items=domain==='bath'?[
 ['先把毛巾放在伸手可及处','洗澡前备好毛巾、干净尿布和衣物。缺东西时不要让宝宝独自留在水里，先抱起宝宝再取物。','今天先检查：毛巾是不是就在旁边？',sources.bath],
 ['泡泡多，不代表洗得更干净','新生儿第一个月通常清水就够。需要清洁产品时选择温和、适合婴幼儿的产品，并避开眼口。','先清水洗脸，再轻柔清洁皮肤褶皱。',sources.bath],
 ['水温要在宝宝入水前检查','把水混匀，确认没有局部烫水；用肘部检查温热感，也可按浴盆温度计说明复核。','水温仪表的游戏颜色不能代替现实测量。',sources.bath]
 ]:months<6?[
 ['先观察，辅食不用抢跑','通常约6月龄并具备头颈控制、能坐稳或支撑坐及吞咽等准备信号时开始辅食。','今天观察宝宝的准备信号，不提前安排辅食餐。',sources.food]
 ]:[
 ['这一口，记得留给铁','开始辅食后，关注富铁食物：强化铁婴儿谷物、做熟并处理成适合质地的肉类等。蔬菜泥不能等量替代富铁食物。','看看今天的小碗里有没有一种富铁食物。',sources.iron],
 ['转开头，也是一句“吃好了”','观察宝宝的反应。闭嘴、转头或不再主动接勺时先暂停，不追喂，也不要求吃空碗。','下一次递勺前，等宝宝主动张嘴。','https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html'],
 ['替换食材，也要替对角色','缺少一种食材时，可以在同类中选已经耐受的替代品；肉类换另一种熟肉，蔬菜换另一种软熟蔬菜。','第一次尝试的食物，先单独少量提供并观察。',sources.food],
 ['软不软，要按实际能力来','从适合宝宝的湿润软食逐步增加质地。食物要处理成能安全吞咽的大小与形状，不能只按月龄硬升级。','避开整颗坚果、整粒葡萄和硬块食物。','https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html']
 ];const row=items[hash(day+domain)%items.length];return{day,title:row[0],body:row[1],action:row[2],source:row[3]};
}
export function mealsForAge(months,days=1){if(months<6)return[];const entry=months===6&&days<=3;const texture=months<8?'做熟、处理成湿润细腻的泥糊':months<12?'软熟、细碎或适合抓握的软食，按吞咽能力调整':'软熟、切小，按孩子的咀嚼能力调整';const meals=[{id:'grain',title:'强化铁婴儿谷物糊',role:'富铁谷物',main:'适龄强化铁婴儿谷物',swap:'可用另一种已耐受的强化铁婴儿谷物；不是用普通白米粥等量替代铁营养。',method:'冲调液、粉量和温度按当前产品包装，不套用通用勺数比例。',texture:'按包装和实际吞咽能力调至适合的湿润质地'},...entry?[]:[{id:'meat',title:months<8?'细腻牛肉泥':'软熟碎牛肉配谷物',role:'富铁蛋白质',main:'新鲜瘦牛肉',swap:'没有牛肉，可选已耐受的瘦猪肉或禽肉；营养含量并不完全相同。',method:'充分做熟，再去除筋膜，按能力处理质地。需要调稀时加适量安全饮用水。',texture},{id:'veg',title:months<8?'南瓜泥':'软熟南瓜',role:'蔬菜搭配',main:'南瓜',swap:'可换成已耐受的胡萝卜或其他软熟蔬菜；仍需保留当日富铁食物。',method:'流动清水洗净，去皮去籽后做软做熟。不给婴儿食物加盐。',texture}]];return meals;}
export function toysForAge(m){if(m<6)return[{id:'track',name:'大号轻质摇铃',ability:'视线追踪、听觉回应与亲子轮流',how:'在清醒、舒服时，慢慢移动摇铃，等宝宝用视线回应。',safety:'成人持握；声音柔和，选无可脱落小零件、适龄的产品。'},{id:'cloth',name:'高对比图案卡 / 布书',ability:'视觉关注、听成人说话',how:'指着一个图案说名字，看到宝宝转头就停一停。',safety:'保持布书完整；清醒时有人陪伴，睡觉时移出睡眠区。'}];if(m<12)return[{id:'cups',name:'大号叠叠杯',ability:'抓握、双手协调、探索藏与找',how:'先由大人藏一件大号玩具，让宝宝看着再揭开。',safety:'无裂口、无可脱落小件；选标注适合该月龄的产品。'},{id:'ball',name:'大号软球',ability:'伸手、传递与来回轮流',how:'在安全地垫上轻轻滚近宝宝，等待他碰一碰。',safety:'尺寸不可吞入口，成人全程陪伴；不用长绳牵引。'}];return[{id:'shapes',name:'大号形状配对盒',ability:'形状探索、手眼协调与尝试解决问题',how:'先放一个大形状示范，让孩子转一转再试。',safety:'按产品年龄标识选购；没有小磁铁、纽扣电池和可吞小件。'},{id:'blocks',name:'大颗粒积木',ability:'搭建、空间探索与轮流合作',how:'轮流放一块，不追求搭得高，倒了可以再来。',safety:'3岁以下不用小颗粒积木，检查磨损和脱落件。'}];}
