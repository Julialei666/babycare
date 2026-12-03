import {useState} from 'react';
import {milkAgeGuide,readingForAge} from './age-guides.mjs';
import './AgeRecommendations.css';
export function MilkRecommendation({months}:{months:number}){const guide=milkAgeGuide(months);return <section className="milk-age-recommendation" aria-label={`${months}个月宝宝奶量参考`}>
 <div className="age-recommendation-heading"><span>按宝宝月龄推荐</span><h3>{months}个月宝宝 · 奶量参考</h3></div>
 {guide.range?<><div className="age-milk-range"><strong>{guide.range[0]}–{guide.range[1]} <small>mL / 日</small></strong><span>{guide.frequency}</span><small>奶类总量参考 · 成奶量，不是冲调水量或奶粉克数</small></div>
 {guide.benchmark!==months&&<p className="age-reference-note">目前显示邻近 {guide.benchmark} 月龄评估节点的资料参考，不对月龄之间的奶量做线性推算。</p>}
 {guide.example&&<><h4>早、中、晚分组示例 <small>{guide.example.total} mL · {guide.example.feeds} 次</small></h4><div className="milk-sessions age-milk-sessions">{guide.example.periods.map(row=><article key={row.label}><h3>{row.label}</h3><b>{row.volume} mL</b><span>{row.feeds} 次 × {guide.example!.perFeed} mL</span></article>)}</div><p className="baby-local-note">这是取参考范围内数值制作的分组示例，不是个体处方；早、中、晚不等于只喂三次，晚间分组也可包含按需夜奶。</p></>}</>:<div className="age-milk-range"><strong className="age-milk-text">{guide.frequency}</strong></div>}
 <p className="baby-local-note">{guide.note}</p><a className="age-source-link" href={guide.source} target="_blank" rel="noreferrer">{guide.age===0?'CDC 婴儿喂养说明':'国家卫生健康委 · 婴幼儿营养喂养评估指南'}</a>
 </section>}
export function ReadingRecommendation({months,slot}:{months:number;slot:number}){const[index,setIndex]=useState(slot),card=readingForAge(months,index);return <section className="reading-recommendation" aria-label="月龄阅读推荐">
 <p className="reading-age-badge">{months}个月 · {card.mode==='knowledge'?'亲子互动知识':'绘本推荐'}</p>
 <div className="reading-feature"><div className="reading-book-art" style={{background:card.color}} aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><path d="M20 27c11-5 22-4 30 2 8-6 19-7 30-2v48c-11-5-22-4-30 2-8-6-19-7-30-2Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/><path d="M50 30v45M29 40h12m-12 10h12m18-10h12m-12 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg><span>{card.kind}</span></div><div><h3>{card.title}</h3><p className="reading-author">{card.author}</p><span className="reading-book-age">{card.referenceAge}</span><p>{card.text}</p></div></div>
 <div className="reading-together"><h4>{card.mode==='knowledge'?'今天可以这样互动':'陪宝宝这样读'}</h4><ul>{card.practice.map(text=><li key={text}>{text}</li>)}</ul></div>
 {card.mode==='knowledge'&&<p className="baby-local-note">低月龄并不是不能读书。这一阶段优先呈现陪伴与共读知识，不强求识字或读完故事。</p>}
 <div className="reading-footer"><button className="primary-button" onClick={()=>setIndex(i=>i+1)}>{card.mode==='knowledge'?'看看另一条知识':'换一本 / 换个方向'}</button><a href={card.url} target="_blank" rel="noreferrer">{card.mode==='knowledge'?'查看亲子共读依据':'查看书目或选书依据'}</a></div>
 </section>}
