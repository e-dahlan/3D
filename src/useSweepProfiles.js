import {useEffect,useState} from 'react';
export function useSweepProfiles(active,source,params,key){
 const [result,setResult]=useState(null);
 useEffect(()=>{
  if(!active){setResult(null);return;}
  let worker,live=true;const timer=setTimeout(()=>{
   worker=new Worker(new URL('./sweep-profile.worker.js',import.meta.url),{type:'module'});
   worker.onmessage=e=>{if(live)setResult({...e.data,key});worker.terminate();};
   worker.onerror=e=>{if(live)setResult({error:e.message||'Profile generation failed',key});worker.terminate();};
   worker.postMessage({source,params,base:new URL(import.meta.env.BASE_URL,location.href).href});
  },180);
  return()=>{live=false;clearTimeout(timer);worker?.terminate();};
 },[active,source,key]);
 return {meshes:active?result?.meshes||null:null,ready:active&&result?.key===key&&!!result?.meshes,error:active&&result?.key===key?result.error:null};
}
