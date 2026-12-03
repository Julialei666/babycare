import test from 'node:test';
import assert from 'node:assert/strict';
import {pantryOptions} from '../src/Features/pantry-options.mjs';
import {gameOptionsForAge} from '../src/Features/complementary-data.mjs';
test('pantry options use age eligibility before inventory ranking',()=>{
 assert.deepEqual(pantryOptions(5,1,{chicken:{available:true,tolerated:true}}),[]);
 assert.deepEqual(pantryOptions(6,1,{chicken:{available:true,tolerated:true}}).map(f=>f.id),gameOptionsForAge(6,1).map(f=>f.id));
 assert.equal(pantryOptions(11,28,{pear:{available:true,tolerated:true}})[0].id,'pear');
});
test('empty pantry retains original age order and combination needs both ingredients',()=>{
 assert.deepEqual(pantryOptions(11,28,{}).map(f=>f.id),gameOptionsForAge(11,28).map(f=>f.id));
 const p={cereal:{available:true,tolerated:true},pumpkin:{available:false,tolerated:true}};
 const mixed=pantryOptions(11,28,p).find(f=>f.id==='mix1');assert.deepEqual(mixed.missing,['pumpkin']);
 assert.equal(pantryOptions(11,28,{pear:{available:'false',tolerated:'true'}}).find(f=>f.id==='pear').tolerated,false);
});
