import {useState} from 'react';
import {StorybookLoading,type StoryKind} from './StorybookLoading';
import {stories} from './story-scenes';
export function LoadingPreview({onClose}:{onClose:()=>void}){const[kind,setKind]=useState<StoryKind>('welcome');return <main className="app-shell"><section className="stage loading-preview-stage"><StorybookLoading key={kind} busy preview label={stories[kind].label} kind={kind}/><nav className="loading-preview-controls" aria-label="等待故事预览">{([['welcome','全屋入口'],['toys','客厅'],['run','婴儿房 · 奔跑'],['bed','主卧 · 睡觉'],['book','绘本'],['bath','泡泡浴'],['wash','厨房']] as const).map(([id,name])=><button key={id} aria-pressed={kind===id} onClick={()=>setKind(id)}>{name}</button>)}<button onClick={onClose}>返回网站</button></nav></section></main>}

