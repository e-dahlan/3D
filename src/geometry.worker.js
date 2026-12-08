import {geometryOperation} from './lib/geometry-operations.js';
self.onmessage=async({data})=>{
 try{
  const fonts={};
  if(['mark','calibrate'].includes(data.operation))for(const name of ['LiberationSans','LiberationSans-Bold','Cairo']){
   const r=await fetch(new URL('fonts/'+name+'.ttf',data.base));if(!r.ok)throw Error('font-load');fonts[name]=new Uint8Array(await r.arrayBuffer());
  }
  const result=await geometryOperation(data,fonts,progress=>self.postMessage({type:'progress',progress}));
  self.postMessage({type:'result',...result},result.buffer?[result.buffer]:result.groups?result.groups.flat().map(m=>m.buffer):[]);
 }catch(e){self.postMessage({type:'error',message:e.message||String(e)});}
};
