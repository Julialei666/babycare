import React,{useEffect,useMemo,useRef,useState} from 'react';
import type {BabyProfile} from './BabyPanels';
import {chinaDay,normalizeMonth,selectDailyTip,tipsForMonth,tipSources} from './age-tips.mjs';
import './AgeDailyKnowledge.css';

type Props={profile:BabyProfile;onClose:()=>void};
type Tip=ReturnType<typeof tipsForMonth>[number];
function Sources({tip}:{tip:Tip}){return <details className="daily-note-sources"><summary>查看知识依据</summary><p>照护要点参考下列资料；“可以试试”是结合这些原则整理的家庭陪伴建议，并非来源机构规定的月龄训练任务。</p>{tip.sourceIds.map((id:keyof typeof tipSources)=><a key={id} href={tipSources[id].url} target="_blank" rel="noopener noreferrer">{tipSources[id].name}<span aria-hidden="true"> ↗</span></a>)}<small>资料核对：2026年11月 · 有个体健康或发育疑问，请咨询儿童保健医生。</small></details>}
export function AgeDailyKnowledge({profile,onClose}:Props){
 const channel='daily';const[day,setDay]=useState(()=>chinaDay()),[catalogue,setCatalogue]=useState(false),[category,setCategory]=useState('全部');
 const month=normalizeMonth(profile.months),general=month>12,bank=useMemo(()=>tipsForMonth(month),[month]),categories=useMemo(()=>['全部',...new Set(bank.map(t=>t.category))],[bank]);
 const tip=useMemo(()=>selectDailyTip(month,channel),[month,channel,day]),heading=useRef<HTMLHeadingElement>(null),scroll=useRef<HTMLDivElement>(null);
 useEffect(()=>{const root=heading.current?.closest('.age-knowledge') as HTMLElement|null;if(!root)return;const previous=document.activeElement as HTMLElement|null,siblings=[...root.parentElement!.children].filter(n=>n!==root) as HTMLElement[],prior=siblings.map(n=>n.inert);siblings.forEach(n=>n.inert=true);heading.current?.focus({preventScroll:true});
  const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab')return;const nodes=[...root.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],summary,select,[tabindex="0"]')].filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(!first||!last)return;if(e.shiftKey&&(document.activeElement===first||!nodes.includes(document.activeElement as HTMLElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};root.addEventListener('keydown',trap);return()=>{root.removeEventListener('keydown',trap);siblings.forEach((n,i)=>n.inert=prior[i]);if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[]);
 useEffect(()=>{const check=()=>setDay(chinaDay()),timer=setInterval(check,60000);document.addEventListener('visibilitychange',check);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check)}},[]);
 useEffect(()=>{setCatalogue(false);setCategory('全部');scroll.current?.scrollTo({top:0})},[month,channel]);
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(catalogue)setCatalogue(false);else onClose()}};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape)},[catalogue,onClose]);
 return <section className="age-knowledge" role="dialog" aria-modal="true" aria-label="今日知识" onPointerDown={e=>{if(e.target===e.currentTarget)onClose()}} data-month={month} data-tip-id={tip.id} data-channel={channel}>
  <div className="daily-note" ref={scroll}>
   <header className="daily-note-header"><div><p className="daily-note-eyebrow">客厅 · 陪伴手记</p><h1 ref={heading} tabIndex={-1}>今日知识</h1></div><button className="daily-note-close" onClick={onClose} aria-label="关闭知识卡片"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></button></header>

   {general&&<p className="daily-note-general">当前展示通用陪伴建议。逐月30条知识库已覆盖0—12月龄。</p>}
   {!catalogue?<article className="daily-note-article" key={tip.id}>
    <header className="daily-note-lead"><h2>{tip.title}</h2><div className="daily-note-month" aria-label={`宝宝${month}个月${profile.days}天`}><b>{month}</b><span>月龄</span></div><p className="daily-note-category">{tip.category}</p></header><div className="daily-note-space" aria-hidden="true"/><div className="daily-note-reading"><p className="daily-note-body">{tip.body}</p>
    <div className="daily-note-action"><span>可以试试</span><p>{tip.action}</p></div>
    <p className="daily-note-reminder">跟着宝宝的状态，困了、烦躁或转开时就休息。月龄是参考，不是必须达标的进度。</p>
    <Sources tip={tip}/></div>
   </article>:<section className="daily-note-catalogue" aria-label="本月知识目录">
    <div className="daily-note-catalogue-head"><h2>{general?'通用陪伴建议':`${month}月龄的30条小知识`}</h2><button onClick={()=>setCatalogue(false)}>回到今日</button></div>
    <label className="daily-note-filter">主题<select aria-label="知识主题" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <p className="daily-note-catalogue-caption">按兴趣翻阅，不会改变今天选中的知识。基础安全提醒会在不同月龄保留。</p>
    {bank.filter(t=>category==='全部'||t.category===category).map(t=><details className="daily-note-entry" key={t.id}><summary><span>{t.category}</span>{t.title}</summary><div><p>{t.body}</p><p><strong>可以试试：</strong>{t.action}</p><Sources tip={t}/></div></details>)}
   </section>}
   <footer className="daily-note-footer">{!catalogue&&<button className="daily-note-library" onClick={()=>{setCatalogue(true);setCategory('全部');scroll.current?.scrollTo({top:0,behavior:'instant'})}}>翻阅{general?'陪伴建议':`本月 ${bank.length} 条`}<span aria-hidden="true"> →</span></button>}<time dateTime={day}>{day.replaceAll("-"," / ")}</time><small>每天一条，同一天再次打开保持一致。</small></footer>
  </div>
 </section>
}
