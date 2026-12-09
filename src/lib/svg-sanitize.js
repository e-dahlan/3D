// A geometry-only SVG subset, no scripts, images, fonts, CSS or references.
export function sanitizeSVG(source){
 if(typeof source!=='string'||source.length>500000||/<!DOCTYPE|<!ENTITY/i.test(source))throw Error('invalid-svg');
 const doc=new DOMParser().parseFromString(source,'image/svg+xml'),root=doc.documentElement;
 if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error('invalid-svg');
 const allowed=new Set(['svg','g','path','rect','circle','ellipse','polygon','polyline','line','title','desc']);
 const attrs=new Set(['viewBox','width','height','x','y','x1','x2','y1','y2','cx','cy','r','rx','ry','d','points','transform','fill','fill-rule','stroke','stroke-width','stroke-linejoin','stroke-linecap','stroke-miterlimit','opacity','fill-opacity','stroke-opacity','display','visibility','preserveAspectRatio','version']);
 let count=0;
 function clean(el){
  if(++count>2500||!allowed.has(el.localName)||el.namespaceURI!=='http://www.w3.org/2000/svg')throw Error('invalid-svg');
  for(const attr of [...el.attributes]){
   if(attr.name==='xmlns')continue;
   if(attr.name==='style'){
    for(const entry of attr.value.split(';')){
     const i=entry.indexOf(':');if(i<0)continue;
     const key=entry.slice(0,i).trim(),value=entry.slice(i+1).trim();
     if(!attrs.has(key)||/url\s*\(|[<>]/i.test(value))throw Error('invalid-svg');
     el.setAttribute(key,value);
    }el.removeAttribute(attr.name);continue;
   }
   if(!attrs.has(attr.name)||/url\s*\(|[<>]/i.test(attr.value))throw Error('invalid-svg');
  }
  for(const child of [...el.children])clean(child);
 }
 clean(root);
 const xml=new XMLSerializer().serializeToString(root);
 if(!/<(?:path|rect|circle|ellipse|polygon|polyline|line)\b/.test(xml))throw Error('invalid-svg');
 return xml;
}
