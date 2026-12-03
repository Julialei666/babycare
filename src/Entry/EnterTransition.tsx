export function EnterTransition({active}:{active:boolean}){return <div className={`enter-transition ${active?'entering':''}`} aria-hidden="true"/>}
