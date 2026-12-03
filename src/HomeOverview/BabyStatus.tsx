import {Icon} from '../SharedComponents/Icon';
export function BabyStatus({onOpen,months,days=1}:{onOpen:()=>void;months:number;days?:number}){return <button className="baby-status" aria-label={`宝宝状态：${months}个月${days}天，点击设置年龄`} onClick={onOpen}><Icon name="avatar"/><span>宝宝 {months}个月{days}天</span></button>}
