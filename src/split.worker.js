import {splitOversizedPlan} from './lib/split-print.js';
self.onmessage=async({data})=>{try{
 const result=await splitOversizedPlan(data.plan,data.bed,data.clearance,()=>{}, {...data.options,onProgress:data.options?step=>self.postMessage({type:"progress",step}):undefined});
 self.postMessage({type:'result',...result},[...new Set(result.groups.flat().map(m=>m.buffer))]);
}catch(e){self.postMessage({type:'error',code:e?.code,message:String(e?.message||e)});}};
