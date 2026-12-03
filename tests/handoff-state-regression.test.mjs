import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyHandoff,advanceHandoff} from '../src/Features/parent-handoff.mjs';
import {batchEstimate} from '../src/Features/pantry-data.mjs';
test('handoff keeps original confirmation time through completion and unchanged saves',()=>{
 let d={...emptyHandoff(),owner:'测试',task:'待办'};
 assert.equal(advanceHandoff(d,'confirm','1'),null);
 d=advanceHandoff(d,'save','2026-11-24T01:00:00Z');
 assert.equal(advanceHandoff(d,'complete','2'),null);
 d=advanceHandoff(d,'confirm','2026-11-24T02:00:00Z');
 d=advanceHandoff(d,'complete','2026-11-24T03:00:00Z');
 assert.equal(d.status,'completed');assert.equal(d.confirmedAt,'2026-11-24T02:00:00Z');
 d=advanceHandoff(d,'save','2026-11-24T04:00:00Z');assert.equal(d.status,'completed');assert.equal(d.confirmedAt,'2026-11-24T02:00:00Z');
 assert.equal(advanceHandoff({...d,owner:'  '},'save'),null);
});
test('batch estimate rejects incomplete amounts and fractional daily counts, permits measured zero',()=>{
 for(const remaining of ['', ' ', null, undefined, false])assert.equal(batchEstimate(remaining,30,2),null);
 assert.equal(batchEstimate(100,30,1.5),null);assert.equal(batchEstimate(100,'',2),null);
 assert.deepEqual(batchEstimate(0,30,2),{portions:0,days:0,leftover:0});
});
