import React,{useEffect,useRef,useState} from 'react';
import {Crosshair,Check,X,AlertTriangle,Download} from 'lucide-react';
import {SectionEditor,jointEditorWords} from './JointPlanner.jsx';
import {assemblySteps,assemblyGuide,assemblyDiagram} from './lib/assembly-guide.js';
const W={
 ar:{title:'دليل التركيب وتعديل القطوع',edit:'تعديل هذا القطع',apply:'إعادة بناء هذا التعديل',cancel:'إلغاء',note:'يتم تثبيت مستويات القطع والمواضع الأخرى. تُفحص كل الوصلات هندسيًا قبل اعتماد النتيجة؛ عند الفشل تبقى النسخة الحالية.',seam:'القطع',lower:'الطرف A',upper:'الطرف B',pins:'أسرة الوصلات',download:'تحميل دليل التركيب',marked:'رقم محفور',unmarked:'بلا حفر',clear:'إزالة الوصلات من هذا القطع',schematic:'مخطط حدود القطع (تقريبي)، الأرقام تطابق ملفات STL.'},
 en:{title:'Assembly guide & seam editor',edit:'Edit this seam',apply:'Rebuild with this change',cancel:'Cancel',note:'Cut planes and other seam positions are retained. Every joint is revalidated before replacing the result; failure keeps the current result.',seam:'Seam',lower:'Side A',upper:'Side B',pins:'Pin beds',download:'Download assembly guide',marked:'Engraved',unmarked:'Unmarked',clear:'Remove joints on this seam',schematic:'Schematic piece bounds; numbers match STL files.'}
};
export default function SeamReview({lang,result,busy,onEdit,onDownload}){
 const t=W[lang],dialog=useRef(null),[seam,setSeam]=useState(null),[points,setPoints]=useState([]);
 useEffect(()=>{setSeam(null);if(dialog.current?.open)dialog.current.close()},[result]);
 const open=s=>{setSeam(s);setPoints(s.joints.map(j=>j.uv));dialog.current.showModal()};
 return <section className="workshop-panel seam-review"><h2><Crosshair size={18}/>{t.title}</h2>
 <div className="assembly-schematic" dangerouslySetInnerHTML={{__html:assemblyDiagram(result)}}/><small>{t.schematic}</small>
 {assemblySteps(result).map(s=><div className="seam-row" key={s.path}><div><strong>{t.seam} {s.step} · {'XYZ'[s.axis]}</strong><small>{t.lower}: {s.lower.join(', ')} · {t.upper}: {s.upper.join(', ')}</small><small>{t.pins}: {s.pinBeds.join(', ')||'—'} · {s.joints.length} · {s.marked?t.marked:t.unmarked}</small></div>{s.section&&<button className="nav-button" disabled={busy} onClick={()=>open(s)}>{t.edit}</button>}</div>)}
 <button className="nav-button" disabled={busy} onClick={()=>onDownload(assemblyGuide(result,lang))}><Download size={16}/>{t.download}</button>
 <dialog ref={dialog} className="joint-editor-dialog" onClose={()=>setSeam(null)}><div className="joint-editor-header"><strong>{t.seam} {seam?.step}</strong><button className="tool" aria-label={t.cancel} onClick={()=>dialog.current.close()}><X size={20}/></button></div>
 {seam&&<><SectionEditor t={jointEditorWords[lang]} plan={seam.section} points={points} setPoints={setPoints} isManual pending={false}/><div className="workshop-note"><AlertTriangle size={15}/>{t.note}</div><div className="joint-editor-footer"><button className="nav-button" onClick={()=>setPoints([])}>{t.clear}</button><button className="workshop-primary" disabled={busy} onClick={()=>{onEdit(seam.path,points);dialog.current.close()}}><Check size={16}/>{t.apply}</button></div></>}
 </dialog></section>
}
