// Nominal FFF/FDM build volumes in X × Y × Z millimeters, not physical plate sizes.
// Newer generations precede legacy models. Keep IDs stable for saved projects.
// Multi-tool profiles may have additional nozzle-specific restrictions; verify in the slicer.
// Voron values are nominal kit sizes and can be overridden with Custom.
export const printerGroups=[
 {brand:"Bambu Lab",models:[
  ["p3c","P3C",256,256,260],
  ["h3c","H3C",330,320,325],
  ["a2l","A2L",330,320,325],
  ["x2d","X2D",256,256,260],
  ["h2c","H2C",330,320,325],
  ["p2s","P2S",256,256,256],
  ["h2s","H2S",340,320,340],
  ["h2d-single","H2D · Single nozzle",325,320,325],
  ["h2d-total","H2D · Total dual-head volume",350,320,325],
  ["a1","A1",256,256,256],
  ["a1mini","A1 mini",180,180,180],
  ["p1s","P1S",256,256,256],
  ["p1p","P1P",256,256,256],
  ["x1e","X1E",256,256,256],
  ["x1c","X1 Carbon",256,256,256],
  ["x1","X1",256,256,256]
 ]},
 {brand:"Creality",models:[
  ["ender3v4","Ender-3 V4",220,220,235],
  ["k2se","K2 SE",220,215,245],
  ["k2pro","K2 Pro",300,300,300],
  ["k2","K2",260,260,260],
  ["ender5max","Ender-5 Max",400,400,400],
  ["k2plus","K2 Plus",350,350,350],
  ["ender3v3plus","Ender-3 V3 Plus",300,300,330],
  ["k1c","K1C",220,220,250],
  ["ender3v3","Ender-3 V3",220,220,250],
  ["ender3v3ke","Ender-3 V3 KE",220,220,240],
  ["cr10se","CR-10 SE",220,220,265],
  ["ender3v3se","Ender-3 V3 SE",220,220,250],
  ["k1max","K1 Max",300,300,300],
  ["k1","K1",220,220,250],
  ["crm4","CR-M4",450,450,470],
  ["ender5s1","Ender-5 S1",220,220,280],
  ["ender3v2neo","Ender-3 V2 Neo",220,220,250],
  ["ender3maxneo","Ender-3 Max Neo",300,300,320],
  ["ender3neo","Ender-3 Neo",220,220,250],
  ["ender3s1plus","Ender-3 S1 Plus",300,300,300],
  ["ender3s1pro","Ender-3 S1 Pro",220,220,270],
  ["ender3s1","Ender-3 S1",220,220,270],
  ["ender2pro","Ender-2 Pro",165,165,180],
  ["ender7","Ender-7",250,250,300],
  ["cr10smartpro","CR-10 Smart Pro",300,300,400],
  ["cr10smart","CR-10 Smart",300,300,400],
  ["ender6","Ender-6",250,250,400],
  ["ender3max","Ender-3 Max",300,300,340],
  ["ender3v2","Ender-3 V2",220,220,250],
  ["cr6se","CR-6 SE",235,235,250],
  ["ender5plus","Ender-5 Plus",350,350,400],
  ["ender5pro","Ender-5 Pro",220,220,300],
  ["ender5","Ender-5",220,220,300],
  ["ender3pro","Ender-3 Pro",220,220,250],
  ["ender3","Ender-3",220,220,250],
  ["cr10s","CR-10S",300,300,400],
  ["cr10","CR-10",300,300,400]
 ]},
 {brand:"Prusa",models:[
  ["coreonelplus","CORE One L+",300,300,330],
  ["coreoneplus","CORE One+",250,220,270],
  ["coreonel","CORE One L",300,300,330],
  ["coreone","CORE One",250,220,270],
  ["mk4s","MK4S",250,210,220],
  ["mk35s","i3 MK3.5S",250,210,210],
  ["mk4","MK4",250,210,220],
  ["mk39","MK3.9",250,210,220],
  ["xl","XL",360,360,360],
  ["mk3s","i3 MK3S+",250,210,210],
  ["mini","MINI+",180,180,180],
  ["mk3original","i3 MK3 / MK3S",250,210,210],
  ["mk2s","i3 MK2 / MK2S",250,210,200]
 ]},
 {brand:"ELEGOO",models:[
  ["centauri2","Centauri Carbon 2",256,256,256],
  ["centauri","Centauri Carbon",256,256,256],
  ["neptune4max","Neptune 4 Max",420,420,480],
  ["neptune4plus","Neptune 4 Plus",320,320,385],
  ["neptune4pro","Neptune 4 Pro",225,225,265],
  ["neptune4","Neptune 4",225,225,265],
  ["neptune3max","Neptune 3 Max",420,420,500],
  ["neptune3plus","Neptune 3 Plus",320,320,400],
  ["neptune3pro","Neptune 3 Pro",225,225,280],
  ["neptune3","Neptune 3",220,220,280],
  ["neptune2s","Neptune 2S",220,220,250],
  ["neptune2","Neptune 2",220,220,250]
 ]},
 {brand:"Anycubic",models:[
  ["kobrax","Kobra X",260,260,260],
  ["kobras1max","Kobra S1 Max",350,350,350],
  ["kobra3v2","Kobra 3 V2",250,250,260],
  ["kobra3max","Kobra 3 Max",420,420,500],
  ["kobras1","Kobra S1",250,250,250],
  ["kobra3","Kobra 3",250,250,260],
  ["kobra2max","Kobra 2 Max",420,420,500],
  ["kobra2plus","Kobra 2 Plus",320,320,400],
  ["kobra2pro","Kobra 2 Pro",220,220,250],
  ["kobra2neo","Kobra 2 Neo",220,220,250],
  ["kobra2","Kobra 2",220,220,250],
  ["kobramax","Kobra Max",400,400,450],
  ["kobraplus","Kobra Plus",300,300,350],
  ["kobraneo","Kobra Neo",220,220,250],
  ["kobrago","Kobra Go",220,220,250],
  ["kobra","Kobra",220,220,250],
  ["megax","Mega X",300,300,305],
  ["megas","Mega S",210,210,205],
  ["i3mega","i3 Mega",210,210,205]
 ]},
 {brand:"Flashforge",models:[
  ["creator5pro","Creator 5 Pro",256,256,256],
  ["creator5","Creator 5",256,256,256],
  ["ad5x","AD5X",220,220,220],
  ["ad5mpro","Adventurer 5M Pro",220,220,220],
  ["ad5m","Adventurer 5M",220,220,220],
  ["ad4pro","Adventurer 4 Pro",220,200,250],
  ["ad4","Adventurer 4",220,200,250],
  ["creatorpro2","Creator Pro 2",200,148,150],
  ["ad3","Adventurer 3",150,150,150],
  ["creatorpro","Creator Pro",227,148,150]
 ]},
 {brand:"QIDI",models:[
  ["q2c","Q2C",270,270,256],
  ["max4","Max4",390,390,340],
  ["q2","Q2",270,270,256],
  ["plus4","Plus 4",305,305,280],
  ["q1pro","Q1 Pro",245,245,240],
  ["xmax3","X-Max 3",325,325,315],
  ["xplus3","X-Plus 3",280,280,270],
  ["xsmart3","X-Smart 3",175,180,170],
  ["xmax","X-Max",300,250,300],
  ["xplus","X-Plus",270,200,200]
 ]},
 {brand:"Sovol",models:[
  ["sv08max","SV08 Max",500,500,500],
  ["sv06plusace","SV06 Plus ACE",300,300,350],
  ["sovolzero","Zero",152,152,152],
  ["sv06ace","SV06 ACE",220,220,250],
  ["sv08","SV08",350,350,345],
  ["sv07plus","SV07 Plus",300,300,350],
  ["sv07","SV07",220,220,250],
  ["sv06plus","SV06 Plus",300,300,340],
  ["sv06","SV06",220,220,250],
  ["sv04","SV04",300,300,400],
  ["sv03","SV03",350,350,400],
  ["sv01","SV01",240,280,300]
 ]},
 {brand:"Artillery",models:[
  ["sidewinderx4plus","Sidewinder X4 Plus",300,300,400],
  ["sidewinderx4pro","Sidewinder X4 Pro",240,240,260],
  ["sidewinderx3plus","Sidewinder X3 Plus",300,300,400],
  ["sidewinderx3pro","Sidewinder X3 Pro",240,240,260],
  ["sidewinderx2","Sidewinder X2",300,300,400],
  ["geniuspro","Genius Pro",220,220,250],
  ["sidewinderx1","Sidewinder X1",300,300,400],
  ["genius","Genius",220,220,250]
 ]},
 {brand:"Raise3D",models:[
  ["pro3plus","Pro3 Plus",300,300,605],
  ["pro3","Pro3",300,300,300],
  ["e2cf","E2CF",330,240,240],
  ["e2","E2",330,240,240],
  ["pro2plus","Pro2 Plus",305,305,605],
  ["pro2","Pro2",305,305,300]
 ]},
 {brand:"AnkerMake / eufyMake",models:[
  ["m5c","M5C",220,220,250],
  ["m5","M5",235,235,250]
 ]},
 {brand:"Snapmaker",models:[
  ["snapmakerj1s","J1s",300,200,200],
  ["snapmakerj1","J1",300,200,200],
  ["snapmakera350","2.0 A350 / A350T",320,350,330],
  ["snapmakera250","2.0 A250 / A250T",230,250,235],
  ["snapmakera150","2.0 A150",160,160,145]
 ]},
 {brand:"Voron",models:[
  ["voron24-350","2.4 · 350",350,350,350],
  ["voron24-300","2.4 · 300",300,300,300],
  ["voron24-250","2.4 · 250",250,250,250],
  ["trident350","Trident · 350",350,350,250],
  ["trident300","Trident · 300",300,300,250],
  ["trident250","Trident · 250",250,250,250],
  ["voron0","V0.2",120,120,120]
 ]}
];
export const printers=printerGroups.flatMap(g=>g.models.map(([id,name,x,y,z])=>({id,name,brand:g.brand,size:[x,y,z]})));
const aliases={'Creality':'كريالتي كرياليتي','Bambu Lab':'بامبو بامبو لاب','Prusa':'بروسا','ELEGOO':'اليجو إليجو','Anycubic':'انيكيوبك اني كيوبك','Flashforge':'فلاش فورج','QIDI':'كيدي تشيدي','Sovol':'سوفول','Artillery':'ارتيلري','Raise3D':'ريز','Voron':'فورون','Snapmaker':'سناب ميكر','AnkerMake / eufyMake':'انكر ميك'};
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\p{M}\p{P}\p{Z}\s]/gu,'');
export function filterPrinters(brand='',query=''){
 const terms=String(query).trim().split(/\s+/).map(normalize).filter(Boolean);
 return printers.filter(p=>{
  if(brand&&p.brand!==brand)return false;
  const hay=normalize(p.brand+' '+p.name+' '+p.id+' '+(aliases[p.brand]||''));
  return terms.every(t=>hay.includes(t));
 });
}
export const dimensionsFor=(id,custom)=>id==='custom'?custom:(printers.find(x=>x.id===id)||printers.find(x=>x.id==='a1')).size;
export const fitsBed=(dimensions,bed)=>!!dimensions&&dimensions.every((n,i)=>n<=bed[i]+0.01);
