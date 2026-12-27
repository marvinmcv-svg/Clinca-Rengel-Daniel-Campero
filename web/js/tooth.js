// Home: the restored tooth comes apart and is rebuilt as the visitor scrolls.
import { calm } from './site.js';
import './motion.js';
import { THREE, stage, geo, ceramic, metal, view } from './stage.js';
import R from './geo/root.js';
import P from './geo/post.js';
import C from './geo/crown.js';
const st=stage(document.querySelector('canvas'),{fov:26,z:13,exposure:1.02,ambient:'#6d7074'});
if(st){
const rig=new THREE.Group(),tilt=new THREE.Group();rig.add(tilt);st.scene.add(rig);
const root=new THREE.Mesh(geo(R),ceramic({color:'#e9dfcb',roughness:.42,clearcoat:.35})),post=new THREE.Mesh(geo(P),metal()),crown=new THREE.Mesh(geo(C),ceramic());tilt.add(root,post,crown);
const S={root:-.9,post:.55,crown:1.9,x:0,y:0,s:1,ry:.5,rx:.16,rz:-.16};
const small=()=>st.aspect<.95;
const place=()=>{const v=view(st);root.position.y=S.root;post.position.y=S.post;crown.position.y=S.crown;rig.position.set(S.x*v.w,S.y*v.h,0);rig.scale.setScalar(S.s*(small()?Math.min(.86,v.w/4.2):1.02));};
const tags=[...document.querySelectorAll('.tag')],anchor=[[crown,1.0,.6],[post,.66,.4],[root,.86,-.5]],q=new THREE.Vector3();
st.frame=t=>{place();tilt.rotation.set(S.rx-st.eased.y*.12,S.ry+st.eased.x*.35+Math.sin(t*.5)*.07,S.rz);tilt.updateWorldMatrix(true,true);
 tags.forEach((el,i)=>{const [m,x,y]=anchor[i];q.set(x,y,.0).applyMatrix4(m.matrixWorld);const wx=q.x+(small()?.55:1.0);q.x=wx;q.project(st.camera);el.style.transform=`translate(${(q.x*.5+.5)*st.w}px,${(-q.y*.5+.5)*st.h-11}px)`;});};
if(calm){Object.assign(S,{root:0,post:0,crown:0});}else{
 const mm=gsap.matchMedia(),steps=gsap.utils.toArray('.st');
 mm.add({d:'(min-width:821px)',m:'(max-width:820px)'},c=>{const m=c.conditions.m;Object.assign(S,{root:-.9,post:.55,crown:1.9,x:m?-.13:.14,y:m?-.055:-.045,s:m?(innerHeight<780?.41:.5):.77,ry:.5,rx:.16,rz:-.2});
  const tl=gsap.timeline({defaults:{ease:'power2.inOut',duration:1},scrollTrigger:{trigger:'.story',start:'top top',end:'bottom bottom',scrub:.9}});
  const show=(i,at)=>{tl.to(steps[i],{autoAlpha:1,duration:.35},at);if(i<2)tl.to(steps[i],{autoAlpha:0,duration:.3},at+1.15);};
  tl.to(['.h','.lead','.tag'],{autoAlpha:0,duration:.35},.15)
   .to(S,{x:m?0:-.2,y:m?.24:.16,s:m?1.0:1.45,ry:-.5,rx:.5,rz:0,post:3.4,crown:6,root:-.4},.2);show(0,.95);
  tl.to(S,{x:m?0:.2,y:m?.17:.02,s:m?1:1.22,ry:1.1,rx:.22,root:0,post:0,crown:5},2.3);show(1,2.75);
  tl.to(S,{x:m?0:-.19,y:m?.14:-.05,s:m?.95:1.35,ry:3.75,rx:.34,crown:0},4.0);show(2,4.35);tl.to({},{duration:.7});
  return()=>gsap.set(['.h','.lead','.tag',...steps],{clearProps:'all'});});
}
st.start();if(!calm)gsap.from(S,{crown:4.5,post:1.6,root:-3,ry:-1.2,duration:1.8,ease:'expo.out',onComplete:()=>ScrollTrigger.refresh()});
}
