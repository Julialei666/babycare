import type {CSSProperties} from 'react';
export type Rect=[number,number,number,number];
export const place=([left,top,width,height]:Rect):CSSProperties=>({left:`${left}%`,top:`${top}%`,width:`${width}%`,height:`${height}%`});
export type RoomId='living'|'baby'|'adult'|'kitchen'|'playroom'|'bath'|'care';
export const roomNames:Record<RoomId,string>={living:'客厅',baby:'婴儿房',adult:'主卧',kitchen:'厨房',playroom:'玩具房',bath:'卫生间',care:'护理角'};
export const roomOrder:RoomId[]=['living','playroom','baby','adult','kitchen','bath'];
