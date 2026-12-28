/* Dos categorías: estándar por debajo de 90, especial (ulti) desde 90 inclusive. */
(function(root){'use strict';
 const isLowScore=s=>Number.isFinite(s)&&s>=30&&s<50;
 function evaluate(r){
  const d=r.detail||{},partial=!r.ok&&r.reason==='shape'&&isLowScore(r.score)&&d.missingCrossings===0&&Number.isFinite(d.worst)&&d.worst<d.T_WORST;
  return {accepted:!!r.ok||partial,partial,score:r.score,grade:r.score>=90?'perfect':'standard',attack:r.score>=90?'attack_perfect':'attack_standard_a'};
 }
 const f=(sourceClip,sourceFrame,d=60,closedEyes=false)=>({sourceClip,sourceFrame,d,closedEyes});
 const DEFINITIONS={
  attack_standard_a:{label:'Empujón de tinta',releaseSource:'attack_charge',releaseSourceFrame:6,frames:[
   f('attack_charge',0,55),f('attack_charge',1,50),f('expression_focus',2,45),f('expression_focus',3,50),f('expression_focus',4,55),f('expression_focus',5,80),
   f('attack_charge',3,45,true),f('attack_charge',4,45,true),f('attack_charge',5,45,true),f('attack_charge',6,65,true),
   f('attack_charge',7,65,true),f('attack_charge',8,65,true),f('attack_charge',9,65,true),f('attack_charge',10,65),f('attack_charge',12,65),f('attack_charge',15,60)]},
  attack_standard_b:{label:'Pincelada lateral',releaseSource:'attack_brush',releaseSourceFrame:7,frames:[
   f('attack_brush',0,50),f('attack_brush',1,45),f('attack_brush',2,50,true),f('attack_brush',3,65,true),f('attack_brush',4,75,true),
   f('attack_brush',5,45,true),f('attack_brush',6,45,true),f('attack_brush',7,65,true),f('attack_brush',8,70,true),f('attack_brush',9,70,true),
   f('attack_brush',10,65),f('attack_brush',11,60),f('attack_brush',13,60),f('attack_brush',15,60)]},
  attack_perfect:{label:'Trazo del álbum',releaseSource:'attack_ultimate',releaseSourceFrame:6,frames:[
   f('attack_ultimate',4,35),f('attack_ultimate',5,35),f('attack_ultimate',6,50),f('attack_ultimate',7,50),f('attack_ultimate',8,55),f('attack_ultimate',9,55),f('attack_ultimate',10,50),f('attack_ultimate',11,50),f('attack_ultimate',12,50),f('attack_ultimate',14,50),f('attack_ultimate',15,50)]}
 };
 function makeClips(clips){
  for(const [id,def] of Object.entries(DEFINITIONS)){
   const src=clips[def.releaseSource];
   clips[id]={...src,id,loop:false,label:def.label,
    frames:def.frames.map(fr=>({...clips[fr.sourceClip].frames[fr.sourceFrame],...fr})),
    cal:{...src.cal,releasePoint:src.cal.releasePoint.slice(),releaseFrame:def.frames.findIndex(fr=>fr.sourceClip===def.releaseSource&&fr.sourceFrame===def.releaseSourceFrame)},
    derivedFrom:[...new Set(def.frames.map(fr=>fr.sourceClip))]};
  }
 }
 function profile(score,kind){
  const perfect=kind==='attack_perfect';
  return {grade:perfect?'perfect':'standard',score,damage:perfect?50:34,size:perfect?154:94,duration:perfect?.21:.52,arc:kind==='attack_standard_b'?68:perfect?0:24,
   alpha:1,flashStrength:perfect?1:.5,launchParticles:perfect?10:4,impactParticles:perfect?18:8,kick:perfect?24:kind==='attack_standard_b'?12:18};
 }
 class Motion{
  constructor(){this.reset()}
  reset(){this.exec=null;this.age=0;this.releaseAge=null;this.offset={x:0,y:0}}
  start(exec){this.reset();this.exec=exec}
  release(exec){if(this.exec===exec){this.releaseAge=0;this.offset={x:0,y:0}}}
  update(dt){
   if(!this.exec||dt<=0)return;this.age+=dt;
   if(this.releaseAge===null){this.offset={x:-3*Math.min(1,this.age/.24),y:0};return}
   this.releaseAge+=dt;const t=this.releaseAge;
   const k=t<.065?Math.sin(t/.065*Math.PI/2):Math.pow(Math.max(0,1-(t-.065)/.315),2);
   this.offset={x:-this.exec.profile.kick*k,y:-2*Math.sin(Math.min(1,t/.38)*Math.PI)};
   if(t>=.38){this.offset={x:0,y:0};this.exec=null}
  }
 }
 const api={isLowScore,evaluate,DEFINITIONS,makeClips,profile,Motion};root.MugiPrecision=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
