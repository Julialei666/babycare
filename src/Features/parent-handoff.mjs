export const handoffKey='chujian.handoff.v1';
export function emptyHandoff(){return {feed:'',nappy:'',rest:'',note:'',owner:'',task:'',status:'pending',savedAt:'',confirmedAt:''}}
export function readHandoff(storage){const base=emptyHandoff();try{const raw=JSON.parse(storage.getItem(handoffKey)||'null');if(!raw||typeof raw!=='object'||Array.isArray(raw))return base;for(const key of Object.keys(base))if(typeof raw[key]==='string')base[key]=raw[key];if(!['pending','confirmed','completed'].includes(base.status))base.status='pending';return base}catch{return base}}
export function saveHandoff(storage,value){try{storage.setItem(handoffKey,JSON.stringify(value));return true}catch{return false}}

export function advanceHandoff(draft,action='save',now=new Date().toISOString()){
 if(!draft.owner.trim()||!draft.task.trim())return null;
 if(action==='complete'&&draft.status!=='confirmed')return null;
 if(action==='confirm'&&(!draft.savedAt||draft.status!=='pending'))return null;
 return {...draft,savedAt:now,status:action==='complete'?'completed':action==='confirm'?'confirmed':draft.status,confirmedAt:action==='confirm'?now:draft.confirmedAt};
}
