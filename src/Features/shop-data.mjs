import { gameOptionsForAge } from './complementary-data.mjs'
import { galleryToysForAge } from './monthly-toy-data.mjs'
import { readingPlanForMonth } from './reading-library.mjs'

export const departments = {playroom:'玩具房', kitchen:'厨房', baby:'婴儿房', bath:'卫生间', living:'客厅', adult:'主卧'}
const art = path => '/illustrations/'+path+'.webp'
const nav = name => art('selection-navigation/'+name)
const toy = name => art('toy-cards-v2/'+name)
const links = {
  rings:['纽奇 · 彩虹叠叠乐','10229100382534'],
  ball:['费雪 · 甩甩摇铃布球','100228152520'],
  cups:['谷雨 · 彩虹叠叠杯','100252003436'],
  flapbook:['费雪 · 宝宝布书套装 6 本','100157581392'],
  cereal:['每滋 · 钙铁锌米粉 800g','yVNhbZqyVMDyqHuyiyksVg'],
  towel:['洁丽雅 · 鲸鱼纱布浴巾 65×90','Q5NMWEdbhuxhGMCB8Yw79g'],
  paper:['A4 加厚空白图画本','tGAk9wgrfdP-VXW7cUj8nQ'],
  guide:['美国儿科学会育儿百科 · 第8版','14UwLOhR47FCaAyR-rdkEw'],
  pot:['苏泊尔 · 18cm 小奶锅','8zNdVSrHiFmLGWpz2JAtgg'],
  softblocks:['卡尔贝比 · 大颗粒软胶积木 53块','xFXUwUyHuCtVWHvKotHSfg'],
  winter:['G.duck · 夹棉连身衣 80cm','EcgF6BNqbv6xfJw1fGhegg']
}
export function products(months,days=1) {
  const list=[]
  function add(room,id,name,image,tag,query=name){
    const [model,sku]=((id==='ball'&&months>24)||(id==='cereal'&&months>36)?null:links[id]) || []
    list.push({room,id,name,image,tag,query,model,url:sku?'https://item.jd.com/'+(/^\d+$/.test(sku)?'':'product/')+sku+'.html':''})
  }
  for(const t of galleryToysForAge(months)) add('playroom',t.id,t.name,toy(t.id),t.category,'儿童玩具 '+t.name.replace(/（.*?）/g,''))
  add('playroom','mat','游戏地垫',toy('gym'),'地垫游戏','婴儿游戏地垫')
  const recipes=gameOptionsForAge(months,days).map(food=>food.id)
  if(recipes.includes('cereal')) add('kitchen','cereal','婴幼儿营养米粉',art('selection-foods/cereal'),'米糊制作','婴幼儿强化铁米粉')
  if(months>=6) {
    for(const [id,title] of Object.entries({pumpkin:'南瓜',egg:'鸡蛋',beef:'牛肉',pear:'梨',chicken:'鸡肉',broccoli:'西兰花'}))
      if(recipes.includes(id))add('kitchen',id,title+'泥食材',art('selection-foods/'+id),'辅食备料','生鲜 '+title)
  }

  add('kitchen','pot','辅食小奶锅',toy('kitchen'),'厨房备餐')
  add('kitchen','bowl','辅食碗勺套装',art('selection-foods/pumpkin'),'餐具','宝宝辅食碗勺套装')
  add('kitchen','storage','辅食分装盒',art('selection-foods/mix1'),'食材收纳')
  add('baby','sheet','婴儿床笠',nav('clothes'),'床铺整理','纯棉婴儿床笠')
  add('baby','romper',months<24?'纯棉连体衣':'儿童纯棉套装',art('wardrobe-v3/wardrobe-mild-cloth'),'日常穿衣')
  if(months>=6&&months<=12)add('baby','winter','夹棉连身衣',art('wardrobe-v3/wardrobe-cold-cloth'),'冬季外出')
  add('baby','diaper','纸尿裤',art('nursery-cry-objects/wet'),'换洗用品')
  add('bath','towel','纯棉纱布浴巾',nav('towels'),'洗浴准备')
  add('bath','wash','婴幼儿洗发沐浴露',nav('cleanser'),'洗浴用品')
  add('bath','brush','儿童软毛牙刷',nav('oral'),'口腔清洁')
  add('bath','clip','婴儿指甲剪',nav('clipper'),'日常护理')
  add('living','puppets','亲子手偶',toy('puppet'),'亲子回应','亲子互动手偶')
  add('living','paper','空白图画本',nav('knowledge'),'作品墙')
  add('living','frame','儿童画收纳相框',nav('family'),'作品展示')
  add('adult','guide','美国儿科学会育儿百科',toy('storybook'),'家长阅读')
  add('adult','notes','宝宝成长记录本',nav('knowledge'),'照护交接')
  for(const b of readingPlanForMonth(months).parents)add('adult',b.id,b.title,b.cover,'本月书架',b.isbn||b.original)
  return list
}
export function departmentFor(room,panel){
  if(['reading','parent-books','handoff'].includes(panel)) return 'adult'
  if(/toy-|growth-play/.test(panel)) return 'playroom'
  if(/cooking|feeding|today-meals|pairing|milk|meal-habits/.test(panel))return 'kitchen'
  if(/bath|oral-care/.test(panel))return 'bath'
  if(/sleep|wardrobe|bedtime|nursery/.test(panel))return 'baby'
  if(/sofa|response|gallery/.test(panel))return 'living'
  return room
}
export function featured(panel,recipe,kind){
  if(panel==='cooking')return recipe==='mix1'?'cereal':recipe==='mix2'?'beef':recipe
  if(panel==='growth-play')return ({stack:'softblocks',kick:'ball',roll:'ball',crawl:'ball'})[kind]||'mat'
  return ({wardrobe:'romper',gallery:'frame','oral-care':'brush','bath-supplies':'wash',handoff:'notes','meal-habits':'bowl',pairing:'storage'})[panel]
}
