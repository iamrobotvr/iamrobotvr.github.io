import * as T from 'three';

// Closed form for the Panda meshes exported in bowl.js. The nodes are siblings
// in the original Z-up tabletop frame. All lengths below are in metres.
export function createRig(model) {
  const [base, swivel, upper, elbow, joint4, forearm, wrist, flange, palm, left, right] =
    [3,4,5,6,7,8,9,10,12,14,16].map(i => model.getObjectByName('robot_' + i));
  const table = base.parent;
  const X = new T.Vector3(1,0,0), Y = new T.Vector3(0,1,0), Z = new T.Vector3(0,0,1);
  const rotation = (axis, angle) => new T.Quaternion().setFromAxisAngle(axis, angle);
  const posX = rotation(X, Math.PI/2), negX = rotation(X, -Math.PI/2);
  const down = rotation(X, Math.PI);
  const flangeRot = down.clone().multiply(rotation(Z, Math.PI/4));
  const palmRot = down.clone().multiply(rotation(Z, -Math.PI/2));
  const shoulder = base.position.clone().addScaledVector(Z, .333);
  const goal = new T.Vector3(), swivelRot = new T.Quaternion(), pitch = new T.Quaternion();
  const a = Math.hypot(.316,.0825), b = Math.hypot(.384,.0825);
  const shoulderBias = Math.atan2(.0825,.316), wristBias = Math.atan2(.0825,.384);
  const acos = angle => Math.acos(T.MathUtils.clamp(angle,-1,1));

  // Fixed elbow-up branch and vertical tool. There is no pose history, so a
  // frame sampled by scrubbing is identical to the same frame during playback.
  return function pose(target, aperture) {
    table.worldToLocal(goal.copy(target)).sub(shoulder);
    const yaw = Math.atan2(goal.y,goal.x);
    const r = Math.hypot(goal.x,goal.y) - .088, z = goal.z + .2035;
    const d = T.MathUtils.clamp(Math.hypot(r,z),Math.abs(a-b)+1e-7,a+b-1e-7);
    const slope = Math.atan2(r,z);
    const high = slope - acos((a*a+d*d-b*b)/(2*a*d)) - shoulderBias;
    const low = slope + acos((b*b+d*d-a*a)/(2*b*d)) + wristBias;
    swivelRot.setFromAxisAngle(Z,yaw);

    swivel.position.copy(shoulder);
    swivel.quaternion.copy(swivelRot);
    elbow.quaternion.copy(swivelRot).multiply(pitch.setFromAxisAngle(Y,high));
    upper.position.copy(shoulder);
    upper.quaternion.copy(elbow.quaternion).multiply(negX);
    elbow.position.set(0,0,.316).applyQuaternion(elbow.quaternion).add(shoulder);
    joint4.position.set(.0825,0,0).applyQuaternion(elbow.quaternion).add(elbow.position);

    forearm.quaternion.copy(swivelRot).multiply(pitch.setFromAxisAngle(Y,low));
    joint4.quaternion.copy(forearm.quaternion).multiply(posX);
    forearm.position.set(-.0825,0,.384).applyQuaternion(forearm.quaternion).add(joint4.position);
    wrist.position.copy(forearm.position);
    wrist.quaternion.copy(swivelRot).multiply(posX);
    flange.position.set(.088,0,0).applyQuaternion(swivelRot).add(wrist.position);
    flange.quaternion.copy(flangeRot);

    // Counter-rotate the flange so the contact planes stay normal to world Z.
    palm.position.copy(flange.position).addScaledVector(Z,-.1065);
    palm.quaternion.copy(palmRot);
    const half = T.MathUtils.clamp(aperture,0,.08) * .5;
    left.position.set(0,-half,-.0524).add(palm.position);
    right.position.set(0,half,-.0524).add(palm.position);
    left.quaternion.copy(down);
    right.quaternion.copy(down);
  };
}
