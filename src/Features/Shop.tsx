import {useMemo,useEffect,useRef,useState,createContext,useContext} from 'react'
import {products,departments,featured,departmentFor} from './shop-data.mjs'
import './Shop.css'

export const OpenShop=createContext<(id?:string)=>void>(()=>{})
export function ShopButton({id,label='商城',place=''}:{id?:string;label?:string;place?:string}){
 const open=useContext(OpenShop)
 return <button type="button" className={'shop-launch '+place} aria-label={label} aria-haspopup="dialog" onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();open(id)}}>
 <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinejoin="round" d="M4 7h16l1 14H3L4 7Z"/><path strokeLinecap="round" d="M8 10V6a4 4 0 0 1 8 0v4"/></svg><span>{label}</span></button>
}
type Room=keyof typeof departments
type Item={id:string;room:Room;name:string;tag:string;image:string;model?:string;url:string;query:string}
const storage='chujian.shop.saved.v1'
function read():string[]{try{const ids=JSON.parse(localStorage.getItem(storage)||'[]');if(Array.isArray(ids))return ids.filter(i=>typeof i==='string')}catch{}return []}
export function Shop({room,panel,months,days,recipe,kind,initial,close}:{room:string;panel:string;months:number;days:number;recipe:string;kind:string;initial:string;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),grid=useRef<HTMLDivElement>(null)
 const items:Item[]=useMemo(()=>products(months,days),[months,days]).slice()
 const pinned=initial||featured(panel,recipe,kind)
 if(initial&&['blocks','ball','cups'].includes(initial)&&!items.some(i=>i.id===initial)){
   const name=({blocks:'大型拼插积木',ball:'大号软球',cups:'大号叠叠杯'} as Record<string,string>)[initial]
   items.unshift({room:'playroom',name,id:initial,query:'儿童玩具 '+name,tag:'游戏道具',image:'/illustrations/toy-cards-v2/'+initial+'.webp',url:''})
 }
 const first=items.find(i=>i.id===pinned)
 const [tab,setTab]=useState<string>(first?.room||departmentFor(room,panel)||'all')
 const [query,search]=useState(''),[saved,save]=useState(read),[temporary,setTemporary]=useState(false)
 useEffect(()=>{const el=dialog.current!;el.showModal();el.querySelector<HTMLElement>("header button")?.focus();return()=>el.close()},[])
 useEffect(()=>{grid.current?.scrollTo(0,0)},[tab,query])
 function toggle(id:string){
   const next=saved.includes(id)?saved.filter(s=>s!==id):[...saved,id]
   save(next)
   try{localStorage.setItem(storage,JSON.stringify(next))}catch{setTemporary(true)}
 }
 const visible=items.filter(i=>query.trim()?[i.name,i.tag,i.query,i.model,departments[i.room]].join(' ').toLowerCase().includes(query.trim().toLowerCase()):tab==='saved'?saved.includes(i.id):tab==='all'||tab===i.room)
 visible.sort((a,b)=>Number(b===first)-Number(a===first))
 return <dialog className="cj-shop" ref={dialog} aria-label="初见商城" onCancel={e=>{e.preventDefault();close()}} onKeyDown={e=>{e.stopPropagation();if(e.key==='Escape'&&!e.nativeEvent.isComposing){e.preventDefault();close()}}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <div className="shop-layout">
 <header><h2>初见商城</h2><input type="search" placeholder="搜索全部用品" aria-label="搜索全部用品" value={query} onChange={e=>search(e.target.value)}/><button autoFocus aria-label="关闭商城" onClick={close}>×</button></header>
 <nav aria-label="商品分类" ref={el=>{if(el && !query)el.querySelector("button[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"})}}>{Object.entries({all:'全部',...departments,saved:'我的收藏'}).map(([id,title])=><button key={id} aria-pressed={!query.trim()&&tab===id} onClick={()=>{setTab(id);search('')}}>{title}</button>)}</nav>
 <div className="shop-grid" ref={grid}>
 {visible.map(i=>{
 const q=encodeURIComponent(i.query),liked=saved.includes(i.id)
 return <article key={i.id} data-room={i.room}>
 <div className="shop-art"><ProductArt item={i}/><button aria-label={(liked?'取消收藏':'收藏')+i.name} aria-pressed={liked} onClick={()=>toggle(i.id)}><svg width="19" height="19" viewBox="0 0 24 24" fill={liked?'currentColor':'none'} stroke="currentColor" strokeWidth="1.8"><path d="M12 21C11 20 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-9 12-10 13Z"/></svg></button></div>
 <small>{i===first?'当前活动 · ':''}{i.tag}</small><h3>{i.name}</h3>
 {i.url&&<a className="shop-buy" href={i.url} target="_blank" rel="noopener noreferrer"><span>{i.model}</span>去京东购买 ↗</a>}
 <div className="shop-links">
 <a href={'https://s.taobao.com/search?q='+q} target="_blank" rel="noopener noreferrer">淘宝搜同类 ↗</a>
 <a href={'https://mobile.yangkeduo.com/search_result.html?search_key='+q} target="_blank" rel="noopener noreferrer">拼多多搜同类 ↗</a></div>
 </article>})}
 {!visible.length&&<p>{query.trim()?'没有找到相关用品':'当前月龄暂无收藏'}<button onClick={()=>{search('');setTab('all')}}>浏览全部</button></p>}
 </div>
 <footer>{temporary?'本次收藏仅在弹窗内有效。':''}配图为示意，购买前请核对适龄、规格和价格。下单与售后由外部平台提供。</footer>
 </div></dialog>
}

