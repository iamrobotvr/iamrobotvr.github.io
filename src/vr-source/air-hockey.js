import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Air hockey in table coordinates. Positive z is the player's end of the rink.
// The same disk contact model drives the virtual workspace and the point cloud.
const X=.222,Z=.365,R=.026,M=.050,handle=.052;
const origin=new T.Vector3(.241,0,-.073),tilt=.364;
const normal=new T.Vector2(.032,-.069).normalize();
const hit=2.15,halfSweep=.5;
const impact=new T.Vector2(0,.118);
const middle=impact.clone().addScaledVector(normal,-M-R);
const swing=new T.Vector2(.079,-.029);
const rest=new T.Vector2(.099,.238);
const serve=new T.Vector2(0,.345);
// Impulse against a much heavier moving striker. At the midpoint of a
// quintic stroke the normalized velocity is 1.875 times the mean velocity.
const closingSpeed=swing.clone().multiplyScalar(1.875/halfSweep).sub(serve).dot(normal);
const restitution=.80;
const shot=serve.clone().addScaledVector(normal,(1+restitution)*closingSpeed);
const bank=hit+(X-R)/shot.x,goal=hit+(-Z-impact.y)/shot.y;
const start=hit-(impact.y+Z)/serve.y;
const smooth=(a,b,t)=>{
 const u=T.MathUtils.clamp((t-a)/(b-a),0,1);
 return u*u*u*(10+u*(6*u-15));
};
function disk(t){
 const pos=impact.clone().addScaledVector(t<hit?serve:shot,t-hit);
 if(t>bank)pos.x=X-R-(t-bank)*shot.x*.97;
 return pos;
}
function striker(t){
 const stroke=middle.clone().addScaledVector(swing,2*smooth(hit-halfSweep,hit+halfSweep,t)-1);
 return rest.clone().lerp(stroke,smooth(.82,1.64,t)*(1-smooth(2.68,3.49,t)));
}
export const hockey={
 duration:4.4,
 path(t){
   const p=striker(t),grip=smooth(.61,.76,t)*(1-smooth(3.56,3.72,t));
   const approach=smooth(.03,.60,t)*(1-smooth(3.73,4.36,t));
   const target=new T.Vector3(p.x,.066,p.y).applyAxisAngle(new T.Vector3(0,1,0),-tilt).add(origin);
   const tip=new T.Vector3(.175,.245,.069).lerp(target,approach);
   return {tip,grip,aperture:T.MathUtils.lerp(.079,handle,grip)};
 }
};

