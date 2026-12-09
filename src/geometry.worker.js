import {geometryOperation} from './lib/geometry-operations.js';
self.onmessage=async({data})=>{
 try{
  const fonts={};
  if(data.operation==='calibrate'||data.operation==='designer'&&data.shapes?.some(s=>s.kind==='text')||data.operation==='mark'&&!data.logo)for(const name of ['LiberationSans','LiberationSans-Bold','Cairo']){
   try{const r=await fetch(new URL('fonts/'+name+'.ttf',data.base));if(!r.ok)throw Error('font-load');fonts[name]=new Uint8Array(await r.arrayBuffer());}catch{throw Error('font-load')}
  }
  const result=await geometryOperation(data,fonts,progress=>self.postMessage({type:'progress',progress}));
  self.postMessage({type:'result',...result},result.buffer?[result.buffer]:result.groups?result.groups.flat().map(m=>m.buffer):[]);
 }catch(e){self.postMessage({type:'error',message:e.message||String(e)});}
};
