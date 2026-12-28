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
for(const [id,file] of Object.entries({mugi:'../demo-animaciones-v14/art/mugi/walk/spritesheet.png',original:'../../assets/propuestas/sumi_caminata_12_v01/Sumi_12_poses.png',sumi:'../../assets/propuestas/sumi_caminata_12_v01/Sumi_12_poses.png'})){
let im=await loadImage(file),sheet=canvas(1536,1152),frames=[];
for(let i=0;i<12;i++){
let c=canvas(),g=ctx(c),x=i%4*384,y=(i>>2)*384;
g.drawImage(im,-x,-y);
if(id==='sumi'){
let body=canvas(),b=ctx(body),p=hem[i];
b.beginPath();b.moveTo(0,0);b.lineTo(0,330);b.lineTo(93,330);b.lineTo(115,309);b.lineTo(124,309);
for(let j=0;j<p.length;j+=2)b.lineTo(p[j],p[j+1]);
b.lineTo(265,309);b.lineTo(330,295);b.lineTo(384,0);b.closePath();b.clip();b.drawImage(c,0,0);
g.clearRect(0,0,384,384);
let top=ctx(c);const data=b.getImageData(0,0,384,384).data;
let k=0;while(data[4*k+3]<160)k++;
let dy=[24,22,20,21,24,27,25,22,20,21,24,27][i]-Math.floor(k/384);
function leg(near){
const t=(i+(near?8:2))%12,dx=[42,28,14,0,-14,-28,-42,-48,-36,-8,24,42][t],lift=[0,0,0,0,0,0,0,10,21,29,24,12][t];
const X=190+dx,Y=362-lift,H=near?169:210,K=H*.45+X*.55+lift*.65;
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
leg(false);leg(true);const small=canvas(192);ctx(small).drawImage(c,0,0,192,192);g.clearRect(0,0,384,384);g.imageSmoothingEnabled=false;g.drawImage(small,0,0,384,384);g.drawImage(body,0,dy);
let pix=g.getImageData(0,0,384,384);
for(let j=3;j<pix.data.length;j+=4)pix.data[j]=pix.data[j]>=135?255:0;
const visited=new Uint8Array(384*384);
for(let j=0;j<visited.length;j++)if(!visited[j]&&pix.data[j*4+3]){
const q=[j];visited[j]=1;
for(let k=0;k<q.length;k++)for(const n of [q[k]-1,q[k]+1,q[k]-384,q[k]+384])if(!visited[n]&&pix.data[n*4+3]){visited[n]=1;q.push(n)}
if(q.length<65)for(const n of q)pix.data[n*4+3]=0;
}
g.putImageData(pix,0,0);fs.writeFileSync('poses/'+String(i+1).padStart(2,'0')+'.png',c.toBuffer('image/png'));
}
ctx(sheet).drawImage(c,x,y);frames.push(g.getImageData(0,0,384,384))
}
const r=A.analyzeCycle(frames,{fps:12.5,facing:1});fs.writeFileSync(id+'.json',JSON.stringify(r,null,2));console.log(id,r.alternation.verdict,r.perFrame.map(f=>f.bbox.top+'-'+f.bbox.bottom).join(' '));
if(id==='sumi'){fs.writeFileSync('Sumi.png',sheet.toBuffer('image/png'));let mini=canvas(768,576);ctx(mini).drawImage(sheet,0,0,768,576);fs.writeFileSync('preview.png',mini.toBuffer('image/png'))}
}
})();