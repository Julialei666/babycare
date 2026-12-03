import {newCerealLesson,cerealLessonReducer,cerealLessonPhases} from './cereal-lesson.mjs';
export const cookingPhases=['wash','cut','load','steam','blend','serve','done'];
export const cookingLabels={wash:'清洗食材',cut:'切成小块',load:'放入锅中',steam:'加水蒸煮',blend:'搅拌成糊',serve:'盛入小碗',done:'制作完成'};
export function newCooking(){return{...newCerealLesson(),paused:false,phase:'wash',wash:0,cuts:0,water:false,lid:false,heat:'off',steam:0,blend:0,served:false,recipeId:'legacy',recipeTitle:'南瓜小米糊',scoops:0,ginger:0,preblend:0,postblend:0,beefScoops:0,oil:false,stageProgress:0,stageRunning:false,broccoliScoops:0,soakSalt:false,soakFlour:false,blanchOil:false,loaded:false}}
export function cookingReducer(s,a){
 if(a.type==='start')return{...newCooking(),phase:(a.recipeId||'cereal')==='cereal'?'c-intro':'collect',recipeId:a.recipeId||'cereal',recipeTitle:a.recipeTitle||'强化铁婴儿谷物糊'};
 if(a.type==='pause')return{...s,paused:!!a.value};
 if(s.paused&&a.type!=='reset')return s;
 if(a.type==='reset')return cookingReducer(newCooking(),{type:'start',recipeId:s.recipeId,recipeTitle:s.recipeTitle});
 if(s.recipeId==='cereal')return cerealLessonReducer(s,a);
 if(s.recipeId==='broccoli')return broccoliReducer(s,a);
 if(s.recipeId==='beef'){const n=beefReducer(s,a);if(n)return n;}
 if(a.type==='collect'&&s.phase==='collect')return{...s,phase:s.recipeId==='cereal'?'measure':s.recipeId==='egg'?'steam':['beef','chicken','mix2'].includes(s.recipeId)?'cut':'wash'};
 if(a.type==='scoop'&&s.phase==='measure'){const scoops=Math.min(3,s.scoops+1);return{...s,scoops,phase:scoops===3?'water':'measure'}}
 if(a.type==='blend-load'&&s.phase==='blend-load')return{...s,phase:'blend'};
 if(a.type==='peel'&&s.phase==='peel')return{...s,phase:'blend'};
 if(a.type==='water'&&s.phase==='water')return{...s,water:true,phase:'blend'};
 if(a.type==='reset')return newCooking();
 if(a.type==='wash'&&s.phase==='wash'){const wash=Math.min(12,s.wash+1);return{...s,wash,phase:wash===12?'cut':'wash'}}
 if(a.type==='cut'&&s.phase==='cut'){const cuts=Math.min(5,s.cuts+1);return{...s,cuts,phase:cuts===5?'load':'cut'}}
 if(a.type==='load'&&s.phase==='load')return{...s,phase:'steam'};
 if(a.type==='water'&&s.phase==='steam')return{...s,water:true};
 if(a.type==='lid'&&s.phase==='steam'&&s.water)return{...s,lid:true};
 if(a.type==='heat'&&s.phase==='steam'&&['off','low','medium','high'].includes(a.value))return{...s,heat:a.value};
 if(a.type==='tick'&&s.phase==='steam'&&s.water&&s.lid&&s.heat==='medium'){const steam=Math.min(20,s.steam+1);return{...s,steam,phase:steam===20?(s.recipeId==='egg'?'peel':s.recipeId==='beef'?'blend-load':'blend'):'steam',heat:steam===20?'off':s.heat}}
 if(a.type==='blend'&&s.phase==='blend'){const blend=Math.min(24,s.blend+1);return{...s,blend,phase:blend===24?(s.recipeId==='beef'?'mix-cereal':'serve'):'blend'}}
 if(a.type==='serve'&&s.phase==='serve')return{...s,served:true,phase:'done'};
 return s;
}

export function gamePhases(s){if(s.recipeId==='broccoli')return broccoliPhases;if(s.recipeId==='cereal')return cerealLessonPhases;if(s.recipeId==='legacy')return cookingPhases;if(s.recipeId==='beef')return beefPhases;if(s.recipeId==='egg')return['collect','steam','peel','blend','serve','done'];const prep=['beef','chicken','mix2'].includes(s.recipeId)?['cut','load']:['wash','cut','load'];return['collect',...prep,'steam','blend','serve','done']}
Object.assign(cookingLabels,{collect:'取出食材',measure:'准备谷物',water:'加入液体',peel:'全熟去壳','blend-load':'移入破壁机'});

