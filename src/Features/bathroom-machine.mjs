export const bathVersion='2026-11-23.1';
export const bathIds=['bath-index','bath-game','bath-supplies','bath-knowledge','clean-care','after-bath','bath-towels','bath-storage','massage-oil','moisturizer','nail-clipper','baby-cleanser','bath-mirror'];
export function newBath(id='session'){return {id,version:bathVersion,phase:'choose',mode:'sponge',cord:'unknown',special:false,kit:[],products:[],water:{c:36,mixed:false,measured:false,touch:false,tapOff:false},babyInWater:false,supported:false,paused:false,cleaned:[],dried:[],cueSeen:false,cueHandled:false,dressed:false,drained:false,tidied:false,wrapped:false,message:''}}
const add=(list,value)=>list.includes(value)?list:[...list,value];
export function waterReady(s){return s.water.c>=37&&s.water.c<=38&&s.water.mixed&&s.water.measured&&s.water.touch&&s.water.tapOff}
export function bathReducer(s,e){
 if(e.session&&e.session!==s.id)return s;
 const fail=message=>({...s,message}),ok=patch=>({...s,message:'',...patch});
 if(e.type==='RESET')return newBath(e.id||'session');
 if(e.type==='INDEPENDENT_DRY')return s.phase==='choose'?independentDry(s.id):s;
 if(e.type==='PAUSE')return ok({paused:true});
 if(e.type==='RESUME')return ok({paused:false});
 if(e.type==='SAFE_LIFT'){if(!s.babyInWater||!s.kit.includes('towel'))return fail('先把浴巾准备到手边。');return ok({babyInWater:false,paused:true,phase:'dry',message:'已安全抱出。先照顾宝宝，准备好后继续擦干。'})}
 if(s.paused)return fail('演练已暂停，托扶保持。准备好后再继续。');
 switch(e.type){
 case 'CORD':return s.phase==='choose'&&['unknown','not-healed','healed'].includes(e.value)?ok({cord:e.value,mode:e.value==='healed'?'tub':'sponge'}):s;
 case 'SPECIAL':return s.phase==='choose'?ok({special:!!e.value}):s;
 case 'MODE':return s.phase==='choose'?ok({mode:e.value==='tub'&&s.cord==='healed'?'tub':'sponge'}):s;
 case 'PRODUCT':return s.phase==='prepare'&&['cleanser','shampoo'].includes(e.value)?ok({products:add(s.products||[],e.value)}):s;
 case 'KIT':return s.phase==='prepare'&&['towel','cloth','clothes'].includes(e.value)?ok({kit:add(s.kit,e.value)}):s;
 case 'ADJUST':return s.phase==='water'&&!s.babyInWater&&Number.isFinite(e.value)?ok({water:{c:Math.max(30,Math.min(43,e.value)),mixed:false,measured:false,touch:false,tapOff:false},message:'调水后，请重新混匀并检查。'}):s;
 case 'MIX':return s.phase==='water'?ok({water:{...s.water,mixed:true,measured:false,touch:false}}):s;
 case 'MEASURE':return s.phase!=='water'?s:!s.water.mixed?fail('先把水混匀，再测量。'):ok({water:{...s.water,measured:true,touch:false}});
 case 'TOUCH':return s.phase!=='water'?s:!s.water.mixed||!s.water.measured?fail('先混匀并测量，再由成人复核触感。'):ok({water:{...s.water,touch:true}});
 case 'TAP_OFF':return s.phase==='water'?ok({water:{...s.water,tapOff:true}}):s;
 case 'CLEAN':{
  if(s.phase!=='clean'||!s.supported||!['face','folds','body'].includes(e.value))return s;
  if(s.cueSeen&&!s.cueHandled)return fail('宝宝转开了，先暂停观察。');
  if(s.cleaned.includes(e.value))return fail('这一处已经演示过了，不用反复擦。');
  const cleaned=add(s.cleaned,e.value);return ok({cleaned,cueSeen:true,message:cleaned.length===1?'宝宝把头转开了。先停一下，看看宝宝。':''});
 }
 case 'RESPOND':return s.phase==='clean'&&s.cueSeen?ok({cueHandled:true,paused:true,message:'及时停下来，也是照顾的一部分。'}):s;
 case 'DRY':return s.phase==='dry'&&!s.babyInWater&&['body','neck','armpits'].includes(e.value)?s.dried.includes(e.value)?fail('这里已经轻拍过了，不必反复摩擦。'):ok({dried:add(s.dried,e.value)}):s;
 case 'WRAP':return s.phase==='dry'&&s.dried.length===3?ok({wrapped:true,message:'包裹身体，脸部保持露出。'}):fail('先照顾身体和褶皱。');
 case 'DRESS':return s.phase==='dry'&&s.dried.length===3&&s.wrapped&&!s.babyInWater?ok({dressed:true,phase:'tidy'}):fail('先轻拍干并包裹身体，再穿衣保暖。');
 case 'DRAIN':return s.phase==='tidy'&&s.dressed&&!s.babyInWater?ok({drained:true}):fail('先把宝宝抱出并穿衣保暖，再排水。');
 case 'TIDY':return s.phase==='tidy'&&!s.babyInWater?ok({tidied:true}):s;
 case 'NEXT':
  if(s.phase==='choose')return ok({phase:'prepare'});
  if(s.phase==='prepare')return s.kit.length===3?ok({phase:'water'}):fail('浴巾、清洁布和干净衣物都要先放到手边。');
  if(s.phase==='water')return waterReady(s)?ok({phase:'support',supported:true}):fail('完成混匀、测量、触感复核与关水，并调整模拟水温至37–38°C。');
  if(s.phase==='support')return waterReady(s)&&s.supported?ok({phase:'clean',babyInWater:s.mode==='tub'}):s;
  if(s.phase==='clean')return s.cleaned.length===3&&s.cueHandled?ok({phase:'transfer',babyInWater:false}):fail('先完成三个区域，并回应宝宝的暂停信号。');
  if(s.phase==='transfer')return ok({phase:'dry'});
  if(s.phase==='tidy')return s.dressed&&s.drained&&s.tidied&&!s.babyInWater?ok({phase:'done'}):fail('排空水盆，再把用品分类收好。');
  return s;
 default:return s;
 }
}
export function independentDry(id='dry'){return {...newBath(id),phase:'dry',kit:['towel','cloth','clothes'],supported:true}}
export const lessonKey='chujian.bathLearning.v1';
export function readBathLearning(storage){try{const v=JSON.parse(storage.getItem(lessonKey)||'null');if(v===null)return {knowledge:[],exercises:[],time:null,version:bathVersion};if(!Array.isArray(v.knowledge)||!Array.isArray(v.exercises))throw Error();return {knowledge:[...new Set(v.knowledge.filter(x=>typeof x==='string'&&x.trim()))].slice(-100),exercises:[...new Set(v.exercises.filter(x=>typeof x==='string'&&x.trim()))].slice(-100),time:typeof v.time==='string'?v.time:null,version:bathVersion}}catch{return {knowledge:[],exercises:[],time:null,version:bathVersion,unavailable:true}}}
export function saveBathLearning(storage,kind,id){if(!['knowledge','exercises'].includes(kind)||typeof id!=='string'||!id.trim())return false;const old=readBathLearning(storage);if(old.unavailable)return false;const value={knowledge:old.knowledge,exercises:old.exercises,time:new Date().toISOString(),version:bathVersion};value[kind]=add(value[kind],id).slice(-100);try{storage.setItem(lessonKey,JSON.stringify(value));return true}catch{return false}}
