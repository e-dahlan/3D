// All money inputs use the selected currency. No exchange-rate conversion.
export const currencies=['SAR','AED','KWD','BHD','QAR','OMR','USD','EUR','GBP','CAD','AUD','JPY','CNY','INR','PKR','EGP','JOD','IQD','MAD','TND','DZD','TRY','CHF','SEK','NOK','PLN','BRL','MXN','ZAR','IDR','MYR','SGD','KRW'];
export const materials=[['PLA',1.24],['PETG',1.27],['ABS',1.04],['ASA',1.07],['TPU',1.21],['PA (Nylon)',1.14],['PC',1.2],['PP',.9],['PVA',1.23],['HIPS',1.04]];
const nonnegative=n=>Number.isFinite(+n)?Math.max(0,+n):0;
export function money(value,currency='SAR'){
 return new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:Math.max(2,new Intl.NumberFormat('en-US',{style:'currency',currency}).resolvedOptions().maximumFractionDigits)}).format(value);
}
export function printCost({grams=0,spoolPrice=0,spoolGrams=1000,hours=0,watts=0,rate=0,machineRate=0,extras=0,waste=0,copies=1,markup=0}={}){
 const count=Math.max(1,Math.floor(nonnegative(copies))),weight=nonnegative(grams)*(1+nonnegative(waste)/100),filament=weight/Math.max(.001,nonnegative(spoolGrams))*nonnegative(spoolPrice);
 const kwh=nonnegative(hours)*nonnegative(watts)/1000,electricity=kwh*nonnegative(rate),machine=nonnegative(hours)*nonnegative(machineRate),other=nonnegative(extras),unit=filament+electricity+machine+other;
 return {count,weight,filament,kwh,electricity,machine,other,unit,total:unit*count,totalWeight:weight*count,quote:unit*count*(1+nonnegative(markup)/100)};
}
export function filamentSpool({gross=0,tare=0,required=0,diameter=1.75,density=1.24}={}){
 const remaining=Math.max(0,nonnegative(gross)-nonnegative(tare)),gPerM=Math.PI*(Math.max(.001,nonnegative(diameter))/2)**2*Math.max(.001,nonnegative(density));
 return {remaining,meters:remaining/gPerM,requiredMeters:nonnegative(required)/gPerM,after:remaining-nonnegative(required),enough:remaining>=nonnegative(required),gPerM};
}
