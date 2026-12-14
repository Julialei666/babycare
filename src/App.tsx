import {Shop,ShopButton,OpenShop} from './Features/Shop';
import {NurseryExperience,nurseryIds} from './Features/NurseryExperience';
import type {NurseryRoomSession} from './Features/NurseryInRoom';
import {BathroomExperience,bathIds} from './Features/BathroomExperience';
import type {BathRoomSession} from './Features/BathroomInRoom';
import {InteractionPolish} from './Features/InteractionPolish';
import type {GrowthSession} from './Features/GrowthInRoom';
import {GrowthGames} from './Features/GrowthGames';
import {RoomJourney,journeyIds} from './Features/RoomJourney';
import './Features/UiPolish.css';
import './Features/CardSelectionPage.css';
import {CardSelectionPage} from './Features/CardSelectionPage';
import {BabyRigPreview} from './Features/OriginalBaby';
import {CareExperience} from './Features/CareExperience';
import {AgeDailyKnowledge} from './Features/AgeDailyKnowledge';
import {ToyFlipGallery} from './Features/ToyFlipGallery';
import {careActivityIds} from './Features/care-experience.mjs';
import {ParentHandoff} from './Features/ParentHandoff';
import {TodayMeals,DailyKnowledge,AgeBooks,ToyRecommendations,ToyGame,BathGame,SleepSpace,ParentResponse} from './Features/CareRooms';
import {ArtworkGallery} from './Features/ArtworkGallery';
import {LoadingPreview} from './HomeOverview/LoadingPreview';
import {FeedingKnowledge} from './Features/FeedingKnowledge';
import {FamilyPantry} from './Features/FamilyPantry';
import {CookingChoice} from './Features/CookingChoice';
import {gameForAge,firstFoods,gameOptionsForAge} from './Features/complementary-data.mjs';
import {ComplementaryPlan} from './Features/ComplementaryPlan';
import {useRoomTransition} from './Features/RoomTransition';
import {ReadingRecommendation} from './Features/AgeRecommendations';
import {BabyProfileForm,GrowthHistory,MilkPlan,type BabyProfile} from './Features/BabyPanels';
import {readBabyProfile,storeBabyProfile} from './Features/baby-data.mjs';
import {CookingGame} from './Features/CookingGame';
import {cookingReducer,newCooking} from './Features/cooking-machine.mjs';
import React,{lazy,Suspense,useEffect,useReducer,useRef,useState} from 'react';
import {DoorScene} from './Entry/DoorScene';import {DoorInteraction} from './Entry/DoorInteraction';import {EnterTransition} from './Entry/EnterTransition';import {HouseScene} from './HomeOverview/HouseScene';import {RoomNavigation} from './HomeOverview/RoomNavigation';import {HeaderControls} from './SharedComponents/HeaderControls';import {BabyAgeForm,readBabyMonths} from './HomeOverview/BabyAgeForm';import {RoomDock} from './SharedComponents/RoomDock';import {FloatingPanel} from './SharedComponents/FloatingPanel';import {PrimaryButton} from './SharedComponents/PrimaryButton';import {StatusIndicator} from './SharedComponents/StatusIndicator';import {Hotspot} from './SharedComponents/Hotspot';import {roomNames,type RoomId} from './SharedComponents/types';import {Kitchen} from './Rooms/Kitchen';import LivingRoom from './Rooms/LivingRoom';import BabyRoom from './Rooms/BabyRoom';import AdultRoom from './Rooms/AdultRoom';import Playroom from './Rooms/Playroom';import Bathroom from './Rooms/Bathroom';import CareCorner from './Rooms/CareCorner';import {initial,reduce,steps} from './state.mjs';
import './Features/PlayroomCardLayouts.css';
import './Features/CardSelectionLayouts.css';
const ObjectInteraction=lazy(()=>import('./SharedComponents/ObjectInteraction'));
const otherRooms={living:LivingRoom,baby:BabyRoom,adult:AdultRoom,playroom:Playroom,bath:Bathroom,care:CareCorner};
const recipes=['南瓜小米糊','牛油果泥','胡萝卜苹果泥'];
const candidates=[['Fridge Freezer','fridge-freezer-fb9b5a'],['Open Kitchen Shelf','open-kitchen-shelf-f751de'],['Sofa','sofa-9c0e7e'],['Bath','bath-fad968'],['Restaurant Highchair','restaurant-highchair-ef6224']];
export function App(){const [shop,setShop]=useState<string|null>(null);const[nurserySession,setNurserySession]=useState<NurseryRoomSession|null>(null);const[wardrobeOrigin,setWardrobeOrigin]=useState('');const[bathSession,setBathSession]=useState<BathRoomSession|null>(null);const[growthSession,setGrowthSession]=useState<GrowthSession|null>(null);const[loadingPreview,setLoadingPreview]=useState(()=>new URLSearchParams(location.search).has('loading-preview'));const {changeScene,sceneTransition}=useRoomTransition();const[bookSlot,setBookSlot]=useState(0);const[toyId,setToyId]=useState('cups');const [takenFoods,setTakenFoods]=useState<('pumpkin'|'millet')[]>([]);const [fridgeRequest,setFridgeRequest]=useState(0);const [view,setView]=useState<'entry'|'overview'|'room'>('entry');const [profile,setProfile]=useState(readBabyProfile);const months=profile.months;const [cooking,cookDispatch]=useReducer(cookingReducer,undefined,newCooking);const [room,setRoom]=useState<RoomId>('living');const [panel,setPanel]=useState('');const [transition,setTransition]=useState(false);const [selectedRecipe,setRecipe]=useState(0);const [s,send]=useReducer(reduce,initial);const [muted,setMuted]=useState(true);const [records,setRecords]=useState<string[]>(()=>{try{const v=JSON.parse(localStorage.getItem('chujian.learningRecords.v1')||'[]');return Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string').slice(-100):[]}catch{return[]}});const [candidate,setCandidate]=useState(candidates[0][1]);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const audio=useRef<AudioContext|null>(null);
useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);audio.current?.close()},[]);
useEffect(()=>{const timer=setTimeout(()=>{for(const kind of ['welcome','run','sleep','toys','book','bath','wash'])for(let i=0;i<6;i++){const image=new Image();image.src=`/illustrations/storybook-v4/${kind}-${i}.webp`}},200);return()=>clearTimeout(timer)},[]);
useEffect(()=>{const activity=(e:Event)=>setPanel((e as CustomEvent<string>).detail);window.addEventListener('chujian:activity',activity);return()=>window.removeEventListener('chujian:activity',activity)},[]);
function click(){if(!muted){try{audio.current??=new AudioContext();void audio.current.resume();const tone=audio.current.createOscillator(),gain=audio.current.createGain();tone.frequency.value=660;gain.gain.setValueAtTime(.025,audio.current.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.current.currentTime+.07);tone.connect(gain).connect(audio.current.destination);tone.start();tone.stop(audio.current.currentTime+.08)}catch{}}}
useEffect(()=>{const navigate=(e:Event)=>{const id=(e as CustomEvent<RoomId>).detail;if(id in roomNames&&id!=='care')go(id)};window.addEventListener('chujian:room',navigate);return()=>window.removeEventListener('chujian:room',navigate)},[muted,room,view]);
useEffect(()=>{const overview=()=>home();window.addEventListener('chujian:overview',overview);return()=>window.removeEventListener('chujian:overview',overview)},[muted,room,view]);
function saveProfile(next:BabyProfile){setProfile(next);const saved=storeBabyProfile(next);send({type:'inspect',message:saved?'宝宝档案已保存':'本次已更新，浏览器暂时无法保存到本地'})}
function go(id:RoomId){if(view==='room'&&room===id)return;click();setPanel('');changeScene(()=>{setRoom(id);setView('room');send({type:'room',room:id})},roomNames[id])}
function enter(){if(transition)return;click();setTransition(true);timer.current=setTimeout(()=>{setView('overview');send({type:'enter'});setTransition(false)},420)}
function home(){if(view==='overview')return;click();setPanel('');changeScene(()=>{setView('overview');send({type:'back'})},'初见的家')}
function startCooking(id?:string){const options=gameOptionsForAge(profile.months,profile.days);const recipe=id?options.find(f=>f.id===id):gameForAge(profile.months,profile.days);if(!recipe){setPanel('knowledge');return;}cookDispatch({type:'start',recipeId:recipe.id,recipeTitle:recipe.title});if(recipe.id==='cereal'){if(s.fridge)send({type:'fridge'});setFridgeRequest(0)}else{if(!s.fridge)send({type:'fridge'});setFridgeRequest(n=>n+1)}setPanel('cooking')}
function closePanel(){const previous=panel;setPanel('');if(['reading','parent-books'].includes(previous))window.dispatchEvent(new Event('chujian:bookshelf-close'))}
function open(p:string){click();if(p==='feeding')p='today-meals';if(p==='cooking'){setPanel('cooking-choice');return;}setPanel(p)}
useEffect(()=>{const collect=()=>{if(panel!=='cooking'||cooking.phase!=='collect')return;cookDispatch({type:'collect'});if(s.fridge)send({type:'fridge'})};window.addEventListener('chujian:collect-game-food',collect);return()=>window.removeEventListener('chujian:collect-game-food',collect)},[panel,cooking.phase,s.fridge]);
function finishCooking(){setRecords(r=>[...r.slice(-99),`练习完成 · ${cooking.recipeTitle} · ${new Date().toLocaleString('zh-CN')}`]);send({type:'cooking-finished'})}
useEffect(()=>{try{localStorage.setItem('chujian.learningRecords.v1',JSON.stringify(records))}catch{}},[records]);
const knowledgeOpen=['care-knowledge','companion-knowledge'].includes(panel);
const bathActive=bathIds.includes(panel);
const nurseryActive=nurseryIds.includes(panel);const nurseryOpen=nurseryActive||(panel==='wardrobe'&&!!wardrobeOrigin);
const careActive=!nurseryActive&&!bathActive&&careActivityIds.includes(panel)&&panel!=='wardrobe'&&!knowledgeOpen;
const journeyOpen=!nurseryActive&&!bathActive&&journeyIds.includes(panel);
const immersiveActive=nurseryOpen||bathActive||careActive||journeyOpen||panel==='wardrobe'||panel==='cooking-choice';
function goActivity(next:RoomId,activity:string){setPanel('');changeScene(()=>{setRoom(next);setView('room');setPanel(activity)},roomNames[next])}
const Other=room==='kitchen'?null:otherRooms[room];
const title=({'today-meals':'今日食谱与替代食材','bath-knowledge':'今日洗护知识','bath-game':'洗护顺序练习','toy-list':'月龄玩具推荐','toy-game':'一起玩','sleep-space':'整理睡眠区','response':'读懂宝宝','parent-books':'家长书架','handoff':'照护交接','gallery':'宝宝作品墙',recipe:recipes[selectedRecipe],'cooking-choice':'选择制作食物',cooking:'烹饪小游戏',feeding:'宝宝辅食日历',knowledge:'饮食知识',baby:'宝宝档案',milk:`${months}个月宝宝奶量推荐`,reading:'本月书架',settings:'设置',records:'辅食记录',growth:'成长分析',pairing:'食材搭配',models:'模型对照',about:'当前还原范围'} as Record<string,string>)[panel]||panel;
if(new URLSearchParams(location.search).has('baby-rig-preview'))return <main className="app-shell"><InteractionPolish/><section className="stage"><BabyRigPreview onClose={()=>{location.assign(location.pathname)}}/></section></main>;
if(loadingPreview)return <LoadingPreview onClose={()=>{history.replaceState(null,'',location.pathname);setLoadingPreview(false)}}/>;
return <OpenShop.Provider value={id=>setShop(id||"")}><main className="app-shell"><InteractionPolish/><section className={view==='entry'?'stage entry-stage':'stage'} aria-label={view==='entry'?'初见入口':view==='overview'?'全屋俯瞰':roomNames[room]}>
{view==='entry'?<><DoorScene/><DoorInteraction onEnter={enter} onProfile={()=>open('baby')}/></>:panel==='avatar-rig'?<BabyRigPreview onClose={()=>setPanel('baby')}/>:panel==='toy-list'?<ToyFlipGallery profile={profile} onClose={()=>setPanel('')}/>:careActive?<CareExperience key={panel} activity={panel} room={room} profile={profile} onSave={saveProfile} onClose={()=>setPanel('')} onNavigate={goActivity}/>:view==='overview'?<><HouseScene onRoom={go}/></>:room==='kitchen'?<Kitchen cookingState={panel==='cooking'?(shop!==null?{...cooking,paused:true}:cooking):undefined} selectedFoods={takenFoods} onPickFood={food=>setTakenFoods(old=>old.includes(food)?old:[...old,food])} fridgeOpen={s.fridge} ingredients={s.ingredients} fridgeRequest={fridgeRequest} onFridgeToggle={()=>send({type:'fridge'})} onCollect={()=>send({type:'collect'})} onObject={id=>id==='bottles'?open('milk'):journeyIds.includes(id)?open(id):send({type:'inspect',message:({chair:'宝宝餐椅已准备好',bottles:'奶瓶与量杯',shelf:'备餐木架',bowl:'辅食碗与勺',carrot:'胡萝卜',avocado:'牛油果'} as Record<string,string>)[id]||id})} onRecipe={id=>{setRecipe(id);open('recipe')}} onTab={id=>id==='烹饪游戏'?open('cooking'):id==='饮食知识'?open('knowledge'):id==='营养食谱'?open('feeding'):setPanel('')} onSection={id=>id==='食谱推荐'?open('today-meals'):id==='食材搭配'?open('pairing'):id==='辅食记录'?open('records'):id==='成长分析'?open('growth'):setPanel('')}/>:Other?<HouseScene room={room} onRoom={go} growthSession={growthSession} bathSession={bathActive?bathSession:null} nurserySession={nurseryActive?nurserySession:null} wardrobeSessionId={wardrobeOrigin} wardrobe={panel==='wardrobe'} wardrobeCity={profile.city||''} babyStyle={profile.avatarStyle} onWardrobeClose={()=>{setPanel('');setWardrobeOrigin('')}} onObject={id=>{if(id.startsWith('book:')){setBookSlot(Number(id.slice(5))||0);open('reading')}else open(id)}}/>:null}
{view==='room'&&room!=='kitchen'&&panel!=='cooking'&&!immersiveActive&&<nav className="room-learning-tabs" aria-label="房间互动">{(room==='living'?[['sofa-hub','亲子陪伴'],['response-choice','回应练习'],['gallery','作品墙']]:room==='baby'?[['sleep-hub','睡眠与成长'],['sleep-knowledge','睡眠知识'],['wardrobe','衣柜穿衣']]:room==='adult'?[['parent-books','家长书架'],['handoff','照护交接']]:room==='bath'?[['bath-game','洗澡模拟'],['bath-supplies','洗护用品'],['bath-index','物件探索']]:[['toy-list','月龄玩具'],['growth-play','成长小游戏'],['reading','阅读时光']]).map(([id,name])=><button key={id} onClick={()=>open(id)}>{name}</button>)}</nav>}{view!=='entry'&&!immersiveActive&&<><HeaderControls days={profile.days} months={months} muted={muted} onHome={home} onBaby={()=>open('baby')} onMute={()=>{setMuted(!muted);send({type:'inspect',message:muted?'点击音效已开启':'声音已关闭'})}} onSettings={()=>open('settings')}/>{panel!=='cooking'&&<RoomDock onRoom={go} selected={view==='room'?room:undefined}/>}</>}
{panel==='growth-play'&&<GrowthGames profile={profile} onSceneChange={setGrowthSession} onClose={()=>{setPanel('');window.dispatchEvent(new Event('chujian:growth-close'))}}/>}
{nurseryOpen&&<NurseryExperience activity={panel} hidden={panel==='wardrobe'} profile={profile} onClose={()=>{setPanel('');setNurserySession(null)}} onWardrobe={id=>{setWardrobeOrigin(id);setPanel('wardrobe')}} onSceneChange={setNurserySession}/>}
{bathActive&&<BathroomExperience key={panel} activity={panel} profile={profile} onClose={()=>setPanel('')} onSceneChange={setBathSession} onOral={()=>setPanel('oral-care')}/>}
{journeyOpen&&panel!=='growth-play'&&<RoomJourney key={panel} activity={panel} profile={profile} onClose={()=>setPanel('')} onOpen={open}/>}
{knowledgeOpen&&<AgeDailyKnowledge profile={profile} onClose={()=>setPanel('')}/>}
{!immersiveActive&&<StatusIndicator message={s.notice} eventKey={s.noticeId}/>}<EnterTransition active={transition}/>{sceneTransition}
{panel==='cooking-choice'&&<CookingChoice key={`${months}-${profile.days}`} months={months} days={profile.days} onChoose={id=>startCooking(id)} onClose={closePanel}/>}
{panel==='cooking'&&<CookingGame shopping={shop!==null} inline soundEnabled={!muted} onToggleSound={()=>setMuted(v=>!v)} onClose={()=>setPanel('')} state={cooking} dispatch={cookDispatch} ingredients={cooking.phase!=='collect'} onGetIngredients={()=>{if(!s.fridge)send({type:'fridge'});setPanel('');setFridgeRequest(n=>n+1)}} onFinish={finishCooking} onReset={()=>startCooking(cooking.recipeId)}/>}
{view!=='entry'&&!transition&&panel!=='toy-list'&&panel!=='toy-game'&&(!panel||immersiveActive||panel==='cooking'||knowledgeOpen)&&<ShopButton place={panel?'in-game':'in-room'} label={panel?'相关用品':'商城'}/>}
</section><p className="orientation-note">横屏查看，可以完整保留参考图构图</p>
{panel&&panel!=='cooking'&&!immersiveActive&&!knowledgeOpen&&<FloatingPanel title={title} onClose={closePanel} wide={['models','cooking','milk','reading','feeding','knowledge','today-meals','gallery','toy-list','toy-game','bath-game','parent-books','sleep-space'].includes(panel)} className={['reading','parent-books'].includes(panel)?'bookshelf-panel':panel==='cooking'?'cooking-panel':''}>

{['today-meals','gallery','pairing','milk','handoff','feeding','bath-knowledge','knowledge','sleep-space','bath-game','toy-game','response'].includes(panel)&&<ShopButton label="相关用品" place="in-panel"/>}
{['reading','parent-books'].includes(panel)&&<AgeBooks key={`${months}-${bookSlot}`} months={months} parentOnly={panel==='parent-books'}/>}{panel==='today-meals'&&<TodayMeals months={months} days={profile.days} onPantry={()=>open('pairing')}/>}{panel==='gallery'&&<ArtworkGallery/>}{panel==='bath-knowledge'&&<DailyKnowledge months={months} domain="bath"/>}{panel==='bath-game'&&<BathGame/>}{panel==='toy-list'&&<ToyRecommendations months={months} onPlay={id=>{setToyId(id);open('toy-game')}}/>}{panel==='toy-game'&&<ToyGame key={toyId} months={months} toy={toyId}/>}{panel==='sleep-space'&&<SleepSpace months={months}/>}{panel==='response'&&<ParentResponse months={months}/>}{panel==='handoff'&&<ParentHandoff/>}{panel==='pairing'&&<FamilyPantry months={months} days={profile.days} onChoose={startCooking}/>}

{panel==='recipe'&&<><div className="recipe-art">{['🥣','🥑','🥕'][selectedRecipe]}</div><p>{selectedRecipe===0?'南瓜与小米 · 点击进入制作互动。':'这道食谱的制作互动等待后续补充。'}</p><p className="model-note">参考图中的推荐与月龄标签仅为界面示例，尚未接入经过审核的食谱数据。</p><PrimaryButton disabled={selectedRecipe!==0} onClick={()=>open('cooking')}>进入烹饪游戏</PrimaryButton></>}

{panel==='feeding'&&<button className="panel-button" onClick={()=>open('pairing')}>我家的冰箱食材</button>}
{panel==='feeding'&&<ComplementaryPlan key={`${months}-${profile.days}`} months={months} days={profile.days} onCook={()=>open('cooking')}/>}
{panel==='knowledge'&&<DailyKnowledge months={months}/>}
{false&&<p>当前演示搭配：南瓜 + 小米。搭配筛选与个性化推荐等待内容数据接入。</p>}
{panel==='records'&&<>{records.length?<ul className="record-list">{records.map((v,i)=><li key={i}>{v}</li>)}</ul>:<p>暂时没有记录，完成一轮制作后会显示在这里。</p>}<p className="model-note">保存在当前浏览器中；这些是学习演练记录，不是宝宝实际进食记录。</p></>}
{panel==='growth'&&<GrowthHistory profile={profile}/>}
{panel==='baby'&&<BabyProfileForm profile={profile} onSave={p=>{saveProfile(p);setPanel('')}}/>}

{panel==='milk'&&<MilkPlan profile={profile} onSave={saveProfile} onProfile={()=>setPanel('baby')}/>}
{panel==='settings'&&<><div className="settings-row"><span>点击音效</span><PrimaryButton onClick={()=>setMuted(!muted)}>{muted?'开启':'关闭'}</PrimaryButton></div><PrimaryButton onClick={()=>{setView('entry');setPanel('')}}>返回入户门</PrimaryButton></>}
{panel==='about'&&<><p>全屋、厨房与各房间现在显示已确认布局的实时三维模型，可以切换俯瞰和房间视角。</p><p>点击地面或家具进入房间；在厨房点击冰箱，切换开启和关闭状态、取出食材并继续辅食制作互动。</p><p>家具、窗帘与装饰沿用你提供的模型。其余物品的具体互动内容将继续逐项补充。</p></>}
{panel==='models'&&<><p>当前展示的是已确认的整屋布局，包括厨房、婴儿房、主卧、卫生间、客厅和玩具房。</p><p>保留原始模型的材质、摆放和比例；主卧床尾已与婴儿床末端对齐。</p></>}
</FloatingPanel>}
{shop!==null&&<Shop days={profile.days} room={view==='overview'?'':room} panel={panel} months={months} recipe={cooking.recipeId} kind={growthSession?.kind||''} initial={shop} close={()=>setShop(null)}/>}
</main></OpenShop.Provider>}






