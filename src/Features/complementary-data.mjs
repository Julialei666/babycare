export const complementarySources=[{name:'国家卫生健康委 · WS/T 678—2020',url:'https://www.nhc.gov.cn/wjw/yingyang/202005/f3a01a3cfb5646e2a3fe33544e407a61.shtml'},{name:'CDC · 开始添加辅食',url:'https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html'},{name:'WHO · 辅食添加',url:'https://www.who.int/health-topics/complementary-feeding'}];
// Editorial example adapted from the referenced conversation, not an official day-by-day prescription.
export const firstFoods=[
 {id:'cereal',title:'强化铁婴儿谷物糊',days:[1,4],ingredients:'适龄强化铁婴儿谷物，按包装说明准备的液体',steps:['核对产品适用年龄和铁含量。','按包装说明量取谷物及液体。','搅匀至细腻，不留干粉团。','检查温度，用小勺少量尝试。'],swaps:['强化铁婴儿燕麦粉','其他适龄强化铁婴儿谷物'],nutrition:'提供铁与能量；普通米粥的铁含量不能等同替代。谷物种类可以轮换。',care:'以奶类为基础，从少量开始，不强迫吃完。'},
 {id:'beef',title:'细腻牛肉泥',days:[5,8],ingredients:'新鲜瘦牛肉',steps:['牛里脊去筋膜切片；可加两片姜冷藏浸泡，捞出弃水。','放入辅食机加少量水打碎，移入蒸碗加入一片姜。','冷水上锅，充分蒸熟后取出姜；清洁辅食机再二次搅打。','取适量拌入已耐受的冲泡米糊；核桃油仅在已耐受时选用。'],swaps:['此前已适应的猪瘦肉泥','此前已适应的羊肉泥','适龄强化铁婴儿谷物'],nutrition:'红肉提供铁、锌与蛋白质；替代食品并非营养等量。',care:'新食材单独尝试，观察接受情况。'},
 {id:'pumpkin',title:'细腻南瓜泥',days:[9,12],ingredients:'南瓜',steps:['清洗，去皮、去籽。','切小块，蒸至可以轻松压碎。','压泥或搅打，去掉明显粗纤维。','按宝宝能力调整稠度，检查无硬块。'],swaps:['胡萝卜泥','红薯泥','土豆泥'],nutrition:'提供碳水化合物及类胡萝卜素等，不能代替富铁食物。',care:'替代食材也需单独引入；不把多种陌生食材混在一起。'},
 {id:'egg',title:'全熟鸡蛋泥',days:[13,16],ingredients:'鸡蛋',steps:['将鸡蛋充分煮熟。','去壳，取少量全熟蛋体。','充分压碎，调成细腻湿润的蛋泥。','检查无干硬蛋块。'],swaps:['此前已适应的富铁谷物糊','此前已适应的肉泥'],nutrition:'鸡蛋提供蛋白质等；备用食物不是营养等量替换。',care:'鸡蛋是常见过敏原。严重湿疹、既往过敏先咨询医生；并非必须等到第13天才尝试。'},
 {id:'broccoli',title:'西兰花泥',days:[17,20],ingredients:'西兰花',steps:['去掉粗老根茎、切小朵；清水浸泡并冲洗干净。','沸水焯后捞出，去除多余根茎；放入蒸碗，盖盖蒸软。','倒入辅食机，加少量温水搅打。','与已耐受的米糊搭配，核桃油可选；用量按宝宝情况调整。'],swaps:['菜花泥','小白菜泥','小油菜泥'],nutrition:'增加蔬菜种类与膳食多样性；不同蔬菜营养组成不同。',care:'绿色蔬菜不等于彼此完全替代。'},
 {id:'pear',title:'熟梨泥',days:[21,24],ingredients:'梨',steps:['洗净，去皮去核。','切块，蒸至软烂。','压泥或搅打。','去掉硬纤维，检查温度。'],swaps:['熟苹果泥','压细的熟软香蕉','牛油果泥'],nutrition:'水果提供不同的维生素与膳食纤维，果泥不能代替富铁食物。',care:'水果之间非营养等量替换，不用果汁代替果泥。'},
 {id:'chicken',title:'鸡肉泥',days:[25,28],ingredients:'去皮去骨鸡肉',steps:['去皮去骨，检查无碎骨。','生熟器具分开，充分煮熟。','搅打成湿润肉泥。','处理肉丝，检查无硬块。'],swaps:['此前已适应的火鸡肉泥','此前已适应的牛肉泥','此前已适应的猪肉泥'],nutrition:'提供蛋白质等；不同肉类的铁含量不同。',care:'鱼类是另一种新食材，不能忽略去刺与过敏观察。'},
 {id:'mix1',title:'强化铁谷物＋南瓜泥',days:[29,29],ingredients:'已分别适应的强化铁谷物、南瓜',steps:['确认两种食材此前已单独耐受。','分别做好谷物糊与熟南瓜泥。','混合至均匀湿润。','按实际能力调整稠度。'],swaps:['已适应的胡萝卜泥＋强化铁谷物','继续已适应的单一食物'],nutrition:'富铁谷物搭配蔬菜，不能把普通小米糊当作强化铁谷物。',care:'没有适应两种食材时，继续单一食物即可。'},
 {id:'mix2',title:'牛肉泥＋西兰花泥',days:[30,30],ingredients:'已分别适应的牛肉、西兰花',steps:['确认两种食材此前已单独耐受。','肉类与蔬菜分别充分煮熟。','分别制泥后混合。','检查无肉丝、粗纤维和硬块。'],swaps:['已适应的牛肉泥＋菜花泥','继续已适应的单一食物'],nutrition:'结合富铁食物与蔬菜，保持食物多样性。',care:'组合不是必须完成的任务，不为赶进度引入新食物。'}
];
export function foodForDay(day){const d=Math.min(30,Math.max(1,Math.floor(Number(day)||1)));return firstFoods.find(f=>d>=f.days[0]&&d<=f.days[1])||firstFoods[0]}
export function gameForAge(months,days=1){return gameOptionsForAge(months,days)[0]||null}
// The first-month sequence is an editorial practice example, not a medical timetable.
// Pantry stock belongs to household planning and never determines this practice menu.
export function gameOptionsForAge(months,days=1){
 const m=Number(months),d=Math.min(30,Math.max(1,Math.floor(Number(days)||1)));
 if(!Number.isFinite(m)||m<6)return[];
 const eligible=m===6?firstFoods.filter(f=>f.days[0]<=d):[...firstFoods];
 const preferred=m===6?foodForDay(d).id:m<9?'beef':m<12?'chicken':'mix2';
 return [...eligible.filter(f=>f.id===preferred),...eligible.filter(f=>f.id!==preferred)];
}
