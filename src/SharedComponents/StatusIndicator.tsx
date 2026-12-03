import {useEffect,useState} from 'react';
import './StatusIndicator.css';
export function StatusIndicator({message,eventKey=0,className='status-indicator'}:{message:string;eventKey?:number;className?:string}){
 const[text,setText]=useState(''),[fading,setFading]=useState(false);
 useEffect(()=>{setText(message);setFading(false);if(!message)return;const fade=setTimeout(()=>setFading(true),2000),remove=setTimeout(()=>setText(''),2350);return()=>{clearTimeout(fade);clearTimeout(remove)}},[message,eventKey]);
 return text?<div className={`${className} transient-message${fading?' is-fading':''}`} role="status" aria-live="polite" aria-atomic="true">{text}</div>:null;
}
