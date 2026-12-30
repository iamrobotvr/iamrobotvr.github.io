import * as T from 'three';
import {makeBag} from './grocery-bag.js';
import {createDonor} from './donor-hand.js';

const V=(...p)=>new T.Vector3(...p);
const smooth=(a,b,t)=>{
 const u=T.MathUtils.clamp((t-a)/(b-a),0,1);
 return u*u*u*(10+u*(6*u-15));
};
const tau=2*Math.PI;
const turn=V(0,0,1);
const idle=V(.135,.247,.052);
const orangeRadius=.034,neck=.155;
const rollDirection=V(1,0,-.215).normalize();
const mouth=V(-.092,0,.229);
const pivot=mouth.clone().add(V(-.196,0,0));
const catchTime=2.12,dropTime=3.88;
const stop=mouth.clone().addScaledVector(rollDirection,.365).setY(orangeRadius);
const pocket=V(.122,.047,-.145);
const matPoint=V(.208,.008,.213);
const angle=t=>Math.PI/2*(1-Math.pow(T.MathUtils.clamp(t/.75,0,1),2.15))
 +.076*Math.sin(Math.PI*T.MathUtils.clamp((t-.75)/.158,0,1));
function travel(t){
 // Accelerate on the tilt. Ramp to zero over the last 140 ms of contact.
 const start=.47,a=.45,b=.14,length=catchTime-start;
 const dt=T.MathUtils.clamp(t-start,0,length);
 const speed=.466/(length-(a+b)/2);
 const dist=dt<a?dt*dt/(2*a):dt>length-b?length-(a+b)/2-(length-dt)**2/(2*b):dt-a/2;
 return speed*dist;
}
function rolling(t){
 const pt=mouth.clone().addScaledVector(rollDirection,travel(t)-.101-.060*(1-smooth(.35,.88,t))).setY(orangeRadius);
 return pt.sub(pivot).applyAxisAngle(turn,angle(t)).add(pivot);
}
function intercept(t){
 const p=stop.clone().lerp(pocket,smooth(2.57,3.60,t));
 p.y=orangeRadius+.005+.199*smooth(2.17,2.89,t)-.105*smooth(3.39,3.85,t);
 return p;
}
export const fruit={
 duration:5.25,
 path(t){
   const tip=intercept(t);
   if(t<catchTime){
     const aim=rolling(Math.min(catchTime,t+.21));
     tip.x=aim.x;tip.z=aim.z;
     tip.lerp(idle,1-smooth(.89,1.84,t));
     tip.y=idle.y-(idle.y-orangeRadius-.005)*smooth(1.32,2.035,t);
   }else if(t>dropTime){
     tip.y+=.106*smooth(4.04,4.46,t);
     tip.lerp(idle,smooth(4.22,5.19,t));
   }
   const grip=smooth(1.995,catchTime,t)*(1-smooth(dropTime,4.025,t));
   return {tip,grip,aperture:.079-.012*grip};
 },
 position(t){
   if(t<catchTime)return rolling(t);
   if(t<dropTime)return intercept(t).add(V(0,-.005,0));
   const p=pocket.clone(),height=intercept(dropTime).y-.005-pocket.y;
   const dt=t-dropTime,fall=Math.sqrt(2*height/9.81);
   p.y+=dt<fall?height-4.905*dt*dt:Math.max(0,.30*(dt-fall)-4.905*(dt-fall)**2);
   return p;
 }
};
const exchange=V(.202,.109,-.049);
function offer(t){
 const s=smooth(.08,1.95,t);
 const p=V(.298,.073,-.68).lerp(exchange,s);
 p.y+=.029*Math.sin(Math.PI*s);
 return p;
}
function bottleAt(t){
 if(t<=1.95)return offer(t);
 const p=exchange.clone().lerp(matPoint,smooth(2.54,3.87,t));
 p.y=exchange.y+.051*smooth(2.31,2.97,t)-.152*smooth(3.41,4.16,t);
 return p;
}
export const handoff={
 duration:5.55,
 path(t){
   const tip=bottleAt(t);tip.y+=neck;
   if(t<1.95){
     tip.y+=.094*(1-smooth(1.29,1.90,t));
     tip.lerp(idle,1-smooth(.52,1.75,t));
   }else if(t>4.16){
     tip.y+=.113*smooth(4.38,4.91,t);
     tip.lerp(idle,smooth(4.68,5.48,t));
   }
   const grip=smooth(1.76,1.93,t)*(1-smooth(4.18,4.36,t));
   return {tip,grip,aperture:.079-.036*grip};
 },
 position:bottleAt
};

