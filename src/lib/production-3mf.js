// Worker-safe reader for 3MF Production extension external component parts.
const fail=(message,code='invalid')=>{throw Object.assign(new Error(message),{code});};
const ID=[1,0,0,0,1,0,0,0,1,0,0,0],MAX=100*1024*1024,MAX_TRI=2000000,NONE=0xffffffff;
const local=s=>s.split(':').pop();
const attrs=s=>Object.fromEntries([...s.matchAll(/([^\s=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1],m[2]??m[3]]));
const get=(a,k)=>a[k]??Object.entries(a).find(([n])=>local(n)===k)?.[1];
const num=(a,k)=>{const v=a[k];if(v==null||!v.trim()||!Number.isFinite(+v))fail('Invalid 3MF number');return +v;};
const int=(a,k)=>{const n=num(a,k);if(n<0||!Number.isSafeInteger(n))fail('Invalid 3MF index');return n;};
const matrix=a=>{if(!a.transform)return ID;const m=a.transform.trim().split(/\s+/).map(Number);if(m.length!==12||!m.every(Number.isFinite))fail('Invalid 3MF transform');return m;};
function mul(a,b){const r=Array(12).fill(0);for(let c=0;c<3;c++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)r[c*3+j]+=a[k*3+j]*b[c*3+k];for(let j=0;j<3;j++)r[9+j]=a[9+j]+a[j]*b[9]+a[3+j]*b[10]+a[6+j]*b[11];return r;}
const det=m=>m[0]*(m[4]*m[8]-m[7]*m[5])-m[3]*(m[1]*m[8]-m[7]*m[2])+m[6]*(m[1]*m[5]-m[4]*m[2]);
const color=s=>/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s||'')?parseInt(s.slice(1,7),16):NONE;
export function resolveModelPath(from,target){
 try{target=decodeURIComponent(target.replace(/&amp;/g,'&'));}catch{fail('Invalid 3MF path encoding');}
 if(/^[a-z][a-z0-9+.-]*:|[\\?#\x00]/i.test(target))fail('Invalid external 3MF path');
 const parts=target.startsWith('/')?[]:from.split('/').slice(0,-1);
 for(const p of target.split('/')){if(!p||p==='.')continue;if(p==='..'){if(!parts.length)fail('3MF path escapes archive');parts.pop();}else parts.push(p);}
 if(!parts.length)fail('Empty 3MF path');return parts.join('/');
}
function parse(xml){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))fail('Unsafe 3MF XML');
 const objects=new Map(),colors=new Map(),items=[],stack=[];
 let o=null,palette=null,unit=1,root=false,limited=false;
 const tags=/<(?:!--[\s\S]*?-->|\?[\s\S]*?\?|!\[CDATA\[[\s\S]*?\]\]|\/?[\w:.-]+(?:[^<>"']|"[^"]*"|'[^']*')*)>/g;
 let m;
 while((m=tags.exec(xml))){
  const token=m[0],nm=token.match(/^<(\/?)([\w:.-]+)/);if(!nm)continue;
  const name=local(nm[2]),end=!!nm[1],self=/\/\s*>$/.test(token);
  if(end){if(stack.pop()!==name)fail('Invalid 3MF XML nesting');if(name==='object')o=null;if(name==='basematerials'||name==='colorgroup')palette=null;continue;}
  const a=attrs(token.slice(nm[0].length,-1)),parent=stack.at(-1);
  if(!root){if(name!=='model')fail('Invalid 3MF root');root=true;unit=({micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1000})[a.unit||'millimeter'];if(!unit)fail('Unknown 3MF unit');}
  if(name==='object'&&parent==='resources'){const id=int(a,'id');if(objects.has(id))fail('Duplicate 3MF object');o={name:a.name||'',v:[],t:[],p:[],c:[],pid:a.pid==null?-1:int(a,'pid'),index:a.pindex==null?0:int(a,'pindex')};objects.set(id,o);}
  else if(name==='vertex'&&o&&parent==='vertices')o.v.push(num(a,'x'),num(a,'y'),num(a,'z'));
  else if(name==='triangle'&&o&&parent==='triangles'){
   if(o.t.length/3>=MAX_TRI)fail('Model exceeds 2 million triangles','triangles');
   o.t.push(int(a,'v1'),int(a,'v2'),int(a,'v3'));const pid=a.pid==null?o.pid:int(a,'pid'),p=a.p1==null?o.index:int(a,'p1');
   o.p.push(pid,p,(a.p2==null||int(a,'p2')===p)&&(a.p3==null||int(a,'p3')===p)?1:0);
   if(Object.keys(a).some(k=>/paint_color|mmu_segmentation|paint_support/i.test(k)))limited=true;
  }
  else if(name==='component'&&o&&parent==='components')o.c.push({id:int(a,'objectid'),path:get(a,'path'),m:matrix(a)});
  else if(name==='item'&&parent==='build'&&a.printable!=='0'&&a.printable!=='false')items.push({id:int(a,'objectid'),path:get(a,'path'),m:matrix(a)});
  else if(['basematerials','colorgroup'].includes(name)&&parent==='resources'){palette=[];colors.set(int(a,'id'),palette);}
  else if(name==='base'&&palette)palette.push(color(a.displaycolor));
  else if(name==='color'&&palette)palette.push(color(a.color));
  else if(['texture2d','texture2dgroup','compositematerials','multiproperties','beamset'].includes(name))limited=true;
  if(!self)stack.push(name);else if(name==='object')o=null;
 }
 if(!root||stack.length)fail('Invalid 3MF XML');return {objects,colors,items,unit,limited};
}
export async function readProduction3MF(zip,main,xml,normalize){
 if(!/<(?:[\w.-]+:)?(?:component|item)\b[^>]*\b(?:[\w.-]+:)?path\s*=/i.test(xml))return null;
 const loaded=new Map(),active=new Set(),pieces=[];let bytes=0,n=0,limited=false;
 async function load(path){
  if(loaded.has(path))return loaded.get(path);
  if(loaded.size>=128)fail('Too many model parts','size');
  const e=zip.file(path);if(!e)fail('Missing 3MF component: '+path,'component');
  const size=e._data?.uncompressedSize;if(Number.isFinite(size)&&bytes+size>MAX)fail('Expanded 3MF exceeds 100 MB','size');
  const source=path===main?xml:await e.async('string');bytes+=Number.isFinite(size)?size:source.length*3;if(bytes>MAX)fail('Expanded 3MF exceeds 100 MB','size');
  const part=parse(source);loaded.set(path,part);limited||=part.limited;return part;
 }
 const root=await load(main);
 async function visit(path,id,world,depth){
  const key=path+'#'+id;if(depth>32||active.has(key))fail('Cyclic 3MF components','component');
  const part=await load(path),o=part.objects.get(id);if(!o)fail('Missing 3MF object '+id,'component');
  if(part.unit!==root.unit)fail('Mixed 3MF model units','component');
  active.add(key);
  if(o.t.length){
   const count=o.t.length/3;n+=count;if(n>MAX_TRI)fail('Model exceeds 2 million triangles','triangles');
   if(o.t.some(i=>i>=o.v.length/3))fail('Invalid 3MF vertex reference');
   const v=new Float64Array(o.v.length);
   for(let i=0;i<v.length;i+=3)for(let j=0;j<3;j++)v[i+j]=(world[j]*o.v[i]+world[3+j]*o.v[i+1]+world[6+j]*o.v[i+2]+world[9+j])*root.unit;
   pieces.push({v,t:o.t,p:o.p,count,colors:part.colors,reverse:det(world)<0,name:o.name||'Part '+(pieces.length+1)});
  }
  for(const c of o.c)await visit(c.path?resolveModelPath(path,c.path):path,c.id,mul(world,c.m),depth+1);
  active.delete(key);
 }
 for(const i of root.items)await visit(i.path?resolveModelPath(main,i.path):main,i.id,i.m,0);
 if(!n)fail('No valid triangles','empty');
 let part=0,start=0;const palette=n<=350000?new Uint32Array(n):null,ranges=[];palette?.fill(NONE);
 const result=normalize(n,(i,p)=>{
  while(i>=start+pieces[part].count){start+=pieces[part].count;part++;}
  const o=pieces[part];for(let j=0;j<3;j++){const k=o.t[(i-start)*3+(o.reverse&&j?3-j:j)]*3;p[j*3]=o.v[k];p[j*3+1]=o.v[k+1];p[j*3+2]=o.v[k+2];}return true;
 },(i,k)=>{
  const o=pieces[part],at=(i-start)*3,pid=o.p[at],index=o.p[at+1],uniform=o.p[at+2];
  if(pid>=0){const c=o.colors.get(pid)?.[index];if(palette&&uniform&&c!=null)palette[k]=c;else limited=true;}
  if(!ranges.length||ranges.at(-1).id!==part)ranges.push({id:part,name:o.name,start:k,count:0});ranges.at(-1).count++;
 });
 return {...result,format:'3mf',faceColors:palette?.some(v=>v!==NONE)?palette.slice(0,result.triangles).buffer:undefined,partRanges:ranges.length<=200?ranges.map(({id,...r})=>r):undefined,colorImportLimited:limited||ranges.length>200};
}
