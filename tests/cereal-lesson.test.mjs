import assert from 'node:assert/strict';
import {cookingReducer as r,newCooking} from '../src/Features/cooking-machine.mjs';
import {validateProtocol} from '../src/Features/cereal-lesson.mjs';
let checks=0;const check=(v)=>{assert.ok(v);checks++};
let s=r(newCooking(),{type:'start'});check(s.phase==='c-intro');
check(!validateProtocol({mode:'product'}).ok);
const p={mode:'product',bowlModel:'当前说明',confirmed:true,bathTempC:60,bowlMaxTempC:70,mixTempC:50,liquidMl:40,powderG:10,textureStage:'first'};
check(validateProtocol(p).ok);check(!validateProtocol({...p,bathTempC:80}).ok);
s=r(s,{type:'lesson-config',value:JSON.stringify(p)});check(s.phase==='c-open');
s=r(s,{type:'lesson-open'});s=r(s,{type:'lesson-pour',value:'liner'});check(s.phase==='c-bath'&&!s.foodLiquid);
s=r(s,{type:'lesson-pour',value:'bath'});s=r(s,{type:'lesson-seat'});s=r(s,{type:'lesson-pour',value:'bath'});check(s.phase==='c-liquid');
s=r(s,{type:'lesson-pour',value:'liner'});s=r(s,{type:'lesson-powder'});s=r(s,{type:'pause',value:true});check(r(s,{type:'lesson-stir'}).stir===0);s=r(s,{type:'pause',value:false});for(let i=0;i<24;i++)s=r(s,{type:'lesson-stir'});check(s.phase==='c-cool');check(r(s,{type:'lesson-cool'}).phase==='c-cool');s=r(s,{type:'lesson-lift'});s=r(s,{type:'lesson-cool'});s=r(s,{type:'lesson-offer'});s=r(s,{type:'lesson-offer'});check(s.offered===1);s=r(s,{type:'lesson-stop'});check(s.phase==='c-summary');s=r(s,{type:'serve'});check(s.served);check(r(s,{type:'reset'}).phase==='c-intro');
s=r(newCooking(),{type:'start',recipeId:'beef'});s=r(s,{type:'collect'});for(let i=0;i<4;i++)s=r(s,{type:'cut'});check(s.phase==='cut');s=r(s,{type:'cut'});check(s.phase==='soak');
for(const id of ['pumpkin','egg','chicken','mix1','mix2','broccoli']){s=r(newCooking(),{type:'start',recipeId:id});s=r(s,{type:'pause',value:true});check(r(s,{type:'collect'}).phase==='collect')}
console.log(`${checks} checks passed`);
