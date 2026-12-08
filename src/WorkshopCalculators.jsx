import JobCosts from './JobCosts.jsx';
import React,{useEffect,useState} from 'react';
import {Calculator, Coins, Zap, Clock3, Weight, Ruler, CheckCircle2, AlertTriangle, RotateCcw, ArrowDownToLine} from 'lucide-react';
import {currencies,materials,money,printCost,filamentSpool} from './lib/workshop-calculators.js';
const ar={
 cost:'حساب تكلفة الطباعة',filament:'حاسبة الفلمنت',costSub:'أدخل الوزن والوقت من السلايسر لكل قطعة، أو استخدم التقدير الهندسي.',filamentSub:'احسب كمية الفلمنت المتبقية وطولها وهل تكفي للطباعة.',currency:'العملة',currencyTip:'أدخل الأسعار بالعملة المحددة؛ تغيير العملة لا يحوّل الأسعار.',actual:'وزن الخامة للقطعة (g)',useModel:'استخدام تقدير المجسم',slicer:'إذا كان الوزن من السلايسر يشمل الدعامات والهدر، اجعل الهدر الإضافي صفرًا.',spool:'سعر بكرة الفلمنت',spoolGrams:'وزن فلمنت البكرة الصافي (g)',hours:'مدة الطباعة للقطعة (ساعات)',watts:'متوسط استهلاك الطابعة (W)',rate:'سعر الكهرباء لكل kWh',machineRate:'تكلفة تشغيل الطابعة لكل ساعة',extras:'تكاليف إضافية للقطعة',waste:'هدر إضافي (%)',copies:'عدد القطع',markup:'إضافة ربح على التكلفة (%)',total:'التكلفة الإجمالية',unit:'تكلفة القطعة',quote:'سعر البيع المقترح',material:'الفلمنت',electricity:'الكهرباء',machine:'تشغيل الطابعة',other:'إضافات',energy:'استهلاك الطاقة للقطعة',weight:'إجمالي الفلمنت',reset:'إعادة ضبط',gross:'وزن البكرة مع الفلمنت (g)',tare:'وزن البكرة الفارغة (g)',required:'الوزن المطلوب للطباعة (g)',diameter:'قطر الفلمنت (mm)',density:'الخامة / الكثافة',remaining:'الفلمنت المتبقي',length:'الطول المتبقي',needed:'الطول المطلوب',enough:'الكمية تكفي حسب المدخلات',short:'الكمية لا تكفي حسب المدخلات',after:'المتبقي بعد الطباعة',invalid:'وزن البكرة الفارغة أكبر من الوزن الإجمالي',note:'هذه حسابات تقديرية تعتمد على مدخلاتك. قياس وزن البكرة الفارغة بنفس النوع يحسّن الدقة.',copyBreakdown:'نسخ تفاصيل التكلفة',copied:'تم النسخ',advanced:'التشغيل والتسعير'
};
const en={
 cost:'Print cost calculator',filament:'Filament calculator',costSub:'Enter slicer weight and print time per item, or use the geometry estimate.',filamentSub:'Check how much filament remains, its length, and whether it is enough.',currency:'Currency',currencyTip:'Enter prices in the selected currency. Changing currency does not convert prices.',actual:'Filament per item (g)',useModel:'Use model estimate',slicer:'If slicer weight includes supports and purge, set extra waste to zero.',spool:'Spool price',spoolGrams:'Net filament on spool (g)',hours:'Print time per item (hours)',watts:'Average printer power (W)',rate:'Electricity price per kWh',machineRate:'Machine cost per hour',extras:'Other cost per item',waste:'Extra waste (%)',copies:'Number of items',markup:'Markup on cost (%)',total:'Total cost',unit:'Cost per item',quote:'Suggested selling price',material:'Filament',electricity:'Electricity',machine:'Machine time',other:'Other costs',energy:'Energy per item',weight:'Total filament',reset:'Reset',gross:'Spool + filament weight (g)',tare:'Empty spool weight (g)',required:'Required for print (g)',diameter:'Filament diameter (mm)',density:'Material / density',remaining:'Filament remaining',length:'Length remaining',needed:'Required length',enough:'Enough filament for the input weight',short:'Not enough filament for the input weight',after:'Remaining after printing',invalid:'Empty spool weight exceeds its measured total weight',note:'Estimates depend on your inputs. Weigh an empty spool of the same type for better accuracy.',copyBreakdown:'Copy cost breakdown',copied:'Copied',advanced:'Operating costs & pricing'
};
const defaults={grams:100,spoolPrice:70,spoolGrams:1000,hours:2,watts:100,rate:0,machineRate:0,extras:0,waste:0,copies:1,markup:0};
const spoolDefaults={gross:650,tare:200,required:100,diameter:1.75,density:1.24};
const num=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('en-US');
function Field({label,value,onChange,min=0,max=100000000,step='any'}){
 return <label>{label}<input type="number" min={min} max={max} step={step} value={value} onChange={e=>onChange(e.target.value===''?'':Math.min(max,Math.max(min,+e.target.value)))} onBlur={()=>{if(value==='')onChange(min)}}/></label>;
}
export function CurrencySelect({lang,currency,setCurrency,label}){
 const names=new Intl.DisplayNames([lang==='ar'?'ar':'en'],{type:'currency'});
 return <label>{label|| (lang==='ar'?'العملة':'Currency')}<select value={currency} onChange={e=>setCurrency(e.target.value)}>{currencies.map(c=><option key={c} value={c}>{c} · {names.of(c)}</option>)}</select></label>;
}
export default function WorkshopCalculators({lang,service,currency,setCurrency,modelGrams,cost,setCost,spool,setSpool}){
 const t=lang==='ar'?ar:en,[copied,setCopied]=useState(false),[multi,setMulti]=useState(!!cost.jobs?.length);
 useEffect(()=>{setCopied(false)},[cost,currency,service]);
 const change=(k,v)=>setCost(o=>({...o,[k]:v})),setS=(k,v)=>setSpool(o=>({...o,[k]:v}));
 const c=printCost(cost),s=filamentSpool(spool),m=v=>money(v,currency);
 const field=(k,min=0,max,step)=> <Field key={k} label={t[k==='grams'?'actual':k==='spoolPrice'?'spool':k]} value={cost[k]} onChange={v=>change(k,v)} min={min} max={max} step={step}/>;
 const spoolField=k=><Field key={k} label={t[k]} value={spool[k]} onChange={v=>setS(k,v)}/>;
 const tabs=service==='cost'?<div className="cost-mode-tabs preview-tabs"><button className={!multi?'active':''} onClick={()=>setMulti(false)}>{lang==='ar'?'حساب سريع':'Quick estimate'}</button><button className={multi?'active':''} onClick={()=>setMulti(true)}>{lang==='ar'?'مشروع وعرض سعر':'Project & quote'}</button></div>:null;
 if(service==='cost'&&multi)return <>{tabs}<JobCosts lang={lang} currency={currency} setCurrency={setCurrency} cost={cost} setCost={setCost}/></>;
 return <>{tabs}<div className="workshop-calculator">
  <section className="workshop-panel calculator-input">
   <div className="calculator-heading"><h2>{service==='cost'?<Calculator size={20}/>:<Weight size={20}/>} {t[service]}</h2><button className="tool" aria-label={t.reset} title={t.reset} onClick={()=>service==='cost'?setCost({...defaults}):setSpool({...spoolDefaults})}><RotateCcw size={17}/></button></div>
   <small>{service==='cost'?t.costSub:t.filamentSub}</small>
   {service==='cost'?<>
    <CurrencySelect lang={lang} currency={currency} setCurrency={setCurrency} label={t.currency}/><small>{t.currencyTip}</small>
    <div className="calculator-fields">{field('grams')}{field('spoolPrice')}{field('spoolGrams',1)}{field('waste',0,1000)}</div>
    {Number.isFinite(modelGrams)&&<button className="nav-button" onClick={()=>change('grams',+modelGrams.toFixed(2))}><ArrowDownToLine size={16}/>{t.useModel} · {num(modelGrams)} g</button>}
    <small>{t.slicer}</small>
    <div className="calculator-subhead"><Clock3 size={16}/>{t.advanced}</div>
    <div className="calculator-fields">{field('hours')}{field('watts')}{field('rate')}{field('machineRate')}{field('extras')}{field('copies',1,100000,1)}{field('markup',0,10000)}</div>
   </>:<>
    <div className="calculator-fields">{spoolField('gross')}{spoolField('tare')}{spoolField('required')}<label>{t.diameter}<select value={spool.diameter} onChange={e=>setS('diameter',+e.target.value)}><option value="1.75">1.75 mm</option><option value="2.85">2.85 mm</option><option value="3">3.00 mm</option></select></label></div>
    <label>{t.density}<select value={spool.density} onChange={e=>setS('density',+e.target.value)}>{materials.map(([v,d])=><option key={v} value={d}>{v} · {d} g/cm³</option>)}</select></label>
    {Number.isFinite(modelGrams)&&<button className="nav-button" onClick={()=>setS('required',+modelGrams.toFixed(2))}>{t.useModel} · {num(modelGrams)} g</button>}
    <small>{t.note}</small>
   </>}
  </section>
  <section className="workshop-panel calculator-output" aria-live="polite">
   {service==='cost'?<>
    <div className="calculator-hero"><Coins size={24}/><span>{t.total}</span><strong dir="ltr">{m(c.total)}</strong><small>{c.count} × {m(c.unit)}</small></div>
    <div className="workshop-stats calculator-summary">{[[t.unit,m(c.unit)],[t.quote,m(c.quote)],[t.weight,num(c.totalWeight)+' g'],[t.energy,num(c.kwh,3)+' kWh']].map(([k,v])=><div key={k}><small>{k}</small><strong dir="ltr">{v}</strong></div>)}</div>
    <div className="calculator-breakdown">{[[t.material,c.filament],[t.electricity,c.electricity],[t.machine,c.machine],[t.other,c.other]].map(([k,v])=><div key={k}><span>{k}</span><span className="breakdown-track"><i style={{width:(c.unit?v/c.unit*100:0)+'%'}}/></span><strong dir="ltr">{m(v*c.count)}</strong></div>)}</div>
    <button className="nav-button" onClick={async()=>{try{await navigator.clipboard.writeText([t.total+': '+m(c.total),t.unit+': '+m(c.unit),t.quote+': '+m(c.quote),t.weight+': '+num(c.totalWeight)+' g',...[ [t.material,c.filament],[t.electricity,c.electricity],[t.machine,c.machine],[t.other,c.other]].map(([k,v])=>k+': '+m(v*c.count))].join('\n'));setCopied(true)}catch{setCopied(false)}}}>{copied?t.copied:t.copyBreakdown}</button>
   </>:<>
    <div className="calculator-hero"><Weight size={24}/><span>{t.remaining}</span><strong dir="ltr">{num(s.remaining)} g</strong><small dir="ltr">{num(s.meters)} m</small></div>
    <div className="workshop-stats calculator-summary">{[[t.length,num(s.meters)+' m'],[t.needed,num(s.requiredMeters)+' m'],[t.after,num(s.after)+' g']].map(([k,v])=><div key={k}><small>{k}</small><strong dir="ltr">{v}</strong></div>)}</div>
    <div className={'workshop-note '+(s.enough&&+spool.gross>=+spool.tare?'':'warn')}>{s.enough&&+spool.gross>=+spool.tare?<CheckCircle2 size={18}/>:<AlertTriangle size={18}/>} {+spool.gross<+spool.tare?t.invalid:s.enough?t.enough:t.short}</div>
    <div className="spool-meter" role="meter" aria-label={t.remaining} aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.remaining?Math.min(100,+spool.required/s.remaining*100):0}><i style={{width:(s.remaining?Math.min(100,+spool.required/s.remaining*100):0)+'%'}} className={s.enough?'':'warn'}/></div>
   </>}
  </section>
 </div></>
}
export {defaults as defaultCost,spoolDefaults as defaultSpool};
