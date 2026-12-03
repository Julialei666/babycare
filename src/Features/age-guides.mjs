export const feedingSource='https://www.nhc.gov.cn/wjw/c100378/202502/bca60484803f4acfb6cdcfa1c054000b.shtml';
export const readingSource='https://www.healthychildren.org/English/ages-stages/baby/Pages/how-to-share-books-with-your-baby.aspx';
/** Published assessment milestones; the distribution below is explicitly an illustrative schedule, not a prescription. */
export function milkAgeGuide(months){
 const age=Math.max(0,Math.floor(Number(months)||0));
 if(age===0)return{age,benchmark:0,range:null,frequency:'按日龄及饥饱信号安排',example:null,note:'新生儿每次奶量随日龄变化，不使用统一的早中晚定量表。请结合儿保评估，夜间也可能需要喂养。',source:'https://www.cdc.gov/infant-toddler-nutrition/formula-feeding/how-much-and-how-often.html'};
 if(age>24)return{age,benchmark:null,range:null,frequency:'按当前膳食安排奶类',example:null,note:'此阶段不再套用婴儿配方奶量表；请结合日常饮食和儿保建议安排奶类。',source:feedingSource};
 const milestone=age===1?{at:1,min:600,max:700,frequency:'结合饥饱信号安排',feeds:8,total:640,split:[2,3,3]}:age<=3?{at:3,min:800,max:900,frequency:'结合饥饱信号安排',feeds:6,total:840,split:[2,2,2]}:age<=6?{at:6,min:800,max:1000,frequency:'每日约 5–6 次奶类喂养',feeds:5,total:900,split:[1,2,2]}:age<=9?{at:8,min:700,max:800,frequency:'每日约 4–5 次奶类喂养',feeds:4,total:760,split:[1,2,1]}:age<=12?{at:12,min:600,max:700,frequency:'每日约 2–3 次奶类喂养',feeds:3,total:660,split:[1,1,1]}:{at:age<=18?18:24,min:400,max:600,frequency:'每日约 2–3 次奶类',feeds:3,total:480,split:[1,1,1]};
 return{age,benchmark:milestone.at,range:[milestone.min,milestone.max],frequency:milestone.frequency,example:{total:milestone.total,feeds:milestone.feeds,perFeed:milestone.total/milestone.feeds,periods:milestone.split.map((feeds,i)=>({label:['早间','日间','晚间 / 夜间'][i],feeds,volume:milestone.total/milestone.feeds*feeds}))},note:'参考量为奶类合计的成奶量。混合喂养需包含母乳，不能在母乳之外额外补足此总量；不要求宝宝喝完。具体按饥饱信号、生长情况和儿保建议调整。',source:feedingSource};
}
const knowledge=[
 {title:'先听见你的声音',text:'安静地抱着宝宝，读简单的韵律短句，给宝宝回应你的时间。',practice:['让宝宝看到你的表情。','跟着宝宝的反应停一停。'],color:'#d9e6da'},
 {title:'读一会儿，也很好',text:'不必读完一本书。宝宝转开头、烦躁或想休息时，就结束这一小段共读。',practice:['选择简洁、醒目的画面。','把共读当作陪伴。'],color:'#e7dfce'},
 {title:'从看表情开始',text:'和宝宝面对面，用温柔的语调说话。低月龄也可以从出生起听大人读书。',practice:['指着画面说简单的词。','不强求宝宝一直注视。'],color:'#dae6ed'},
];
const books=[
 {id:'pat',title:'Pat the Bunny',author:'Dorothy Kunhardt',kind:'触摸书',min:6,max:35,referenceAge:'出版社参考 0–3 岁',text:'大人陪着摸一摸、看一看，用简单词语描述不同的触感。',practice:['选择完好、适合婴幼儿的版本。','由大人陪同翻阅，按宝宝兴趣停留。'],url:'https://www.penguinrandomhouse.biz/international/files/marketing/catalogs/Childrens_Highlights_2014.pdf',color:'#eedccf'},
 {id:'animals',title:'Touch and Feel Baby Animals',author:'DK · 小动物触摸纸板书',kind:'动物触感书',min:6,max:35,referenceAge:'出版社参考 0–3 岁',text:'跟着清楚的小动物画面摸一摸、说一说，用简单词语描述触感和动物的名字。',practice:['由大人陪同，一次停留在喜欢的一页。','等宝宝回应，不强求读完整本书。'],url:'https://dk.com/en-us/products/9780593959152-touch-and-feel-baby-animals',color:'#dae7df'},
 {id:'spot',title:"Where’s Spot?（小玻在哪里）",author:'Eric Hill',kind:'翻翻书',min:12,max:35,referenceAge:'阅读机构参考 1–4 岁',text:'跟着小狗的寻找游戏，和宝宝一起猜“藏在哪里”，练习指认与轮流翻页。',practice:['让宝宝先指一指再翻开。','只翻喜欢的几页也可以。'],url:'https://www.rif.org/literacy-central/book/wheres-spot',color:'#efe1ba'},
 {id:'bear',title:'棕色的熊，棕色的熊，你在看什么？',author:'Bill Martin Jr. · Eric Carle',kind:'节奏与颜色',min:24,max:71,referenceAge:'此纸板书版本出版社参考 2–5 岁',text:'重复的句式和动物画面适合一起指认、模仿声音与接着说下一句。',practice:['读到熟悉的词时停一停。','可以说说身边相同颜色的物品。'],url:'https://us.macmillan.com/books/9780805047905/brownbearbrownbearwhatdoyousee/',color:'#e0d1b5'},
 {id:'zoo',title:'亲爱的动物园（Dear Zoo）',author:'Rod Campbell',kind:'猜动物与翻页',min:24,max:71,referenceAge:'此版本出版社参考 2–5 岁',text:'把寻找动物变成轮流猜一猜的游戏，聊一聊“大、小、高、低”等日常描述。',practice:['先猜动物，再一起翻开。','用自己的话复述，不必照着读完。'],url:'https://www.simonandschuster.net/books/Dear-Zoo/Rod-Campbell/Dear-Zoo-Friends/9780689877513',color:'#d9e2c4'},
];
export function readingForAge(months,slot=0){const age=Math.max(0,Math.floor(Number(months)||0)),i=Math.abs(Math.floor(slot)||0);
 if(age<6){const card=knowledge[i%knowledge.length];return{mode:'knowledge',age,band:'0–5 个月',...card,url:readingSource,kind:'亲子互动知识',author:'初见 · 月龄阅读提示',referenceAge:'低月龄也可以共读'};}
 const pool=books.filter(b=>age>=b.min&&age<=b.max);if(!pool.length)return{mode:'book',age,band:`${age}个月`,title:'生活故事与情绪主题绘本',author:'按兴趣选择的共读方向',kind:'故事复述',text:'挑选宝宝感兴趣的日常生活故事，围绕人物的感受、选择和故事顺序聊一聊。',practice:['让孩子挑想看的书。','欢迎孩子用自己的话讲述。'],url:readingSource,referenceAge:'按兴趣与阅读经验选择',color:'#d9e6da'};
 return{mode:'book',age,band:age<12?'6–11 个月':age<24?'12–23 个月':'2 岁以上',...pool[i%pool.length]};
}
