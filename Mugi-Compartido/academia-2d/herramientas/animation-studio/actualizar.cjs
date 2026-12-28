const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../..');
const tracks=[
 ['Mugi v14','pruebas/demo-animaciones-v14/art/mugi/walk/spritesheet.png'],
 ['Sumi 12 v01','assets/propuestas/sumi_caminata_12_v01/Sumi_12_poses.png']
].map(([name,file])=>{
 const png=fs.readFileSync(path.join(root,file));
 if(png.toString('hex',0,8)!=='89504e470d0a1a0a'||png.readUInt32BE(16)!==1536||png.readUInt32BE(20)!==1152)throw Error('Atlas incompatible '+file);
 return {name,file,sha256:crypto.createHash('sha256').update(png).digest('hex'),src:'data:image/png;base64,'+png.toString('base64')};
});
const dest=path.join(__dirname,'js/proyecto-sprites.js');
const data='window.MugiProjectSprites='+JSON.stringify(tracks)+';\n';
if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==data){
 const tmp=dest+'.'+process.pid+'.tmp';
 fs.writeFileSync(tmp,data);fs.renameSync(tmp,dest);
}
console.log(tracks.map(t=>t.name+' '+t.sha256).join('\n'));
