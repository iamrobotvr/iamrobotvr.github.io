import {trayMotion,twinRig,makeTray} from './tray.js';
import {fruit,handoff,makeKitchen} from './kitchen.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {hockey,makeRink} from './air-hockey.js';
import {createRig} from './industrial-ik.js';

export const simulations=[
 {id:'orange',label:'Catch the orange',scene:fruit,view:[.52,.306,.056,.271,0,2.055,2.28]},
 {id:'pack',label:'Fill a moving tray',duration:8,view:[.49,.24,.015,.27,0,1.96,2.18]},
 {id:'stack-crates',label:'Stack crates',duration:5,view:[.51,.25,.015,.27,0,1.96,2.18]},
 {id:'handoff',label:'Take the bottle',scene:handoff,view:[.49,.246,.061,.292,0,2.04,2.28]},
 {id:'hockey',label:'Air hockey',scene:hockey,view:[.405,.325,.112,.272,-.034,2.08,2.23]},
 {id:"tray",label:"Carry two glasses",scene:trayMotion,view:[.68,.224,-.012,.262,0,2.21,2.5]}
];
const V=(...p)=>new T.Vector3(...p);
const sat=x=>Math.min(1,Math.max(0,x));
const ease=(a,b,t)=>{const v=sat((t-a)/(b-a));return v*v*v*(10+v*(6*v-15))};
const lerp=(a,b,u)=>a+(b-a)*u;
const period=(t,d)=>t-d*Math.floor(t/d);
const closeAt=.28,openAt=.715;
const sizes=[null,[.059,.098,.059],[.085,.056,.065]];
const TAU=2*Math.PI;
function motion(which){
 const pack=which===1,stack=which===2;
 const duration=simulations[which].duration,cycles=pack?2:1,step=duration/cycles;
 const [,height,depth]=sizes[which];
 const lift=height-.015,dx=stack?.31:.303,sx=.085;
 const turn=u=>TAU/3*(ease(-.18,.19,u)-1+ease(.82,1.19,u));
 const cruise=u=>.83-.87*ease(.004,.24,u)-.072*(u-.5);
 const centerZ=u=>cruise(u)-.84*ease(.875,.994,u);
 function from(u){
  if(stack){const a=turn(u);return V(.043+.082*Math.cos(a),.024+lift,.084-.082*Math.sin(a))}
  return V(sx,lift,.092-.832*(u-closeAt));
 }
 function to(u,i,tool=false){
  // Stay at transfer speed as the fingers retract. Only the loaded tray
  // accelerates out of the workcell once the second can has been released.
  if(pack)return V(dx,.014+lift,(tool?cruise:centerZ)((i+u)/2)+(i?.067:-.067));
  return V(dx,lift+.056,-.093-.96*(u-openAt));
 }
 function path(t){
  const i=Math.min(cycles-1,Math.floor(t/step)),u=(t-i*step)/step;
  const idle=V(.16,.237,.127);
  // Follow the moving surface before closing and after release. Blend positions
  // only above the rails, so the load has zero slip at contact.
  const src=from(u),dst=to(u,i,true);
  const grab=ease(.046,.229,u),drop=ease(.785,.999,u);
  const depart=ease(closeAt,.436,u),land=ease(.558,openAt,u);
  const travel=ease(.35,.64,u);
  const tip=idle.clone().lerp(src,grab).lerp(dst,travel).lerp(idle,drop);
  tip.y=lerp(lerp(idle.y,src.y,ease(.09,.246,u)),.252,depart);
  tip.y=lerp(lerp(tip.y,dst.y,land),idle.y,pack?ease(.739,.864,u):ease(.747,.91,u));
  const grip=ease(.239,closeAt,u)*(1-ease(openAt,.755,u));
  return {i,u,tip,grip,aperture:lerp(.079,depth,grip)};
 }
 function parcel(t,j){
  const u=t/step-j;
  if(u<closeAt)return from(u);
  if(u>=openAt)return to(u,j);
  return path(t).tip;
 }
 return {duration,step,cycles,sx,dx,height,lift,depth,turn,centerZ,path,parcel};
}
// Controller samples are synthesized only for the illustrative tasks.
// The same grip signal drives both fingers, the chart, the rings and practice.
function controllerAt(t,{tip,grip},playing=false){
 const x=.15+.59*(tip.z-.01),y=1.176+.79*(tip.y-.064),z=-.372-.66*(tip.x-.177);
 const look=new T.Quaternion().setFromEuler(new T.Euler(-.125+.26*(tip.y-.12),-.065-.42*tip.z,.023,'YXZ'));
 const wrist=new T.Quaternion().setFromEuler(new T.Euler(.69-.42*(tip.y-.11),.24+.35*tip.z,-.188,'YXZ'));
 return [t,.006+.022*tip.z,1.598+.018*(tip.y-.14),-.008-.048*(tip.x-.155),...look.toArray(),
  -.062,playing?1.075:1.111,playing?-.163:-.207,.35,-.075,.295,.884,x,y,z,...wrist.toArray(),0,0,grip,grip];
}

