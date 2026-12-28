(function(root){'use strict';
const SETTINGS={maxParticles:4,firstDrip:1.1,dripMin:2.8,dripMax:4.4,glowAlpha:.16,happyRate:1.6,retryRate:1.6};
class IdleDirector{
 constructor(random=Math.random){this.random=random;this.reset()}
 reset(){this.clock=0;this.nextBlink=3200+this.random()*2200;this.clip=null;this.sequence=[];this.cursor=0;this.elapsed=0;this.blinks=0;this.blinkTimes=[];this.full=false}
 _sequence(id,full){const closed=id==='idle_left'?[9,10,11]:[6,7,8];return Array.from({length:16},(_,i)=>i).filter(i=>full||!closed.includes(i)).map(frame=>({frame,ms:full&&closed.includes(frame)?(frame===closed[1]?65:45):120,closed:closed.includes(frame)}))}
 frameFor(id){if(!this.sequence.length)return 0;const seq=id===this.clip?this.sequence:this._sequence(id,this.full),index=Math.min(seq.length-1,Math.floor(this.cursor/this.sequence.length*seq.length));return seq[index].frame}
 sample(ms,id){
  if(!this.sequence.length){this.clip=id;this.sequence=this._sequence(id,false)}
  if(this.clip!==id){const phase=this.cursor/this.sequence.length;this.clip=id;this.sequence=this._sequence(id,this.full);this.cursor=Math.min(this.sequence.length-1,Math.floor(phase*this.sequence.length))}
  this.clock+=ms;this.elapsed+=ms;
  while(this.elapsed>=this.sequence[this.cursor].ms){this.elapsed-=this.sequence[this.cursor].ms;const was=this.sequence[this.cursor].closed;this.cursor++;
   if(this.cursor>=this.sequence.length){this.full=this.clock>=this.nextBlink;this.sequence=this._sequence(id,this.full);this.cursor=0}
   if(this.full&&this.sequence[this.cursor].closed&&!was){this.blinks++;this.blinkTimes.push(this.clock);this.nextBlink=this.clock+3200+this.random()*2200}
  }
  return this.sequence[this.cursor].frame;
 }
}
function pixel(ctx,x,y,w,h,color,alpha){const m=ctx.getTransform();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fillRect(Math.round(m.a*x+m.c*y+m.e),Math.round(m.b*x+m.d*y+m.f),Math.max(1,Math.round(w*Math.abs(m.a))),Math.max(1,Math.round(h*Math.abs(m.d))));ctx.restore()}
class BrushFX{
 constructor(random=Math.random){this.random=random;this.enabled=true;this.reset()}
 reset(){this.time=0;this.idleTime=0;this.nextDrip=SETTINGS.firstDrip;this.particles=[];this.flashT=0;this.flashStrength=1;this.tip=null;this.floor=440;this.walk=false;this.writing=false;this.vx=0;this.sway=0;this.emitted=0;this.maxSeen=0}
 flash(strength=1){this.flashStrength=Math.max(0,Math.min(1,strength));this.flashT=.22}
 update(dt,info={}){
  if(!Number.isFinite(dt)||dt<0)throw Error('Invalid effect delta');this.time+=dt;this.flashT=Math.max(0,this.flashT-dt);this.tip=info.tip||null;this.floor=info.floor??440;this.walk=!!info.walk;this.writing=!!info.writing;this.vx=info.vx||0;
  this.sway+=(Math.max(-1,Math.min(1,-this.vx/270))*1.1-this.sway)*Math.min(1,dt*9);
  const eligible=this.enabled&&(info.idle||info.walk)&&!this.writing&&info.ground!==false&&this.tip;
  if(eligible){this.idleTime+=dt;if(this.idleTime>=this.nextDrip){this.idleTime=0;this.nextDrip=SETTINGS.dripMin+this.random()*(SETTINGS.dripMax-SETTINGS.dripMin)+(this.walk?.6:0);this._drip()}}else if(this.writing)this.idleTime=0;
  const add=[];
  for(const p of this.particles){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt+.5*p.gravity*dt*dt;p.vy+=p.gravity*dt;if(p.kind==='drop'&&p.y>=p.floor){p.dead=true;for(const vx of [-16,0,16])add.push({kind:'splash',x:p.x,y:p.floor-1,vx,vy:-20,gravity:160,age:0,life:.22})}if(p.age>=p.life)p.dead=true}
  this.particles=this.particles.filter(p=>!p.dead);for(const p of add)if(this.particles.length<SETTINGS.maxParticles)this.particles.push(p);
  if(!this.enabled)this.particles=[];this.maxSeen=Math.max(this.maxSeen,this.particles.length);
 }
 _drip(){if(!this.tip||this.particles.length>=SETTINGS.maxParticles||this.writing||!this.enabled)return false;this.particles.push({kind:'drop',x:this.tip.x,y:this.tip.y+3,vx:this.vx*.10,vy:15,gravity:420,age:0,life:1.1,floor:this.floor});this.emitted++;return true}
 emitOnce(){const ok=this._drip();if(ok){this.idleTime=0;this.nextDrip=SETTINGS.dripMin+this.random()*(SETTINGS.dripMax-SETTINGS.dripMin)}return ok}
 draw(ctx){if(!this.enabled)return;
  if(this.tip){const p=this.tip,glow=this.writing ? .025 : .07+SETTINGS.glowAlpha*.5*(.5+.5*Math.sin(this.time*1.8));
   pixel(ctx,p.x-3,p.y-3,7,7,'#8ED9CB',glow);pixel(ctx,p.x-1,p.y-1,3,3,'#B3F1DB',glow);
   if(!this.writing){const wobble=this.walk?Math.sin(this.time*11)*.9:0,grow=Math.max(0,Math.min(1,(this.idleTime-this.nextDrip+.9)/.9)),height=2+Math.floor(grow*2),x=p.x+this.sway+wobble;pixel(ctx,x-1,p.y+1,3,height,'#74D3BC',.9);pixel(ctx,x,p.y+1,1,height,'#152936',1);pixel(ctx,x-1,p.y+1,1,1,'#E9FFF3',.9)}
   if(this.flashT>0){const alpha=this.flashT/.22*.48*this.flashStrength;pixel(ctx,p.x-2,p.y,5,1,'#8ED9CB',alpha);pixel(ctx,p.x,p.y-2,1,5,'#F4F1E9',alpha*.8)}
  }
  for(const p of this.particles){const alpha=Math.min(1,(p.life-p.age)/.12)*.95;
   if(p.kind==='drop'){pixel(ctx,p.x-1,p.y,2,1,'#8EE8CF',alpha);pixel(ctx,p.x-2,p.y+1,4,3,'#74D3BC',alpha);pixel(ctx,p.x-1,p.y+4,2,1,'#74D3BC',alpha);pixel(ctx,p.x-1,p.y+1,2,3,'#152936',alpha);pixel(ctx,p.x-1,p.y+1,1,1,'#E9FFF3',alpha)}
   else pixel(ctx,p.x,p.y,2,2,'#8EE8CF',alpha);
  }
 }
}
class Controller{
 constructor(random=Math.random){this.idle=new IdleDirector(random);this.brush=new BrushFX(random);this.resetReaction()}
 resetReaction(){this.retryPending=false;this.retrying=false;this.retryCooldown=0}
 reset(){this.idle.reset();this.brush.reset();this.resetReaction()}
 retry(){if(this.retryCooldown<=0){this.retryPending=true;this.retryCooldown=.8}}
 update(dt,info){this.retryCooldown=Math.max(0,this.retryCooldown-dt);this.brush.update(dt,info)}
}
root.MugiLife={Controller,IdleDirector,BrushFX,SETTINGS};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MugiLife;
})(typeof globalThis!=='undefined'?globalThis:this);
