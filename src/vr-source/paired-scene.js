import {simulations,simulation} from './factory.js';
import {createWorkspace} from './workspace.js';
import {makePlayer,sample} from './avatar.js';
import {dotShader,depthSurface,wire,dotScale} from './surface.js';

const appearanceEvent = 'iar:appearance';
let appearance = new URLSearchParams(location.search).get('view')==='solid'?'solid':'cloud';

// Both targets are projected from the same time on the current timeline.
function connect(w,h,avatar,tip,other){
 const svg=$('.demonstration-link');
 const grip=clamp(avatar.trigger,0,1);
 const r=Math.max(8,Math.min(w*(innerWidth<=760?.039:.025),h*.074))*(1.04-.13*grip)*(other?.79:1);
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 svg.classList.toggle('squeezed',grip>.6);
 svg.classList.toggle('dual-grip',!!other);
 function linkHand(target,hand,end){
   const a=(hand.x+1)*w*.5,b=(1-hand.y)*h*.5;
   const c=(end.x+1)*w*.5,d=(1-end.y)*h*.5;
   const mark=(el,x,y)=>{
     el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',r);
   };
   mark(target.querySelector('.hand-ring'),a,b);
   mark(target.querySelector('.tip-ring'),c,d);
   const link=target.querySelector('.motion-sync');
   const dx=c-a,dy=d-b,len=Math.hypot(dx,dy);
   const u=r/Math.max(1,len);
   link.setAttribute('d',len>2*r?'M '+(a+dx*u)+' '+(b+dy*u)+' L '+(c-dx*u)+' '+(d-dy*u):'');
 }
 linkHand(svg,avatar.point,tip);
 if(other)linkHand(svg.querySelector('.second-grip'),avatar.other,other);
}
function drawerFigure(){
 const mount=$('#drawer-operator');
 if(!mount)return;
 let render,puppet,previous;
 const canvas=$('.dual .twin canvas');
 const frameNow=()=>Number(canvas.dataset.frame||0);
 function applyMode(){
   mount.dataset.appearance=appearance;
   puppet?.setAppearance(appearance);
   previous=undefined;
   pose(frameNow())
 }
 mount.dataset.appearance=appearance;
 document.addEventListener(appearanceEvent,applyMode);
 function pose(frame){
  if(!render||!puppet||frame===previous)return;
  previous=frame;
  const width=mount.clientWidth,height=mount.clientHeight;
  if(!width||!height)return;
  if(render.domElement.clientWidth!==width||+mount.dataset.width!==width||+mount.dataset.height!==height){
    render.setSize(width,height,false);
    mount.dataset.width=width;mount.dataset.height=height;
  }
  const state=puppet.draw(render,window.controller[0],frame/30,width/height,.38,1.36,.98, true);
  mount.classList.toggle('press',state.trigger>.15);
  mount.querySelector('strong').textContent=Math.round(state.trigger*100)+'%';
  render.domElement.dataset.frame=String(frame);
 }
 new IntersectionObserver(([e],io)=>{
  if(!e.isIntersecting)return;
  io.disconnect();
  try{
    render=new T.WebGLRenderer({alpha:true,antialias:true});
    render.setPixelRatio(Math.min(devicePixelRatio,1.75));
    const env=new T.PMREMGenerator(render), room=new RoomEnvironment();
    puppet=makePlayer(env.fromScene(room,.04).texture);
    env.dispose();room.dispose();
    mount.prepend(render.domElement);
    puppet.setAppearance(appearance);
    const sync=()=>pose(frameNow());
    new MutationObserver(sync).observe(canvas,{attributeFilter:['data-frame']});
    new ResizeObserver(()=>{previous=-1;sync()}).observe(mount);
    sync();
  }catch(e){
    // No GPU: select the precise pose from a local atlas rendered with
    // the same point shader and the same 219 samples as this comparison.
    document.removeEventListener(appearanceEvent,applyMode);
    render?.domElement.remove();
    mount.dataset.appearance='cloud';
    const image=document.createElement('canvas'),atlas=new Image();
    image.width=256;image.height=200;
    const ctx=image.getContext('2d',{alpha:false});
    atlas.onload=()=>{
      mount.prepend(image);
      const draw=()=>{
        const frame=frameNow();
        const grip=sample(window.controller[0],frame/30)[24];
        ctx.drawImage(atlas,frame%14*256,Math.floor(frame/14)*200,256,200,0,0,256,200);
        image.dataset.frame=String(frame);
        mount.classList.toggle('press',grip>.15);
        mount.querySelector('strong').textContent=Math.round(grip*100)+'%';
      };
      new MutationObserver(draw).observe(canvas,{attributeFilter:['data-frame']});
      draw();
    };
    atlas.onerror=()=>{mount.closest('figure').hidden=true};
    atlas.src=root+'assets/figures/operator-frames.webp'
  }
 },{rootMargin:'160px'}).observe(mount)
}