// Each material batch is one draw call. The small dots in the paired view
// use simpler surfaces sharing the exact same world transforms.
function equipment(which,m){
 const full=new T.Group(),simple=new T.Group(),pieces=[],tickers=[];
 const pack=which===1,stack=which===2;
 const mat=(color,roughness=.45,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const dark=mat(0x162638),black=mat(0x0c151d),navy=mat(0x244359),alloy=mat(0x9ab3c0,.32,.62),
  orange=mat(0xff5a0e,.31),yellow=mat(0xffb31a),teal=mat(0x0098bb),blue=mat(0x1657b6),
  chalk=mat(0xe9f0ed),
  mint=new T.MeshBasicMaterial({color:0xcfff48}),ice=new T.MeshBasicMaterial({color:0xa7f4ff});
 function batch(parent,parts){
  const bags=new Map();
  const add=(g,c,x,y,z,angle=0)=>{
   if(angle)g.rotateY(angle);
   g.translate(x,y,z);if(g.index)g=g.toNonIndexed();
   if(!bags.has(c))bags.set(c,[]);
   bags.get(c).push(g);
  };
  const rect=(c,x,y,z,w,h,d,r=0,a=0)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,a);
  const cyl=(c,x,y,z,r,h,n=32)=>add(new T.CylinderGeometry(r,r,h,n),c,x,y,z);
  parts(rect,cyl,add);
  for(const [material,geos] of bags){
    const mesh=new T.Mesh(geos.length===1?geos[0]:mergeGeometries(geos),material);
    mesh.receiveShadow=true;mesh.castShadow=true;parent.add(mesh);
  }
 }
 function proxy(parent,g,color,hot=false,dim=false){
  const proxy=new T.Mesh(g,color);
  proxy.name='line_'+pieces.length;
  proxy.userData={finish:color,hot,dim};
  proxy.castShadow=proxy.receiveShadow=true;
  parent.add(proxy);pieces.push(proxy);return proxy;
 }
 function item(make){
   const a=new T.Group(),b=new T.Group();
   full.add(a);simple.add(b);
   make(a,b);
   return {a,b,set(pos,rot=0,opacity=1){
     a.position.copy(pos);b.position.copy(pos);
     a.rotation.y=b.rotation.y=rot;
     a.visible=opacity>.005;b.visible=a.visible&&Math.abs(pos.z)<.36;
     a.scale.setScalar(Math.max(.001,opacity));b.scale.copy(a.scale);
   }};
 }
 if(m===trayMotion)return makeTray({full,simple,mat,proxy,batch,pieces});
 if(m===fruit||m===handoff)return makeKitchen({full,simple,mat,proxy,batch,pieces},m);
 if(m===hockey)return makeRink({full,simple,mat,proxy,batch,pieces});
 const paintStrip=(rect,x,y,z,length,angle=0)=>{
   rect(yellow,x,y,z,.017,.001,length);
   for(let i=-length*.5+.012;i<length*.5;i+=.022)rect(black,x,y+.0006,z+i,.018,.0009,.010,0,-.5);
 };
 // A factory workcell: structural beams and recessed lights, with a raised
 // backstop well behind the real robot's workspace.
 batch(full,(r,c)=>{
   r(black,0,-.21,0,3,.08,3);
   r(navy,-.15,-.129,0,1.28,.09,2);
   r(alloy,.49,-.093,0,.009,.012,2);
   r(yellow,.494,-.11,0,.008,.01,2);
   for(let j=-5;j<=5;j++)r(dark,.86,-.166,j*.2,.762,.009,.198);
   r(dark,.15,.12,-.95,2,.78,.11);
   for(let i=-4;i<=4;i++){
    r(navy,i*.195,.13,-.884,.182,.67,.04);
    r(ice,i*.195,.185,-.862,.161,.009,.005);
    r(black,i*.195,.104,-.862,.141,.073,.005);
   }
   r(dark,-.378,-.044,0,.245,.104,.27,.012);
   r(alloy,-.378,.006,0,.235,.012,.26,.005);
   r(orange,-.378,-.004,0,.239,.007,.264);
   for(let i=-8;i<=8;i++){
     r(i%2?navy:dark,-.72,.1,i*.147,.015,.6,.144);
     r(alloy,-.703,.134,i*.147,.019,.027,.14);
     r(ice,-.691,.135,i*.147,.003,.009,.135);
     r(navy,-.13,-.079,i*.12,1.25,.012,.118);
   }
   r(dark,-.149,-.046,0,.153,.058,1.6,.007);
   for(const z of [-.31,.29]){
     r(alloy,-.12,-.011,z,.043,.019,.17,.003);
     for(let j=-3;j<=3;j++)r(black,-.12,.001,z+j*.02,.029,.008,.008);
   }
 });
 function belt(x,speed,span){
  const hw=span/2,edge=hw+.012;
  batch(full,(r,c)=>{
   r(dark,x,-.053,0,span+.043,.082,1.63,.012);
   r(black,x,-.009,0,span,.017,1.64);
   for(const k of [-1,1]){
    r(alloy,x+k*edge,-.022,0,.023,.053,1.64,.004);
    r(dark,x+k*edge,.004,0,.012,.002,1.64);
    r(yellow,x+k*(hw+.023),-.009,0,.003,.012,1.62);
    for(let i=-7;i<=7;i++){
     c(alloy,x+k*edge,.006,i*.113,.004,.003,8);
     r(i%2===0?alloy:navy,x+k*(hw+.023),-.041,i*.113,.008,.041,.071,.003);
    }
   }
   for(let i=-2;i<=2;i++)paintStrip(r,x+edge,.006,i*.31,.126);
  });
  // Continuous conveyor surface and direction chevrons.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#253547';g.fillRect(0,0,512,512);
  for(let n=0;n<512;n+=8){
    g.fillStyle='#364757';g.fillRect(0,n,512,3);
    g.fillStyle='#21303f';g.fillRect(n,0,1,512);
  }
  g.fillStyle='#0f1c2c';g.fillRect(0,0,512,10);
  for(const xx of [12,486]){
    g.fillStyle='#dbebea';g.fillRect(xx,99,12,116);
    g.fillStyle='#ed9e20';g.fillRect(xx,228,12,100);
  }
  g.strokeStyle='#668398';g.lineWidth=10;
  for(const y of [235,290]){
    g.beginPath();g.moveTo(170,y+27);g.lineTo(256,y-13);g.lineTo(342,y+27);g.stroke();
  }
  const pitch=Math.abs(speed(m.duration)-speed(0))/(pack?12:7);
  const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.colorSpace=T.SRGBColorSpace; texture.anisotropy=4;texture.repeat.set(1,1.64/pitch);
  const surface=new T.Mesh(new T.PlaneGeometry(span,1.64),new T.MeshStandardMaterial({map:texture,roughness:.65}));
  surface.rotation.x=-Math.PI/2;surface.position.x=x;surface.receiveShadow=true;full.add(surface);
  const bed=proxy(simple,new T.BoxGeometry(span,.035,.69),dark,false,true);
  bed.position.set(x,-.019,0);
  for(const k of [-1,1]){
    const rail=proxy(simple,new T.BoxGeometry(.009,.018,.694),alloy,false,true);
    rail.position.set(x+k*edge,-.006,0);
  }
  const runners=new T.Group();simple.add(runners);
  const intervals=[];
  for(let i=0;i<Math.floor(.69/pitch);i++)intervals.push(new T.BoxGeometry(span-.01,.0018,.004).translate(0,0,pitch*i));
  const marks=proxy(runners,mergeGeometries(intervals),alloy,false,true);
  tickers.push(t=>{
    const s=speed(t);
    texture.offset.y=s/pitch;
    marks.position.set(x,.001,-.345+period(s,pitch));
  });
 }
 if(!stack)belt(m.sx,t=>-.832*t/m.step,.148);
 belt(m.dx,pack?t=>m.centerZ(t/m.duration):t=>-.96*t/m.step,.172);
 if(stack){
   const drum=item((hi,lo)=>{
    batch(hi,(r,c)=>{
      c(black,0,-.038,0,.15,.08,64);c(yellow,0,-.002,0,.147,.009,64);
      c(alloy,0,.005,0,.145,.01,64);c(dark,0,.012,0,.136,.006,64);
      c(orange,0,.019,0,.036,.01);
      for(let i=0;i<3;i++){
        const a=i*TAU/3;
        c(navy,.082*Math.cos(a),.019,-.082*Math.sin(a),.055,.01);
        c(mint,.14*Math.cos(a),.013,-.14*Math.sin(a),.005,.006,10);
      }
    });
    proxy(lo,new T.CylinderGeometry(.148,.148,.057,40),dark,false,true).position.y=-.005;
   });
   tickers.push(t=>drum.set(V(.043,0,.084),m.turn(t/m.duration)));
 }
 // Thin side scanner with a status light, outside the gripper's swept area.
 batch(full,(r,c)=>{
   const x=stack?-.128:-.031;
   for(const z of [-.332,.35]){
    r(navy,x,.024,z,.037,.175,.038,.004);
    r(dark,x,.119,z,.065,.071,.059,.008);
    r(orange,x,.143,z,.068,.01,.061);
    r(mint,x+.033,.119,z,.003,.009,.038);
    r(black,x,.118,z+.03,.042,.041,.004);
    r(ice,x,.118,z+.034,.022,.017,.004);
   }
 });
 function load(kind,tone,hot){
   return item((hi,lo)=>{
    const [w,h,d]=sizes[kind];
    batch(hi,(r,c)=>{
     if(kind===1){
       c(tone,0,h*.5,0,d*.5,h-.009);
       c(chalk,0,.054,0,d*.506,.039);c(tone,0,.054,0,d*.511,.014);
       c(alloy,0,h-.003,0,d*.5,.005);c(alloy,0,.003,0,d*.5,.006);
       c(black,0,h,0,.009,.002);
     }else{
       r(tone,0,h*.5,0,w,h,d,.006);
       for(const y of [.005,h-.005])r(tone,0,y,0,w+.004,.009,d+.002,.002);
       r(black,0,h*.65,d*.5,.036,.012,.002,.001);
       r(chalk,w*.5,h*.505,0,.002,.018,.033);
       for(let j=-2;j<=2;j++)r(dark,0,h,j*.011,w*.85,.002,.003);
     }
    });
    proxy(lo,kind===1?new T.CylinderGeometry(d*.5,d*.5,h,20):new T.BoxGeometry(w,h,d),tone,hot,!hot).position.y=h/2;
   });
 }
 function place(obj,p,hot=false){
   const f=1-ease(.647,.774,Math.abs(p.z));
   obj.set(p,0,f);
   const scale=1-ease(hot?.292:.26,.354,Math.abs(p.z));
   obj.b.visible=obj.b.visible&&scale>.002;
   obj.b.scale.multiplyScalar(Math.max(.001,scale));
 }
 for(let j=0;j<m.cycles;j++){
   const object=load(which,pack?(j?orange:teal):blue,true);
   tickers.push(t=>{const pt=m.parcel(t,j);pt.y-=m.lift;place(object,pt,true)});
 }
 if(!stack){
   const n=2;
   for(let i=-6;i<=m.cycles*n+4;i++){
     const incoming=i%n===0;
     if(incoming&&i<m.cycles*n)continue;
     const tone=incoming?(i===m.cycles*n?teal:orange):blue;
     const parcel=load(which,tone,false);
     tickers.push(t=>{
       const z=.092-.832*(t/m.step-i/n-closeAt);
       place(parcel,V(m.sx,0,z));
     });
   }
 }else{
   // Next crate slides out of the feed housing onto the vacant turntable pad.
   batch(full,(r,c)=>{
     r(alloy,-.23,.012,.155,.278,.018,.105,.004);
     for(let i=0;i<8;i++)r(dark,-.10-i*.017,.022,.155,.009,.004,.094,.001);
     r(navy,-.31,.053,.155,.166,.16,.151,.01);
     r(black,-.225,.061,.155,.006,.085,.112,.001);
     r(yellow,-.224,.115,.155,.008,.008,.125,.002);
     r(ice,-.277,.135,.155,.018,.002,.095);
   });
   const reserve=load(2,blue,false);
   tickers.push(t=>{
     const u=t/m.duration;
     const angle=m.turn(u)-TAU/3;
     const feed=ease(.235,.665,u);
     reserve.set(V(.043+.082*Math.cos(angle)-.285*(1-feed),.024,.084-.082*Math.sin(angle)));
     reserve.b.visible=feed>.05;
     reserve.b.scale.setScalar(Math.max(.001,ease(.05,.35,feed)));
   });
 }
 if(pack){
   const tray=item((hi,lo)=>{
     batch(hi,(r,c)=>{
       r(orange,0,.006,0,.137,.014,.262,.004);
       for(const x of [-.065,.065])r(orange,x,.024,0,.008,.036,.262,.003);
       for(const z of [-.126,0,.126])r(orange,0,.022,z,.13,.031,.008,.002);
       for(const z of [-.067,.067])c(navy,0,.013,z,.048,.002);
     });
     proxy(lo,new T.BoxGeometry(.14,.018,.262),orange).position.y=.009;
   });
   tickers.push(t=>place(tray,V(m.dx,0,m.centerZ(t/m.duration))));
 }else{
   const step=.96;
   for(let j=-4;j<=5;j++){
     const z=t=>-.093-step*(t/m.duration-openAt-j/2);
     const base=load(2,yellow,false);
     tickers.push(t=>place(base,V(m.dx,0,z(t))));
     if(j===0||j>0&&j%2===0)continue;
     const outgoing=load(which,blue,false);
     tickers.push(t=>place(outgoing,V(m.dx,.056,z(t))));
   }
 }
 return {full,simple,pieces,update(t){for(const tick of tickers)tick(t);full.updateMatrixWorld(true)}};
}

