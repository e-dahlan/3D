// Category swatches are based on the supplied reference, not official color
// certification. All are user-editable in the miniature decorative model.
export const egyptPlateColors={private:'#439DC7',taxi:'#F28B29',transport:'#C93636',customs:'#F0D531',commercial:'#8A6B55',diplomatic:'#47A550',police:'#294B91'};
export const normalizeEgyptDigits=v=>String(v).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/[^0-9]/g,'').slice(0,4);
