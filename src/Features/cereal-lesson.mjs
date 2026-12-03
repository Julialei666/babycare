export const cerealLessonPhases=['c-intro','c-open','c-bath','c-seat','c-liquid','c-powder','c-stir','c-cool','c-feed','c-summary'];
export const cerealLessonLabels={'c-intro':'准备与说明','c-open':'拆开保温碗','c-bath':'外腔注水','c-seat':'放入内胆','c-liquid':'内胆冲调液','c-powder':'量取米粉','c-stir':'搅匀','c-cool':'离开热水冷却','c-feed':'回应宝宝信号','c-summary':'学习回顾'};
export const lessonSources=[{name:'NHS · 开始辅食与质地进阶',url:'https://www.nhs.uk/baby/weaning-and-feeding/babys-first-solid-foods/'},{name:'CDC · 按饥饱信号喂养',url:'https://www.cdc.gov/infant-toddler-nutrition/mealtime/signs-your-child-is-hungry-or-full.html'},{name:'FDA · 蔬果清洗',url:'https://www.fda.gov/consumers/consumer-updates/7-tips-cleaning-fruits-vegetables'},{name:'NHS · 食物冷却与储存',url:'https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/storing-and-reheating-food/'}];
export function newCerealLesson(){return{phase:'c-intro',lessonMode:'demo',textureStage:'first',protocol:null,bathWater:false,linerInstalled:false,foodLiquid:false,foodPowder:false,stir:0,linerLifted:false,coolAcknowledged:false,offered:0,feedback:'',earned:[]}}
export function validateProtocol(p){if(!p||p.mode==='demo')return{ok:true};const nums=['bathTempC','bowlMaxTempC','mixTempC','liquidMl','powderG'];if(!p.bowlModel?.trim()||!p.confirmed||nums.some(k=>!Number.isFinite(Number(p[k]))||Number(p[k])<=0))return{ok:false,message:'请根据产品说明填全产品说明中的温度与用量，并确认。也可以先选通用演练。'};if(Number(p.bathTempC)>Number(p.bowlMaxTempC))return{ok:false,message:'保温水温超过填写的碗体允许温度，请调整。'};if(Number(p.bowlMaxTempC)>100||Number(p.mixTempC)>100||Number(p.liquidMl)>1000||Number(p.powderG)>500)return{ok:false,message:'数值超出演练支持范围，请重新核对产品说明。'};return{ok:true}}
export function cerealLessonReducer(s,a){const go=phase=>({...s,phase,feedback:''});
 if(a.type==='lesson-clear')return{...s,feedback:''};
 if(a.type==='lesson-config'&&s.phase==='c-intro'){let p;try{p=JSON.parse(a.value)}catch{return{...s,feedback:'无法读取设置，请重试。'}}const valid=validateProtocol(p);if(!valid.ok)return{...s,feedback:valid.message};return{...go('c-open'),lessonMode:p.mode==='product'?'product':'demo',protocol:p.mode==='product'?p:null,textureStage:['first','smooth','thicker'].includes(p.textureStage)?p.textureStage:'first'}}
 if(a.type==='lesson-open'&&s.phase==='c-open')return go('c-bath');
 if(a.type==='lesson-pour'&&s.phase==='c-bath'){if(a.value!=='bath')return{...s,feedback:'这一步只向外腔注水，米粉和冲调液都不放进外腔。'};return{...go('c-seat'),bathWater:true}}
 if(a.type==='lesson-seat'&&s.phase==='c-seat'&&s.bathWater)return{...go('c-liquid'),linerInstalled:true};
 if(a.type==='lesson-pour'&&s.phase==='c-liquid'){if(a.value!=='liner')return{...s,feedback:'冲调液加入已安装的内胆，不能拿外腔保温水冲米粉。'};return{...go('c-powder'),foodLiquid:true}}
 if(a.type==='lesson-powder'&&s.phase==='c-powder'&&s.foodLiquid)return{...go('c-stir'),foodPowder:true};
 if(a.type==='lesson-stir'&&s.phase==='c-stir'&&s.foodPowder){const stir=Math.min(24,s.stir+1);return{...s,stir,phase:stir===24?'c-cool':'c-stir'}}
 if(a.type==='lesson-lift'&&s.phase==='c-cool')return{...s,linerLifted:true,feedback:'内胆离开保温腔后再冷却。动画不能测出真实食物温度。'};
 if(a.type==='lesson-cool'&&s.phase==='c-cool'&&s.linerLifted)return{...go('c-feed'),coolAcknowledged:true};
 if(a.type==='lesson-offer'&&s.phase==='c-feed'&&s.offered===0)return{...s,offered:1,feedback:'先少量尝试。奶类仍然重要，不用为了固定口数追喂。'};
 if(a.type==='lesson-offer'&&s.phase==='c-feed'&&s.offered>0)return{...s,feedback:'宝宝闭嘴并转头，是暂停的信号。请停止喂这一口。'};
 if(a.type==='lesson-stop'&&s.phase==='c-feed'&&s.offered>0)return{...go('c-summary'),earned:['分清两种用水','按包装冲调','离开热源冷却','回应饱足信号']};
 if(a.type==='serve'&&s.phase==='c-summary')return{...go('done'),served:true};
 return s;
}
export const lessonContent={
 'c-intro':{goal:'先选通用演练，或填写你正在使用的产品说明。',why:'不同米粉与碗的说明不同。年龄不是每天增加口数的计时表。'},
 'c-open':{goal:'取下盖子和内胆，看看保温腔在哪里。',why:'外腔只做温度缓冲；食物始终在内胆里。'},
 'c-bath':{goal:'成人向外腔注入符合碗说明的保温水。',why:'70–80℃不是所有碗的通用要求。热水远离宝宝，避免烫伤和溢出。'},
 'c-seat':{goal:'把洁净内胆放稳，保持两种用水分开。',why:'保温腔水不能当冲调液，不让外腔水进入食物。'},
 'c-liquid':{goal:'向内胆加入按米粉说明准备的冲调液。',why:'冲调液温度与保温腔水温是两回事；按正在使用的产品说明操作。'},
 'c-powder':{goal:'按包装量取米粉，加入内胆。',why:'勺子大小不同，10:1或7:1不能作为所有产品统一配比。'},
 'c-stir':{goal:'按住勺子搅匀，接着观察勺边流动示意。',why:'从少量、湿润细腻开始，按宝宝口腔能力逐渐增加质地，不按第几天强制变稠。'},
 'c-cool':{goal:'取出内胆，离开热水保温腔，冷却后再喂。',why:'保温不等于入口安全温度，也不是消毒或长期储存。真实食物需要实际确认温度。'},
 'c-feed':{goal:'观察宝宝的张嘴、闭嘴和转头信号。',why:'不规定每天必须吃3、5或7口。起初少量尝试，按饥饱信号暂停，继续按需奶类喂养。'},
 'c-summary':{goal:'这一轮练习结束。',why:'第4天不是必须加核桃油；也不用机械等到第7天才引入其他食物。新食物少量、逐种引入，记录接受情况。'}
};
