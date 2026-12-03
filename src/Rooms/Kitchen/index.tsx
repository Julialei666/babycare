import {newCooking} from '../../Features/cooking-machine.mjs';
import type {FoodId} from '../../HomeOverview/HouseScene';

import {useState} from 'react';
import {Icon,type IconName} from '../../SharedComponents/Icon';
import {FridgeScene} from './FridgeScene';
export function Kitchen({onObject,onRecipe,onTab,onSection,fridgeOpen,ingredients,fridgeRequest,onFridgeToggle,onCollect,selectedFoods,onPickFood,cookingState}:{cookingState?:ReturnType<typeof newCooking>;onObject:(id:string)=>void;onRecipe:(id:number)=>void;onTab:(id:string)=>void;onSection:(id:string)=>void;selectedFoods:FoodId[];onPickFood:(food:FoodId)=>void;fridgeOpen:boolean;ingredients:boolean;fridgeRequest:number;onFridgeToggle:()=>void;onCollect:()=>void}){const [tab,setTab]=useState('营养食谱');return <>
<FridgeScene cookingState={cookingState} selected={selectedFoods} onPick={onPickFood} open={fridgeOpen} ingredients={ingredients} request={fridgeRequest} onToggle={onFridgeToggle} onCollect={onCollect} onCook={()=>onTab('烹饪游戏')} onObject={onObject}/>
{!cookingState&&<nav className="kitchen-tabs" aria-label="厨房栏目">{['烹饪游戏','饮食知识','食谱推荐','辅食记录'].map((v,i)=><button key={v} aria-pressed={tab===v} onClick={()=>{setTab(v);if(i<2)onTab(v);else onSection(v)}}><Icon name={(['game','book','recipes','records'] as IconName[])[i]}/><span>{v}</span></button>)}</nav>}
</>}
