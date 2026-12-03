import test from 'node:test';
import assert from 'node:assert/strict';
import {cookingReducer,newCooking} from '../src/Features/cooking-machine.mjs';
import {rankPantry,batchEstimate} from '../src/Features/pantry-data.mjs';
for(const id of ['beef','broccoli'])test(`${id} specialized path reaches done`,()=>{let s=cookingReducer(newCooking(),{type:'start',recipeId:id});const a=(type,value)=>s=cookingReducer(s,{type,value});const repeat=(type,n)=>{for(let i=0;i<n;i++)a(type)};a('collect');if(id==='beef'){repeat('cut',5);a('skip-soak');a('raw-load');a('water');repeat('blend',24);a('steam-bowl');a('skip-ginger');a('water');a('lid');a('heat','medium');repeat('tick',20);a('remove-ginger');a('blend-load');repeat('blend',24);repeat('beef-scoop',2);a('skip-oil')}else{repeat('cut',4);a('b-start');repeat('b-tick',20);repeat('wash',12);a('water');a('b-start');repeat('b-tick',8);a('b-blanch-load');repeat('b-tick',8);a('florets');a('b-bowl');a('water');a('lid');a('b-start');repeat('b-tick',20);a('b-load');a('water');repeat('blend',24);repeat('broccoli-scoop',2);a('skip-oil')}a('serve');assert.equal(s.phase,'done')});
test('pantry ranks available tolerated items and validates batch quantities',()=>{const foods=[{id:'mix1'},{id:'chicken'},{id:'beef'}];assert.equal(rankPantry(foods,{chicken:{available:true,tolerated:true}})[0].id,'chicken');assert.deepEqual(batchEstimate(100,30,2),{portions:3,days:1,leftover:10});assert.equal(batchEstimate(100,0,1),null)});

 test('batch decimal quantities do not lose an exact portion to floating-point error',()=>{
 assert.deepEqual(batchEstimate(0.3,0.1,1),{portions:3,days:3,leftover:0});
 assert.deepEqual(batchEstimate(1.2,0.1,3),{portions:12,days:4,leftover:0});
 assert.deepEqual(batchEstimate(2.9,1,1),{portions:2,days:2,leftover:0.9});
 assert.equal(batchEstimate(Number.MAX_VALUE,Number.MIN_VALUE,1),null);
 });
