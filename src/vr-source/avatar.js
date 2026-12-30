// I Am Robot — illustrated VR player. The eye and Touch poses come from
// the recorded Quest input. The avatar, fingers and elbow solution are illustrative.
import * as T from 'three';
import {playerSurfaces} from './player-surfaces.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const V=(...args)=>new T.Vector3(...args), up=V(0,1,0);
const col=(color,roughness=.66,metalness=.025)=>new T.MeshStandardMaterial({color,roughness,metalness});
// The solid pass uses the robot's satin, ceramic and charcoal finishes.
const skin=col(0x9aa8b6,.42,.21), ink=col(0x1b222b,.5,.16), rim=col(0x405068,.35,.35);
const snow=col(0xeef0f3,.3,.24),band=col(0xb8c7d3,.37,.18),hair=col(0x343e48,.56,.1);
const shirt=col(0x526071,.5,.22), rib=col(0x242729,.5,.2),bright=col(0x94a1af,.38,.3),nail=skin;
const zBlack=col(0x090f1a,.23,.4),light=col(0x75d2ff,.15,.15),mouth=col(0x525e69);
function finish(m){
 if(m===snow)return 'shell';
 if(m===band)return 'strap';
 if(m===ink||m===zBlack||m===mouth)return 'recess';
 if(m===rim||m===bright)return 'trim';
 if(m===shirt)return 'textile';
 if(m===hair||m===rib)return 'dark';
 if(m===light)return 'sensor';
 return 'body'
}
const ball=new T.SphereGeometry(1,30,20),cube=(x,y,z,r)=>new RoundedBoxGeometry(x,y,z,4,r);
const cyl=new T.CylinderGeometry(1,1,1,32);
function mesh(p,geo,material,x=0,y=0,z=0){
 const m=new T.Mesh(geo,material);p.add(m);m.position.set(x,y,z);return m
}
function oval(p,m,x,y,z,a,b,c){
 const o=mesh(p,ball,m,x,y,z);o.scale.set(a,b,c);return o
}
function block(p,m,x,y,z,w,h,d,r){
 return mesh(p,cube(w,h,d,r),m,x,y,z)
}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function tube(p,material,points,r){
 const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)));
 return mesh(p,new T.TubeGeometry(path,Math.max(12,points.length*5),r,10,false),material)
}
function between(object,a,b){
 const axis=b.clone().sub(a);
 object.position.copy(a).lerp(b,.5);
 object.scale.y=axis.length();
 object.quaternion.setFromUnitVectors(up,axis.normalize());
}
function loft(p,material,profile){
 // Cross-sections measured bottom to top. Smooth oval profiles for face, neck and clothes.
 const g=new T.BufferGeometry(),pos=[],inds=[],n=48;
 profile.forEach(([y,w,d,z=0],j)=>{
   for(let i=0;i<n;i++){
     const angle=i*2*Math.PI/n;
     pos.push(w*Math.sin(angle), y, z+d*Math.cos(angle));
     if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;inds.push(a,b,a+n,b,b+n,a+n)}
   }
 });
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(inds);g.computeVertexNormals();
 return mesh(p,g,material)
}
function headModel(root){
 const h=group(root);
 loft(h,skin,[[-.137,.003,.008,.006],[-.133,.029,.04,.012],[-.119,.047,.058,.023],[-.079,.075,.085,.048],[-.03,.088,.103,.058],[.036,.088,.103,.067],[.088,.063,.074,.069],[.11,.007,.011,.069]]);
 oval(h,skin,0,-.054,-.043,.017,.022,.022);
 tube(h,mouth,[[-.026,-.082,-.034],[0,-.085,-.037],[.02,-.082,-.035],[.026,-.079,-.033]],.0021);
 oval(h,hair,0,.039,.09,.103,.109,.114);
 oval(h,hair,0,-.009,.141,.085,.076,.067);
 for(const side of [-1,1]){
   oval(h,hair,side*.074,-.012,.062,.018,.044,.022);
   oval(h,skin,side*.083,-.049,.082,.017,.03,.019);
   oval(h,shade,side*.096,-.047,.083,.006,.018,.011);
   oval(h,skin,side*.096,-.051,.079,.005,.01,.007);
 }
 // Quest 3 facial gasket, top and side straps, white shell, camera windows.
 const gasket=block(h,ink,0,.001,-.024,.202,.129,.077,.035);
 gasket.rotation.x=-.04;
 oval(h,band,0,.026,.174,.108,.041,.054);
 for(const side of [-1,1]){
   block(h,band,side*.096,.012,.117,.021,.032,.164,.008).rotation.y=-side*.08;
   block(h,snow,side*.103,.012,.018,.023,.044,.145,.011);
   oval(h,band,side*.115,.012,.064,.002,.012,.012);
   block(h,ink,side*.115,.012,.035,.002,.004,.009,.001);
 }
 const arch=[[0,.047,-.026],[0,.119,-.01],[0,.15,.043],[0,.148,.111],[0,.13,.16],[0,.04,.203]];
 for(let i=-3;i<=3;i++)tube(h,band,arch.map(([x,y,z])=>[i*.006,y,z]),.005);
 block(h,band,0,.005,-.06,.219,.126,.085,.039);
 block(h,snow,0,.006,-.077,.221,.123,.079,.037);
 for(const side of [-1,0,1]){
   const lens=group(h,side*.067,.006,-.116);
   lens.rotation.y=-side*.13;
   block(lens,band,0,0,0,.031,side?.078:.052,.009,.004);
   block(lens,zBlack,0,0,-.003,.026,side?.072:.047,.011,.005);
   for(const y of side?[-.019,.019]:[0]){
     oval(lens,rim,0,y,-.01,.009,.009,.003);
     oval(lens,zBlack,0,y,-.012,.0065,.0065,.0025);
     oval(lens,light,.002,y+.003,-.014,.002,.002,.001);
   }
 }
 return h
}
const shade=col(0x6b7986);
function hand(root,side){
 const anchor=group(root),grip=group(anchor);
 grip.rotation.x=-.68;
 // Touch Plus controls, local origin at the tracked grip.
 const top=group(grip,0,.01,-.008);
 oval(top,snow,0,0,0,.045,.023,.048);
 oval(top,ink,0,.014,.002,.04,.012,.043);
 oval(top,rim,-side*.015,.025,-.01,.011,.012,.011);
 oval(top,ink,-side*.015,.035,-.01,.012,.005,.012);
 for(let i=0;i<2;i++)oval(top,band,side*.013,.025,.012-i*.022,.006,.004,.006);
 block(grip,snow,0,-.058,.022,.044,.119,.052,.019).rotation.x=-.33;
 const trigger=block(grip,col(0x313b4d),0,-.014,-.03,.023,.03,.015,.007);
 const palm=oval(grip,skin,side*.018,-.048,.032,.035,.043,.041);
 const fingers=[];
 for(let i=0;i<4;i++){
   const y=-.019-i*.017;
   const row=group(grip,0,y,.003+i*.005);
   const finger=block(row,skin,.007*side,0,0,.072,.0185,.034,.009);finger.rotation.y=side*.15;
   oval(row,nail,-side*.024,.002,-.013,.006,.005,.002);
   fingers.push(row);
 }
 const thumb=oval(grip,skin,.032*side,-.008,.031,.015,.038,.016);thumb.rotation.z=side*.33;thumb.rotation.x=-.22;
 return {anchor,grip,triggerPaint:trigger.material,fingers}
}
// A continuous tapered skin surface avoids a hard seam at the elbow during flexion.
function flexibleArm(root){
 const segments=24,rings=22;
 const pts=new Float32Array(segments*rings*3);
 const geo=new T.BufferGeometry(),indices=[];
 const attribute=new T.BufferAttribute(pts,3);geo.setAttribute('position',attribute);
 for(let i=1;i<rings;i++)for(let j=0;j<segments;j++){
   let a=(i-1)*segments+j,b=(i-1)*segments+(j+1)%segments;
   indices.push(a,b,a+segments,b,b+segments,a+segments);
 }
 geo.setIndex(indices);
 const m=mesh(root,geo,skin);m.frustumCulled=false;m.userData.flexible=true;
 return (S,E,H)=>{
   const curve=new T.CatmullRomCurve3([S.clone().lerp(E,.5),S.clone().lerp(E,.80),E,E.clone().lerp(H,.22),E.clone().lerp(H,.62),H]);
   let across=V(1,0,0);
   for(let i=0;i<rings;i++){
     const t=i/(rings-1),p=curve.getPoint(t),direction=curve.getTangent(t);
     across.addScaledVector(direction,-across.dot(direction)).normalize();
     const side=V().crossVectors(direction,across);
     const rad=.051-.024*Math.pow(t,1.9)+.003*Math.cos(t*10);
     for(let j=0;j<segments;j++){
       const theta=2*Math.PI*j/segments;
       const point=p.clone().addScaledVector(across,Math.cos(theta)*rad).addScaledVector(side,Math.sin(theta)*rad);
       attribute.setXYZ(i*segments+j,point.x,point.y,point.z)
     }
   }
   attribute.needsUpdate=true;geo.computeVertexNormals();
 }
}

