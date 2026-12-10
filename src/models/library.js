import {searchAliases} from './search-aliases.js';
import {stylesFor} from './visual-styles.js';
// Presentation-only taxonomy: model IDs and SCAD sources remain independently addressable.
export const librarySections=[
 {id:'names',ar:'الأسماء المجسمة',en:'3D names',descAr:'ستاندات الأسماء، المونوغرام والمنحوتات النصية',descEn:'Name stands, monograms and text sculptures',cover:'calligraphy_name',ids:['puffy_names','monogram','calligraphy_name','lab_sweep','lab_illusion','lab_crazy']},
 {id:'keychains',ar:'الميداليات والمغناطيس',en:'Keychains & magnets',descAr:'ميداليات، بطاقات حقائب ومغناطيس الأسماء',descEn:'Keychains, luggage tags and name magnets',cover:'keychain',ids:['clicker_studio','flex_name','keychain','name_magnet']},
 {id:'cars',ar:'السيارات واللوحات',en:'Vehicles & plates',descAr:'لوحات الدول المصغرة ولوحات رقم الجوال',descEn:'Miniature country plates and parking phone displays',cover:'plate',ids:['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','parking']},
 {id:'desk',ar:'المكتب',en:'Desk accessories',descAr:'لوحات المكتب، حوامل الجوال وفواصل الكتب',descEn:'Desk signs, phone stands and bookmarks',cover:'desk_sign',ids:['business_station','desk_sign','phone_stand','bookmark','qr_sign']},
 {id:'signs',ar:'لوحات المنزل والعناوين',en:'Home signs & addresses',descAr:'العنوان الوطني ولوحات الأبواب',descEn:'National address and door plaques',cover:'national_address',ids:['national_address','house_sign']},
 {id:'lighting',ar:'الإضاءة والفوانيس',en:'Lighting & lanterns',descAr:'لوحات مضيئة، ليتوفين، فوانيس وإسقاطات الظل',descEn:'Lightboxes, lithophanes, lanterns and shadow projectors',cover:'ramadan_lantern',ids:['lightbox','lithophane','lab_shadow','ramadan_lantern']},
 {id:'gifts',ar:'الديكور والهدايا',en:'Decor & keepsakes',descAr:'شجرة العائلة، ذكريات الصور والأماكن والصوت والديكور التراثي',descEn:'Family trees, memory flowers, sound, places and heritage decor',cover:'lab_rose',ids:['name_garland','sculptural_vase','lab_rose','lab_map','lab_family','lab_heritage','lab_voice']},
 {id:'storage',ar:'التخزين والتنظيم',en:'Storage & organization',descAr:'علب، سلال، أدراج، بطاريات ومنظمات حائط',descEn:'Bins, baskets, drawers, batteries and wall organizers',cover:'drawer',ids:['bin','drawer','battery','wall_grid']},
 {id:'kitchen',ar:'القوالب والأختام',en:'Cutters & stamps',descAr:'قوالب قص وزينة كيك وأختام شخصية',descEn:'Cookie cutters, cake decorations and personalized stamps',cover:'cookie_tool',ids:['coffee_station','cookie_tool','stencil','topper','wax_stamp']},
 {id:'printing',ar:'ملحقات الطباعة ثلاثية الأبعاد',en:'3D printing accessories',descAr:'حوامل الفلمنت، الفوهات وحافظات السيليكا',descEn:'Filament holders, nozzles and desiccant storage',cover:'spool_holder',ids:['spool_holder','nozzle_organizer','silica']},
 {id:'tools',ar:'حوامل وأدوات وإلكترونيات',en:'Mounts, tools & electronics',descAr:'منظمات الأسلاك، حوامل الراوتر والعدد وصناديق الأجهزة',descEn:'Cable organizers, network and tool mounts, device enclosures',cover:'router_mount',ids:['mesh_mount','mechanical_joint','cable','electronics','router_mount','rack_shelf','tool_battery_mount','hose_adapter','panel_grommet','hex_bit_rack','spacer_bushing']},
 {id:'puzzles',ar:'الألعاب والألغاز',en:'Games & puzzles',descAr:'صناديق الأسرار والمتاهات الميكانيكية',descEn:'Secret boxes and mechanical mazes',cover:'lab_cryptex',ids:['puzzle_tiles','lab_cryptex','lab_maze']},
];
// Restore old folder bookmarks to their nearest current category.
export const resolveLibrarySection=id=>id==='lab'?'puzzles':librarySections.some(s=>s.id===id)||id==='other'?id:'all';
export const plateIds=['plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','egypt_plate'];
export const libraryFamilies=[
 {id:'keychain',ids:['keychain','dual','luggage'],ar:'ميداليات وبطاقات أسماء',en:'Name keychains & tags',descAr:'اسم واحد، اسمان أو بطاقة تعريف للحقيبة.',descEn:'One name, two names or a luggage tag.',labels:[['اسم واحد','Single name'],['اسمان أو سطران','Two names / lines'],['بطاقة حقيبة','Luggage tag']]},
 {id:'monogram',ids:['monogram','standalone_name'],ar:'أسماء ثلاثية الأبعاد',en:'3D names & monograms',descAr:'حرف إنجليزي مع اسم عربي أو اسم مستقل.',descEn:'An English initial with an Arabic name, or a freestanding name.',labels:[['مونوغرام','Monogram'],['اسم مستقل','Freestanding name']]},
 {id:'desk_sign',ids:['desk_sign','office_sign'],ar:'لوحات الأسماء المكتبية',en:'Office name signs',descAr:'لوحة مكتب قائمة أو لوحة غرفة ومكتب.',descEn:'Freestanding desk nameplate or office and room plaque.',labels:[['مكتبية','Desk'],['غرفة أو مكتب','Room / office']]},
 {id:'drawer',ids:['drawer','modular_drawer','screw_organizer'],ar:'منظمات الأدراج والقطع',en:'Drawer & parts organizers',descAr:'خانات ثابتة، فواصل قابلة للفك أو منظم قطع.',descEn:'Fixed compartments, removable dividers or a hardware tray.',labels:[['خانات ثابتة','Fixed compartments'],['فواصل قابلة للفك','Removable dividers'],['مسامير وقطع','Hardware tray']]},
 {id:'bin',ids:['bin','basket','gridfinity'],ar:'علب وسلال التخزين',en:'Storage bins & baskets',descAr:'علبة قابلة للتكديس، سلة بمقبض أو Gridfinity.',descEn:'Stackable bin, handled basket or Gridfinity.',labels:[['علبة تكديس','Stackable bin'],['سلة بمقبض','Handled basket'],['Gridfinity','Gridfinity']]},
 {id:'parking',ids:['parking','flip_parking'],ar:'لوحة رقم الجوال للسيارة',en:'Parking phone display',descAr:'رقم تواصل ثابت أو قابل للقلب والإخفاء.',descEn:'Fixed display or a reversible privacy insert.',labels:[['ثابتة','Fixed'],['قابلة للقلب','Flip-over']]},
 {id:'cable',ids:['cable','wire_guide'],ar:'منظمات الأسلاك',en:'Cable organizers',descAr:'مشبك تعريف للسلك أو منظم متعدد.',descEn:'Label clip or a multi-cable rail.',labels:[['مشبك تعريف','Label clip'],['منظم متعدد','Multi-cable rail']]},
 {id:'cookie_tool',ids:['cookie_tool','logo_cookie'],ar:'قوالب القص والأختام',en:'Cutters & stamps',descAr:'قالب بنص أو شكل جاهز، أو من صورة ترفعها.',descEn:'Text or shape-based cutter, or upload your own image.',labels:[['نص وشكل','Text & shape'],['من صورة','From an image']]},
];
// Keep each country's source, card, favorites and share route independent.
const plateCountries={plate:['السعودية','Saudi Arabia'],egypt_plate:['مصر','Egypt'],uae_plate:['الإمارات','UAE'],bahrain_plate:['البحرين','Bahrain'],qatar_plate:['قطر','Qatar'],kuwait_plate:['الكويت','Kuwait'],jordan_plate:['الأردن','Jordan']};
export function displayTitle(model,lang){
 const country=plateCountries[model?.id];
 return country?(lang==='ar'?'لوحة سيارة - ':'Vehicle plate - ')+country[lang==='ar'?0:1]:model?.id==='calligraphy_name'?(lang==='ar'?'ستاند اسم عربي وإنجليزي':'Arabic & English name stand'):model?.[lang];
}
// Keep the former generator available only for opening existing saved projects and links.
export const isPublicModel=id=>id!=='name';
export const familyFor=id=>libraryFamilies.find(f=>f.ids.includes(id==='name'?'monogram':id));
export const libraryId=id=>familyFor(id)?.id||id;
export const sectionFor=id=>librarySections.find(s=>s.ids.includes(libraryId(id)));
export const variantLabel=(id,lang,catalog)=>{const f=familyFor(id);return f?.labels[f.ids.indexOf(id)]?.[lang==='ar'?0:1]||catalog.find(m=>m.id===id)?.[lang]||id};
export function buildLibrary(catalog){
 const models=new Map(catalog.map(m=>[m.id,m]));
 const ordered=librarySections.flatMap(section=>section.ids.map(id=>({id,section:section.id})));
 // New independently added models must remain discoverable even before categorization.
 const known=new Set(ordered.map(x=>x.id));
 for(const m of catalog.filter(m=>isPublicModel(m.id))){const id=libraryId(m.id);if(!known.has(id)){ordered.push({id,section:'other'});known.add(id);}}
 return ordered.flatMap(({id,section})=>{
   const primary=models.get(id);if(!primary)return [];
   const f=familyFor(id),variants=(f?.ids||[id]).map(v=>models.get(v)).filter(Boolean);
   return [{...primary,ar:displayTitle(primary,'ar'),en:displayTitle(primary,'en'),...(f?{ar:f.ar,en:f.en,descAr:f.descAr,descEn:f.descEn}:{}),section,variants}];
 });
}
export function normalizeSearch(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).replace(/[۰-۹]/g,x=>String(x.charCodeAt(0)-1776)).replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
const terms=m=>[m.id,m.ar,m.en,m.descAr,m.descEn].map(normalizeSearch).join(' ');
const variantTerms=v=>[terms(v),displayTitle(v,'ar'),displayTitle(v,'en'),variantLabel(v.id,'ar',[]),variantLabel(v.id,'en',[]),searchAliases[v.id],...stylesFor(v.id).flatMap(s=>[s.ar,s.en])].map(normalizeSearch).join(' ');
const contains=(s,w)=>s.includes(w)||s.split(/\s+/).some(token=>token.startsWith('ال')&&token.slice(2).includes(w));
const matches=(s,words)=>words.every(w=>contains(s,w));
export function normalizeFavorites(list){return [...new Set(list.map(libraryId))];}
export function filterLibrary(entries,query='',section='all'){
 const q=normalizeSearch(query),words=q.split(/\s+/).filter(Boolean);
 if(!words.length)return entries.filter(e=>section==='all'||e.section===section).map(e=>({...e,openId:e.id}));
 const result=[];
 for(const e of entries){
  if(section!=='all'&&e.section!==section)continue;
  const variants=e.variants.map(v=>({v,terms:variantTerms(v)}));
  const family=terms(e),folder=terms(sectionFor(e.id)||{});
  if(!matches([family,folder,...variants.map(v=>v.terms)].join(' '),words))continue;
  const scores=variants.map(({v,terms})=>({v,score:matches(terms,words)?10+(terms.includes(q)?5:0)+(normalizeSearch(v.ar).includes(q)||normalizeSearch(v.en).includes(q)?10:0):0})).sort((a,b)=>b.score-a.score);
  result.push({entry:{...e,openId:scores[0]?.score?scores[0].v.id:e.id},score:(scores[0]?.score||0)+(matches(family,words)?8:0)+(family.includes(q)?3:0)});
 }
 return result.sort((a,b)=>b.score-a.score).map(r=>r.entry);
}
export function recentModels(list,id,limit=12){return [id,...list.filter(x=>x!==id)].slice(0,limit);}
