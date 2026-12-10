import React,{useMemo,useState} from 'react';
import {ChevronLeft,ChevronRight,Type,Ruler,Palette,Settings2,Printer} from 'lucide-react';
import {parameterSteps,studioPresets} from './lib/studio-steps.js';
const tabs=[['design','Design','التصميم',Type],['dimensions','Dimensions','المقاسات',Ruler],['colors','Colors','الألوان',Palette],['advanced','Advanced','متقدم',Settings2]];
export default function StudioParameterSteps({model,lang,controls,params,renderField,onPatch,colors,partLabel,onColor,onPrint}){
 const ar=lang==='ar',tr=(a,b)=>ar?b:a,[tab,setTab]=useState('design');
 const groups=useMemo(()=>parameterSteps(controls,model),[controls,model]);
 const available=tabs.filter(([id])=>id==='design'||id==='colors'&&Object.keys(colors).length>0||groups[id].length);
 const active=available.find(x=>x[0]===tab)?.[0]||available[0]?.[0]||'design',index=available.findIndex(x=>x[0]===active);
 const presets=studioPresets[model]||[];
 return <section className="parameter-group studio-steps">
 <div className="studio-step-heading"><div><strong>{tr('Customize your design','خصص تصميمك')}</strong><small>{tr('Change a step in any order.','يمكنك الانتقال بين الخطوات بأي ترتيب.')}</small></div><span dir="ltr">{index+1}/{available.length}</span></div>
 <nav className="studio-step-tabs" aria-label={tr('Customization steps','خطوات التخصيص')}>{available.map(([id,en,arabic,Icon],i)=><button key={id} type="button" className={active===id?'selected':''} aria-pressed={active===id} onClick={()=>setTab(id)}><Icon size={16}/><span>{model==='calligraphy_name'&&id==='design'?tr('Names','الأسماء'):model==='calligraphy_name'&&id==='dimensions'?tr('Layout','التنسيق'):ar?arabic:en}</span></button>)}</nav>
 <div className="studio-step-content">
 {active==='design'&&presets.length>0&&<div className="studio-preset-list"><small>{tr('Start from a preset','ابدأ من إعداد جاهز')}</small><div>{presets.map(([en,arabic,patch])=><button key={en} type="button" aria-pressed={Object.entries(patch).every(([k,v])=>params[k]===v)} className={Object.entries(patch).every(([k,v])=>params[k]===v)?'selected':''} onClick={()=>onPatch(patch)}>{ar?arabic:en}</button>)}</div></div>}
 {groups[active].map(renderField)}
 {active==='colors'&&!groups.colors.length&&Object.entries(colors).map(([part,c])=><div key={part} className="studio-color-row"><span>{partLabel(part)}</span><label><input type="color" aria-label={partLabel(part)} value={c} onChange={e=>onColor(part,e.target.value)}/><small dir="ltr">{c.toUpperCase()}</small></label></div>)}
 {active==='advanced'&&<small className="studio-step-note">{tr('Optional precision and assembly settings. Defaults work for common cases.','إعدادات إضافية للدقة والتركيب. القيم الافتراضية مناسبة للحالات الشائعة.')}</small>}
 </div>
 <div className="studio-step-footer"><button className="nav-button" type="button" disabled={index<=0} onClick={()=>setTab(available[index-1][0])}><ChevronLeft size={15}/>{tr('Back','السابق')}</button>{index<available.length-1?<button className="nav-button studio-step-next" type="button" onClick={()=>setTab(available[index+1][0])}>{tr('Next','التالي')}<ChevronRight size={15}/></button>:<button className="nav-button studio-step-next" type="button" onClick={onPrint}><Printer size={15}/>{tr('Print','الطباعة')}</button>}</div>
 </section>;
}
