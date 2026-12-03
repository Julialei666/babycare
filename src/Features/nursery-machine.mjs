export const nurseryVersion='2026-11-23.1';
export const nurseryIds=['sleep-hub','sleep-space','sleep-knowledge','bedtime','soothe','sensory-play','nursery-environment','nursery-kit','nursery-shelf','hold-pickup','hold-positions','hold-handoff','cry-needs','sleep-position','settle-response'];
export const cribChecks=['firm','flat-level','fit-sheet','clear-surroundings','roomshare-read'];
export const clutterIds=['teddy','pillow','textile'];
const unique=(a,v)=>a.includes(v)?a:[...a,v];
const freshHold=()=>({stage:'prepare',prepared:[],head:false,bottom:false,airway:false,alert:false,reviews:[],reviewed:false,position:'cradle',receiver:[],receiverReady:false,bearing:false});
export function newNursery(ageMonths=0,id='session'){return {id,version:nurseryVersion,ageMonths,mode:'standalone',phase:'observe',context:'unknown',capabilities:{tryingToRoll:'unknown',pushesHandsKnees:'unknown',reachesMobile:'unknown'},paused:false,requiredClutter:[...clutterIds],removed:[],checks:[],clothingReviewed:false,sleepwearReviewed:false,environmentChecks:[],environmentReviewed:false,settleChoice:null,location:'not-shown',pose:'not-shown',placed:false,mobileRemoved:true,mobileChecks:[],hold:freshHold(),action:null,playStage:'ready',disposition:'unknown',cryScenario:'',responses:[],message:''}}
export function cribReady(s){return s.requiredClutter.every(x=>s.removed.includes(x))&&cribChecks.every(x=>s.checks.includes(x))}
export function mustRemoveMobile(s){return !Number.isFinite(s.ageMonths)||s.ageMonths>=5||s.capabilities.pushesHandsKnees!=='no'||s.capabilities.reachesMobile!=='no'}
export function swaddleKnowledge(s){return s.capabilities.tryingToRoll==='no'?'核对合身与说明；本演练不教实际束缚式包裹。':'出现尝试翻身迹象或不确定时，不继续束缚式包裹。'}
export const cryScenarios={wet:{accept:['diaper','comfort','help'],result:'先备好用品，看看尿布和衣物是否需要整理。'},tired:{accept:['quiet','comfort','help'],result:'先减少刺激，留出观察的停顿。'},hungry:{accept:['feeding','help'],result:'查看喂养需要，按需要回应，不凭时钟追加固定奶量。'},warm:{accept:['clothing','quiet','help'],result:'看看实际环境与是否出汗，再调整不合适的衣物层。'},close:{accept:['hold','comfort','help'],result:'先抱稳，轻声回应；安抚也可能暂时没有奏效。'},overload:{accept:['quiet','comfort','help'],result:'少做一点，关掉持续刺激，继续观察。'},unknown:{accept:['comfort','help','hold'],result:'一时找不到原因不代表你做错了；担心时寻求医疗建议。'}};
export function nurseryReducer(s,e){
 if(e.session&&e.session!==s.id)return s;
 const ok=patch=>({...s,message:'',...patch}),fail=message=>({...s,message});
 if(e.type==='RESET')return newNursery(s.ageMonths,e.id||s.id+'-new');
 if(e.type==='OPEN_HELP')return ok({paused:true,message:s.disposition==='urgent-help'?'出现紧急情况，及时联系当地急救服务。':'担心宝宝明显不适时，请寻求医疗建议。'});
 if(e.type==='PAUSE')return ok({paused:true});
 if(e.type==='RESUME')return ok({paused:false});
 if(e.type==='EXIT')return ok({action:null,location:'not-shown',pose:'not-shown',placed:false,paused:false,hold:{...s.hold,reviewed:false,lesson:false}});
 if(s.paused&&!(s.hold.lesson&&['HOLD_LESSON_NAV','HOLD_LESSON_REPLAY','HOLD_LESSON_POSITION'].includes(e.type)))return fail('先暂停、看看宝宝。准备好后再继续。');
 if(['urgent-help','seek-advice'].includes(s.disposition)&&!['DISPOSITION','RESET','EXIT'].includes(e.type))return fail('当前教学情景优先寻求帮助，不继续普通安抚流程。');
 const startAction=(kind,stage)=>typeof e.actionId!=='string'||!e.actionId?fail('请重新开始当前动作。'):s.action?fail('先等当前动作完成。'):ok({action:{id:e.actionId,kind},hold:{...s.hold,stage},placed:false});
 switch(e.type){
 case 'START_GUIDED':return s.action?fail('先结束当前动作。'):ok({mode:'guided',phase:'observe',placed:false,location:'not-shown',pose:'not-shown',hold:s.hold.lesson?freshHold():s.hold});
 case 'CONTEXT':return ['awake','sleepy','upset','unknown'].includes(e.value)?ok({context:e.value}):s;
 case 'CAPABILITY':{if(!['tryingToRoll','pushesHandsKnees','reachesMobile'].includes(e.key)||!['yes','no','unknown'].includes(e.value))return s;const next={...s,capabilities:{...s.capabilities,[e.key]:e.value}};return {...next,mobileRemoved:mustRemoveMobile(next)||s.mobileRemoved,message:''}}
 case 'MOBILE_CHECK':return ['fixed','unreachable','instructions'].includes(e.value)?ok({mobileChecks:unique(s.mobileChecks,e.value)}):s;
 case 'MOBILE_INSTALL':return !mustRemoveMobile(s)&&s.mobileChecks.length===3?ok({mobileRemoved:false}):fail('先核对月龄、实际能力与安装条件；不确定就换成成人手持陪玩。');
 case 'MOBILE_REMOVE':return ok({mobileRemoved:true});
 case 'REMOVE':return s.requiredClutter.includes(e.value)?ok({removed:unique(s.removed,e.value),checks:[],placed:false,location:'not-shown',pose:'not-shown'}):s;
 case 'CHECK':return !s.requiredClutter.every(x=>s.removed.includes(x))?fail('先移出本情景的松软物品。'):cribChecks.includes(e.value)?ok({checks:unique(s.checks,e.value)}):s;
 case 'NEW_CLUTTER':return Array.isArray(e.ids)&&e.ids.every(x=>clutterIds.includes(x))?ok({requiredClutter:[...new Set(e.ids)],removed:[],checks:[],placed:false,location:'not-shown',pose:'not-shown'}):s;
 case 'WARDROBE_RESULT':return e.result==='done'?ok({clothingReviewed:!!e.comfort,sleepwearReviewed:!!e.sleepwear,checks:[],placed:false,location:'not-shown',pose:'not-shown'}):s;
 case 'CLOTHING':return e.comfort===true?ok({clothingReviewed:true,sleepwearReviewed:!!e.sleepwear}):fail('先核对实际环境、衣物松紧、脸部露出与出汗情况。');
 case 'ENV_CHANGED':return ok({environmentChecks:[],environmentReviewed:false,placed:false});
 case 'ENV_CHECK':{if(!['light','sound','temperature','surroundings'].includes(e.value))return s;const checks=unique(s.environmentChecks,e.value);return ok({environmentChecks:checks,environmentReviewed:checks.length===4})}
 case 'SETTLE':return ['hold','voice','read','skip'].includes(e.value)?ok({settleChoice:e.value}):s;
 case 'START_HOLD':return s.action?fail('先结束当前动作。'):ok({hold:freshHold(),placed:false,location:'not-shown',pose:'not-shown'});
 case 'START_HOLD_LESSON':return s.action?s:ok({hold:{...freshHold(),lesson:true,lessonStep:0,lessonRun:0},placed:false,location:'not-shown',pose:'lesson'});
 case 'HOLD_LESSON_NAV':{
  if(!s.hold.lesson||!Number.isInteger(e.step)||e.step<0||e.step>5||Math.abs(e.step-s.hold.lessonStep)>1)return s;
  const step=e.step,stage=['prepare','head-neck','bottom','lift','review','handoff'][step];
  return ok({paused:false,action:null,placed:false,location:step>=4?'adult-hold':'not-shown',pose:'lesson',hold:{...freshHold(),lesson:true,lessonStep:step,lessonRun:s.hold.lessonRun+1,position:s.hold.position,stage}});
 }
 case 'HOLD_LESSON_REPLAY':return s.hold.lesson?ok({paused:false,hold:{...s.hold,lessonRun:s.hold.lessonRun+1}}):s;
 case 'HOLD_LESSON_POSITION':return s.hold.lesson&&s.hold.lessonStep===4&&['cradle','upright'].includes(e.value)?ok({paused:false,hold:{...s.hold,position:e.value,lessonRun:s.hold.lessonRun+1}}):s;
 case 'START_HOLD_DEMO':return s.action?fail('先结束当前动作。'):ok({hold:{...freshHold(),demo:true,prepared:['hands','alert','no-hot-drink'],alert:true,stage:'head-neck'},placed:false,location:'not-shown',pose:'not-shown'});
 case 'HOLD_DEMO_STEP':{
  if(!s.hold.demo||s.action||e.stage!==s.hold.stage)return s;
  if(e.stage==='head-neck')return ok({hold:{...s.hold,head:true,stage:'bottom'}});
  if(e.stage==='bottom'&&s.hold.head&&typeof e.actionId==='string'&&e.actionId)return ok({action:{id:e.actionId,kind:'pickup'},hold:{...s.hold,bottom:true,airway:true,stage:'lift'}});
  return s;
 }
 case 'START_DEMO_HANDOFF':return s.hold.demo&&s.location==='adult-hold'&&s.hold.reviewed&&!s.action&&typeof e.actionId==='string'&&e.actionId?ok({action:{id:e.actionId,kind:'handoff'},hold:{...s.hold,stage:'handoff',receiver:['seated','head-neck','bottom'],receiverReady:true}}):s;
 case 'HOLD_PREP':{if(!['hands','alert','no-hot-drink'].includes(e.value)||s.hold.stage!=='prepare')return s;const prepared=unique(s.hold.prepared,e.value);return ok({hold:{...s.hold,prepared,alert:prepared.includes('alert'),stage:prepared.length===3?'head-neck':'prepare'}})}
 case 'SUPPORT_HEAD':return s.hold.stage==='head-neck'?ok({hold:{...s.hold,head:true,stage:'bottom',reviewed:false,reviews:[]}}):s;
 case 'SUPPORT_BOTTOM':return s.hold.head&&s.hold.stage==='bottom'?ok({hold:{...s.hold,bottom:true,stage:'lift',reviewed:false,reviews:[]}}):s;
 case 'AIRWAY':return s.hold.head&&s.hold.bottom?ok({hold:{...s.hold,airway:true}}):s;
 case 'LIFT':return s.hold.head&&s.hold.bottom&&s.hold.airway&&s.hold.alert&&s.hold.prepared.length===3?startAction('pickup','lift'):fail('先确认头颈、臀部承托、口鼻可见与成人清醒。');
 case 'HOLD_POSITION':return ['cradle','upright'].includes(e.value)&&s.location==='adult-hold'&&!s.action?ok({hold:{...s.hold,position:e.value,reviews:s.hold.demo?['head-neck','bottom','airway']:[],reviewed:!!s.hold.demo,stage:'review'}}):s;
 case 'HOLD_REVIEW':{if(s.location!=='adult-hold'||s.action||!['head-neck','bottom','airway'].includes(e.value))return s;const reviews=unique(s.hold.reviews,e.value);return ok({hold:{...s.hold,reviews,reviewed:reviews.length===3}})}
 case 'START_HANDOFF':return s.location==='adult-hold'&&s.hold.reviewed?ok({hold:{...s.hold,stage:'handoff',receiver:[],receiverReady:false,reviewed:false,reviews:[]}}):fail('先抱稳并复核支撑和口鼻。');
 case 'RECEIVER':{if(s.hold.stage!=='handoff'||!['seated','head-neck','bottom'].includes(e.value))return s;const receiver=unique(s.hold.receiver,e.value);return ok({hold:{...s.hold,receiver,receiverReady:receiver.length===3}})}
 case 'HANDOFF':return s.hold.receiverReady&&s.hold.head&&s.hold.bottom?startAction('handoff','handoff'):fail('接手者先坐稳，确认头颈与臀部都接稳，再撤手。');
 case 'LOWER':return cribReady(s)&&s.clothingReviewed&&s.sleepwearReviewed&&s.environmentReviewed&&s.hold.reviewed&&s.hold.head&&s.hold.bottom&&s.hold.airway&&s.hold.alert&&e.pose==='supine'?startAction('lower','lower'):fail('先完成空床、衣物、环境与当前支撑检查，每次从仰卧放下开始。');
 case 'RELEASE':return s.hold.bearing&&s.hold.stage==='release'&&cribReady(s)?startAction('release','release'):fail('等头颈与全身已由床面承托后再撤手。');
 case 'ACTION_FINISHED':{if(!s.action||e.actionId!==s.action.id||e.session!==s.id)return s;const kind=s.action.kind;if(kind==='lower')return ok({action:null,hold:{...s.hold,bearing:true,stage:'release'}});if(kind==='release')return ok({action:null,placed:true,location:'crib',pose:'supine',phase:'review',hold:{...s.hold,stage:'done'}});return ok({action:null,location:'adult-hold',pose:'held',hold:{...s.hold,stage:'review',reviewed:!!s.hold.demo,reviews:s.hold.demo?['head-neck','bottom','airway']:[]}})}
 case 'DISPOSITION':return ['everyday','seek-advice','urgent-help','unknown'].includes(e.value)?ok({disposition:e.value,action:null,placed:false}):s;
 case 'CRY_SCENARIO':return cryScenarios[e.value]?ok({cryScenario:e.value,disposition:'everyday',responses:[]}):s;
 case 'RESPONSE':{const rule=cryScenarios[s.cryScenario];return rule?.accept.includes(e.value)?ok({responses:unique(s.responses,e.value),message:rule.result}):fail('先看情景线索，不用增加音量、加快摇动或要求停止哭泣。')}
 case 'BEGIN_PLAY':return s.context==='awake'&&!s.action?ok({placed:false,pose:e.bed?'awake-supine':'awake-play',location:e.bed?'crib-play':'floor-play',playStage:'move',hold:{...s.hold,reviewed:false}}):fail('先选择清醒、舒适且成人在旁的教学情景。');
 case 'PLAY_STOP':return ['floor-play','crib-play'].includes(s.location)?ok({playStage:'wait',message:'说一句，停一停，留出回应。'}):s;
 case 'END_PLAY':return ok({playStage:'stored',location:e.bed?'crib-awake':'not-shown',pose:e.bed?'awake-supine':'not-shown',placed:false,action:null});
 case 'NEXT':
  if(s.phase==='observe')return ['sleepy','upset'].includes(s.context)?ok({phase:'prepare'}):fail('先观察需要；清醒陪玩和睡眠准备分别选择。');
  if(s.phase==='prepare')return s.clothingReviewed&&s.sleepwearReviewed?ok({phase:'environment'}):fail('先核对衣物舒适与睡前适用性。');
  if(s.phase==='environment')return s.environmentReviewed?ok({phase:'settle'}):fail('逐项看看光线、声音、冷热与周边。');
  if(s.phase==='settle')return s.settleChoice?ok({phase:'check-space'}):fail('可选一种回应，也可以先安静陪着。');
  if(s.phase==='check-space')return cribReady(s)?ok({phase:'place'}):fail('先清理床面，逐项检查。');
  return s;
 default:return s;
 }
}
