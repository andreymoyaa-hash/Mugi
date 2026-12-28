/* Tinta v13: espiral abierta, cuerpo grueso, sombreado líquido y reflejos cortos. */
(function(root){'use strict';
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
 const lerp=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k)});
 function bezier(a,b,c,d,t){const u=1-t;return{x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y}}
 function emission(u,b,target){
  u=clamp(u);const center={x:b.x+86,y:b.y-62},a=Math.PI*.65,r=48;
  const entry={x:center.x+Math.cos(a)*r,y:center.y+Math.sin(a)*r};
  if(u<.18)return bezier(b,{x:b.x+3,y:b.y-40},{x:entry.x+22,y:entry.y+12},entry,u/.18);
  const endAngle=a+Math.PI*2.5,endRadius=17,end={x:center.x+Math.cos(endAngle)*endRadius,y:center.y+Math.sin(endAngle)*endRadius};
  if(u<.77){const v=(u-.18)/.59,angle=a+Math.PI*2.5*v,radius=48-31*v;return{x:center.x+Math.cos(angle)*radius,y:center.y+Math.sin(angle)*radius}}
  return bezier(end,{x:end.x-Math.sin(endAngle)*42,y:end.y+Math.cos(endAngle)*42},{x:target.x-46,y:target.y-34},target,(u-.77)/.23);
 }
 class Ribbon{
  constructor(){this.last={phase:'dormant',samples:0}}
  draw(c,controller,brush,data){
   const t=data.t,start=.22,end=data.writeStart;
   this.last={phase:t<.40?'gather':t<.80?'coil':t<end?'unfurl':t<data.writeEnd?'write':'seal',samples:0,maxRadius:0};
   if(t<start||t>data.writeEnd||data.reduced)return;
   const points=[],flight=t<end,trail=flight?.56:.19;
   for(let i=47;i>=0;i--){const time=t-trail*i/47;if(time<start)continue;const p=controller.inkAt(time);if(t>=end&&!p.drawing){points.length=0;continue}points.push(p)}
   if(points.length<2)return;
   this.last.samples=points.length;
   const left=[],right=[],specular=[];
   for(let i=0;i<points.length;i++){
    const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],dx=next.x-prev.x,dy=next.y-prev.y,d=Math.hypot(dx,dy)||1,u=i/(points.length-1);
    const radius=(flight?12.5:7)*Math.pow(Math.sin(u*Math.PI*.5),.85)*(1+.10*Math.sin(t*12+u*5));this.last.maxRadius=Math.max(this.last.maxRadius,radius);
    left.push({x:points[i].x-dy/d*radius,y:points[i].y+dx/d*radius});right.push({x:points[i].x+dy/d*radius,y:points[i].y-dx/d*radius});
    specular.push({x:points[i].x-dy/d*radius*.42,y:points[i].y+dx/d*radius*.42});
   }
   c.save();c.lineJoin='round';c.lineCap='round';
   const polygon=()=>{c.beginPath();left.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));for(let i=right.length-1;i>=0;i--)c.lineTo(right[i].x,right[i].y);c.closePath()};
   const minY=Math.min(...left.map(p=>p.y),...right.map(p=>p.y)),maxY=Math.max(...left.map(p=>p.y),...right.map(p=>p.y));
   const liquid=c.createLinearGradient(0,minY,0,Math.max(minY+1,maxY));liquid.addColorStop(0,'#59DCBF');liquid.addColorStop(.30,'#319C94');liquid.addColorStop(.67,'#1F6571');liquid.addColorStop(1,'#102F48');
   c.save();c.translate(0,3);polygon();c.fillStyle='rgba(4,20,34,.5)';c.fill();c.restore();
   polygon();c.fillStyle=liquid;c.fill();c.strokeStyle='#9BEAD6';c.lineWidth=2.5;c.stroke();
   // Reflejo que corre sobre el lomo; los huecos dejan leer el volumen oscuro.
   c.globalCompositeOperation='screen';for(const [from,to]of [[.30,.56],[.72,.91]]){c.beginPath();for(let i=Math.floor(specular.length*from);i<Math.floor(specular.length*to);i++){const p=specular[i];i===Math.floor(specular.length*from)?c.moveTo(p.x,p.y):c.lineTo(p.x,p.y)}c.strokeStyle='rgba(218,255,239,.76)';c.lineWidth=flight?3.2:2;c.stroke()}
   const p=points.at(-1),prev=points.at(-2),angle=Math.atan2(p.y-prev.y,p.x-prev.x),radius=flight?13:7.5;
   c.globalCompositeOperation='source-over';c.translate(p.x,p.y);c.rotate(angle);
   c.beginPath();c.moveTo(radius+4,0);c.bezierCurveTo(radius,-radius*1.2,-radius*1.1,-radius,-radius*1.65,0);c.bezierCurveTo(-radius*1.1,radius,radius,radius*1.2,radius+4,0);
   const drop=c.createRadialGradient(2,-radius*.4,1,0,0,radius*1.65);drop.addColorStop(0,'#83F1CF');drop.addColorStop(.4,'#3EB9A8');drop.addColorStop(.78,'#205F70');drop.addColorStop(1,'#11374F');c.fillStyle=drop;c.fill();c.strokeStyle='#B4F4DF';c.lineWidth=2;c.stroke();
   c.beginPath();c.ellipse(2,-radius*.4,radius*.42,radius*.15,-.2,0,Math.PI*2);c.fillStyle='rgba(239,255,241,.9)';c.fill();c.restore();
  }
 }
 const api={Ribbon,emission,bezier};root.MugiInkRibbon=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
