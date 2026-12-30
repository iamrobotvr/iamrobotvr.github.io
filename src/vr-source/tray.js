import * as T from 'three';
import {createRig} from './industrial-ik.js';
import {trayRoom} from './tray-room.js';

const V=(...p)=>new T.Vector3(...p);
const PI=Math.PI, tau=2*PI, dt=1/240;
const duration=7.6, half=.256, handleY=.069, baseZ=.258;
const cups=[
  {z:-.077,r:.044,h:.14,fill:.091},
  {z:.077,r:.041,h:.131,fill:.077}
];
function ease(a,b,t){
 const u=T.MathUtils.clamp((t-a)/(b-a),0,1);
 return u*u*u*(10+u*(6*u-15));
}
// Handles, glasses, and liquid boundaries share one rigid pose. The round
// crossbars can pivot between parallel fingers without changing the grasp.
function poseAt(t){
 const lift=ease(1.28,2.35,t),land=ease(5.03,6.13,t);
 const x=-.056+.328*ease(2.05,4.99,t);
 const y=.154*lift-.192*land+.014*(ease(2.74,3.22,t)-ease(3.65,4.34,t));
 const z=.042*ease(1.86,2.51,t)-.077*ease(2.77,3.5,t)+.054*ease(3.81,4.39,t)-.019*ease(4.72,5.15,t);
 const angle=.178*ease(1.64,2.22,t)-.372*ease(2.47,3.24,t)
   +.331*ease(3.44,4.07,t)-.204*ease(4.27,4.82,t)+.067*ease(4.88,5.32,t);
 const pitch=.037*(ease(1.49,2.19,t)-ease(2.30,3.03,t))-.042*(ease(3.30,4.43,t)-ease(4.57,5.14,t));
 const q=new T.Quaternion().setFromEuler(new T.Euler(angle,0,pitch,'ZXY'));
 const center=V(x,y,z);
 const world=p=>p.applyQuaternion(q).add(center);
 return {center,q,angle,world};
}
function handsAt(t){
 const p=poseAt(t);
 const grip=ease(.98,1.22,t)*(1-ease(6.25,6.49,t));
 const target=side=>{
   const point=p.world(V(0,handleY,side*half));
   const idle=V(.079,.258,side*.244);
   if(t<.99){
     point.x=T.MathUtils.lerp(idle.x,point.x,ease(.035,.77,t));
     point.y=T.MathUtils.lerp(idle.y,point.y,ease(.24,.94,t));
     point.z=T.MathUtils.lerp(idle.z,point.z,ease(.04,.67,t));
   }else if(t>6.49){
     point.y=T.MathUtils.lerp(point.y,idle.y,ease(6.51,7.37,t));
     point.x=T.MathUtils.lerp(point.x,idle.x,ease(6.85,7.58,t));
     point.z=T.MathUtils.lerp(point.z,idle.z,ease(6.72,7.48,t));
   }
   return point;
 };
 return {tip:target(1),other:target(-1),grip,aperture:.076-.050*grip,pose:p};
}
// Each open cylinder has its own damped first sloshing mode. The equilibrium
// plane is normal to gravity minus cup acceleration in the local glass frame.
// Integrating once at a fixed step makes scrubbing and slow playback repeatable.
function waves(cup){
 const n=Math.round(duration/dt);
 const depth=cup.fill-.008;
 const k=1.841/cup.r, w2=9.81*k*Math.tanh(k*depth);
 const damping=2*.076*Math.sqrt(w2);
 const origin=t=>poseAt(t).world(V(0,.021+cup.fill,cup.z));
 const heights=[],q=new T.Vector2(),vel=new T.Vector2(),goal=new T.Vector2();
 for(let i=0;i<=n;i++){
   const t=i*dt,p=poseAt(t);
   const acc=origin(t+dt).add(origin(t-dt)).addScaledVector(origin(t),-2).multiplyScalar(1/(dt*dt));
   const g=V(0,-9.81,0).sub(acc).applyQuaternion(p.q.clone().invert());
   goal.set(-g.x/g.y,-g.z/g.y);
   vel.x+=dt*((goal.x-q.x)*w2-vel.x*damping);
   vel.y+=dt*((goal.y-q.y)*w2-vel.y*damping);
   q.addScaledVector(vel,dt);
   // Odd terms integrate to zero over the circular footprint, preserving volume.
   heights.push([q.x,q.y,(q.x-goal.x)*.55,(q.y-goal.y)*.55]);
 }
 return t=>{
   const f=T.MathUtils.clamp(t/dt,0,n),i=Math.floor(f),j=Math.min(i+1,n);
   return heights[i].map((a,k)=>T.MathUtils.lerp(a,heights[j][k],f-i));
 };
}