export const beefPhases=['collect','cut','soak','drain','raw-load','raw-water','raw-blend','steam-bowl','steam-ginger','steam','remove-ginger','blend-load','blend','mix-cereal','oil','serve','done'];
Object.assign(cookingLabels,{soak:'生熟工具分开',drain:'捞出沥水','raw-load':'放入辅食机','raw-water':'少量加水','raw-blend':'搅打碎末','steam-bowl':'移入蒸碗','steam-ginger':'姜片可跳过','remove-ginger':'取出姜片','blend-load':'熟肉回机','mix-cereal':'两勺拌米糊',oil:'可选植物油'});
function beefReducer(s,a){const next=phase=>({...s,phase});
 if(a.type==='collect'&&s.phase==='collect')return next('cut');
 if(a.type==='cut'&&s.phase==='cut'){const cuts=Math.min(5,s.cuts+1);return{...s,cuts,phase:cuts===5?'soak':'cut'}}
 if(a.type==='skip-soak'&&s.phase==='soak')return{...next('raw-load'),ginger:0};
 if(a.type==='skip-ginger'&&s.phase==='steam-ginger')return{...next('steam'),ginger:0,water:false};
 if(a.type==='ginger'&&s.phase==='soak')return{...s,ginger:Math.min(2,s.ginger+1)};
 if(a.type==='soak-done'&&s.phase==='soak'&&s.ginger===2)return next('drain');
 if(a.type==='drain'&&s.phase==='drain')return{...next('raw-load'),ginger:0};
 if(a.type==='raw-load'&&s.phase==='raw-load')return next('raw-water');
 if(a.type==='water'&&s.phase==='raw-water')return next('raw-blend');
 if(a.type==='blend'&&s.phase==='raw-blend'){const preblend=Math.min(24,s.preblend+1);return{...s,preblend,phase:preblend===24?'steam-bowl':'raw-blend'}}
 if(a.type==='steam-bowl'&&s.phase==='steam-bowl')return next('steam-ginger');
 if(a.type==='ginger'&&s.phase==='steam-ginger')return{...next('steam'),ginger:1,water:false};
 if(a.type==='tick'&&s.phase==='steam'&&s.water&&s.lid&&s.heat==='medium'){const steam=Math.min(20,s.steam+1);return{...s,steam,heat:steam===20?'off':s.heat,phase:steam===20?'remove-ginger':'steam'}}
 if(a.type==='remove-ginger'&&s.phase==='remove-ginger')return{...next('blend-load'),ginger:0};
 if(a.type==='blend-load'&&s.phase==='blend-load')return{...next('blend'),blend:0};
 if(a.type==='beef-scoop'&&s.phase==='mix-cereal'){const beefScoops=Math.min(2,s.beefScoops+1);return{...s,beefScoops,phase:beefScoops===2?'oil':'mix-cereal'}}
 if(['add-oil','skip-oil'].includes(a.type)&&s.phase==='oil')return{...next('serve'),oil:a.type==='add-oil'};
 return null;
}

export const broccoliPhases=['collect','b-trim','b-soak','b-rinse','b-boil','b-blanch','b-florets','b-bowl','b-steam','b-load','b-water','blend','b-mix','b-oil','serve','done'];
Object.assign(cookingLabels,{'b-trim':'去茎切小朵','b-soak':'浸泡','b-rinse':'清水冲洗','b-boil':'烧开清水','b-blanch':'焯水','b-florets':'保留花朵','b-bowl':'放入蒸碗','b-steam':'盖盖蒸软','b-load':'放入辅食机','b-water':'少量温水','b-mix':'拌入米糊','b-oil':'可选核桃油'});
function broccoliReducer(s,a){const next=phase=>({...s,phase,stageRunning:false,stageProgress:0});
 if(a.type==='reset')return newCooking();
 if(a.type==='collect'&&s.phase==='collect')return next('b-trim');
 if(a.type==='cut'&&s.phase==='b-trim'){const cuts=Math.min(4,s.cuts+1);return{...s,cuts,phase:cuts===4?'b-soak':'b-trim'}}
 if(a.type==='b-start'&&['b-soak','b-boil','b-steam'].includes(s.phase)){if(s.phase==='b-boil'&&!s.water||s.phase==='b-steam'&&(!s.water||!s.lid))return s;return{...s,stageRunning:true}}
 if(a.type==='b-tick'&&s.stageRunning){const limits={'b-soak':20,'b-boil':8,'b-blanch':8,'b-steam':20},to={'b-soak':'b-rinse','b-boil':'b-blanch','b-blanch':'b-florets','b-steam':'b-load'},limit=limits[s.phase];if(!limit)return s;const stageProgress=Math.min(limit,s.stageProgress+1);return stageProgress===limit?{...next(to[s.phase]),loaded:false}: {...s,stageProgress}}
 if(a.type==='wash'&&s.phase==='b-rinse'){const wash=Math.min(12,s.wash+1);return{...s,wash,phase:wash===12?'b-boil':'b-rinse',water:false}}
 if(a.type==='water'&&['b-boil','b-steam'].includes(s.phase))return{...s,water:true};
 if(a.type==='blanch-oil'&&s.phase==='b-blanch')return{...s,blanchOil:true};
 if(a.type==='b-blanch-load'&&s.phase==='b-blanch')return{...s,stageRunning:true,loaded:true};
 if(a.type==='florets'&&s.phase==='b-florets')return next('b-bowl');
 if(a.type==='b-bowl'&&s.phase==='b-bowl')return{...next('b-steam'),water:false,lid:false};
 if(a.type==='lid'&&s.phase==='b-steam'&&s.water)return{...s,lid:true};
 if(a.type==='b-load'&&s.phase==='b-load')return next('b-water');
 if(a.type==='water'&&s.phase==='b-water')return next('blend');
 if(a.type==='blend'&&s.phase==='blend'){const blend=Math.min(24,s.blend+1);return{...s,blend,phase:blend===24?'b-mix':'blend'}}
 if(a.type==='broccoli-scoop'&&s.phase==='b-mix'){const broccoliScoops=Math.min(2,s.broccoliScoops+1);return{...s,broccoliScoops,phase:broccoliScoops===2?'b-oil':'b-mix'}}
 if(['add-oil','skip-oil'].includes(a.type)&&s.phase==='b-oil')return{...next('serve'),oil:a.type==='add-oil'};
 if(a.type==='serve'&&s.phase==='serve')return{...s,served:true,phase:'done'};
 return s;
}
