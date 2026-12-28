/* Tiempo de los trazos. La ulti v11 anima tinta autónoma; armPose solo es legado. */
(function(root){'use strict';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
 const jerk=t=>{t=clamp(t);return t*t*t*(10+t*(-15+6*t))};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const unit=(x,y)=>{const d=Math.hypot(x,y)||1;return{x:x/d,y:y/d}};
 function tempo(u){
  u=clamp(u);const a=.17;
  if(u<a)return (u-a/Math.PI*Math.sin(Math.PI*u/a))/(2*(1-a));
  if(u>1-a)return 1-tempo(1-u);
  return (u-a/2)/(1-a);
 }
 function prepareGlyph(glyph){
  return glyph.filter(s=>Array.isArray(s)&&s.length>1).map(stroke=>{
   const points=stroke.map(p=>({x:clamp(p.x),y:clamp(p.y)})),cumulative=[0],pace=[0];let length=0;
   for(let i=1;i<points.length;i++){length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);cumulative.push(length)}
   for(let i=1;i<points.length;i++){
    const a=points[Math.max(0,i-3)],b=points[i-1],c=points[Math.min(points.length-1,i+2)];
    const v=unit(b.x-a.x,b.y-a.y),w=unit(c.x-b.x,c.y-b.y),turn=Math.acos(clamp(v.x*w.x+v.y*w.y,-1,1));
    pace.push(pace.at(-1)+(cumulative[i]-cumulative[i-1])*(1+.7*turn/Math.PI));
   }
   return {points,cumulative,length,pace};
  }).filter(s=>s.length>0);
 }
 function sample(s,progress){
  const target=clamp(progress)*s.length;let i=1;while(i<s.points.length-1&&s.cumulative[i]<target)i++;
  const a=s.points[i-1],b=s.points[i],span=s.cumulative[i]-s.cumulative[i-1],k=span?(target-s.cumulative[i-1])/span:0;
  return{x:mix(a.x,b.x,k),y:mix(a.y,b.y,k)};
 }
 function tangent(s,p){const a=sample(s,Math.max(0,p-.014)),b=sample(s,Math.min(1,p+.014));return unit(b.x-a.x,b.y-a.y)}
 function paced(s,u){
  const target=tempo(u)*s.pace.at(-1);let i=1;while(i<s.pace.length-1&&s.pace[i]<target)i++;
  const span=s.pace[i]-s.pace[i-1],k=span?(target-s.pace[i-1])/span:0;
  return mix(s.cumulative[i-1],s.cumulative[i],k)/s.length;
 }
 function schedule(strokes,start,end){
  const gaps=strokes.slice(1).map((s,i)=>{const a=sample(strokes[i],1),b=sample(s,0);return clamp(.105+Math.hypot(a.x-b.x,a.y-b.y)*.14,.12,.215)});
  const usable=end-start-gaps.reduce((a,b)=>a+b,0),weights=strokes.map(s=>Math.pow(s.length,.8)),total=weights.reduce((a,b)=>a+b,0);let t=start;
  return strokes.map((s,i)=>{const duration=usable*weights[i]/total,slot={start:t,end:t+duration};t+=duration+(gaps[i]||0);return slot});
 }
 function inkState(strokes,slots,t){
  if(!strokes.length)return{point:{x:.7,y:.15},fractions:[],drawing:false,tangent:{x:0,y:-1},pressure:0,index:0,lift:0};
  const fractions=slots.map((slot,i)=>paced(strokes[i],clamp((t-slot.start)/(slot.end-slot.start))));
  for(let i=0;i<slots.length;i++){
   const slot=slots[i];
   if(t<slot.start){
    if(i===0)return{point:sample(strokes[0],0),fractions,drawing:false,tangent:tangent(strokes[0],0),pressure:0,index:0,lift:0};
    const u=clamp((t-slots[i-1].end)/(slot.start-slots[i-1].end)),k=jerk(u),a=sample(strokes[i-1],1),b=sample(strokes[i],0),height=.045+.035*Math.hypot(a.x-b.x,a.y-b.y);
    const v=tangent(strokes[i-1],1),w=tangent(strokes[i],0);
    return{point:{x:mix(a.x,b.x,k),y:mix(a.y,b.y,k)-Math.sin(k*Math.PI)*height},fractions,drawing:false,tangent:unit(mix(v.x,w.x,k),mix(v.y,w.y,k)),pressure:0,index:i,lift:Math.sin(k*Math.PI)};
   }
   if(t<=slot.end){const u=clamp((t-slot.start)/(slot.end-slot.start));return{point:sample(strokes[i],fractions[i]),fractions,drawing:true,tangent:tangent(strokes[i],fractions[i]),pressure:.4+.6*Math.pow(Math.sin(Math.PI*u),.6),index:i,lift:0}}
  }
  return{point:sample(strokes.at(-1),1),fractions,drawing:false,tangent:tangent(strokes.at(-1),1),pressure:0,index:strokes.length-1,lift:0};
 }
 function bezier(a,b,c,d,t){const u=1-t;return{x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,y:u*u*u*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t*t*t*d.y}}
 function polarArc(a,b,center,t){const aa=Math.atan2(a.y-center.y,a.x-center.x),ab=Math.atan2(b.y-center.y,b.x-center.x),angle=aa+wrap(ab-aa)*t,r=mix(Math.hypot(a.x-center.x,a.y-center.y),Math.hypot(b.x-center.x,b.y-center.y),t);return{x:center.x+Math.cos(angle)*r,y:center.y+Math.sin(angle)*r}}
 function pointAt(t,strokes,slots,config){
  const state=inkState(strokes,slots,t),box=config.box,p={x:box.x+state.point.x*box.size,y:box.y+state.point.y*box.size};
  if(t<config.writeStart){
   const k=jerk((t-.32)/(config.writeStart-.32));
   const rest=config.restTip||{x:755,y:300};return {state,tip:config.shoulder?polarArc(rest,p,config.shoulder,k):bezier(rest,{x:780,y:240},{x:p.x+30,y:p.y+20},p,k)};
  }
  if(t>config.writeEnd){
   const k=jerk((t-config.writeEnd)/.42),v=state.tangent;
   const rest=config.restEnd||{x:750,y:310};return{state,tip:config.shoulder?polarArc(p,rest,config.shoulder,k):bezier(p,{x:p.x+v.x*24,y:p.y+v.y*24},{x:775,y:280},rest,k)};
  }
  return{state,tip:p};
 }
 function armPose(t,strokes,slots,rig,shoulder,config){
  const factor=config.physicalScale||1,current=pointAt(t,strokes,slots,{...config,shoulder}),scale=rig.armCalibration.forearmScale*factor,upper=rig.armCalibration.upperLength*factor,lower=rig.armCalibration.forearmLength*factor;
  let rotation=0,weight=0;for(let i=0;i<10;i++){const lag=i/180,state=inkState(strokes,slots,Math.max(0,t-lag)),w=Math.exp(-lag/.025);rotation+=clamp(-.03+.07*state.tangent.x-.035*state.tangent.y,-.12,.12)*w;weight+=w}rotation/=weight;
  const ca=Math.cos(rotation),sa=Math.sin(rotation),offset={x:(rig.wrist[0]-rig.tip[0])*scale,y:(rig.wrist[1]-rig.tip[1])*scale};
  const handOffset={x:ca*offset.x-sa*offset.y,y:sa*offset.x+ca*offset.y},rawWrist={x:current.tip.x+handOffset.x,y:current.tip.y+handOffset.y};
  const dx=rawWrist.x-shoulder.x,dy=rawWrist.y-shoulder.y,d=Math.max(.001,Math.hypot(dx,dy)),reach=clamp(d,Math.abs(lower-upper)+4*factor,lower+upper-4*factor),u=unit(dx,dy);
  const wrist={x:shoulder.x+u.x*reach,y:shoulder.y+u.y*reach},tip={x:wrist.x-handOffset.x,y:wrist.y-handOffset.y};
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach),height=Math.sqrt(Math.max(0,upper*upper-along*along));
  const joint={x:shoulder.x+u.x*along-u.y*height,y:shoulder.y+u.y*along+u.x*height};
  return{...current,tip,wrist,rotation,scale,cuff:joint,elbow:joint,shoulder,physicalScale:factor,upperLength:upper,lowerLength:lower,projected:Math.abs(d-reach)>.001};
 }
 function elbow(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.001,Math.hypot(dx,dy)),reach=clamp(d,14.1,261.9),upper=138,lower=124;
  const x=(upper*upper-lower*lower+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,upper*upper-x*x));
  return{x:a.x+dx/d*x-dy/d*h,y:a.y+dy/d*x+dx/d*h};
 }
 const api={jerk,tempo,wrap,prepareGlyph,sample,tangent,schedule,inkState,pointAt,armPose,elbow};root.MugiWriting=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
