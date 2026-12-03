export const initial = { view:'entry', room:null, fridge:false, ingredients:false, step:0, notice:'',noticeId:0 };
export const steps = ['从冰箱取出南瓜与小米','清洗食材','切成小块','放入锅中模拟蒸煮','搅拌成糊','完成'];
export function reduce(s,a){
 switch(a.type){
 case 'enter': return {...s,view:'overview',room:null,notice:''};
 case 'room': return ['kitchen','living','bedroom','bath','baby','adult','playroom','care'].includes(a.room)?{...s,view:'room',room:a.room,notice:''}:s;
 case 'back': return {...s,view:'overview',room:null,notice:''};
 case 'fridge': return s.view==='room'&&s.room==='kitchen'?{...s,fridge:!s.fridge}:s;
 case 'collect': return s.room==='kitchen'&&s.fridge?{...s,ingredients:true,step:Math.max(1,s.step),notice:'食材已放到洗碗台旁'}:s;
 case 'cook': return s.room==='kitchen'&&s.ingredients&&s.step<5?{...s,step:s.step+1,notice:s.step===4?'完成了一碗南瓜小米糊！':'这一步完成了'}:s;
 case 'cooking-finished': return s.room==='kitchen'&&s.ingredients?{...s,step:5,notice:'南瓜小米糊制作完成，已加入辅食记录'}:s;
 case 'reset': return {...s,ingredients:false,step:0,notice:'新的一轮开始了'};
 case 'inspect': return {...s,notice:a.message,noticeId:(s.noticeId||0)+1};
 default:return s;
 }
}
