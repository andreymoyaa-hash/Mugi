/* Uniones por solape circular y orden de capas; los PNG fuente permanecen intactos. */
(function(root){'use strict';
 const BODY=[[0,0],[627,0],[627,430],[457,430],[445,460],[441,480],[442,540],[447,580],[447,627],[0,627]];
 const STRAP=[[398,414],[434,421],[450,475],[449,495],[438,506],[422,494],[411,451]];
 const COLLAR=[[333,398],[449,403],[453,424],[431,446],[401,450],[368,431]];
 const polygon=(c,points)=>{c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath()};
 class Renderer{
  constructor(){this.torsos=new Map();this.hands=new Map();}
  hand(id,img){
   if(this.hands.has(id))return this.hands.get(id);const canvas=document.createElement('canvas');canvas.width=627;canvas.height=627;const c=canvas.getContext('2d');
   c.beginPath();polygon(c,[[195,60],[335,60],[335,292],[375,315],[375,382],[357,422],[337,436],[330,478],[272,483],[253,440],[222,419],[215,315],[235,293]]);c.clip();c.drawImage(img,0,0);this.hands.set(id,canvas);return canvas;
  }
  torso(id,img){
   if(this.torsos.has(id))return this.torsos.get(id);
   const canvas=document.createElement('canvas');canvas.width=627;canvas.height=627;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
   c.beginPath();polygon(c,BODY);polygon(c,STRAP);c.clip();c.drawImage(img,0,0);this.torsos.set(id,canvas);return canvas;
  }
  foreground(c,img,origin,scale){
   c.save();c.translate(Math.round(origin.x),Math.round(origin.y));c.scale(scale,scale);c.beginPath();c.rect(0,0,627,400);polygon(c,COLLAR);polygon(c,STRAP);c.clip();c.imageSmoothingEnabled=false;c.drawImage(img,0,0);c.restore();
  }
  triangle(c,img,src,dst){
   const [a,b,d]=src,[p,q,r]=dst,det=(b.x-a.x)*(d.y-a.y)-(d.x-a.x)*(b.y-a.y);if(Math.abs(det)<1e-6)return;
   const ax=((q.x-p.x)*(d.y-a.y)-(r.x-p.x)*(b.y-a.y))/det,bx=((r.x-p.x)*(b.x-a.x)-(q.x-p.x)*(d.x-a.x))/det;
   const ay=((q.y-p.y)*(d.y-a.y)-(r.y-p.y)*(b.y-a.y))/det,by=((r.y-p.y)*(b.x-a.x)-(q.y-p.y)*(d.x-a.x))/det;
   const center={x:(p.x+q.x+r.x)/3,y:(p.y+q.y+r.y)/3};c.save();c.beginPath();for(const [i,v] of dst.entries()){const x=center.x+(v.x-center.x)*1.006,y=center.y+(v.y-center.y)*1.006;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.clip();c.transform(ax,ay,bx,by,p.x-ax*a.x-bx*a.y,p.y-ay*a.x-by*a.y);c.imageSmoothingEnabled=false;c.drawImage(img,0,0);c.restore();
  }
  arm(c,img,layer,pose){
   // Un tejido continuo y un contorno exterior para los dos huesos.
   const {shoulder:a,elbow:e,wrist:b}=pose,u={x:(e.x-a.x)/pose.upperLength,y:(e.y-a.y)/pose.upperLength},v={x:(b.x-e.x)/pose.lowerLength,y:(b.y-e.y)/pose.lowerLength};
   const factor=pose.physicalScale||1,round=18*factor,start={x:e.x-u.x*round,y:e.y-u.y*round},end={x:e.x+v.x*round,y:e.y+v.y*round},centers=[];
   for(const t of [-.06,.15,.35,.55,.75])centers.push({x:a.x+(e.x-a.x)*t,y:a.y+(e.y-a.y)*t});centers.push(start);
   for(let i=1;i<=6;i++){const t=i/6,k=1-t;centers.push({x:k*k*start.x+2*k*t*e.x+t*t*end.x,y:k*k*start.y+2*k*t*e.y+t*t*end.y})}
   for(const t of [.4,.6,.8,1.06])centers.push({x:e.x+(b.x-e.x)*t,y:e.y+(b.y-e.y)*t});
   const lengths=[0];for(let i=1;i<centers.length;i++)lengths.push(lengths.at(-1)+Math.hypot(centers[i].x-centers[i-1].x,centers[i].y-centers[i-1].y));
   const total=lengths.at(-1),outer=[],inner=[];
   centers.forEach((p,i)=>{const previous=centers[Math.max(0,i-1)],next=centers[Math.min(centers.length-1,i+1)],distance=Math.hypot(next.x-previous.x,next.y-previous.y)||1,n={x:-(next.y-previous.y)/distance,y:(next.x-previous.x)/distance},t=lengths[i]/total,radius=(46-17*t)*factor;
    outer.push([{x:p.x+n.x*radius,y:p.y+n.y*radius},{x:p.x-n.x*radius,y:p.y-n.y*radius}]);inner.push([{x:p.x+n.x*(radius-3*factor),y:p.y+n.y*(radius-3*factor)},{x:p.x-n.x*(radius-3*factor),y:p.y-n.y*(radius-3*factor)}]);});
   c.save();c.beginPath();const boundary=[...outer.map(p=>p[0]),...outer.slice().reverse().map(p=>p[1])];boundary.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle='#292632';c.fill();
   for(let i=0;i<inner.length-1;i++){
    const y0=390+lengths[i]/total*490,y1=390+lengths[i+1]/total*490,uv=[{x:485,y:y0},{x:745,y:y0},{x:485,y:y1},{x:745,y:y1}];
    this.triangle(c,img,[uv[0],uv[1],uv[2]],[inner[i][0],inner[i][1],inner[i+1][0]]);this.triangle(c,img,[uv[1],uv[3],uv[2]],[inner[i][1],inner[i+1][1],inner[i+1][0]]);
   }
   const fold={x:(a.x-e.x)/pose.upperLength+(b.x-e.x)/pose.lowerLength,y:(a.y-e.y)/pose.upperLength+(b.y-e.y)/pose.lowerLength},d=Math.hypot(fold.x,fold.y)||1,n={x:fold.x/d,y:fold.y/d};
   c.restore();
  }
 }
 const api={Renderer,BODY,STRAP,COLLAR};root.MugiJoints=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
