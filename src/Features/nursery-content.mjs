export const nurserySources={
 N01:['NICHD · 安全睡眠环境','https://safetosleep.nichd.nih.gov/safe-sleep/environment'],
 N02:['AAP · 安全睡眠说明','https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/A-Parents-Guide-to-Safe-Sleep.aspx'],
 N03:['AAP · 包裹与睡袋','https://www.healthychildren.org/English/ages-stages/baby/diapers-clothing/Pages/Swaddling-Is-it-Safe.aspx'],
 N04:['NHS · 睡眠与睡前顺序','https://www.nhs.uk/baby/caring-for-a-newborn/helping-your-baby-to-sleep/'],
 N05:['AAP · 婴儿房安全清单','https://www.healthychildren.org/English/safety-prevention/at-home/Pages/Make-Babys-Room-Safe.aspx'],
 N06:['NHS · 新生儿穿衣与温度','https://www.nhs.uk/best-start-in-life/baby/baby-basics/caring-for-your-baby/how-to-dress-a-newborn/'],
 N07:['NHS · 哭闹与照护者支持','https://www.nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/'],
 N08:['CDC · 婴儿积极养育','https://www.cdc.gov/child-development/positive-parenting-tips/infants.html'],
 N09:['NICHD · 清醒俯卧活动','https://safetosleep.nichd.nih.gov/reduce-risk/tummy-time'],
 N10:['CPSC · 家庭儿童安全','https://www.cpsc.gov/safety-education/safety-guides/kids-and-babies/Childproofing-Your-Home'],
 N11:['AAP · 和宝宝分享图书','https://www.healthychildren.org/English/ages-stages/baby/Pages/How-to-Share-Books-with-Your-Baby.aspx'],
 N12:['UNICEF · 如何抱新生儿','https://www.unicef.org/parenting/child-care/how-to-hold-a-newborn'],
 N13:['卫生部门 · 安全抱持与交接','https://me.health.gov.il/en/parenting/raising-children/safe-environment/home-safety/fall-prevention/carry-hold-properly/']};
export const nurseryMeta={version:'2026-11-23.1',checkedAt:'2026-11-23',medicalReviewedAt:null};
export const nurseryZones=[['hub','婴儿床','抱持、睡眠与观察','crib'],['wardrobe','衣柜','换衣与冷热复核','wardrobe'],['cry','摇椅','看需要，温柔回应','rocker'],['mobile','床铃','清醒陪玩与适用检查','mobile'],['shelf','置物架','共读、备物与收纳','shelf'],['environment','窗帘与环境','日夜、室温与周边','curtain']];
export const nurseryChecks=[['firm','坚实的床面'],['flat-level','平坦、水平且床垫贴合'],['fit-sheet','只铺贴合床单'],['clear-surroundings','周边无可触及绳线、易拉落物'],['roomshare-read','已了解同室、独立睡眠空间']];
export const nurseryClutter=[['teddy','玩偶','toy'],['pillow','教学枕头','pillow'],['textile','松散布艺','cloth']];
export const cryCards=[
 {id:'wet',title:'尿布已经湿了',hint:'宝宝正在哭，衣物也有些潮。',options:[['diaper','先备齐用品，检查尿布'],['comfort','轻声回应，继续观察'],['noise','加大声音转移注意']]},
 {id:'tired',title:'玩了一会儿，宝宝转开了',hint:'互动后开始烦躁，不愿再看玩具。',options:[['quiet','减少刺激，停一停'],['comfort','轻声回应，看看需要'],['more','再完成一轮追视']]},
 {id:'hungry',title:'刚醒来，出现喂养线索',hint:'这是教学情景，不凭哭声诊断饥饿。',options:[['feeding','查看喂养需要'],['help','不确定，寻求支持'],['amount','按固定时钟追加奶量']]},
 {id:'warm',title:'衣物有些厚，胸背出汗',hint:'室外天气不能代替当前房间的实际环境。',options:[['clothing','检查衣物与实际冷热'],['quiet','减少刺激，继续观察'],['thick','手脚凉，再加厚衣物']]},
 {id:'close',title:'宝宝想靠近你',hint:'抱近后可能稍微平静，也可能仍需安抚。',options:[['hold','先抱稳，再温柔回应'],['comfort','轻声陪着，留出停顿'],['shake','加快摇动让宝宝安静']]},
 {id:'overload',title:'好几种声音一起响',hint:'有强光、音乐和持续逗玩。',options:[['quiet','先减少一种刺激'],['help','请另一位照护者支持'],['noise','把音乐调得更响']]}
];
export const nurseryFacts=[
 {id:'back',title:'每次放下睡觉，从仰卧开始',body:'婴儿使用坚实、平坦、水平的独立睡眠表面，只铺贴合床单。睡前把枕头、玩偶和松散布艺移出。',sources:['N01','N02']},
 {id:'roomshare',title:'同室，使用独立睡眠空间',body:'AAP建议至少出生后前六个月与照护者同室、不同床。这里是照护练习房间，不代表宝宝已经适合分房。',sources:['N02']},
 {id:'rolling',title:'仰卧放下与自主翻身不同',body:'每次由成人放下仍从仰卧开始。已能舒适自主双向翻身时，不做持续强行翻回游戏，也不用定位器固定。',sources:['N02']},
 {id:'swaddle',title:'包裹与普通睡袋，分开核对',body:'有尝试翻身迹象就停止束缚式包裹。非束缚睡袋另核对合身尺码与说明；婴儿睡眠不使用加重产品。',sources:['N03']},
 {id:'mobile',title:'床铃不是睡眠必需品',body:'满五个月、能手膝撑起或已经够到时，应移除悬挂床铃，以先发生者为准。不确定时改用成人手持陪玩。',sources:['N05']},
 {id:'temperature',title:'先看室内，再看宝宝反应',body:'观察胸背是否温热、是否出汗，不能仅凭手脚凉就一直加衣。英国16–20°C建议有地域语境，不是所有家庭的强制游戏门槛。',sources:['N06']},
 {id:'read',title:'读一页，也可以',body:'成人从出生起即可与宝宝共读，指图、说一句、等一等。跟随兴趣，不要求识字、读完整本或完成时长。',sources:['N11']},
 {id:'help',title:'你也可以需要支持',body:'感到难以承受时，先把宝宝仰卧安全安置在已检查的独立睡眠空间，短暂平复、请可信赖的人支持并回来查看。绝不摇晃宝宝。',sources:['N07']}
];
export const originalStory=[{title:'早上，窗边有光',body:'小熊看见一片叶子。我们指一指：“叶子在这里。”',art:'tummy'},{title:'中午，玩具回家',body:'小熊把大积木放进篮子。我们说：“放好了。”',art:'put-in'},{title:'晚上，慢慢安静下来',body:'小熊合上书，听见轻轻的一声晚安。今天读到这里也可以。',art:'touch'}];
