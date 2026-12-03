import {newCooking} from '../../Features/cooking-machine.mjs';
import {useEffect,useState} from 'react';
import {HouseScene,type FoodId} from '../../HomeOverview/HouseScene';
export function FridgeScene({open,ingredients,request,onToggle,onCollect,onCook,onObject,selected,onPick,cookingState}:{cookingState?:ReturnType<typeof newCooking>;open:boolean;ingredients:boolean;request:number;onToggle:()=>void;onCollect:()=>void;onCook:()=>void;onObject:(id:string)=>void;selected:FoodId[];onPick:(food:FoodId)=>void}){
 const [focused,setFocused]=useState(false);
 useEffect(()=>{if(request>0)setFocused(true)},[request]);
 useEffect(()=>{if(cookingState)setFocused(cookingState.phase==='collect')},[cookingState?.phase]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setFocused(false)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[]);
 function pick(food:FoodId){if(!cookingState||selected.includes(food))return;onPick(food);const next=[...selected,food];if(next.includes('pumpkin')&&next.includes('millet'))onCollect()}
 function inspectFridge(){if(!open){onToggle();setFocused(true)}else if(!focused)setFocused(true);else{onToggle();setFocused(false)}}
 return <><div className="kitchen-scene-live"><HouseScene room="kitchen" cookingState={cookingState} fridgeOpen={open} focused={focused} onFridgeToggle={inspectFridge} takenIngredients={cookingState?selected:[]} onIngredient={pick} onObject={id=>id==='cooking-choice'?onCook():onObject(id)}/></div>
 {!cookingState&&focused&&<button className="interaction-back" aria-label="返回" onClick={()=>setFocused(false)}>← 返回</button>}
</>;
}
