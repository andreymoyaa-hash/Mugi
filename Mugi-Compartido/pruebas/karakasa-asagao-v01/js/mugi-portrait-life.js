/* Animación de píxeles existentes: el brazo y el pincel siguen siendo una sola pieza. */
(function(root){'use strict';
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function blinkAt(t,reduced=false){
  if(reduced)return 0;
  const start=1.46,close=.065,hold=.045,open=.105,u=t-start;
  if(u<0||u>close+hold+open)return 0;
  if(u<close)return smooth(u/close);
  if(u<close+hold)return 1;
  return 1-smooth((u-close-hold)/open);
 }
 function breathAt(t,reduced=false){return reduced?0:1.8*Math.sin((t-.2)*Math.PI*2/2.65)*smooth(t/.4)}
 // Recortes de front-closed.png. Se reutilizan sus párpados, nunca se genera otra cara.
 const EYES=[
  {source:[198,234,104,84],dest:[396,468,208,168],polygon:[[426,479],[447,468],[480,480],[537,500],[585,505],[597,535],[588,585],[571,611],[537,631],[481,629],[445,611],[424,576]]},
  {source:[329,234,105,84],dest:[658,468,210,168],polygon:[[664,509],[721,493],[768,474],[802,468],[840,491],[849,538],[835,586],[802,614],[764,631],[713,631],[677,613],[663,576]]}
 ];
 class Portrait{
  constructor(){this.last={blink:0,breath:0}}
  drawEyes(c,base,closed,t,reduced,origin={x:0,y:0},size=1254){
   const blink=blinkAt(t,reduced);this.last={blink,breath:breathAt(t,reduced)};
   if(blink<=0)return;
   c.save();c.translate(Math.round(origin.x),Math.round(origin.y));c.scale(size/1254,size/1254);c.imageSmoothingEnabled=false;
   for(const eye of EYES){
    c.save();c.beginPath();eye.polygon.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
    // Solo cubre el área del párpado que se ha cerrado; la pose debajo no cambia.
    c.beginPath();c.rect(eye.dest[0],eye.dest[1],eye.dest[2],eye.dest[3]*blink);c.clip();
    c.drawImage(closed,...eye.source,...eye.dest);
    c.restore();
   }
   c.restore();
  }
 }
 const api={Portrait,blinkAt,breathAt,EYES};root.MugiPortraitLife=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
