import React,{useMemo} from 'react';
import {CheckCircle2,AlertTriangle,ShieldCheck} from 'lucide-react';
import {activeThickness,inspectCalligraphy,stabilityAdjustment,thicknessPresets} from './lib/calligraphy-inspection.js';

export default function CalligraphyTools({params,exact,t,onChange,onApply,hideMode=false}){
 const stand=params.display_mode==='stand',profile=activeThickness(params);
 const report=useMemo(()=>inspectCalligraphy(exact,{display_mode:params.display_mode}),[exact,params.display_mode]);
 const good=report&&['stable','connected'].includes(report.status);
 const needsAdjustment=stand&&report&&['caution','unstable'].includes(report.status);
 const fmt=(n,d=1)=>Number.isFinite(n)?n.toFixed(d):'—';
 return <section className="calligraphy-tools" aria-label={t.calligraphyDesignOptions}>
  {!hideMode&&<><h3>{t.calligraphy_display_mode}</h3>
  <div className="calligraphy-choices" role="group" aria-label={t.calligraphy_display_mode}>
   {['stand','flat'].map(v=><button type="button" aria-pressed={params.display_mode===v} className={params.display_mode===v?'selected':''} key={v} onClick={()=>onChange('display_mode',v)}>{t['calligraphyMode_'+v]}</button>)}
  </div>
  <p>{t.calligraphyModeHint}</p></>}
  <h3>{t.calligraphyThickness}</h3>
  <div className="calligraphy-choices thickness" role="group" aria-label={t.calligraphyThickness}>
   {Object.entries(thicknessPresets).map(([key,p])=><button type="button" aria-pressed={profile===key} className={profile===key?'selected':''} key={key} onClick={()=>onApply(p)}>{t['calligraphyThickness_'+key]}<small dir="ltr">{stand?p.stand_thickness:p.base_thickness} mm</small></button>)}
  </div>
  {!profile&&<p>{t.calligraphyThicknessCustom}</p>}
  <details className="model-info calligraphy-report"><summary>{stand?t.calligraphyStability:t.calligraphyConnection} {report&&<strong>{t['calligraphyReport_'+report.status]}</strong>}</summary><div className={'calligraphy-inspection '+(report?(good?'good':report.status==='unknown'?'':'warn'):'')} aria-live="polite">
   <h3>{good?<CheckCircle2 size={16}/>:report&&report.status!=='unknown'?<AlertTriangle size={16}/>:<ShieldCheck size={16}/>} {stand?t.calligraphyStability:t.calligraphyConnection}</h3>
   <strong>{report?t['calligraphyReport_'+report.status]:t.calligraphyReportWaiting}</strong>
   {report&&report.status!=='unknown'&&<p>{report.connected?t.calligraphyConnected:t.calligraphyDisconnected}</p>}
   {stand&&report&&report.status!=='unknown'&&<dl>
    <div><dt>{t.calligraphySupportArea}</dt><dd dir="ltr">{fmt(report.supportArea)} mm²</dd></div>
    <div><dt>{t.calligraphyMargin}</dt><dd dir="ltr">{fmt(report.margin)} mm</dd></div>
    <div><dt>{t.calligraphyTipAngle}</dt><dd dir="ltr">{fmt(report.tipAngle)}°</dd></div>
   </dl>}
   {report?.count>1&&<p>{t.calligraphyWorstCase}</p>}
   {needsAdjustment&&<button type="button" className="calligraphy-adjust" onClick={()=>onApply(stabilityAdjustment(params,report))}>{t.calligraphyImproveStability}</button>}
   {stand&&<p>{t.calligraphyEstimate}</p>}
  </div></details>
 </section>;
}
