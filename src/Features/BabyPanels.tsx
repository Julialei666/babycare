import {chinaCities,chinaProvinces,resolveChinaCity} from './china-cities.mjs';
import {useState} from 'react';
import {addGrowthRecord,emptyFormula,formulaSummary,localDate,positive,readBabyProfile} from './baby-data.mjs';
import './BabyPanels.css';
import {MilkRecommendation} from './AgeRecommendations';
export type BabyProfile=ReturnType<typeof readBabyProfile>;
type FormulaPlan=ReturnType<typeof emptyFormula>;
const labels={morning:'早奶',day:'日间奶',evening:'晚奶'};
const amount=(n:number|null,unit='')=>n===null?'待填写':`${Number(n.toFixed(2))}${unit}`;
export function BabyProfileForm({profile,onSave}:{profile:BabyProfile;onSave:(p:BabyProfile)=>void}){
 const [province,setProvince]=useState(()=>resolveChinaCity(profile.city).province),[city,setCity]=useState(()=>resolveChinaCity(profile.city).city);
 const [avatarStyle,setAvatarStyle]=useState(profile.avatarStyle||'boy');
 const [months,setMonths]=useState(String(profile.months)),[days,setDays]=useState(String(profile.days??1)),[height,setHeight]=useState(profile.heightCm?.toString()||''),[weight,setWeight]=useState(profile.weightKg?.toString()||'');
 return <form className="baby-profile-form" onSubmit={e=>{e.preventDefault();onSave(addGrowthRecord({...profile,avatarStyle,city:city.trim()},{date:localDate(),months:Number(months),days:Number(days),heightCm:positive(height),weightKg:positive(weight)}))}}>
  <p className="baby-panel-intro">把每一次长大，好好记下来。</p><fieldset className="baby-avatar-field"><legend>宝宝形象</legend><div>{[['boy','男孩'],['girl','女孩']].map(([id,name])=><button type="button" key={id} className="panel-button" aria-pressed={avatarStyle===id} onClick={()=>setAvatarStyle(id)}>{name}</button>)}</div></fieldset><div className="baby-form-grid">
  <fieldset className="baby-city-picker" style={{gridColumn:'1 / -1'}}><legend>当前居住地</legend><div><label>省 / 直辖市<select aria-label="居住省份" value={province} onChange={e=>{const next=e.target.value;setProvince(next);setCity(chinaCities[next as keyof typeof chinaCities][0])}}>{chinaProvinces.map(p=><option key={p}>{p}</option>)}</select></label><label>城市<select aria-label="当前居住城市" value={city} onChange={e=>setCity(e.target.value)}>{chinaCities[province as keyof typeof chinaCities].map((c:string)=><option key={c}>{c}</option>)}</select></label></div><small>默认北京，可按实际居住地选择。</small></fieldset><fieldset className="baby-age-field"><legend>宝宝年龄</legend><div className="baby-age-combined"><input id="baby-months" aria-label="宝宝月龄" type="number" min="0" max="72" step="1" required value={months} onChange={e=>setMonths(e.target.value)}/><span>月</span><input id="baby-days" aria-label="宝宝天数" type="number" min="1" max="30" step="1" required value={days} onChange={e=>setDays(e.target.value)}/><span>天</span></div></fieldset>
  <label>身高 / 身长（cm）<input type="number" min="1" max="250" step=".1" placeholder="填写测量值" value={height} onChange={e=>setHeight(e.target.value)}/></label>
  <label>体重（kg）<input type="number" min=".1" max="150" step=".01" placeholder="填写测量值" value={weight} onChange={e=>setWeight(e.target.value)}/></label></div>
  <button className="primary-button" type="submit">保存宝宝档案</button>
  {!!profile.history.length&&<GrowthHistory profile={profile}/>}
 </form>
}
export function GrowthHistory({profile}:{profile:BabyProfile}){return <div className="growth-history"><h3>成长记录</h3>{!profile.history.length?<p>还没有测量记录，可在宝宝档案里填写。</p>:<div className="baby-table-scroll"><table><thead><tr><th>日期</th><th>月龄</th><th>身高 cm</th><th>体重 kg</th></tr></thead><tbody>{[...profile.history].reverse().map(r=><tr key={r.date}><td>{r.date}</td><td>{r.months}个月{r.days??1}天</td><td>{r.heightCm??'—'}</td><td>{r.weightKg??'—'}</td></tr>)}</tbody></table></div>}</div>}
export function MilkPlan({profile,onSave,onProfile}:{profile:BabyProfile;onSave:(p:BabyProfile)=>void;onProfile:()=>void}){
 const [editing,setEditing]=useState(!formulaSummary(profile.formula).complete),[draft,setDraft]=useState<FormulaPlan>(profile.formula),[saved,setSaved]=useState(false);const summary=formulaSummary(profile.formula);
 const field=(key:'mlPerScoop'|'gramsPerScoop',value:string)=>setDraft(p=>({...p,[key]:positive(value)}));
 const feed=(key:'morning'|'day'|'evening',field:'waterMl'|'feeds',value:string)=>setDraft(p=>({...p,[key]:{...p[key],[field]:value===''?null:Number(value)}}));
 return <div className="milk-plan"><p className="baby-panel-intro">{profile.months}个月{profile.days}天 · {profile.heightCm?`${profile.heightCm} cm`:'身高待记录'} · {profile.weightKg?`${profile.weightKg} kg`:'体重待记录'} <button className="baby-text-button" onClick={onProfile}>宝宝档案</button></p>
  <MilkRecommendation months={profile.months}/><details className="milk-personal-plan"><summary>我的实际喂养计划与冲调换算</summary>
  <p>按你保存的喂养计划与罐身比例，查看今天和早晚每次需要准备的用水及奶粉。</p>
  <div className="milk-total" aria-live="polite"><span>今日计划奶粉</span><strong>{amount(summary.totalScoops,' 平勺')}{summary.totalGrams!==null&&<small> / {amount(summary.totalGrams,' g')}</small>}</strong><span>{summary.complete?`分 ${summary.totalFeeds} 次现冲现用 · 计划用水合计 ${summary.totalWaterMl} mL`:'填写喂养计划与奶粉罐上的冲调比例后显示'}</span></div>
  <div className="milk-sessions">{summary.rows.map(row=><article key={row.key}><h3>{labels[row.key as keyof typeof labels]}</h3>{row.status==='ready'?<><b>每次用水 {row.waterMl} mL</b><span>+ {row.scoopsPerFeed} 平勺奶粉{row.gramsPerFeed!==null?`（${amount(row.gramsPerFeed,' g')}）`:''}</span><small>计划 {row.feeds} 次</small></>:<p>{row.issue}</p>}</article>)}</div>
  <button className="panel-button" onClick={()=>{setDraft(profile.formula);setEditing(v=>!v);setSaved(false)}}>{editing?'收起计划设置':'编辑喂养计划'}</button>
  {saved&&!editing&&<p className="baby-local-note" role="status">喂养计划已保存，今日用量已更新。</p>}
  {editing&&<form className="milk-plan-form" onSubmit={e=>{e.preventDefault();const result=formulaSummary(draft);if(result.rows.some(r=>r.status==='invalid'))return;onSave({...profile,formula:draft});setSaved(true);if(result.complete)setEditing(false)}}>
   <fieldset><legend>奶粉罐上的冲调比例</legend><div className="baby-form-grid"><label>每 1 平勺配水（mL）<input aria-label="每平勺配水毫升" type="number" min="1" max="500" step="any" required placeholder="照罐身填写" value={draft.mlPerScoop??''} onChange={e=>field('mlPerScoop',e.target.value)}/></label><label>每平勺奶粉（g，可选）<input aria-label="每平勺奶粉克数" type="number" min=".1" max="100" step="any" placeholder="照罐身填写" value={draft.gramsPerScoop??''} onChange={e=>field('gramsPerScoop',e.target.value)}/></label></div></fieldset>
   <fieldset><legend>已确认的每日喂养计划</legend>{(['morning','day','evening'] as const).map(key=><div className="milk-plan-row" key={key}><b>{labels[key]}</b><label>每次用水（mL）<input aria-label={`${labels[key]}每次用水`} type="number" min="1" max="1000" step="1" value={draft[key].waterMl??''} onChange={e=>feed(key,'waterMl',e.target.value)}/></label><label>次数<input aria-label={`${labels[key]}次数`} type="number" min="0" max="20" step="1" required placeholder="无则填 0" value={draft[key].feeds??''} onChange={e=>feed(key,'feeds',e.target.value)}/></label></div>)}</fieldset>
   {formulaSummary(draft).rows.filter(r=>r.status==='invalid').map(r=><p className="milk-validation" role="alert" key={r.key}>{labels[r.key as keyof typeof labels]}：{r.issue}</p>)}
   <button className="primary-button" type="submit">保存喂养计划</button>{saved&&<span role="status">已保存，今日用量已更新。</span>}
  </form>}
  <p className="baby-local-note">用水量不是冲调后的成奶量。这里换算已录入的计划，不按月龄或身高体重自动开出喂养量；请遵循宝宝的实际喂养方案及所用奶粉罐的说明。</p>
  <details className="milk-source"><summary>冲调说明</summary><p>按罐身说明准确量水，再加入奶粉；不自动四舍五入勺数或更改浓度。</p><a href="https://www.cdc.gov/infant-toddler-nutrition/formula-feeding/preparation-and-storage.html" target="_blank" rel="noreferrer">查看 CDC 奶粉冲调与保存说明</a></details>
 </details></div>
}
