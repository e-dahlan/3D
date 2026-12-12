import {compile,prepareSource} from './lib/compiler.js';
import {fontFilesForParams} from './lib/font-options.js';
import {sweepProfileSource,splitSweepProfiles} from './lib/sweep-edit.js';
import {illusionProfileSource,splitIllusionProfiles} from './lib/illusion-symbols.js';
self.onmessage=async({data:{source,params,base}})=>{
 try{
  const fonts=Object.fromEntries(await Promise.all(fontFilesForParams(params).map(async f=>{
   const r=await fetch(new URL('fonts/'+f+'.ttf',base));if(!r.ok)throw Error('Font unavailable: '+f);return [f,new Uint8Array(await r.arrayBuffer())];
  })));
  const illusion=source.includes('illusion_pairs=[');
  const b=await compile(prepareSource(illusion?illusionProfileSource(source):sweepProfileSource(source),params,'native'),fonts);
  const meshes=illusion?splitIllusionProfiles(b):splitSweepProfiles(b);
  self.postMessage({meshes},meshes.map(m=>m.buffer));
 }catch(e){self.postMessage({error:String(e.message||e)});}
};
