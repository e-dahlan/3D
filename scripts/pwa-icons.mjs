import {mkdir,writeFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
function chunk(type,data){const t=Buffer.from(type),n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(data.length);c.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([n,t,data,c]);}
const segs=[[[32,14],[49,24]],[[49,24],[49,43]],[[49,43],[32,53]],[[32,53],[15,43]],[[15,43],[15,24]],[[15,24],[32,14]],[[15,24],[32,34]],[[32,34],[49,24]],[[32,34],[32,53]]];
function distance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);}
export async function generateIcons(root='dist'){
 await mkdir(root+'/icons',{recursive:true});
 for(const [name,n,mask] of [['app-192',192,false],['app-512',512,false],['maskable-512',512,true]]){
  const data=Buffer.alloc(n*(1+n*4)),hdr=Buffer.alloc(13);hdr.writeUInt32BE(n,0);hdr.writeUInt32BE(n,4);hdr[8]=8;hdr[9]=6;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=(x+.5)*64/n,v=(y+.5)*64/n,z=(u+v)/128,px=mask?(u-32)/.78+32:u,py=mask?(v-32)/.78+32:v;
   const white=segs.some(([a,b])=>distance(px,py,a,b)<2.1)||(px>=48&&px<=58&&py>=9&&py<=19);
   const at=y*(1+n*4)+1+x*4;
   data[at]=white?255:Math.round(255-8*z);data[at+1]=white?255:Math.round(146-71*z);data[at+2]=white?255:Math.round(81-81*z);data[at+3]=255;
  }
  await writeFile(root+'/icons/'+name+'.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]));
 }
}
