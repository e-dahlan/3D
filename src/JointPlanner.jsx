import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Crosshair,Plus,Minus,Trash2,AlertTriangle,LoaderCircle,Maximize2,Hand,MousePointer2,X,Check} from 'lucide-react';
import {MAX_JOINTS} from './lib/joint-planner.js';
const words={
 ar:{title:'محرر الوصلات',open:'فتح محرر الوصلات',loading:'جاري تحليل سطح القطع…',manual:'اضغط لإضافة وصلة، واسحب أي علامة لتعديل موضعها. كبّر بعجلة الفأرة أو الأزرار.',auto:'توزيع متباعد مع تمركز الوصلات داخل سماكة الجدران وحماية الحواف. يمكنك تعديل المقترحات يدويًا.',margin:'هامش المادة',fit:'احتواء المقطع',pan:'تحريك',place:'تحديد',clear:'مسح الكل',suggest:'تعديل المقترحات يدويًا',valid:'صالح',invalid:'غير صالح',unknown:'قيد الفحص',empty:'لا يوجد موضع بسماكة كافية. جرّب تغيير المقاس أو القطع.',failed:'تعذر تحليل المقطع',round:'دائري',square:'مربع',flat:'مستطيل',done:'تم',position:'الموضع',add:'إضافة',move:'تحديث الموضع',coords:'الإحداثيات من بداية المقطع (مم)',count:'الوصلات',short:'لم تتوفر مساحة للعدد الكامل من الوصلات المقترحة.',coverage:'توجد أجزاء بعيدة عن أقرب وصلة. غيّر مستوى القطع أو عدّل المواضع يدويًا.',gap:'أقصى مسافة بين سطح القطع وأقرب وصلة',choose:'اختر موضعًا لتعديله أو أضف موضعًا جديدًا',zoom:'تكبير',min:'تصغير',plane:'مستوى القطع',manualHint:'المواضع اليدوية للقطع الأول فقط؛ القطوع الإضافية تلقائية.'},
 en:{title:'Joint editor',open:'Open joint editor',loading:'Analyzing the cut surface…',manual:'Click to place a joint, drag a marker to move it. Zoom with the wheel or buttons.',auto:'Distributed, centered joints with material reserved at the edges. Convert suggestions to manual positions to edit.',margin:'Material margin',fit:'Fit section',pan:'Pan',place:'Place',clear:'Clear all',suggest:'Edit suggestions manually',valid:'Valid',invalid:'Invalid',unknown:'Checking',empty:'No sufficiently thick position. Try a smaller size or another cut.',failed:'Could not inspect the section',round:'Round',square:'Square',flat:'Flat',done:'Done',position:'Position',add:'Add',move:'Update position',coords:'Coordinates from section minimum (mm)',count:'Joints',short:'Not enough solid space for the full suggested count.',coverage:'Some regions are far from a joint. Try another cut plane or adjust positions manually.',gap:'Maximum distance from section to nearest joint',choose:'Select an existing point or add a new one',zoom:'Zoom in',min:'Zoom out',plane:'Cut plane',manualHint:'Manual positions apply to the first cut only; additional cuts are automatic.'}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.00001;
function SectionEditor({t,plan,points,setPoints,isManual,pending}){
 const svg=useRef(),gesture=useRef(),[box,setBox]=useState(null),[mode,setMode]=useState('place'),[selected,select]=useState(-1),[draft,setDraft]=useState(null),[hover,setHover]=useState(null),[u,setU]=useState(''),[v,setV]=useState('');
 const [w,h]=plan?.dimensions||[100,100],pad=Math.max(w,h)*.065,base=useMemo(()=>({x:-pad,y:-pad,w:w+2*pad,h:h+2*pad}),[w,h,pad]);
 const view=box||base,zoom=base.w/view.w,marker=Math.max(view.w,view.h)*.011,axes=plan?.axes||[0,1];
 const hits=isManual?points:plan?.joints.map(j=>j.uv)||[];
 const active=selected>=0&&selected<hits.length?hits[selected]:null;
 useEffect(()=>{setBox(null);select(-1);setDraft(null);setHover(null)},[w,h,plan?.cut,plan?.axis]);
 useEffect(()=>{if(active){setU((active[0]*w).toFixed(2));setV((active[1]*h).toFixed(2))}else{setU((w/2).toFixed(2));setV((h/2).toFixed(2))}},[active?.[0],active?.[1],w,h]);
 const toSvg=e=>{const el=svg.current,matrix=el?.getScreenCTM();if(!matrix)return null;const p=el.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(matrix.inverse())};
 const uv=p=>[clamp(p.x/w,0,1),clamp(1-p.y/h,0,1)];
 function scale(factor,anchor){setBox(old=>{const b=old||base,z=clamp(base.w/b.w*factor,1,100),nw=base.w/z,nh=base.h/z,p=anchor||{x:b.x+b.w/2,y:b.y+b.h/2};return z===1?null:{x:p.x-(p.x-b.x)*nw/b.w,y:p.y-(p.y-b.y)*nh/b.h,w:nw,h:nh}})}
 useEffect(()=>{const el=svg.current;if(!el)return;const wheel=e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-120,120)*.003),toSvg(e))};el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel)},[base]);
 const setAt=(i,p)=>setPoints(points.map((q,n)=>n===i?p:q));
 const add=p=>{if(!isManual||points.length>=MAX_JOINTS)return;select(points.length);setPoints([...points,p])};
 const pointerDown=e=>{if(!plan||e.button===2)return;const p=toSvg(e);if(!p)return;const hit=e.target.closest('[data-joint]'),index=hit?Number(hit.dataset.joint):-1,pan=mode==='pan'||e.button===1||e.altKey||!isManual;
  if(index>=0&&isManual&&!pan)select(index);
  gesture.current={p,client:[e.clientX,e.clientY],view:{...view},matrix:svg.current.getScreenCTM().inverse(),kind:pan?'pan':index>=0?'move':'add',index,moved:false};svg.current.setPointerCapture(e.pointerId);e.preventDefault();
 };
 const pointerMove=e=>{const p=toSvg(e);if(!p)return;setHover(uv(p));const g=gesture.current;if(!g)return;if(Math.hypot(e.clientX-g.client[0],e.clientY-g.client[1])>3)g.moved=true;if(!g.moved)return;
  if(g.kind==='pan'){const start=svg.current.createSVGPoint();start.x=g.client[0];start.y=g.client[1];const end=svg.current.createSVGPoint();end.x=e.clientX;end.y=e.clientY;const a=start.matrixTransform(g.matrix),b=end.matrixTransform(g.matrix);setBox({...g.view,x:clamp(g.view.x+a.x-b.x,-w*1.2,w*1.2),y:clamp(g.view.y+a.y-b.y,-h*1.2,h*1.2)})}
  if(g.kind==='move')setDraft({index:g.index,uv:uv(p)});
 };
 const pointerUp=e=>{const g=gesture.current;gesture.current=null;setDraft(null);if(!g)return;const p=toSvg(e);if(!p)return;if(g.kind==='move'&&g.moved)setAt(g.index,uv(p));if(g.kind==='add'&&!g.moved&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h)add(uv(p));};
 const path=useMemo(()=>(plan?.segments||[]).map(([x,y,a,b])=>'M'+(x*w)+' '+((1-y)*h)+'L'+(a*w)+' '+((1-b)*h)).join(' '),[plan?.segments,w,h]);
 const gridStep=(()=>{const raw=Math.max(view.w,view.h)/12,pow=10**Math.floor(Math.log10(raw));return [1,2,5,10].map(n=>n*pow).find(n=>n>=raw)||raw})();
 const lines=(lo,length)=>Array.from({length:Math.min(40,Math.ceil(length/gridStep)+1)},(_,i)=>(Math.floor(lo/gridStep)+i)*gridStep);
 const labelPoint=(p,i)=>{const shown=draft?.index===i?draft.uv:p,x=shown[0]*w,y=(1-shown[1])*h,j=plan?.joints.find(j=>same(j.uv,p)),bad=isManual&&plan?.invalid.includes(i),color=bad?'#ff795e':j?'#62d9ad':'#e6b052';return <g key={i} data-joint={i} style={{cursor:isManual?'move':'default'}}>{j&&(j.type==='round'?<circle cx={x} cy={y} r={j.w/2} fill={color} fillOpacity=".27" stroke={color} vectorEffect="non-scaling-stroke"/>:<rect x={x-j.w/2} y={y-j.h/2} width={j.w} height={j.h} fill={color} fillOpacity=".27" stroke={color} vectorEffect="non-scaling-stroke"/>)}<circle cx={x} cy={y} r={marker*1.1} fill={color} stroke={selected===i?'white':'#18212b'} strokeWidth={selected===i?3:1} vectorEffect="non-scaling-stroke"/><text x={x} y={y} dominantBaseline="central" textAnchor="middle" fontSize={marker*1.35} fontWeight="bold" fill="#101820" pointerEvents="none">{i+1}</text></g>};
 const saveCoords=()=>{if(!plan)return;const x=Number(u),y=Number(v);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>w||y>h)return;const p=[x/w,y/h];active?setAt(selected,p):add(p)};
 return <div className="joint-editor-body">
  <div className="joint-zoom-bar"><button className="nav-button" onClick={()=>scale(1.6)} title={t.zoom}><Plus size={17}/></button><button className="nav-button" onClick={()=>scale(1/1.6)} title={t.min}><Minus size={17}/></button><button className="nav-button" onClick={()=>setBox(null)}><Maximize2 size={15}/>{t.fit}</button><span dir="ltr">{zoom.toFixed(1)}×</span>{isManual&&<><button className={'nav-button '+(mode==='place'?'active':'')} onClick={()=>setMode('place')}><MousePointer2 size={15}/>{t.place}</button><button className={'nav-button '+(mode==='pan'?'active':'')} onClick={()=>setMode('pan')}><Hand size={15}/>{t.pan}</button></>}</div>
  <div className="joint-large-section">
   <svg ref={svg} viewBox={view.x+' '+view.y+' '+view.w+' '+view.h} preserveAspectRatio="xMidYMid meet" aria-label={t.title} style={{cursor:mode==='pan'||!isManual?'grab':'crosshair'}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{gesture.current=null;setDraft(null)}} onPointerLeave={()=>setHover(null)}>
    <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="#111a24"/>
    {lines(view.x,view.w).map(x=><line key={'x'+x} x1={x} x2={x} y1={view.y} y2={view.y+view.h} stroke="#2c3b4a" vectorEffect="non-scaling-stroke"/>)}
    {lines(view.y,view.h).map(y=><line key={'y'+y} y1={y} y2={y} x1={view.x} x2={view.x+view.w} stroke="#2c3b4a" vectorEffect="non-scaling-stroke"/>)}
    <rect width={w} height={h} fill="none" stroke="#5d6c80" strokeDasharray="4" vectorEffect="non-scaling-stroke"/>
    <path d={path} stroke="#dde8f0" strokeWidth="1.4" vectorEffect="non-scaling-stroke" fill="none"/>
    {hits.map(labelPoint)}
   </svg>
   {pending&&<div className="joint-editor-loading"><LoaderCircle className="spin" size={15}/>{t.loading}</div>}
   <div className="joint-coordinate-readout" dir="ltr">{'XYZ'[axes[0]]}: {hover?(hover[0]*w).toFixed(2):'—'} mm | {'XYZ'[axes[1]]}: {hover?(hover[1]*h).toFixed(2):'—'} mm · {w.toFixed(1)} × {h.toFixed(1)} mm · {gridStep.toFixed(gridStep<1?2:0)} mm/grid</div>
  </div>
  {isManual&&<div className="joint-coordinate-controls"><small>{t.coords}</small><div className="joint-add"><label>{'XYZ'[axes[0]]}<input type="number" step=".01" min="0" max={w} value={u} onChange={e=>setU(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveCoords()}}/></label><label>{'XYZ'[axes[1]]}<input type="number" step=".01" min="0" max={h} value={v} onChange={e=>setV(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveCoords()}}/></label><button className="nav-button" disabled={!plan||!active&&points.length>=MAX_JOINTS} onClick={saveCoords}>{active?t.move:t.add}</button>{active&&<button className="nav-button" onClick={()=>select(-1)}><Plus size={15}/>{t.add}</button>}</div></div>}
  <div className="joint-point-list">{hits.map((p,i)=>{const j=plan?.joints.find(j=>same(j.uv,p)),bad=isManual&&plan?.invalid.includes(i);return <div key={i} className={selected===i?'selected':''} onClick={()=>isManual&&select(i)}><span>{i+1} · {j?t[j.type]:t.position} {j?' · '+j.w+' × '+j.h+' mm':''}</span><span dir="ltr">{(p[0]*w).toFixed(2)}, {(p[1]*h).toFixed(2)}</span><small className={bad?'joint-warning':''}>{pending?t.unknown:bad?t.invalid:j?t.valid+(Number.isFinite(j.margin)?' · '+t.margin+' '+j.margin.toFixed(2)+' mm':''):t.unknown}</small>{isManual&&<button className="tool" aria-label={t.clear+' '+(i+1)} onClick={e=>{e.stopPropagation();select(-1);setPoints(points.filter((_,n)=>n!==i))}}><Trash2 size={14}/></button>}</div>})}</div>
 </div>
}
export default function JointPlanner({lang,mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,jointMount,placement,points,setPoints,onManual,disabled,onValidation}){
 const t=words[lang],worker=useRef(),dialog=useRef(),[plan,setPlan]=useState(null),[pending,setPending]=useState(false),[error,setError]=useState(false),[open,setOpen]=useState(false),isManual=placement==='manual';
 useEffect(()=>{setPlan(null);onValidation?.(null)},[mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,jointMount]);
 useEffect(()=>{if(!mesh||disabled||(!open&&!isManual))return;setPending(true);setError(false);onValidation?.(null);
  const timer=setTimeout(()=>{const w=new Worker(new URL('./upload.worker.js',import.meta.url),{type:'module'});worker.current=w;const done=data=>{if(worker.current!==w)return;worker.current=null;w.terminate();setPending(false);if(data.type!=='joints'){setError(true);return;}setPlan(data);if(isManual)onValidation?.(!!points.length&&!data.invalid.length)};w.onmessage=({data})=>done(data);w.onerror=()=>done({type:'error'});w.postMessage({type:'joints',buffer:mesh.buffer,bed,manual:manual?{axis,fraction:cut/100}:undefined,clearance,options:{type:jointType,diameter:diameter||undefined,count:jointCount,mount:jointMount,points:isManual&&points.length?points:undefined}})},100);
  return()=>{clearTimeout(timer);worker.current?.terminate();worker.current=null;};
 },[open,isManual,mesh,bed,manual,axis,cut,clearance,diameter,jointType,jointCount,jointMount,points,disabled]);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal();if(!open&&dialog.current?.open)dialog.current.close()},[open]);
 const count=isManual?points.length:plan?.joints.length;
 return <div className="joint-planner"><div className="joint-heading"><strong><Crosshair size={16}/>{t.title}</strong>{count!=null&&<small>{count} {t.count}</small>}</div><button className="nav-button joint-open" disabled={disabled||!mesh} onClick={()=>setOpen(true)}><Maximize2 size={16}/>{t.open}</button>{isManual&&<small>{t.manualHint}</small>}
  <dialog ref={dialog} className="joint-editor-dialog" dir={lang==='ar'?'rtl':'ltr'} onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)}>
   <div className="joint-editor-header"><div><strong>{t.title}</strong><small>{isManual?t.manual:t.auto}</small></div><button className="tool" onClick={()=>setOpen(false)} aria-label={t.done}><X size={20}/></button></div>
   {open&&<><SectionEditor t={t} plan={plan} pending={pending} points={points} setPoints={setPoints} isManual={isManual}/>{error&&<div className="workshop-note warn">{t.failed}</div>}{plan&&!pending&&!plan.joints.length&&<div className="workshop-note warn"><AlertTriangle size={15}/>{t.empty}</div>}{!isManual&&plan&&!pending&&plan.joints.length<plan.target&&<div className="workshop-note warn">{t.short} ({plan.joints.length}/{plan.target})</div>}{!isManual&&plan?.coverage&&<small>{t.gap}: {plan.coverage.maxGap} mm</small>}{!isManual&&plan?.coverage?.uncovered&&<div className="workshop-note warn"><AlertTriangle size={15}/>{t.coverage}</div>}
    <div className="joint-editor-footer">{isManual?<button className="nav-button" disabled={!points.length} onClick={()=>setPoints([])}><Trash2 size={15}/>{t.clear}</button>:<button className="nav-button" disabled={pending||!plan?.joints.length} onClick={()=>onManual?.(plan)}><Crosshair size={15}/>{t.suggest}</button>}<button className="workshop-primary" onClick={()=>setOpen(false)}><Check size={16}/>{t.done}</button></div></>}
  </dialog>
 </div>
}
