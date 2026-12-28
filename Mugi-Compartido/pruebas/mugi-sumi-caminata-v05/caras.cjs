const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),A=require('../../academia-2d/herramientas/animation-studio/js/analysis.js');
process.chdir(__dirname);
const canvas=(w=384,h=w)=>createCanvas(w,h),ctx=c=>c.getContext('2d');
const hem=[
[131,293,164,306,199,312,260,294],
[134,287,167,298,201,305,260,289],
[137,282,166,294,195,293,216,284,244,282,261,294],
[143,286,169,296,198,296,221,287,245,284,264,296],
[145,287,172,296,196,293,211,284,230,284,253,293,262,293],
[143,288,175,300,199,300,221,296,257,288],
[139,288,166,298,195,297,213,290,231,284,245,286,261,292],
[140,285,174,299,199,300,224,288,247,281,263,291],
[134,286,164,297,192,296,218,282,239,283,261,295],
[132,285,160,296,193,297,218,281,234,280,261,293],
[131,286,164,299,203,302,261,291],
[131,293,166,305,200,308,260,294]];
(async()=>{
const folder='../../assets/propuestas/sumi_';
const head=await loadImage(folder+'capas_v02/cabeza_base.png');
for(const face of ['Sumi','medio','cerrado','alegria','sorpresa','concentracion']){
const blink=face==='medio'||face==='cerrado';
const exp=face==="Sumi"?null:await loadImage(folder+(blink?'capas_v02/ojos_'+(face==='medio'?'medio_cerrados':'cerrados')+'.png':'expresiones_v01/sumi_'+face+'_v02.png'));
for(const [id,file] of Object.entries({mugi:'../demo-animaciones-v14/art/mugi/walk/spritesheet.png',original:'../../assets/propuestas/sumi_caminata_12_v01/Sumi_12_poses.png',sumi:'../../assets/propuestas/sumi_caminata_12_v01/Sumi_12_poses.png'})){
if(id!=="sumi")continue;let im=await loadImage(file),sheet=canvas(1536,1152),frames=[];
for(let i=0;i<12;i++){
let c=canvas(),g=ctx(c),x=i%4*384,y=(i>>2)*384;
g.drawImage(im,-x,-y);
if(id==='sumi'){
g.clearRect(0,0,384,384);
const dy=[0,-2,-7,-11,-3,-3,-6,-8,-10,-6,-2,1][i];
function leg(near){
const t=(i+(near?8:2))%12,dx=[42,28,14,0,-14,-28,-42,-36,-21,1,24,40][t],lift=[0,0,0,0,0,0,0,10,21,29,24,12][t];
const X=195+dx,Y=362-lift,H=near?169:210,K=H*.45+X*.55+lift*.65;
g.lineCap='round';g.lineJoin='round';
function stroke(col,w,shift=0){
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(H,288+dy+shift);g.quadraticCurveTo(K+11,317-lift*.7+shift,X-6,Y-31+shift);g.stroke()
}
stroke('#321e19',59);stroke(near?'#875341':'#674133',49);stroke(near?'#ac7458':'#885c46',40,-5);
g.save();g.translate(X,Y);g.rotate([0,0,0,0,0,0,0,.24,.38,.13,-.22,-.19][t]);
g.beginPath();g.moveTo(-33,-6);g.lineTo(-31,-25);g.lineTo(-18,-31);g.lineTo(15,-28);g.lineTo(34,-16);g.lineTo(34,0);g.lineTo(-32,0);g.clip();
g.drawImage(im,-243,-362);
if(!near){g.globalCompositeOperation='source-atop';g.fillStyle='#160e1044';g.fillRect(-34,-32,70,32)}g.restore()
}
g.fillStyle='#321e19';g.beginPath();g.ellipse(198,280+dy,61,44,0,0,7);g.fill();g.fillStyle='#935f48';g.beginPath();g.ellipse(198,280+dy,56,39,0,0,7);g.fill();
leg(false);leg(true);const small=canvas(192);ctx(small).drawImage(c,0,0,192,192);g.clearRect(0,0,384,384);g.imageSmoothingEnabled=false;g.drawImage(small,0,0,384,384);const phase=(i-4.25)*Math.PI/6, swing=Math.cos(phase), beat=Math.sin(phase*2);
const rise=[0,-2,-3,-2,0,2,1,-2,-3,-2,0,2][i];
const rot=(x,y,a)=>{g.translate(x,y);g.rotate(a);g.translate(-x,-y)};
function poly(p){g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath()}
function sprite(p){g.save();poly(p);g.clip();g.drawImage(im,0,0,384,384,0,0,384,384);g.restore()}
function fill(p,col){poly(p);g.fillStyle=col;g.fill()}
g.save();g.translate(0,rise);
g.save();rot(156,279,.19*Math.sin(phase-.75)+.076*Math.cos(phase*2-1));
g.fillStyle='#35221c';g.beginPath();g.ellipse(124,270,53,34,.45,0,7);g.fill();
g.fillStyle='#885640';g.beginPath();g.ellipse(124,269,50,31,.45,0,7);g.fill();
g.fillStyle='#35221c';g.beginPath();g.arc(99,264,44,0,7);g.fill();
g.fillStyle='#885640';g.beginPath();g.arc(99,264,40,0,7);g.fill();
g.fillStyle='#b77e60';g.beginPath();g.ellipse(119,268,34,27,.4,0,7);g.fill();
sprite([34,232,102,232,104,241,110,269,81,300,34,308]);
fill([97,255,116,243,145,267,135,292,111,291,95,284],'#b77e60');
g.restore();
g.translate(Math.round(-3*swing),0);rot(202,289,.033*Math.sin(phase-.3)+.013*beat);
g.save();rot(250,201,-.117*swing);g.translate(0,Math.round(3*Math.sin(phase+.45)));
sprite([251,186,326,184,326,290,270,285,260,252]);g.restore();
fill([135,230,163,188,206,174,251,186,267,215,278,299,262,309,256,291,201,312,154,306,126,296,126,261],'#2f241e');
fill([139,232,164,191,195,182,255,198,269,262,274,297,265,302,252,284,198,307,154,301,131,293,131,264],'#6c8469');
fill([131,270,157,245,184,229,200,234,181,270,149,299,131,293],'#526956');
sprite([191,182,255,182,265,206,261,215,268,275,277,284,277,308,263,309,260,294,201,312,168,306,169,276,193,242]);
g.save();rot(173,205,-.205+.325*swing);
sprite([120,241,160,178,190,181,198,197,195,230,179,257,164,271,153,274,143,283,136,284,89,325,76,323,78,312,115,277,113,263,117,250,124,245]);
g.restore();
g.save();rot(211,176,-.024*Math.sin(phase-.8)+.016*Math.sin(2*phase-1));g.translate(0,Math.round(0.65*Math.cos(phase*2)));
sprite([80,0,340,0,340,180,254,186,238,186,230,199,214,189,171,185,80,160]);
g.save();g.beginPath();
for(const [cx,cy,rx,ry] of [[207,125,24,23],[268,118,19,20],...(blink?[]:[[243,158,25,15]])]){g.moveTo(cx+rx,cy);g.ellipse(cx,cy,rx,ry,0,0,Math.PI*2)}
g.clip();g.imageSmoothingEnabled=false;
if(blink)g.drawImage(head,32,-2,384,384);
if(exp)g.drawImage(exp,32,-2,384,384);g.restore();g.restore();g.restore();
let pix=g.getImageData(0,0,384,384);
for(let j=3;j<pix.data.length;j+=4)pix.data[j]=pix.data[j]>=135?255:0;
const visited=new Uint8Array(384*384);
for(let j=0;j<visited.length;j++)if(!visited[j]&&pix.data[j*4+3]){
const q=[j];visited[j]=1;
for(let k=0;k<q.length;k++)for(const n of [q[k]-1,q[k]+1,q[k]-384,q[k]+384])if(!visited[n]&&pix.data[n*4+3]){visited[n]=1;q.push(n)}
if(q.length<65)for(const n of q)pix.data[n*4+3]=0;
}
g.putImageData(pix,0,0);
}
ctx(sheet).drawImage(c,x,y);frames.push(g.getImageData(0,0,384,384))
}
const r=A.analyzeCycle(frames,{fps:12.5,facing:1});fs.writeFileSync(face+'.json',JSON.stringify(r,null,2));console.log(id,r.alternation.verdict,r.perFrame.map(f=>f.bbox.top+'-'+f.bbox.bottom).join(' '));
if(id==='sumi'){fs.writeFileSync(face+'.png',sheet.toBuffer('image/png'));let mini=canvas(768,576);ctx(mini).drawImage(sheet,0,0,768,576);fs.writeFileSync(face+'-preview.png',mini.toBuffer('image/png'))}
}
}})();