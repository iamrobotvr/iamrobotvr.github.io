import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// One open end. All dimensions are metres relative to the lip of the bag.
export function makeBag({full,simple,mat,proxy}){
 const paper=mat(0xc6935d,.92,0),inside=mat(0x8a5732,.98,0);
 const seam=mat(0xdfb079,.96,0),rope=mat(0x9e6a3d,.94,0);
 paper.side=inside.side=T.DoubleSide;
 const V=(...p)=>new T.Vector3(...p);
 const mesh=(geo,m)=>{
   const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;full.add(o);
 };
 // Flecks, doubled folds, and a two-leaf produce stamp on the kraft paper.
 if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=c.height=384;
   const ctx=c.getContext('2d');let seed=72;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const g=ctx.createLinearGradient(0,0,384,0);
   for(const [v,tone] of [[0,'#b88752'],[.15,'#d6a666'],[.19,'#c49358'],[.20,'#e2b675'],[.32,'#d3a36a'],[.92,'#d7a564'],[1,'#c7985b']])g.addColorStop(v,tone);
   ctx.fillStyle=g;ctx.fillRect(0,0,384,384);
   for(let i=0;i<10500;i++){
     ctx.fillStyle=random()>.5?'#fff2c62b':'#613c211b';
     ctx.fillRect(random()*384,random()*384,random()*3+.5,random()*1.6+.5);
   }
   ctx.fillStyle='#784b274f';ctx.fillRect(350,0,3,384);
   ctx.fillStyle='#ffdb9f94';ctx.fillRect(354,0,3,384);
   ctx.fillStyle=ctx.strokeStyle='#365d38';ctx.lineWidth=6;
   ctx.fillRect(36,0,13,384);ctx.fillRect(57,0,4,384);
   ctx.translate(204,192);ctx.beginPath();ctx.arc(0,0,94,0,Math.PI*2);ctx.stroke();
   ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-44,52);ctx.quadraticCurveTo(11,6,34,-41);ctx.stroke();
   for(const [x,y,a,s] of [[-22,26,.24,.92],[5,-6,.25,.68],[-20,29,1.56,.76]]){
     ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
     ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-60,-25,-33,-73,-32,-84);ctx.bezierCurveTo(2,-65,15,-39,0,0);ctx.fill();ctx.restore();
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   paper.color.set(0xffffff);paper.map=tex;
 }
 // Share each angled mouth corner between the top, gussets and floor.
 const point=(u,h,z)=>{
   const x=.196*(u-1)+u*u*(.0022*Math.sin(6*z+4*h)+.0018*Math.sin(11*z-2*h));
   const y=.138*h+h*u*(.003*Math.sin(5*z+u)-.0075*(1-z*z))+
     h*.002*Math.sin(12*u+3*z)*Math.sin(Math.PI*u);
   const fold=1-Math.abs(2*h-1);
   const width=.096-u*(.010+.006*Math.sin(5*u))*fold+.002*Math.sin(8*u)*Math.sin(h*Math.PI);
   return V(x,y,z*width);
 };
 function panel(nx,ny,loc){
   const geom=new T.PlaneGeometry(1,1,nx,ny);
   const {position:p,uv}=geom.attributes;
   for(let i=0;i<p.count;i++){
     const v=loc(uv.getX(i),uv.getY(i));p.setXYZ(i,v.x,v.y,v.z);
   }
   geom.computeVertexNormals();return geom.toNonIndexed();
 }
 const panels=[
   panel(20,16,(u,v)=>point(u,1,1-2*v)),
   panel(16,12,(u,v)=>point(0,v,2*u-1)),
 ];
 const inner=[panel(16,12,(u,v)=>point(u,0,2*v-1))];
 for(const s of [-1,1])panels.push(panel(20,10,(u,v)=>point(u,s>0?v:1-v,s)));
 // Front faces point outwards; the unprinted reverse is a darker sheet.
 const walls=mergeGeometries(panels);
 paper.side=T.FrontSide;inside.side=T.BackSide;
 mesh(walls,paper);mesh(walls,inside);
 const base=mat(0xa67242,.98,0);base.side=T.DoubleSide;mesh(inner[0],base);
 const trim=[],cord=[];
 const tube=(list,path,r,n=18)=>list.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),n,r,6,false));
 const row=fn=>Array.from({length:13},(_,i)=>fn(i/12));
 tube(trim,row(v=>point(1,1,v*2-1)),.0016);
 for(const s of [-1,1]){
   tube(trim,row(h=>point(1,h,s)),.0016);
   tube(trim,row(u=>point(u,1,s)),.0011);
   tube(cord,row(u=>point(u,.5,s)),.00072);
   tube(cord,[point(1,.23,s),V(.026,.031,.089*s),V(.046,.044,.086*s),
     V(.052,.068,.085*s),V(.044,.092,.086*s),V(.022,.108,.089*s),point(1,.77,s)],.0031,24);
 }
 mesh(mergeGeometries(trim),seam);mesh(mergeGeometries(cord),rope);
 // A bunch tucked into the rear corner leaves the rolling lane unobstructed.
 const foliage=[],stems=[];
 for(let i=0;i<5;i++){
   const z=-.073+.012*Math.cos(2.6*i),y=.029+i*.013;
   const length=.084+.036*Math.sin(i*2.2)**2;
   const blade=(u,v)=>{
     const shape=Math.sin(Math.PI*u)**.64*(1+.10*Math.sin(24*u));
     return V(-.033+length*u,y+.036*u+.014*Math.sin(3.8*u+i*.32)+.005*v*v*shape,
       z+v*.017*shape+.004*u*Math.cos(i));
   };
   foliage.push(panel(16,4,(u,v)=>blade(u,2*v-1)));
   tube(stems,row(u=>blade(u*.83,0)),.00125,9);
 }
 const green=mat(0x4b852d,.77,0);green.side=T.DoubleSide;
 mesh(mergeGeometries(foliage),green);mesh(mergeGeometries(stems),mat(0xa0bf51,.84,0));
 // The low-detail twin stays open, too, so the orange emerges from inside.
 const shell=[new T.BoxGeometry(.196,.005,.192).translate(-.098,.1355,0),
   new T.BoxGeometry(.196,.002,.192).translate(-.098,-.001,0),
   new T.BoxGeometry(.004,.138,.192).translate(-.194,.069,0)];
 for(const s of [-1,1])shell.push(new T.BoxGeometry(.196,.138,.003).translate(-.098,.069,s*.095));
 proxy(simple,mergeGeometries(shell),mat(0xc3935e,.92,0),false,true);
}
