import {HouseScene} from '../HomeOverview/HouseScene';import type {RoomId} from '../SharedComponents/types';
export function RoomPreview({id}:{id:RoomId}){return <HouseScene room={id}/>}
