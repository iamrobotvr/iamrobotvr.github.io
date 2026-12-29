// The replay uses a perspective camera; the player is orthographic.
// Share light direction, point falloff, palette and occlusion between both.
import * as T from 'three';

export function dotShader(hot=0,power=1,depth=0,white=0){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{scale:{value:1},hot:{value:hot?1:0},power:{value:power},depth:{value:depth},white:{value:white}},
    vertexShader:`attribute float weight;uniform float scale,hot,power,depth,white;varying vec3 tint;
      void main(){
        vec3 n=normalize(normalMatrix*normal);
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float diffuse=clamp(dot(n,normalize(vec3(.5,.8,.4))),0.,1.);
        float rim=pow(1.-abs(depth>0.?n.z:dot(normalize(-mv.xyz),n)),2.);
        float shine=smoothstep(.7,.96,weight);
        float light=(.32+.85*diffuse+1.22*rim)*(.67+shine*.85);
        vec3 cold=mix(vec3(.05,.48,1.),vec3(.48,.87,1.),diffuse+.4*rim);
        cold=mix(cold,vec3(.79,.95,1.),white);
        tint=mix(cold,vec3(.79,1.,.21),hot)*light*power;
        gl_PointSize=(1.08+1.28*weight+.6*shine)*scale/(depth>0.?depth:max(.8,-mv.z));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec3 tint;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint,1.-smoothstep(.22,1.,d));
      }`
  });

}
export function depthSurface(power=1,white=0) {
 return new T.ShaderMaterial({uniforms:{power:{value:power},white:{value:white}},polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:5,
 vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float power,white;varying vec3 n;void main(){vec3 u=normalize(n);
  float f=pow(1.-abs(u.z),2.);
  float k=max(0.,dot(u,normalize(vec3(.4,.95,.32))));
  vec3 shade=vec3(.01,.043,.092)+vec3(.05,.21,.36)*k+vec3(.02,.27,.5)*f;
  gl_FragColor=vec4(shade*power+vec3(.38,.55,.72)*white*(.35+k),1.);}`
 });

}
export function wire(opacity=.36){
 return new T.MeshBasicMaterial({color:0x24343c,wireframe:true,transparent:true,opacity});
}
export const dotScale=(r,height)=>r.getPixelRatio()*Math.max(.89,Math.min(height/500,1.65));
