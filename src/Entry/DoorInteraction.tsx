import {WoodenDoor} from './DoorScene';
export function DoorInteraction({onEnter,onProfile}:{onEnter:()=>void;onProfile:()=>void}){return <div className="entry-content">
 <button className="entry-door-button" aria-label="敲门进入初见" onClick={onEnter}><WoodenDoor/></button>
 <h1 className="entry-title">初见 · 陪你慢慢长大</h1>
 <p className="entry-subtitle">CHUJIAN · OUR LITTLE HOME</p>
 <button className="entry-start-button" aria-label="推门进入初见" onClick={onEnter}><span>开启初见</span></button>
 <button className="entry-profile-button" onClick={onProfile}>宝宝档案</button>
 </div>}
