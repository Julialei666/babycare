/** @typedef {{waterMl:number|null,feeds:number|null}} Feed */
/** @typedef {{mlPerScoop:number|null,gramsPerScoop:number|null,morning:Feed,day:Feed,evening:Feed}} FormulaPlan */
/** @typedef {{date:string,months:number,days?:number,heightCm:number|null,weightKg:number|null}} GrowthRecord */
/** @typedef {{city?:string,avatarStyle?:string,months:number,days:number,heightCm:number|null,weightKg:number|null,history:GrowthRecord[],formula:FormulaPlan}} BabyProfile */
export const profileKey='chujian.babyProfile.v1';
export function localDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
/** @returns {FormulaPlan} */
export function emptyFormula(){return{mlPerScoop:null,gramsPerScoop:null,morning:{waterMl:null,feeds:null},day:{waterMl:null,feeds:null},evening:{waterMl:null,feeds:null}}}
export function positive(value){if(value===null||value===undefined||value==='')return null;const n=Number(value);return Number.isFinite(n)&&n>0?n:null}
/** @returns {BabyProfile} */
export function readBabyProfile(){let raw={},legacy=6;try{raw=JSON.parse(localStorage.getItem(profileKey)||'{}')||{};const saved=localStorage.getItem('chujian.babyMonths');if(saved!==null)legacy=Number(saved)}catch{}
 const months=Number(raw.months??legacy),formula={...emptyFormula(),...(raw.formula||{})};
 for(const key of ['morning','day','evening']){const feed=raw.formula?.[key]||{};formula[key]={waterMl:positive(feed.waterMl),feeds:Number.isInteger(feed.feeds)&&feed.feeds>=0&&feed.feeds<=20?feed.feeds:null}}
 formula.mlPerScoop=positive(formula.mlPerScoop);formula.gramsPerScoop=positive(formula.gramsPerScoop);
 return{city:typeof raw.city==='string'?raw.city.trim().slice(0,80):'',avatarStyle:raw.avatarStyle==='girl'?'girl':'boy',days:Number.isInteger(raw.days)&&raw.days>=1&&raw.days<=30?raw.days:1,months:Number.isInteger(months)&&months>=0&&months<=72?months:6,heightCm:positive(raw.heightCm),weightKg:positive(raw.weightKg),formula,history:Array.isArray(raw.history)?raw.history.filter(r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(r.months)).map(r=>({date:r.date,months:r.months,days:Number.isInteger(r.days)&&r.days>=1&&r.days<=30?r.days:1,heightCm:positive(r.heightCm),weightKg:positive(r.weightKg)})):[]};
}
/** @param {BabyProfile} profile */
export function storeBabyProfile(profile){try{localStorage.setItem(profileKey,JSON.stringify(profile));localStorage.setItem('chujian.babyMonths',String(profile.months));return true}catch{return false}}
/** @param {BabyProfile} profile @param {GrowthRecord} record */
export function addGrowthRecord(profile,record){return{...profile,months:record.months,days:record.days??1,heightCm:record.heightCm,weightKg:record.weightKg,history:record.heightCm!==null||record.weightKg!==null?[...profile.history.filter(r=>r.date!==record.date),record].sort((a,b)=>a.date.localeCompare(b.date)):profile.history}}
/** Arithmetic from a caregiver's saved plan and the product label; no intake recommendation. @param {FormulaPlan} plan */
export function formulaSummary(plan){const ratio=positive(plan.mlPerScoop),grams=positive(plan.gramsPerScoop);let water=0,scoops=0,totalFeeds=0;
 const rows=['morning','day','evening'].map(key=>{const f=plan[key]||{},n=f.feeds,w=positive(f.waterMl);let status='ready',issue='';let count=null;
  if(n===0)return{key,status:'skip',issue:'未安排',waterMl:0,feeds:0,scoopsPerFeed:null,gramsPerFeed:null};
  if(!Number.isInteger(n)||n<0||n>20||!w){status='empty';issue='待填写喂养计划'}
  else if(!ratio){status='empty';issue='请先填写奶粉罐上的冲调比例'}
  else{const exact=w/ratio;if(Math.abs(exact-Math.round(exact))>1e-7){status='invalid';issue='与整平勺比例不符，请核对罐身和计划；不自动取整'}else{count=Math.round(exact);water+=w*n;scoops+=count*n;totalFeeds+=n}}
  return{key,status,issue,waterMl:w,feeds:n,scoopsPerFeed:count,gramsPerFeed:count!==null&&grams!==null?count*grams:null};
 });const complete=totalFeeds>0&&rows.every(r=>r.status==='ready'||r.status==='skip');
 return{rows,complete,totalWaterMl:complete?water:null,totalScoops:complete?scoops:null,totalGrams:complete&&grams!==null?scoops*grams:null,totalFeeds:complete?totalFeeds:null};
}