// Both demonstrations use the same kitchen island. The close-up and point cloud
// use separate mesh detail, but share every moving object's pose.
function oak(){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 let seed=1773;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pen=c.getContext('2d');
 pen.fillStyle='#dda66e';pen.fillRect(0,0,1536,1024);
 for(let i=0;i<8;i++){
   pen.fillStyle=i%2?'#f8ca8957':'#ab622612';pen.fillRect(0,128*i,1536,129);
   pen.fillStyle='#80441b42';pen.fillRect(0,i*128,1536,1);
 }
 for(let i=0;i<6000;i++){
   const x=rand()*2100-600,y=rand()*1024;
   pen.strokeStyle=i%2?'#5929041a':'#ffffda33';pen.lineWidth=1.65*rand();
   pen.beginPath();pen.moveTo(x,y);pen.quadraticCurveTo(x+110,y+14*rand(),x+rand()*530+75,y);pen.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 return tex;
}
function lathe(profile,n=48){
 return new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n);
}
function ring(r,d){
 return new T.TorusGeometry(r,d,8,64).rotateX(Math.PI/2);
}
function addMesh(group,geometry,material){
 const o=new T.Mesh(geometry,material);o.receiveShadow=o.castShadow=true;group.add(o);return o;
}
function kitchen({full,simple,mat,batch,proxy},isFruit){
 const tiles=mat(0xf4efe3,.71,0),sage=mat(0x4b7879,.62,0),pine=mat(0x26494a,.55,0);
 const gray=mat(0x96a6a1,.6,0),light=mat(0xf8f1d6,.65,0),gold=mat(0xad7137,.47,.24);
 const edge=mat(0x935931,.76,0),wood=mat(0xffffff,.65,0);wood.map=oak();
 const dark=mat(0x192c35),iron=mat(0x647880,.36,.53);
 const sunshine=new T.MeshBasicMaterial({color:0xffeed3});
 const top=new T.Mesh(new T.PlaneGeometry(.96,1.02),wood);
 top.rotation.x=-Math.PI/2;top.position.set(-.134,0,.013);top.receiveShadow=true;full.add(top);
 batch(full,(r,c,add)=>{
   r(edge,-.134,-.026,.013,.962,.050,1.024,.008);
   r(gold,-.134,-.033,.013,.963,.003,1.025);
   r(pine,-.131,-.225,0,.898,.352,.925,.01);
   for(const s of [-1,1]){
     r(sage,.323,-.218,.228*s,.021,.306,.449,.005);
     r(gold,.341,-.106,.23*s,.015,.012,.133,.003);
   }
   // Recessed mount on the far end of the worktop.
   c(dark,-.378,.003,0,.128,.01,48);c(iron,-.378,.009,0,.122,.009,48);
   r(gray,0,-.438,0,4,.06,4);
   r(gray,-.869,.1,0,.04,1.7,2.6);r(gray,0,.1,-1.035,2,.8,.044);
   for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
     r(tiles,-.842,.063+j*.086,i*.202+(j%2)*.101,.022,.083,.199,.003);
     r(tiles,i*.202+(j%2)*.101,.063+j*.086,-1.003,.199,.083,.022,.003);
   }
   for(let j=-5;j<=5;j++){
     r(sage,-.783,-.19,j*.24,.224,.44,.236,.004);
     r(gold,-.658,-.073,j*.24,.015,.012,.114,.003);
     r(sage,j*.246,-.19,-.888,.242,.44,.205,.004);
     r(gold,j*.246,-.073,-.777,.108,.012,.016,.003);
   }
   r(light,-.746,.032,0,.22,.025,2.5,.005);r(light,.244,.032,-.895,1.767,.025,.228,.005);
   r(edge,-.74,.342,0,.205,.031,2.4,.003);
   r(sunshine,-.672,.326,0,.022,.005,2.4);
   for(let i=0;i<3;i++){
     const h=[.15,.11,.187][i],z=-.355+.123*i;
     c(i===0?pine:light,-.72,h*.5+.045,z,.049,h);c(edge,-.72,h+.05,z,.05,.013);
     c(gold,-.72,h+.063,z,.012,.015);
   }
   // Herbs and a ceramic planter in the background.
   for(const [x,z] of [[-.71,.39],[-.498,-.385]]){
     add(lathe([[.001,0],[.044,0],[.054,.085],[.049,.088],[.047,.084],[0,.08]]),light,x,x<-.6?.044:0,z);
     for(let i=0;i<16;i++){
       const a=i*2.4,L=.044+.022*Math.sin(3.7*i)**2;
       const leaf=new T.SphereGeometry(1,12,8).scale(.018,L,.007).rotateZ(.85*Math.sin(i*2.32)).rotateY(a);
       add(leaf,i%3?pine:sage,x+.025*Math.sin(a),.137+(x<-.6?.044:0)+.021*Math.sin(a),z+.026*Math.cos(a));
     }
   }
 });
 const board=proxy(simple,new T.BoxGeometry(.678,.025,.737),edge,false,true);
 board.position.set(.002,-.014,0);
 // The edge is deliberately close to the interception point.
 if(isFruit)proxy(simple,new T.BoxGeometry(.009,.011,.735),gold,false,true).position.set(.342,-.012,0);
}
function groupPair(full,simple){
 const a=new T.Group(),b=new T.Group();
 full.add(a);simple.add(b);
 return {full:a,simple:b,move(p){a.position.copy(p);b.position.copy(p)}};
}
function fruitScene(ctx){
 const {full,simple,mat,batch,proxy}=ctx;
 const sack=groupPair(full,simple),ball=groupPair(full,simple);
 makeBag({...ctx,...sack});
 const green=mat(0x4e8020,.64,0),citrus=mat(0xff6903,.51,0),apple=mat(0xba3325,.39,0);
 const rind=mat(0xf6ac18,.46,0),pear=mat(0x9ab722,.5,0),stem=mat(0x5d3217,.7,0);
 const light=mat(0xe9ab56,.7,0),wicker=mat(0xaa5321,.65,0),willow=mat(0xd3863d,.73,0);
 const basket=groupPair(full,simple);basket.move(V(.091,0,-.176));
 const sphere=r=>new T.SphereGeometry(r,36,24);
 const blossom=new T.SphereGeometry(.006,10,6);
 const leaf=new T.SphereGeometry(1,16,8).scale(.017,.003,.008).rotateZ(.31);
 batch(ball.full,(r,c,add)=>{
   add(sphere(orangeRadius),citrus,0,0,0);
   add(blossom,green,.002,.031,0);
   add(leaf.clone(),green,-.011,.036,.003);
 });
 proxy(ball.simple,sphere(orangeRadius),citrus,true);
 // A shallow woven fruit bowl. Two offset strands alternate over the ribs.
 batch(basket.full,(r,c,add)=>{
   c(wicker,0,.006,0,.083,.012,56);
   for(let i=0;i<36;i++){
     const a=i*tau/36;
     const slat=new T.CylinderGeometry(.003,.0035,.077,6).rotateZ(-.50).rotateY(-a);
     add(slat,willow,.099*Math.cos(a),.038,.099*Math.sin(a));
   }
   for(let i=0;i<11;i++){
     const radius=.081+i*.00365,y=.007+i*.00623;
     const curve=Array.from({length:180},(_,k)=>{
       const a=tau*k/180,d=radius+.0027*Math.cos(18*a+i*Math.PI);
       return V(d*Math.cos(a),y,d*Math.sin(a));
     });
     add(new T.TubeGeometry(new T.CatmullRomCurve3(curve,true),180,.0035,6,true),i%3===0?light:willow,0,0,0);
   }
   add(ring(.119,.006),wicker,0,.074,0);add(ring(.119,.003),light,0,.079,0);
   for(const [x,z,s,tone] of [[-.048,.015,.037,pear],[.010,-.047,.036,apple],[-.034,-.031,.029,rind]]){
     const y=.013+s+(tone===rind?.052:0);
     add(sphere(s).scale(1,1.05,1),tone,x,y,z);
     c(stem,x,y+s,z,.002,.023,8);add(leaf.clone(),green,x+.009,y+s+.01,z);
     proxy(basket.simple,sphere(s),tone,false,true).position.set(x,y,z);
   }
 });
 const bowl=lathe([[0,0],[.084,0],[.123,.074],[.114,.078],[.077,.012],[0,.012]],40);
 proxy(basket.simple,bowl,willow,false,true);
 const spin=V(rollDirection.z,0,-rollDirection.x);
 return t=>{
   for(const g of [sack.full,sack.simple]){
     g.rotation.z=angle(t);
     g.position.copy(mouth).sub(pivot).applyAxisAngle(turn,angle(t)).add(pivot);
     g.position.y+=.0011;
   }
   ball.move(fruit.position(t));
   const rad=travel(t)/orangeRadius;
   ball.full.quaternion.setFromAxisAngle(spin,rad-13.28);
   ball.simple.quaternion.copy(ball.full.quaternion);
 };
}

