// Lexical reader: top-level literal assignments, not local/module variables.
const atom=/("(?:\\.|[^"\\])*"|true\b|false\b|[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?)/iy;
const literal=/^(?:"(?:\\.|[^"\\])*"|true|false|[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?)$/i;
const decode=s=>{if(s[0]==='"'){try{return JSON.parse(s)}catch{return s.slice(1,-1).replace(/\\(["\\])/g,'$1')}}return s==='true'?true:s==='false'?false:Number(s)};
export const encode=v=>typeof v==='string'?JSON.stringify(v):String(v);
const splitList=s=>s.match(/"(?:\\.|[^"\\])*"\s*(?::[^,]+)?|[^,]+/g)?.map(x=>x.trim()).filter(Boolean)||[];
function metadata(name,value,comment){
  const contents=comment.match(/\[([^\]]*)\]/)?.[1], note=comment.replace(/\s*\[[^\]]*\]\s*/g,' ').trim();
  const p={name,value,type:typeof value==='boolean'?'boolean':typeof value==='number'?'number':/^#[\da-f]{6}$/i.test(value)?'color':'text',note};
  if(contents!==undefined){
    const r=contents.split(':').map(s=>s.trim());
    if(typeof value==='number' && [2,3].includes(r.length) && r.every(x=>x!==''&&Number.isFinite(+x))){
      const [min,step,max]=r.length===2?[+r[0],1,+r[1]]:r.map(Number);
      if(min<max&&step>0){Object.assign(p,{type:'range',min,step,max});return p;}
    }
    const options=splitList(contents).map(s=>{
      const m=s.match(/^("(?:\\.|[^"\\])*"|[^:]+?)(?:\s*:\s*(.+))?$/);
      const v=m?.[1]?.trim()??s;
      return {value:literal.test(v)?decode(v):v,label:m?.[2]?.trim()||String(literal.test(v)?decode(v):v)};
    });
    if(options.length && options.some(o=>Object.is(o.value,value))){p.type='select';p.options=options;}
  }
  return p;
}
export function parseCustomizer(source){
  const token=/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|[A-Za-z_$][\w$]*|[{}()[\];=]|\s+|./gy;
  const params=[], names=new Set();let depth=0,section='General',note='',end=0,previous=';';
  while(end<source.length){token.lastIndex=end; const t=token.exec(source);if(!t)break; const s=t[0],idx=t.index;end=token.lastIndex;
    if(/^\s+$/.test(s))continue;
    if(s.startsWith('/*')){if(depth===0){const m=s.match(/^\/\*\s*\[([^\]]+)\]\s*\*\/$/);if(m)section=m[1].trim();}continue;}
    if(s.startsWith('//')){if(depth===0)note=s.slice(2).trim();continue;}
    if(s==='{'||s==='('||s==='[')depth++;
    if(s==='}'||s===')'||s===']')depth=Math.max(0,depth-1);
    if(depth===0&&/^[A-Za-z_]\w*$/.test(s)&&[';','}'].includes(previous)){
      const equal=source.slice(end).match(/^\s*=\s*/);
      if(equal){
        const start=end+equal[0].length;atom.lastIndex=start;const a=atom.exec(source);
        if(a){const after=source.slice(atom.lastIndex).match(/^\s*;/);if(after){
          const finish=atom.lastIndex, semicolon=finish+after[0].length;
          const inline=source.slice(semicolon).match(/^[ \t]*\/\/([^\r\n]*)/);
          const p=metadata(s,decode(a[0]),inline?.[1]?.trim()||'');
          if(!names.has(s)){params.push({...p,section,hidden:section.toLowerCase()==='hidden'||s==='export_part',note:p.note||note,start,end:finish});names.add(s);}
          end=semicolon+(inline?.[0].length||0);previous=';';note='';continue;
        }}
      }
    }
    previous=s;note='';
  }
  return params;
}
export const defaults=source=>Object.fromEntries(parseCustomizer(source).map(p=>[p.name,p.value]));
export function partsOf(source){
  const param=parseCustomizer(source).find(p=>p.name==='export_part');
  if(!param)return [];
  const declared=param.options?.map(o=>o.value).filter(v=>/^part_\d+$/.test(String(v)))||[];
  const inferred=[...source.matchAll(/(?:\bexport_part\s*==\s*"(part_\d+)"|"(part_\d+)"\s*==\s*export_part\b)/g)].map(m=>m[1]||m[2]);
  return [...new Set([...declared,...inferred])].sort((a,b)=>Number(a.slice(5))-Number(b.slice(5)));
}
export function rewriteSource(source,values,transform=v=>v){
  for(const p of parseCustomizer(source).reverse()){
    if(!Object.hasOwn(values,p.name))continue;
    const val=transform(values[p.name],p);
    source=source.slice(0,p.start)+encode(val)+source.slice(p.end);
  }
  return source;
}