export function simulation(source,which){
 let model=source.scene;
 // Only borrow geometry and the neutral mounting pose. No measured episode
 // is overwritten, retimed or exported as part of the simulations.
 const other=[];
 model.traverse(m=>{if(m.isMesh&&!m.name.startsWith('robot_'))other.push(m)});
 for(const mesh of other)mesh.removeFromParent();
 model.updateMatrixWorld(true);
 const m=simulations[which].scene??motion(which),factory=equipment(which,m);
 const pair=factory.dual?twinRig(model):null;
 const pose=pair?pair.pose:createRig(model);
 if(pair)model=pair.scene;
 const hz=20,count=Math.round(hz*m.duration);
 const rows=[],path=[];
 for(let i=0;i<=count;i++){
   const seconds=i/hz,frame=m.path(seconds);
   rows.push(pair?factory.controller(seconds,frame):controllerAt(seconds,frame,!!simulations[which].scene));
   if(i<count)path.push(frame.tip.toArray());
 }
 model.userData={hz,path,base:model.userData.base,bases:model.userData.bases};
 const mixer={setTime(t){
   const frame=m.path(t);
   if(pair){pose(frame);factory.other=frame.other}
   else pose(frame.tip,frame.aperture);
   factory.tip=frame.tip;factory.update(t);
 }};
 mixer.setTime(0);
 return {scene:model,mixer,duration:m.duration,factory,rows};
}
