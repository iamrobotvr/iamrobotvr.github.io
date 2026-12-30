import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s);
const rooms=new Map();
function loadGeometry(root,id){
 if(window.vrRooms?.[id])return Promise.resolve(window.vrRooms[id]);
 if(!rooms.has(id))rooms.set(id,new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=root+'media/rooms/'+id+'.js';
   script.onload=()=>resolve(window.vrRooms[id]);
   script.onerror=()=>{rooms.delete(id);reject(new Error('Workspace geometry unavailable'))};
   document.head.append(script);
 }));
 return rooms.get(id);
}
function decode(s,type){return new type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)}
function geometry(coords,tris){
 const g=new T.BufferGeometry();
 const p=Float32Array.from(decode(coords,Int16Array),x=>x*.002);
 g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setIndex(new T.BufferAttribute(decode(tris,Uint16Array),1));
 g.computeVertexNormals();
 const uv=new Float32Array(p.length*2/3);
 for(let i=0,j=0;i<p.length;i+=3){
   uv[j++]=p[i]*1.25;uv[j++]=p[i+2]*1.25+p[i+1];
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 return g;
}
function oak(){
 const c=document.createElement('canvas');c.width=1024;c.height=1024;
 const ctx=c.getContext('2d');let seed=37;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 ctx.fillStyle='#cea272';ctx.fillRect(0,0,1024,1024);
 for(let i=0;i<8;i++){
  ctx.fillStyle='rgba(101,47,10,'+(.02+.095*rnd())+')';ctx.fillRect(0,i*128,1024,128);
  ctx.fillStyle='#86552742';ctx.fillRect(0,i*128,1024,1);
 }
 for(let n=0;n<3400;n++){
  const x=rnd()*1340-420,y=rnd()*1024;
  ctx.strokeStyle=n%2?'#74421c21':'#fff7cf39';ctx.lineWidth=.2+1.15*rnd();
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+170,y+7*rnd(),x+100+530*rnd(),y);ctx.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 return tex;
}
function buildSpace(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.012,9);
 const R=new T.WebGLRenderer({antialias:true,alpha:false});
 const canvas=R.domElement;
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const studio=new RoomEnvironment(),baker=new T.PMREMGenerator(R);
 scene.environment=baker.fromScene(studio,.032).texture;
 studio.dispose();baker.dispose();scene.environmentIntensity=.38;
 scene.background=new T.Color(0xacc8d4);
 const sun=new T.DirectionalLight(0xfff5ea,1.86);sun.position.set(1.18,2.1,-.72);
 sun.shadow.mapSize.setScalar(1024);
 Object.assign(sun.shadow.camera,{near:.2,far:5,left:-.94,right:.94,top:.89,bottom:-.89});
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.0013;sun.castShadow=true;
 scene.add(new T.HemisphereLight(0xe0eeff,0xffdcc1,.97),sun);
 const paint=(color,roughness=.52,metalness=.035)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const dark=paint(0x253543,.54,.24),steel=paint(0x8997a4,.35,.78),white=paint(0xdfe8f1,.25,.12);
 const honey=paint(0xd49a55),maple=paint(0xe6b883),indigo=paint(0x396c91),slate=paint(0x455968),teal=paint(0x2b9490);
 const oakTop=paint(0xdcd7cf,.67,0);oakTop.map=oak();
 const tomato=paint(0xef4e17,.23,.1),egg=paint(0xffbc28),pearl=paint(0xc3d3e2,.21,.1);
 const back=new T.Group();scene.add(back);
 function box(parent,x,y,z,w,h,d,mat){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);
   o.receiveShadow=true;parent.add(o);return o;
 }
 // Surroundings are illustrative. Work surfaces and objects use the replay's coordinate frame.
 box(back,0,-.94,0,6,.08,6,slate);
 box(back,0,.4,1.86,4,2.8,.12,paint(0x9ebcc3));
 box(back,1.65,.2,0,.1,3,4,slate);
 box(back,-1.55,.2,0,.1,3,4,slate);
 for(let i=-3;i<=3;i++){
    const x=i*.46;
    box(back,x,-.42,1.49,.45,.96,.61,i%3?slate:indigo);
    box(back,x+.14,-.035,1.166,.085,.012,.023,steel);
    box(back,x,.74,1.75,.42,.95,.008,new T.MeshBasicMaterial({color:0xe6fbff}));
 }
 box(back,0,.094,1.46,3.2,.065,.71,pearl);
 box(back,0,.226,1.68,3.2,.035,.22,white);
 const group=new T.Group();scene.add(group);
 let factory,watch;
 let copies=[],setting,oldW,oldH;
 function target(part){
   if(/bowl|book|mug|soup|prop_wine$/i.test(part))return tomato;
   if(/cheese/.test(part))return egg;
   if(/plate|tray/.test(part))return pearl;
   if(/Drawer|basket/.test(part))return maple;
   if(/cabinet|rackShelf/.test(part))return honey;
   if(/rackFrame|wineCap|robot_(8|14|16)$|door/.test(part))return dark;
   if(/caddy|microwave/.test(part))return indigo;
   if(/robot_(3|9)$|Handle|rack/.test(part))return steel;
   return white;
 }
 function context(id,key){
   const [k,m]=key.split('_').map(Number);
   if(k===1||k===3)return oakTop;
   if(k===22&&id!=='cheese')return slate;
   if(k>=28&&k<=32)return m?steel:k===28||id==='bowl'&&k===29?honey:maple;
   if(k>=34&&k<=37)return k===37&&id==='drawer'?honey:k>=36?steel:dark;
   return [indigo,teal,slate,honey,indigo][k%5];
 }
 function set(clip,id,decor){
   for(const o of group.children)if(!o.userData.shared)o.geometry.dispose();
   group.clear();
   if(factory)scene.remove(factory);
   factory=clip.factory?.full;watch=clip.factory?.watch;
   back.visible=!factory;
   scene.background.set(factory?0x132334:0xacc8d4);
   if(factory)scene.add(factory);
   copies=clip.meshes.filter(src=>!src.name.startsWith('line_')).map(src=>{
     const twin=new T.Mesh(src.geometry,target(src.name));twin.userData.shared=true;
     twin.matrixAutoUpdate=false;twin.castShadow=twin.receiveShadow=true;
     group.add(twin);return {src,twin};
   });
   for(const [key,coords,faces] of decor){
     const g=geometry(coords,faces),mat=context(id,key);
     const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
     group.add(m);
   }
   if(id==='cheese')box(group,.12,-.035,0,1.35,.06,1.25,oakTop);
   setting=id==='tray'?[.81,.352,.211,.0,.115,0,36.8]:
    id==='orange'?[.736,.504,.538,.088,.076,.024,44]:
    id==='handoff'?[.794,.433,.382,.164,.166,.026,42]:
    id==='hockey'?[.90,.70,.35,.236,.066,-.067,44]:factory?[.755,.533,.575,.17,.104,.016,42]:({
     bowl:       [.833,.477,-.51, .237,.115,-.045, 44],
     book:       [.69,.48,-.51, .23,.134,.073, 43],
     stack:      [.82,.55,-.40, .21,.095,-.03, 44],
     drawer:     [.62,.57,-.68, .237,.121,.03, 42],
     mug:        [.83,.49,.265, .13,.137,-.091, 49],
     groceries:  [.75,.55,-.49, .204,.113,-.04, 43],
     cheese:     [.84,.55,-.56, .25,.10,-.07, 43],
     wine:       [.712,.479,-.515, .203,.197,.109, 44]
   })[id];
 }
 function render(){
   if(!setting)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(w<1||h<1)return;
   if(w!==oldW||h!==oldH){
      oldW=w;oldH=h;R.setPixelRatio(Math.min(devicePixelRatio,1.65));R.setSize(w,h,false);
   }
   camera.aspect=w/h;
   const [x,y,z,a,b,c,fov]=setting;
   camera.fov=fov*Math.max(1,(watch?1.42:1.34)/camera.aspect);
   camera.position.set(x,y,z);
   if(watch){
     camera.position.addScaledVector(watch,.54);
     camera.lookAt(.85*watch.x,b+.75*watch.y,.70*watch.z);
   }else camera.lookAt(a,b,c);
   camera.updateProjectionMatrix();
   for(const {src,twin} of copies){
      twin.matrix.copy(src.matrixWorld);twin.matrixWorldNeedsUpdate=true;
   }
   R.render(scene,camera);
 }
 return {canvas,set,render,project:v=>v.project(camera)};
}

