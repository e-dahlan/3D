// Presentation-only taxonomy: model IDs and SCAD sources remain independently addressable.
export const librarySections=[
 {id:"lab",ar:"مختبر الابتكار",en:"DAHLAN LAB",descAr:"تصاميم تجريبية ميكانيكية وذكية",descEn:"Experimental mechanical and smart designs",cover:"lab_rose",ids:["lab_cryptex","lab_shadow","lab_family","lab_heritage","lab_rose","lab_voice","lab_maze","lab_map","lab_sweep","lab_illusion","lab_crazy"]},
 {id:'names',ar:'الأسماء والهدايا',en:'Names & gifts',descAr:'ميداليات، أسماء مجسمة وهدايا',descEn:'Keychains, 3D names and gifts',cover:'keychain',ids:['keychain','monogram','name_magnet','bookmark','wax_stamp','lithophane']},
 {id:'signs',ar:'اللوحات والعناوين',en:'Signs & addresses',descAr:'لوحات أبواب، عناوين وإضاءة',descEn:'Door signs, addresses and lighting',cover:'national_address',ids:['national_address','desk_sign','lightbox','qr_sign']},
 {id:'cars',ar:'إكسسوارات السيارات',en:'Car accessories',descAr:'لوحات الدول وأرقام التواصل',descEn:'Country plates and parking displays',cover:'plate',ids:['plate','egypt_plate','uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate','parking']},
 {id:'storage',ar:'التخزين والتنظيم',en:'Storage & organization',descAr:'أدراج، سلال ومنظمات',descEn:'Drawers, bins and organizers',cover:'drawer',ids:['bin','drawer','battery','wall_grid','tool_battery_mount']},
 {id:'kitchen',ar:'المطبخ والمناسبات',en:'Kitchen & occasions',descAr:'قوالب، زينة كيك وفوانيس',descEn:'Cutters, cake toppers and lanterns',cover:'topper',ids:['topper','cookie_tool','stencil','ramadan_lantern']},
 {id:'printing',ar:'ملحقات الطباعة',en:'3D printing accessories',descAr:'فلمنت، فوهات وحافظات',descEn:'Filament, nozzles and holders',cover:'spool_holder',ids:['spool_holder','nozzle_organizer','silica']},
 {id:'tools',ar:'الإلكترونيات والأدوات',en:'Electronics & tools',descAr:'حوامل، أسلاك وصناديق',descEn:'Mounts, cables and enclosures',cover:'phone_stand',ids:['phone_stand','cable','electronics','router_mount','rack_shelf']},
];
export const libraryFamilies=[
 {id:'keychain',ids:['keychain','dual','luggage'],ar:'ميداليات وبطاقات أسماء',en:'Name keychains & tags',descAr:'اسم واحد، اسمان أو بطاقة تعريف للحقيبة.',descEn:'One name, two names or a luggage tag.',labels:[['اسم واحد','Single name'],['اسمان أو سطران','Two names / lines'],['بطاقة حقيبة','Luggage tag']]},
 {id:'monogram',ids:['monogram','name','standalone_name'],ar:'أسماء ثلاثية الأبعاد',en:'3D names & monograms',descAr:'حرف واسم، مونوغرام أو اسم مستقل.',descEn:'An initial and name, a monogram or a freestanding name.',labels:[['مونوغرام','Monogram'],['حرف قائم واسم','Standing initial'],['اسم مستقل','Freestanding name']]},
 {id:'desk_sign',ids:['desk_sign','office_sign','house_sign'],ar:'لوحات الأسماء والأبواب',en:'Name & door signs',descAr:'لوحة مكتبية، لوحة غرفة أو لوحة منزل.',descEn:'Desk, room or house name plaque.',labels:[['مكتبية','Desk'],['غرفة أو مكتب','Room / office'],['منزل أو باب','House / door']]},
 {id:'drawer',ids:['drawer','modular_drawer','screw_organizer'],ar:'منظمات الأدراج والقطع',en:'Drawer & parts organizers',descAr:'خانات ثابتة، فواصل قابلة للفك أو منظم قطع.',descEn:'Fixed compartments, removable dividers or a hardware tray.',labels:[['خانات ثابتة','Fixed compartments'],['فواصل قابلة للفك','Removable dividers'],['مسامير وقطع','Hardware tray']]},
 {id:'bin',ids:['bin','basket','gridfinity'],ar:'علب وسلال التخزين',en:'Storage bins & baskets',descAr:'علبة قابلة للتكديس، سلة بمقبض أو Gridfinity.',descEn:'Stackable bin, handled basket or Gridfinity.',labels:[['علبة تكديس','Stackable bin'],['سلة بمقبض','Handled basket'],['Gridfinity','Gridfinity']]},
 {id:'parking',ids:['parking','flip_parking'],ar:'لوحة رقم الجوال للسيارة',en:'Parking phone display',descAr:'رقم تواصل ثابت أو قابل للقلب والإخفاء.',descEn:'Fixed display or a reversible privacy insert.',labels:[['ثابتة','Fixed'],['قابلة للقلب','Flip-over']]},
 {id:'cable',ids:['cable','wire_guide'],ar:'منظمات الأسلاك',en:'Cable organizers',descAr:'مشبك تعريف للسلك أو منظم متعدد.',descEn:'Label clip or a multi-cable rail.',labels:[['مشبك تعريف','Label clip'],['منظم متعدد','Multi-cable rail']]},
 {id:'cookie_tool',ids:['cookie_tool','logo_cookie'],ar:'قوالب القص والأختام',en:'Cutters & stamps',descAr:'قالب بنص أو شكل جاهز، أو من صورة ترفعها.',descEn:'Text or shape-based cutter, or upload your own image.',labels:[['نص وشكل','Text & shape'],['من صورة','From an image']]},
];
export const familyFor=id=>libraryFamilies.find(f=>f.ids.includes(id));
export const libraryId=id=>familyFor(id)?.id||id;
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
   return [{...primary,...(f?{ar:f.ar,en:f.en,descAr:f.descAr,descEn:f.descEn}:{}),section,variants,isNew:variants.some(v=>v.isNew)}];
 });
}
export function normalizeSearch(s){return String(s||'').toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();}
const terms=m=>[m.id,m.ar,m.en,m.descAr,m.descEn].map(normalizeSearch).join(' ');
export function filterLibrary(entries,query='',section='all'){
 const words=normalizeSearch(query).split(/\s+/).filter(Boolean);
 return entries.filter(e=>(section==='all'||e.section===section)&&words.every(w=>[terms(e),...e.variants.map(terms)].join(' ').includes(w))).map(e=>{
   const match=words.length&&e.variants.find(v=>words.every(w=>terms(v).includes(w)));
   return {...e,openId:match?.id||e.id};
 });
}
export function recentModels(list,id,limit=12){return [id,...list.filter(x=>x!==id)].slice(0,limit);}
