const fs=require('fs')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8')
let media={}
for(let f of fs.readdirSync('art',{recursive:true})){
 let key='art/'+f.replaceAll('\\','/')
 if(/\.(png|jpe?g)$/i.test(key))media[key]='data:image/'+(key.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(key).toString('base64')
}
let html=read('index.html').replace(/<link .*?https:.*?>/g,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('css/style.css')+'</style>')
.replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,(_,path)=>{
 let code=read(path).replaceAll('i.src = src;', 'i.src = localArt[src];').replace("i.src=BASE+name+'.png'","i.src=localArt[BASE+name+'.png']")
 return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>'
}).replace('</head>',()=>'<script>const localArt='+JSON.stringify(media)+'</script></head>')
fs.writeFileSync('Karakasa.html',html.replace('</body>',()=>'<template id="creditos">'+read('CREDITOS.txt')+'</template></body>'))
fs.copyFileSync('Karakasa.html','../../Karakasa.html')
