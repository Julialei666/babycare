import {useState} from 'react';
import {foodForDay,complementarySources} from './complementary-data.mjs';
import './ComplementaryPlan.css';
export function ComplementaryPlan({months,days,onCook}:{months:number;days:number;onCook:()=>void}){
 const[day,setDay]=useState(months===6?Math.min(30,days):1),[texture,setTexture]=useState('fine'),[alternative,setAlternative]=useState('');const food=foodForDay(day);
 function choose(n:number){setDay(n);setAlternative('')}
 return <section className="food-plan"><p className="food-age">宝宝 {months}个月{days}天</p><h3>一小勺，慢慢认识新食物</h3><p>6月龄初期 · 30天辅食探索示例</p>
 {months<6?<p className="food-important">当前先做好添加辅食的准备。一般满6月龄、具备头颈控制及吞咽等准备信号后开始；下方可预览，不作为现在的喂养安排。</p>:<p className="food-important">这是参考讨论整理的示例日历，不是每天必须照做的处方。奶类继续；每种新食材单独尝试并观察3–5天，食物顺序与质地按宝宝能力调整。{months!==6?'当前展示6月龄入门示例，不按当前年龄自动生成新食谱。':''}</p>}
 <div className="food-days" role="group" aria-label="辅食示例日期">{Array.from({length:30},(_,i)=><button key={i} aria-label={`查看示例第${i+1}天`} aria-pressed={day===i+1} onClick={()=>choose(i+1)}>{i+1}</button>)}</div>
 <article className="food-recipe"><div className="food-recipe-heading"><span>示例第 {day} 天</span><h4>{food.title}</h4></div><dl><dt>准备食材</dt><dd>{food.ingredients}</dd><dt>成品状态</dt><dd><div className="food-textures" role="group" aria-label="成品质地">{[['fine','细腻糊状'],['thick','稠厚泥状']].map(([id,label])=><button key={id} aria-pressed={texture===id} onClick={()=>setTexture(id)}>{label}</button>)}</div><p>{texture==='fine'?'均匀、湿润，无明显颗粒和硬块；可缓慢从勺上滑落，不是水状汤汁。':'仍然细腻湿润，能停留在勺上；仅在宝宝已适应时尝试，不按日期强行增稠。'}</p></dd><dt>制作步骤</dt><dd><ol>{food.steps.map(step=><li key={step}>{step}</li>)}</ol></dd><dt>家里没有？</dt><dd><div className="food-swaps">{food.swaps.map(item=><button key={item} aria-pressed={alternative===item} onClick={()=>setAlternative(item)}>{item}</button>)}</div>{alternative&&<p role="status">可考虑：{alternative}。优先选已耐受食物；新的替代食材单独尝试，营养与原食物不一定等量。</p>}</dd><dt>营养与观察</dt><dd>{food.nutrition}<p>{food.care}</p></dd></dl></article>
 <details className="food-sources"><summary>依据与日历说明</summary><p>30天顺序来自你提供的设计讨论，由初见整理为浏览示例；权威指南支持添加原则，不规定这些食物必须在特定日期出现。初期重视富铁食物、循序增加种类和质地，继续奶类喂养。</p>{complementarySources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name}</a>)}</details>
 <div className="food-play"><div><b>厨房动手练习</b><p>南瓜小米糊 · 练习清洗、切块、蒸煮与搅拌</p><small>是独立制作演示，不自动替换日历食谱；小米不等同强化铁谷物。</small></div><button className="primary-button" onClick={onCook}>进入制作练习</button></div></section>
}
