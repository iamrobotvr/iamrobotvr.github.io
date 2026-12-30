import * as T from 'three';

// Elliptical cross sections in millimetres. Follow the local curve in the
// horizontal plane so the pads bend continuously round the bottle.
function loft(rows, sides=18, ribs=0, straight=false){
  const v=[], ix=[];
  rows.forEach(([x,y,z,w,h],i)=>{
    const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
    const angle=straight?0:Math.atan2(b[0]-a[0],b[2]-a[2]);
    for(let j=0;j<sides;j++){
      const u=2*Math.PI*j/sides,r=1+ribs*Math.cos(16*u);
      const side=w*Math.cos(u)*r;
      v.push((x+side*Math.cos(angle))*.001,(y+h*Math.sin(u)*r)*.001,(z-side*Math.sin(angle))*.001);
      if(!i)continue;
      const k=(i-1)*sides+j,l=(i-1)*sides+(j+1)%sides;
      ix.push(k,l,k+sides,k+sides,l,l+sides);
    }
  });
  const end=(rows.length-1)*sides;
  for(let j=1;j<sides-1;j++)ix.push(0,j+1,j,end,end+j,end+j+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
export function createDonor({full,simple,mat,proxy}){
  const detail=new T.Group(),ghost=new T.Group(),joints=[];
  full.add(detail);simple.add(ghost);
  const skin=mat(0xd89060,.65,0),nail=mat(0xf4ba97,.44,0);
  const teal=mat(0x146570,.83,0),knit=mat(0x278793,.87,0),welt=mat(0x124c59,.78,0);
  function solid(parent,g,tone){
    const o=new T.Mesh(g,tone);
    o.castShadow=o.receiveShadow=true;parent.add(o);return o;
  }
  const arm=[
    [35,65,-224,30,35],[29,59,-181,26,30],[23,55,-141,21,26],
    [19,54,-114,19,25],[17,54,-100,20,26],[16,54,-88,22,29],
    [15,55,-73,25,33],[15,55,-62,29,36],[16,55,-53,31,37],
    [20,55,-44,29,38],[30,54,-35,20,37],[39,54,-28,12,34],
    [41,54,-23,9,29],[42,55,-21,6,23]
  ];
  solid(detail,loft(arm,28,0,true),skin);
  proxy(ghost,loft(arm.slice(1),12,0,true),skin,false,true);
  const sleeve=[
    [149,150,-810,78,74],[90,103,-490,65,67],[69,86,-364,56,59],
    [56,82,-318,56,56],[53,79,-300,59,60],[48,74,-283,51,54],
    [44,72,-260,53,56],[42,70,-246,46,48],[38,69,-230,48,51],
    [34,64,-211,43,46],[33,63,-204,38,40]
  ];
  const cuff=[[37,69,-222,42,45],[36,68,-218,48,51],[35,67,-210,49,51],
    [33,65,-201,48,50],[32,64,-189,47,49],[31,63,-181,44,46],
    [30,62,-177,42,44],[30,62,-176,35,37]];
  solid(detail,loft(sleeve,36,.015),teal);
  solid(detail,loft(cuff,64,.018),knit);
  solid(detail,loft([[35,66,-210,49,52],[34,65,-206,50,52],[34,65,-203,48,51]],48),welt);
  proxy(ghost,loft([[41,70,-237,44,47],...cuff.slice(2)],14),knit,false,true);

  // Each digit pivots at its own knuckle. The thumb opens on the opposite side.
  function digit(rows,angle,thumb=false){
    const [x,y,z]=rows[0];
    const a=new T.Group(),b=new T.Group();
    detail.add(a);ghost.add(b);
    a.position.set(x*.001,y*.001,z*.001);b.position.copy(a.position);
    const local=rows.map(([u,v,w,p,q])=>[u-x,v-y,w-z,p,q]);
    solid(a,loft(local),skin);
    proxy(b,loft(local,10),skin,false,true);
    const n=local.length-3,at=local[n],prev=local[n-1],next=local[n+1];
    const theta=Math.atan2(next[0]-prev[0],next[2]-prev[2]),r=at[3],side=thumb?-1:1;
    const tip=solid(a,new T.SphereGeometry(1,16,10),nail);
    tip.scale.set(.00115,at[4]*.00061,r*.00088);tip.rotation.y=theta;
    tip.position.set((at[0]+side*(r-.46)*Math.cos(theta))*.001,at[1]*.001,(at[2]-side*(r-.46)*Math.sin(theta))*.001);
    joints.push({a,b,angle});
  }
  for(const [i,y] of [78,60,42.5,26.4].entries()){
    const r=[8.8,9,8.4,7.3][i],lean=[1,.3,-.6,-2][i],bend=[.18,.10,.29,.64][i];
    const rows=[[43,y,-25,r*.94,r*.97],[44,y,-20,r*1.12,r*1.06],
      [45.6,y,-12,r*1.06,r],[45.4,y,0,r,r*.98],[44.5,y,9,r*1.02,r],
      [40.4,y+lean,19,r*1.05,r],[35.5,y+lean,26,r*.95,r*.94]];
    for(const [theta,f] of [[.78,.93],[.56,.98],[.33,.93],[.15,.85],[0,.61],[-.05,.16]]){
      const phi=theta+bend*(.88-theta);
      rows.push([(36+r*f)*Math.sin(phi),y+lean*2,(36+r*f)*Math.cos(phi),r*f,r*f]);
    }
    digit(rows,1.04+[.03,0,-.035,-.082][i]);
  }
  digit([[-6,64,-60,11,15],[-14,68,-55,15,16],[-25,73,-47,14,14],
    [-36,77,-36,12,12],[-43,79,-23,10.6,11],[-46,80,-11,10,10.4],
    [-46,79,-1,10.1,10.1],[-44,78,10,9,9.6],[-41,77,16,6.6,7.1],[-39,77,19,1.4,1.6]],-.69,true);

  return function pose(base,openness){
    detail.position.copy(base);ghost.position.copy(base);
    const u=T.MathUtils.clamp(openness,0,1);
    for(const {a,b,angle} of joints)a.rotation.y=b.rotation.y=angle*u;
  };
}
