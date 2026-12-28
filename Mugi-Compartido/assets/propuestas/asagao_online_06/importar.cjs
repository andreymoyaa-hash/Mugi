const fs=require("fs"),{createCanvas:C,loadImage:L}=require("@napi-rs/canvas"),src="entregas/Gemini-Online-Asagao-v06/",files=fs.readdirSync(src).filter(x=>x.startsWith("Gemini")),out="assets/propuestas/asagao_online_06/",write=(p,c)=>fs.writeFileSync(out+p,c.toBuffer("image/png"));
const specs=[
'suzuri 6 descubre tentacion corrupcion poder',
'karakasa 9 apunta prepara_lengua lanzamiento recupera',
'suzuri 2 despertar','karakasa 21 normal perfecto agotado purificacion','suzuri 3 asombro','suzuri 1 dormido',
'karakasa 5 reposo impulso aire aterrizaje','karakasa 13 prepara_giro abre giro mareo',
'portal 1 trazo grieta parcial abierto','suzuri 10 trazo sorpresa liberacion libre',
'fondos 1 mundo_tinta','fondos 2 mundo_humano','yokai 1 karakasa_tinta chochin bakezori vasija',
'pinceles 1 ancestral corrompido ceremonial restaurado','archivo/arcoiris 1 cerrado tinta parcial completo',
'archivo/estampas 1 tinta ventana portal estacion','archivo/conceptos 1 dormido luz portal salida',
'accidente 1 invitacion choque desesperacion rescate','karakasa 1 paraguas_rojo tinta absorcion jefe_rojo',
'suzuri 4 fascinacion obsesion anterior_a anterior_b','karakasa 17 carga_lluvia eleva lluvia descenso','fondos 3 album_banca']
const items=[],archive=[]
async function main(){
if(files.length!==22)throw Error("Verificar fuentes")
for(let [i,s] of specs.entries()){
let [group,num,...names]=s.split(' '),file=files[i],im=await L(src+file),n=names.length===4?2:1,w=im.width/n,h=im.height/n
for(let [j,name] of names.entries()){
let g=i===19&&j>1?'archivo/pincel_antiguo':group,id=g+'/'+String(+num+j).padStart(2,'0')+'_'+name,p=id+(i===10||i===11||i===21?'.jpeg':'.png')
fs.mkdirSync(out+g,{recursive:true})
let x=j%2*w,y=(j>>1)*h,obj={id,path:p,source:file,rect:[x,y,w,h]}
;(g.startsWith('archivo')?archive:items).push(obj)
if(g==='fondos'){fs.copyFileSync(src+file,out+p);continue}
let c=C(w,h),ctx=c.getContext('2d');ctx.drawImage(im,-x,-y)
let a=ctx.getImageData(0,0,w,h),d=a.data
if(file.endsWith('jpeg')&&i!==15){
for(let k=0;k<d.length;k+=4){
let r=d[k],b=d[k+2],green=d[k+1],v=Math.min(r,b)-green
if(v>61||r>150&&b>140&&green<70)d[k+3]=0
else if(v>6){d[k]-=v-5;d[k+2]-=v-5}
}
ctx.putImageData(a,0,0)}
write(p,c)
let t=await L(out+p);ctx.clearRect(0,0,w,h);ctx.drawImage(t,0,0);d=ctx.getImageData(0,0,w,h).data
let l=w,r=0,u=h,b=0
for(let k=0;k<d.length;k+=4)if(d[k+3]>32){
let px=k/4%w,py=Math.floor(k/4/w)
l=Math.min(l,px);r=Math.max(r,px);u=Math.min(u,py);b=Math.max(b,py)
if(Math.min(d[k],d[k+2])-d[k+1]>85)throw Error(p)}
obj.bounds=[l,u,r-l+1,b-u+1]
if(!l||!u||r===w-1||b===h-1||l>r)console.log("edge",p,obj.bounds)
if(g==='karakasa'&&+num+j!==1){
let left=w,right=0
for(let yy=b-45;yy<=b;yy++)for(let xx=l;xx<=r;xx++)if(d[(yy*w+xx)*4+3]>128){left=Math.min(left,xx);right=Math.max(right,xx)}
obj.anchor=[Math.round((left+right)/2),b+1]}
}}
items.sort((a,b)=>a.id.localeCompare(b.id))
for(let [file,list] of [['manifest',items],['archivo/index',archive]])fs.writeFileSync(out+file+'.json',JSON.stringify(list,null,2))
for(let side of [true,false]){
let list=items.filter(a=>a.id.startsWith('karakasa')===side&&!a.id.startsWith('fondos')),c=C(840,Math.ceil(list.length/6)*144),ctx=c.getContext('2d')
for(let [j,o] of list.entries()){
let x=j%6*140,y=Math.floor(j/6)*144,im=await L(out+o.path)
ctx.fillStyle=(j+Math.floor(j/6))%2?'#f4ecdb':'#233148';ctx.fillRect(x,y,140,144)
ctx.drawImage(im,x+8,y,124,124);ctx.fillStyle='#819296';ctx.font='12px Arial';ctx.fillText(o.id.split('/')[1],x+8,y+138)}
write(side?'Karakasa.png':'Historia.png',c)}
console.log(items.length,archive.length,items.filter(a=>a.anchor).map(a=>a.anchor.join(',')).join(' '))}
main().catch(e=>{console.error(e.message);process.exitCode=1})

