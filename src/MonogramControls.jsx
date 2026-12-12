import React,{useState} from 'react';
import {Plus,Copy,Trash2,ChevronDown,ChevronRight,Type,Box,Sparkles,Move} from 'lucide-react';
import {MONOGRAM_MAX_DECORATIONS,activeOrnaments,ornamentTypes,ornamentPrefix,newOrnament} from './lib/monogram-controls.js';
import {nameScale} from './lib/monogram-resize.js';
import './monogram-controls.css';
const shapes={Butterfly:['Butterfly','فراشة','🦋'],Heart:['Heart','قلب','♥'],Star:['Star','نجمة','★'],Flower:['Flower','وردة','✿'],Moon:['Crescent','هلال','☾'],Crown:['Crown','تاج','♛']};
export default function MonogramControls({params,parsed,lang,renderControl,onPatch,colors,onColor,onMoveView,selectedPart}){
 const [expanded,setExpanded]=useState(null),[advanced,setAdvanced]=useState({});
 const ar=lang==='ar',tr=(en,arabic)=>ar?arabic:en,active=activeOrnaments(params),atMax=active.length>=MONOGRAM_MAX_DECORATIONS;
 const byName=Object.fromEntries(parsed.map(p=>[p.name,p]));
 const field=(key,label,note)=>{const p=byName[key];if(!p)return null;return <div key={key} className={'mono-field '+(p.type==='range'?'mono-range':'')}><div className="mono-field-label"><span>{label||renderControl.label(p)}</span></div><div className="mono-field-control">{renderControl.control(p)}</div>{note&&<small className="mono-note">{note}</small>}</div>;};
 const color=(part,label)=><div className="mono-field"><span>{label}</span><label className="mono-color"><input type="color" aria-label={label} value={colors[part]||'#F8F9FA'} onChange={e=>onColor(part,e.target.value)}/><span dir="ltr">{(colors[part]||'#F8F9FA').toUpperCase()}</span></label></div>;
 const heading=(Icon,title)=><div className="basic-section-heading"><Icon size={16}/>{title}</div>;
 const details=(id,title,children)=><div className="mono-advanced"><button type="button" className="mono-expand" aria-expanded={!!advanced[id]} onClick={()=>setAdvanced(p=>({...p,[id]:!p[id]}))}>{title}{advanced[id]?<ChevronDown size={15}/>:<ChevronRight size={15}/>}</button>{advanced[id]&&<div className="mono-detail-body">{children}</div>}</div>;
 function add(type,copyId=null){const result=newOrnament(params,type,copyId);if(!result)return;onPatch(result.patch);onColor('Decor_'+result.slot,copyId?colors['Decor_'+copyId]||'#F8F9FA':colors.Arabic_Name||'#F8F9FA');setExpanded(result.slot);}
 function remove(i){onPatch({[ornamentPrefix(i)+'_type']:'None'});if(expanded===i)setExpanded(null);}
 const arabic=params.name_language==='Arabic'||(params.name_language!=='English'&&/[\u0600-\u06ff]/u.test(params.arabic_name||''));
 return <div className="monogram-controls">
 <section className="parameter-group">{heading(Box,tr('1. Main letter','1. الحرف الكبير'))}<div className="mono-fields">
 {field('initial_letter',tr('Main letter','الحرف الكبير'),tr('English letter only (A–Z).','حرف إنجليزي واحد فقط (A–Z).'))}
 {field('initial_font',tr('Letter font','خط الحرف'))}{field('initial_size',tr('Letter size (mm)','حجم الحرف (مم)'))}{field('initial_thickness',tr('Letter thickness (mm)','سماكة الحرف (مم)'))}
 {color('English_Initial',tr('Letter color','لون الحرف'))}
 {field('hanging_loop',tr('Top hanging loop','حلقة التعليق العلوية'))}
 {details('letter',tr('More letter settings','إعدادات الحرف الإضافية'),field('initial_boldness',tr('Stroke thickness','سماكة حدود الحرف')))}
 </div></section>
 <section className="parameter-group">{heading(Type,tr('2. Full name','2. الاسم الكامل'))}<div className="mono-fields">
 {field('arabic_name',tr('Full name','الاسم الكامل'))}{field('name_language',tr('Language','اللغة'))}{field(arabic?'arabic_font':'english_font',tr('Name font','خط الاسم'))}{field('name_width_percent',tr('Name width (%)','عرض الاسم (%)'))}{color('Arabic_Name',tr('Name color','لون الاسم'))}
 {field('show_name_backing',tr('Name backing','خلفية الاسم'),tr('A contour behind the name in the main letter color.','حدود خلف الاسم بنفس لون الحرف الكبير.'))}{params.show_name_backing&&field('name_outline',tr('Backing outline (mm)','سماكة حدود الخلفية (مم)'))}
 <button className="nav-button mono-move" type="button" onClick={()=>onMoveView('Arabic_Name')}><Move size={15}/>{tr('Edit name on model','تحرير الاسم على المجسم')}</button>
 <small className="mono-note">{tr('Select the name or a decoration. Drag its body to move, a corner to resize, or ↻ to rotate.','حدد الاسم أو الزخرفة. اسحب الجسم للتحريك، أو الزاوية للتكبير بالتناسب، أو ↻ للتدوير.')}</small>
 <div className="mono-scale-readout"><span>{tr('Drag scale','مقياس السحب')}: <b dir="ltr" data-testid="monogram-drag-scale">{Math.round(nameScale(params.name_drag_scale)*100)}%</b></span><button type="button" disabled={nameScale(params.name_drag_scale)===1} onClick={()=>onPatch({name_drag_scale:1})}>{tr('Reset scale','إعادة الحجم')}</button></div>
 <small className="mono-note" data-testid="monogram-name-angle" dir="ltr">{params.name_tilt_angle||0}°</small>
 {details('name',tr('Position & relief','الموضع والبروز'),<>{field('name_offset_x',tr('Horizontal (X)','أفقي (X)'))}{field('name_offset_y',tr('Vertical (Y)','عمودي (Y)'))}{field('name_tilt_angle',tr('Rotation (°)','الميل (°)'))}{field('name_style',tr('Surface','سطح الاسم'))}{params.name_style!=='Flush_Inlay'&&field('name_protrusion',tr('Relief (mm)','البروز (مم)'))}{field('name_embed_depth',tr('Embed depth (mm)','عمق التثبيت (مم)'))}{field('name_thickening',tr('Stroke thickness','سماكة الخط'))}{arabic&&<>{field('arabic_cursive_weld',tr('Letter joining','وصل الحروف'))}{field('fuse_arabic_dots',tr('Join dots','ربط النقاط'))}</>}</>)}
 </div></section>
 <section className="parameter-group">{heading(Sparkles,tr('3. Decorations','3. الزينة'))}<div className="mono-fields">
 <small className="mono-note">{tr('Add any shape more than once. Drag each decoration independently. Check that the name and decorations are attached to the letter before printing.','أضف أي شكل وكرّره، وحرّك كل زينة على حدة. تأكد من اتصال الاسم والزينة بالحرف قبل الطباعة.')}</small>
 <div className="mono-shapes">{ornamentTypes.map(type=><button key={type} type="button" disabled={atMax} className="mono-shape" onClick={()=>add(type)}><span aria-hidden="true">{shapes[type][2]}</span><span>{shapes[type][ar?1:0]}</span><Plus size={13}/></button>)}</div>
 <div className="mono-count">{active.length} / {MONOGRAM_MAX_DECORATIONS} {tr('decorations','زخارف')}{atMax&&<span>{tr('Limit reached','وصلت للحد الأقصى')}</span>}</div>
 {active.length>0&&<button type="button" className="nav-button mono-clear" onClick={()=>{onPatch(Object.fromEntries(active.map(i=>[ornamentPrefix(i)+'_type','None'])));setExpanded(null);}}><Trash2 size={14}/>{tr('Remove all decorations','حذف جميع الزخارف')}</button>}
 {!active.length&&<small className="mono-note">{tr('No decorations yet.','بدون زينة حاليًا.')}</small>}
 {active.map(i=>{const k=ornamentPrefix(i),type=params[k+'_type'],open=expanded===i;return <article className={'mono-ornament '+(selectedPart==='Decor_'+i?'mono-selected':'')} key={i}><div className="mono-ornament-head"><button className="mono-ornament-title" type="button" onClick={()=>setExpanded(open?null:i)} aria-expanded={open}><span>{shapes[type]?.[2]}</span><strong>{shapes[type]?.[ar?1:0]} {active.filter(j=>j<=i&&params[ornamentPrefix(j)+'_type']===type).length}</strong>{open?<ChevronDown size={15}/>:<ChevronRight size={15}/>}</button><button type="button" className="tool" disabled={atMax} aria-label={tr('Duplicate','تكرار')} title={tr('Duplicate','تكرار')} onClick={()=>add(type,i)}><Copy size={15}/></button><button type="button" className="tool" aria-label={tr('Remove','حذف')} title={tr('Remove','حذف')} onClick={()=>remove(i)}><Trash2 size={15}/></button></div>{open&&<div className="mono-detail-body"><button type="button" className="nav-button mono-move" onClick={()=>onMoveView('Decor_'+i)}><Move size={14}/>{tr('Edit decoration on model','تحرير الزخرفة على المجسم')}</button><small className="mono-note" data-testid={'monogram-decoration-'+i+'-transform'} dir="ltr">{params[k+'_size']} mm · {params[k+'_rotation']}°</small>{field(k+'_type',tr('Shape','الشكل'))}{field(k+'_size',tr('Size (mm)','الحجم (مم)'))}{color('Decor_'+i,tr('Color','اللون'))}{field(k+'_rotation',tr('Rotation (°)','الدوران (°)'))}{field(k+'_x',tr('Horizontal (X)','أفقي (X)'))}{field(k+'_y',tr('Vertical (Y)','عمودي (Y)'))}</div>}</article>;})}
 </div></section></div>;
}
