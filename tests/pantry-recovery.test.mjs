import test from 'node:test';
import assert from 'node:assert/strict';
import {readPantry,pantryKey,rankPantry} from '../src/Features/pantry-data.mjs';
function memory(value){let current=value;return {getItem(key){assert.equal(key,pantryKey);return current},setItem(key,next){assert.equal(key,pantryKey);current=next}}}
test('pantry reentry preserves valid user fields without modifying stored data',()=>{
 const raw=JSON.stringify({beef:{available:true,tolerated:false,note:'余量备注'},extra:'胡萝卜'}),storage=memory(raw);
 assert.deepEqual(readPantry(storage),{beef:{available:true,tolerated:false,note:'余量备注'},extra:'胡萝卜'});assert.equal(storage.getItem(pantryKey),raw);
});
test('pantry damaged field types cannot masquerade as tried or available foods',()=>{
 const storage=memory(JSON.stringify({beef:{available:'false',tolerated:'true',note:{}},chicken:{available:true,tolerated:true,note:'保留'},extra:{bad:1},pumpkin:null,pear:[]}));
 const p=readPantry(storage);assert.deepEqual(p.beef,{available:false,tolerated:false,note:''});assert.equal(p.extra,undefined);assert.equal(p.pear,undefined);
 assert.equal(rankPantry([{id:'beef'},{id:'chicken'}],p)[0].id,'chicken');assert.equal(p.chicken.note,'保留');
});
test('pantry broken JSON and inaccessible storage recover safely without writes',()=>{
 for(const raw of ['{','[]','null','12','"text"'])assert.deepEqual(readPantry(memory(raw)),{});
 assert.deepEqual(readPantry({getItem(){throw Error('blocked')}}),{});
});
