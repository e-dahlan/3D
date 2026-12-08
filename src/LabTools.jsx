import React,{useEffect,useRef,useState,lazy,Suspense} from 'react';
import {MapPin,Upload,Sun,ChevronLeft,ChevronRight,Plus,Minus,RotateCw,ExternalLink,AlertTriangle} from 'lucide-react';
import {crazyBlocks,decodeCrazyLayout,decodeAudioData,readAudioFile,decodeMapData,mazeData,wheelLetters,normalizeSecret,familyNodes} from './lib/lab-data.js';
import {illusionViewPolygons} from './lib/illusion-layout.js';
import {fetchLocationData} from './lib/lab-map.js';
const LocationMap=lazy(()=>import('./LocationMap.jsx'));
const tr=(lang,ar,en)=>lang==='ar'?ar:en;
export const labGuides={
 lab_sweep:['حروف منحنية فوق قاعدة قابلة للتخصيص. اختر لونًا موحدًا أو ميّز الوجه أو القاعدة أو جسم الحروف، أو لوّن كل جزء بشكل مستقل من ألوان الفلمنت. اضبط سماكة الوجه من التفاصيل. للـ AMS/CFS تُطبع الأجزاء متطابقة، وللطباعة المنفصلة تُنشأ تجاويف في القاعدة وجسم الحروف مع ألسنة إدخال مطابقة. اضبط الخلوص حسب طابعتك. قد تحتاج التفاصيل الدقيقة إلى لاصق.','Curved lettering above a customizable plinth. Choose a single color, highlight only the faces, base or letter bodies, or set all three colors independently. Set face thickness in Details. AMS/CFS prints aligned parts; in separate-color mode matching sockets and tongues are generated. Adjust clearance for your printer. Very fine details may need adhesive.'],
 lab_illusion:['الخط الكوفي السميك هو الخيار الافتراضي للعربية. تُنزّل أجسام الحروف إلى مستوى القاعدة، وتُدمج النقاط والهمزات مباشرة مع حروفها دون أعمدة أو وصلات إضافية. تتغير بعض نسب الحروف والنقاط قليلًا لتصبح قابلة للارتكاز. راجع المنظورين الفعليين أدناه، وجرّب خطًا آخر إن تعذّر إنشاء المجسم. قد تحتاج البروزات إلى دعم مؤقت في السلايسر.','Bold Kufi is the default Arabic font. Letter bodies are grounded and dots and hamzas touch their own glyphs directly, without added connector bars or posts. Some proportions and dot positions are adjusted for support. Inspect both real projections below and try another font if generation fails. Overhangs may still need slicer supports.'],
 lab_crazy:['حروف ذات وجوه متدرجة وميول وأحجام متنوعة مع ٣٦ زخرفة هندسية بأسماء واضحة. عدّل كل وحدة من محرر الحروف، وفعّل الوصلات لتثبيت الأجزاء المنفصلة.','Kinetic lettering with tapered faces, adjustable tilts and 36 named geometric icons. Customize each glyph in the editor and enable links to connect loose pieces.'],
 lab_cryptex:['صندوق ألغاز للهدايا وليس قفل حماية. اطبع الحلقات منفردة، أدخلها بالترتيب على الغلاف وثبّت حلقة الاحتجاز بالغراء دون لصق الحلقات الدوارة. حاذِ كلمة المرور مع العلامة ثم اسحب القلب.','A gift puzzle, not a security lock. Thread the wheels in order over the sleeve; glue the retaining collar to the sleeve only. Align the word with the mark and pull the core.'],
 lab_shadow:['ضع مصباح LED صغيرًا يعمل بالبطارية في الحامل، وجّه الضوء إلى القالب ثم إلى الحائط. المعاينة تحسب إسقاط مثلثات المجسم من مصدر ضوء نقطي؛ قد تختلف النتيجة حسب حجم المصباح والسطح. لا تستخدم لهبًا.','Place a small battery LED in the cradle, aimed through the stencil toward a wall. Preview projects actual mesh triangles from a point source; real results depend on LED size and surface. No flames.'],
 lab_family:['كل اسم لوحة مستقلة بفتحتَي تثبيت وتجويفَين خلفيين. ركّب ألسنة الفروع في التجاويف واستخدم مسامير صغيرة أو لاصقًا جداريًا. عند التوسع يمكن إعادة طباعة الفروع المتأثرة فقط.','Each engraved plaque has two attachment holes and sockets at the rear. Fit branch pegs into sockets; mount with small screws or removable adhesive. Reprint affected connectors when expanding.'],
 lab_heritage:['ثلاثة أساليب مستوحاة من العمارة السعودية، وليست نسخة لمبنى تاريخي. في الطباعة المنفصلة تركب الزخارف والأسماء في التجاويف المخصصة لها.','Three original Saudi architectural-inspired reliefs, not replicas of historical buildings. In separate-color mode details fit their matching recesses.'],
 lab_rose:['ركّب القرص الحلزوني فوق القاعدة، ثم دليل الحركة، ثم البتلات بحيث يدخل كل دبوس في المسار. ثبّت الدليل على المحور دون لصق القرص. أدر القرص الخارجي لتفتح البتلات. جرّب الخلوص قبل تجميع الهدية.','Place the spiral cam on the base, fit the keyed guide plate, then seat each petal follower in its slot. Secure the guide to the axle without gluing the cam. Turn the exposed cam rim to open. Test clearances first.'],
 lab_voice:['يُحلل التسجيل محليًا، ولا يُرفع الملف الصوتي. الرابط الاختياري يولّد QR حقيقيًا ولا يستضيف الصوت. العينة الافتراضية ليست تسجيلًا. استخدم لونين متباينين للرمز ويفضل AMS/CFS.','Audio is decoded locally. The optional URL makes a real QR code; the website does not host the recording. The initial waveform is a demo. Use high contrast and preferably AMS/CFS for QR.'],
 lab_maze:['اطبع الأسطوانة والغطاء منفصلين؛ أدخل دبوس الغطاء من فتحة بداية المسار بالأعلى، وحرّك الغطاء بالتدوير والرفع/الخفض للوصول إلى نهاية المتاهة. استخدم خلوصًا يناسب طابعتك؛ لا يُستخدم كقفل أمان.','Print the cylinder and lid separately. Insert the lid follower through the upper entry and rotate/lift/lower along the path. Test fit on your printer; not a security lock.'],
 lab_map:['العينة الأولى توضيحية وليست خريطة حقيقية. اختر نقطة من الخريطة ثم حمّل بيانات المنطقة؛ الارتفاعات التقريبية والمباني تعتمد على توفر البيانات. تُطلب بيانات التضاريس والمباني عند الضغط على تحميل.','The initial sample is illustrative, not a real location. Pick a point and load area data. Buildings and approximate elevations depend on available data; Elevation and building data are requested when you press Load.']
};
function ShadowProjection({params,exact,lang}){
 const canvas=useRef();
 useEffect(()=>{const node=canvas.current,mesh=exact?.find(m=>m.part==='mask');if(!node||!mesh)return;
  const ctx=node.getContext('2d'),W=node.width,H=node.height,L=Number(params.light_distance)||70,D=Number(params.wall_distance)||180,Z=params.height/2+7,view=new DataView(mesh.buffer),n=view.getUint32(80,true);
  const project=(at)=>{const x=view.getFloat32(at,true),y=view.getFloat32(at+4,true),z=view.getFloat32(at+8,true),k=(L+D)/(L+y);return [x*k,(z-Z)*k];};
  const scale=Math.min(W/(params.width*(1+D/L)*1.35),H/(params.height*(1+D/L)*1.4));
  const g=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#fff5d6');g.addColorStop(1,'#977847');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#292723';for(let i=0;i<n;i++){ctx.beginPath();for(let j=0;j<3;j++){const [x,y]=project(84+i*50+12+j*12);if(j)ctx.lineTo(W/2+x*scale,H/2-y*scale);else ctx.moveTo(W/2+x*scale,H/2-y*scale);}ctx.closePath();ctx.fill();}
 },[params,exact]);
 return <div className="lab-panel"><strong><Sun size={16}/> {tr(lang,'معاينة الإسقاط على الجدار','Wall projection preview')}</strong>{exact?<canvas className="lab-shadow-canvas" ref={canvas} width="640" height="320" aria-label={tr(lang,'الإسقاط المحسوب','Calculated light projection')}/>:<p>{tr(lang,'حدّث المجسم لعرض ظلّ النص.','Render the model to see its projected text.')}</p>}<small>{tr(lang,'مصدر ضوء نقطي تقريبي · عرض الإسقاط','Ideal point light · projection width')} ≈ {Math.round(params.width*(1+params.wall_distance/params.light_distance))} mm</small></div>;
}
function CryptexPreview({params,change,lang}){
 let wheels=[];try{wheels=wheelLetters(params.secret_word)}catch{}
 if(!wheels.length)return null;
 const raw=String(params.wheel_turns||'').split(',').map(Number),steps=wheels.map((_,i)=>params.locked_preview?(raw.length===wheels.length?((raw[i]%12)+12)%12:(i%3+1)):0);
 function step(i,n){const next=steps.map((v,j)=>j===i?(v+n+12)%12:v);change('wheel_turns',next.join(','));if(!params.locked_preview)change('locked_preview',true);}
 const solved=steps.every(n=>n===0);
 return <div className="lab-panel"><strong>{tr(lang,'جرّب الحلقات','Try the wheels')}</strong><div className="lab-wheels">{wheels.map((w,i)=><div key={i}><button type="button" aria-label={'+'+(i+1)} onClick={()=>step(i,1)}><Plus size={14}/></button><b>{w[steps[i]]}</b><button type="button" aria-label={'−'+(i+1)} onClick={()=>step(i,-1)}><Minus size={14}/></button></div>)}</div><small>{solved?tr(lang,'الكلمة صحيحة — يمكن سحب القلب.','Correct word — the core can be withdrawn.'):tr(lang,'دوّر الحلقات لتطابق كلمة السر.','Turn the rings to align your chosen word.')}</small><button className="nav-button" onClick={()=>{change('locked_preview',false);change('wheel_turns','')}}>{tr(lang,'عرض الكلمة الصحيحة','Align secret word')}</button></div>;
}
function IllusionViews({params,exact,lang,onView}){
 const canvases=useRef([]);
 const mesh=exact?.find(m=>m.part==='sculpture'||m.part==='unified');
 useEffect(()=>{
  if(!mesh)return;
  for(let j=0;j<2;j++){
   const node=canvases.current[j];if(!node)continue;
   const ctx=node.getContext('2d'),W=node.width,H=node.height;
   const polygons=illusionViewPolygons(mesh.buffer,j,Number(params.thickness)+.49);
   ctx.fillStyle='#11151b';ctx.fillRect(0,0,W,H);
   if(!polygons.length)continue;
   const b=polygons.reduce((b,p)=>p.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],b),[Infinity,Infinity,-Infinity,-Infinity]);
   const scale=Math.min((W-42)/Math.max(.1,b[2]-b[0]),(H-28)/Math.max(.1,b[3]-b[1]));
   const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
   ctx.fillStyle=params.sculpture_color||'#E9A957';const path=new Path2D();
   // Give every polygon the same winding so overlapping face projections
   // form a filled union, rather than cancelling each other.
   for(let p of polygons){
    const area=p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0);
    if(area<0)p=[...p].reverse();
    p.forEach(([x,y],i)=>path[i?'lineTo':'moveTo'](W/2+(x-cx)*scale,H/2-(y-cy)*scale));path.closePath();
   }
   ctx.fill(path);
  }
 },[mesh,params.thickness,params.sculpture_color]);
 const names=[params.label,params.second_text];
 return <div className="lab-panel illusion-views"><strong>{tr(lang,'معاينة الاسمين من الزاويتين','Both exact viewing angles')}</strong>
 {mesh?<>{names.map((name,i)=><div className="illusion-view" key={i}><div><b>{tr(lang,i?'الاسم الثاني':'الاسم الأول',i?'Second name':'First name')}</b><span dir="auto">{name}</span></div><canvas width="480" height="140" className="lab-shadow-canvas" ref={el=>canvases.current[i]=el} aria-label={tr(lang,'الإسقاط الفعلي: ','Actual projection: ')+name}/><button type="button" className="nav-button" onClick={()=>onView?.(i?'side':'front')}>{tr(lang,'عرض هذه الزاوية في المجسم','View this angle in 3D')}</button></div>)}<small>{tr(lang,'إسقاط هندسي فعلي من ملف المجسم دون القاعدة.','Actual mesh projection, excluding the plinth.')}</small></>:<p>{tr(lang,'بانتظار تكوين المجسم لعرض الاسمين.','Waiting for exact geometry to preview both names.')}</p>}
 </div>;
}
function MazePreview({params,lang}){
 const [show,setShow]=useState(false),{points,decoys}=mazeData(params);const min=Math.min(...points.map(p=>p[0]),...decoys.flat().map(p=>p[0]))-20,max=Math.max(...points.map(p=>p[0]),...decoys.flat().map(p=>p[0]))+20;
 const p=([a,z])=>[26+(a-min)/(Math.max(80,max-min))*288,18+(1.11-z)/1.11*140];
 return <div className="lab-panel"><strong>{tr(lang,'مخطط المسار','Unwrapped maze path')}</strong><button className="nav-button" onClick={()=>setShow(v=>!v)}>{show?tr(lang,'إخفاء الحل','Hide solution'):tr(lang,'عرض الحل','Reveal solution')}</button>{show&&<svg viewBox="0 0 340 182" className="lab-maze-map" role="img" aria-label={tr(lang,'مسار الحل','Solution path')}><rect x="8" y="5" width="324" height="170" rx="6" fill="#222932" stroke="#576475"/>{decoys.map((d,i)=><polyline key={i} points={d.map(p).map(x=>x.join(',')).join(' ')} fill="none" stroke="#7e8b9a" strokeWidth="5" strokeLinecap="round"/>)}<polyline points={points.map(p).map(x=>x.join(',')).join(' ')} fill="none" stroke="#ffa362" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/><circle cx={p(points[0])[0]} cy={p(points[0])[1]} r="5" fill="#78e1ac"/><circle cx={p(points.at(-1))[0]} cy={p(points.at(-1))[1]} r="5" fill="#ffb158"/></svg>}</div>;
}
function VoiceUpload({params,change,lang}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[filename,setFilename]=useState('');
 const upload=async f=>{if(!f)return;setBusy(true);setError('');try{change('audio_data',await readAudioFile(f));setFilename(f.name);}catch(e){setError(tr(lang,'تعذر قراءة التسجيل (حد 25 ميجابايت، 5 دقائق).','Unable to decode audio (25 MB, 5 min limit).'));}finally{setBusy(false);}};
 return <div className="lab-panel"><strong><Upload size={16}/> {tr(lang,'رفع تسجيل صوتي','Upload an audio recording')}</strong><p>{tr(lang,'MP3 أو WAV أو M4A حسب دعم المتصفح · معالجة محلية','MP3, WAV or M4A depending on browser · local decoding')}</p><input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg" disabled={busy} onChange={e=>{upload(e.target.files?.[0]);e.target.value='';}}/><small>{busy?tr(lang,'جارٍ تحليل التسجيل…','Decoding audio…'):decodeAudioData(params.audio_data)?filename||tr(lang,'التسجيل المحوّل محفوظ محليًا','Local waveform loaded'):tr(lang,'تُعرض الآن موجة تجريبية','Demo waveform shown')}</small>{decodeAudioData(params.audio_data)&&<button className="nav-button" onClick={()=>{change('audio_data','');setFilename('')}}>{tr(lang,'إزالة التسجيل','Remove recording')}</button>}{error&&<p role="alert" className="lab-error">{error}</p>}</div>;
}
function MapSelector({params,change,lang}){
 const actual=decodeMapData(params.map_data);
 const [lat,setLat]=useState(String(actual?.latitude??26.4207)),[lon,setLon]=useState(String(actual?.longitude??50.0888)),[meters,setMeters]=useState(550),[showMap,setShowMap]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const abort=useRef(),visibleFeatures=useRef(null);useEffect(()=>()=>abort.current?.abort(),[]);
 const valid=Number.isFinite(+lat)&&Number.isFinite(+lon)&&Math.abs(+lat)<80&&Math.abs(+lon)<179.8&&lat.trim()&&lon.trim();
 const choose=([a,b])=>{if(Math.abs(a)<80&&Math.abs(b)<179.8){setLat(a.toFixed(6));setLon(b.toFixed(6));}};
 const fetchData=async()=>{if(!valid||busy)return;setBusy(true);setNotice('');abort.current?.abort();abort.current=new AbortController();try{const r=await fetchLocationData(+lat,+lon,meters,params.width,abort.current.signal,visibleFeatures.current?.()||[]);change('map_data',JSON.stringify(r.data));change('caption',r.data.latitude.toFixed(4)+', '+r.data.longitude.toFixed(4));setNotice(r.data.buildings.length?tr(lang,`تم تحميل ${r.data.buildings.length} مبنى من ${r.buildingSource} · ${r.elevationAvailable?'الارتفاعات متاحة':'ارتفاع التضاريس غير متاح'}`,`Loaded ${r.data.buildings.length} footprints from ${r.buildingSource} · ${r.elevationAvailable?'elevation available':'terrain elevation unavailable'}`)+(!r.complete?tr(lang,' · تغطية جزئية',' · partial coverage'):''):tr(lang,'لم نجد مباني قابلة للطباعة داخل المنطقة المحددة. غيّر النقطة أو وسّع المنطقة.','No printable building footprints found in the selected area. Move the pin or expand the area.'));
 }catch(e){if(!abort.current.signal.aborted)setNotice(e.message==='BUILDINGS_UNAVAILABLE'?tr(lang,'تعذر تحميل المباني. لم يتم استبدال مجسمك بأرضية فارغة؛ حاول مرة أخرى.','Could not load building data. Your model has not been replaced by an empty slab; retry.'):tr(lang,'تعذر الوصول إلى مصادر البيانات؛ جرب لاحقًا أو استورد بيانات محفوظة.','Data services unavailable; try later or import saved data.'));}finally{setBusy(false);}};
 return <div className="lab-panel"><strong><MapPin size={16}/> {tr(lang,'اختر موقع الذكرى','Choose memory location')}</strong><small className="lab-data-state">{actual?tr(lang,'بيانات موقع فعلية أو مستوردة','Location data loaded')+' · '+tr(lang,`${actual.buildings.length} مبنى`,`${actual.buildings.length} buildings`):tr(lang,'عينة توضيحية — ليست خريطة موقع حقيقي','Illustrative demo — not a real site')}</small><div className="lab-coords"><label>LAT<input type="number" step=".0001" value={lat} onChange={e=>setLat(e.target.value)}/></label><label>LON<input type="number" step=".0001" value={lon} onChange={e=>setLon(e.target.value)}/></label></div>
 <button className="nav-button" disabled={!valid} onClick={()=>setShowMap(v=>!v)}>{showMap?tr(lang,'إخفاء الخريطة','Hide map'):tr(lang,'فتح الخريطة لاختيار نقطة','Open map and choose a point')}</button>
 {showMap&&<Suspense fallback={<small>{tr(lang,'جارٍ فتح الخريطة…','Opening map…')}</small>}><LocationMap point={valid?[+lat,+lon]:[26.4207,50.0888]} onChoose={choose} lang={lang} meters={meters} featuresRef={visibleFeatures}/></Suspense>}

 <label>{tr(lang,'عرض المنطقة بالمتر','Area width (metres)')}<select value={meters} onChange={e=>setMeters(+e.target.value)}><option value="250">250 m</option><option value="550">550 m</option><option value="900">900 m</option><option value="1500">1500 m</option></select></label>
 <button className="nav-button" disabled={!valid||busy} onClick={fetchData}><RotateCw size={15}/>{busy?tr(lang,'جارٍ تحميل البيانات…','Loading data…'):tr(lang,'تحميل المباني والارتفاعات','Load buildings & elevation')}</button><small>{tr(lang,'تُرسل طلبات عرض الخريطة إلى OpenFreeMap أو OpenStreetMap؛ تحميل المباني والتضاريس يستخدم OpenFreeMap وOpenStreetMap وOpen-Meteo.','Map viewing requests go to OpenFreeMap or OpenStreetMap; loading buildings and terrain uses OpenFreeMap, OpenStreetMap and Open-Meteo.')}</small>
 <div className="lab-map-attribution"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · <a href="https://open-meteo.com/en/docs/elevation-api" target="_blank" rel="noreferrer">Open-Meteo / Copernicus DEM</a></div>
 {actual&&actual.source!=='demo'&&<small>{tr(lang,'حقوق البيانات لا تُطبع على وجه المجسم. عند عرض أو توزيع المجسم علنًا، ضع رابط openstreetmap.org/copyright ونسبة البيانات إلى OpenStreetMap على بطاقة أو ملصق مرافق.','Map credits are not printed on the model. When publicly displaying or distributing a print, include OpenStreetMap attribution and openstreetmap.org/copyright on a label or accompanying tag.')}</small>}
 {notice&&<p role="status">{notice}</p>}
 <label className="lab-import">{tr(lang,'استيراد بيانات موقع JSON محفوظة','Import saved location JSON')}<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>250000)throw Error('size');const raw=await f.text(),d=decodeMapData(raw);if(!d)throw Error('format');change('map_data',JSON.stringify(d));if(Number.isFinite(d.latitude)&&Number.isFinite(d.longitude)){setLat(String(d.latitude));setLon(String(d.longitude));}setNotice(tr(lang,'تم استيراد البيانات','Data imported'));}catch{setNotice(tr(lang,'ملف بيانات غير صالح','Invalid data file'));}e.target.value='';}}/></label>
 {actual&&<><button className="nav-button" onClick={()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(actual)],{type:'application/json'}));a.href=url;a.download='memory-location.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}>{tr(lang,'حفظ بيانات الموقع','Save location data')}</button><button className="nav-button" onClick={()=>{change('map_data','');change('caption',tr(lang,'نموذج توضيحي','Illustrative sample'));setNotice('')}}>{tr(lang,'العودة للعينة','Reset to demo')}</button></>}
 </div>;
}
function CrazyEditor({params,change,lang}){
 const rows=crazyBlocks(params),[selected,setSelected]=useState(0),i=Math.min(selected,rows.length-1),r=rows[i];
 const update=(at,value)=>{const items=rows.map(x=>[x[2],x[4],x[6],x[7],x[5],x[8]]);items[i][at]=value;change('crazy_layout',JSON.stringify({label:String(params.label||'دحلان').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,65),items}));};
 return <details className="lab-panel"><summary>{tr(lang,'تخصيص كل حرف أو كلمة','Customize each letter or word')}</summary><div className="lab-blocks">{rows.map((x,j)=><button type="button" key={j} className={'nav-button '+(i===j?'active':'')} onClick={()=>setSelected(j)}>{x[0]}</button>)}</div>{[[5,r[8],-1,1,.05,'الإزاحة الأفقية','Horizontal shift'],[0,r[2],-1,1,.05,'الإزاحة الرأسية','Vertical shift'],[1,r[4],-1,1,.05,'الميل','Tilt'],[2,r[6],.45,1.25,.05,'الحجم','Size'],[3,r[7],.5,1.5,.05,'البروز','Relief']].map(([at,v,min,max,step,ar,en])=><label key={at}>{tr(lang,ar,en)}<input type="range" min={min} max={max} step={step} value={v} onChange={e=>update(at,+e.target.value)}/></label>)}<button className="nav-button" onClick={()=>change('crazy_layout','')}>{tr(lang,'استعادة التوزيع التلقائي','Reset automatic layout')}</button><small>{tr(lang,'تتحرك مجموعات الحروف العربية المتصلة كوحدة واحدة حتى لا تتكسّر الكتابة.','Joined Arabic glyph clusters move as one unit without breaking script.')}</small></details>;
}
export default function LabTools({model,params,change,exact,lang,onView}){
 const guide=labGuides[model];if(!guide)return null;
 return <><div className="lab-guide"><span className="lab-guide-label"><AlertTriangle size={15}/>{tr(lang,'مختبر الابتكار · نموذج تجريبي','DAHLAN LAB · Experimental')}</span><p>{guide[lang==='ar'?0:1]}</p><small>{tr(lang,'راجع السلايسر واطبع اختبار خلوص قبل الطباعة النهائية.','Review in your slicer and run a small fit test before the final print.')}</small></div>
 {model==='lab_cryptex'&&<CryptexPreview {...{params,change,lang}}/>}
 {model==='lab_illusion'&&<IllusionViews {...{params,exact,lang,onView}}/>}
 {model==='lab_shadow'&&<ShadowProjection {...{params,exact,lang}}/>}
 {model==='lab_maze'&&<MazePreview {...{params,lang}}/>}
 {model==='lab_crazy'&&<CrazyEditor {...{params,change,lang}}/>}
 {model==='lab_voice'&&<VoiceUpload key={model} {...{params,change,lang}}/>}
 {model==='lab_map'&&<MapSelector key={model} {...{params,change,lang}}/>}
 </>;
}