import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
const $=s=>document.querySelector(s), V=(...args)=>new T.Vector3(...args), clamp=T.MathUtils.clamp;
const clipIds=[...simulations.map(s=>s.id),'bowl','book','stack','drawer','mug','groceries','cheese','wine'];
const labels=[...simulations.map(s=>s.label),'Move the bowl','Put away a book','Stack the bowls','Fill the drawer','Load the mug','Pack groceries','Pick up cheese','Store the wine'];
const indexOrder=[6,3,4,0,1,2,5,7];
const slugs=[...simulations.map(s=>'sim-'+s.id),...indexOrder.map(i=>window.IARData.replays.replays[i].file.replace('.viser',''))];
const root=document.body.dataset.root;
// The replay's world axes map the player's (x,y,z) to (−z,y,x).
// A common side view makes forward hand motion read left to right in every task.
const views=[...simulations.map(s=>s.view),
 [.49,.16, .03,.29,0,1.93,2.05],
 [.49,.16, .03,.31,0,1.96,2.03],
 [.57,.19, .04,.3,0,1.94,2.10],
 [.49,.18, .025,.305,.04,1.94,2.13],
 [.49,.19, .03,.31,-.08,1.97,2.16],
 [.49,.19, .035,.30,-.03,1.93,2.09],
 [.49,.18, .04,.30,-.03,1.95,2.09],
 [.49,.16, .013,.316,.06,1.94,2.05]
];
 const clips=new Map();