export function createWorkspace(root,invalidate){
 const open=$('.workspace-open'),preview=$('.room-preview'),dialog=$('#training-room');
 const grip=$('.practice-grip'),cue=$('.practice-cue'),bar=$('.room-ruler div');
 const marker=$('.grip-marker'),otherMarker=$('.grip-marker.second-grip');
 let space,clip,edges,phase,idx,time,pressed,word,redraw,serial=0;
 const instructions={
   reach:['Watch the gripper approach the object.','Get ready'],
   grip:['Press and hold to close the gripper.','Hold to grip'],
   carry:['Keep holding as the arm moves.','Keep holding'],
   release:['Release now to open the gripper.','Release'],
   retry:['A little early. Hold again to continue.','Hold to grip'],
   done:['Practice complete.','Try again']
 };
 function guide(next){
   phase=dialog.dataset.phase=next;
   const tips=clip.factory?.dual?{
     reach:'Line up both grippers with the tray handles.',
     grip:'Press and hold to grip both handles.',
     carry:'Keep holding as both arms carry the glasses.',
     release:'The tray is on the table. Release both handles.',
     done:'Both glasses delivered. Try again to practice the timing.'
   }:word==='Catch the orange'?{
     reach:'Follow the orange as it rolls toward the edge.',
     grip:'Hold to catch the orange before it falls.',
     carry:'Keep holding until you reach the fruit basket.',
     release:'Release the orange over the basket.',
     done:'Orange caught. Try again to practice the timing.'
   }:word==='Take the bottle'?{
     reach:'Watch the hand bring the bottle within reach.',
     grip:'Hold to grip the neck of the bottle.',
     carry:'Keep holding as the other hand lets go.',
     release:'Release the bottle onto the coaster.',
     done:'Handoff complete. Try again to practice the timing.'
   }:word==='Air hockey'?{
     reach:'Watch the arm line up with the striker.',
     grip:'Press and hold to grip the striker.',
     carry:'Keep holding through the bank shot.',
     release:'Release the striker now.',
     done:'Shot complete. Play again to practice the timing.'
   }:null;
   cue.textContent=tips?.[next]||instructions[next][0];grip.textContent=instructions[next][1];
   grip.setAttribute('aria-pressed',String(phase==='carry'||phase==='release'));
   redraw=true;
 }
 function start(){
   time=0;idx=0;pressed=null;guide('reach');
 }
 function down(token){
   if(pressed!==null)return;
   if(phase==='done'){start();return}
   if(phase==='reach'){
     cue.textContent='Wait for the green ring, then hold.';return;
   }
   if(phase==='grip'||phase==='retry'){
     pressed=token;guide('carry');
   }
 }
 function up(token){
   if(pressed!==token)return;
   pressed=null;
   if(phase==='release')guide('reach');
   else if(phase==='carry')guide('retry');
 }
 function tick(dt){
   if(phase==='reach'||phase==='carry'){
     time=Math.min(clip.duration,time+dt*.68);redraw=true;
     if(idx<edges.length && time>=edges[idx].t){
       time=edges[idx].t;
       guide(edges[idx++].value?'grip':'release');
     }else if(time>=clip.duration){
       pressed=null;guide('done');
     }
   }
   if(!redraw)return;
   clip.mixer.setTime(Math.min(time,clip.duration-.00001));
   clip.scene.updateMatrixWorld(true);space.render();
   const frame=Math.min(time*clip.scene.userData.hz,clip.track.length-1),k=Math.floor(frame);
   const pt=space.project(clip.factory?clip.factory.tip.clone():clip.track[k].clone().lerp(clip.track[Math.min(k+1,clip.track.length-1)],frame-k));
   marker.style.left=(pt.x+1)*50+'%';marker.style.top=(1-pt.y)*50+'%';
   if(clip.factory?.dual){
     const pt2=space.project(clip.factory.other.clone());
     otherMarker.style.left=(pt2.x+1)*50+'%';otherMarker.style.top=(1-pt2.y)*50+'%';
   }
   bar.style.transform='scaleX('+time/clip.duration+')';
   redraw=false;
 }
 open.onclick=()=>{
   if(!space||!clip)return;
   $('.practice-scene').append(space.canvas);$('#practice-title').textContent=word;
   dialog.classList.toggle('dual-grip',!!clip.factory?.dual);start();dialog.showModal();grip.focus({preventScroll:true});tick(0);
 };
 $('.practice-close').onclick=()=>dialog.close();
 $('.practice-reset').onclick=start;
 dialog.addEventListener('close',()=>{
   pressed=null;preview.append(space.canvas);invalidate();
 });
 new ResizeObserver(()=>{redraw=true}).observe($('.practice-scene'));
 grip.addEventListener('click',e=>{
   // Allow switch and screen-reader click activation as well as physical holds.
   if(e.detail===0&&e.pointerType!=='mouse'&&!e.pointerType){
     if(pressed==='virtual')up(pressed);else down('virtual');
   }
 });
 grip.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   grip.setPointerCapture(e.pointerId);down(e.pointerId);
 };
 grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=e=>up(e.pointerId);
 grip.oncontextmenu=e=>e.preventDefault();
 dialog.addEventListener('keydown',e=>{
   if((e.code==='Space'||e.code==='Enter')&&e.target===grip){
     e.preventDefault();if(!e.repeat)down(e.code);
   }
 });
 dialog.addEventListener('keyup',e=>up(e.code));
 window.addEventListener('blur',()=>{if(pressed!==null)up(pressed)});
 async function select(next,id,rows,label){
   const ticket=++serial;
   if(dialog.open)dialog.close();
   open.hidden=true;
   clip=null;
   try{
     const data=next.factory?[]:await loadGeometry(root,id);
     if(ticket!==serial)return;
     if(!space){space=buildSpace();preview.append(space.canvas)}
     space.set(next,id,data);
     clip=next;word=label;
     edges=[];let held=false;
     for(const row of rows){
       const now=row[24]>.6;
       if(now!==held){edges.push({t:row[0],value:now});held=now}
     }
     bar.parentNode.querySelectorAll('span').forEach(e=>e.remove());
     for(const edge of edges){
       const mark=document.createElement('span');
       mark.style.left=(edge.t/clip.duration*100)+'%';
       bar.parentNode.append(mark);
     }
     open.hidden=false;invalidate();
   }catch(error){console.warn('Unable to show the virtual workspace.',error)}
 }
 return {select,get opened(){return dialog.open},tick,paint(){if(clip)space.render()}};
}
