import {ShopButton} from './Shop';
import React,{useEffect} from 'react';
import type {BabyProfile} from './BabyPanels';
import {HouseScene} from '../HomeOverview/HouseScene';
import {galleryToysForAge,toyGuidance,toySafetyGuidance} from './toy-gallery-data.mjs';
import {FlipCard} from './FlipCard';
import {CardSelectionPage} from './CardSelectionPage';
import './ToyFlipGallery.css';
export function ToyFlipGallery({profile,onClose}:{profile:BabyProfile;onClose:()=>void}){
 const toys=galleryToysForAge(profile.months);
 useEffect(()=>{const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[onClose]);
 return <CardSelectionPage title="今天，一起玩什么？" eyebrow={profile.months+'个月 · 本月3件玩具'} onBack={onClose} className="toy-gallery" attributes={{'data-month':profile.months}} backdrop={<div className="toy-gallery-room" aria-hidden="true" inert><HouseScene room="playroom" focused/></div>} footer={<details><summary>陪玩提醒与依据</summary><p>按宝宝的实际能力和兴趣陪玩，困倦或烦躁就休息。玩具不能保证某项能力提升；请核对产品年龄标识。</p><a href={toyGuidance} target="_blank" rel="noreferrer">亲子玩耍建议 · NHS ↗</a><a href={toySafetyGuidance} target="_blank" rel="noreferrer">适龄与安全提示 · CPSC ↗</a></details>}>
 <div className="toy-gallery-cards">{toys.map(t=><FlipCard key={t.id} name={t.name} front={<div className="toy-front-content" style={{background:t.color}}><span className="toy-front-tag">{t.category}</span><img className="toy-gallery-picture" data-toy-art={t.id} src={'/illustrations/toy-cards-v2/'+t.id+'.webp'} alt={t.name} decoding="async"/><h2>{t.name.replace(/（.*?）/g,'')}</h2>{t.name.includes('（')&&<span className="toy-front-qualifier">{t.name.match(/（(.*?)）/)?.[1]}</span>}<p>一起玩 <span aria-hidden="true">↻</span></p></div>} back={<div className="toy-back-content"><header className="toy-back-heading"><h2>{t.name}</h2><div className="toy-back-age"><b>{profile.months}</b><span>月龄</span></div><p className="toy-back-subtitle">{t.ability}</p></header><div className="toy-back-breath" aria-hidden="true"/><div className="toy-back-reading"><section className="toy-back-method"><h3>一起怎么玩</h3><p>{t.how}</p></section><aside className="toy-safety"><strong>陪玩提醒</strong><p>{t.safety}</p></aside><ShopButton id={t.id} label="选购玩具" place="in-book"/></div><span className="toy-back-return"><span aria-hidden="true">↻</span></span></div>}/>)}</div>
 </CardSelectionPage>
}
