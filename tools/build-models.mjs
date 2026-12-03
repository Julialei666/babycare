import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mkdir,writeFile} from 'node:fs/promises';
// Node exporter adapter; model generation stays independent of the browser.
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})} readAsDataURL(blob){blob.arrayBuffer().then(v=>{this.result=`data:${blob.type};base64,${Buffer.from(v).toString('base64')}`;this.onloadend?.()})}};
const c={mint:'#a9ceb7',blue:'#accbd7',cream:'#f6f1e6',wood:'#dfbd80',yellow:'#efd16b',green:'#72a563',white:'#fffaf2',pink:'#ecac9e'};
const mat=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
function box(g,name,size,pos,color,r=.045){let m=new T.Mesh(new RoundedBoxGeometry(...size,3,r),mat(color));m.name=name;m.position.set(...pos);g.add(m);return m}
function cyl(g,name,rt,rb,h,pos,color){let m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,24),mat(color));m.name=name;m.position.set(...pos);g.add(m);return m}
function ball(g,name,pos,scale,color){let m=new T.Mesh(new T.SphereGeometry(1,16,12),mat(color));m.name=name;m.position.set(...pos);m.scale.set(...scale);g.add(m);return m}
function bowl(g,x,y,z,color){let profile=[[0,0],[.12,0],[.2,.07],[.25,.18],[.23,.19],[.18,.08],[.1,.025],[0,.025]].map(p=>new T.Vector2(...p));let m=new T.Mesh(new T.LatheGeometry(profile,32),mat(color));m.position.set(x,y,z);g.add(m);ball(g,'puree',[x,y+.13,z],[.19,.035,.19],c.yellow)}
function plant(g,x,y,z){cyl(g,'pot',.17,.12,.24,[x,y+.12,z],c.white);for(let i=0;i<9;i++){let a=i*2.4;let h=.3+(i%3)*.12;let leaf=ball(g,'leaf',[x+Math.cos(a)*.18,y+h,z+Math.sin(a)*.18],[.13,.055,.08],c.green);leaf.rotation.z=a}}
const models={};
{
let g=models.fridge=new T.Group();
box(g,'lower-body',[1,.74,.85],[0,.42,0],c.mint,.07);
box(g,'back',[1,1.36,.08],[0,1.42,-.38],c.mint,.035);
for(let x of [-.46,.46])box(g,'side',[.08,1.36,.85],[x,1.42,0],c.mint,.035);
box(g,'top',[1,.08,.85],[0,2.08,0],c.mint,.035);
box(g,'interior',[.84,1.23,.025],[0,1.4,-.325],c.cream,.01);
for(let y of [.85,1.2,1.6])box(g,'shelf',[.84,.04,.62],[0,y,.15],c.white);
ball(g,'pumpkin',[.18,1.3,.28],[.18,.14,.14],c.yellow);cyl(g,'millet',.12,.12,.26,[-.2,.99,.28],c.cream);
let door=new T.Group();door.name='FridgeDoor';door.position.set(-.5,.75,.47);g.add(door);
box(door,'upper-door',[1,1.38,.12],[.5,.69,0],c.mint,.08);
box(door,'handle',[.28,.055,.065],[.26,.15,.1],c.wood);
ball(door,'bear',[.35,.9,.085],[.095,.085,.025],c.wood);for(let x of [.29,.41])ball(door,'ear',[x,.98,.085],[.035,.035,.025],c.wood);
box(door,'note',[.17,.22,.015],[.66,.56,.08],c.white,.01);
box(g,'freezer',[1,.61,.13],[0,.38,.48],c.mint,.07);box(g,'freezer-handle',[.28,.055,.065],[-.25,.52,.58],c.wood);
for(let x of [-.38,.38])cyl(g,'foot',.055,.055,.1,[x,.05,.25],c.wood);
}
{
let g=models.cabinets=new T.Group();box(g,'base',[3.5,.98,.8],[0,.52,0],c.mint);
for(let i=0;i<3;i++)box(g,'drawer',[1.05,.29,.04],[.05,.23+i*.3,.43],c.blue,.015);
for(let x of [-1.43,-.86,1.3]){box(g,'cabinet-door',[.53,.89,.04],[x,.55,.43],x>0?c.blue:c.mint,.015);ball(g,'knob',[x,.85,.49],[.045,.045,.025],c.wood)}
for(let y of [.23,.53,.83])ball(g,'drawer-knob',[.05,y,.49],[.045,.045,.025],c.wood);
box(g,'countertop',[3.65,.09,.92],[0,1.06,0],c.white);
box(g,'sink-rim',[.8,.025,.55],[-1,1.12,0],c.blue);box(g,'sink-basin',[.65,.025,.4],[-1,1.135,0],c.cream);
let curve=new T.CatmullRomCurve3([new T.Vector3(-1,1.12,-.28),new T.Vector3(-1,1.55,-.28),new T.Vector3(-1,1.6,-.07),new T.Vector3(-1,1.45,0)]);let tap=new T.Mesh(new T.TubeGeometry(curve,20,.028,8,false),mat('#a8b2ad'));g.add(tap);
box(g,'cooktop',[.65,.025,.57],[1.1,1.12,0],c.cream);bowl(g,1.1,1.14,0,c.mint);
}
{
let g=models.shelf=new T.Group();for(let x of [-.44,.44])for(let z of [-.18,.18])box(g,'post',[.055,1.15,.055],[x,.575,z],c.wood,.01);
for(let y of [.14,.61,1.04])box(g,'shelf-board',[.95,.045,.48],[0,y,0],c.wood,.01);
cyl(g,'blue-jar',.15,.15,.26,[-.2,.3,0],c.blue);cyl(g,'lid',.17,.17,.04,[-.2,.45,0],c.blue);
cyl(g,'bear-jar',.12,.12,.22,[.22,.28,0],c.cream);bowl(g,0,.65,0,c.blue);bowl(g,0,.82,0,c.yellow);plant(g,-.2,1.07,0);
}
{
let g=models.chair=new T.Group();for(let x of [-.27,.27])for(let z of [-.25,.25]){let leg=box(g,'leg',[.055,.9,.055],[x,.45,z],c.wood,.02);leg.rotation.z=-x*.25}
box(g,'seat',[.57,.09,.55],[0,.64,0],c.mint);box(g,'back',[.55,.58,.08],[0,.94,-.23],c.mint,.12);box(g,'tray',[.78,.065,.43],[0,.88,.25],c.white,.1);box(g,'footrest',[.56,.045,.15],[0,.3,.33],c.mint);for(let x of [-.25,.25])box(g,'arm',[.045,.23,.045],[x,.76,.12],c.wood);
}
{
let g=models.bottles=new T.Group();for(let [x,color] of [[-.15,c.blue],[.15,c.yellow]]){cyl(g,'bottle',.085,.085,.29,[x,.145,0],c.white);cyl(g,'collar',.09,.09,.065,[x,.32,0],color);ball(g,'nipple',[x,.38,0],[.04,.065,.04],c.cream);for(let i=0;i<4;i++)box(g,'measure',[.035,.008,.008],[x,.08+i*.045,.086],color,.002)}
}
{let g=models.bowl=new T.Group();bowl(g,0,0,0,c.mint);let spoon=box(g,'spoon',[.045,.35,.025],[.15,.28,0],c.pink,.02);spoon.rotation.z=-.5;}
{let g=models.plant=new T.Group();plant(g,0,0,0)}
await mkdir('public/models',{recursive:true});
for(let [name,g] of Object.entries(models)){g.name=name;g.userData={source:'CHUJIAN reference-inspired procedural model',units:'meters',unlit:true};let data=await new GLTFExporter().parseAsync(g,{binary:true});await writeFile(`public/models/${name}.glb`,Buffer.from(data));console.log(name,data.byteLength)}
