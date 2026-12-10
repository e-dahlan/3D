import React,{useState} from 'react';
import {Download,ExternalLink,Printer,ChevronDown} from 'lucide-react';
const choices=[['bambu','Bambu Studio'],['orca','OrcaSlicer'],['creality','Creality Print'],['prusa','PrusaSlicer'],['cura','UltiMaker Cura'],['generic','Generic 3MF']];
export default function SlicerExport({lang,ready,plateCount,makeFile,download}){
 const ar=lang==='ar',t=(a,b)=>ar?b:a;
 const [target,setTarget]=useState('bambu'),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[setup,setSetup]=useState(false),[token,setToken]=useState('');
 const directAllowed=plateCount===1||['bambu','orca'].includes(target);
 async function act(direct){setBusy(true);setStatus('');try{const f=await makeFile(target);if(!direct){download(f.data,f.name,f.type);setStatus(t('File exported. Open it in your slicer.','تم تصدير الملف. افتحه في السلايسر.'));}else{
  if(f.format!=='3mf')throw Error(t('Download the multi-plate archive instead.','نزّل أرشيف الأسرّة المتعددة بدلًا من ذلك.'));
  const r=await fetch('http://127.0.0.1:39172/open',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-MeshMakery-Token':token,'X-Slicer':target},body:f.data,signal:AbortSignal.timeout(15000)});
  const j=await r.json();if(!r.ok)throw Error(j.error||'Local bridge unavailable');setStatus(t('File sent to the local slicer bridge.','تم إرسال الملف إلى أداة الربط المحلية.'));
 }}catch(e){setStatus(t('Could not complete: ','تعذر الإكمال: ')+String(e.message||e));}finally{setBusy(false);}}
 return <section className="slicer-export"><strong><Printer size={16}/>{t('Export for your slicer','التصدير للسلايسر')}</strong><select aria-label={t('Slicer','السلايسر')} value={target} onChange={e=>{setTarget(e.target.value);setStatus('')}}>{choices.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select>
 <button className="nav-button" disabled={!ready||busy} onClick={()=>act(false)}><Download size={16}/>{t('Download compatible file','تنزيل ملف متوافق')}{!directAllowed?' · ZIP':' · 3MF'}</button>
 <small>{t('Unsliced geometry. Confirm your machine, material and nozzle in the slicer.','مجسم غير مقطّع؛ راجع إعدادات الطابعة والخامة والنوزل في السلايسر.')}</small>
 <button className="slicer-setup" type="button" aria-expanded={setup} onClick={()=>setSetup(v=>!v)}>{t('Optional: open directly on this computer','اختياري: فتح مباشر على هذا الجهاز')}<ChevronDown size={14}/></button>
 {setup&&<><small>{t('Requires Python 3 and the local bridge. Download the script, configure the slicer executable, run it, then enter its session token. Files stay on your computer.','يتطلب Python 3 وأداة الربط المحلية. نزّل السكربت، وحدد مسار السلايسر عند تشغيله، ثم أدخل رمز الجلسة. تبقى الملفات على جهازك.')}</small><a href={new URL(import.meta.env.BASE_URL+'bridge/meshmakery-slicer.py',location.href).href} download>{t('Download local bridge (.py)','تنزيل أداة الربط المحلية (.py)')}</a><code dir="ltr">python meshmakery-slicer.py --slicer {target} --exe "PATH_TO_SLICER"</code><input aria-label={t('Bridge session token','رمز جلسة الربط')} type="password" value={token} onChange={e=>setToken(e.target.value)} placeholder={t('Session token','رمز الجلسة')}/><button className="nav-button" disabled={!ready||busy||!directAllowed||token.length<20||target==='generic'} onClick={()=>act(true)}><ExternalLink size={15}/>{t('Send to slicer','إرسال للسلايسر')}</button><small>{t('If the browser blocks localhost access, use the download button.','إذا منع المتصفح الوصول المحلي، استخدم زر التنزيل.')}</small></>}
 {status&&<small role="status">{status}</small>}</section>;
}