function playingSurface(){
 const c=document.createElement('canvas');c.width=1024;c.height=1680;
 const ctx=c.getContext('2d');
 const wash=ctx.createLinearGradient(0,0,0,c.height);
 for(const [u,color] of [[0,'#12629b'],[.4,'#0b3e72'],[.6,'#0b3966'],[1,'#14294e']])wash.addColorStop(u,color);
 ctx.fillStyle=wash;ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='rgba(3,18,42,.52)';
 for(let x=12;x<1024;x+=25)for(let y=15;y<1680;y+=25){
   ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
 }
 function circle(x,y,r,colour,w,fill=false){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=colour;ctx.lineWidth=w;ctx.stroke();
   if(fill){ctx.fillStyle=colour;ctx.fill()}
 }
 ctx.strokeStyle='#91cceb';ctx.lineWidth=6;ctx.strokeRect(22,22,980,1636);
 ctx.fillStyle='#86bddd';ctx.fillRect(22,836,980,8);
 circle(512,840,190,'#b9ebff',9);
 circle(512,840,156,'#0d3657',6,true);
 circle(512,840,65,'#96d7f2',6);
 circle(512,840,23,'#cbf4ff',3,true);
 for(const end of [-1,1]){
   const y=840+end*840,accent=end<0?'#52f0ff':'#ff7b50';
   ctx.fillStyle=accent;ctx.fillRect(18,840+end*397,988,6);
   circle(512,y,304,accent,12);circle(512,y,276,accent,4);
   for(const x of [188,836]){
     circle(x,840+end*528,75,'#82c0df',5);
     circle(x,840+end*528,13,accent,4,true);
   }
   for(let j=0;j<9;j++){
     ctx.fillStyle=accent;
     for(const x of [41,969])ctx.fillRect(x,840+end*(102+j*25),14,6);
   }
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 return tex;
}

export function makeRink({full,simple,mat,proxy,batch,pieces}){
 const black=mat(0x0b1627),body=mat(0x1c344e),steel=mat(0x9ab7cb,.33,.58);
 const deck=mat(0x10375b),red=mat(0xff3c0a,.31),grip=mat(0xf86219,.36);
 const light=color=>new T.MeshBasicMaterial({color});
 const peach=light(0xff6c44),cyan=light(0x66f5ff),snow=light(0xd0efff),yellow=light(0xf3ff42);
 const rink=new T.Group(),ghost=new T.Group();
 full.add(rink);simple.add(ghost);
 for(const g of [rink,ghost]){g.position.copy(origin);g.rotation.y=-tilt}
 // Recessed floor tiles and the arm's mounting pedestal.
 batch(full,(r,c)=>{
   r(black,0,-.22,0,3,.09,3);
   for(let i=-8;i<=8;i++)r(body,.02,-.175,i*.168,2.9,.01,.166);
   r(black,-.378,-.082,0,.25,.178,.27,.012);
   r(steel,-.378,.006,0,.235,.012,.26,.005);
   r(cyan,-.378,-.012,0,.251,.006,.271,.003);
   for(let i=-3;i<=3;i++){
     r(black,-.80,.15,i*.28,.07,.69,.275);
     r(cyan,-.762,.13,i*.28,.01,.006,.262);
   }
 });
 const floor=new T.Mesh(new T.PlaneGeometry(2*X,2*Z),
   new T.MeshStandardMaterial({map:playingSurface(),roughness:.52,metalness:.06}));
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;rink.add(floor);
 // Goals are open at ice level. The launcher and return chute sit under the hood.
 const hood=light(0x7cecff),rail=light(0xa3efff);
 batch(rink,(r,c)=>{
   r(black,0,-.052,0,2*X+.078,.10,2*Z+.118,.022);
   r(body,0,-.049,0,2*X+.083,.043,2*Z+.123,.013);
   for(const s of [-1,1]){
     const colour=s<0?cyan:peach;
     r(steel,s*(X+.014),.004,0,.028,.052,2*Z+.046,.006);
     r(black,s*(X+.014),.031,0,.030,.013,2*Z+.043,.005);
     r(s===1?rail:snow,s*(X+.009),.038,0,.006,.002,2*Z-.02);
     for(const a of [-1,1]){
       const z=s*(Z+.017);
       r(black,a*(X+.012),.011,z,.055,.06,.063,.011);
       r(colour,a*(X+.012),.042,z,.032,.003,.034,.002);
       r(body,a*.157,.011,z,.13,.058,.035,.003);
       r(colour,a*.157,.041,z,.115,.003,.008);
       r(steel,a*.098,.011,z,.014,.053,.044,.003);
       r(colour,a*(X+.042),-.043,s*.225,.004,.009,.258);
       for(let j=0;j<6;j++)r(black,a*(X+.042),-.047,s*(.015+j*.012),.004,.019,.006);
     }
     r(black,0,.011,s*(Z+.049),.19,.044,.012,.002);
     r(steel,0,.037,s*(Z+.026),.194,.016,.061,.005);
     r(s<0?hood:peach,0,.046,s*(Z+.018),.164,.004,.012,.002);
     for(let i=-1;i<=1;i++)r(black,i*.042,.046,s*(Z+.036),.028,.003,.006);
     r(black,0,-.13,s*.28,.344,.08,.106,.012);
   }
 });
 function shape(parent,g,tone,x,y,z,hot=false,dim=true){
   const mesh=proxy(parent,g,tone,hot,dim);
   mesh.position.set(x,y,z);return mesh;
 }
 shape(ghost,new T.BoxGeometry(2*X,.04,2*Z),deck,0,-.021,0);
 const border=[];
 for(const a of [-1,1]){
   border.push(new T.BoxGeometry(.022,.047,2*Z+.04).translate(a*(X+.011),.008,0));
   for(const b of [-1,1])border.push(new T.BoxGeometry(.132,.045,.024).translate(a*.157,.01,b*(Z+.012)));
   border.push(new T.BoxGeometry(.19,.014,.046).translate(0,.032,a*(Z+.02)));
 }
 shape(ghost,new T.BoxGeometry(2*X,.002,.005),steel,0,.001,0);
 shape(ghost,new T.CylinderGeometry(.078,.078,.003,48),steel,0,.001,0);
 // The physical goals remain visible in solid, wireframe and cloud modes.
 shape(ghost,mergeGeometries(border),steel,0,0,0);
 const mallet=new T.Group(),bat=new T.Group(),puck=new T.Group(),token=new T.Group();
 rink.add(mallet,puck);ghost.add(bat,token);
 batch(mallet,(r,c)=>{
   c(black,0,.002,0,M,.004,48);c(red,0,.011,0,M,.015,48);
   c(peach,0,.019,0,M-.003,.003,48);c(red,0,.021,0,.041,.007,48);
   c(grip,0,.026,0,.034,.008);c(red,0,.052,0,handle/2,.052);
   c(black,0,.061,0,handle/2+.0002,.024);
   c(grip,0,.077,0,handle/2,.006);
 });
 shape(bat,new T.CylinderGeometry(M,M,.021,36),red,0,.011,0,true,false);
 shape(bat,new T.CylinderGeometry(.026,.026,.056,32),red,0,.052,0);
 batch(puck,(r,c)=>{
   c(black,0,.008,0,R,.015,40);c(yellow,0,.013,0,R+.0001,.005,40);
   c(yellow,0,.016,0,R-.002,.003,40);c(black,0,.018,0,.015,.002);
   c(yellow,0,.019,0,.010,.001,32);
 });
 shape(token,new T.CylinderGeometry(R,R,.017,32),yellow,0,.010,0,true,false);
 // Short time samples of the real flight path trace both sides of the bounce.
 const tail=Array.from({length:9},(_,i)=>{
   const paint=light(0xe4ff64);paint.transparent=true;paint.opacity=.76-i*.068;paint.depthWrite=false;
   const bead=new T.Mesh(new T.SphereGeometry(.008-i*.00055,10,6),paint);
   const twin=bead.clone();rink.add(bead);ghost.add(twin);
   return [bead,twin];
 });
 return {full,simple,pieces,update(t){
   const p=striker(t),d=disk(t);
   for(const g of [mallet,bat])g.position.set(p.x,0,p.y);
   for(const g of [puck,token]){
     g.position.set(d.x,0,d.y);g.visible=d.y>-Z-R;
   }
   tail.forEach((pair,i)=>{
     const before=t-(i+1)*.031,loc=disk(before);
     for(const g of pair){
       g.visible=before>=start&&before<goal&&t<goal+.04;
       g.position.set(loc.x,.01,loc.y);
     }
   });
   rail.color.set(0xa3efff).lerp(yellow.color,Math.max(0,1-Math.abs(t-bank)/.175));
   hood.color.set(0x7cecff).lerp(yellow.color,t<goal?0:1-smooth(goal+.18,goal+.58,t));
   full.updateMatrixWorld(true);
 }};
}
