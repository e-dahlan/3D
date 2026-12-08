import React,{useEffect,useRef,useState} from 'react';
import {Crosshair,Plus,Trash2,CheckCircle2,AlertTriangle,LoaderCircle,RefreshCw} from 'lucide-react';
const L={
 ar:{title:'أماكن الوصلات',suggest:'معاينة المواضع',loading:'جاري فحص سطح القطع…',instruction:'اضغط داخل مساحة المجسم لإضافة وصلة، واضغط على العلامة لحذفها.',autoHint:'المواضع المقترحة بعد فحص سماكة السطح. قد يتغير القطع التلقائي قليلًا إذا لم تتوفر وصلة في هذا الموضع.',clear:'مسح المواضع',useSuggested:'استخدام المقترحات',valid:'موضع صالح',invalid:'موضع غير صالح',unknown:'لم يُفحص بعد',empty:'لا يوجد مكان بسماكة كافية لهذا النوع والمقاس. جرّب نوعًا تلقائيًا أو مقاسًا أصغر أو غيّر مستوى القطع.',click:'أضف موضعًا على المقطع',failed:'تعذر فحص سطح القطع',round:'دائري',square:'مربع',flat:'مستطيل مسطح',axis:'المحور',manual:'مواضع يدوية',automatic:'تلقائي',position:'الموضع',add:'إضافة'},
 en:{title:'Joint positions',suggest:'Preview positions',loading:'Inspecting the cut surface…',instruction:'Click inside the section to place a joint. Click a marker to remove it.',autoHint:'Suggested positions are checked against the solid. An automatic cut may shift slightly if a seam has no suitable joints.',clear:'Clear positions',useSuggested:'Use suggested positions',valid:'Valid position',invalid:'Invalid position',unknown:'Not yet checked',empty:'No sufficiently thick area for this type and size. Try automatic type, a smaller size, or a different cut plane.',click:'Add a position on the section',failed:'Could not inspect this section',round:'Round',square:'Square',flat:'Flat rectangular',axis:'Axis',manual:'Manual positions',automatic:'Automatic',position:'Position',add:'Add'}
};
export default function JointPlanner({lang,mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,placement,points,setPoints,disabled,onValidation}){
 const t=L[lang],worker=useRef(),svg=useRef(),[plan,setPlan]=useState(null),[pending,setPending]=useState(false),[error,setError]=useState(false),[show,setShow]=useState(false),[suggestions,setSuggestions]=useState(null),[u,setU]=useState(50),[v,setV]=useState(50);
 const isManual=placement==='manual';
 const evaluate=(usePoints=isManual)=>{if(!mesh||disabled)return;worker.current?.terminate();setPending(true);setError(false);onValidation?.(null);
  const w=new Worker(new URL('./upload.worker.js',import.meta.url),{type:'module'});worker.current=w;
  const done=data=>{if(worker.current!==w)return;worker.current=null;w.terminate();setPending(false);if(data.type!=='joints'){setError(true);return;}if(usePoints){setPlan(data);onValidation?.(data.invalid.length===0&&points.length>0);}else{setPlan(data);setSuggestions(data.joints.map(j=>j.uv));}};
  w.onmessage=({data})=>done(data);w.onerror=()=>done({type:'error'});w.postMessage({type:'joints',buffer:mesh.buffer,bed,manual:manual?{axis,fraction:cut/100}:undefined,clearance,options:{type:jointType,diameter:diameter||undefined,count:jointCount,points:usePoints?points:undefined}});
 };
 useEffect(()=>{worker.current?.terminate();worker.current=null;setPlan(null);setSuggestions(null);setPending(false);onValidation?.(null);if(isManual)setShow(true);},[mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,placement]);
 useEffect(()=>{if((show||isManual)&&mesh&&!disabled){const timer=setTimeout(()=>evaluate(isManual&&points.length>0),180);return()=>{clearTimeout(timer);worker.current?.terminate();worker.current=null;}}},[show,isManual,mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,points,disabled]);
 useEffect(()=>()=>worker.current?.terminate(),[]);
 const add=(a,b)=>{if(isManual&&points.length<6)setPoints([...points,[Math.max(0,Math.min(1,a)),Math.max(0,Math.min(1,b))]])};
 const hits=isManual?points:plan?.joints.map(j=>j.uv)||[];
 const xaxis=plan?.axes?.[0]??((axis+1)%3),yaxis=plan?.axes?.[1]??((axis+2)%3);
 const ratio=plan?.dimensions?.[0]/Math.max(.001,plan?.dimensions?.[1])||1;
 return <div className="joint-planner">
  <div className="joint-heading"><strong><Crosshair size={15}/>{t.title}</strong><button className="nav-button" disabled={disabled||!mesh||pending} onClick={()=>{if(!show)setShow(true);else evaluate(isManual&&points.length>0)}}><RefreshCw size={14}/>{t.suggest}</button></div>
  {(show||isManual)&&<><small>{isManual?t.instruction:t.autoHint}</small>
   <div className="joint-section">
    <div className="joint-axis" dir="ltr">{'XYZ'[yaxis]} ↑</div>
    <svg ref={svg} viewBox="0 0 100 100" preserveAspectRatio="none" className={isManual?'clickable':''} role="img" aria-label={t.title} onClick={e=>{if(!isManual)return;const r=svg.current.getBoundingClientRect();add((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)}} style={{aspectRatio:Math.max(.8,Math.min(2.8,ratio))}}>
     <rect width="100" height="100" fill="#151c25"/>
     {[20,40,60,80].map(n=><g key={n} stroke="#303d4b" strokeWidth=".35"><line x1={n} y1="0" x2={n} y2="100"/><line x1="0" y1={n} x2="100" y2={n}/></g>)}
     {(plan?.segments||[]).map(([x,y,a,b],i)=><line key={i} x1={x*100} y1={(1-y)*100} x2={a*100} y2={(1-b)*100} stroke="#d0ddeb" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>)}
     {isManual&&points.length===0&&(plan?.joints||[]).map((j,i)=><circle key={'s'+i} cx={j.uv[0]*100} cy={(1-j.uv[1])*100} r="2.4" fill="#8ac9e9" stroke="#c0e7fc" strokeWidth=".5"/>)}
     {hits.map(([a,b],i)=><g key={i} onClick={e=>{if(isManual){e.stopPropagation();setPoints(points.filter((_,j)=>j!==i))}}}><circle cx={a*100} cy={(1-b)*100} r="3.5" fill={isManual?(plan?.invalid?.includes(i)?'#eb6a43':plan&&!pending&&plan.joints.some(j=>Math.hypot(j.uv[0]-a,j.uv[1]-b)<.0001)?'#55b994':'#de9b46'):'#74cfac'} stroke="#eaf4f1" strokeWidth=".5"/><text x={a*100} y={(1-b)*100+1.1} textAnchor="middle" fontSize="3.3" fill="#0f171e" fontWeight="bold">{i+1}</text></g>)}
    </svg>
    <div className="joint-axis" dir="ltr">{'XYZ'[xaxis]} → {plan?.dimensions?.map(n=>n.toFixed(1)).join(' × ')} {plan?'mm':''}</div>
    {pending&&<div className="joint-pending"><LoaderCircle size={18} className="spin"/>{t.loading}</div>}
   </div>
   {error&&<small className="joint-warning">{t.failed}</small>}
   {isManual&&<>
    <div className="joint-add"><label>{'XYZ'[xaxis]} %<input type="number" min="0" max="100" value={u} onChange={e=>setU(+e.target.value||0)}/></label><label>{'XYZ'[yaxis]} %<input type="number" min="0" max="100" value={v} onChange={e=>setV(+e.target.value||0)}/></label><button className="nav-button" disabled={disabled||points.length>=6} onClick={()=>add(u/100,v/100)}><Plus size={15}/>{t.add}</button></div>
    <div className="joint-actions"><button className="nav-button" disabled={!points.length} onClick={()=>setPoints([])}><Trash2 size={14}/>{t.clear}</button><button className="nav-button" disabled={!suggestions?.length} onClick={()=>setPoints(suggestions)}>{t.useSuggested}</button></div>
   </>}
   {plan&&!pending&&plan.joints.length===0&&!points.length&&<div className="workshop-note warn"><AlertTriangle size={15}/>{t.empty}</div>}
   {hits.length>0&&<div className="joint-point-list">{hits.map((uv,i)=>{const j=plan?.joints?.find(j=>Math.hypot(j.uv[0]-uv[0],j.uv[1]-uv[1])<.0001),invalid=isManual&&plan?.invalid?.includes(i);return <div key={i}><span>{i+1} · {j?t[j.type]:t.position} {j?' · '+j.w+' × '+j.h+' mm':''}</span><small className={invalid?'joint-warning':''}>{pending||!plan?t.unknown:invalid?t.invalid:j?t.valid:t.unknown}</small>{isManual&&<button className="tool" aria-label={t.clear+' '+(i+1)} onClick={()=>setPoints(points.filter((_,n)=>n!==i))}><Trash2 size={13}/></button>}</div>})}</div>}
  </>}
 </div>;
}
