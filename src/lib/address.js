// Saudi short address: four Latin letters and four digits. Preserve zeros.
export function normalizeAddressLetters(v){return String(v).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);}
export function normalizeAddressDigits(v){return String(v).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[^0-9]/g,'').slice(0,4);}
export const validShortAddress=p=>!Object.hasOwn(p,'short_letters')||(/^[A-Z]{4}$/.test(p.short_letters)&&/^[0-9]{4}$/.test(p.short_digits));
