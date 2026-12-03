/** Product eligibility is conservative; age alone never proves reading ability. */
export const readingAbilityKey='chujian.readingAbility.v1';
export const readingObservations=[
 '能在所选图书的语言中认读一些常见词，不只是背出熟悉故事',
 '能在成人不逐字提示时读出简短句子',
 '能用自己的话说明刚读的简单句是什么意思'
];
export function normalizeReadingAbility(value){if(!value||typeof value!=='object'||!Number.isInteger(value.atMonths)||value.atMonths<48||value.atMonths>72||!Array.isArray(value.checks)||value.checks.length!==3||!value.checks.every(v=>typeof v==='boolean'))return null;return{atMonths:value.atMonths,checks:[...value.checks]};}
export function canRecommendChildBooks(months,value,parentOnly=false){const record=normalizeReadingAbility(value);return !parentOnly&&months>=48&&!!record&&record.atMonths<=months&&record.checks.every(Boolean);}
export function loadReadingAbility(months){try{if(typeof localStorage==='undefined')return null;const record=normalizeReadingAbility(JSON.parse(localStorage.getItem(readingAbilityKey)||'null'));return record&&record.atMonths<=months?record:null}catch{return null}}
export function storeReadingAbility(value){try{if(typeof localStorage!=='undefined')localStorage.setItem(readingAbilityKey,JSON.stringify(normalizeReadingAbility(value)))}catch{}}
