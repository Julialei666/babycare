import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {products,departments,featured} from '../src/Features/shop-data.mjs'
import {gameOptionsForAge} from '../src/Features/complementary-data.mjs'
import {galleryToysForAge} from '../src/Features/toy-gallery-data.mjs'
test('Room products follow the toy gallery and recipe choices for 0–72 months',()=>{
 for(let m=0;m<=72;m++){
  const items=products(m), ids=new Set(items.map(i=>i.id))
  assert.equal(ids.size,items.length)
  for(const room in departments)assert.ok(items.some(i=>i.room===room))
  for(const t of galleryToysForAge(m))assert.ok(ids.has(t.id))
  for(const food of gameOptionsForAge(m,1))assert.ok(ids.has(featured('cooking',food.id)))
  if(m<6)assert.ok(!ids.has('cereal'))
  for(const item of items){
   assert.ok(existsSync('public'+item.image),item.image)
   if(item.url)assert.equal(new URL(item.url).origin,'https://item.jd.com')
  }
 }
})
