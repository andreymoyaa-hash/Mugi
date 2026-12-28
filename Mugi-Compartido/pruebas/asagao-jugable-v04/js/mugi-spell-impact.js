/* Salida y golpe de tinta: afecta al hechizo y al monstruo, nunca al dibujo de Mugi. */
(function(root){'use strict';
 const clamp=x=>Math.max(0,Math.min(1,x));
 class Controller{
  constructor(){this.reset()}
  reset(){this.bursts=[];this.launches=[];this.hits=0}
  launch(x,y,reduced){this.launches.push({x,y,age:0,reduced})}
  hit(x,y,reduced){
   this.hits++;const count=reduced?4:14,drops=[];
   for(let i=0;i<count;i++){
    const angle=i<10?(-1.35+i*.29):Math.PI+(i-10)*.63,speed=180+(i*71%210);
    drops.push({vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-30,r:4+(i*3%7),gold:i%4===0});
   }
   this.bursts.push({x,y,age:0,reduced,drops});
  }
  update(dt){if(!(dt>0))return;for(const b of this.bursts)b.age+=dt;for(const b of this.launches)b.age+=dt;this.bursts=this.bursts.filter(b=>b.age<.42);this.launches=this.launches.filter(b=>b.age<.13)}
  drawProjectile(c,p,paint){
   const k=clamp(p.t/p.dur),size=120+32*k;
   c.save();
   if(!p.reduced){
    const dx=p.tx-p.x0,dy=p.ty-p.y0,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(dy,dx));
    const tail=55+75*k,g=c.createLinearGradient(-tail,0,0,0);g.addColorStop(0,'rgba(36,110,111,0)');g.addColorStop(.58,'rgba(43,151,142,.65)');g.addColorStop(1,'rgba(242,196,109,.9)');
    c.beginPath();c.moveTo(-tail,0);c.bezierCurveTo(-tail*.6,-8,-20,-21,12,-10);c.lineTo(12,10);c.bezierCurveTo(-20,21,-tail*.6,8,-tail,0);c.fillStyle=g;c.fill();
    c.strokeStyle='rgba(180,244,223,.7)';c.lineWidth=2;for(const y of [-18,17]){c.beginPath();c.moveTo(-tail*.7,y);c.lineTo(-24,y*.4);c.stroke()}
    c.restore();
   }
   paint(p.exec,p.x,p.y,size,1);c.restore();
  }
  draw(c){
   for(const l of this.launches){if(l.reduced)continue;const u=l.age/.13;c.save();c.globalAlpha*=.55*(1-u);c.strokeStyle='#8ED9CB';c.lineWidth=3;c.beginPath();c.ellipse(l.x,l.y,12+20*u,26+32*u,0,0,Math.PI*2);c.stroke();c.restore()}
   for(const b of this.bursts){
    const t=b.age,u=clamp(t/.42),fade=1-Math.pow(u,1.5);c.save();c.translate(b.x,b.y);c.globalAlpha*=fade;
    if(!b.reduced){
     const pop=1-Math.pow(1-clamp(t/.065),3),radius=48*pop*(1-.35*u);
     const lobes=[];for(let i=0;i<24;i++){const a=i*Math.PI/12,r=radius*(i%2?.72:1+(i*7%5)*.12);lobes.push({x:Math.cos(a)*r,y:Math.sin(a)*r*.79})}
     c.beginPath();c.moveTo((lobes.at(-1).x+lobes[0].x)/2,(lobes.at(-1).y+lobes[0].y)/2);for(let i=0;i<lobes.length;i++){const p=lobes[i],n=lobes[(i+1)%lobes.length];c.quadraticCurveTo(p.x,p.y,(p.x+n.x)/2,(p.y+n.y)/2)}c.closePath();
     const ink=c.createRadialGradient(-12,-14,1,0,0,Math.max(1,radius));ink.addColorStop(0,'#236870');ink.addColorStop(.5,'#123C4C');ink.addColorStop(1,'#091D2D');c.fillStyle=ink;c.fill();c.strokeStyle='#8ED9CB';c.lineWidth=2*(1-u);c.stroke();
     if(t<.16){const ring=t/.16;c.globalAlpha*=1-ring;c.strokeStyle='#F2C46D';c.lineWidth=6*(1-ring)+1;c.beginPath();c.ellipse(0,0,18+80*ring,12+57*ring,-.1,0,Math.PI*2);c.stroke();c.globalAlpha/=Math.max(.001,1-ring)}
    }
    for(const d of b.drops){const x=d.vx*t,y=d.vy*t+260*t*t,scale=(1-.55*u),r=d.r*scale;c.save();c.translate(x,y);c.rotate(Math.atan2(d.vy+520*t,d.vx));
     const g=c.createRadialGradient(0,-r*.35,1,0,0,r*1.8);g.addColorStop(0,d.gold?'#FFE0A3':'#B4F4DF');g.addColorStop(.4,d.gold?'#DCA34B':'#3AAF9F');g.addColorStop(1,'#103245');
     c.beginPath();c.moveTo(r*1.6,0);c.bezierCurveTo(r,-r,-r,-r,-r*1.2,0);c.bezierCurveTo(-r,r,r,r,r*1.6,0);c.fillStyle=g;c.fill();c.fillStyle='#F4F1E9';c.fillRect(0,-r*.45,Math.max(1,r*.4),1.5);c.restore();
    }
    c.restore();
   }
  }
 }
 root.MugiSpellImpact={Controller};if(typeof module!=='undefined'&&module.exports)module.exports=root.MugiSpellImpact;
})(globalThis);
