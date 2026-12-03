export const pantryKey='chujian.family-pantry.v1';
export const ingredientCatalog=[['beef','牛肉'],['cereal','强化铁婴儿谷物'],['pumpkin','南瓜'],['egg','鸡蛋'],['broccoli','西兰花'],['pear','梨'],['chicken','鸡肉'],['ginger','生姜'],['walnutOil','核桃油']];
/** @returns {Record<string, any>} */
export function normalizePantry(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 const result={};
 for(const [id] of ingredientCatalog){const item=value[id];if(!item||typeof item!=='object'||Array.isArray(item))continue;result[id]={available:item.available===true,tolerated:item.tolerated===true,note:typeof item.note==='string'?item.note:''};}
 if(typeof value.extra==='string')result.extra=value.extra;
 return result;
}
export function readPantry(storage){try{const source=storage??globalThis.localStorage;return normalizePantry(JSON.parse(source.getItem(pantryKey)||'null'))}catch{return{}}}
export function rankPantry(foods,pantry){const required={mix1:['cereal','pumpkin'],mix2:['beef','broccoli']};return foods.map((food,index)=>{const ids=required[food.id]||[food.id],missing=ids.filter(id=>!pantry[id]?.available),tolerated=ids.every(id=>pantry[id]?.tolerated);return{...food,missing,tolerated,score:missing.length*10+(tolerated?0:1),index}}).sort((a,b)=>a.score-b.score||a.index-b.index)}
export function batchEstimate(remaining,portion,meals){if([remaining,portion,meals].some(v=>v==null||typeof v==='boolean'||String(v).trim()===''))return null;const a=Number(remaining),b=Number(portion),c=Number(meals);if(!Number.isFinite(a)||!Number.isFinite(b)||!Number.isFinite(c)||a<0||b<=0||c<=0||!Number.isInteger(c))return null;const ratio=a/b;if(!Number.isFinite(ratio)||ratio>Number.MAX_SAFE_INTEGER)return null;const portions=Math.floor(ratio+Number.EPSILON*Math.max(1,ratio)*4);return{portions,days:Math.floor(portions/c),leftover:Number(Math.max(0,a-portions*b).toFixed(1))}}


