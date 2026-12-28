(function(root){'use strict';
class MugiLayersRenderer{
 constructor(manifest,bytes){this.manifest=manifest;this.bytes=bytes;this.clips=new Map(manifest.clips.map(c=>[c.id,c]));this.frames=new Map();}
 async preload(ids){
  for(const id of ids){const clip=this.clips.get(id);if(!clip)throw Error('Clip desconocido: '+id);
   for(const frame of clip.frames){const key=id+':'+frame.index;if(this.frames.has(key))continue;
    const images=await Promise.all(clip.layerOrder.map(layer=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error(frame.layers[layer]));image.src=this.bytes[frame.layers[layer]]||frame.layers[layer]})));
    const canvas=document.createElement('canvas');canvas.width=clip.width;canvas.height=clip.height;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    // The source cutouts contain only visible pixels, preserving the original occlusion.
    // Do not add hidden hand pixels or move the hand to a fixed foreground position.
    for(const image of images)ctx.drawImage(image,0,0);this.frames.set(key,canvas);
   }
  }return this;
 }
 draw(ctx,id,frame,x,footY,scale=.44){
  const clip=this.clips.get(id),index=Math.max(0,Math.min(clip.count-1,frame)),image=this.frames.get(id+':'+index);if(!image)return false;
  const anchor=this.manifest.rootAnchor||{x:192,y:360};ctx.save();ctx.imageSmoothingEnabled=false;
  // Authored left/right views, never a reflection: Mugi remains anatomically left-handed.
  ctx.drawImage(image,Math.round(x-anchor.x*scale),Math.round(footY-anchor.y*scale),Math.round(clip.width*scale),Math.round(clip.height*scale));ctx.restore();return true;
 }
}
root.MugiLayersRenderer=MugiLayersRenderer;
})(typeof globalThis!=='undefined'?globalThis:this);
