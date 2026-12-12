import {refreshedPhoto,isRefreshed} from './models/refreshed-previews.js';
import SiteSettings from './SiteSettings.jsx';
import {recordUsage} from './lib/site-usage.js';
import {bedPreview} from './lib/bed-preview.js';
import React,{useEffect,useMemo,useRef,useState,useCallback} from 'react';
import {Box,Boxes,Braces,ChevronDown,ChevronRight,Code2,Download,FileUp,Globe2,Grid2X2,Layers3,Maximize2,RotateCcw,Rotate3D,SlidersHorizontal,Sparkles,Terminal,CheckCircle2,AlertTriangle,LoaderCircle,Square,Type,X,Eye,EyeOff,Lock,PackageOpen,Settings2,PanelTop,Printer,ArrowLeft,Ruler,Camera,Move} from 'lucide-react';
import Viewport from './Viewport.jsx';
import MonogramControls from './MonogramControls.jsx';
import {nameScale,rotationAngle,ornamentSize} from './lib/monogram-resize.js';
import SlicerExport from './SlicerExport.jsx';
import {businessParts,badgeVisible,badgeTypePatch} from './lib/business-badges.js';
import FontPicker from './FontPicker.jsx';
import StudioParameterSteps from './StudioParameterSteps.jsx';
import {activeOrnaments,ornamentId,ornamentPrefix,newOrnament,monogramLocked,monogramLockKey} from './lib/monogram-controls.js';
import {monogramQuality} from './lib/monogram-quality.js';
import ModelQuality from './ModelQuality.jsx';
import {ProjectControls,ProjectsDialog,useProjectHistory,projectText} from './ProjectControls.jsx';
import {makeProject,putProject,draftId} from './lib/projects.js';
import SoftwarePreview from './SoftwarePreview.jsx';
import Gallery,{readList,PhotoDialog,photosOf} from './Gallery.jsx';
const ModelWorkshop=React.lazy(()=>import('./ModelWorkshop.jsx'));
import PrintTools from './PrintTools.jsx';
import LabTools,{modelUsageNotes} from './LabTools.jsx';
import {LAB_IDS,LAB_MECHANICAL,normalizeSecret,familyNodes,mapExportCredits,normalizeIllusionName} from './lib/lab-data.js';
import {imageModels,imageGrid,decodeGrid} from './lib/image-models.js';
import {assemblyPreview,defaultPreviewMode,calligraphyEditPreview} from './lib/assembly-preview.js';
import {calligraphyEditPatch} from './lib/calligraphy-edit.js';
import {fittedModels,fitClearance} from './lib/assembly-fit.js';
import {batchField} from './models/name-studio.js';
import {cleanSettings,settingsHash,readHashSettings} from './lib/design-settings.js';
import {printers,dimensionsFor,fitsBed} from './lib/printers.js';
import PrinterPicker from './PrinterPicker.jsx';
import {parseCustomizer,defaults,partsOf,isAlternateAssembly} from './lib/parser.js';
import {puffyPresetFor,validatePresetSTL} from './lib/puffy-preset.js';
import {hasArabic} from './lib/arabic.js';
import {expandFontParameter,englishFamilies} from './lib/font-options.js';
import {normalizeAddressLetters,normalizeAddressDigits,validShortAddress} from './lib/address.js';
import {binarySTL,meshDimensions} from './lib/mesh.js';
import {exportSlicerPackage,exportThreeMF,makePrintPlan,stlFromPrintPlan} from './lib/three-mf.js';
import {sweepColorKeys,sweepColorField,sweepPartColors,sweepColorControlVisible,migrateSweepParams} from './lib/sweep-colors.js';
import SweepControls from './SweepControls.jsx';
import IllusionControls from './IllusionControls.jsx';
import {illusionHasDecor,illusionDecorations,illusionGesture,illusionPartLocked} from './lib/illusion-symbols.js';
import {useSweepProfiles} from './useSweepProfiles.js';
import {sweepVisible,sweepActiveParts,sweepLocked,sweepEditPatch,sweepQuality} from './lib/sweep-edit.js';
import {fusionEffectiveParams,chooseFusionStyle} from './lib/fusion-style.js';
import {egyptPlateColors} from './lib/egypt-plate.js';
import {isRegionalPlate,serialLimit,normalizePlateNumbers,normalizePlateCode,validRegionalPlate} from './lib/regional-plates.js';
import {dict} from './i18n.js';
import {samples,catalog} from './models/catalog.js';
import {familyFor,variantLabel,recentModels,sectionFor,displayTitle} from './models/library.js';
import CalligraphyTools from './CalligraphyTools.jsx';
import {inspectCalligraphy} from './lib/calligraphy-inspection.js';
import {stylesFor,styleMatches,actionPhotoForPreset,applyCalligraphyPreset} from './models/visual-styles.js';
import {nationalAddressPresets,findAddressPreset,applyAddressPreset} from './models/national-address-presets.js';
const routeFromHash=()=>{
 const requested=location.hash.match(/^#\/model\/([a-zA-Z0-9_-]+)(?:\?|$)/)?.[1];
 // Keep old direct links working, but show only one model in the gallery and navbar.
 const preset=nationalAddressPresets.find(p=>p.id===requested),id=preset?'national_address':requested;
 return catalog.some(m=>m.id===id)?{id,preset,settings:readHashSettings(location.hash)}:null;
};
const modelFromHash=()=>routeFromHash()?.id||null;
const initialParams=()=>{const route=routeFromHash(),p=defaults(samples[route?.id||'keychain']||''),clean=cleanSettings(samples[route?.id||'keychain']||'',route?.settings||{});return {...(route?.preset?applyAddressPreset(p,route.preset.style):p),...(route?.id==='lab_sweep'?migrateSweepParams(clean.params,clean.colors):clean.params)};};
const openModel=(id,params)=>{const colors=params&&id==='monogram'?{English_Initial:params.base_color,Arabic_Name:params.text_color,SnapFit_Initial:params.base_color,SnapFit_Name:params.text_color}:params&&id==='topper'?{Backing_Stick:params.base_color,Front_Text:params.text_color}:{};location.hash=params?settingsHash(id,{params,colors,names:[],copies:1,printMode:'ams'}):'/model/'+id;};
const openWorkshop=()=>{location.hash='/tools';};
const outsidePage=()=>location.hash==='#/tools'?'tools':'gallery';
const initialSettings=()=>cleanSettings(samples[modelFromHash()||'keychain']||'',routeFromHash()?.settings||{});
const openGallery=()=>{location.hash='/';};
const readStorage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const defaultColors={Base_Tag:'#264653',Raised_Text:'#F4A261',Backing_Stick:'#D4AF37',Front_Text:'#FFFFFF',Base_Plate:'#1D3557',Raised_Art:'#E9C46A',Stand_Body:'#1E1E24',English_Initial:'#1B9AAA',Arabic_Name:'#F8F9FA',White_Base:'#F1F1EF',Black_Details:'#202124',Clip_Body:'#2B2D42',Label_Text:'#FFD166',SnapFit_Initial:'#1B9AAA',SnapFit_Name:'#F8F9FA'};

const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const download=(data,filename,type)=>{const blob=data instanceof Blob?data:new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);};
const titleCase=s=>s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
const localized=(label,lang)=>{const match=label.match(/^(.*?)\s*\(([^()]*[\u0600-\u06ff][^()]*)\)\s*$/);if(match)return lang==='ar'?match[2]:match[1];const split=label.match(/^(.*?)\s+-\s+([\s\S]*[\u0600-\u06ff][\s\S]*)$/);return split?(lang==='ar'?split[2]:split[1]):label;};
const projectName=model=>model;
function BedLength({axis,value,change,t}){
 const [draft,setDraft]=useState(String(value));
 useEffect(()=>{setDraft(String(value))},[value]);
 return <label>{axis}<input type="number" min="20" max="2000" aria-label={t.printer+' '+axis} value={draft} onChange={e=>{setDraft(e.target.value);const n=+e.target.value;if(n>=20&&n<=2000)change(n)}} onBlur={()=>{const n=clamp(Number(draft)||value,20,2000);setDraft(String(n));change(n)}}/> mm</label>;
}
const monogramLabels={initial_letter:['Main letter','الحرف الكبير'],arabic_name:['Full name','الاسم الكامل'],name_width_percent:['Name width (%)','عرض الاسم (%)'],show_name_backing:['Name backing in main letter color','خلفية الاسم بلون الحرف الكبير'],name_outline:['Backing outline (mm)','سماكة حدود خلفية الاسم'],name_language:['Name language','لغة الاسم']};
const newStudioIds=new Set(["clicker_studio","puffy_names","name_garland","business_station","coffee_station","puzzle_tiles","mesh_mount","sculptural_vase","flex_name","mechanical_joint"]);
const calligraphyManualLabel=(name,lang)=>{const m=/^(primary|secondary)_edit_(x|y|tilt|scale)$/.exec(name);if(!m)return '';const prefix=m[1]==='primary'?(lang==='ar'?'الاسم الأول':'First name'):(lang==='ar'?'الاسم الثاني':'Second name');const labels={x:['X (mm)','أفقي (مم)'],y:['Y (mm)','عمودي (مم)'],tilt:['Rotation (°)','الدوران (°)'],scale:['Scale factor','معامل الحجم']};return prefix+' · '+labels[m[2]][lang==='ar'?1:0];};
const paramLabel=(p,t,lang,model)=>model==='lab_crazy'&&p.note?.includes(' | ')?p.note.split(' | ')[lang==='ar'?1:0]:model==='calligraphy_name'&&calligraphyManualLabel(p.name,lang)?calligraphyManualLabel(p.name,lang):newStudioIds.has(model)&&p.note?.includes(' | ')?p.note.split(' | ')[lang==='ar'?1:0]:model==='monogram'&&monogramLabels[p.name]?monogramLabels[p.name][lang==='ar'?1:0]:model==='monogram'&&/^decoration(?:_[23])?_/.test(p.name)?(p.note?.includes(' | ')?p.note.split(' | ')[lang==='ar'?1:0]:titleCase(p.name)):model==='calligraphy_name'&&t['calligraphy_'+p.name]?t['calligraphy_'+p.name]:['lab_sweep','lab_illusion','lab_crazy'].includes(model)&&p.name==='font_name'?(lang==='ar'?'الخط الإنجليزي':'English font'):model==='lab_crazy'&&p.name==='base_color'?(lang==='ar'?'لون الجسم':'Body color'):model==='lab_crazy'&&p.name==='relief_height'?(lang==='ar'?'سماكة الجسم':'Body thickness'):model==='lab_illusion'&&p.name==='width'?(lang==='ar'?'أقصى عرض':'Maximum width'):model==='lab_illusion'&&p.name==='frame_width'?(lang==='ar'?'هامش القاعدة':'Base margin'):model==='lab_illusion'&&p.name==='depth'?(lang==='ar'?'عمق القاعدة':'Base depth'):model.startsWith('lab_')&&p.name==='text_color'?(lang==='ar'?'لون النص والتفاصيل':'Text and details color'):model.startsWith('lab_')&&p.name==='accent_color'?(lang==='ar'?'لون الزخارف الثاني':'Second accent color'):(t[p.name]||titleCase(p.name));
function Control({p,value,change,t,lang,model,params={}}){
  const label=paramLabel(p,t,lang,model);
  if(model==='monogram'&&p.name==='initial_letter')return <input dir="ltr" lang="en" aria-label={label} maxLength={1} autoCapitalize="characters" value={value} onChange={e=>change(e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,1))}/>;
  if(p.name==='family_members')return <div className="lab-family-editor"><textarea dir="auto" aria-label={label} rows={7} maxLength={1000} value={value} onChange={e=>change(e.target.value)}/><small>{lang==='ar'?'كل سطر: الاسم | اسم الوالد. اكتب اسم الجذر وحده. حتى 18 فردًا؛ استخدم أسماء مميزة.':'One line: name | parent. Root name alone. Up to 18 unique names.'}</small></div>;
  if(model==='lab_illusion'&&['label','second_text'].includes(p.name))return <input dir="ltr" lang="en" aria-label={label} maxLength={65} value={value} onChange={e=>change(normalizeIllusionName(e.target.value))}/>;
  if(model==='puffy_names'&&p.name==='label')return <input dir="auto" aria-label={label} maxLength={48} value={value} onChange={e=>change(e.target.value)}/>;
  if(model==='lab_crazy'&&p.name==='label')return <input dir="auto" aria-label={label} maxLength={65} value={value} onChange={e=>change(e.target.value)}/>;
  if(p.name==='secret_word')return <input dir="auto" type="text" aria-label={label} value={value} onChange={e=>change(normalizeSecret(e.target.value))} maxLength={6} aria-invalid={String(value).length<3}/>;
  if(p.name==='petal_messages')return <div className="lab-family-editor"><textarea dir="auto" aria-label={label} rows={2} maxLength={390} value={value} onChange={e=>change(e.target.value)}/><small>{lang==='ar'?'ست عبارات مفصولة بالرمز |':'Six messages separated by |'}</small></div>;
  if(p.name==='short_letters'||p.name==='short_digits'){
    const letters=p.name==='short_letters',normalize=letters?normalizeAddressLetters:normalizeAddressDigits;
    return <input type="text" dir="ltr" autoComplete="off" autoCapitalize={letters?'characters':'off'} inputMode={letters?'text':'numeric'} aria-label={label} aria-invalid={String(value).length!==4} maxLength={4} value={value} placeholder={letters?'ABCD':'1234'} onChange={e=>change(normalize(e.target.value))}/>;
  }
  if(['plate_serial','region_number','emirate_code'].includes(p.name)){
    const code=p.name==='emirate_code',max=p.name==='plate_serial'?serialLimit(model):2;
    return <input type="text" dir="ltr" autoComplete="off" autoCapitalize={code?'characters':'off'} inputMode={code?'text':'numeric'} aria-label={label} aria-invalid={!String(value).length} maxLength={max} value={value} onChange={e=>change(code?normalizePlateCode(e.target.value):normalizePlateNumbers(e.target.value,max))}/>;
  }
  if(p.type==='boolean')return <button className={'switch '+(value?'checked':'')} type="button" role="switch" aria-checked={!!value} aria-label={label} onClick={()=>change(!value)}><span/></button>;
  if(p.name==='wifi_password')return <input type="password" autoComplete="off" aria-label={label} value={value} onChange={e=>change(e.target.value)}/>;
  if(p.type==='select'&&/font/i.test(p.name))return <FontPicker label={label} param={p} value={value} onChange={change} lang={lang} params={params}/>;
  if(p.type==='select')return <select aria-label={label} value={String(value)} onChange={e=>change(p.options.find(x=>String(x.value)===e.target.value)?.value)}>{p.options.map(o=><option key={String(o.value)} value={String(o.value)}>{(['crazy_icon','sweep_icon','sweep_direction','sweep_style','side_icon','crazy_style','part_to_generate','sweep_color_mode'].includes(p.name)?localized(o.label,lang):p.name==='egypt_category'?t['egyptCategory_'+o.value]:(model==='calligraphy_name'&&['display_mode','secondary_fit'].includes(p.name)?t['calligraphy_'+o.value]:t[o.value]))||localized(o.label,lang)}</option>)}</select>;
  if(p.type==='color')return <label className="color-field" title={label}><input aria-label={label} type="color" value={value} onChange={e=>change(e.target.value)}/><span dir="ltr">{value.toUpperCase()}</span></label>;
  if(p.type==='range')return <div className="range-line"><input aria-label={label} type="range" min={p.min} max={p.max} step={p.step} value={value} onChange={e=>change(+e.target.value)} style={{'--fill':((value-p.min)/(p.max-p.min)*100)+'%'}}/><input aria-label={label+' '+t.range} className="number" type="number" min={p.min} max={p.max} step={p.step} value={value} onChange={e=>{if(e.target.value!=='')change(clamp(+e.target.value,p.min,p.max));}}/>{(/(?:width|height|depth|diameter|thickness|radius|rise|clearance|length|slot|wall|size|hole)$/.test(p.name)&&!['grid_height','grid_x','grid_y'].includes(p.name)&&!(model==='calligraphy_name'&&['secondary_width','secondary_height'].includes(p.name)))&&<span className="unit">mm</span>}</div>;
  if(p.type==='number')return <input className="number wide" type="number" aria-label={label} value={value} onChange={e=>{if(e.target.value!=='')change(+e.target.value)}}/>;
  return <input type="text" dir="auto" aria-label={label} value={value} maxLength={1000} onChange={e=>change(e.target.value)}/>;
}
export default function App({initialProjectsOpen=false}={}){
  const [projectsOpen,setProjectsOpen]=useState(initialProjectsOpen),[workshopVersion,setWorkshopVersion]=useState(0),[restoredSplit,setRestoredSplit]=useState(null),[studioSession,setStudioSession]=useState(0);
  const [studioPhoto,setStudioPhoto]=useState(null),[sideTab,setSideTab]=useState('customize'),[workshopSeed,setWorkshopSeed]=useState(null);
  const [lang,setLang]=useState(()=>{try{return localStorage.getItem('formforge-lang')==='ar'?'ar':'en'}catch{return 'en'}});
  const t=dict[lang];
  const [page,setPage]=useState(()=>modelFromHash()?'studio':outsidePage());
  const [model,setModel]=useState(()=>modelFromHash()||'keychain'),[source,setSource]=useState(()=>samples[modelFromHash()||'keychain']||''),[params,setParams]=useState(initialParams);
  const selected=catalog.find(m=>m.id===model),isReadyModel=selected?.type==='ready',isLab=LAB_IDS.includes(model);
  const modelFamily=familyFor(model),visualStyles=stylesFor(model);
  const familyDrafts=useRef({}),pendingVariant=useRef(null);
  const [printer,setPrinter]=useState(()=>readStorage('dahlan-printer','a1')),[customBed,setCustomBed]=useState(()=>{const v=readStorage('dahlan-custom-bed',[220,220,250]);return Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&n>=20&&n<=2000)?v:[220,220,250]});
  const bed=useMemo(()=>dimensionsFor(printer,customBed),[printer,customBed]);
  const [collapsed,setCollapsed]=useState({}),[mode,setMode]=useState('auto'),[autoRender,setAutoRender]=useState(true),[status,setStatus]=useState('waiting'),[log,setLog]=useState([]),[err,setErr]=useState(''),[progress,setProgress]=useState(''),[exact,setExact]=useState(null),[renderKey,setRenderKey]=useState(''),[busy,setBusy]=useState(false),[toast,setToast]=useState(''),[showLog,setShowLog]=useState(false);
  const [printMode,setPrintMode]=useState(()=>initialSettings().printMode),[assemblyGap,setAssemblyGap]=useState(()=>initialSettings().fitClearance);
  const [copies,setCopies]=useState(()=>initialSettings().copies),[batchNames,setBatchNames]=useState(()=>initialSettings().names);
  const [previewMode,setPreviewMode]=useState(()=>defaultPreviewMode(model,params)),[bedIndex,setBedIndex]=useState(-1),[measure,setMeasure]=useState(false),[showBedDimensions,setShowBedDimensions]=useState(true);
  const [splitResult,setSplitResult]=useState(null),[splitBusy,setSplitBusy]=useState(false),[splitError,setSplitError]=useState(''),[joinClearance,setJoinClearance]=useState(.25),[imageBusy,setImageBusy]=useState(false);
  const splitWorker=useRef(null),splitTimer=useRef(null);
  const [monogramDrag,setMonogramDrag]=useState(true),[monogramSelected,setMonogramSelected]=useState('Arabic_Name'),[calligraphyEditing,setCalligraphyEditing]=useState(false),[calligraphySelected,setCalligraphySelected]=useState('part_1'),[sweepEditing,setSweepEditing]=useState(false),[sweepSelected,setSweepSelected]=useState('sweep_line_1'),[illusionEditing,setIllusionEditing]=useState(false),[illusionSelected,setIllusionSelected]=useState(null);
  const [focusView,setFocusView]=useState(false),[showParts,setShowParts]=useState(false);
  const [wire,setWire]=useState(false),[rotate,setRotate]=useState(false),[reset,setReset]=useState(0),[view,setView]=useState({}),[dims,setDims]=useState(null),[colorsOverride,setColorsOverride]=useState(()=>initialSettings().colors),[visibility,setVisibility]=useState({}),[webglFail,setWebglFail]=useState(false);
  const job=useRef(null),timer=useRef(null),exportJob=useRef(null),toastTimer=useRef(null);
  const parsed=useMemo(()=>parseCustomizer(source).map(p=>expandFontParameter(p,model==='lab_illusion')),[source,model]);
  const parts=useMemo(()=>partsOf(source),[source]);
  const alternate=isAlternateAssembly(params.export_part);
  const customMonogram=model==='monogram'&&source===samples[model];
  const monogramSlots=activeOrnaments(params);
  const renderParts=model==='lab_crazy'&&params.fusion_color_mode==='single'?['unified']:model==='puffy_names'&&source===samples[model]&&params.color_mode!=='Two'?['unified']:model==='business_station'&&source===samples[model]?businessParts(params):customMonogram?['English_Initial','Arabic_Name',...monogramSlots.map(i=>'Decor_'+i)]:model==='calligraphy_name'&&(!params.show_second_name||!params.sub_text?.trim())?['part_1']:model==='lab_sweep'&&params.part_to_generate==='text_caps'?['caps']:model==='lab_illusion'?['base','sculpture',...(params.illusion_separate_symbols&&illusionHasDecor(params)?['symbols']:[])]:model==='monogram'&&alternate?['SnapFit_Initial','SnapFit_Name']:parts.length&&!alternate?parts:['unified'];
  const partLabel=part=>model==='lab_crazy'&&['body','face'].includes(part)?(part==='body'?(lang==='ar'?'الجسم المندمج':'Fused body'):(lang==='ar'?'الوجه البارز':'Raised face')):model==='puffy_names'&&part==='part_1'?(lang==='ar'?'الخلفية':'Backing'):model==='puffy_names'&&part==='part_2'?(lang==='ar'?'الحروف':'Lettering'):model==='business_station'&&part==='Card'?(lang==='ar'?'بطاقة المتجر':'Counter card'):model==='business_station'&&part==='part_1'?(lang==='ar'?'القاعدة':'Stand base'):model==='business_station'&&part==='part_2'?(lang==='ar'?'نص ورمز البطاقة':'Card text & QR'):model==='business_station'&&/^(Badge|Logo)_\d+$/.test(part)?(lang==='ar'?(part.startsWith('Badge')?'غطاء الشارة ':'شعار الشارة '):(part.startsWith('Badge')?'Badge cap ':'Badge logo '))+part.split('_')[1]:model==='monogram'&&/^Decor_\d+$/.test(part)?(lang==='ar'?'الزينة ':'Decoration ')+part.split('_').at(-1):model==='monogram'&&['English_Initial','SnapFit_Initial'].includes(part)?(lang==='ar'?'الحرف الكبير':'Main letter'):model==='monogram'&&['Arabic_Name','SnapFit_Name'].includes(part)?(lang==='ar'?'الاسم الكامل':'Full name'):model==='calligraphy_name'&&['part_1','part_2'].includes(part)?t['calligraphy_'+part]:part==='part_4'&&model==='uae_plate'?t.regionalSecondaryPart:part==='part_3'&&(model==='egypt_plate'||isRegionalPlate(model))?(isRegionalPlate(model)?t.regionalAccentPart:t.egyptStripPart):part==='part_2'&&['electronics','silica'].includes(model)?t.lid:t[part]||localized(parsed.find(p=>p.name==='export_part')?.options?.find(o=>o.value===part)?.label||titleCase(part),lang);
  const sections=useMemo(()=>parsed.filter(p=>!p.hidden&&(model!=='puffy_names'||(p.name!=='surface'&&(p.name!=='height'||!params.auto_height)&&(p.name!=='text_color'||params.color_mode==='Two')&&(p.name!=='bridge_width'||params.join_mode!=='Individual')))&&(model!=='lab_crazy'||(p.name!=='fusion_style'&&(!['fusion_loop_side','fusion_loop_hole','fusion_loop_wall'].includes(p.name)||params.fusion_use==='keychain')&&(!['fusion_icon_side','fusion_icon_scale','fusion_icon_tilt','fusion_icon_y','fusion_icon_gap'].includes(p.name)||params.crazy_icon!=='none')&&(p.name!=='face_color'||params.fusion_color_mode==='two')&&(p.name!=='font_name'||!hasArabic(params.label||'')||/[A-Za-z0-9]/.test(params.label||''))&&(p.name!=='arabic_font'||hasArabic(params.label||''))))&&(model!=='business_station'||badgeVisible(p.name,params))&&!(model==='monogram'&&(['frame_style','frame_fit_scale','frame_border_width'].includes(p.name)||(p.name==='name_outline'&&!params.show_name_backing)||([1,2,3].some(i=>{const k=i===1?'decoration':'decoration_'+i;return ['size','x','y','rotation'].some(s=>p.name===k+'_'+s)&&(params[k+'_type']||'None')==='None';}))||(p.name==='english_font'&&(params.name_language==='Arabic'||(params.name_language!=='English'&&hasArabic(params.arabic_name||''))))||(p.name==='arabic_font'&&(params.name_language==='English'||(params.name_language!=='Arabic'&&!hasArabic(params.arabic_name||''))))))&&(model!=='calligraphy_name'||((params.display_mode==='stand'?!['height','base_thickness'].includes(p.name):!['stand_height','stand_thickness','auto_balance','foot_contact_width'].includes(p.name))))&&(model!=='calligraphy_name'||params.show_second_name||!['sub_text','secondary_font','text_height','secondary_width','secondary_height','secondary_x','secondary_y','secondary_tilt','secondary_boldness','secondary_fit','support_margin','text_color','secondary_edit_x','secondary_edit_y','secondary_edit_tilt','secondary_edit_scale'].includes(p.name))&&(model!=='lab_sweep'||(sweepColorControlVisible(p.name,params)&&sweepVisible(p.name,params)))&&!(model==='national_address'&&p.name==='address_style')&&(
      model!=='qr_sign'||(!['qr_text','wifi_ssid','wifi_password','wifi_security','contact_name','contact_phone'].includes(p.name)
      ||(params.qr_type==='link'&&p.name==='qr_text')||(params.qr_type==='wifi'&&p.name.startsWith('wifi_'))||(params.qr_type==='contact'&&p.name.startsWith('contact_')))
    )&&(model!=='battery'||p.name!=='custom_diameter'||params.battery_type==='custom')&&(model!=='egypt_plate'||(
       (p.name!=='custom_width_mm'||params.size_preset==='Custom')&&
       (p.name!=='keychain_hole_d'||params.keychain_mode!=='None')&&
       (!/^letter_[123]$/.test(p.name)||Number(p.name.slice(-1))<=params.letters_count)&&
       (!/^digit_[1234]$/.test(p.name)||Number(p.name.slice(-1))<=params.digits_count)
    ))&&(!isRegionalPlate(model)||(
       (p.name!=='custom_width_mm'||params.size_preset==='Custom')&&
       (p.name!=='keychain_hole_d'||params.keychain_mode!=='None')&&
       (model!=='qatar_plate'||p.name!=='qatar_series'||params.qatar_style==='Modern')&&
       (model!=='uae_plate'||((p.name!=='emirate_code'||params.emirate!=='AbuDhabi')&&
        (!['region_number','plate_format'].includes(p.name)||params.emirate==='AbuDhabi')))
    ))).map(p=>p.name==='export_part'?{...p,options:p.options.filter(o=>/^all$/i.test(o.value)||isAlternateAssembly(o.value))}:p).reduce((o,p)=>(o[p.section]??=[],o[p.section].push(p),o),{}),[parsed,model,params.auto_height,params.color_mode,params.join_mode,params.qr_type,params.battery_type,params.size_preset,params.keychain_mode,params.letters_count,params.digits_count,params.qatar_style,params.emirate,params.part_to_generate,params.sweep_color_mode,params.show_second_name,params.display_mode,params.show_name_backing,params.decoration_type,params.decoration_2_type,params.decoration_3_type,params.name_language,params.arabic_name,['business_station','lab_sweep','lab_crazy'].includes(model)?params:null]);
  const coreNames=new Set(['surface','join_mode','auto_height','color_mode','layout','cup_diameter','tamper_diameter','columns','rows','switch_size','key_pitch','tag_diameter','tag_depth','recess_depth','mouth_percent','ribs','wave_depth','twist','pin_diameter','clearance','hook_length','catch_tray','join_backing','drain','initial_letter','arabic_name','name_language','initial_font','arabic_font','english_font','initial_size','name_width_percent','name_offset_x','name_offset_y','name_tilt_angle','show_name_backing','name_outline','decoration_type','decoration_2_type','decoration_3_type','main_name','sub_text','show_second_name','label','second_text','text','name','name_text','font_name','font_size','width','height','depth','length','diameter','outer_width','outer_length','stand_height','stand_thickness','base_thickness','short_letters','short_digits','plate_serial','letter_1','letter_2','letter_3','digit_1','digit_2','digit_3','digit_4','qr_type','qr_text','wifi_ssid','wifi_password','contact_name','contact_phone','family_members','secret_word','text_size','raised_height','custom_width_mm','size_preset']);
  const allControls=Object.values(sections).flat();
  const customSweep=model==='lab_sweep'&&source===samples[model];
  const customIllusion=model==='lab_illusion'&&source===samples[model];
  const steppedEditor=!customMonogram&&!customSweep&&!customIllusion&&!isReadyModel&&(!isLab||model==='lab_crazy');
  const basicControls=allControls.filter(p=>coreNames.has(p.name)||p.type==='color'||p.section==='Text').sort((a,b)=>Number(a.type==='color')-Number(b.type==='color'));
  const advancedSections=Object.fromEntries(Object.entries(sections).map(([sec,ps])=>[sec,ps.filter(p=>!basicControls.includes(p))]).filter(([,ps])=>ps.length));
  const basicFields=basicControls.filter(p=>p.type!=='color').sort((a,b)=>Number(!['Text'].includes(a.section)&&!['main_name','sub_text','label','name','show_second_name','second_text'].includes(a.name))-Number(!['Text'].includes(b.section)&&!['main_name','sub_text','label','name','show_second_name','second_text'].includes(b.name))),basicColors=basicControls.filter(p=>p.type==='color');
  const renderField=p=><div className={'param '+(p.type==='range'?'range-param':'')+(['main_name','sub_text','arabic_name','label','second_text'].includes(p.name)?' name-text-field':'')+(p.name==='smart_name_position'?' smart-name-setting':'')} key={p.name}><div className="param-label"><label>{paramLabel(p,t,lang,model)}</label>{p.name==='terms_agreement'&&<small title={t.decorativeTerms}>{t.decorativeTerms}</small>}</div><Control params={params} p={p} value={(model==='lab_crazy'?fusionEffectiveParams(params):params)[p.name]??p.value} change={v=>{change(p.name,v);if(p.type==='color'&&model!=='lab_sweep')setColorsOverride({});}} t={t} lang={lang} model={model}/>{model==='lab_crazy'&&p.name==='fusion_font_mode'&&<small className="param-note">{lang==='ar'?'اختيار التصميم يطبق خطه تلقائيًا. تغيير الخط يدويًا يفعّل الخط المخصص.':'Each style selects its own font. Picking another font enables custom mode.'}</small>}{model==='puffy_names'&&p.name==='join_mode'&&<small className="param-note">{lang==='ar'?'الربط الذكي يضيف وصلات منخفضة خلف الاسم. الوضع المستقل يحافظ على تشكيل العربي ولا يفصل الحروف المتصلة بطبيعتها.':'Smart mode uses low rear links. Independent mode retains natural Arabic shaping and does not force joined glyphs apart.'}</small>}{model==='puffy_names'&&p.name==='color_mode'&&<small className="param-note">{lang==='ar'?'لونان للطباعة على AMS/CFS أو على سريرين؛ عند الفصل تثبت الحروف على الخلفية بالغراء.':'Two colors for AMS/CFS or separate beds; glue the letters to the backing after separate printing.'}</small>}{model==='puffy_names'&&p.name==='inflation'&&<small className="param-note">{lang==='ar'?'الانتفاخ يحافظ على نسب الاسم؛ راجع الفتحات الصغيرة في المعاينة.':'Inflation preserves the name proportions; inspect small openings in the preview.'}</small>}{model==='monogram'&&p.name==='initial_letter'&&<small className="param-note">{lang==='ar'?'حرف إنجليزي واحد فقط (A–Z).':'One English letter only (A–Z).'}</small>}{model==='monogram'&&p.name==='show_name_backing'&&<small className="param-note">{lang==='ar'?'يمكن إلغاء الخلفية. تأكد من اتصال حروف الاسم والزينة بالمجسم قبل الطباعة.':'Optional contour backing. Check that the name and ornaments touch the main body before printing.'}</small>}</div>;
  const colorFields=parsed.filter(p=>p.type==='color').map(p=>p.name);
  const colorMap=useMemo(()=>model==='lab_sweep'?sweepPartColors(params):Object.fromEntries(renderParts.map((part,i)=>[part,colorsOverride[part]||(model==='lab_illusion'&&part==='symbols'?params.illusion_symbol_color:null)||(model==='monogram'&&/^Decor_\d+$/.test(part)?colorsOverride.Arabic_Name||colorsOverride.SnapFit_Name||params.text_color||'#F8F9FA':null)||params[part+'_color']||(part==='body'?params.base_color:part==='decor'?params.text_color:part==='art'?params.text_color:null)||(part==='part_4'&&model==='uae_plate'?params.secondary_color:null)||(part==='part_3'?(isRegionalPlate(model)?params.accent_color:model==='egypt_plate'?params.strip_color:null):null)||params[i===0?'base_color':['bin','gridfinity'].includes(model)?'rim_color':'text_color']||params[colorFields[i]]||({White_Base:'#f1f1ef',Black_Details:'#202124',Strip_Color:({Public_Transport:'#F4C430',Commercial:'#2374cc',Temporary:'#9ca3af',Diplomatic:'#16803d'})[params.plate_category]||'#f1f1ef',Emblem_Color:params.absher_logo==='Palm_Swords_Black'?'#202124':'#006C35'})[part]||(model==='parking'&&part==='Raised_Text'?'#FFD166':model==='stencil'?'#b99173':null)||defaultColors[part]||['#ff5500','#eff1e6','#3b82f6','#8b5cf6'][i%4]])),[params,model,source,colorsOverride]);
  const nameField=batchField(model);
  const fitEnabled=printMode==='separate'&&fittedModels.has(model)&&source===samples[model]&&(model!=='lab_sweep'||(params.part_to_generate!=='text_caps'&&new Set(Object.values(colorMap).map(c=>c.toLowerCase())).size>1));
  const labInlay=['lab_heritage','lab_voice','lab_map'].includes(model);
  // Sweep color settings change materials only; do not rebuild the geometry just to recolor it.
  const geometryParams=model==='lab_crazy'?Object.fromEntries(Object.entries(params).filter(([key])=>!key.endsWith('_color'))):model==='lab_illusion'?Object.fromEntries(Object.entries(params).filter(([key])=>!key.endsWith('_locked')&&!key.endsWith('_color'))):model==='monogram'?Object.fromEntries(Object.entries(params).filter(([key])=>!key.endsWith('_locked'))):model==='lab_sweep'?Object.fromEntries(Object.entries(params).filter(([key])=>!sweepColorKeys.includes(key)&&!key.endsWith('_locked'))):model==='puffy_names'?Object.fromEntries(Object.entries(params).filter(([key])=>!['base_color','text_color'].includes(key))):params;
  const currentKey=JSON.stringify([model,source,geometryParams,mode,batchNames,fitEnabled,fitEnabled?assemblyGap:null,labInlay?printMode:null]);
  const currentExact=renderKey===currentKey?exact:null;
  const captureRef=useRef(null);
  const lastPreview=useRef(null);if(currentExact)lastPreview.current={model,source,meshes:currentExact};
  const retainedPreview=lastPreview.current?.model===model&&lastPreview.current?.source===source?lastPreview.current.meshes:null;
  const assembledExact=useMemo(()=>assemblyPreview(model,params,currentExact),[model,params,currentExact]);
  const originalDims=useMemo(()=>assembledExact?meshDimensions(assembledExact):dims,[assembledExact,dims]);
  const multiColor=(model!=='puffy_names'||params.color_mode==='Two')&&(currentExact?new Set(currentExact.map(m=>m.part)).size:renderParts.length)>1&&(model!=='lab_sweep'||new Set(Object.values(colorMap).map(c=>c.toLowerCase())).size>1);
  const effectivePrintMode=multiColor?printMode:'ams';
  const basePlan=useMemo(()=>currentExact?makePrintPlan(model,params,currentExact,{mode:effectivePrintMode,colors:colorMap,bed,copies:batchNames.length?1:copies}):[],[model,params,currentExact,effectivePrintMode,colorMap,bed,copies,batchNames]);
  const printPlan=splitResult?.base===basePlan?splitResult.groups:basePlan;
  const effectivePreview=(batchNames.length||copies>1||splitResult?.base===basePlan)?'beds':previewMode;
  const platePreview=useMemo(()=>effectivePreview==='beds'?bedPreview(printPlan,bed,bedIndex):null,[effectivePreview,printPlan,bed,bedIndex]);
  const basePreview=effectivePreview==='beds'?platePreview?.meshes||null:assembledExact||retainedPreview;
  const calligraphyEditActive=model==='calligraphy_name'&&calligraphyEditing&&effectivePreview==='assembled';
  const sweepEditActive=customSweep&&sweepEditing&&effectivePreview==='assembled';
  const illusionEditActive=customIllusion&&illusionEditing&&effectivePreview==='assembled';
  const illusionParts=customIllusion?illusionDecorations(params).map(d=>'illusion_decor_'+d.slot):[];
  const illusionProfile=useSweepProfiles(illusionEditActive,source,params,customIllusion?JSON.stringify(geometryParams):'');
  const canEditIllusion=illusionEditActive&&illusionProfile.ready&&!measure&&!webglFail;
  const editIllusion=(part,patch)=>{setRestoredSplit(null);setParams(p=>({...p,...illusionGesture(p,part,patch)}));};
  const enterIllusionEdit=part=>{setIllusionSelected(part);setIllusionEditing(true);setPreviewMode('assembled');setBedIndex(-1);setMeasure(false);setRotate(false);setView({type:'top'});};
  const sweepParts=sweepActiveParts(params);
  const sweepProfileKey=customSweep?JSON.stringify(geometryParams):'';
  const sweepProfile=useSweepProfiles(sweepEditActive,source,params,sweepProfileKey);
  const canEditSweep=sweepEditActive&&sweepProfile.ready&&!measure&&!webglFail;
  const editSweepPart=(part,change)=>{setRestoredSplit(null);setParams(p=>({...p,...sweepEditPatch(p,part,change)}));};
  const enterSweepEdit=(part)=>{setSweepSelected(part||sweepParts[0]||null);setSweepEditing(true);setPreviewMode('assembled');setBedIndex(-1);setMeasure(false);setRotate(false);setView({type:'top'});};
  const sweepReport=useMemo(()=>customSweep?sweepQuality(currentExact,params):null,[customSweep,currentExact,params.thickness,params.sweep_style,params.part_to_generate]);
  const previewExact=useMemo(()=>illusionEditActive?illusionProfile.meshes:sweepEditActive?sweepProfile.meshes:calligraphyEditActive?calligraphyEditPreview(params,basePreview):basePreview,[illusionEditActive,illusionProfile.meshes,sweepEditActive,sweepProfile.meshes,calligraphyEditActive,params.display_mode,basePreview]);
  const canEditCalligraphy=calligraphyEditActive&&!!currentExact&&!webglFail&&!measure;
  const calligraphyReport=useMemo(()=>model==='calligraphy_name'?inspectCalligraphy(currentExact,params):null,[model,currentExact,params.display_mode]);
  const editCalligraphyPart=(part,change)=>{setRestoredSplit(null);setParams(p=>({...p,...calligraphyEditPatch(p,part,change)}));};
  const enterCalligraphyEdit=(part='part_1')=>{setCalligraphySelected(part);setCalligraphyEditing(true);setMeasure(false);setRotate(false);setPreviewMode('assembled');setBedIndex(-1);setView({type:'top'});};
  const canDragMonogram=model==='monogram'&&source===samples[model]&&!!currentExact&&effectivePreview==='assembled'&&!alternate&&!webglFail;
  const moveMonogramPart=(part,dx,dy)=>{if(monogramLocked(params,part))return;const slot=ornamentId(part);const prefix=part==='Arabic_Name'?'name_offset':slot?ornamentPrefix(slot):null;if(!prefix)return;setRestoredSplit(null);setParams(p=>({...p,[prefix+'_x']:clamp(Math.round((Number(p[prefix+'_x']||0)+dx)*2)/2,-120,120),[prefix+'_y']:clamp(Math.round((Number(p[prefix+'_y']||0)+dy)*2)/2,-120,120)}));};
  const selectedMonogramPart=renderParts.includes(monogramSelected)?monogramSelected:null;
  const transformMonogramPart=(part,{ratio,delta})=>{
    const slot=ornamentId(part);if(monogramLocked(params,part)||part!=='Arabic_Name'&&!slot)return;
    setRestoredSplit(null);
    setParams(p=>{
      const prefix=slot?ornamentPrefix(slot):null;
      if(Number.isFinite(delta)){const key=prefix?prefix+'_rotation':'name_tilt_angle';return {...p,[key]:rotationAngle(p[key],delta)};}
      if(Number.isFinite(ratio)){const key=prefix?prefix+'_size':'name_drag_scale';return {...p,[key]:prefix?ornamentSize(p[key],ratio):nameScale(p[key],ratio)};}
      return p;
    });
  };
  const monoQuality=useMemo(()=>customMonogram&&currentExact&&!batchNames.length?monogramQuality(currentExact,params):null,[customMonogram,currentExact,params.hanging_loop,batchNames.length]);
  const [monoWarnings,setMonoWarnings]=useState(true);
  const previewColors=illusionEditActive?{illusion_name_profiles:colorMap.sculpture,...Object.fromEntries(illusionParts.map(p=>[p,params.illusion_separate_symbols?params.illusion_symbol_color:colorMap.sculpture]))}:sweepEditActive?{sweep_profile_base:colorMap.base||'#40322D',...Object.fromEntries(sweepParts.map(p=>[p,colorMap.caps||colorMap.lettering||'#E5AD78']))}:customMonogram&&monoWarnings&&effectivePreview==='assembled'&&monoQuality?{...colorMap,...Object.fromEntries(Object.keys(monoQuality.warnings).map(k=>[k,'#e34c4c']))}:colorMap;
  const batchProject=batchNames.length>0||copies>1||splitResult?.base===basePlan;
  const transferNeedsBed=(batchProject||effectivePrintMode==='separate')&&printPlan.length>1&&bedIndex<0;
  const displayDims=effectivePreview==='beds'&&printPlan.length?(bedIndex<0?bed:meshDimensions(printPlan[Math.min(bedIndex,printPlan.length-1)])):originalDims;
  const onBed=currentExact?printPlan.length>0&&printPlan.every(g=>meshDimensions(g).every((n,i)=>n<=bed[i]+.01)):displayDims?fitsBed(displayDims,bed):null;
  const printPlateCount=printPlan.length;
  const latest=useRef(currentKey);latest.current=currentKey;
  const labValid=(()=>{try{if(model==='lab_cryptex')return normalizeSecret(params.secret_word).length>=3;if(model==='lab_family')familyNodes(params.family_members);return true;}catch{return false;}})();
  const addressValid=(!['puffy_names','lab_crazy'].includes(model)||!!params.label?.trim())&&(model!=='calligraphy_name'||!!params.main_name?.trim())&&(model!=='lab_sweep'||sweepParts.some(p=>p.startsWith('sweep_line_')))&&labValid&&validShortAddress(params)&&validRegionalPlate(model,params);
  const ready=addressValid&&renderKey===currentKey&&status==='ready'&&!!exact;
  const previewKind=['keychain','bin'].includes(model)&&source===samples[model]?model:'custom';
  const totalTriangles=previewExact?.reduce((n,m)=>n+new DataView(m.buffer).getUint32(80,true),0)||0;
  const toastMessage=(msg)=>{setToast(msg);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),4200);};
  useEffect(()=>{if(webglFail&&previewMode==='exploded')setPreviewMode('assembled')},[webglFail,previewMode]);
  useEffect(()=>{document.title=(page==='studio'?(displayTitle(selected,lang)||'Model'):page==='tools'?(lang==='ar'?'أدوات الطباعة ثلاثية الأبعاد':'3D Print Tools'):(lang==='ar'?'مكتبة التصاميم':'Model Library'))+' | MeshMakery';document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';try{localStorage.setItem('formforge-lang',lang)}catch{}},[lang,page,model]);
  useEffect(()=>{localStorage.setItem('dahlan-printer',JSON.stringify(printer));localStorage.setItem('dahlan-custom-bed',JSON.stringify(customBed));},[printer,customBed]);
  useEffect(()=>{const route=()=>{const next=routeFromHash();if(next){const pending=pendingVariant.current;pendingVariant.current=null;changeModel(next.id,next.preset,pending?.id===next.id?pending.settings:next.settings);if(pending?.project){setRestoredSplit(pending.project.split||null);setJoinClearance(pending.project.joinClearance??.25)}setStudioSession(n=>n+1);setPage('studio');}else setPage(outsidePage());window.scrollTo(0,0);};window.addEventListener('hashchange',route);return()=>window.removeEventListener('hashchange',route);},[]);
  useEffect(()=>{if(page==='studio'){try{localStorage.setItem('dahlan-recent-models',JSON.stringify(recentModels(readList('dahlan-recent-models'),model)))}catch{}}},[page,model]);
  function stopJob(ref){const old=ref.current;if(old){ref.current=null;old.worker.terminate();clearTimeout(old.timeout);old.reject?.(new Error('cancelled'));}}
  function run(ref,list,onProgress,skipPreset=false){
    stopJob(ref);
    // The exact default STL loads directly, before WASM or any font fetch.
    const preset=!skipPreset&&model==='puffy_names'&&source===samples[model]&&puffyPresetFor(source,params,list,ref===job?batchNames:[]);
    if(preset){
      const controller=new AbortController();
      return new Promise((resolve,reject)=>{
        const id={worker:{terminate:()=>controller.abort()},reject};ref.current=id;
        const fallback=()=>{if(ref.current!==id)return;ref.current=null;clearTimeout(id.timeout);controller.abort();run(ref,list,onProgress,true).then(resolve,reject);};
        id.timeout=setTimeout(fallback,8000);
        fetch(new URL(import.meta.env.BASE_URL+preset,location.href),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Preset unavailable');return r.arrayBuffer();}).then(buffer=>{
          if(ref.current!==id)return;if(!validatePresetSTL(buffer))throw Error('Invalid preset STL');
          ref.current=null;clearTimeout(id.timeout);resolve([{part:'unified',buffer}]);
        }).catch(fallback);
      });
    }
    return new Promise((resolve,reject)=>{
      const worker=new Worker(new URL('./compile.worker.js',import.meta.url),{type:'module'});const id={worker,reject};ref.current=id;
      const finish=(fn,value)=>{if(ref.current!==id)return;ref.current=null;clearTimeout(id.timeout);worker.terminate();fn(value);};
      id.timeout=setTimeout(()=>finish(reject,new Error('Compilation timed out (180 seconds).')),180000);
      worker.onmessage=e=>{if(ref.current!==id)return;const data=e.data;if(data.type==='progress')onProgress?.(data.part);else if(data.type==='log')setLog(l=>[...l.slice(-399),data.message]);else if(data.type==='error')finish(reject,new Error(data.message));else if(data.type==='result')finish(resolve,data.meshes);};
      worker.onerror=e=>finish(reject,new Error(e.message||('Worker failed during '+(model==='lab_crazy'?'Creative Names geometry generation':'model generation')+'.')));
      worker.postMessage({source,params:labInlay&&printMode!=='separate'?{...params,assembly_clearance:0}:params,parts:list,mode:isLab?'native':mode,model,fit:{enabled:fitEnabled&&ref===job,clearance:assemblyGap},variants:ref===job&&nameField&&batchNames.length?batchNames.map(name=>({...params,[nameField]:name})):null,base:new URL(import.meta.env.BASE_URL,location.href).href});
    });
  }
  function render(){
    clearTimeout(timer.current);
    if(!addressValid){setStatus('invalid');return;}
    setStatus('loading');setErr('');setLog([]);setProgress('');
    const key=currentKey;
    run(job,renderParts,setProgress).then(meshes=>{if(key!==latest.current)return;setExact(meshes);setRenderKey(key);setStatus('ready');}).catch(e=>{if(e.message==='cancelled'||key!==latest.current)return;setStatus('error');setErr(e.message);});
  }
  useEffect(()=>{
    stopJob(job);clearTimeout(timer.current);setExact(null);setErr('');setStatus(autoRender?'waiting':'idle');
    if(page!=='studio')return;
    if(isReadyModel){
      const controller=new AbortController();
      setStatus('loading');
      fetch(new URL(import.meta.env.BASE_URL+selected.stl,location.href),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('STL unavailable');return r.arrayBuffer()}).then(buffer=>{
        if(controller.signal.aborted)return;
        const mesh=binarySTL(buffer).buffer;
        setExact([{part:'unified',buffer:mesh}]);setRenderKey(currentKey);setStatus('ready');
      }).catch(e=>{if(!controller.signal.aborted){setErr(e.message);setStatus('error');}});
      return()=>controller.abort();
    }
    if(!addressValid){setStatus('invalid');return;}
    if(autoRender)timer.current=setTimeout(render,model==='puffy_names'?250:500);
    return()=>{stopJob(job);clearTimeout(timer.current);};
  },[currentKey,autoRender,page]);
  useEffect(()=>()=>{stopJob(job);stopJob(exportJob);clearTimeout(toastTimer.current);},[]);
  function changeModel(next,preset,settings){
    if(!catalog.some(m=>m.id===next))return;
    const nextSource=samples[next]||'';
    const clean=cleanSettings(nextSource,settings||{});
    const nextParams={...(preset?applyAddressPreset(defaults(nextSource),preset.style):defaults(nextSource)),...(next==='lab_sweep'?migrateSweepParams(clean.params,clean.colors):clean.params)};
    setIllusionEditing(false);setIllusionSelected(null);setSweepEditing(false);setSweepSelected('sweep_line_1');setCalligraphyEditing(false);setCalligraphySelected('part_1');setMonogramSelected('Arabic_Name');setRestoredSplit(null);setSplitResult(null);setSideTab('customize');setFocusView(false);setShowParts(false);setModel(next);setSource(nextSource);setParams(nextParams);setColorsOverride(clean.colors);setBatchNames(clean.names);setCopies(clean.copies);setPrintMode(clean.printMode);setAssemblyGap(clean.fitClearance);setPreviewMode(defaultPreviewMode(next,nextParams));setBedIndex(-1);setVisibility({});setCollapsed({});setDims(null);setView({type:"iso"});setReset(n=>n+1);
  }
  async function makeSlicerFile(target){
    if(!ready||busy||splitBusy)throw Error(lang==='ar'?'انتظر اكتمال النموذج':'Finish generating the model first');
    if(!onBed||!printPlan.length)throw Error(lang==='ar'?'المجسم لا يناسب سرير الطباعة. عدّل المقاس أو قسّم المجسم أولًا.':'Model does not fit the print bed. Resize or split it first.');
    const key=currentKey;const result=await exportSlicerPackage({target,model,params,meshes:exact,colors:colorMap,bed,name:selected.en,partLabel,printMode:effectivePrintMode,groups:printPlan});
    if(key!==latest.current)throw Error(lang==='ar'?'تغير التصميم، أعد التصدير':'Design changed; export again');return result;
  }
  async function exportModel(multi){
    if(!ready||busy||splitBusy||(!multi&&batchProject))return;setBusy(true);setErr('');
    const key=currentKey,base=projectName(model).replace(/[^\p{L}\p{N}_-]/gu,'-');
    try{
      if(multi){const file=await exportThreeMF({model,params,meshes:exact,colors:colorMap,bed,name:selected.en,partLabel,printMode:effectivePrintMode,groups:printPlan});if(key!==latest.current)throw new Error('cancelled');download(file,base+(effectivePrintMode==='separate'?'-by-color':'')+'.3mf','model/3mf');}
      else if(LAB_MECHANICAL.has(model)){download(stlFromPrintPlan(printPlan,bed),base+'.stl','model/stl');}
      else{const unified=parts.length&&!(model==='puffy_names'&&params.color_mode!=='Two')?await run(exportJob,['unified'],setProgress):exact;if(key!==latest.current)throw new Error('cancelled');const file=model==='calligraphy_name'&&params.display_mode==='stand'?stlFromPrintPlan(makePrintPlan(model,params,unified,{mode:'ams',bed}),bed):binarySTL(unified[0].buffer,model==='lab_map'?mapExportCredits(params):'').buffer;download(file,base+'.stl','model/stl');}
      recordUsage('export',multi?'3mf':'stl');toastMessage(t.success);
    }catch(e){if(e.message!=='cancelled'){setErr(e.message);toastMessage(t.failed);setShowLog(true);}}
    finally{setBusy(false);}
  }
  async function transferToWorkshop(){
    if(!ready||busy||splitBusy||transferNeedsBed)return;
    setBusy(true);const key=currentKey;
    try{
      let meshes=batchProject||effectivePrintMode==='separate'?printPlan[Math.min(Math.max(0,bedIndex),printPlan.length-1)]:assembledExact;
      if(!batchProject&&effectivePrintMode!=='separate'&&parts.length&&!LAB_MECHANICAL.has(model)&&!(model==='puffy_names'&&params.color_mode!=='Two'))meshes=await run(exportJob,['unified'],setProgress);
      if(latest.current!==key||!meshes?.length)return;
      if(model==='calligraphy_name'&&params.display_mode==='stand'&&!batchProject&&effectivePrintMode!=='separate')meshes=makePrintPlan(model,params,meshes,{mode:'ams',bed}).flat();
      const triangles=meshes.reduce((n,m)=>n+new DataView(m.buffer).getUint32(80,true),0);
      if(triangles>2000000)throw Error(lang==='ar'?'المجسم أكبر من حد أدوات الطباعة (مليونا مثلث).':'Model exceeds the Print Tools limit of two million triangles.');
      const buffer=stlFromPrintPlan([meshes],bed);
      setWorkshopVersion(n=>n+1);setWorkshopSeed({buffer,name:(displayTitle(selected,lang)||model)+'.stl',triangles,size:buffer.byteLength,id:Date.now(),format:'binary',removed:0});openWorkshop();
    }catch(e){toastMessage(e.message||t.failed)}finally{setBusy(false)}
  }
  const change=(name,value)=>{setRestoredSplit(null);if(model==='calligraphy_name'&&name==='display_mode'){setCalligraphyEditing(false);}if(model==='calligraphy_name'&&name==='display_mode'&&value==='stand'){setPreviewMode('beds');setBedIndex(-1);}setParams(p=>model==='lab_crazy'&&['font_name','arabic_font'].includes(name)?{...fusionEffectiveParams(p),[name]:value,fusion_font_mode:'custom'}:model==='lab_crazy'&&name==='fusion_font_mode'?fusionEffectiveParams({...p,fusion_font_mode:value}):model==='business_station'&&/^badge_[123]_type$/.test(name)?{...p,...badgeTypePatch(+name.split('_')[1],value)}:name==='secret_word'?{...p,secret_word:value,wheel_turns:''}:name==='egypt_category'?{...p,[name]:value,strip_color:egyptPlateColors[value]||p.strip_color}:name==='battery_brand'?{...p,[name]:value,...({Makita:{rail_width:66,rail_length:70},DeWalt:{rail_width:62,rail_length:64},Milwaukee:{rail_width:68,rail_length:72}}[value]||{})}:name==='emirate'?{...p,[name]:value,accent_color:value==='AbuDhabi'?'#4C4C4E':'#0090D7',secondary_color:value==='AbuDhabi'?'#C32032':'#BA2C87'}:{...p,[name]:value});if(['egypt_category','emirate'].includes(name)||model==='business_station'&&/^badge_[123]_type$/.test(name))setColorsOverride({});};
  // In linked-color modes the preview chips update the same shared main color.
  const changeSweepColor=(part,value)=>setParams(p=>({...p,[sweepColorField(part,p)]:value}));
  const chooseAddressStyle=style=>{
    if(params.address_style===style||!findAddressPreset(style))return;
    setParams(p=>applyAddressPreset(p,style));setColorsOverride({});setVisibility({});
  };
  useEffect(()=>{if(splitWorker.current){splitWorker.current.terminate();splitWorker.current=null;}clearTimeout(splitTimer.current);setSplitBusy(false);setSplitResult(null);setSplitError('');setBedIndex(-1);},[basePlan,joinClearance]);
  const currentSettings=()=>({params,colors:colorsOverride,names:batchNames,copies,printMode,fitClearance:assemblyGap});
  const savedCut=splitResult?.base===basePlan?splitResult:null;
  const studioSnapshot=useMemo(()=>({model,settings:currentSettings(),printer,customBed,joinClearance,split:savedCut?Object.fromEntries(Object.entries(savedCut).filter(([key])=>key!=='base')):restoredSplit}),[model,params,colorsOverride,batchNames,copies,printMode,assemblyGap,printer,customBed,joinClearance,savedCut,restoredSplit]);
  function restoreSnapshot(s){
    const clean=cleanSettings(samples[s.model]||'',s.settings);
    setParams({...defaults(samples[s.model]||''),...(s.model==='lab_sweep'?migrateSweepParams(clean.params,clean.colors):clean.params)});setColorsOverride(clean.colors);setBatchNames(clean.names);setCopies(clean.copies);setPrintMode(clean.printMode);setAssemblyGap(clean.fitClearance);setPrinter(s.printer);setCustomBed(s.customBed);setJoinClearance(s.joinClearance??.25);setSplitResult(null);setRestoredSplit(s.split||null);
  }
  const studioHistory=useProjectHistory(studioSnapshot,model+':'+studioSession,restoreSnapshot,{enabled:page==='studio',valid:page==='studio'&&!splitBusy,kind:'studio',name:displayTitle(selected,lang)||model,compare:(a,b)=>a.model===b.model&&a.split?.groups===b.split?.groups&&JSON.stringify(a.settings)===JSON.stringify(b.settings)&&a.printer===b.printer&&JSON.stringify(a.customBed)===JSON.stringify(b.customBed)&&a.joinClearance===b.joinClearance});
  useEffect(()=>{
    if(page!=='studio'||(!customMonogram&&model!=='calligraphy_name'&&!customSweep&&!customIllusion))return;
    function shortcut(e){
      if(e.defaultPrevented||e.target?.closest?.('input,textarea,select,[contenteditable=true],dialog')||e.altKey)return;
      const part=selectedMonogramPart,slot=ornamentId(part),prefix=slot?ornamentPrefix(slot):null,mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
      if(mod&&key==='z'){e.preventDefault();e.shiftKey?studioHistory.redo():studioHistory.undo();return;}
      if(mod&&key==='y'){e.preventDefault();studioHistory.redo();return;}
      if(customIllusion){if(e.key==='Escape'){setIllusionSelected(null);return;}if(!mod&&canEditIllusion&&illusionSelected&&!illusionPartLocked(params,illusionSelected)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();editIllusion(illusionSelected,{dx:(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?2:.5)});}return;}
      if(customSweep){if(e.key==='Escape'){setSweepSelected(null);return;}if(mod||!canEditSweep||!sweepSelected||sweepLocked(params,sweepSelected))return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();const n=e.shiftKey?2:.5;editSweepPart(sweepSelected,{dx:d[0]*n,dy:d[1]*n});}return;}
      if(model==='calligraphy_name'){
        if(e.key==='Escape'){setCalligraphySelected(null);return;}
        if(mod||!canEditCalligraphy||!calligraphySelected)return;
        const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
        if(dir){e.preventDefault();const step=e.shiftKey?2:.5;editCalligraphyPart(calligraphySelected,{dx:dir[0]*step,dy:dir[1]*step});}return;
      }
      if(e.key==='Escape'){setMonogramSelected(null);return;}
      if(!part||!canDragMonogram||!monogramDrag||measure||monogramLocked(params,part))return;
      if(mod&&key==='d'&&slot){e.preventDefault();const item=newOrnament(params,params[prefix+'_type'],slot);if(item){setParams(p=>({...p,...item.patch}));setColorsOverride(c=>({...c,['Decor_'+item.slot]:colorMap[part]}));setMonogramSelected('Decor_'+item.slot);setRestoredSplit(null);}return;}
      if(mod)return;
      if(e.key==='Delete'){e.preventDefault();setParams(p=>({...p,...(slot?{[prefix+'_type']:'None'}:{arabic_name:''})}));setMonogramSelected(null);setRestoredSplit(null);return;}
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
      if(delta){e.preventDefault();const step=e.shiftKey?2:.5;moveMonogramPart(part,delta[0]*step,delta[1]*step);}
    }
    window.addEventListener('keydown',shortcut);return()=>window.removeEventListener('keydown',shortcut);
  },[page,model,customIllusion,customMonogram,selectedMonogramPart,canDragMonogram,monogramDrag,measure,params,colorMap,studioHistory,canEditCalligraphy,calligraphySelected,customSweep,canEditSweep,sweepSelected,canEditIllusion,illusionSelected]);
  useEffect(()=>{if(restoredSplit&&ready&&basePlan.length){setSplitResult({...restoredSplit,base:basePlan});setPreviewMode('beds');setBedIndex(-1);setRestoredSplit(null)}},[restoredSplit,ready,basePlan]);
  function openProject(p){
    const s=p.state;
    if(p.kind==='studio'&&!catalog.some(m=>m.id===s.model))throw Error('Unknown design');
    putProject(makeProject(p.kind,p.name,s,draftId(p.kind))).catch(()=>toastMessage(lang==='ar'?'لم يُحفظ آخر مشروع تلقائيًا.':'Could not update last-session recovery.'));
    setPrinter(printers.some(x=>x.id===s.printer)||s.printer==='custom'?s.printer:'a1');setCustomBed(s.customBed);
    if(p.kind==='workshop'){setWorkshopSeed({project:s});setWorkshopVersion(n=>n+1);setPage('tools');openWorkshop();return;}
    if(!catalog.some(m=>m.id===s.model))throw Error('Unknown design');
    if(location.hash==='#/model/'+s.model){changeModel(s.model,null,s.settings);setRestoredSplit(s.split||null);setJoinClearance(s.joinClearance??.25);setStudioSession(n=>n+1);setPage('studio');}
    else{pendingVariant.current={id:s.model,settings:s.settings,project:s};openModel(s.model);}
  }
  const legacyProjects=()=>catalog.flatMap(m=>{const settings=readStorage('dahlan-design:'+m.id,null);return settings?[makeProject('studio',displayTitle(m,lang),{model:m.id,settings,printer,customBed},'legacy:'+m.id)]:[]});

  const chooseFamilyVariant=next=>{
    if(next===model||!modelFamily?.ids.includes(next))return;
    familyDrafts.current[model]=currentSettings();
    const targetDefaults=defaults(samples[next]||''),shared={};
    const from=batchField(model),to=batchField(next);
    if(from&&to&&typeof params[from]==='string')shared[to]=params[from];
    for(const k of ['font_name','base_color','text_color'])if(Object.hasOwn(targetDefaults,k)&&Object.hasOwn(params,k))shared[k]=params[k];
    const previous=familyDrafts.current[next];
    pendingVariant.current={id:next,settings:previous||{params:shared,printMode,fitClearance:assemblyGap,copies:1}};
    openModel(next);
  };
  const chooseVisualStyle=p=>{setRestoredSplit(null);
    if(model==='national_address'){chooseAddressStyle(p.params.address_style);return;}
    setParams(old=>model==='lab_crazy'?chooseFusionStyle(old,p.params.fusion_style):model==='calligraphy_name'?applyCalligraphyPreset(old,p):{...old,...p.params});if(Object.keys(p.params).some(k=>k.endsWith('_color')))setColorsOverride({});setVisibility({});
  };
  const saveDesign=()=>{const panel=document.querySelector('.studio-project-controls');if(panel?.tagName==='DETAILS')panel.open=true;panel?.querySelector('.project-actions button')?.click();setFocusView(false);setSideTab('customize');};
  const restoreDesign=()=>setProjectsOpen(true);
  const shareModelPage=async()=>{const link=new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'models/'+model+'/',location.href).href;try{await navigator.clipboard.writeText(link);toastMessage(t.linkCopied)}catch{window.prompt(lang==='ar'?'رابط النموذج':'Model link',link)}};
  const shareDesign=async()=>{const link=location.origin+location.pathname+settingsHash(model,currentSettings());try{await navigator.clipboard.writeText(link);toastMessage(t.linkCopied);}catch{window.prompt(t.shareDesign,link);}};
  const uploadImage=async file=>{if(!file)return;setImageBusy(true);try{const data=await imageGrid(file);setParams(p=>({...p,image_data:data}));toastMessage(t.imageReady);}catch{toastMessage(t.imageError);}finally{setImageBusy(false);}};
  const startSplit=()=>{
    if(!ready||onBed||splitBusy)return;setSplitBusy(true);setSplitError('');
    const worker=new Worker(new URL('./split.worker.js',import.meta.url),{type:'module'});splitWorker.current=worker;
    const finish=()=>{clearTimeout(splitTimer.current);worker.terminate();if(splitWorker.current===worker)splitWorker.current=null;setSplitBusy(false);};
    worker.onmessage=e=>{if(splitWorker.current!==worker)return;const d=e.data;finish();if(d.type==='result'){setSplitResult({...d,base:basePlan});setPreviewMode('beds');setBedIndex(-1);}else setSplitError(d.message);};
    worker.onerror=e=>{if(splitWorker.current!==worker)return;finish();setSplitError(e.message||t.splitError);};
    splitTimer.current=setTimeout(()=>{if(splitWorker.current!==worker)return;finish();setSplitError(t.splitError);},180000);
    worker.postMessage({plan:basePlan,bed,clearance:joinClearance});
  };
  const activePhotoStyle=visualStyles.find(p=>styleMatches(p,params));
  const usageModel=selected&&activePhotoStyle?{...selected,actionPhoto:actionPhotoForPreset(model,activePhotoStyle),photos:[activePhotoStyle.photo],photoKinds:['libraryStyle']}:selected;
  const currentFolder=sectionFor(model),currentTitle=displayTitle(selected,lang)||t.model,desc=selected?.[lang==='ar'?'descAr':'descEn']||'';
  const displayStatus=status==='ready'&&!currentExact?'waiting':status;
  const visualStyleChooser=<section className={'family-chooser preset-chooser '+(model==='puffy_names'?'puffy-style-grid':'')} aria-label={t.libraryChooseStyle}>
          <div className="family-chooser-head"><div><h3>{['monogram','bookmark'].includes(model)?t.librarySampleStyles:t.libraryChooseStyle}</h3></div><span>{visualStyles.length}</span></div>
          <div className="family-options">{visualStyles.map(p=><button type="button" key={p.key} aria-label={p[lang]} aria-pressed={styleMatches(p,params)} className={'family-option '+(styleMatches(p,params)?'selected':'')} onClick={()=>chooseVisualStyle(p)}><img src={new URL(import.meta.env.BASE_URL+p.photo,location.href).href} alt="" loading="lazy" decoding="async"/><strong>{p[lang]}</strong>{styleMatches(p,params)&&<CheckCircle2 size={16}/>}</button>)}</div>
        </section>;
  const statusLabel=t[displayStatus]||t.idle;
  const statusIcon=displayStatus==='loading'?<LoaderCircle className="spin" size={14}/>:displayStatus==='ready'?<CheckCircle2 size={14}/>:['error','invalid'].includes(displayStatus)?<AlertTriangle size={14}/>:<span className="status-dot"/>;
  return <div className={'app-shell '+(page!=='studio'?'gallery-shell':'studio-shell')}>
    <header className="navbar">
      <button className="brand brand-home" onClick={openGallery} aria-label={t.model}><div className="logo"><img src={new URL(import.meta.env.BASE_URL+'favicon.svg',location.href).href} alt="" width="43" height="43"/></div><div><div className="brand-name">{t.brand}<span>.</span></div></div></button>
      <span className="nav-divider"/>
      <button className={'nav-button library-nav '+(page==='gallery'?'active':'')} onClick={openGallery} aria-label={t.model}><Boxes size={18}/><span>{t.model}</span></button>
      <button className={'nav-button workshop-nav '+(page==='tools'?'active':'')} onClick={()=>{if(page!=='tools'){setWorkshopSeed(null);setWorkshopVersion(n=>n+1)}openWorkshop()}} aria-label={t.workshopNav}><Settings2 size={17}/><span>{t.workshopNav}</span></button>
      <button className="nav-button projects-nav" onClick={()=>setProjectsOpen(true)} aria-label={projectText(lang).projects}><PackageOpen size={18}/><span>{projectText(lang).projects}</span></button>
      <div className="grow"/>
      {page==='studio'&&<div className={'status '+displayStatus}>{statusIcon}<span>{statusLabel}</span></div>}
      <SiteSettings lang={lang}/><button className="language" onClick={()=>{setLang(l=>l==='en'?'ar':'en');setToast('');}}><Globe2 size={18}/><span>{t.lang}</span></button>
    </header>
    {page==='gallery'?<><Gallery lang={lang} t={t} onOpen={openModel}/></>:page==='tools'?<React.Suspense fallback={<main className="route-loader"><LoaderCircle className="spin" size={28}/>{lang==='ar'?'جاري تحميل أدوات الطباعة…':'Loading print tools…'}</main>}><ModelWorkshop key={workshopVersion} onProjects={()=>setProjectsOpen(true)} lang={lang} printer={printer} setPrinter={setPrinter} customBed={customBed} setCustomBed={setCustomBed} seed={workshopSeed}/></React.Suspense>:<main className={'workspace '+(focusView?'focus-workspace':'')}>
      <section className="left-panel">
        <div className="workspace-intro">
          <div className="intro-title">
            <div className="breadcrumb"><button className="breadcrumb-link" onClick={()=>{try{sessionStorage.removeItem('dahlan-library-view')}catch{};openGallery()}}>{t.libraryFolders}</button>{currentFolder&&<><ChevronRight size={12}/><button className="breadcrumb-link" onClick={()=>{try{sessionStorage.setItem('dahlan-library-view',JSON.stringify({version:2,query:'',section:currentFolder.id,scope:'folders'}))}catch{};openGallery()}}>{currentFolder[lang]}</button></>}</div>
            <div className="model-title-row"><h1>{currentTitle}</h1><a className="tool studio-photo-tool" title={lang==='ar'?'صفحة النموذج':'Model page'} aria-label={lang==='ar'?'صفحة النموذج':'Model page'} href={new URL(import.meta.env.BASE_URL+(lang==='en'?'en/':'')+'models/'+model+'/',location.href).href}><Box size={16}/></a>{selected?.actionPhoto&&<button className="tool studio-photo-tool" type="button" title={isRefreshed(usageModel?.actionPhoto)?t.angleAlternate:t.actionImage} aria-label={isRefreshed(usageModel?.actionPhoto)?t.angleAlternate:t.actionImage} onClick={()=>setStudioPhoto({model:usageModel,angle:photosOf(usageModel).indexOf(usageModel.actionPhoto),params})}><Camera size={16}/></button>}</div>
          </div>
          <div className="printer-bar">
            <Printer size={17} aria-hidden="true"/>
            <PrinterPicker value={printer} onChange={setPrinter} lang={lang} label={t.printer}/>
            <button className="nav-button bed-fit" title={t.fitBed} aria-label={t.fitBed} onClick={()=>setView({type:'bed'})}><Maximize2 size={16}/><span>{t.fitBed}</span></button>
            {printer==='custom'&&<div className="custom-bed">{['X','Y','Z'].map((axis,i)=><BedLength key={axis} axis={axis} value={customBed[i]} change={v=>setCustomBed(old=>old.map((n,j)=>j===i?v:n))} t={t}/>)}</div>}
          </div>
        </div>
        <div className="viewport-panel">
          <div className="viewport-header studio-viewport-toolbar">
            <div className="view-mode-controls"><div className="preview-tabs">{[['assembled',t.previewAssembly],['exploded',t.previewExploded],['beds',t.previewBeds]].map(([id,label])=><button key={id} disabled={!currentExact||(webglFail&&id==='exploded')||(batchProject&&id!=='beds')} className={effectivePreview===id?'active':''} aria-pressed={effectivePreview===id} onClick={()=>{setIllusionEditing(false);setSweepEditing(false);setCalligraphyEditing(false);setPreviewMode(id);setBedIndex(-1);if(id==='beds')setView({type:'bed'});}}>{label}</button>)}</div>{effectivePreview==='beds'&&printPlan.length>0&&<select aria-label={t.previewBeds} value={Math.min(bedIndex,printPlan.length-1)} onChange={e=>{setBedIndex(+e.target.value);setView({type:"bed"});}}><option value={-1}>{lang==='ar'?'جميع الأسرّة':'All beds'} ({printPlan.length})</option>{printPlan.map((g,i)=><option key={i} value={i}>{t.bedNumber} {i+1} / {printPlan.length}</option>)}</select>}</div>
            <div className="view-tools"><button type="button" className={'tool '+(focusView?'active':'')} aria-pressed={focusView} title={lang==='ar'?'توسيع مساحة العرض':'Focus view'} aria-label={lang==='ar'?'توسيع مساحة العرض':'Focus view'} onClick={()=>setFocusView(v=>!v)}><Maximize2 size={16}/></button><button type="button" className={'tool '+(showParts?'active':'')} aria-expanded={showParts} title={lang==='ar'?'ألوان وأجزاء المجسم':'Parts and colors'} aria-label={lang==='ar'?'ألوان وأجزاء المجسم':'Parts and colors'} onClick={()=>setShowParts(v=>!v)}><Eye size={16}/></button><button className="tool" title={lang==='ar'?'صورة استوديو PNG':'Studio PNG'} aria-label={lang==='ar'?'صورة استوديو PNG':'Studio PNG'} disabled={!currentExact||webglFail} onClick={()=>captureRef.current?.(blob=>{if(blob)download(blob,projectName(model)+'-studio.png','image/png');})}><Camera size={17}/></button>{model==='monogram'&&<button className={'tool '+(monogramDrag?'active':'')} disabled={!canDragMonogram} aria-pressed={monogramDrag} title={lang==='ar'?'تحريك الاسم والزينة وتكبير الاسم بالسحب':'Move name and decorations, resize name'} aria-label={lang==='ar'?'تحريك الاسم والزينة':'Move name and decorations'} onClick={()=>{setMonogramDrag(v=>!v);if(!monogramDrag)setView({type:'top'});}}><Move size={17}/></button>}{model==='calligraphy_name'&&<button type="button" className={'tool '+(calligraphyEditActive?'active':'')} disabled={!currentExact||webglFail||batchProject} aria-pressed={calligraphyEditActive} aria-label={lang==='ar'?'تحرير الأسماء على المجسم':'Edit names on model'} title={lang==='ar'?'تحريك وتدوير وتكبير الأسماء':'Move, rotate and resize names'} onClick={()=>{if(calligraphyEditActive){setCalligraphyEditing(false);setView({type:'iso'});}else enterCalligraphyEdit();}}><Move size={17}/></button>}{customSweep&&<button type="button" className={'tool '+(sweepEditActive?'active':'')} disabled={webglFail||batchProject} aria-pressed={sweepEditActive} aria-label={lang==='ar'?'تحرير النصوص والرموز':'Edit text and symbols'} onClick={()=>{if(sweepEditActive){setSweepEditing(false);setView({type:'iso'});}else enterSweepEdit();}}><Move size={17}/></button>}<button aria-label={t.wire} title={t.wire} aria-pressed={wire} className={'tool '+(wire?'active':'')} onClick={()=>setWire(v=>!v)}><Grid2X2 size={17}/></button><button aria-label={t.rotate} title={t.rotate} aria-pressed={rotate} disabled={webglFail} className={'tool '+(rotate?'active':'')} onClick={()=>setRotate(v=>!v)}><Rotate3D size={17}/></button><button aria-label={t.resetCamera} title={t.resetCamera} onClick={()=>{setView({type:"iso"});setReset(n=>n+1)}} className="tool"><Maximize2 size={17}/></button><button className={'tool '+(measure?'active':'')} aria-pressed={measure} disabled={webglFail} title={t.measure} aria-label={t.measure} onClick={()=>setMeasure(v=>!v)}><Ruler size={16}/></button><button type="button" className={'tool bed-dimensions-toggle '+(showBedDimensions?'active':'')} aria-pressed={showBedDimensions} title={lang==='ar'?(showBedDimensions?'إخفاء أبعاد سرير الطباعة':'إظهار أبعاد سرير الطباعة'):(showBedDimensions?'Hide bed dimensions':'Show bed dimensions')} aria-label={lang==='ar'?'أبعاد سرير الطباعة':'Bed dimensions'} onClick={()=>setShowBedDimensions(v=>!v)}><span>XY</span></button><select aria-label={t.cameraView} title={t.cameraView} value={view.type==='bed'?'iso':view.type||'iso'} onChange={e=>setView({type:e.target.value})}><option value="iso">{t.iso}</option><option value="top">{t.top}</option><option value="bottom">{t.bottom}</option><option value="front">{model==='lab_illusion'?(lang==='ar'?'الاسم الأول':'First name'):t.front}</option><option value="side">{model==='lab_illusion'?(lang==='ar'?'الاسم الثاني':'Second name'):(lang==='ar'?'جانبي':'Side')}</option></select></div>
          </div>
          <div className="viewport-body">{illusionEditActive&&<div className="calligraphy-edit-banner"><span>{lang==='ar'?'تحرير مسقط الزخارف · السحب أفقي':'Decoration profile editing · horizontal drag'}</span><button type="button" className="nav-button" onClick={()=>{setIllusionEditing(false);setView({type:'iso'});}}>{lang==='ar'?'إنهاء التحرير':'Finish decoration editing'}</button></div>}{illusionEditActive&&illusionProfile.error&&<div className="render-error" role="alert">{illusionProfile.error}</div>}{sweepEditActive&&<div className="calligraphy-edit-banner"><span>{lang==='ar'?'تحرير المسقط الحقيقي':'Edit exact flat profile'}{!sweepProfile.ready&&!sweepProfile.error?' · …':''}</span><button type="button" className="nav-button" onClick={()=>{setSweepEditing(false);setView({type:'iso'});}}>{lang==='ar'?'عرض المجسم المنحني':'View curved sculpture'}</button></div>}{sweepEditActive&&sweepProfile.error&&<div className="render-error" role="alert">{sweepProfile.error}</div>}{calligraphyEditActive&&<div className="calligraphy-edit-banner"><span>{lang==='ar'?'تحرير مباشر · عرض مسطح':'Direct editing · flat view'}</span><button type="button" className="nav-button" onClick={()=>{setCalligraphyEditing(false);setView({type:'iso'});}}>{lang==='ar'?'إنهاء التحرير':'Finish editing'}</button></div>}
            {webglFail?<SoftwarePreview showBedDimensions={showBedDimensions} plates={platePreview?.plates} onPlateSelect={i=>{setBedIndex(i);setView({type:"bed"})}} bedLabel={t.bedNumber} meshes={previewExact||[]} colors={previewColors} visibility={visibility} exploded={effectivePreview==='exploded'&&!webglFail} view={view} wire={wire} bed={bed} lang={lang}/>:<Viewport captureRef={captureRef} onDragPart={canEditIllusion?(part,dx)=>editIllusion(part,{dx}):canEditSweep?(part,dx,dy)=>editSweepPart(part,{dx,dy}):canEditCalligraphy?(part,dx,dy)=>editCalligraphyPart(part,{dx,dy}):canDragMonogram&&monogramDrag&&!measure?moveMonogramPart:undefined} selectedPart={illusionEditActive?illusionSelected:sweepEditActive?sweepSelected:calligraphyEditActive?calligraphySelected:selectedMonogramPart} onSelectPart={illusionEditActive?setIllusionSelected:sweepEditActive?setSweepSelected:calligraphyEditActive?setCalligraphySelected:setMonogramSelected} editableParts={illusionEditActive?illusionParts:sweepEditActive?sweepParts:calligraphyEditActive?renderParts:undefined} onTransformPart={canEditIllusion?editIllusion:canEditSweep?editSweepPart:canEditCalligraphy?editCalligraphyPart:canDragMonogram&&monogramDrag&&!measure?transformMonogramPart:undefined} resizeLabel={lang==='ar'?'تكبير وتصغير العنصر بالتناسب':'Resize selected part proportionally'} rotateLabel={lang==='ar'?'تدوير العنصر':'Rotate selected part'} showBedDimensions={showBedDimensions} plates={platePreview?.plates} onPlateSelect={i=>{setBedIndex(i);setView({type:"bed"})}} bedLabel={t.bedNumber} key={model==='lab_illusion'?(illusionEditActive?'illusion-profile':'illusion'):'studio'} model={previewKind} modelId={illusionEditActive?'illusion-profile':sweepEditActive?'sweep-profile':model} params={params} exact={previewExact} visibility={visibility} exploded={effectivePreview==='exploded'} measures={measure&&effectivePreview!=='exploded'&&!(platePreview?.plates.length>1)} bed={bed} colors={previewColors} wire={wire} rotate={rotate} reset={reset} view={view} onDimensions={setDims} onError={()=>setWebglFail(true)}/>}
            {!illusionEditActive&&!sweepEditActive&&!currentExact&&previewExact&&<div className="studio-updating" role="status"><LoaderCircle size={15} className="spin"/>{lang==='ar'?'المعاينة السابقة · جارٍ تحديث التصميم':'Previous preview · updating design'}</div>}{!illusionEditActive&&!sweepEditActive&&!currentExact&&!previewExact&&(previewKind==='custom'||webglFail)&&<div className="center-notice"><Box size={34}/>{!addressValid?(isLab?t.labInvalid:isRegionalPlate(model)?t.regionalInvalid:t.invalid):status==='loading'?t.loading:isReadyModel?t.loading:t.modelPending}</div>}
            {status==='error'&&!illusionEditActive&&!sweepEditActive&&<div className="render-error" role="alert"><AlertTriangle size={16}/>{t.error} · {t.renderRetry}{['puffy_names','lab_sweep','lab_illusion','lab_crazy'].includes(model)&&err&&<span dir="auto" style={{display:'block',maxWidth:'100%',overflowWrap:'anywhere',whiteSpace:'pre-wrap'}}>{err.slice(-700)}</span>}</div>}
          </div>
          {showParts&&<div className="studio-parts-popover">{model==='monogram'&&<small className="param-note" style={{padding:'6px 12px'}}>{lang==='ar'?'اسحب الاسم أو أي زينة بزر الماوس الأيسر في العرض المجمّع؛ اسحب الخلفية لتدوير المشهد. يطبّق التعديل عند الإفلات. تأكد من اتصال كل القطع قبل الطباعة.':'In assembled view, drag the name or each ornament with the left mouse button; drag elsewhere to orbit. Changes apply on release. Check that parts are connected before printing.'}</small>}<div className="part-picker"><span>{t.previewColors}</span><div className="part-list">{(currentExact?[...new Set(currentExact.map(m=>m.part))]:renderParts).map((part,i)=><div className="part-chip" key={part}><label title={t.partColor}><input type="color" aria-label={t.partColor+' '+partLabel(part)} value={colorMap[part]} onChange={e=>model==='lab_sweep'?changeSweepColor(part,e.target.value):setColorsOverride(c=>({...c,[part]:e.target.value}))}/></label><span>{partLabel(part)}</span>{currentExact&&<button aria-label={visibility[part]===false?t.on:t.off} title={t.viewParts} onClick={()=>setVisibility(v=>({...v,[part]:v[part]===false}))}>{visibility[part]===false?<EyeOff size={13}/>:<Eye size={13}/>}</button>}</div>)}</div></div></div>}
          <div className="viewport-footer"><div className="measurement"><Box size={15}/><span>{effectivePreview==='beds'&&bedIndex<0?(lang==='ar'?'مقاس كل سرير':'Bed size'):t.dimensions}</span><strong dir="ltr">{displayDims?displayDims.map(x=>x.toFixed(1)).join(' × ')+' mm':'—'}</strong></div><div className="footer-end"><span>{currentExact?totalTriangles.toLocaleString(lang):'—'} {t.triangles}</span>{onBed!==null&&<span className={'fit-status '+(onBed?'fits':'oversize')}>{onBed?<CheckCircle2 size={14}/>:<AlertTriangle size={14}/>} {onBed?t.fitsBed:t.exceedsBed}</span>}<button className="nav-button studio-print-compact" type="button" onClick={()=>{setFocusView(false);if(illusionEditActive){setIllusionEditing(false);setView({type:'iso'});}if(sweepEditActive){setSweepEditing(false);setView({type:'iso'});}setSideTab('print')}}><Printer size={14}/>{lang==='ar'?'الطباعة':'Print'}</button></div></div>
        </div>
      </section>
      <aside className="sidebar">
        <div className="side-head studio-side-head">
          <div className="studio-tabs" role="group" aria-label={t.parameters}>
            <button className={sideTab==='customize'?'selected':''} type="button" aria-pressed={sideTab==='customize'} onClick={()=>setSideTab('customize')}><SlidersHorizontal size={16}/>{t.parameters}</button>
            <button className={sideTab==='print'?'selected':''} type="button" aria-pressed={sideTab==='print'} onClick={()=>{if(illusionEditActive){setIllusionEditing(false);setView({type:'iso'});}if(sweepEditActive){setSweepEditing(false);setView({type:'iso'});}setSideTab('print');}}><Download size={16}/>{t.printTab}</button>
          </div>
          {!isReadyModel&&<div className="studio-side-actions">
            <button className="tool reset" title={t.resetParams} aria-label={t.resetParams} onClick={()=>{const restored=defaults(source);setParams(restored);if(defaultPreviewMode(model,restored)==='beds'){setPreviewMode('beds');setBedIndex(-1);}setColorsOverride({});}}><RotateCcw size={16}/></button>
            <button className={'tool render-quick '+(status==='loading'?'active':'')} title={status==='loading'?t.cancel:t.render} aria-label={status==='loading'?t.cancel:t.render} disabled={!addressValid} onClick={status==='loading'?()=>{stopJob(job);setStatus('idle');}:render}>{status==='loading'?<Square size={14}/>:<Sparkles size={16}/>}</button>
          </div>}
        </div>
        <div className="param-scroll customize-scroll" hidden={sideTab!=='customize'}>{!customMonogram&&modelFamily&&<section className="family-chooser" aria-labelledby="family-chooser-title">
          <div className="family-chooser-head"><div><h3 id="family-chooser-title">{modelFamily[lang]}</h3><p>{t.libraryChooseStyleHint}</p></div><span>{modelFamily.ids.length}</span></div>
          <div className="family-options">{modelFamily.ids.map(id=>{const m=catalog.find(v=>v.id===id);return m&&<button key={id} className={'family-option '+(id===model?'selected':'')} type="button" aria-pressed={id===model} aria-label={variantLabel(id,lang,catalog)} onClick={()=>chooseFamilyVariant(id)}><img src={new URL(import.meta.env.BASE_URL+m.thumbnail,location.href).href} alt="" loading="lazy" decoding="async"/><strong>{variantLabel(id,lang,catalog)}</strong>{id===model&&<CheckCircle2 size={16}/>}</button>})}</div>
        </section>}{model==='national_address'&&<section className="address-style-section" aria-labelledby="address-style-title">
            <div className="address-style-heading"><div><h3 id="address-style-title">{t.chooseAddressStyle}</h3><p>{t.addressStyleHint}</p></div><span className="address-style-count">{nationalAddressPresets.length}</span></div>
            <div className="address-style-grid">{nationalAddressPresets.map(p=><button key={p.style} type="button" aria-pressed={params.address_style===p.style} aria-label={p[lang]} className={'address-style-card '+(params.address_style===p.style?'selected':'')} onClick={()=>chooseAddressStyle(p.style)}>
              <div className="address-style-art"><img src={new URL(import.meta.env.BASE_URL+refreshedPhoto('thumbnails/'+p.id+'-2.webp'),location.href).href} alt="" loading="lazy" decoding="async"/>{params.address_style===p.style&&<span className="address-style-check"><CheckCircle2 size={18}/></span>}</div><strong>{p[lang]}</strong>
            </button>)}</div>
          </section>}{!customMonogram&&model!=='national_address'&&visualStyles.length>1&&visualStyleChooser}<details className="studio-project-controls studio-project-fold"><summary>{lang==='ar'?'حفظ المشروع والسجل':'Project & history'}</summary><ProjectControls lang={lang} kind="studio" name={currentTitle} snapshot={studioSnapshot} history={studioHistory} disabled={busy||splitBusy} onProjects={()=>setProjectsOpen(true)}/></details>{customMonogram&&<MonogramControls key={studioSession} onPrint={()=>setSideTab('print')} quality={monoQuality} showWarnings={monoWarnings} onWarnings={setMonoWarnings} history={studioHistory} params={params} parsed={parsed} lang={lang} colors={colorMap} onColor={(part,color)=>setColorsOverride(c=>({...c,[part]:color}))} onPatch={patch=>{setRestoredSplit(null);setParams(p=>({...p,...patch}));}} selectedPart={selectedMonogramPart} onMoveView={(part='Arabic_Name')=>{setMonogramSelected(part);setMonogramDrag(true);setMeasure(false);setRotate(false);setPreviewMode('assembled');setView({type:'top'});}} renderControl={{label:p=>paramLabel(p,t,lang,model),control:p=><Control params={params} p={p} value={params[p.name]??p.value} change={v=>change(p.name,v)} t={t} lang={lang} model={model}/>}}/>}{customIllusion&&<IllusionControls key={studioSession} params={params} parsed={parsed} lang={lang} currentExact={currentExact} colors={colorMap} partLabel={partLabel} onPrint={()=>{setIllusionEditing(false);setSideTab('print');}} onView={type=>{setIllusionEditing(false);setPreviewMode('assembled');setRotate(false);setView({type});}} onEdit={enterIllusionEdit} canEdit={!webglFail&&!batchProject} history={studioHistory} renderControl={{label:p=>paramLabel(p,t,lang,model),control:p=><Control params={params} p={p} value={params[p.name]??p.value} change={v=>{change(p.name,v);if(p.type==='color')setColorsOverride({});}} t={t} lang={lang} model={model}/>}} onPatch={patch=>{setRestoredSplit(null);setParams(p=>({...p,...patch}));}}/>}{customSweep&&<SweepControls key={studioSession} params={params} parsed={parsed} controls={allControls} lang={lang} colors={colorMap} partLabel={partLabel} onColor={changeSweepColor} onPrint={()=>{setSweepEditing(false);setView({type:'iso'});setSideTab('print');}} renderField={renderField} renderControl={{label:p=>paramLabel(p,t,lang,model),control:p=><Control params={params} p={p} value={params[p.name]??p.value} change={v=>change(p.name,v)} t={t} lang={lang} model={model}/>}} onPatch={patch=>{setRestoredSplit(null);setParams(p=>({...p,...patch}));}} onEdit={enterSweepEdit} selected={sweepSelected} history={studioHistory} quality={sweepReport} canEdit={!webglFail&&!batchProject}/>}{steppedEditor&&<StudioParameterSteps key={model+'-'+studioSession} model={model} externalStyleChooser={visualStyles.length>1} stepExtras={model==='calligraphy_name'?{design:<><div className="calligraphy-edit-actions"><button type="button" className="nav-button" disabled={webglFail||batchProject} onClick={()=>enterCalligraphyEdit('part_1')}><Move size={15}/>{lang==='ar'?'تحرير الاسم الأول':'Edit first name'}</button>{params.show_second_name&&params.sub_text?.trim()&&<button type="button" className="nav-button" disabled={webglFail||batchProject} onClick={()=>enterCalligraphyEdit('part_2')}><Move size={15}/>{lang==='ar'?'تحرير الاسم الثاني':'Edit second name'}</button>}</div><div className="calligraphy-edit-readouts" dir="ltr">{['primary','secondary'].filter(k=>k==='primary'||params.show_second_name).map(k=><small key={k} data-testid={'calligraphy-'+k+'-edit'}>{params[k+'_edit_x']||0} mm · {params[k+'_edit_y']||0} mm · {params[k+'_edit_tilt']||0}° · {Math.round((params[k+'_edit_scale']||1)*100)}%</small>)}</div>{calligraphyReport&&!['stable','connected','unknown'].includes(calligraphyReport.status)&&<small className="studio-step-note" role="status">{lang==='ar'?'تنبيه: راجع اتصال الأسماء وثباتها بعد التعديل، من تبويب متقدم.':'Check the name connections and standing stability in Advanced.'}</small>}<small className="studio-step-note">{lang==='ar'?'اسحب الاسم للتحريك، والزوايا للتكبير بالتناسب، ومقبض الدوران للتدوير. قد يحتاج الاسم إلى مراجعة الاتصال بعد التحرير.':'Drag to move, pull a corner to resize proportionally, or use the rotation handle. Check connections after editing.'}</small><button type="button" className="nav-button" onClick={()=>setParams(p=>({...p,...Object.fromEntries(['primary','secondary'].flatMap(k=>[[k+'_edit_x',0],[k+'_edit_y',0],[k+'_edit_tilt',0],[k+'_edit_scale',1]]))}))}>{lang==='ar'?'إعادة مواضع وأحجام الأسماء':'Reset manual transforms'}</button></>,advanced:<CalligraphyTools hideMode params={params} exact={currentExact} t={t} onChange={change} onApply={patch=>setParams(old=>({...old,...patch}))}/>} :undefined} lang={lang} controls={allControls} params={params} renderField={renderField} onPatch={patch=>{setRestoredSplit(null);setParams(p=>({...p,...patch}));}} colors={colorMap} partLabel={partLabel} onColor={(part,color)=>setColorsOverride(c=>({...c,[part]:color}))} onPrint={()=>setSideTab('print')}/>}
        {!steppedEditor&&!customMonogram&&!customSweep&&!customIllusion&&!isReadyModel&&basicFields.length>0&&<section className="parameter-group basic-fields"><div className="basic-section-heading"><Type size={16}/>{lang==='ar'?'الإعدادات الأساسية':'Essential settings'}</div><div className="group-content">{allControls.some(p=>p.name==='short_letters')&&<div className="address-help">{addressValid?t.addressHint:t.invalid}</div>}{allControls.some(p=>p.name==='plate_serial')&&<div className="address-help">{addressValid?t.regionalHint:t.regionalInvalid}</div>}{basicFields.map(renderField)}</div></section>}
        {isReadyModel?<div className="ready-info"><PackageOpen size={32}/><h3>{t.fixedGeometry}</h3><p>{t.readyHint}</p></div>:<>
          
          

          {!labValid&&<p className='notice' role='alert'>{t.labInvalid}</p>}
          {imageModels.includes(model)&&<div className="image-upload-panel"><strong>{t.imageUpload}</strong><p>{t.imageLocal}</p><input type="file" accept="image/png,image/jpeg,image/webp" disabled={imageBusy} aria-label={t.imageUpload} onChange={e=>{uploadImage(e.target.files?.[0]);e.target.value='';}}/>{decodeGrid(params.image_data)&&<button className="nav-button" onClick={()=>change('image_data','')}>{t.removeImage}</button>}</div>}
          {!customMonogram&&<details className="model-info advanced-render" key={model+'-render-settings'}><summary>{lang==='ar'?'إعدادات المعالجة':'Rendering settings'}<ChevronDown size={15}/></summary><div className="render-settings"><div><span className="setting-label">{t.auto}</span><button className={'switch '+(autoRender?'checked':'')} role="switch" aria-label={t.auto} aria-checked={autoRender} onClick={()=>setAutoRender(x=>!x)}><span/></button></div>{!isLab&&<div><label htmlFor="shaping">{t.arabicMode}</label><select id="shaping" value={mode} onChange={e=>setMode(e.target.value)}><option value="auto">{t.modeAuto}</option><option value="native">{t.modeNative}</option><option value="visual">{t.modeVisual}</option></select></div>}</div></details>}
          {!steppedEditor&&!customMonogram&&!customSweep&&!customIllusion&&basicColors.length>0&&<details className="model-info basic-colors"><summary>{t.sectionColors||t.Colors|| (lang==='ar'?'الألوان':'Colors')}<ChevronDown size={15}/></summary><div className="group-content">{basicColors.map(renderField)}</div></details>}
          {!steppedEditor&&!customMonogram&&!customSweep&&!customIllusion&&Object.entries(advancedSections).map(([sec,ps])=><section className="parameter-group" key={sec}>
            <button className="group-head" aria-expanded={collapsed[sec]===false} onClick={()=>setCollapsed(c=>({...c,[sec]:c[sec]===false}))}><span className="section-icon">{sec==='Text'?<Type size={15}/>:sec==='Colors'?<Layers3 size={15}/>:sec==='Dimensions'?<Box size={15}/>:<Settings2 size={15}/>}</span><strong>{t['section'+sec]||t[sec]||localized(sec,lang)}</strong><small>{ps.length}</small>{collapsed[sec]!==false?<ChevronRight size={15}/>:<ChevronDown size={15}/>}</button>
            {collapsed[sec]===false&&<div className="group-content">{ps.map(renderField)}</div>}
          </section>)}
          {!Object.keys(sections).length&&<p className="notice">{t.noParams}</p>}
          {Object.values(params).some(hasArabic)&&englishFamilies.includes(params.font_name?.split(':')[0])&&<p className="notice">{t.fontFallback}</p>}
          {!customMonogram&&Object.entries(params).some(([k,v])=>/font/i.test(k)&&typeof v==='string'&&/^(Georgia|Times New Roman|Arial|Traditional Arabic|Tahoma)(:|$)/.test(v))&&<p className="notice">{t.fontSubstitutions}</p>}
          {mode==='visual'&&<p className="notice">{t.fontHint}</p>}
          {isLab&&<LabTools key={model} model={model} params={params} change={change} exact={currentExact} lang={lang} onView={type=>{setPreviewMode('assembled');setView({type});}}/>}
          <details className="model-info">
            <summary>{t.modelInfo}<ChevronDown size={15}/></summary>
            <div><p>{desc}</p>
            {({qr_sign:t.qrGuide,electronics:t.lidGuide,silica:t.lidGuide,gridfinity:t.gridGuide,rack_shelf:t.rackGuide,cookie_tool:t.cookieGuide,basket:t.basketGuide,lightbox:t.lightboxGuide,tool_battery_mount:t.toolMountGuide,ramadan_lantern:t.lanternGuide,logo_cookie:t.imageGuide,wax_stamp:t.imageGuide})[model]&&<p>{({qr_sign:t.qrGuide,electronics:t.lidGuide,silica:t.lidGuide,gridfinity:t.gridGuide,rack_shelf:t.rackGuide,cookie_tool:t.cookieGuide,basket:t.basketGuide,lightbox:t.lightboxGuide,tool_battery_mount:t.toolMountGuide,ramadan_lantern:t.lanternGuide,logo_cookie:t.imageGuide,wax_stamp:t.imageGuide})[model]}</p>}
            {modelUsageNotes[model]&&<p>{modelUsageNotes[model][lang==='ar'?0:1]}</p>}
            {model==='calligraphy_name'&&<p>{params.display_mode==='stand'?t.calligraphyStandHint:t.calligraphyHint}</p>}
            {model==='rack_shelf'&&<p>{t.rackSizeGuide}</p>}{model==='wall_grid'&&<p>{t.wallGridFitNote}</p>}
            {['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate'].includes(model)&&<p><strong>{t.smallDetailPrintTitle}</strong> · {t.smallDetailPrintTip}</p>}
            <small>{model==='lab_map'?t.labMapPrivacy:t.private}</small></div>
          </details>
          </>}
        </div>
        <div className="param-scroll print-scroll" hidden={sideTab!=='print'}>
        <section className="export-panel">
          <div className="export-heading"><span><Download size={18}/><strong>{t.print}</strong></span><div className={'export-tag '+(ready?'ready':'')}>{ready?<CheckCircle2 size={13}/>:<span className="status-dot"/>}{ready?t.readyExport:t.renderFirst}</div></div>

          {multiColor&&<div className="print-mode"><label htmlFor="print-mode">{t.printMode}</label><select id="print-mode" value={printMode} disabled={busy} onChange={e=>setPrintMode(e.target.value)}><option value="ams">{t.printModeAms}</option><option value="separate">{t.printModeSeparate}</option></select><small>{printMode==='separate'?t.printModeSeparateHint:t.printModeAmsHint}</small>{fitEnabled&&<><label className="assembly-gap-label" htmlFor="assembly-gap">{t.fitClearanceLabel} <span dir="ltr">{assemblyGap.toFixed(2)} mm</span></label><input id="assembly-gap" type="range" min=".05" max=".4" step=".05" value={assemblyGap} disabled={busy} onChange={e=>setAssemblyGap(fitClearance(+e.target.value))}/><small>{t.fitSocketHint}</small></>}</div>}
          <ModelQuality model={model} plan={printPlan} ready={ready&&sideTab==='print'} onBed={onBed} colorCount={new Set(Object.values(colorMap).map(c=>c.toLowerCase())).size} lang={lang}/>
          <SlicerExport lang={lang} ready={ready&&onBed&&!busy&&!splitBusy} plateCount={printPlateCount} makeFile={makeSlicerFile} download={download}/>
          <div className="export-actions">
          <button className="export-button primary" disabled={!ready||busy||splitBusy} onClick={()=>exportModel(true)} title={t.multi}><div className="export-icon"><Layers3 size={20}/></div><div><strong>3MF</strong><small>{printPlateCount>1?t.multiPlates.replace("{count}",String(printPlateCount)):t.multiShort}</small></div><ChevronRight size={17}/></button>
          <button className="export-button secondary stl-download" title={t.single} disabled={!ready||busy||splitBusy||batchProject} onClick={()=>exportModel(false)}><div className="export-icon"><Download size={20}/></div><div><strong>STL</strong><small>{t.singleShort}</small></div>{busy?<LoaderCircle className="spin" size={17}/>:<ChevronRight size={17}/>}</button>
          </div>
          <button className="nav-button workshop-transfer" disabled={!ready||busy||splitBusy||transferNeedsBed} onClick={transferToWorkshop}><Settings2 size={17}/>{lang==='ar'?'فتح في أدوات الطباعة':'Open in Print Tools'}</button>
          <small className="transfer-note">{transferNeedsBed?(lang==='ar'?'حدد سريرًا واحدًا من المعاينة لنقله إلى أدوات الطباعة.':'Select a single print bed to transfer to Print Tools.'):batchProject||effectivePrintMode==='separate'?(lang==='ar'?'يتم إرسال سرير الطباعة المحدد فقط.':'Transfers the selected print plate only.'):(lang==='ar'?'إرسال المجسم الحالي مباشرة دون تنزيل أو رفع. الألوان تصبح شبكة هندسية واحدة.':'Transfer the current mesh directly, without downloading or uploading. Colors become a single mesh.')}</small>
          {batchProject&&<p className="notice">{t.batchOnly3MF}</p>}<details className="model-info export-help"><summary>{t.exportHelp}<ChevronDown size={15}/></summary><div><p>{LAB_MECHANICAL.has(model)?t.labSingleSub:t.singleSub}</p><p>{t.compatHint}</p></div></details>
        </section>
          <PrintTools t={t} lang={lang} plan={printPlan} ready={ready} onBed={onBed} copies={copies} setCopies={v=>{setBatchNames([]);setCopies(v);}} names={batchNames} setNames={v=>{setCopies(1);setBatchNames(v);}} nameField={nameField} onSave={saveDesign} onRestore={restoreDesign} onShare={shareDesign} onShareModel={shareModelPage} split={splitResult?.base===basePlan?splitResult:null} onSplit={LAB_MECHANICAL.has(model)&&model!=='lab_family'?undefined:startSplit} onUndo={()=>setSplitResult(null)} splitBusy={splitBusy} splitError={splitError} clearance={joinClearance} setClearance={setJoinClearance} printer={printer} bed={bed}/>
        </div>
      </aside>
    </main>}
    {projectsOpen&&<ProjectsDialog lang={lang} onClose={()=>setProjectsOpen(false)} onOpen={openProject} legacy={legacyProjects()}/>}
    {studioPhoto&&<PhotoDialog preview={studioPhoto} onClose={()=>setStudioPhoto(null)} onAngle={angle=>setStudioPhoto(p=>({...p,angle}))} t={t} lang={lang}/>}
    {toast&&<div className="toast" role="status">{toast}</div>}
  </div>;
}
