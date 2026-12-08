import React,{useEffect,useState} from 'react';
import {AlertTriangle,CheckCircle2,Layers3,LoaderCircle,Printer,ScanLine} from 'lucide-react';
import {printNote} from './models/print-notes.js';
export default function ModelQuality({model,plan,ready,onBed,colorCount,lang}){
 const [checked,setChecked]=useState(null),ar=lang==='ar';
 useEffect(()=>{
  setChecked(null);if(!ready||!plan.length)return;
  const w=new Worker(new URL('./upload.worker.js',import.meta.url),{type:'module'});
  w.onmessage=({data})=>{setChecked(data.type==='inspect'?data:{error:true});w.terminate()};w.onerror=()=>{setChecked({error:true});w.terminate()};w.postMessage({type:'inspect',groups:plan});
  return()=>w.terminate();
 },[plan,ready]);
 const current=checked?.stats,topology=checked?.topology;
 return <div className="print-quality-summary">
  <div><Printer size={15}/><span>{printNote(model,lang)}</span></div>
  <div><Layers3 size={15}/><span>{ar?'الألوان المستخدمة:':'Model colors:'} <b>{colorCount}</b>{' · '}{ar?'أسرة الطباعة:':'Print beds:'} <b>{plan.length||'—'}</b></span></div>
  {ready&&<div className={onBed?'ok':'warn'}>{onBed?<CheckCircle2 size={15}/>:<AlertTriangle size={15}/>}<span>{onBed?(ar?'المقاسات تناسب الطابعة المختارة':'Dimensions fit the selected printer'):(ar?'بعض الأجزاء أكبر من سرير الطباعة':'Some parts exceed the build volume')}</span></div>}
  {ready&&!checked?<div><LoaderCircle className="spin" size={15}/>{ar?'جاري فحص شبكة الطباعة…':'Checking printable meshes…'}</div>:null}
  {checked&&<><div className={topology?.closed?'ok':topology?'warn':''}>{topology?.closed?<CheckCircle2 size={15}/>:<ScanLine size={15}/>}<span>{topology?.closed?(ar?'لا توجد حواف مفتوحة في الفحص':'No open or inconsistent edges detected'):topology?(ar?'توجد حواف غير سليمة، افحص النموذج في السلايسر':'Mesh edge defects detected; inspect in slicer'):(ar?'فحص الحواف غير متاح لهذه الشبكة':'Edge check unavailable for this mesh')}</span></div>
  {current&&<div className={current.overhang>.5?'warn':'ok'}>{current.overhang>.5?<AlertTriangle size={15}/>:<CheckCircle2 size={15}/>}<span>{current.overhang>.5?(ar?'بروزات للأسفل؛ افحص الحاجة للدعامات في السلايسر':'Downward overhangs: check support in slicer'):(ar?'لا توجد بروزات كبيرة في الفحص الهندسي':'No significant downward overhangs detected')}</span></div>}
  <small>{ar?'فحص هندسي مبدئي، لا يحدد الدعامات فعليًا ولا يحل محل تجربة الطباعة.':'Geometric screening only, not a slicer support calculation or physical print test.'}</small></>}
 </div>;
}
