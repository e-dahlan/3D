import React,{useMemo,useState} from 'react';
import {ChevronLeft,ChevronRight,Type,Ruler,Palette,Settings2,Printer} from 'lucide-react';
import {parameterSteps,studioPresets} from './lib/studio-steps.js';
import {badgeSlots} from './lib/business-badges.js';
import {imageGrid,decodeGrid} from './lib/image-models.js';
const tabs=[['design','Design','التصميم',Type],['dimensions','Dimensions','المقاسات',Ruler],['colors','Colors','الألوان',Palette],['advanced','Advanced','متقدم',Settings2]];
export default function StudioParameterSteps({model,lang,controls,params,renderField,onPatch,colors,partLabel,onColor,onPrint,styleChooser,customSections,externalStyleChooser=false,stepExtras}){
 const ar=lang==='ar',tr=(a,b)=>ar?b:a,[tab,setTab]=useState('design');
 const [uploadError,setUploadError]=useState(''),[uploading,setUploading]=useState(null);
 async function uploadBadge(i,file){if(!file)return;setUploading(i);setUploadError('');try{const data=await imageGrid(file,40);if(!decodeGrid(data)?.p.some(x=>x<128))throw Error(tr('Use a dark logo on a white background.','استخدم شعارًا داكنًا على خلفية بيضاء.'));onPatch({['badge_'+i+'_image']:data});}catch(e){setUploadError(String(e.message||e));}finally{setUploading(null);}}
 const groups=useMemo(()=>parameterSteps(controls,model),[controls,model]);
 const available=tabs.filter(([id])=>customSections?!!customSections[id]:id==='design'||id==='colors'&&Object.keys(colors).length>0||groups[id].length);
 const active=available.find(x=>x[0]===tab)?.[0]||available[0]?.[0]||'design',index=available.findIndex(x=>x[0]===active);
 const presets=styleChooser||externalStyleChooser?[]:studioPresets[model]||[];
 return <section className="parameter-group studio-steps">
 <div className="studio-step-heading"><div><strong>{tr('Customize your design','خصص تصميمك')}</strong><small>{tr('Change a step in any order.','يمكنك الانتقال بين الخطوات بأي ترتيب.')}</small></div><span dir="ltr">{index+1}/{available.length}</span></div>
 <nav className="studio-step-tabs" aria-label={tr('Customization steps','خطوات التخصيص')}>{available.map(([id,en,arabic,Icon],i)=><button key={id} type="button" className={active===id?'selected':''} aria-pressed={active===id} onClick={()=>setTab(id)}><Icon size={16}/><span>{model==='calligraphy_name'&&id==='design'?tr('Names','الأسماء'):model==='calligraphy_name'&&id==='dimensions'?tr('Layout','التنسيق'):ar?arabic:en}</span></button>)}</nav>
 <div className="studio-step-content">
 {active==='design'&&styleChooser}
 {active==='design'&&presets.length>0&&<div className="studio-preset-list"><small>{tr('Start from a preset','ابدأ من إعداد جاهز')}</small><div>{presets.map(([en,arabic,patch])=><button key={en} type="button" aria-pressed={Object.entries(patch).every(([k,v])=>params[k]===v)} className={Object.entries(patch).every(([k,v])=>params[k]===v)?'selected':''} onClick={()=>onPatch(patch)}>{ar?arabic:en}</button>)}</div></div>}
 {customSections?customSections[active]:model==='business_station'&&active==='design'?<>
 {groups.design.filter(p=>!/^badge_[123]_/.test(p.name)).map(renderField)}
 <small className="studio-step-note">{tr('Each badge is a removable cap. Program the physical NFC tags separately; the printed icon does not set the link.','كل شارة غطاء مستقل. برمج شرائح NFC الفعلية بشكل منفصل؛ الشعار المطبوع لا يحدد الرابط.')}</small>
 {badgeSlots(params).map(i=><details key={i} className="business-badge-card" open={undefined}><summary><span className="business-badge-swatch" style={{background:params['Badge_'+i+'_color']}}/>{tr('Badge','الشارة')} {i} · {params['badge_'+i+'_type']}</summary>
 {groups.design.filter(p=>p.name.startsWith('badge_'+i+'_')).map(renderField)}
 {params['badge_'+i+'_type']==='Custom'&&<div className="business-upload"><small>{tr('Optional custom logo: dark PNG, JPEG or WebP on white.','شعار مخصص اختياري: صورة داكنة PNG أو JPEG أو WebP على خلفية بيضاء.')}</small><input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading!==null} onChange={e=>{uploadBadge(i,e.target.files?.[0]);e.target.value='';}}/>{decodeGrid(params['badge_'+i+'_image'])&&<button className="nav-button" onClick={()=>onPatch({['badge_'+i+'_image']:''})}>{tr('Remove image','حذف الصورة')}</button>}</div>}
 </details>)}
 {uploadError&&<small role="alert">{uploadError}</small>}
 </>:groups[active].map(renderField)}
 {model==='business_station'&&active==='advanced'&&<small className="studio-step-note">{tr('Test the cap clearance with a small print. For separate-color printing, bond raised or inset logos to the caps; AMS/CFS can print aligned colors. Avoid metallic filament above NFC tags.','اختبر خلوص الغطاء بطباعة صغيرة. عند الطباعة بألوان منفصلة ثبّت الشعارات بالغراء؛ أما AMS/CFS فيطبع الألوان بمحاذاتها. تجنب الفلمنت المعدني فوق الشرائح.')}</small>}
 {!customSections&&active==='colors'&&!groups.colors.length&&Object.entries(colors).map(([part,c])=><div key={part} className="studio-color-row"><span>{partLabel(part)}</span><label><input type="color" aria-label={partLabel(part)} value={c} onChange={e=>onColor(part,e.target.value)}/><small dir="ltr">{c.toUpperCase()}</small></label></div>)}
 {stepExtras?.[active]}
 {!customSections&&active==='advanced'&&<small className="studio-step-note">{tr('Optional precision and assembly settings. Defaults work for common cases.','إعدادات إضافية للدقة والتركيب. القيم الافتراضية مناسبة للحالات الشائعة.')}</small>}
 </div>
 <div className="studio-step-footer"><button className="nav-button" type="button" disabled={index<=0} onClick={()=>setTab(available[index-1][0])}><ChevronLeft size={15}/>{tr('Back','السابق')}</button>{index<available.length-1?<button className="nav-button studio-step-next" type="button" onClick={()=>setTab(available[index+1][0])}>{tr('Next','التالي')}<ChevronRight size={15}/></button>:<button className="nav-button studio-step-next" type="button" onClick={onPrint}><Printer size={15}/>{tr('Print','الطباعة')}</button>}</div>
 </section>;
}
