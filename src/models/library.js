// Presentation-only taxonomy: model IDs and SCAD sources remain independently addressable.
export const librarySections=[
 {id:'cars',ar:'لوحات سيارات',en:'Vehicle plates',descAr:'لوحات الدول المصغرة ولوحات رقم الجوال',descEn:'Miniature country plates and parking phone displays',cover:'plate',ids:['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','parking']},
 {id:'names',ar:'ميداليات',en:'Keychains & names',descAr:'ميداليات الأسماء، بطاقات الحقائب والأسماء المجسمة',descEn:'Name keychains, luggage tags and sculpted names',cover:'keychain',ids:['keychain','monogram','calligraphy_name','lab_sweep','lab_illusion','lab_crazy','name_magnet']},
 {id:'desk',ar:'ديكورات مكتبية',en:'Desk decor',descAr:'لوحات مكتبية، حوامل الجوال وفواصل الكتب',descEn:'Desk signs, phone stands and bookmarks',cover:'desk_sign',ids:['desk_sign','phone_stand','bookmark','qr_sign']},
 {id:'signs',ar:'لوحات المنزل والعناوين',en:'Home signs & addresses',descAr:'العنوان الوطني ولوحات الأبواب والأسماء المضيئة',descEn:'National addresses, door plaques and illuminated names',cover:'national_address',ids:['national_address','house_sign','lightbox']},
 {id:'gifts',ar:'ديكورات وهدايا',en:'Decor & keepsakes',descAr:'ذكريات، صور، ورد وشجرة العائلة',descEn:'Memories, photos, flowers and family trees',cover:'lab_rose',ids:['lab_rose','lab_map','lab_family','lab_heritage','lab_voice','lithophane','lab_shadow','wax_stamp']},
 {id:'storage',ar:'منظمات وتخزين',en:'Storage & organization',descAr:'أدراج، سلال ومنظمات جدارية وبطاريات',descEn:'Drawers, bins, wall storage and battery organizers',cover:'drawer',ids:['bin','drawer','battery','wall_grid','tool_battery_mount']},
 {id:'kitchen',ar:'المطبخ والمناسبات',en:'Kitchen & occasions',descAr:'قوالب، زينة كيك وفوانيس',descEn:'Cutters, cake toppers and lanterns',cover:'topper',ids:['topper','cookie_tool','stencil','ramadan_lantern']},
 {id:'printing',ar:'ملحقات الطباعة ثلاثية الأبعاد',en:'3D printing accessories',descAr:'حوامل الفلمنت، الفوهات وحافظات السيليكا',descEn:'Filament holders, nozzles and desiccant storage',cover:'spool_holder',ids:['spool_holder','nozzle_organizer','silica']},
 {id:'tools',ar:'حوامل وإلكترونيات',en:'Mounts & electronics',descAr:'منظمات الأسلاك، حوامل الشبكات وصناديق الأجهزة',descEn:'Cable organizers, network mounts and device enclosures',cover:'router_mount',ids:['cable','electronics','router_mount','rack_shelf']},
 {id:'lab',ar:'ألعاب وأفكار تفاعلية',en:'Puzzles & interactive designs',descAr:'صناديق الأسرار والألغاز الميكانيكية',descEn:'Secret boxes and mechanical puzzles',cover:'lab_cryptex',ids:['lab_cryptex','lab_maze']},
];
export const plateIds=['plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','egypt_plate'];
export const libraryFamilies=[
 {id:'keychain',ids:['keychain','dual','luggage'],ar:'ميداليات وبطاقات أسماء',en:'Name keychains & tags',descAr:'اسم واحد، اسمان أو بطاقة تعريف للحقيبة.',descEn:'One name, two names or a luggage tag.',labels:[['اسم واحد','Single name'],['اسمان أو سطران','Two names / lines'],['بطاقة حقيبة','Luggage tag']]},
 {id:'monogram',ids:['monogram','name','standalone_name'],ar:'أسماء ثلاثية الأبعاد',en:'3D names & monograms',descAr:'حرف واسم، مونوغرام أو اسم مستقل.',descEn:'An initial and name, a monogram or a freestanding name.',labels:[['مونوغرام','Monogram'],['حرف قائم واسم','Standing initial'],['اسم مستقل','Freestanding name']]},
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
 return country?(lang==='ar'?'لوحة سيارة - ':'Vehicle plate - ')+country[lang==='ar'?0:1]:model?.[lang];
}
export const familyFor=id=>libraryFamilies.find(f=>f.ids.includes(id));
export const libraryId=id=>familyFor(id)?.id||id;
export const sectionFor=id=>librarySections.find(s=>s.ids.includes(libraryId(id)));
export const variantLabel=(id,lang,catalog)=>{const f=familyFor(id);return f?.labels[f.ids.indexOf(id)]?.[lang==='ar'?0:1]||catalog.find(m=>m.id===id)?.[lang]||id};
export const featuredIds=['keychain','national_address','plate','monogram','drawer','bin','phone_stand','cookie_tool'];
export function buildLibrary(catalog){
 const models=new Map(catalog.map(m=>[m.id,m]));
 const ordered=librarySections.flatMap(section=>section.ids.map(id=>({id,section:section.id})));
 // New independently added models must remain discoverable even before categorization.
 const known=new Set(ordered.map(x=>x.id));
 for(const m of catalog){const id=libraryId(m.id);if(!known.has(id)){ordered.push({id,section:'other'});known.add(id);}}
 return ordered.flatMap(({id,section})=>{
   const primary=models.get(id);if(!primary)return [];
   const f=familyFor(id),variants=(f?.ids||[id]).map(v=>models.get(v)).filter(Boolean);
   return [{...primary,ar:displayTitle(primary,'ar'),en:displayTitle(primary,'en'),...(f?{ar:f.ar,en:f.en,descAr:f.descAr,descEn:f.descEn}:{}),section,variants,isNew:variants.some(v=>v.isNew)}];
 });
}
export function normalizeSearch(s){return String(s||'').toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();}
const terms=m=>[m.id,m.ar,m.en,m.descAr,m.descEn].map(normalizeSearch).join(' ');
const variantTerms=v=>[terms(v),variantLabel(v.id,'ar',[]),variantLabel(v.id,'en',[])].map(normalizeSearch).join(' ');
const contains=(s,w)=>s.includes(w)||s.split(/\s+/).some(token=>token.startsWith('ال')&&token.slice(2).includes(w));
const matches=(s,words)=>words.every(w=>contains(s,w));
export function normalizeFavorites(list){return [...new Set(list.map(libraryId))];}
export function filterLibrary(entries,query='',section='all'){
 const words=normalizeSearch(query).split(/\s+/).filter(Boolean);
 return entries.filter(e=>(section==='all'||e.section===section)&&matches([terms(e),terms(sectionFor(e.id)||{}),sectionFor(e.id)?.descAr,sectionFor(e.id)?.descEn,...e.variants.map(variantTerms)].map(normalizeSearch).join(' '),words)).map(e=>{
   const match=words.length&&e.variants.find(v=>matches(variantTerms(v),words));
   return {...e,openId:match?.id||e.id};
 });
}
export function recentModels(list,id,limit=12){return [id,...list.filter(x=>x!==id)].slice(0,limit);}
