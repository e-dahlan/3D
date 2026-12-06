export const regionalPlateIds=['uae_plate','bahrain_plate','qatar_plate','kuwait_plate','jordan_plate'];
export const isRegionalPlate=id=>regionalPlateIds.includes(id);
export const serialLimit=id=>['bahrain_plate','qatar_plate'].includes(id)?6:5;
export const normalizePlateNumbers=(value,max=6)=>String(value).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[^0-9]/g,'').slice(0,max);
export const normalizePlateCode=value=>String(value).toUpperCase().replace(/[^A-Z]/g,'').slice(0,2);
export const numericEmirate=emirate=>['AbuDhabi','Sharjah'].includes(emirate);
export const emirateAccent={Dubai:'#BA1E32',AbuDhabi:'#BB2938',Sharjah:'#E47D27',Ajman:'#B82C38',UmmAlQuwain:'#24804B',RasAlKhaimah:'#B82C38',Fujairah:'#24804B'};
export function validRegionalPlate(model,p){
 if(!isRegionalPlate(model))return true;
 if(!/^[0-9]{1,6}$/.test(p.plate_serial)||p.plate_serial.length>serialLimit(model))return false;
 if(model==='uae_plate')return numericEmirate(p.emirate)?/^[0-9]{1,2}$/.test(p.region_number):/^[A-Z]{1,2}$/.test(p.emirate_code);
 if(['kuwait_plate','jordan_plate'].includes(model))return /^[0-9]{1,2}$/.test(p.region_number);
 return true;
}
