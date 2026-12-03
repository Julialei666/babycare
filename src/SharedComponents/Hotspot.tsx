import {place,type Rect} from './types';
export function Hotspot({label,rect,onClick,selected=false}:{label:string;rect:Rect;onClick:()=>void;selected?:boolean}){return <button className={`hotspot ${selected?'selected':''}`} aria-label={label} title={label} style={place(rect)} onClick={onClick}><span className="sr-only">{label}</span></button>}
