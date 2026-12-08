import {importModelDetails,transformModel} from './lib/uploaded-model.js';
import {cutSpec,planJoints} from './lib/joint-planner.js';
import {analyzePlan,inspectTopology} from './lib/print-analysis.js';
self.onmessage=async({data})=>{
 try{
  if(data.type==='import'){
   const result=await importModelDetails(data.file);
   self.postMessage({type:'import',...result},[result.buffer]);
  }else if(data.type==='transform'){
   const buffer=transformModel(data.buffer,data.scale,data.rotation,data.axisScale);
   self.postMessage({type:'transform',buffer},[buffer]);
  }else if(data.type==='joints'){
   const {axis,cut,box,fraction}=cutSpec([{buffer:data.buffer}],data.bed,data.manual,true,data.options?.mount);
   const plan=planJoints(data.buffer,axis,cut,data.clearance,{...data.options,box});
   self.postMessage({type:'joints',...plan,fraction});
  }else if(data.type==='inspect'){
   const stats=analyzePlan(data.groups);
   const topology=inspectTopology(data.groups);
   self.postMessage({type:'inspect',stats,topology});
  }
 }catch(e){self.postMessage({type:'error',code:e.code||'invalid',message:String(e.message||e)});}
};
