import React,{useEffect,useRef,useState} from 'react';
import {Save,FolderOpen,Undo2,Redo2,Download,Upload,Trash2,X,Clock,FileBox} from 'lucide-react';
import {makeProject,putProject,listProjects,readProject,deleteProject,draftId,packProject,unpackProject,validateProject} from './lib/projects.js';
const labels={
 ar:{projects:'مشاريعي',save:'حفظ نسخة',undo:'تراجع',redo:'إعادة',name:'اسم المشروع',saved:'تم حفظ المشروع على هذا الجهاز',failed:'تعذر حفظ أو قراءة المشروع. تحقق من مساحة التخزين أو الملف.',draft:'آخر جلسة',studio:'تصميم من المكتبة',workshop:'تجهيز الطباعة',open:'فتح',export:'تنزيل المشروع',import:'استيراد مشروع',remove:'حذف',confirm:'حذف هذه النسخة المحفوظة؟',empty:'لا توجد مشاريع محفوظة بعد.',private:'الحفظ محلي على متصفح هذا الجهاز. نزّل ملف المشروع للاحتفاظ بنسخة أو نقله لجهاز آخر. قد يحتوي على النصوص والصور وبيانات التصميم الخاصة.',close:'إغلاق',cancel:'إلغاء'},
 en:{projects:'My projects',save:'Save version',undo:'Undo',redo:'Redo',name:'Project name',saved:'Project saved on this device',failed:'Could not save or read the project. Check available storage or the file.',draft:'Last session',studio:'Library design',workshop:'Print preparation',open:'Open',export:'Download project',import:'Import project',remove:'Delete',confirm:'Delete this saved version?',empty:'No saved projects yet.',private:'Saved in this browser on this device. Download a project file for backup or transfer. It may contain private design text, images and data.',close:'Close',cancel:'Cancel'}
};
export const projectText=lang=>labels[lang];
// Bounded, coalesced history. Binary buffers are shared by reference, not copied.
export function useProjectHistory(snapshot,key,restore,{enabled=true,valid=true,kind,name,compare=Object.is}={}){
 const latest=useRef(snapshot);latest.current=snapshot;
 const h=useRef({key,past:[],present:snapshot,future:[],restored:false}),[revision,refresh]=useState(0),[error,setError]=useState(false);
 const history=h.current;
 if(history.key!==key){h.current={key,past:[],present:snapshot,future:[],restored:false};}
 const commit=()=>{
  const x=h.current,v=latest.current;if(compare(x.present,v))return false;
  if(x.present)x.past=[...x.past.slice(-11),x.present];x.present=v;x.future=[];refresh(n=>n+1);return true;
 };
 const saveDraft=async v=>{if(!kind||!valid)return;try{await putProject(makeProject(kind,name,v,draftId(kind)));setError(false)}catch{setError(true)}};
 useEffect(()=>{
  if(!enabled||!valid)return;
  if(compare(h.current.present,snapshot))return;
  const id=setTimeout(()=>{if(commit())saveDraft(latest.current)},400);
  return()=>clearTimeout(id);
 },[snapshot,key,enabled,valid]);
 useEffect(()=>{if(!enabled||!valid)return;const onHide=()=>{if(!compare(h.current.present,latest.current))saveDraft(latest.current)};window.addEventListener('pagehide',onHide);window.addEventListener('hashchange',onHide);return()=>{window.removeEventListener('pagehide',onHide);window.removeEventListener('hashchange',onHide)}},[enabled,valid,key,kind]);
 function travel(dir){
  const x=h.current;commit();const list=dir==='undo'?x.past:x.future;if(!list.length)return;
  const next=list.pop(),other=dir==='undo'?x.future:x.past;other.push(x.present);x.present=next;restore(next);refresh(n=>n+1);saveDraft(next);
 }
 return {canUndo:h.current.past.length>0||!!h.current.present&&!compare(h.current.present,snapshot),canRedo:h.current.future.length>0,undo:()=>travel('undo'),redo:()=>travel('redo'),error,revision};
}
export function ProjectControls({lang,kind,name,snapshot,history,disabled=false,onProjects}){
 const l=labels[lang],[editing,setEditing]=useState(false),[title,setTitle]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 async function save(e){e.preventDefault();setBusy(true);try{await putProject(validateProject(makeProject(kind,title,snapshot)));await putProject(makeProject(kind,title,snapshot,draftId(kind)));setMessage(l.saved);setEditing(false)}catch{setMessage(l.failed)}finally{setBusy(false)}}
 return <div className="project-controls"><div className="project-actions"><button className="nav-button" disabled={disabled} onClick={()=>{setTitle(name);setEditing(true);setMessage('')}}><Save size={15}/>{l.save}</button><button className="tool" title={l.undo} aria-label={l.undo} disabled={disabled||!history?.canUndo} onClick={history.undo}><Undo2 size={17}/></button><button className="tool" title={l.redo} aria-label={l.redo} disabled={disabled||!history?.canRedo} onClick={history.redo}><Redo2 size={17}/></button><button className="tool" title={l.projects} aria-label={l.projects} onClick={onProjects}><FolderOpen size={18}/></button></div>
 {editing&&<form className="project-form" onSubmit={save}><input aria-label={l.name} value={title} onChange={e=>setTitle(e.target.value)} maxLength={100} autoFocus required/><button className="nav-button" disabled={busy||!title.trim()} type="submit">{l.save}</button><button className="tool" type="button" onClick={()=>setEditing(false)} aria-label={l.cancel}><X size={16}/></button></form>}
 {(message||history?.error)&&<small role="status">{message||l.failed}</small>}</div>
}
export function ProjectsDialog({lang,onClose,onOpen,legacy=[]}){
 const l=labels[lang],ref=useRef(null),input=useRef(null),[projects,setProjects]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function refresh(){try{setProjects((await listProjects()).sort((a,b)=>b.updated-a.updated))}catch{setError(l.failed)}}
 useEffect(()=>{ref.current.showModal();refresh();return()=>ref.current?.close()},[]);
 async function exportOne(p){setBusy(true);try{const blob=await packProject(p.state?p:await readProject(p.id)),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=p.name.replace(/[^\p{L}\p{N}_-]/gu,'-')+'.d3d';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch{setError(l.failed)}finally{setBusy(false)}}
 async function importOne(f){if(!f)return;setBusy(true);setError('');try{const p=await unpackProject(f);await putProject(makeProject(p.kind,p.name,p.state));await refresh()}catch{setError(l.failed)}finally{setBusy(false)}}
 const all=[...projects,...legacy];
 return <dialog className="projects-dialog" ref={ref} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===ref.current)onClose()}}><div className="projects-inner"><div className="projects-head"><h2><FolderOpen size={22}/>{l.projects}</h2><button className="tool" onClick={onClose} aria-label={l.close}><X size={20}/></button></div><p>{l.private}</p><input hidden ref={input} type="file" accept=".d3d" onChange={e=>{importOne(e.target.files?.[0]);e.target.value=''}}/><button className="nav-button" disabled={busy} onClick={()=>input.current.click()}><Upload size={16}/>{l.import}</button>{error&&<p className="notice" role="alert">{error}</p>}
 {!all.length&&<div className="gallery-empty"><FileBox size={30}/>{l.empty}</div>}
 <div className="project-list">{all.map(p=><article key={p.id}><div className="project-record"><strong dir="auto">{p.id.startsWith('draft:')?<><Clock size={15}/>{l.draft} · </>:null}{p.name}</strong><small>{l[p.kind]}{p.updated?' · '+new Date(p.updated).toLocaleString(lang):''}</small></div><div className="project-record-actions"><button className="nav-button" disabled={busy} onClick={async()=>{setBusy(true);try{onOpen(validateProject(p.state?p:await readProject(p.id)));onClose()}catch{setError(l.failed)}finally{setBusy(false)}}}>{l.open}</button><button className="tool" disabled={busy} title={l.export} aria-label={l.export} onClick={()=>exportOne(p)}><Download size={17}/></button>{!p.id.startsWith('legacy:')&&<button className="tool" disabled={busy} title={l.remove} aria-label={l.remove} onClick={async()=>{if(!window.confirm(l.confirm))return;try{await deleteProject(p.id);await refresh()}catch{setError(l.failed)}}}><Trash2 size={16}/></button>}</div></article>)}</div></div></dialog>
}
