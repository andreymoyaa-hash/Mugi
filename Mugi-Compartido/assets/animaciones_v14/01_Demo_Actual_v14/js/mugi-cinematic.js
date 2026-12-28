/* Cinemática frontal original. No modifica los atlas de plataformas. */
(function(root){'use strict';
 const Writing=root.MugiWriting || require("./mugi-writing.js"), Lighting=root.MugiCineLight || require("./mugi-cine-light.js");
 const DURATION=3.32,WRITE_START=.74,WRITE_END=2.55,EXIT_START=3.02,BASE='art/mugi/cinematic/';
 const INK_BOX={x:600,y:170,size:130};
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const prepareGlyph=Writing.prepareGlyph,sample=Writing.sample;
 const buildSchedule=strokes=>Writing.schedule(strokes,WRITE_START,WRITE_END);
 const inkState=Writing.inkState;
 function framing(t,rig,reduced=false){
  const scale=reduced?1:mix(.77,1.13,smooth(t/.52))-.13*smooth((t-.55)/.28)-.02*smooth((t-WRITE_END)/.3);
  const origin={x:480-313*scale,y:20-50*scale},physicalScale=scale/1.13;
  const shoulder={x:origin.x+rig.shoulder[0]*scale,y:origin.y+rig.shoulder[1]*scale};
  const box={x:shoulder.x-2.04*physicalScale,y:shoulder.y-285.05*physicalScale,size:130*physicalScale};
  return{origin,scale,physicalScale,shoulder,box,restTip:{x:shoulder.x+152.96*physicalScale,y:shoulder.y-155.05*physicalScale},restEnd:{x:shoulder.x+147.96*physicalScale,y:shoulder.y-145.05*physicalScale}};
 }
 class Controller{
  constructor(){this.assets={};this.ready=false;this.error=null;this.surface=null;this.light=new Lighting.Light();this.joints=new (root.MugiJoints || require("./mugi-joints.js")).Renderer();this.reset()}
  async load(){
   try{await Promise.all(['front-open','front-closed','front-focus','left-arm-brush','upper-sleeve'].map(id=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{this.assets[id]=img;resolve()};img.onerror=()=>reject(Error('No cargó '+id));img.src=BASE+id+'.png'})));this.ready=true}catch(e){this.error=String(e)}return this.ready;
  }
  reset(){this.active=false;this.t=0;this.exec=null;this.onDone=null;this.strokes=[];this.schedule=[];this.skipped=false;this.reduced=false;this.lastTip=null;this.lastRig=null;this.completions=0}
  start(exec,glyph,onDone,options={}){
   if(this.active||!this.ready)return false;
   const strokes=prepareGlyph(glyph);if(!strokes.length)return false;
   this.t=0;this.active=true;this.exec=exec;this.onDone=onDone;this.strokes=strokes;this.schedule=buildSchedule(strokes);this.skipped=false;this.reduced=!!options.reducedMotion;this.lastTip=null;return true;
  }
  finish(){if(!this.active)return;this.active=false;this.completions++;const cb=this.onDone;this.onDone=null;if(cb)cb()}
  skip(){if(!this.active)return false;this.skipped=true;this.finish();return true}
  update(dt){if(!this.active||!Number.isFinite(dt)||dt<=0)return;this.t=Math.min(DURATION,this.t+dt*(this.reduced?DURATION/.8:1));if(this.t>=DURATION-1e-8){this.t=DURATION;this.finish()}}
  pose(){return this.poseAt(this.t)}
  poseAt(t){return inkState(this.strokes,this.schedule,t)}
  draw(ctx,W=960,H=540){
   if(!this.active||!this.ready)return;
   if(!this.surface){this.surface=document.createElement('canvas');this.surface.width=480;this.surface.height=270}
   const c=this.surface.getContext('2d');c.setTransform(.5,0,0,.5,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,960,540);
   const t=this.t,enter=this.reduced?1:smooth(t/.24),exit=this.reduced?0:smooth((t-EXIT_START)/(DURATION-EXIT_START));
   c.save();c.globalAlpha=enter*(1-exit);c.fillStyle='#0B1523';c.fillRect(0,0,960,540);
   // Bandas y rayos de tinta propios; la letra permanece por delante del personaje.
   c.fillStyle='#152C3B';c.beginPath();c.moveTo(0,410);c.lineTo(660,0);c.lineTo(960,0);c.lineTo(300,540);c.lineTo(0,540);c.fill();
   c.globalAlpha*=.3;c.strokeStyle='#8ED9CB';c.lineWidth=2;
   for(let i=0;i<7;i++){const y=50+i*73;c.beginPath();c.moveTo(0,y);c.lineTo(960,y-165);c.stroke()}
   c.globalAlpha=enter*(1-exit);
   const rig=root.MUGI_CINEMATIC_RIG,frame=framing(t,rig,this.reduced),{scale,origin,shoulder,box}=frame;
   const body=t<.31?'front-open':t<.6?'front-closed':'front-focus';
   const state=this.pose(),size=box.size;
   const pose=Writing.armPose(t,this.strokes,this.schedule,rig,shoulder,{writeStart:WRITE_START,writeEnd:WRITE_END,...frame});
   this.lastBox=box;
   const {tip,cuff,rotation}=pose,armScale=pose.scale;
   const lightData={t,writeStart:WRITE_START,writeEnd:WRITE_END,reduced:this.reduced,drawing:state.drawing,pressure:state.pressure};
   this.light.backdrop(c,lightData);
   const torso=this.joints.torso(body,this.assets[body]);
   c.drawImage(torso,Math.round(origin.x),Math.round(origin.y),Math.round(627*scale),Math.round(627*scale));
   this.joints.arm(c,this.assets['upper-sleeve'],rig.upperSleeve,pose);
   this.joints.foreground(c,this.assets[body],origin,scale);
   const hand=this.joints.hand('left-hand',this.assets['left-arm-brush']);
   c.save();c.globalAlpha*=smooth((t-.24)/.2);c.translate(Math.round(tip.x),Math.round(tip.y));c.rotate(rotation);c.scale(armScale,armScale);c.imageSmoothingEnabled=false;
   c.drawImage(hand,-rig.tip[0],-rig.tip[1]);c.restore();
   this.lastTip={...tip}; this.lastRig={tip:{...tip},cuff,shoulder,rotation,scale:armScale,hand:"left",elbow:pose.elbow,wrist:pose.wrist,upperLength:pose.upperLength,lowerLength:pose.lowerLength,projected:pose.projected};
   this.light.reflected(c,torso,origin,Math.round(627*scale),tip,lightData);
   const bloom=Writing.jerk((t-WRITE_END)/.32),renderBox={x:mix(box.x,442,bloom),y:mix(box.y,135,bloom),size:mix(box.size,236,bloom)};
   lightData.glyphCenter={x:renderBox.x+renderBox.size/2,y:renderBox.y+renderBox.size/2};lightData.glyphSize=renderBox.size;
   this.drawInk(c,state,renderBox,t);
   this.light.tip(c,tip,lightData,time=>{const p=this.poseAt(time);return{x:box.x+p.point.x*size,y:box.y+p.point.y*size,drawing:p.drawing}});
   this.light.completion(c,lightData);
   // Bordes de encuadre; ni destello blanco ni movimiento de cámara continuo.
   c.fillStyle='#080F19';c.fillRect(0,0,960,22);c.fillRect(0,514,960,26);c.fillStyle='#EAA078';c.fillRect(0,22,960,2);c.fillRect(0,512,960,2);
   c.font='700 18px system-ui';c.textAlign='left';c.fillStyle='#F4F1E9';c.fillText('MUGI · TRAZO DEL ÁLBUM',25,43);
   c.restore();ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(this.surface,0,0,W,H);ctx.restore();
  }
  drawInk(c,state,box,t){
   for(let i=0;i<this.strokes.length;i++){
    const fraction=state.fractions[i];if(fraction<=0)continue;
    const stroke=this.strokes[i],points=stroke.points,tip=sample(stroke,fraction),target=fraction*stroke.length;
    const path=()=>{c.beginPath();c.moveTo(box.x+points[0].x*box.size,box.y+points[0].y*box.size);for(let j=1;j<points.length&&stroke.cumulative[j]<target;j++)c.lineTo(box.x+points[j].x*box.size,box.y+points[j].y*box.size);c.lineTo(box.x+tip.x*box.size,box.y+tip.y*box.size)};
    c.lineCap='round';c.lineJoin='round';path();c.strokeStyle='rgba('+Lighting.tone({t,writeEnd:WRITE_END})+',.15)';c.lineWidth=25;c.stroke();path();c.strokeStyle='#122D31';c.lineWidth=17;c.stroke();path();c.strokeStyle='rgb('+Lighting.tone({t,writeEnd:WRITE_END})+')';c.lineWidth=10;c.stroke();path();c.strokeStyle='#F4F1E9';c.lineWidth=3;c.stroke();
   }
  }
 }
 const api={Controller,framing,DURATION,WRITE_START,WRITE_END,EXIT_START,INK_BOX,prepareGlyph,sample,buildSchedule,inkState};root.MugiCinematic=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
