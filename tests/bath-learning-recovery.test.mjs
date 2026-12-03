import test from 'node:test';
import assert from 'node:assert/strict';
import {saveBathLearning,readBathLearning,lessonKey} from '../src/Features/bathroom-machine.mjs';
function memory(initial){let raw=initial;return {getItem(){return raw},setItem(key,v){assert.equal(key,lessonKey);raw=v},raw:()=>raw}}
test('failed bath learning read never overwrites existing unreadable records',()=>{
 for(const original of ['{damaged',JSON.stringify({exercises:'old-format',knowledge:[]})]){const db=memory(original);assert.equal(saveBathLearning(db,'exercises','hands'),false);assert.equal(db.raw(),original)}
 let writes=0;assert.equal(saveBathLearning({getItem(){throw Error('read denied')},setItem(){writes++}},'exercises','hands'),false);assert.equal(writes,0);
});
test('bath save can retry after write failure and keeps earlier exercises',()=>{
 const db=memory(JSON.stringify({exercises:['bath-game'],knowledge:[]}));let denied=true;
 const transient={getItem:()=>db.getItem(),setItem:(k,v)=>{if(denied)throw Error('quota');db.setItem(k,v)}};
 assert.equal(saveBathLearning(transient,'exercises','hands'),false);assert.deepEqual(readBathLearning(db).exercises,['bath-game']);
 denied=false;assert.equal(saveBathLearning(transient,'exercises','hands'),true);assert.deepEqual(readBathLearning(db).exercises,['bath-game','hands']);
});
test('invalid completion identifiers cannot write unrelated progress fields',()=>{
 const db=memory(null);for(const [kind,id] of [['time','hands'],['exercises',''],['knowledge',' '],['exercises',null]])assert.equal(saveBathLearning(db,kind,id),false);assert.equal(db.raw(),null);
});

test('bath learning deduplicates recovered records and drops blank identifiers without writes',()=>{
 const original=JSON.stringify({knowledge:['k','k',' ',42],exercises:['order','order','bath-game','']});const db=memory(original);
 assert.deepEqual(readBathLearning(db).knowledge,['k']);assert.deepEqual(readBathLearning(db).exercises,['order','bath-game']);assert.equal(db.raw(),original);
});
test('bath write respects 100-record cap and keeps ordering separate from actual bath exercise',()=>{
 const db=memory(JSON.stringify({knowledge:[],exercises:Array.from({length:100},(_,i)=>'old-'+i)}));
 assert.equal(saveBathLearning(db,'exercises','order'),true);
 const stored=JSON.parse(db.raw());assert.equal(stored.exercises.length,100);assert.equal(stored.exercises.at(-1),'order');assert.equal(stored.exercises.includes('bath-game'),false);
 saveBathLearning(db,'exercises','order');assert.equal(readBathLearning(db).exercises.length,100);
});
test('falsy corrupt JSON values cannot overwrite bath progress',()=>{
 for(const raw of ['false','0','""']){const db=memory(raw);assert.equal(readBathLearning(db).unavailable,true);assert.equal(saveBathLearning(db,'exercises','order'),false);assert.equal(db.raw(),raw)}
});
