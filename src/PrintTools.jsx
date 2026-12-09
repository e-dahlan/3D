import React,{useMemo,useState,useEffect} from 'react';
import {ChevronDown,Layers3,Scissors,Save,Share2,RefreshCw,AlertTriangle,CheckCircle2,Calculator,Box,Ruler} from 'lucide-react';
import {analyzePlan,estimateMaterial} from './lib/print-analysis.js';
import {CalibrationFits} from './CalibrationCenter.jsx';
import {CurrencySelect} from './WorkshopCalculators.jsx';
import {currencies,money} from './lib/workshop-calculators.js';
export default function PrintTools({t,lang,plan,ready,onBed,copies,setCopies,names,setNames,nameField,onSave,onRestore,onShare,onShareModel,split,onSplit,onUndo,splitBusy,splitError,clearance,setClearance,printer,bed}){
 const [draft,setDraft]=useState(names.join('\n')),[open,setOpen]=useState(false),[density,setDensity]=useState(1.24),[infill,setInfill]=useState(100),[price,setPrice]=useState(70),[currency,setCurrency]=useState(()=>{try{const c=localStorage.getItem('dahlan-print-currency');return currencies.includes(c)?c:'SAR'}catch{return 'SAR'}});
 useEffect(()=>{try{localStorage.setItem('dahlan-print-currency',currency)}catch{}},[currency]);
 useEffect(()=>setDraft(names.join('\n')),[names]);
 const stats=useMemo(()=>open&&ready&&plan.length?analyzePlan(plan):null,[open,ready,plan]);
 const cost=stats&&estimateMaterial(stats,density,infill,price);
 return <section className="parameter-group print-tool-group">
  <button className="group-head" aria-expanded={open} onClick={()=>setOpen(x=>!x)}><span className="section-icon"><Calculator size={15}/></span><strong>{t.printTools}</strong><small>{plan.length||'—'}</small><ChevronDown size={15}/></button>
  {open&&<div className="print-tool-body">
   <div className="tool-subhead"><Layers3 size={15}/>{t.copies}</div>
   <div className="tool-inline"><input aria-label={t.copies} type="number" min="1" max="12" value={copies} onChange={e=>setCopies(Math.max(1,Math.min(12,Math.floor(+e.target.value)||1)))}/><span>{t.bedNumber} · {plan.length||'—'}</span></div>
   {nameField&&<><label className="tool-label" htmlFor="batch-names">{t.batchNames}</label><textarea id="batch-names" rows={3} maxLength={800} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={'دحلان\nمحمد\nخالد'}/><small>{t.batchHint}</small><div className="tool-actions"><button className="nav-button" onClick={()=>setNames([...new Set(draft.split(/\r?\n/).map(s=>s.trim()).filter(Boolean))].slice(0,8))}>{t.render}</button><button className="nav-button" onClick={()=>{setDraft('');setNames([])}}>{t.clear||t.resetParams}</button></div></>}
   {onSplit&&<><div className="tool-subhead"><Scissors size={15}/>{t.splitModel}</div>
   <small>{t.splitHint}</small><label className="tool-inline">{t.joinClearance}<input type="number" min=".1" max=".8" step=".05" value={clearance} onChange={e=>setClearance(Math.min(.8,Math.max(.1,+e.target.value||.25)))}/></label>
   {printer&&bed&&<CalibrationFits lang={lang} printer={printer} bed={bed} shape="round" disabled={splitBusy} onApply={r=>setClearance(r.result.clearance)}/>}
   {onSplit&&(split?<div className="split-result"><CheckCircle2 size={15}/><span>{t.splitDone}: {split.joined} {t.splitJoined}{split.plain>0?' · '+split.plain+' '+t.splitPlain:''}</span><button className="nav-button" onClick={onUndo}>{t.splitReset}</button></div>:<button className="nav-button tool-wide" disabled={!ready||onBed||splitBusy} onClick={onSplit}><Scissors size={15}/>{splitBusy?t.splitBusy:t.splitModel}</button>)}
   {splitError&&<small className="tool-warning"><AlertTriangle size={14}/>{t.splitError}: {splitError}</small>}</>}
   <div className="tool-subhead"><AlertTriangle size={15}/>{t.printCheck}</div>
   {stats?<><div className={'tool-check '+(stats.overhang>0?'warn':'ok')}>{stats.overhang>0?t.overhangWarn:t.noOverhang}</div><div className={'tool-check '+(stats.thin!==null&&stats.thin<.85?'warn':'')}>{stats.thin!==null?(stats.thin<.85?t.thinWarn+': ':'')+stats.thin.toFixed(2)+' mm':t.thinUnknown}</div></>:<small>{t.noExact}</small>}
   <div className="tool-subhead"><Calculator size={15}/>{t.materialEstimate}</div>
   <div className="tool-fields"><label>{t.material}<select value={density} onChange={e=>setDensity(+e.target.value)}>{[['PLA',1.24],['PETG',1.27],['ABS',1.04],['TPU',1.21],['ASA',1.07]].map(([m,d])=><option key={m} value={d}>{m}</option>)}</select></label><label>{t.infill}<input type="number" min="0" max="100" value={infill} onChange={e=>setInfill(Math.max(0,Math.min(100,+e.target.value||0)))}/></label><label>{lang==='ar'?'السعر للكيلو ('+currency+')':'Price per kg ('+currency+')'}<input type="number" min="0" max="10000000" value={price} onChange={e=>setPrice(Math.max(0,+e.target.value||0))}/></label></div>
   <div className="tool-fields currency-field"><CurrencySelect lang={lang} currency={currency} setCurrency={setCurrency}/></div><small>{lang==='ar'?'أدخل السعر بالعملة المحددة (بدون تحويل).':'Enter the price in the selected currency (no conversion).'}</small>
   {cost&&<div className="estimate-cards"><div><span>{t.estimatedWeight}</span><strong dir="ltr">{cost.grams.toFixed(1)} g</strong></div><div><span>{t.estimatedCost}</span><strong dir="ltr">{money(cost.cost,currency)}</strong></div></div>}
   <small>{t.checkHint} {t.priceEstimateNote}</small>
   <div className="tool-subhead"><Save size={15}/>{t.saveShare}</div>
   <div className="tool-actions"><button className="nav-button" onClick={onSave}><Save size={14}/>{t.saveDesign}</button><button className="nav-button" onClick={onRestore}><RefreshCw size={14}/>{t.restoreDesign}</button><button className="nav-button" onClick={onShare}><Share2 size={14}/>{t.shareDesign}</button>{onShareModel&&<button className="nav-button" onClick={onShareModel}><Share2 size={14}/>{lang==='ar'?'رابط النموذج مع صورة':'Model link with image'}</button>}</div><small>{t.sharePrivate}</small>
  </div>}
 </section>;
}