async function decode(id){
  if(!window.replays?.[id]) await new Promise((ok,err)=>{
    const src=document.createElement('script');src.onload=ok;src.onerror=err;src.src=`${root}media/${id}.js`;document.head.append(src);
  });
  const bytes=Uint8Array.from(atob(window.replays[id]),x=>x.charCodeAt(0));
  const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'');
  const mixer=new T.AnimationMixer(scene);
  mixer.clipAction(animations[0]).play();
  return {scene,mixer,duration:animations[0].duration};
}
function glowTexture(){
  const c=document.createElement("canvas");c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.4,'rgba(255,255,255,.6)');g.addColorStop(.75,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(c);
}
function surfacePoints(mesh,small){
  const sampler=new MeshSurfaceSampler(mesh).build();
  let seed=1519;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  sampler.setRandomGenerator(rand);
  const area=sampler.distribution.at(-1);
  const n=Math.floor(clamp(area*(small?64000:133000),small?400:850,small?13600:22500));
  const p=V(),normal=V(),pos=new Float32Array(n*3),norm=new Float32Array(n*3),seedArr=new Float32Array(n);
  for(let i=0;i<n;i++){
    sampler.sample(p,normal);
    p.toArray(pos,i*3);normal.toArray(norm,i*3);seedArr[i]=rand();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(norm,3));
  geo.setAttribute('weight',new T.BufferAttribute(seedArr,1));
  const hot=mesh.userData.hot||/bowl|book|mug|soup|cheese|prop_wine$|robot_(14|16)$/i.test(mesh.name);
  const mat=dotShader(hot,mesh.userData.dim?.28:mesh.userData.hot?1.6:1);
  const pts=new T.Points(geo,mat);pts.renderOrder=2;
  return pts;
}
function grid(scene,dark){
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 pt;
    void main(){
      vec2 uv=pt.xy*10.;vec2 d=abs(fract(uv-.5)-.5)/fwidth(uv);
      float line=1.-min(1.,min(d.x,d.y));
      float cross=(1.-min(1.,min(d.x,d.y)*.65))*(1.-smoothstep(1.,4.,max(d.x,d.y)));
      float radius=length(pt.xy*vec2(.87,1.));
      float a=(1.-smoothstep(.29,${dark?'1.04':'.77'},radius));
      gl_FragColor=${dark?'vec4(.19,.60,.98,(.21*line+.33*cross)*a)':'vec4(.28,.29,.27,(.125*line+.31*cross)*a)'};
    }`
  });
  const floor=new T.Mesh(new T.PlaneGeometry(3,3),shader);
  floor.rotation.x=-Math.PI/2;floor.position.y=-.004;floor.renderOrder=-5;
  scene.add(floor);return floor;
}
async function replay(reduced){
 const host=$('.renderer');
 let dark=new URLSearchParams(location.search).get('view')!=='solid';
 const R=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 R.shadowMap.enabled=!dark;R.shadowMap.type=T.VSMShadowMap;
 R.setClearColor(0,0);
 host.appendChild(R.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.025,16);
 const film=new T.Group();scene.add(film);
 const small=matchMedia('(max-width:760px)').matches;
 scene.add(new T.HemisphereLight(0xf5f9ff,0xffe4d3,.82));
 const light=new T.DirectionalLight(0xfff9ef,1.58);
 light.position.set(1.5,3,-1.5);light.castShadow=!dark;
 Object.assign(light.shadow.camera,{near:.5,far:7,left:-.95,right:.95,top:1,bottom:-1});
 light.shadow.mapSize.setScalar(small?512:1024);light.shadow.radius=small?7:14;light.shadow.blurSamples=8;light.shadow.bias=-.0003;light.shadow.normalBias=.0016;
 const rim=new T.DirectionalLight(0xdfedff,1.34);rim.position.set(-1,1,2);scene.add(light,rim);
 const pmrem=new T.PMREMGenerator(R),room=new RoomEnvironment();
 scene.environment=pmrem.fromScene(room,.04).texture;
 scene.environmentIntensity=.74;room.dispose();pmrem.dispose();
 const player=makePlayer(scene.environment);
 const frameReadout=$('.frame-readout');
 const shadow=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShadowMaterial({opacity:.17,color:0x362e29}));
 shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true;shadow.position.y=-.003;
 scene.add(shadow);
 const gridLight=grid(scene,false),gridDark=grid(scene,true);
 const soft=glowTexture();
 const standard=(color,roughness=.3,metalness=.13)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const chalk=standard(0xccd0d3,.32,.29),rubber=standard(0x23252a,.5,.18),steel=standard(0x74787c,.26,.82),accent=standard(0xff470f,.25,.17);
 const obsidian=standard(0x242729,.33,.36),sand=standard(0xa99477,.55,.04),satin=standard(0x7e8992,.44,.35),glass=standard(0xa0c6cf,.24,.02);
 glass.transparent=true;glass.opacity=.18;glass.depthWrite=false;
 const casework=standard(0x424548,.42,.16),ochre=standard(0xffb92e,.31,.1);
 const core=depthSurface(),cargo=new T.MeshBasicMaterial({color:0x2c421e,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:5}),faint=depthSurface(.46),edgeStyle=wire();
 let defYaw=dark?.53:Math.PI+.445,defPitch=dark?.24:.255;
 let yaw=defYaw,pitch=defPitch,targetYaw=yaw,targetPitch=pitch;
 let current,active=0,pending=0,playing=!reduced,variant=false,t=0,rate=1,dirty=true,enabled=true,drag;
 let width,height;
 const workspace=createWorkspace(root,()=>{dirty=true});
 function setup(clip){
   const {scene:model}=clip;
   const meshes=[];model.traverse(m=>{if(m.isMesh)meshes.push(m)});
   const points=[],contacts=[];
   for(const m of meshes){
     let part=m.name;
     const colored=/bowl|book|mug|soup|prop_wine$/i.test(part);
     const finish=colored?accent:part==='prop_cheese'?ochre:
       /basket|Drawer/.test(part)?sand:/Handle|wineLabel/.test(part)?steel:
       part==='prop_rackShelf'?glass:/rackFrame|wineCap|plate|tray|caddy|cabinet|door/.test(part)?obsidian:
       /rack/i.test(part)?satin:/microwave/.test(part)?casework:
       /robot_(8|14|16)$/.test(part)?rubber:/robot_(3|9)$/.test(part)?steel:chalk;
 m.material.dispose();m.material=finish;m.castShadow=true;m.receiveShadow=true;
     m.userData.finish=finish;
     if((part.startsWith('prop')&&!/Handle|Drawer|Label|Cap|Shelf/.test(part))||part==='robot_3'){
 m.geometry.computeBoundingBox();
       const bounds=m.geometry.boundingBox,dim=bounds.getSize(V());
       const base=part==='robot_3',radius=base?.44:Math.max(dim.x,dim.y,dim.z)*1.54;
       const contact=new T.Mesh(new T.PlaneGeometry(radius,radius),new T.MeshBasicMaterial({map:soft,color:0x2f271c,transparent:true,depthWrite:false}));
       contact.rotation.x=-Math.PI/2;contact.renderOrder=-2;
       contacts.push({m,contact,base,center:bounds.getCenter(V())});
     }
   }
   const foot=new T.Group();
   for(const [x,y,z] of model.userData.bases||[model.userData.base]){
     const h=Math.max(.013,y+.009);
     const disc=new T.Mesh(new T.CylinderGeometry(.122,.13,h,96),rubber);
     disc.position.set(x-.038,h/2-.004,z);disc.castShadow=true;disc.receiveShadow=true;foot.add(disc);
     const strip=new T.Mesh(new T.CylinderGeometry(.129,.13,.004,96),accent);
     strip.position.set(x-.038,.002,z);foot.add(strip);
   }
   const track=model.userData.path.map(a=>V(...a));
   const motion=new T.Group();
   {
     if(!clip.factory){
       const path=new T.CatmullRomCurve3(track);
       const trackGeo=new T.TubeGeometry(path,200,.0019,5,false);
       motion.add(new T.Mesh(trackGeo,new T.MeshBasicMaterial({color:0xcafa43,transparent:true,opacity:.72})));
     }
     const dot=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xd2fa4b,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
     dot.scale.setScalar(.078);motion.add(dot);clip.dot=dot;
   }
   if(clip.factory)meshes.push(...clip.factory.pieces);
   return Object.assign(clip,{points,contacts,meshes,foot,track,motion});
 }
 const modelLabel=$('.style-toggle span');
 function renderMode(){
   if(!current)return;
   if(dark&&!current.points.length)for(const m of current.meshes){
      if(m.name==='prop_rackShelf')continue;
      const pt=surfacePoints(m,small);m.add(pt);current.points.push(pt);
      if(m.name.startsWith('line_')){
        const edge=new T.LineSegments(new T.EdgesGeometry(m.geometry,35),
          new T.LineBasicMaterial({color:m.userData.hot?0xd7ff57:0x63bdff,transparent:true,opacity:m.userData.hot?.94:.4,depthWrite:false}));
        edge.renderOrder=3;
        m.add(edge);m.userData.cloudEdges=edge;
      }
   }
   for(const m of current.meshes){
     if(m.userData.cloudEdges)m.userData.cloudEdges.visible=dark;
     m.visible=!(dark&&m.name==='prop_rackShelf');
     m.material=dark?(m.userData.hot?cargo:m.userData.dim?faint:core):variant?edgeStyle:m.userData.finish;
     m.castShadow=!dark&&m.userData.finish!==glass;m.receiveShadow=!dark;
   }
   for(const p of current.points)p.visible=dark;
   for(const c of current.contacts)c.contact.visible=!dark;
   current.foot.visible=gridLight.visible=shadow.visible=!dark;
   gridDark.visible=current.motion.visible=dark;
   light.castShadow=R.shadowMap.enabled=!dark;
   modelLabel.textContent=dark?'Solid view':'Point cloud';
   const mode=$('.style-toggle'),wire=$('.wire');
   mode.setAttribute('aria-pressed',String(dark));mode.title=modelLabel.textContent;
   wire.setAttribute('aria-pressed',String(variant));wire.title=variant?'Solid view':'Wireframe';
   wire.setAttribute('aria-label',wire.title);
   document.body.classList.toggle('cloud-on',dark);
   const next=dark?'cloud':variant?'wire':'solid';
   host.dataset.appearance=next;
   player.setAppearance(next);
   if(next!==appearance){
     appearance=next;
     document.dispatchEvent(new Event(appearanceEvent))
   }
   dirty=true;
 }
 function resize(){
   width=host.clientWidth;height=host.clientHeight;
   R.setPixelRatio(Math.min(devicePixelRatio,small?1.6:1.85));R.setSize(width,height,false);
   cam.aspect=width/height;
   cam.setViewOffset(width,height,width*(innerWidth<=760?-.203:.039),-height*.008,width,height);
   cam.updateProjectionMatrix();dirty=true;
 }
 new ResizeObserver(resize).observe(host);resize();
 function place(){
   const frame=views[active];
   const focus=V(...frame.slice(2,5));
   let distance=innerWidth<=760?Math.max(frame[5]*.98,frame[6]/(cam.aspect*.53)):Math.max(frame[5],frame[6]/(cam.aspect*.423));
 // Back off slightly while orbiting so the nearer edge of the work surface remains visible.
   distance+=.23*Math.abs(Math.sin((yaw-defYaw)*.5))+.19*Math.max(0,Math.sin(pitch-defPitch));
   cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(focus);
   cam.lookAt(focus);
   for(const p of current.points)p.material.uniforms.scale.value=dotScale(R,height);
 }
 async function pick(i){
   const id=clipIds[i];pending=i;
   $('.scene-load').textContent='Loading 3D…';
   const sim=i<simulations.length;
   if(!clips.has(id)){
     const source=sim?decode('bowl').then(base=>simulation(base,i)):decode(id);
     clips.set(id,source.then(setup));
   }
   const data=await clips.get(id);
   if(i!==pending)return;
   current=data;active=i;
   const rows=data.rows??window.controller[indexOrder[i-simulations.length]];
   current.rows=rows;
   $('.robot-label').innerHTML='<i>02</i>'+(id==='tray'?'Robot arms':'Robot arm');
   $('.tracking-note').textContent=id==='tray'?'Simulated carry. Both angles are measured from level. Water tilt follows the nearer glass.':sim?'Simulated motion. Both rings light up on grip. Drag to rotate the robot.':'Recorded headset and controller motion. Body pose is estimated. Drag to rotate the robot.';
   $('.replay-tag').textContent=sim?'SIMULATION':'VR REPLAY';
   $('.recorded-data span').innerHTML='<i>04</i>'+(sim?'Simulated signals':'Training data ↗');
   if(sim)$('.recorded-data').removeAttribute('href');else $('.recorded-data').href='#datasets';
   $('.active-task').textContent=sim?'Task library ↗':'Task details ↗';
   $('#practice-disclosure').textContent=(id==='orange'||id==='handoff'||id==='tray')?'Simulated kitchen task. No training data is collected here.':id==='hockey'?'Simulated air hockey. No training data is collected here.':sim?'Practice with a simulated production line. No training data is collected here.':'Practice the grip timing of a recorded VR demonstration. No training data is collected here.';
   $('.scene-load').textContent='';
   [defYaw,defPitch]=views[i];
   reset();
   yaw=targetYaw;pitch=targetPitch;
   for(const e of document.querySelectorAll('[data-choose]'))e.setAttribute('aria-pressed',String(+e.dataset.choose===i));
   const strip=document.querySelector('.runs'),thumb=strip?.querySelector('[data-choose="'+i+'"]');
   if(thumb&&strip.scrollWidth>strip.clientWidth+1)strip.scrollTo({left:thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2,behavior:reduced?'instant':'smooth'});
   for(const a of document.querySelectorAll('.active-task')){
     a.href=root+'tasks/index.html'+(sim?'':'#task='+slugs[i]);
     if(a.closest('.chooser'))a.textContent=sim?'View task library →':'View task details →';
   }
   window.traceStart?.(rows,current.duration,id==='tray');
   const traceLink=document.querySelector('.aside-b .figlabel');
   if(traceLink)traceLink.href=root+'lab/index.html'+(sim?'':'#replay='+slugs[i]);
   film.clear();film.add(data.scene,data.foot,data.motion,...data.contacts.map(c=>c.contact));
   if(data.factory)film.add(data.factory.simple);
   $('.task-title span').textContent=labels[i];$('.task-title').setAttribute('aria-label',labels[i]+'. Choose a scene');$('.task-index').textContent=String(i+1).padStart(2,'0');
   $('.total').textContent=data.duration.toFixed(2);const pose={tray:.414,orange:.247,handoff:.224,hockey:.285,pack:.24,'stack-crates':.48,bowl:.61};
   t=data.duration*(pose[id]??.40);
   renderMode();host.dataset.clip=id;dirty=true;
   workspace.select(current,id,rows,labels[i]);
 }
 host.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    host.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:targetYaw,b:targetPitch};
 });
 host.addEventListener('pointermove',e=>{
    if(!drag)return;
    targetYaw=drag.a-(e.clientX-drag.x)*5/width;
    targetPitch=clamp(drag.b+(e.clientY-drag.y)*2/height,.06,1.45);
 });
 host.addEventListener('lostpointercapture',()=>drag=null);
 function reset(){targetYaw=defYaw;targetPitch=defPitch}
 host.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='Home')return reset();
   targetYaw+=(e.key==='ArrowLeft'?.22:e.key==='ArrowRight'?-.22:0);
   targetPitch=clamp(targetPitch+(e.key==='ArrowDown'?-.12:e.key==='ArrowUp'?.12:0),.06,1.45);
 };
 $('.reset').onclick=reset;
 $('.style-toggle').onclick=()=>{dark=!dark;variant=false;renderMode()};
 $('.wire').onclick=()=>{variant=!variant;dark=false;renderMode()};
 const chooser=$('.chooser');
 $('.task-title').onclick=()=>chooser.showModal();
 $('.close-list').onclick=()=>chooser.close();
 chooser.onclick=e=>{if(e.target===chooser)chooser.close()};
 const load=i=>pick(i).catch(err=>{
   clips.delete(clipIds[i]);console.warn(err);
   $('.scene-load').textContent='Replay unavailable. Try another task.';
 });
 $('.prev').onclick=()=>load((pending+clipIds.length-1)%clipIds.length);
 $('.next').onclick=()=>load((pending+1)%clipIds.length);
 document.querySelectorAll('[data-choose]').forEach(btn=>btn.onclick=()=>{
   if(chooser.open)chooser.close();
   load(+btn.dataset.choose);
   if(!btn.closest('.runs'))window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
 });
 function setPlay(on){
   playing=on;$('.transport').classList.toggle('paused',!on);
   $('.transport').setAttribute('aria-label',on?'Pause replay':'Play replay');
 }
 $('.transport').onclick=()=>setPlay(!playing);setPlay(playing);
 $('.speed').onclick=()=>{rate=rate===.5?1:rate===1?.25:.5;$('.speed').textContent=rate+'×'};
 const scrub=$('.scrub'),now=$('.now');
 scrub.oninput=()=>{if(!current)return;setPlay(false);t=current.duration*(scrub.value/1000);dirty=true};
 const hashIndex=()=>slugs.indexOf(new URLSearchParams(location.hash.slice(1)).get('replay'));
 window.addEventListener('hashchange',()=>{if(hashIndex()>=0){load(hashIndex());window.scrollTo(0,0)}});
 await pick(Math.max(0,hashIndex()));
 let last=0;
 new IntersectionObserver(a=>{enabled=a[0].isIntersecting;dirty=true}).observe(host);
 function draw(ts){
   requestAnimationFrame(draw);
   const dt=Math.min((ts-last)/1000,.06);last=ts;
   if(!current||document.hidden)return;
   if(workspace.opened){workspace.tick(dt);return}
   if(!enabled||$('dialog[open]'))return;
   const move=Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)>.00015;
   if(!dirty&&!playing&&!move)return;
   if(playing)t=(t+dt*rate)%current.duration;
   const damp=1-Math.exp(-dt*15);
   yaw+=(targetYaw-yaw)*damp;pitch+=(targetPitch-pitch)*damp;
   current.mixer.setTime(Math.min(t,current.duration-.00001));
   current.scene.updateMatrixWorld(true);
   for(const {m,contact,base,center} of current.contacts){
     const pt=m.localToWorld(center.clone());contact.position.set(pt.x,-.001,pt.z);
     contact.material.opacity=base?.59:clamp(.55-pt.y*2.65,.03,.51);
   }
   if(current.dot){
     const path=current.track,i=Math.min(t*current.scene.userData.hz,path.length-1),k=Math.floor(i);
     if(current.factory)current.dot.position.copy(current.factory.tip);
     else current.dot.position.copy(path[k]).lerp(path[Math.min(k+1,path.length-1)],i-k);
   }
   place();R.render(scene,cam);
   R.autoClear=false;
   R.clearDepth();
   const avatar=player.draw(R,current.rows,t,width/height,innerWidth<=760?.186:.123,1.36,innerWidth<=760?1:.965);
   R.autoClear=true;
   connect(width,height,avatar,current.dot.position.clone().project(cam),current.factory?.other?.clone().project(cam));
   const hz=current.scene.userData.hz;
   const count=current.track.length;
   frameReadout.textContent=String(Math.min(count,1+Math.floor(t*hz))).padStart(2,'0')+' / '+count;
   dirty=false;
   workspace.paint();
   window.traceAt?.(t,current.factory?avatar.sample:null);
   now.textContent=t.toFixed(2);scrub.value=Math.round(t/current.duration*1000);
   scrub.style.setProperty('--progress',(t/current.duration*100)+'%');
   scrub.setAttribute('aria-valuetext',now.textContent+' seconds');
 }
 requestAnimationFrame(draw);
}
drawerFigure();
export {replay};
