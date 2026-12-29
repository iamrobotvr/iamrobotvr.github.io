import * as T from 'three';
import {dotShader,depthSurface,wire,dotScale} from './surface.js';

// Sample once, by physical area after scaling. A precomputed triangle and
// barycentric weights keep each point on the same patch as the elbow bends.
function sampleMesh(mesh,budget,mat,seed){
 const {index,attributes:{position,normal}}=mesh.geometry;
 const triangleCount=(index?index.count:position.count)/3;
 const ix=i=>index?index.getX(i):i;
 const areas=new Float32Array(triangleCount);
 const a=new T.Vector3(),b=a.clone(),c=a.clone();
 const read=(v,i)=>v.fromBufferAttribute(position,ix(i)).multiply(mesh.scale);
 let area=0;
 for(let f=0;f<triangleCount;f++){
   read(a,f*3);read(b,f*3+1);read(c,f*3+2);
   area+=b.sub(a).cross(c.sub(a)).length()*.5;
   areas[f]=area;
 }
 if(area<1e-7)return null;
 const n=Math.min(budget.cap,Math.max(6,Math.round(area*budget.density)));
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tri=new Uint32Array(3*n),weights=new Float32Array(3*n);
 const points=new Float32Array(3*n),normals=new Float32Array(3*n),power=new Float32Array(n);
 let f=0;
 for(let i=0;i<n;i++){
   const pick=(i+rand())*area/n;
   while(f<triangleCount-1&&areas[f]<=pick)f++;
   const s=Math.sqrt(rand()),t=s*rand();
   const base=3*i;
   tri[base]=3*ix(3*f); tri[base+1]=3*ix(3*f+1); tri[base+2]=3*ix(3*f+2);
   weights[base]=1-s;weights[base+1]=s-t;weights[base+2]=t;
   power[i]=rand()
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(points,3));
 g.setAttribute('normal',new T.BufferAttribute(normals,3));
 g.setAttribute('weight',new T.BufferAttribute(power,1));
 const update=()=>{
   const src=position.array,ns=normal.array;
   for(let i=0;i<points.length;i+=3){
     const aa=tri[i],bb=tri[i+1],cc=tri[i+2];
     const x=weights[i],y=weights[i+1],z=weights[i+2];
     for(let k=0;k<3;k++){
       points[i+k]=x*src[aa+k]+y*src[bb+k]+z*src[cc+k];
       normals[i+k]=x*ns[aa+k]+y*ns[bb+k]+z*ns[cc+k]
     }
   }
   g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true
 };
 update();
 const layer=new T.Points(g,mat);
 layer.renderOrder=2;
 if(mesh.userData.flexible){
   layer.frustumCulled=false;
   g.attributes.position.setUsage(T.DynamicDrawUsage);
   g.attributes.normal.setUsage(T.DynamicDrawUsage);
   layer.userData.refresh=update;
 }
 return layer
}

// Keep the headset and hand controls legible against the quieter body surface.
const profiles={
 body:   [.75,.80,0,1],
 textile:[.57,.65,0,.86],
 dark:   [.39,.45,0,.78],
 shell:  [1.13,1.24,.42,1.62],
 strap:  [.98,1.08,.23,1.42],
 trim:   [.85,.95,.06,1.08],
 recess: [.08,.14,0,0],
 sensor: [1.2,1.7,.3,1.8]
};
export function playerSurfaces(model,classify){
 const materials={},parts=[],dynamic=[];
 const frameWire=wire(.23);
 model.traverse(m=>{
   if(!m.isMesh)return;
   const type=classify(m.material);
   if(!materials[type]){
     const [gain,base,white,weight]=profiles[type];
     materials[type]={dots:dotShader(0,gain,1.68,white),core:depthSurface(base,white),weight}
   }
   parts.push({m,solid:m.material,profile:materials[type]})
 });
 const list=Object.values(materials);
 let active,prepared=false;
 function prepare(small){
   for(const [i,part] of parts.entries()){
     if(!part.profile.weight)continue;
     const budget={density:(small?66000:138000)*part.profile.weight,cap:small?16500:36000};
     const points=sampleMesh(part.m,budget,part.profile.dots,9733+i*149);
     if(points){
       part.layer=points;
       part.m.add(points);
       if(points.userData.refresh)dynamic.push(points.userData.refresh)
     }
   }
   prepared=true
 }
 return (renderer,mode)=>{
   const h=renderer.domElement.clientHeight;
   if(mode==='cloud'&&!prepared)prepare(h<345);
   if(active!==mode){
     active=mode;
     for(const {m,profile,solid,layer} of parts){
       m.material=mode==='cloud'?profile.core:mode==='wire'?frameWire:solid;
       if(layer)layer.visible=mode==='cloud'
     }
   }
   if(mode==='cloud'){
     const scale=dotScale(renderer,h);
     for(const p of list)p.dots.uniforms.scale.value=scale;
     for(const update of dynamic)update()
   }
 }
}