function serveScene(ctx){
 const {full,simple,mat,batch,proxy}=ctx;
 const donor=createDonor(ctx),bottle=groupPair(full,simple);
 const juice=mat(0xff8402,.27,0),red=mat(0xfc5c18,.41,0);
 const teal=mat(0x076865,.34),green=mat(0x32723b,.57,0);
 const china=mat(0x226680,.34),paper=mat(0xfff4cd,.55,0);
 const milk=mat(0xfff4e7,.33,0),metal=mat(0xb5c6bb,.3,.36);
 const profile=[[0,0],[.028,0],[.034,.005],[.035,.012],[.035,.109],[.034,.117],
   [.031,.122],[.023,.132],[.0215,.137],[.0215,.175],[0,.175]];
 const geometry=lathe(profile);
 addMesh(bottle.full,geometry,juice);
 proxy(bottle.simple,geometry,juice,true);
 batch(bottle.full,(r,c,add)=>{
   c(paper,0,.084,0,.0354,.053,52);
   c(teal,0,.174,0,.023,.004);c(milk,0,.177,0,.021,.004);
   c(teal,0,.186,0,.023,.016,48);
   for(let i=0;i<28;i++)c(teal,Math.cos(i*tau/28)*.023,.186,Math.sin(i*tau/28)*.023,.0011,.013,5);
   for(const h of [.013,.022,.031,.041,.112,.119])add(ring(h>.115?.033:.035,.0014),juice,0,h,0);
   // A citrus emblem on the cream label.
   const a=-.83;
   for(let j=0;j<3;j++){
     const q=a+j*tau/3;
     add(new T.SphereGeometry(.015,20,12).scale(1,.91,.2).rotateY(q),red,.035*Math.sin(q),.08,.035*Math.cos(q));
     add(new T.SphereGeometry(.009,14,10).scale(1,.36,.28).rotateZ(.38).rotateY(q),green,.036*Math.sin(q+.094),.096,.036*Math.cos(q+.094));
   }
 });
 proxy(bottle.simple,new T.CylinderGeometry(.023,.023,.021,30),teal,false,true).position.y=.184;
 const pad=groupPair(full,simple);pad.move(V(matPoint.x,0,matPoint.z));
 batch(pad.full,(r,c,add)=>{
   c(china,0,.004,0,.072,.008,64);add(ring(.067,.002),milk,0,.008,0);
   add(ring(.058,.001),milk,0,.008,0);
 });
 proxy(pad.simple,new T.CylinderGeometry(.072,.072,.008,48),china,false,true).position.y=.004;
 // A napkin with a small breakfast plate, kept outside the handoff path.
 batch(full,(r,c,add)=>{
   r(teal,-.091,.002,.193,.198,.004,.239,.002,-.11);
   for(let i=0;i<2;i++)r(milk,-.161+i*.012,.005,.185,.004,.001,.206,0,-.11);
   add(lathe([[0,0],[.072,0],[.095,.018],[.094,.021],[.064,.008],[0,.008]]),milk,-.061,.006,.187);
   add(ring(.089,.0016),teal,-.061,.025,.187);
   const crust=mat(0xb66121,.76,0),toast=mat(0xe8b360,.87,0);
   r(crust,-.063,.024,.185,.094,.018,.086,.008,-.58);
   r(toast,-.063,.033,.185,.081,.004,.074,.002,-.58);
   r(mat(0xffde74,.58,0),-.059,.038,.18,.031,.007,.024,.002,-.35);
   c(metal,-.12,.011,-.165,.071,.021,48);
   c(milk,-.12,.024,-.165,.068,.013,48);
   add(lathe([[0,0],[.033,0],[.041,.085],[.037,.085],[.033,.009],[0,.009]]),china,-.12,.029,-.165);
   c(mat(0x482a19),-.12,.105,-.165,.036,.004);
   add(new T.TorusGeometry(.023,.006,8,30),china,-.077,.075,-.165);
 });
 return t=>{
   const p=offer(t);
   const withdraw=smooth(2.22,3.29,t);
   p.z-=.688*withdraw;p.y+=.042*withdraw;
   donor(p,smooth(1.985,2.26,t));
   bottle.move(bottleAt(t));
 };
}

export function makeKitchen(ctx,m){
 const {full,simple,pieces}=ctx;
 kitchen(ctx,m===fruit);
 const animate=m===fruit?fruitScene(ctx):serveScene(ctx);
 return {full,simple,pieces,update(t){animate(t);full.updateMatrixWorld(true)}};
}
