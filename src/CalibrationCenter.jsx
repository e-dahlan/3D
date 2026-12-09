import React,{useState} from 'react';
import {TESTS,MATERIALS,NOZZLES,loadCalibration,makeCalibrationRecord,saveCalibration,deleteCalibration,matchingFits,fitLabel} from './lib/calibration.js';
const initialValues={shape:'round',diameter:5,clearance:'',couponClearance:.25,maxSpan:'',maxAngle:'',nominal:20,x:'',y:'',z:'',measured:'',minWall:'',quality:'',preferred:''};
export function CalibrationFits({lang,printer,bed,shape,diameter,onApply,disabled}){
 const ar=lang==='ar',t=(a,b)=>ar?a:b,[key,setKey]=useState('');
 const rows=matchingFits(loadCalibration(),printer,bed,{shape,diameter}),selected=rows.find(r=>r.key===key);
 if(!rows.length)return null;
 return <div className="geometry-fields"><label>{t('نتيجة معايرة محفوظة','Saved calibration')}<select aria-label={t('نتيجة معايرة محفوظة','Saved calibration')} value={selected?key:''} disabled={disabled} onChange={e=>setKey(e.target.value)}><option value="">{t('اختر نفس الخامة والفوهة والطبقة','Choose matching material, nozzle and layer')}</option>{rows.map(r=><option key={r.key} value={r.key}>{fitLabel(r)}</option>)}</select></label><button className="nav-button" disabled={!selected||disabled} onClick={()=>onApply(selected)}>{t('تطبيق الخلوص المقاس','Apply measured clearance')}</button><small>{t('تطبيق يدوي على هذه الوصلة؛ لا يغير إعدادات الطابعة.','Explicit application to this joint; does not change printer settings.')}</small></div>;
}
export default function CalibrationCenter({lang,printer,bed,usable,busy,disabled,onRun,onCancel,progress,notice,error,onApply}){
 const ar=lang==='ar',t=(a,b)=>ar?a:b,[test,setTest]=useState('fit'),[material,setMaterial]=useState('PLA'),[device,setDevice]=useState(''),[nozzle,setNozzle]=useState(.4),[layer,setLayer]=useState(.2),[values,setValues]=useState(initialValues),[notes,setNotes]=useState(''),[saved,setSaved]=useState(()=>loadCalibration()),[message,setMessage]=useState('');
 const ctx={printer,bed,device,material,nozzle,layer},record=TESTS.find(x=>x[0]===test),update=(k,v)=>setValues(s=>({...s,[k]:v}));
 const field=(k,label,min,max,step=.1)=><label>{label}<input aria-label={label} type="number" min={min} max={max} step={step} value={values[k]} onChange={e=>update(k,e.target.value===''?'':+e.target.value)}/></label>;
 const options=(k,label,items)=><label>{label}<select aria-label={label} value={values[k]} onChange={e=>update(k,e.target.value===''?'':typeof items[0][0]==='number'?+e.target.value:e.target.value)}><option value="" disabled>{t('اختر','Select')}</option>{items.map(([v,a,b])=><option key={v} value={v}>{t(a,b)}</option>)}</select></label>;
 const run=()=>{setMessage('');onRun(test==='fit'?{operation:'calibrate',shape:values.shape,diameter:values.diameter,clearances:[.1,.2,.3,.4,.5]}:{operation:'calibrationCoupon',test,nozzle,layer,nominal:values.nominal,diameter:values.diameter,clearance:values.couponClearance});};
 const save=()=>{try{const r=makeCalibrationRecord(ctx,test,values,notes);setSaved(saveCalibration(r));setMessage(t('تم حفظ النتيجة المقاسة على جهازك.','Measured result saved on this device.'));}catch{setMessage(t('تحقق من القياسات والحقول وإتاحة التخزين المحلي.','Check measured values, fields and local storage.'));}};
 return <section className="workshop-panel calibration-center"><h2>{t('مركز معايرة الطابعات','Printer calibration center')}</h2><small>{t('نماذج STL / 3MF غير مقطعة. اطبع في السلايسر بنفس الخامة والفوهة والإعدادات، ثم أدخل نتائجك الفعلية هنا.','Unsliced STL / 3MF coupons. Slice with the same filament, nozzle and settings, then enter your physical observations.')}</small>
 <fieldset className="geometry-fields" disabled={busy||disabled}>
 <label>{t('اسم الطابعة أو رقمها (اختياري)','Printer nickname / number (optional)')}<input maxLength={80} value={device} onChange={e=>setDevice(e.target.value)}/></label>
 <div className="workshop-row3"><label>{t('الخامة','Material')}<select value={material} onChange={e=>setMaterial(e.target.value)}>{MATERIALS.map(m=><option key={m}>{m}</option>)}</select></label><label>{t('الفوهة (مم)','Nozzle (mm)')}<select value={nozzle} onChange={e=>setNozzle(+e.target.value)}>{NOZZLES.map(v=><option key={v}>{v}</option>)}</select></label><label>{t('الطبقة (مم)','Layer (mm)')}<input type="number" min=".05" max=".8" step=".01" value={layer} onChange={e=>setLayer(+e.target.value)}/></label></div>
 <small dir="ltr">{printer} · {bed.join(' × ')} mm</small>
 <div className="geometry-options">{TESTS.map(([id,a,b])=><button key={id} type="button" className={'nav-button '+(id===test?'active':'')} onClick={()=>{setTest(id);setMessage('')}}>{t(a,b)}</button>)}</div>
 <strong>{t(record[1],record[2])}</strong><small>{t(record[3],record[4])}</small>
 {test==='fit'&&<>{options('shape',t('نوع الدبوس','Pin shape'),[['round','دائري','Round'],['square','مربع','Square']])}{options('diameter',t('مقاس الدبوس (مم)','Pin size (mm)'),[2,2.4,3,4,5,6,8].map(x=>[x,String(x),String(x)]))}<small>0.10 · 0.20 · 0.30 · 0.40 · 0.50 mm</small></>}
 {test==='dimension'&&field('nominal',t('البعد الاسمي (مم)','Nominal size (mm)'),10,50,1)}
 {test==='strength'&&<>{field('diameter',t('مقاس الوصلة (مم)','Key size (mm)'),2,12,.5)}{field('couponClearance',t('خلوص شعاعي (مم)','Radial clearance (mm)'),.05,.8,.05)}</>}
 </fieldset>
 {busy?<><small>{t('جاري إنشاء النموذج','Generating coupon')} · {progress||0}%</small><button className="nav-button" onClick={onCancel}>{t('إلغاء','Cancel')}</button></>:<button className="workshop-primary" disabled={disabled} onClick={run}>{t('إنشاء نموذج المعايرة','Generate calibration model')}</button>}
 {notice&&<div role="status" className="workshop-note">{notice}</div>}{error&&<div role="alert" className="workshop-note warn">{error}</div>}
 <fieldset className="geometry-fields" disabled={busy}><strong>{t('تسجيل نتيجة الطباعة الفعلية','Record actual print result')}</strong>
 {test==='fit'&&options('clearance',t('أفضل خلوص شعاعي (مم)','Best radial clearance (mm)'),[.1,.2,.3,.4,.5].map(x=>[x,String(x),String(x)]))}
 {test==='bridge'&&options('maxSpan',t('أطول جسر مقبول (مم)','Longest acceptable span (mm)'),[0,10,20,30,40].map(x=>[x,String(x),String(x)]))}
 {test==='overhang'&&options('maxAngle',t('أكبر زاوية مقبولة من العمودي','Largest acceptable angle from vertical'),[0,30,45,55,65].map(x=>[x,String(x),String(x)]))}
 {test==='dimension'&&<div className="workshop-row3">{['x','y','z'].map(k=><React.Fragment key={k}>{field(k,k.toUpperCase()+' (mm)',1,100,.01)}</React.Fragment>)}</div>}
 {test==='holes'&&field('measured',t('قطر فتحة 5 مم المقاس','Measured 5 mm hole'),.1,10,.01)}
 {test==='wall'&&field('minWall',t('أقل سماكة ناجحة (مم)','Thinnest successful wall (mm)'),.05,3,.01)}
 {test==='first'&&options('quality',t('الالتصاق والتجانس','Adhesion and consistency'),[['good','جيد','Good'],['uneven','غير متجانس','Uneven'],['poor','ضعيف','Poor']])}
 {test==='strength'&&options('preferred',t('أفضل وصلة في تجربتك','Preferred joint in your test'),[['round','دائرية','Round'],['square','مربعة','Square'],['hex','سداسية','Hex'],['none','لا يوجد','None']])}
 <label>{t('ملاحظات الخامة والإعدادات','Filament and settings notes')}<textarea rows={2} maxLength={500} value={notes} onChange={e=>setNotes(e.target.value)}/></label><button className="nav-button" onClick={save}>{t('حفظ نتيجة المعايرة','Save calibration result')}</button>{message&&<small role="status">{message}</small>}</fieldset>
 <details open={saved.length>0||undefined}><summary>{t('نتائج المعايرة المحفوظة','Saved calibration results')} ({saved.length})</summary>{saved.map(r=><div key={r.key} className="workshop-panel"><strong>{t(...(TESTS.find(x=>x[0]===r.test)||[]).slice(1,3))}</strong><small dir="ltr">{[r.profile.printer,r.profile.device,r.profile.material,r.profile.nozzle+' mm',r.profile.layer+' mm'].filter(Boolean).join(' · ')}</small><small dir="ltr">{Object.entries(r.result).map(([k,v])=>k+': '+v).join(' · ')}</small>{r.test==='dimension'&&<small dir="ltr">ΔX {(r.result.x-r.result.nominal).toFixed(2)} · ΔY {(r.result.y-r.result.nominal).toFixed(2)} · ΔZ {(r.result.z-r.result.nominal).toFixed(2)} mm</small>}{r.notes&&<small>{r.notes}</small>}{r.test==='fit'&&r.profile.printer===printer&&r.profile.bed.every((n,i)=>n===bed[i])&&[2,2.4,3,4,5,6,8].includes(r.result.diameter)&&<button className="nav-button" disabled={busy} onClick={()=>onApply(r)}>{t('استخدم الخلوص في التقسيم','Use clearance in split tool')}</button>}<button className="nav-button" disabled={busy} onClick={()=>{try{setSaved(deleteCalibration(r.key))}catch{setMessage(t('تعذر الحذف','Could not delete'))}}}>{t('حذف النتيجة','Delete result')}</button></div>)}</details>
 </section>;
}

