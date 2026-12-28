/* Ulti v13: mismo Mugi, tinta con volumen, duración más ágil. */
(function(root){'use strict';
 const Writing=root.MugiWriting || require('./mugi-writing.js'), Lighting=root.MugiCineLight || require('./mugi-cine-light.js');
 const Life=root.MugiPortraitLife || require('./mugi-portrait-life.js'),Ink=root.MugiInkRibbon || require('./mugi-ink-ribbon.js');
 const DURATION=2.62,WRITE_START=.86,WRITE_END=2.02,EXIT_START=2.32,BASE='art/mugi/cinematic/';
 const ART_SIZE=1254,BRUSH_TIP={x:894,y:583},INK_BOX={x:584,y:143,size:206};
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const prepareGlyph=Writing.prepareGlyph,sample=Writing.sample;
 const buildSchedule=strokes=>Writing.schedule(strokes,WRITE_START,WRITE_END),inkState=Writing.inkState;
 function framing(t,_unused,reduced=false){
  // Todo el retrato comparte una transformación uniforme; ninguna extremidad se estira.
  const scale=reduced?.43:mix(.37,.43,smooth(t/.5));
  const breath=Life.breathAt(t,reduced),origin={x:290-608*scale,y:35-95*scale+breath};
  const brushTip={x:origin.x+BRUSH_TIP.x*scale,y:origin.y+BRUSH_TIP.y*scale};
  return {scale,origin,brushTip,breath,box:{...INK_BOX}};
 }
 class Controller{
  constructor(){this.assets={};this.ready=false;this.error=null;this.surface=null;this.light=new Lighting.Light();this.portrait=new Life.Portrait();this.ribbon=new Ink.Ribbon();this.reset()}
  async load(){
   try{await Promise.all([['stable','left-brush-stable'],['closed','front-closed']].map(([key,name])=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{this.assets[key]=i;resolve()};i.onerror=()=>reject(Error('No cargó '+name));i.src=BASE+name+'.png'})));this.ready=true}catch(e){this.error=String(e)}return this.ready;
  }
  reset(){this.active=false;this.t=0;this.exec=null;this.onDone=null;this.strokes=[];this.schedule=[];this.skipped=false;this.reduced=false;this.lastTip=null;this.lastInkTip=null;this.lastBrushTip=null;this.lastRig=null;this.completions=0;this.exitTarget=null}
  start(exec,glyph,onDone,options={}){
   if(this.active||!this.ready)return false;
   const strokes=prepareGlyph(glyph);if(!strokes.length)return false;
   this.t=0;this.active=true;this.exec=exec;this.onDone=onDone;this.strokes=strokes;this.schedule=buildSchedule(strokes);this.skipped=false;this.reduced=!!options.reducedMotion;this.exitTarget=options.exitTarget||null;this.lastTip=null;this.lastInkTip=null;this.lastBrushTip=null;return true;
  }
  finish(){if(!this.active)return;this.active=false;this.completions++;const cb=this.onDone;this.onDone=null;if(cb)cb()}
  skip(){if(!this.active)return false;this.skipped=true;this.finish();return true}
  update(dt){if(!this.active||!Number.isFinite(dt)||dt<=0)return;this.t=Math.min(DURATION,this.t+dt*(this.reduced?DURATION/.8:1));if(this.t>=DURATION-1e-8){this.t=DURATION;this.finish()}}
  pose(){return this.poseAt(this.t)}
  poseAt(t){return inkState(this.strokes,this.schedule,t)}
  renderBox(t){
   const k=Writing.jerk((t-WRITE_END)/.25),base={x:mix(INK_BOX.x,550,k),y:mix(INK_BOX.y,111,k),size:mix(INK_BOX.size,274,k)};
   if(!this.exitTarget||this.reduced||t<2.22)return base;
   const q=Writing.jerk((t-2.22)/.37),target=this.exitTarget,size=mix(base.size,120,q);
   const center={x:mix(base.x+base.size/2,target.x,q),y:mix(base.y+base.size/2,target.y,q)-Math.sin(q*Math.PI)*22};
   return{x:center.x-size/2,y:center.y-size/2,size};
  }
  inkAt(t){
   const state=this.poseAt(t),box=this.renderBox(t),target={x:box.x+state.point.x*box.size,y:box.y+state.point.y*box.size};
   if(t>=WRITE_START)return{...target,drawing:state.drawing};
   const frame=framing(t,null,this.reduced),p=clamp((t-.28)/(WRITE_START-.28));
   const point=this.reduced?{x:mix(frame.brushTip.x,target.x,Writing.jerk(p)),y:mix(frame.brushTip.y,target.y,Writing.jerk(p))}:Ink.emission(p,frame.brushTip,target);
   return{...point,drawing:t>.22};
  }
  draw(ctx,W=960,H=540){
   if(!this.active||!this.ready)return;
   if(!this.surface){this.surface=document.createElement('canvas');this.surface.width=480;this.surface.height=270}
   const c=this.surface.getContext('2d');c.setTransform(.5,0,0,.5,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,960,540);
   const t=this.t,enter=this.reduced?1:smooth(t/.24),exit=this.reduced?0:smooth((t-EXIT_START)/(DURATION-EXIT_START));
   c.save();c.globalAlpha=enter*(1-exit);c.fillStyle='#0B1523';c.fillRect(0,0,960,540);
   c.fillStyle='#152C3B';c.beginPath();c.moveTo(0,410);c.lineTo(660,0);c.lineTo(960,0);c.lineTo(300,540);c.lineTo(0,540);c.fill();
   c.globalAlpha*=.2;c.strokeStyle='#8ED9CB';c.lineWidth=2;
   for(let i=0;i<7;i++){const y=50+i*73;c.beginPath();c.moveTo(0,y);c.lineTo(960,y-165);c.stroke()}
   c.globalAlpha=enter*(1-exit);
   const frame=framing(t,null,this.reduced),{scale,origin,brushTip}=frame,state=this.pose(),box=this.renderBox(t),tip=this.inkAt(t);
   const lightData={t,writeStart:WRITE_START,writeEnd:WRITE_END,reduced:this.reduced,drawing:tip.drawing,pressure:state.pressure||.6};
   this.light.backdrop(c,lightData);
   const size=Math.round(ART_SIZE*scale);c.drawImage(this.assets.stable,Math.round(origin.x),Math.round(origin.y),size,size);
   this.portrait.drawEyes(c,this.assets.stable,this.assets.closed,t,this.reduced,origin,size);
   this.light.reflected(c,this.assets.stable,origin,size,tip,lightData);
   this.brushLight(c,brushTip,tip,lightData);
   c.save();if(this.exitTarget&&!this.reduced&&t>=2.22)c.globalAlpha=enter;this.drawInk(c,state,box,t);c.restore();
   this.ribbon.draw(c,this,brushTip,lightData);
   this.light.tip(c,tip,lightData,time=>this.inkAt(time));
   // Cambios de trazo: se mueve la gota, sin líneas que unan trazos separados.
   if(t>=WRITE_START&&t<WRITE_END&&!state.drawing){c.save();c.globalCompositeOperation='screen';c.fillStyle='#8ED9CB';c.fillRect(Math.round(tip.x)-2,Math.round(tip.y)-2,4,4);c.restore()}
   lightData.glyphCenter={x:box.x+box.size/2,y:box.y+box.size/2};lightData.glyphSize=box.size;this.light.completion(c,lightData);
   this.lastTip={...tip};this.lastInkTip={...tip};this.lastBrushTip={...brushTip};this.lastBox=box;
   this.lastRig={mode:'rigid-breathing-portrait',hand:'left',scale,origin:{...origin},brushTip:{...brushTip},breath:frame.breath,blink:this.portrait.last.blink,asset:'left-brush-stable.png',deformed:false};
   c.fillStyle='#080F19';c.fillRect(0,0,960,22);c.fillRect(0,514,960,26);c.fillStyle='#EAA078';c.fillRect(0,22,960,2);c.fillRect(0,512,960,2);
   c.font='700 18px system-ui';c.textAlign='left';c.fillStyle='#F4F1E9';c.fillText('MUGI · TINTA VIVA',25,43);
   c.restore();ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(this.surface,0,0,W,H);ctx.restore();
  }
  brushLight(c,brush,tip,data){
   if(data.t<.18||data.t>WRITE_END+.25)return;
   const fade=smooth((data.t-.18)/.12)*(1-smooth((data.t-WRITE_END)/.25));
   c.save();c.globalCompositeOperation='screen';c.globalAlpha*=fade;
   const radius=data.reduced?17:28;c.fillStyle=this.light.gradient(c,brush.x,brush.y,radius,'142,217,203',data.reduced?.22:.38);c.fillRect(brush.x-radius,brush.y-radius,radius*2,radius*2);
   c.fillStyle='#F4F1E9';c.fillRect(Math.round(brush.x)-2,Math.round(brush.y)-2,4,4);
   if(data.t<.37){const r=5+7*smooth((data.t-.18)/.18);c.beginPath();c.moveTo(brush.x,brush.y-r-6);c.bezierCurveTo(brush.x+r*1.3,brush.y-r/2,brush.x+r,brush.y+r,brush.x,brush.y+r);c.bezierCurveTo(brush.x-r,brush.y+r,brush.x-r*1.3,brush.y-r/2,brush.x,brush.y-r-6);c.fillStyle='#318F91';c.fill();c.strokeStyle='#A8F2DB';c.lineWidth=2;c.stroke()}
   c.restore();
  }
  drawInk(c,state,box,t){
   for(let i=0;i<this.strokes.length;i++){
    const fraction=state.fractions[i];if(fraction<=0)continue;
    const stroke=this.strokes[i],points=stroke.points,tip=sample(stroke,fraction),target=fraction*stroke.length;
    const path=()=>{c.beginPath();c.moveTo(box.x+points[0].x*box.size,box.y+points[0].y*box.size);for(let j=1;j<points.length&&stroke.cumulative[j]<target;j++)c.lineTo(box.x+points[j].x*box.size,box.y+points[j].y*box.size);c.lineTo(box.x+tip.x*box.size,box.y+tip.y*box.size)};
    c.lineCap='round';c.lineJoin='round';path();c.strokeStyle='rgba('+Lighting.tone({t,writeEnd:WRITE_END})+',.12)';c.lineWidth=29;c.stroke();
    // Ancho de caligrafía: vientre más cargado, entrada y salida afinadas.
    const visible=[points[0]];for(let j=1;j<points.length&&stroke.cumulative[j]<target;j++)visible.push(points[j]);visible.push(tip);
    for(const outline of [true,false])for(let j=1;j<visible.length;j++){
     const a=visible[j-1],b=visible[j],u=j===visible.length-1?fraction:stroke.cumulative[j]/stroke.length,body=.34+.66*Math.pow(Math.sin(Math.PI*clamp(u)),.45);
     c.beginPath();c.moveTo(box.x+a.x*box.size,box.y+a.y*box.size);c.lineTo(box.x+b.x*box.size,box.y+b.y*box.size);c.lineWidth=(9+8*body)+(outline?5:0);c.strokeStyle=outline?'#122D31':'rgb('+Lighting.tone({t,writeEnd:WRITE_END})+')';c.stroke();
    }
    // Brillo en un solo borde, sin un tubo blanco por todo el centro.
    c.save();c.translate(-1.5,-1.5);path();c.strokeStyle='rgba(244,241,233,.4)';c.lineWidth=1.5;c.stroke();c.restore();
   }
  }
 }
 const api={Controller,framing,DURATION,WRITE_START,WRITE_END,EXIT_START,INK_BOX,ART_SIZE,BRUSH_TIP,prepareGlyph,sample,buildSchedule,inkState};root.MugiCinematic=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
