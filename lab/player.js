// Orthographic side view of one Quest sample, in the same timebase as Viser.
// Measured input: headset and controller positions and orientations, trigger values.
// The character, grip, shoulder line and elbow bends are an illustration.
(() => {
  const ctx = document.querySelector('#player').getContext('2d');
  const scale = 280;
  const project = ([x, y, z]) => [87 - scale * (.957*z + .29*x), 62 + scale * (1.6 - y)];
  function pitch(row, offset) {
    const [x,y,z,w] = row.slice(offset, offset + 4);
    return -Math.asin(Math.max(-1, Math.min(1, 2*(w*x - y*z))));
  }
  function path(d, color, stroke) {
    const p = new Path2D(d);
    ctx.fillStyle = color;
    ctx.fill(p);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(p); }
  }
  function oval(x,y,w,h,c) {
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,2*Math.PI);
    ctx.fillStyle = c; ctx.fill();
  }
  function gradient(x,y,u,v,...colors) {
    const g = ctx.createLinearGradient(x,y,u,v);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function head(angle) {
    ctx.save();
    ctx.rotate(angle);
    // Face, hair, profile.
    path('M-52 -8 Q-44 -43 -7 -31 Q8 -26 8 -1 L14 17 Q15 20 8 21 L7 27 L5 28 L5 33 Q5 41 -1 42 Q-27 42 -42 19 L-55 12Z',
      gradient(-21,34,5,14,'#bd5b3a','#ec925d','#ffc890'));
    path('M-25 9 L12 5 L12 18 L6 17 Q0 17 -25 9 M1 26 L8 26 L6 28 Z','#b45d42');
    path('M-57 30 Q-74 23 -72 -4 L-76 -3 Q-73 -17 -65 -24 L-69 -23 Q-55 -44 -20 -38 L-24 -42 Q-3 -40 7 -26 L0 -16 L-18 -12 L-27 12 L-32 13 L-44 9 L-49 26Z',
      gradient(-60,-30,-42,24,'#553c3c','#261d27','#160f1a'));
    path('M-68 -19 Q-57 -39 -26 -36 L-32 -34 Q-53 -32 -68 -19','#976855');
    path('M-30 7 C-39 -2 -49 8 -41 18 Q-37 25 -29 19Z','#ee9264');
    path('M-33 11 Q-42 6 -38 16 L-36 17 Q-38 11 -33 11','#ad5a43');
    // White Quest shell, gasket, top band, side strap and three camera windows.
    path('M-69 -4 C-65 -34 -32 -54 -6 -33 L1 -23 L-9 -14 L-14 -29 Q-34 -38 -51 -23 L-60 -4Z',
      gradient(-34,-40,-27,-14,'#eef6fa','#a1b5ca','#717c8c'));
    path('M-72 -10 L-16 -9 L-13 2 L-71 3 Q-75 -3 -72 -10',gradient(-65,0,-37,4,'#9caabb','#eaf2f7'));
    path('M-26 -19 Q-6 -26 9 -20 L12 11 Q10 20 3 19 L-15 15 Q-20 12 -26 -19','#171923');
    path('M-40 -10 L-15 -16 L-8 4 L-41 2 Q-49 -2 -40 -10',gradient(-33,-9,-30,3,'#fff','#c3d0dc'));
    oval(-36,-4,3,3,'#a0adbb');
    path('M-14 -14 Q-14 -21 -4 -22 L20 -24 Q36 -24 39 -11 L39 5 Q39 14 31 15 L1 16 Q-10 16 -12 7 Z',
      gradient(7,-22,8,17,'#fefefe','#f5f8ff','#a9b7cb'),'#ffffffe0');
    path('M-13 -13 Q-11 -22 2 -21 Q-2 -17 0 -4 L3 16 Q-10 14 -12 7Z','#879db34a');
    for (const [x,y,h] of [[6,-5,10],[20,-5,6],[32,-5,9]]) {
      oval(x,y,3.9,h+.6,'#b6bec9');
      ctx.beginPath(); ctx.roundRect(x-3,y-h,6,2*h,3);
      ctx.fillStyle='#1a2232'; ctx.fill();
      oval(x,y-h+3,1.6,1.6,'#668aaa');
      oval(x,y+h-3,1.4,1.4,'#3b5168');
    }
    ctx.restore();
  }
  function torso() {
    path('M-51 2 L-19 11 L-20 44 L-2 58 L-47 77 L-65 53 L-52 39 Z',gradient(-28,22,-50,47,'#a54a38','#eb8656'));
    path('M-59 41 C-49 49 -21 56 -15 45 L-11 50 Q29 60 28 102 L21 185 L-79 185 L-85 102 Q-89 63 -63 50Z',
      gradient(-79,111,27,98,'#243145','#404d60','#687994','#354356'));
    path('M-59 41 Q-30 56 -15 45 L-9 52 Q-27 66 -64 48Z','#1d2637');
    path('M-45 77 Q-27 82 -22 98 L-20 114 L1 97 L-14 118 L-5 155 L9 166 L-16 158 L-25 124 L-70 94Z','#222d415c');
    path('M-4 84 L13 80 L14 87 L-3 91Z','#ff682c');
  }
  function controller(angle, trigger) {
    ctx.save();
    // The touch controller's grip points back and down relative to its local frame.
    ctx.rotate(angle + .83);
    path('M-17 -6 L12 -6 L6 21 Q4 28 -8 26 L-12 21Z',gradient(-12,0,11,0,'#a1adc0','#fff','#c4ccde'));
    path('M-19 -9 Q-22 -14 -15 -17 Q0 -24 16 -17 Q23 -14 18 -6 Q11 3 -12 1Z',gradient(1,-13,3,2,'#fff','#c4d1df'));
    oval(0,-13,18,6,'#1c202e'); oval(-5,-16,4,5,'#445065');
    oval(-5,-19,5,2,'#24293a'); oval(7,-14,2.5,1.7,'#657391');
    path('M10 -5 Q18 -5 13 5 L9 5Z', trigger > .1 ? '#ff652b' : '#485262');
    path('M-23 6 Q-20 -8 -12 -12 Q-8 -12 -10 -5 L-8 0 Q-4 1 5 -2 Q10 -4 13 1 L11 14 Q10 20 2 19 L-17 15Z',
      gradient(-5,-2,-11,17,'#ffbc87','#e88655','#bc593a'));
    for (let i=0; i<3; i++) {
      ctx.beginPath(); ctx.roundRect(2-i,1+i*5,11,5,2.5);
      ctx.fillStyle='#fcb17a'; ctx.fill();
    }
    ctx.restore();
  }
  // Two-link inverse kinematics in metres, with a down/out/back elbow preference.
  function elbow(shoulder,hand,side) {
    const delta = hand.map((p,i) => p-shoulder[i]);
    const length = Math.hypot(...delta) || 1;
    const unit = delta.map(p => p/length);
    const pole = [.5*side,-1,.35];
    const dot = pole.reduce((v,p,i) => v+p*unit[i],0);
    const normal = pole.map((p,i) => p-dot*unit[i]);
    const d = Math.min(length,.56);
    const a = (.29**2-.27**2+d*d)/(2*d);
    const b = Math.sqrt(Math.max(0,.29**2-a*a))/(Math.hypot(...normal)||1);
    return shoulder.map((p,i) => p+a*unit[i]+b*normal[i]);
  }
  function limb([u,v],[x,y],r1,r2,sleeve) {
    ctx.save();
    ctx.translate(u,v); ctx.rotate(Math.atan2(y-v,x-u));
    const length = Math.hypot(x-u,y-v);
    const fill = sleeve ? gradient(0,-r1,0,r1,'#8798af','#54677e','#334458') :
      gradient(0,-r1,0,r1,'#ffcb8f','#ed9764','#c56645');
    path(`M0 ${-r1} L${length} ${-r2} L${length} ${r2} L0 ${r1}Z`,fill);
    oval(0,0,r1,r1,fill);
    if (!sleeve) oval(length,0,r2,r2,fill);
    else {
      path(`M${length-6} ${-r2} h6 v${2*r2} h-6Z`,'#222c39');
      path('M2 -3 L12 1 L2 5 Z','#ff7238');
    }
    ctx.restore();
  }
  function arm(sample, side) {
    const j = side === 1 ? 15 : 8;
    const hand = sample.slice(j,j+3);
    const shoulder = [sample[1]+side*.16, sample[2]-.229, sample[3]+.099];
    const s = project(shoulder), e = project(elbow(shoulder,hand,side)), h = project(hand);
    limb(s, e, 18, 13);
    limb(s, s.map((v,i) => v+.59*(e[i]-v)), 24, 22, true);
    limb(e, [h[0]-11, h[1]+8], 14, 10);
    ctx.save(); ctx.translate(...h);
    const trigger = sample[side === 1 ? 24 : 22];
    if (side === 1) {
      ctx.beginPath(); ctx.arc(0,0,29,0,Math.PI*2);
      ctx.strokeStyle = trigger>.12 ? '#ff834e' : '#f8fcff70';
      ctx.lineWidth=1.5+trigger*1.8; ctx.stroke();
      oval(0,0,28,28,`rgba(255,101,43,${.22*trigger})`);
    }
    controller(pitch(sample,j+3),trigger);
    ctx.restore();
  }
  let last;
  window.drawQuestPlayer = sample => {
    if (last === sample) return;
    last = sample;
    ctx.setTransform(3,0,0,3,0,0);
    ctx.clearRect(0,0,240,228);
    if (!sample) return;
    const eye = project(sample.slice(1,4));
    arm(sample,-1);
    ctx.save(); ctx.translate(...eye);
    torso(); head(pitch(sample,4));
    ctx.restore();
    arm(sample,1);
  };
})();