function arm(root,side){
 const wrist=hand(root,side);
 const armSkin=flexibleArm(root);
 const shoulder=oval(root,shirt,0,0,0,.085,.084,.085);
 const sleeve=mesh(root,new T.CylinderGeometry(.085,.074,1,36),shirt);
 const trim=mesh(root,cyl,rib);trim.scale.set(.076,1,.076);
 const stripe=mesh(root,cyl,bright);stripe.scale.set(.076,1,.076);
 const cuff=mesh(root,cyl,ink);cuff.scale.set(.038,1,.038);
 const cuff2=mesh(root,cyl,band);cuff2.scale.set(.0385,1,.0385);
 const joint=oval(root,skin,0,0,0,.033,.034,.033);
 return (s,S)=>{
   const j=side===1?15:8, value=s[side===1?24:22];
   wrist.anchor.position.fromArray(s,j);
   wrist.anchor.quaternion.fromArray(s,j+3).normalize();
   wrist.triggerPaint.emissive.set(0xff530f).multiplyScalar(value);
   wrist.fingers[0].position.z=-.015+value*.012;
   wrist.fingers[0].rotation.x=.28*value;
   const H=wrist.grip.localToWorld(V(side*.018,-.072,.055));
   // Solve elbow from the grip, preferring down and slightly away from the ribs.
   const d=H.clone().sub(S),len=d.length();d.normalize();
   const a=.30,b=.262;
   const half=Math.min(.54*len,(a*a-b*b+len*len)/(2*Math.max(.001,len)));
   const pole=V(.57*side,-1,.46);pole.addScaledVector(d,-pole.dot(d)).normalize();
   const lift=len>a+b?0:Math.sqrt(Math.max(0,a*a-half*half));
   const E=S.clone().addScaledVector(d,half).addScaledVector(pole,lift);
   const at=f=>S.clone().lerp(E,f),end=f=>E.clone().lerp(H,f);
   shoulder.position.copy(S);armSkin(S,E,H);
   between(sleeve,S,at(.71));between(trim,at(.65),at(.72));between(stripe,at(.62),at(.65));

   between(cuff,end(.74),end(.86));between(cuff2,end(.848),end(.864));
   joint.position.copy(H);
   return wrist.anchor.position
 }
}
export function sample(rows,time){
 // Same timebase as the simulation. Clamp to the last tracked pose at the end of a run.
 let i=rows.findLastIndex(row=>row[0]<=time);
 const a=rows[Math.max(0,i)],b=rows[Math.min(i+1,rows.length-1)];
 if(a===b)return a;
 const ratio=(time-a[0])/(b[0]-a[0]);
 const out=a.map((v,j)=>v+(b[j]-v)*ratio);
 for(const start of [4,11,18]){
   const q=new T.Quaternion().fromArray(a,start).normalize(),r=new T.Quaternion().fromArray(b,start).normalize();
   q.slerp(r,ratio).toArray(out,start)
 }
 return out
}
export function makePlayer(environment){
 const world=new T.Scene();
 world.environment=environment;world.environmentIntensity=.37;
 world.add(new T.HemisphereLight(0xe7f5ff,0xf8c3a7,1.32));
 for(const [x,y,z,c,k] of [[2,3,-3,0xffedde,1.66],[-3,1,1,0x64cafa,2.64],[2,1,2,0xc4e5ff,.67]]){
  const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);world.add(l);
 }
 const model=group(world),head=headModel(model);
 const torso=group(model);
 loft(torso,shirt,[[-.69,.155,.13,.023],[-.53,.175,.13,.025],[-.43,.163,.132,.02],[-.29,.181,.141,.015],[-.21,.19,.134,.015],[-.165,.179,.107,.024],[-.14,.127,.078,.026],[-.128,.069,.06,.03]]);
 oval(torso,skin,0,-.096,.016,.057,.121,.063);
 oval(torso,rib,0,-.142,.018,.094,.024,.08);
 oval(torso,shirt,0,-.131,.019,.082,.015,.079);
 const arms=[arm(model,-1),arm(model,1)];
 const surface=playerSurfaces(model,finish);
 let mode="cloud";
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,10);
 function draw(renderer,rows,time,aspect,centerX=.19,centerY=1.36,zoom=1,single=false){
   const h=Math.max(.893,(single?.82:innerWidth<=760?1.83:2.21)/aspect)/zoom;
   const w=h*aspect;
   cam.left=-w*centerX;cam.right=w*(1-centerX);
   cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix();
   cam.position.set(3.8,centerY+.28,-1.54);cam.lookAt(0,centerY,0);
   cam.updateMatrixWorld();
   const s=sample(rows,time);
   head.position.fromArray(s,1);head.quaternion.fromArray(s,4).normalize();
   const f=V(0,0,-1).applyQuaternion(head.quaternion);f.y=0;f.normalize();
   torso.position.copy(head.position).add(V(0,-.041,.069).applyQuaternion(head.quaternion));
   torso.rotation.y=Math.atan2(-f.x,-f.z)*.58;
   let marker,other;
   for(const side of [-1,1]){
     marker=arms[(side+1)/2](s,torso.localToWorld(V(side*.167,-.229,.007)));
     if(side===-1&&s.length>26)other=marker.clone().project(cam);
   }
   surface(renderer,mode);
   renderer.render(world,cam);
   return {point:marker.clone().project(cam),trigger:s[24],sample:s,other}
 }
 return {draw,setAppearance(next){mode=next}}
}
