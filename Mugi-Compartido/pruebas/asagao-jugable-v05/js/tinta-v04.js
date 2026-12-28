// Recursos de actuación. Las imágenes originales se conservan intactas.
self.Tinta04=(()=>{
 function sheet(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function assets(img){
  const a=sheet(768,192),g=a.getContext('2d');g.imageSmoothingEnabled=false;
  for(let k=0;k<4;k++){g.save();g.translate(k*192,0);g.drawImage(img,10,4,172,184);
    g.fillStyle='#19214b';g.fillRect(38,111,19,11);
    g.fillStyle='#090f2d';g.beginPath();g.ellipse(47,116,k===3?5:12,[2,6,10,9][k],0,0,Math.PI*2);g.fill();
    if(k===1||k===2){g.fillStyle='#84edda';g.fillRect(42,117,10,k===1?2:5)}
    if(k===3){g.fillStyle='#8ef3ec';g.fillRect(79,104,4,9);g.fillRect(78,111,6,4)}
    g.restore()}
  return a
 }
 let atlas;
 function retrato(g,img,t,habla,miedo){
  atlas ||= assets(img);let k=habla?[0,1,2,1,0,1][Math.floor(t*12)%6]:miedo?3:0;
  g.clearRect(0,0,g.canvas.width,g.canvas.height);g.imageSmoothingEnabled=false;
  g.drawImage(atlas,k*192,0,192,192,0,Math.round(2*Math.sin(t*4)),g.canvas.width,g.canvas.height)
 }
 function sombra(g,t,k){
  if(!(k>0))return;g.save();g.globalAlpha=.87;g.fillStyle='#11142e';
  for(let i=0;i<240;i++){let y=i*4,dist=Math.abs(y-480),h=k*(54+210*Math.exp(-dist*dist/49000)+24*Math.sin(i*.11+t*2)+14*Math.sin(i*.21-t*3));g.fillRect(y,0,4,Math.round(h/4)*4)}
  g.fillStyle='#161739';for(let i=0;i<9;i++){let p=(t*.62+i*.31)%1,x=170+i*75;g.fillRect(x,Math.round(340*(1-p)),6,Math.ceil(14*k))}
  g.restore()
 }
 function alarm(g,x,y,t){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(-.22);g.fillStyle='#ffe7a8';g.fillRect(-3,-20,6,14);g.fillRect(-3,-2,6,6);g.restore()}
 
function cuaderno(){
 let a=sheet(48,60),g=a.getContext('2d');for(let [c,x,y,w,h] of [['#302636',0,0,48,60],['#ffe4ac',4,4,40,52],['#854153',3,3,42,48],['#bc624d',7,3,37,45],['#ffedc6',12,9,20,9],['#8ed9cb',36,3,4,49]]){g.fillStyle=c;g.fillRect(x,y,w,h)}return a
}
function libreta(img){
 let a=sheet(img.width,img.height),g=a.getContext('2d'),b=cuaderno();g.drawImage(img,0,0);
 for(let y=0;y+384<=a.height;y+=384)for(let x=0;x+384<=a.width;x+=384){
 let d=g.getImageData(x+245,y+216,100,56).data;
 for(let i=99;i>=0;i--){let ys=[];for(let j=0;j<56;j++){let p=(j*100+i)*4;if(d[p+3]>190&&d[p]<108&&d[p+2]<120)ys.push(j)}
 if(ys.length<4)continue;
 g.save();g.globalCompositeOperation='destination-over';g.translate(x+245+i-9,y+216+ys[ys.length>>1]-8);g.imageSmoothingEnabled=false;g.rotate(.13);g.drawImage(b,-24,-30);g.restore();break}
 }return a
}
return {assets,retrato,sombra,alarm,cuaderno,libreta};
})();
