import * as T from 'three';

// Both work surfaces use the same world origin as the grips and the table legs.
// Generate the grain locally so the scene needs no images or texture requests.
function finish(wood){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1280;
  const ctx=canvas.getContext('2d');
  let seed=97;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  ctx.fillStyle=wood?'#d8a871':'#e0d7c6';ctx.fillRect(0,0,1024,1280);
  if(wood){
    for(let k=0;k<6;k++){
      ctx.fillStyle=['#d99b5333','#f7cf9844','#a1622520'][k%3];
      ctx.fillRect(171*k,0,171,1280);
      ctx.fillStyle='#72411448';ctx.fillRect(171*k,0,1.1,1280);
    }
    for(let i=0;i<6000;i++){
      const x=random()*1024,z=random()*1610-330,length=45+random()*660;
      ctx.lineWidth=.35+random()*1.45;ctx.strokeStyle=i%3?'#fff7cb29':'#63331629';
      ctx.beginPath();ctx.moveTo(x,z);
      ctx.bezierCurveTo(x+8*Math.sin(x/59),z+.34*length,x+12*Math.cos(x/65),z+.75*length,x+3,z+length);
      ctx.stroke();
    }
  }else{
    for(let i=0;i<40000;i++){
      ctx.fillStyle=i%2?'#9e907b26':'#fffdeb60';
      const d=random()*2+.45;ctx.fillRect(random()*1024,random()*1280,d,d*.74);
    }
    for(let i=0;i<6;i++){
      ctx.beginPath();ctx.moveTo(0,250*i-130);
      for(let x=0;x<=1024;x+=10){
        ctx.lineTo(x,250*i-130+x*.29+24*Math.sin(.018*x+i)+3*random());
      }
      ctx.lineWidth=2.1;ctx.strokeStyle='#b4a89533';ctx.stroke();
    }
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}

export function trayRoom({full,simple,mat,batch,proxy}){
  const pale=mat(0xf6f0e0,.64,0),sage=mat(0x588482,.62,0),pine=mat(0x2d5452,.63,0);
  const tile=mat(0xe3ebe4,.47,0),grout=mat(0xb7c7c2,.69,0),honey=mat(0xac6f3c,.66,0);
  const brass=mat(0xb58243,.34,.61),oak=mat(0xffffff,.63,0),stone=mat(0xffffff,.42,0);
  const iron=mat(0x647880,.36,.53),ink=mat(0x192e36,.55,.25);
  const clay=mat(0xb4603b,.68,0),herb=mat(0x497746,.74,0),newLeaf=mat(0x86a855,.7,0);
  const glow=new T.MeshBasicMaterial({color:0xffedc1});
  oak.map=finish(true);stone.map=finish(false);
  const slab=(x,y,w,d,material)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),material);
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,0);mesh.receiveShadow=true;full.add(mesh);
  };
  slab(-.2875,0,.725,1.23,stone);
  slab(.5925,-.038,.895,1.18,oak);
  function turned(profile){
    return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),36);
  }
  batch(full,(r,c,add)=>{
    // Island, brass pulls and twin arm mounts.
    r(pale,-.2875,-.019,.0,.725,.037,1.23,.002);
    r(pine,-.2875,-.389,0,.645,.704,1.164,.007);
    for(let i=-1;i<=1;i++){
      r(sage,.041,-.347,i*.38,.016,.596,.375,.004);
      r(brass,.054,-.104,i*.38,.012,.009,.153,.003);
    }
    for(const sign of [-1,1]){
      const z=.258*sign;
      c(ink,-.378,.004,z,.128,.008,48);
      c(iron,-.378,.010,z,.122,.006,48);
      for(let i=0;i<8;i++)c(ink,-.378+.115*Math.cos(i*Math.PI/4),.0136,z+.115*Math.sin(i*Math.PI/4),.0035,.0012,8);
    }
    // Oak dining table with a pair of settings outside of the tray path.
    r(honey,.5925,-.05825,0,.895,.0395,1.18,.003);
    for(const s of [-1,1])for(const t of [-1,1]){
      r(honey,.5925+.378*s,-.411,.516*t,.061,.668,.061,.005);
    }
    for(const s of [-1,1]){
      const z=s*.477,x=s>0?.302:.378;
      r(pine,x,-.036,z,.246,.004,.196,.002);
      for(const a of [-1,1])r(sage,x,-.0338,z+a*.088,.235,.0004,.003);
      add(turned([[0,0],[.059,0],[.084,.012],[.084,.014],[.063,.005],[0,.005]]),pale,x,-.034,z);
      add(new T.TorusGeometry(.08,.0016,6,44).rotateX(Math.PI/2),sage,x,-.021,z);
      r(brass,x+.101,-.032,z-.014*s,.009,.004,.105,.002);
      add(new T.SphereGeometry(1,18,12).scale(.014,.004,.021),brass,x+.101,-.03,z+.053*s);
    }
    // Background worktop and softly contrasted ceramic tile.
    r(grout,0,-.78,0,5,.07,5);
    r(grout,-1.152,.09,0,.06,2.1,4);
    for(const side of [-1,1])r(grout,0,.09,side*1.55,3,2.1,.06);
    for(let i=-8;i<=8;i++)for(let j=0;j<7;j++){
      r(tile,-1.116,.069+.085*j,.2*i+.1*(j%2),.018,.082,.197,.003);
    }
    r(pine,-.973,-.36,0,.293,.77,2.98);
    for(let j=-4;j<=4;j++){
      r(sage,-.814,-.334,j*.329,.027,.727,.325,.004);
      r(brass,-.794,-.039,j*.329,.013,.011,.124,.003);
      r(sage,-.978,.717,j*.329,.274,.473,.326,.004);
      r(brass,-.832,.535,j*.329+.124,.018,.060,.009,.003);
    }
    r(pale,-.945,.034,0,.335,.028,3,.004);
    r(honey,-.975,.477,0,.284,.024,3,.004);
    r(glow,-.877,.464,0,.012,.003,2.98);
    // Ceramic jars and two herb plants. Counter surface is at y=.048.
    for(let i=0;i<3;i++){
      const z=-.64+.132*i,h=[.11,.17,.126][i];
      c(i===0?pine:pale,-.953,.048+h/2,z,.054,h);
      c(honey,-.953,.054+h,z,.056,.012);
      c(brass,-.953,.065+h,z,.012,.010);
    }
    for(const [x,z,tone] of [[-.946,.34,pale],[-.92,-.876,clay]]){
      add(turned([[0,0],[.046,0],[.059,.095],[.056,.100],[.050,.098],[.048,.086],[0,.086]]),tone,x,.048,z);
      c(pine,x,.136,z,.048,.004);
      for(let i=0;i<18;i++){
        const a=i*2.4,spread=.36+.72*(i%5)/4,length=.046+.026*Math.sin(1.45*i)**2;
        const dx=length*Math.sin(spread),dy=length*Math.cos(spread);
        const leaf=new T.SphereGeometry(1,12,9).scale(.018,length,.006).rotateZ(-spread).rotateY(-a);
        add(leaf,i%3?herb:newLeaf,x+dx*Math.cos(a),.135+dy,z+dx*Math.sin(a));
      }
    }
  });
  const island=proxy(simple,new T.BoxGeometry(.545,.023,.652),ink,false,true);
  island.position.set(-.1975,-.0115,0);
  const table=proxy(simple,new T.BoxGeometry(.27,.023,.652),ink,false,true);
  table.position.set(.28,-.0495,0);
}