function ProductArt({item}:{item:Item}){
 const shapes:Record<string,React.ReactNode>={
  pot:<><path d="M104 79L180 48" stroke="#c3986d" strokeWidth="16" strokeLinecap="round"/><path d="M24 65h102v35q0 24-24 24H48q-24 0-24-24Z" fill="#9bc6b7"/><ellipse cx="75" cy="65" rx="51" ry="17" fill="#fff6dd"/><ellipse cx="75" cy="65" rx="45" ry="13" fill="#dac7a4"/><path d="M33 83q38 18 82 2" stroke="#c5e4d9" strokeWidth="5" fill="none"/></>,
  storage:<>{[0,1,2].map(n=><g key={n} transform={'translate('+(n*32)+' '+(12+n*17)+')'}><rect x="20" y="30" width="92" height="56" rx="14" fill="#fffaf2" stroke="#d1c2a3" strokeWidth="2"/><rect x="15" y="22" width="102" height="18" rx="8" fill={['#accab4','#f2c684','#95bdd2'][n]}/><rect x="46" y="31" width="40" height="14" rx="6" fill="#fff" opacity=".65"/></g>)}</>,
  sheet:<><rect x="15" y="42" width="170" height="83" rx="24" fill="#94b7be"/><rect x="15" y="29" width="170" height="80" rx="24" fill="#eaf5fa"/>{[40,80,120,160].map(x=><path key={x} d={'M'+x+' 36v66'} stroke="#cce4ec" strokeWidth="12"/>)}<path d="M20 55h160M20 82h160" stroke="#cce4ec" strokeWidth="10" opacity=".7"/></>,
  frame:<><rect x="28" y="13" width="144" height="124" rx="10" fill="#d6ab7b"/><rect x="39" y="24" width="122" height="102" rx="4" fill="#fff9e6"/><circle cx="120" cy="57" r="19" fill="#efc365"/><path d="M46 117L80 65l30 38 19-19 26 33Z" fill="#91bba6"/></>
 }
 return shapes[item.id]?<svg viewBox="0 0 200 150" width="78%" height="82%" style={{position:'absolute',filter:'drop-shadow(0 6px 4px #826b481a)'}} aria-hidden="true">{shapes[item.id]}</svg>:<img src={item.image} alt="" loading="lazy"/>
}
