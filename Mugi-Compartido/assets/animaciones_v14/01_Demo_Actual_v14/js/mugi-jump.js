(function(root){'use strict';
class JumpDirector{
 constructor(){this.reset()}
 reset(){this.wasGround=true;this.airTime=0;this.landTime=0;this.phase='ground';this.progress=0;this.pose=null;this.framesSeen=new Set()}
 update(dt,mu){
  if(!Number.isFinite(dt)||dt<0)throw Error('Invalid jump delta');
  const left=mu.f<0,walk=left?'walk_left':'walk',idle=left?'idle_left':'idle';
  if(!mu.ground){
   if(this.wasGround){this.airTime=0;this.landTime=0;this.framesSeen.clear()}
   this.airTime+=dt;this.progress=Math.max(0,Math.min(1,(mu.vy+780)/1560));
   let frame;
   if(this.progress<.10){this.phase='takeoff';frame=1}
   else if(this.progress<.36){this.phase='rise';frame=2}
   else if(this.progress<.61){this.phase='apex';frame=6}
   else if(this.progress<.80){this.phase='fall';frame=5}
   else{this.phase='reach';frame=0}
   this.pose={clip:walk,frame,phase:this.phase};this.framesSeen.add(walk+':'+frame);this.wasGround=false;return this.pose;
  }
  if(!this.wasGround){this.landTime=.14;this.wasGround=true}
  if(this.landTime>0){const elapsed=.14-this.landTime;this.landTime=Math.max(0,this.landTime-dt);this.phase='land';this.pose=elapsed<.05?{clip:walk,frame:10,phase:'land'}:elapsed<.10?{clip:walk,frame:11,phase:'land'}:{clip:idle,frame:0,phase:'land'};return this.pose}
  this.phase='ground';this.pose=null;return null;
 }
}
root.MugiJump={JumpDirector};if(typeof module!=='undefined'&&module.exports)module.exports=root.MugiJump;
})(typeof globalThis!=='undefined'?globalThis:this);
