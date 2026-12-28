/* Capas de luz temporales; no cambian las imágenes ni suavizan sus bordes. */
(function(root){'use strict';
 const clamp=x=>Math.max(0,Math.min(1,x));
 const tone=data=>{const k=clamp((data.t-data.writeEnd)/.16);return[Math.round(142+100*k),Math.round(217-21*k),Math.round(203-94*k)].join(',')};
 class Light{
  constructor(){this.mask=null;this.last={motes:0,reflection:0,bloom:0}}
  gradient(c,x,y,r,color,alpha){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(.4,'rgba('+color+','+alpha*.35+')');g.addColorStop(1,'rgba('+color+',0)');return g}
  backdrop(c,data){
   const {t,writeStart,writeEnd,reduced}=data,p=clamp((t-writeStart)/(writeEnd-writeStart)),burst=clamp((t-writeEnd)/.18),strength=reduced?.06:.08+.08*p+.06*burst;
   c.save();c.globalCompositeOperation='screen';c.fillStyle=this.gradient(c,555,260,270,tone(data),strength);c.fillRect(260,35,590,490);c.restore();
  }
  reflected(c,img,origin,size,tip,data){
   if(!this.mask){this.mask=document.createElement('canvas');this.mask.width=480;this.mask.height=270}
   const m=this.mask.getContext('2d');m.setTransform(.5,0,0,.5,0,0);m.globalCompositeOperation='source-over';m.imageSmoothingEnabled=false;m.clearRect(0,0,960,540);m.drawImage(img,Math.round(origin.x),Math.round(origin.y),size,size);
   const complete=data.t>data.writeEnd,intensity=data.reduced?.055:complete?.19:.08+.055*data.pressure;
   m.globalCompositeOperation='source-in';m.fillStyle=this.gradient(m,complete?570:tip.x,complete?255:tip.y,complete?280:195,tone(data),intensity);m.fillRect(0,0,960,540);m.globalCompositeOperation='source-over';
   c.save();c.globalCompositeOperation='screen';c.imageSmoothingEnabled=false;c.drawImage(this.mask,0,0,960,540);c.restore();this.last.reflection=intensity;
  }
  tip(c,tip,data,history){
   const {drawing,pressure,reduced,t}=data;this.last.motes=0;this.last.bloom=0;
   if(!drawing)return;
   c.save();c.globalCompositeOperation='screen';
   const radius=reduced?16:24+8*pressure,intensity=reduced?.2:.34+.14*pressure;
   c.fillStyle=this.gradient(c,tip.x,tip.y,radius,'142,217,203',intensity);c.fillRect(tip.x-radius,tip.y-radius,radius*2,radius*2);
   if(!reduced)for(let i=1;i<=5;i++){
    const previous=history(t-i*.032);if(!previous.drawing)continue;
    const alpha=(1-i/6)*.48,x=previous.x+Math.sin(i*2.1+t*1.4)*5,y=previous.y-i*2.5;
    c.fillStyle=i%2?'rgba(244,241,233,'+alpha+')':'rgba(142,217,203,'+alpha+')';c.fillRect(Math.round(x),Math.round(y),i===1?3:2,2);this.last.motes++;
   }
   const ray=reduced?4:6+2*pressure;c.fillStyle='rgba(244,241,233,.9)';c.fillRect(Math.round(tip.x)-2,Math.round(tip.y)-2,4,4);c.fillStyle='rgba(242,196,109,.65)';c.fillRect(Math.round(tip.x-ray),Math.round(tip.y),Math.round(ray*2),2);c.fillRect(Math.round(tip.x),Math.round(tip.y-ray*.7),2,Math.round(ray*1.4));
   c.restore();this.last.bloom=intensity;
  }
  completion(c,data){
   const u=clamp((data.t-data.writeEnd)/.55);if(u<=0||u>=1||data.reduced)return;
   const pulse=Math.sin(Math.PI*u),radius=(data.glyphSize||236)*.6+25*u,center=data.glyphCenter||{x:560,y:255};c.save();c.globalCompositeOperation='screen';c.globalAlpha*=.55*pulse;c.strokeStyle='#F2C46D';c.lineWidth=3;
   for(const angle of [-.8,2.4]){c.beginPath();c.arc(center.x,center.y,radius,angle,angle+.8);c.stroke()}
   for(let i=0;i<6;i++){const a=i*Math.PI/3-.3,r=radius+18*u,x=Math.round(center.x+Math.cos(a)*r),y=Math.round(center.y+Math.sin(a)*r*.78);c.fillStyle=i%2?'#8ED9CB':'#F2C46D';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+3,y);c.lineTo(x,y+4);c.lineTo(x-3,y);c.closePath();c.fill()}
   c.restore();
  }
 }
 root.MugiCineLight={Light,tone};if(typeof module!=='undefined'&&module.exports)module.exports={Light,tone};
})(globalThis);