const row=(t,{tip,other,grip,pose},near)=>{
 const wrist=(p,side)=>{
   const rotation=new T.Quaternion().setFromEuler(new T.Euler(.72-.32*(p.y-.14),.23*side,-.21*side-pose.angle,'YXZ'));
   return [p.z*.672,1.164+.756*(p.y-.05),-.305-.495*(p.x+.056),...rotation.toArray()];
 };
 const head=new T.Quaternion().setFromEuler(new T.Euler(-.146+pose.center.y*.16,-.027-.45*pose.center.z,.04*pose.angle,'YXZ'));
 const level=V(0,near[1],1).applyQuaternion(pose.q);
 return [t,0,1.595+.04*pose.center.y,-.024-.084*pose.center.x,...head.toArray(),
   ...wrist(other,-1),...wrist(tip,1),grip,grip,grip,grip,
   180*pose.angle/PI,-180*Math.atan2(level.y,level.z)/PI];
};
export const trayMotion={duration,path:handsAt};

export function twinRig(original){
 const scene=new T.Group(),arms=[original.clone(true),original];
 const base=original.userData.base;
 const drives=arms.map((arm,i)=>{
   arm.position.z+=(i?1:-1)*baseZ;scene.add(arm);scene.updateMatrixWorld(true);
   return createRig(arm);
 });
 const bases=[-1,1].map(s=>[base[0],base[1],s*baseZ]);
 scene.userData={base,bases};
 return {scene,pose(frame){
   drives[0](frame.other,frame.aperture);drives[1](frame.tip,frame.aperture);
 }};
}