export function CalibrationAnalysis({lang,printer,bed,onApply,disabled}){
 const ar=lang==='ar',t=(a,b)=>ar?a:b,[key,setKey]=useState('');
 const rows=loadCalibration().filter(r=>['overhang','wall'].includes(r.test)&&r.profile.printer===printer&&r.profile.bed.every((x,i)=>x===bed[i])&&(r.test!=='overhang'||r.result.maxAngle>=10));
 const selected=rows.find(r=>r.key===key);
 if(!rows.length)return null;
 return <div className="geometry-fields"><label>{t('حدود مستندة إلى المعايرة','Measured printability limits')}<select value={selected?key:''} disabled={disabled} onChange={e=>setKey(e.target.value)}><option value="">{t('اختر نتيجة بنفس إعدادات الطباعة','Select matching print settings')}</option>{rows.map(r=><option key={r.key} value={r.key}>{[r.profile.device,r.profile.material,r.profile.nozzle+' mm',r.profile.layer+' mm',r.test==='wall'?r.result.minWall+' mm wall':r.result.maxAngle+'° overhang'].filter(Boolean).join(' · ')}</option>)}</select></label><button className="nav-button" disabled={!selected||disabled} onClick={()=>onApply(selected)}>{t('تطبيق الحد المقاس على التحليل','Apply measured limit to analysis')}</button><small>{t('يعتمد على تجربتك الفعلية، وليس ضمانًا لنجاح كل الأشكال.','Based on your physical test, not a guarantee for every geometry.')}</small></div>;
}
