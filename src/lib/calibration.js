// Calibration profiles are manual physical observations, saved on this device.
export const CAL_KEY='dahlan-calibration-v1';
export const TESTS=[
 ['fit','خلوص التركيب','Fit clearance','اطبع الدبوس واللوحة، وجرب أقل خلوص شعاعي يعطي حركة مناسبة دون إجبار.','Print the pin and gauge; choose the smallest radial clearance that fits without force.'],
 ['bridge','الجسور','Bridging','عطّل الدعامات لهذه العينة فقط. افحص الجسور من الأقصر إلى الأطول: 10، 20، 30، 40 مم.','Disable supports for this coupon only. Inspect spans from shortest to longest: 10, 20, 30, 40 mm.'],
 ['overhang','البروزات','Overhang','عطّل الدعامات لهذه العينة فقط. الزوايا من العمودي: 30، 45، 55، 65 درجة.','Disable supports for this coupon only. Angles from vertical: 30, 45, 55, 65 degrees.'],
 ['dimension','دقة الأبعاد','Dimensional accuracy','قِس المكعب بعد أن يبرد، وسجّل X وY وZ بالمليمتر.','Measure the cooled cube and record X, Y and Z in mm.'],
 ['holes','دقة الفتحات','Hole accuracy','الفتحات من اليسار: 3، 4، 5، 6، 8 مم. سجّل القطر الفعلي لفتحة 5 مم.','Holes left to right: 3, 4, 5, 6, 8 mm. Record measured diameter of the 5 mm hole.'],
 ['wall','الجدران الرقيقة','Thin walls','افحص خمس سماكات من اليسار: نصف قطر الفوهة، ثم 1، 1.5، 2، 3 أضعاف قطرها.','Inspect five widths left to right: 0.5, 1, 1.5, 2, 3 times nozzle diameter.'],
 ['first','الطبقة الأولى','First layer','خمس رقع بسمك الطبقة المحددة. استخدم نفس ارتفاع الطبقة الأولى في السلايسر. راقب الالتصاق؛ لا تغيّر Z-offset تلقائيًا.','Five patches at selected layer height. Match the slicer first layer height and inspect adhesion; no automatic Z-offset changes.'],
 ['strength','مقارنة الوصلات','Connector comparison','ثلاثة أزواج اختبار: دائري، مربع، سداسي. قارنها يدويًا بنفس الخامة والاتجاه؛ لا تستخدم كتصنيف حمل أو ضمان قوة.','Three test pairs: round, square and hex. Compare manually with identical material and orientation; not a load rating or strength guarantee.']
];
export const MATERIALS=['PLA','PLA+','PETG','ABS','ASA','TPU','PA','PC','Other'];
export const NOZZLES=[.2,.25,.3,.4,.5,.6,.8,1];
const valid=(n,a,b)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b;
const clean=s=>String(s??'').trim().slice(0,80);
export function calibrationContext({printer,bed,device,material,nozzle,layer}){
 if(typeof printer!=='string'||!printer||!Array.isArray(bed)||bed.length!==3||!bed.every(n=>valid(n,20,2000))||!MATERIALS.includes(material)||!NOZZLES.includes(nozzle)||!valid(layer,.05,.8))throw Error('invalid-profile');
 return {printer:clean(printer),bed:[...bed],device:clean(device),material,nozzle,layer};
}
export function makeCalibrationRecord(ctx,test,values,notes='',now=Date.now()){
 const profile=calibrationContext(ctx),v=values||{},number=(k,a,b)=>{if(!valid(v[k],a,b))throw Error('invalid-result');return v[k];};
 let result;
 switch(test){
  case 'fit':if(!['round','square'].includes(v.shape))throw Error('invalid-result');result={shape:v.shape,diameter:number('diameter',2,12),clearance:number('clearance',.05,.8)};break;
  case 'bridge':result={maxSpan:number('maxSpan',0,40)};break;
  case 'overhang':result={maxAngle:number('maxAngle',0,65)};break;
  case 'dimension':result={nominal:number('nominal',10,50),x:number('x',1,100),y:number('y',1,100),z:number('z',1,100)};break;
  case 'holes':result={measured:number('measured',.1,10)};break;
  case 'wall':result={minWall:number('minWall',.05,3)};break;
  case 'first':if(!['good','uneven','poor'].includes(v.quality))throw Error('invalid-result');result={quality:v.quality};break;
  case 'strength':if(!['round','square','hex','none'].includes(v.preferred))throw Error('invalid-result');result={preferred:v.preferred};break;
  default:throw Error('invalid-result');
 }
 const key=JSON.stringify([profile,test,...(test==='fit'?[result.shape,result.diameter]:[])]);
 return {key,profile,test,result,notes:String(notes||'').slice(0,500),updated:now};
}
export function loadCalibration(storage=globalThis.localStorage){
 try{const rows=JSON.parse(storage.getItem(CAL_KEY)||'[]');if(!Array.isArray(rows))return [];return rows.slice(0,200).flatMap(r=>{try{return [makeCalibrationRecord(r.profile,r.test,r.result,r.notes,Number.isFinite(r.updated)?r.updated:0)]}catch{return []}})}catch{return []}
}
export function saveCalibration(record,storage=globalThis.localStorage){
 const r=makeCalibrationRecord(record.profile,record.test,record.result,record.notes,record.updated);
 const rows=[r,...loadCalibration(storage).filter(x=>x.key!==r.key)].slice(0,200);
 storage.setItem(CAL_KEY,JSON.stringify(rows));return rows;
}
export function deleteCalibration(key,storage=globalThis.localStorage){
 const rows=loadCalibration(storage).filter(x=>x.key!==key);storage.setItem(CAL_KEY,JSON.stringify(rows));return rows;
}
export function matchingFits(rows,printer,bed,{shape,diameter}={}){
 return rows.filter(r=>r.test==='fit'&&r.profile.printer===printer&&r.profile.bed.every((x,i)=>x===bed[i])&&(!shape||shape==='auto'||r.result.shape===shape)&&(!diameter||r.result.diameter===diameter)&&[2,2.4,3,4,5,6,8].includes(r.result.diameter));
}
export const fitLabel=r=>[r.profile.device,r.profile.material,r.profile.nozzle+' mm nozzle',r.profile.layer+' mm layer',r.result.shape+' '+r.result.diameter+' mm',r.result.clearance.toFixed(2)+' mm radial'].filter(Boolean).join(' · ');
const move=(p,s)=>'translate('+JSON.stringify(p)+')'+s,cube=v=>'cube('+JSON.stringify(v)+');';
const cyl=(d,h,fn=64)=>'cylinder(d='+d+',h='+h+',$fn='+fn+');';
export function calibrationSource({test,nozzle=.4,layer=.2,nominal=20,bed=[200,200,200],diameter=5,clearance=.25}={}){
 if(!NOZZLES.includes(nozzle)||!valid(layer,.05,.8)||!valid(nominal,10,50)||!valid(diameter,2,12)||!valid(clearance,.05,.8)||!Array.isArray(bed)||bed.length!==3||!bed.every(n=>valid(n,10,2000)))throw Error('invalid-values');
 let code='';
 if(test==='dimension')code=cube([nominal,nominal,nominal]);
 else if(test==='bridge'){
  let y=0;for(const span of [10,20,30,40]){
   const w=span+8;
   code+=move([0,y,0],'union(){'+cube([w,9,1.2])+cube([4,9,10])+move([span+4,0,0],cube([4,9,10]))+move([0,0,9.8],cube([w,9,1.2]))+'}');
   y+=13;
  }
 }else if(test==='overhang'){
  [30,45,55,65].forEach((angle,i)=>{
   const h=10,run=h*Math.tan(angle*Math.PI/180),w=4;
   const section=[[0,0],[w,0],[w+run,h],[run,h]];
   code+=move([0,i*14,0],'union(){'+cube([w+2,10,1.2])+ 'translate([0,10,.8])rotate([90,0,0])linear_extrude(10)polygon('+JSON.stringify(section)+');}');
  });
 }else if(test==='holes'){
  code='difference(){'+cube([65,16,5]);[3,4,5,6,8].forEach((d,i)=>{code+=move([8+12*i,8,-1],cyl(d,7));});code+='}';
 }else if(test==='wall'){
  code='union(){'+cube([60,20,1.2]);[.5,1,1.5,2,3].forEach((n,i)=>{code+=move([5+12*i,2,1],cube([nozzle*n,16,10]));});code+='}';
 }else if(test==='first'){
  const size=Math.min(22,(Math.min(bed[0],bed[1])-4)/3);if(size<3)throw Error('bed-fit');
  const x=(bed[0]-size)/2-1,y=(bed[1]-size)/2-1;
  for(const [a,b] of [[-x,-y],[x,-y],[-x,y],[x,y],[0,0]])code+=move([a-size/2,b-size/2,0],cube([size,size,layer]));
 }else if(test==='strength'){
  // Integrated pin on a grip block + matching female block, identical
  // engagement length. Shape area differs; this is a comparative coupon.
  const d=diameter,w=d+8,h=8,pinLen=7;
  const profile=(type,extra,z)=>type==='round'?cyl(d+2*extra,z):type==='square'?'translate(['+(-d/2-extra)+','+(-d/2-extra)+',0])'+cube([d+2*extra,d+2*extra,z]):'linear_extrude('+z+')'+(extra?'offset(delta='+extra+')':'')+'polygon('+JSON.stringify(Array.from({length:6},(_,i)=>[d/2*Math.cos(i*Math.PI/3),d/2*Math.sin(i*Math.PI/3)]))+');';
  ['round','square','hex'].forEach((type,i)=>{
   const x=i*(w+4);
   code+=move([x,0,0],'union(){'+cube([w,w,h])+move([w/2,w/2,h-.1],profile(type,0,pinLen+.1))+'}');
   code+=move([x,w+4,0],'difference(){'+cube([w,w,h+2])+move([w/2,w/2,h+2-pinLen-.3],profile(type,clearance,pinLen+1))+'}');
  });
 }else throw Error('invalid-values');
 return code;
}

export function exportCalibration(storage=globalThis.localStorage){
 return JSON.stringify({type:'meshmakery-calibration',version:1,records:loadCalibration(storage)});
}
export function importCalibration(raw,storage=globalThis.localStorage){
 if(typeof raw!=='string'||raw.length>500000)throw Error('invalid-backup');
 const data=JSON.parse(raw);
 if(data?.type!=='meshmakery-calibration'||data.version!==1||!Array.isArray(data.records)||data.records.length>200)throw Error('invalid-backup');
 const records=data.records.map(r=>makeCalibrationRecord(r.profile,r.test,r.result,r.notes,Number.isFinite(r.updated)?r.updated:0));
 const merged=new Map(loadCalibration(storage).map(r=>[r.key,r]));
 for(const r of records)if(!merged.has(r.key)||merged.get(r.key).updated<r.updated)merged.set(r.key,r);
 const rows=[...merged.values()].sort((a,b)=>b.updated-a.updated).slice(0,200);
 storage.setItem(CAL_KEY,JSON.stringify(rows));return records.length;
}