// Geometry and shading are split so each surface remains readable through
// the glass without copying the entire scene into a refraction buffer.
function clearShell(){
 return new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec3 n;varying vec3 view;
     void main(){vec4 p=modelViewMatrix*vec4(position,1.);view=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 n;varying vec3 view;
     void main(){
       vec3 N=normalize(n),V=normalize(view);
       vec3 reflection=reflect(-V,N);
       float a=pow(1.-abs(dot(N,V)),2.);
       float stripe=pow(max(0.,dot(normalize(reflection.xz),normalize(vec2(-.735,.67)))),80.);
       float glint=pow(max(0.,dot(normalize(reflection.xz),normalize(vec2(.94,-.34)))),450.);
       vec3 rgb=mix(vec3(.22,.61,.69),vec3(1.),clamp(stripe+glint+1.45*a,0.,1.));
       gl_FragColor=vec4(rgb,.115+.52*a+.61*stripe+.5*glint);
       #include <colorspace_fragment>
     }`
 });
}
// A lightweight optical approximation for the water. Both the highlight
// on the surface and the bright band at the base follow the computed normal.
function liquidShader(top,tilt){
 return new T.ShaderMaterial({
   transparent:true,side:top?T.DoubleSide:T.FrontSide,depthWrite:false,
   uniforms:{slope:{value:tilt}},
   vertexShader:`varying vec3 n;varying vec3 view;varying vec3 p;
    void main(){
      p=position;vec4 a=modelViewMatrix*vec4(position,1.);
      view=-a.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*a;
    }`,
   fragmentShader:`varying vec3 n;varying vec3 view;varying vec3 p;
    uniform vec2 slope;
    void main(){
      vec3 N=normalize(n),V=normalize(view);
      vec3 R=reflect(-V,N);
      float rim=1.-abs(dot(N,V));
      vec2 xy=normalize(p.xz+vec2(0.00001));
      float steer=dot(xy,slope);
      float line=sin(6.*atan(xy.y,xy.x)+steer*5.);
      ${top?`
      float sheen=.5+.5*sin(9.*R.x+2.*R.y+4.*R.z);
      vec3 tint=mix(vec3(.06,.49,.67),vec3(.45,.93,.99),.48*rim+.4*sheen);
      float sun=smoothstep(.86,1.,sheen);
      gl_FragColor=vec4(tint+sun*.15,.87);`:`
      float depth=clamp(p.y*11.,0.,1.);
      vec3 tint=mix(vec3(.016,.22,.36),vec3(.046,.59,.76),depth);
      float refraction=pow(.5+.5*line,4.);
      float band=smoothstep(.012,.016,.016-abs(p.y-.014-.012*steer-.001*line));
      float glint=pow(abs(N.x),4.)+.41*refraction;
      gl_FragColor=vec4(tint+.11*glint+vec3(.12,.35,.41)*band,.57+.2*rim);`}
      #include <colorspace_fragment>
    }`
 });
}
function tumbler(full,simple,cup,field){
 const add=(parent,g,m,y=0,order=0)=>{
   const o=new T.Mesh(g,m);o.position.set(0,y,cup.z);o.renderOrder=order;parent.add(o);return o;
 };
 const ring=(r,d)=>new T.TorusGeometry(r,d,8,64).rotateX(PI/2);
 const glass=clearShell(),r=cup.r,outer=r+.003,bottom=.021;
 const rim=new T.MeshBasicMaterial({color:0xf2ffff,transparent:true,opacity:.83,depthWrite:false});
 const glint=new T.MeshBasicMaterial({color:0xa5d9ed,transparent:true,opacity:.5,depthWrite:false});
 const casing=new T.CylinderGeometry(outer,outer,cup.h-.006,64,1,true);
 const lip=ring(outer-.0013,.00165);
 for(const scene of [full,simple]){
   add(scene,casing,glass,bottom+cup.h/2+.003,6);
   add(scene,lip,rim,bottom+cup.h,7);
   add(scene,ring(r,.00065),glint,bottom+cup.h-.003,7);
   add(scene,ring(outer-.002,.003),glint,bottom+.004,7);
   add(scene,ring(r,.001),rim,bottom+.008,7);
 }
 const segments=56,rings=10;
 // Top rings plus a vertical side extending down to the glass floor.
 const make=(points,faces)=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
   g.setIndex(faces);g.boundingSphere=new T.Sphere(V(0,.06,0),.12);return g;
 };
 const points=[0,cup.fill,0],indices=[],walls=[],faces=[],band=[],strip=[];
 for(let l=1;l<=rings;l++){
   for(let j=0;j<segments;j++){
     const a=tau*j/segments,x=r*Math.cos(a),z=r*Math.sin(a);
     const i=1+(l-1)*segments+j,k=1+(l-1)*segments+(j+1)%segments;
     points.push(x*l/rings,cup.fill,z*l/rings);
     if(l===1)indices.push(0,k,i);
     else indices.push(i-segments,k-segments,k,i-segments,k,i);
     if(l===rings){
       const p=2*j,q=2*((j+1)%segments);
       walls.push(x,.008,z,x,cup.fill,z);
       faces.push(p,p+1,q,q,p+1,q+1);
       band.push(x,cup.fill-.002,z,x,cup.fill,z);strip.push(p,p+1,q,q,p+1,q+1);
     }
   }
 }
 const top=make(points,indices),wall=make(walls,faces),line=make(band,strip);
 wall.computeVertexNormals();
 const tilt=new T.Vector2();
 for(const [parent,preview] of [[full,true],[simple,false]]){
   const side=preview?liquidShader(false,tilt):new T.MeshBasicMaterial({color:0x1586d3,transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});
   side.forceSinglePass=true;
   add(parent,wall,side,bottom,3);
   const film=preview?liquidShader(true,tilt)
     :new T.MeshBasicMaterial({color:0x57edff,side:T.DoubleSide});
   add(parent,top,film,bottom,4);
   const liquidEdge=new T.MeshBasicMaterial({color:0xddffff,side:T.FrontSide,transparent:true,opacity:.88,depthWrite:false});
   add(parent,line,liquidEdge,bottom,5);
 }
 const pts=top.attributes.position,skin=wall.attributes.position,edge=line.attributes.position;
 return t=>{
   const [sx,sz,rx,rz]=field(t);tilt.set(sx,sz);
   for(let i=1;i<pts.count;i++){
     const x=pts.getX(i),z=pts.getZ(i),rho=(x*x+z*z)/(r*r);
     const y=cup.fill+x*sx+z*sz+(2*rho-1)*(rx*x+rz*z)+.00115*(rho**6-1/7);
     pts.setY(i,y);
     if(i>pts.count-segments-1){
       const j=2*(i-(pts.count-segments));
       skin.setY(j+1,y);edge.setY(j,y-.0024);edge.setY(j+1,y+.00015);
     }
   }
   pts.needsUpdate=skin.needsUpdate=edge.needsUpdate=true;
   top.computeVertexNormals();
 };
}
export function makeTray(ctx){
 const {full,simple,pieces,mat,proxy,batch}=ctx;
 trayRoom(ctx);
 const solid=new T.Group(),cloud=new T.Group();
 full.add(solid);simple.add(cloud);
 const dark=mat(0x0a2935,.36),blue=mat(0x174f64,.29);
 const brass=mat(0xeaa94b,.31,.42),wood=mat(0xb76f37,.57,0),rubber=mat(0x112837,.64,0);
 const sea=mat(0x0cb2c2),honey=mat(0xff8434);
 const ring=(r,d)=>new T.TorusGeometry(r,d,8,48).rotateX(PI/2);
 batch(solid,(box,cyl,add)=>{
   box(dark,0,.009,0,.213,.018,.414,.008);
   box(wood,0,.016,0,.191,.006,.39,.003);
   for(const s of [-1,1]){
     box(blue,s*.1,.021,0,.013,.027,.411,.005);
     box(brass,s*.10,.035,0,.007,.002,.392,.001);
     box(blue,0,.022,s*.2,.201,.03,.015,.005);
     for(const j of [-1,1]){
       box(brass,j*.054,.022,s*.229,.011,.013,.067,.004);
       box(brass,j*.054,.045,s*half,.011,.058,.012,.004);
       add(new T.CylinderGeometry(.010,.010,.019,24).rotateZ(PI/2),brass,j*.052,handleY,s*half);
     }
     add(new T.CylinderGeometry(.013,.013,.088,32).rotateZ(PI/2),rubber,0,handleY,s*half);
     for(const j of [-1,1])add(new T.CylinderGeometry(.0134,.0134,.006,24).rotateZ(PI/2),s>0?honey:sea,.035*j,handleY,s*half);
   }
   for(const {z,r} of cups){
     cyl(dark,0,.019,z,r+.009,.004,48);
     add(ring(r+.007,.0018),z>0?honey:sea,0,.021,z);
   }
 });
 proxy(cloud,new T.BoxGeometry(.211,.019,.414),blue,false,true).position.y=.01;
 for(const s of [-1,1]){
   proxy(cloud,new T.BoxGeometry(.013,.019,.411),brass,false,true).position.set(.1*s,.028,0);
   proxy(cloud,new T.BoxGeometry(.20,.021,.014),brass,false,true).position.set(0,.028,s*.2);
   for(const j of [-1,1]){
     proxy(cloud,new T.BoxGeometry(.011,.011,.067),brass,false,true).position.set(j*.054,.022,s*.229);
     proxy(cloud,new T.BoxGeometry(.011,.053,.011),brass,false,true).position.set(j*.054,.046,s*half);
   }
   proxy(cloud,new T.CylinderGeometry(.013,.013,.111,16).rotateZ(PI/2),rubber,true).position.set(0,handleY,s*half);
 }
 const fields=cups.map(waves);
 const update=cups.map((cup,i)=>tumbler(solid,cloud,cup,fields[i]));
 const watch=V();
 return {full,simple,pieces,dual:true,watch,controller:(t,f)=>row(t,f,fields[1](t)),update(t){
   const {center,q}=poseAt(t);watch.copy(center);
   for(const g of [solid,cloud]){g.position.copy(center);g.quaternion.copy(q)}
   for(const f of update)f(t);
   full.updateMatrixWorld(true);
 }};
}
