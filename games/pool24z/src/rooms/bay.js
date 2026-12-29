// Bay Lights: placeholder while the game around it is built
export const room={id:'bay',style:{},lamp:{kind:'glass'},look:{exposure:1.05,up:[.16,.15,.17],down:[.07,.05,.04],fog:[.01,.015,.02,.02],box:[[-4,-.79,-3],[4,2.2,3]],walls:[[-3.7,-.7,-2.7],[3.7,3.4,2.7]]},
  build(m){m.use('#5a3b26',{t:'planks',r:.45});m.quad([-5,-.79,4],[5,-.79,4],[5,-.79,-4],[-5,-.79,-4]);m.use('#2c3a4a',{t:'plaster',r:.9});m.quad([-5,-.79,-4],[5,-.79,-4],[5,2.4,-4],[-5,2.4,-4]);m.quad([5,-.79,-4],[5,-.79,4],[5,2.4,4],[5,2.4,-4]);m.quad([-5,-.79,4],[-5,-.79,-4],[-5,2.4,-4],[-5,2.4,4]);m.quad([5,-.79,4],[-5,-.79,4],[-5,2.4,4],[5,2.4,4])},
  sky:'vec3 sky(vec3 d){return mix(vec3(.004,.007,.012),vec3(.02,.03,.05),d.y*.5+.5);}'};
export const light=null;
