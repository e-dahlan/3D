// Symbols are canonical tokens, never rendered by an emoji font.
export const illusionSymbols=[{"glyph":"♥","id":"heart","en":"Heart","ar":"قلب"},{"glyph":"★","id":"star","en":"Star","ar":"نجمة"},{"glyph":"☺","id":"smile","en":"Smile","ar":"ابتسامة"},{"glyph":"♛","id":"crown","en":"Crown","ar":"تاج"},{"glyph":"✦","id":"sparkle","en":"Sparkle","ar":"بريق"},{"glyph":"🦋","id":"butterfly","en":"Butterfly","ar":"فراشة"},{"glyph":"☾","id":"moon","en":"Crescent","ar":"هلال"},{"glyph":"✿","id":"flower","en":"Flower","ar":"وردة"},{"glyph":"⚡","id":"bolt","en":"Lightning","ar":"برق"},{"glyph":"♫","id":"music","en":"Music note","ar":"نوتة موسيقية"}];
const aliases=new Map([["❤","♥"],["💖","♥"],["💕","♥"],["💗","♥"],["💙","♥"],["💜","♥"],["💛","♥"],["🤍","♥"],["🖤","♥"],["⭐","★"],["🌟","★"],["☆","★"],["🙂","☺"],["😀","☺"],["😊","☺"],["😃","☺"],["👑","♛"],["✨","✦"],["🌙","☾"],["🌸","✿"],["🌼","✿"],["🌺","✿"],["🎵","♫"],["🎶","♫"],...illusionSymbols.map(s=>[s.glyph,s.glyph])]);
const glyphs=new Set(illusionSymbols.map(s=>s.glyph));
export const isIllusionSymbol=s=>glyphs.has(s);
export const illusionGlyph=id=>illusionSymbols.find(s=>s.id===id)?.glyph||'♥';
export function normalizeIllusionName(value){
 return Array.from(String(value??'').normalize('NFKC').replace(/[\uFE0E\uFE0F\u200D]/gu,'')).map(c=>aliases.get(c)||c).filter(c=>/^[A-Za-z0-9 '-]$/.test(c)||glyphs.has(c)).slice(0,65).join('');
}
export const illusionTokens=value=>Array.from(normalizeIllusionName(value).trim()).filter(c=>c!==' ');
const bounded=(v,d,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(+v)?+v:d));
export function illusionDecorations(p){
 return [1,2,3,4].flatMap(i=>{
 const k='illusion_decor_'+i+'_',kind=p[k+'type'];if(!illusionSymbols.some(s=>s.id===kind))return [];
 return [{slot:i,glyph:illusionGlyph(kind),side:p[k+'side']==='left'?'left':'right',scale:bounded(p[k+'scale'],1,.5,1.5),tilt:bounded(p[k+'tilt'],0,-180,180),mirror:!!p[k+'mirror'],gap:bounded(p[k+'gap'],0,0,12),locked:!!p[k+'locked']}];
 });
}
// Each physical cell needs a silhouette from both viewing directions.
// Keep inline symbols in their own cell whenever possible; only combine
// contiguous tokens when the optional padding cannot cover a large mismatch.
function groups(tokens,n){
 return Array.from({length:n},(_,i)=>tokens.slice(Math.floor(i*tokens.length/n),Math.floor((i+1)*tokens.length/n)).join(''));
}
function addPadding(tokens,n,p){
 const g=illusionGlyph(p.illusion_balance_symbol),out=tokens.slice(),side=p.illusion_balance_side||'end';
 for(let i=0;i<n;i++){if(side==='start'||side==='both'&&i%2===0)out.unshift(g);else out.push(g);}
 return out;
}
export function illusionLayout(p={}){
 let A=illusionTokens(p.label),B=illusionTokens(p.second_text);
 if(!A.length)A=Array.from('DUAL');if(!B.length)B=Array.from('NAME');
 const countA=A.length,countB=B.length,diff=Math.abs(countA-countB),auto=p.illusion_balance==='auto';
 const filled=auto?Math.min(diff,Math.floor(bounded(p.illusion_balance_max,3,1,3))):0;
 if(A.length<B.length)A=addPadding(A,filled,p);else if(B.length<A.length)B=addPadding(B,filled,p);
 const dec=illusionDecorations(p),n=Math.min(Math.max(1,24-dec.length),A.length,B.length);
 const left=groups(A,n),right=groups(B,n),main=left.map((x,i)=>({pair:[x,right[i]],slot:0,scale:1,tilt:0,mirror:false,gap:0}));
 const deco=d=>({...d,pair:[d.glyph,d.glyph]});
 const cells=[...dec.filter(d=>d.side==='left').map(deco),...main,...dec.filter(d=>d.side==='right').map(deco)];
 return {cells,pairs:cells.map(x=>x.pair),countA,countB,filled,grouped:A.length!==B.length||A.length>n||B.length>n};
}
export function appendIllusionSymbol(value,glyph,index){
 const t=Array.from(normalizeIllusionName(value)),i=Number.isFinite(index)?Math.max(0,Math.min(t.length,index)):t.length;
 if(isIllusionSymbol(glyph)&&t.length<65)t.splice(i,0,glyph);return t.join('');
}
export const illusionHasDecor=p=>illusionDecorations(p).length>0;
export function illusionDecorPatch(p,slot,change){
 const k='illusion_decor_'+slot+'_';if(p[k+'locked'])return {};
 const out={};if(change.scale!==undefined)out[k+'scale']=Math.round(bounded(change.scale,1,.5,1.5)*100)/100;
 if(change.tilt!==undefined)out[k+'tilt']=Math.round(((Number(change.tilt)+180)%360+360)%360-180);
 if(change.gap!==undefined)out[k+'gap']=Math.round(bounded(change.gap,0,0,12)*2)/2;
 return out;
}

// A direct gesture on a decorative cell changes spacing along the rail,
// or applies a uniform profile transform to both of its projected faces.
export const illusionPartSlot=part=>/^illusion_decor_[1-4]$/.test(part||'')?Number(part.at(-1)):0;
export const illusionPartLocked=(p,part)=>!!(illusionPartSlot(part)&&p[part+'_locked']);
export function illusionGesture(p,part,{dx,ratio,delta}={}){
 const slot=illusionPartSlot(part),k=part+'_';if(!slot||illusionPartLocked(p,part))return {};
 return illusionDecorPatch(p,slot,{...(Number.isFinite(dx)?{gap:(Number(p[k+'gap'])||0)+dx*(p[k+'side']==='left'?-1:1)}:{}),...(Number.isFinite(ratio)?{scale:(Number(p[k+'scale'])||1)*ratio}:{}),...(Number.isFinite(delta)?{tilt:(Number(p[k+'tilt'])||0)+delta}:{})});
}
export function illusionProfileSource(source){
 const i=source.indexOf('// LAB_ILLUSION_ROW_SCENE');if(i<0)throw Error('Missing illusion profile marker');
 return source.slice(0,i)+'illusion_edit_profiles();';
}
export function splitIllusionProfiles(buffer){
 const v=new DataView(buffer),n=v.getUint32(80,true),groups=new Map(),src=new Uint8Array(buffer);
 for(let i=0;i<n;i++){const slot=Math.floor((v.getFloat32(104+i*50,true)+.01)/2);if(slot<1||slot>5)continue;if(!groups.has(slot))groups.set(slot,[]);groups.get(slot).push(i);}
 return [...groups.entries()].map(([slot,faces])=>{
 const out=new ArrayBuffer(84+faces.length*50),dst=new Uint8Array(out),d=new DataView(out);d.setUint32(80,faces.length,true);
 faces.forEach((i,j)=>{const at=84+j*50;dst.set(src.subarray(84+i*50,134+i*50),at);for(let k=0;k<3;k++){const off=at+20+k*12;d.setFloat32(off,d.getFloat32(off,true)-slot*2,true);}});
 return {part:slot===1?'illusion_name_profiles':'illusion_decor_'+(slot-1),buffer:out};
 });
}

/** Uniform-material centre of gravity projected into the actual convex rail footprint.
 * This is a static balance estimate only; it does not model adhesion, impact or infill.
 */
export function illusionStability(meshes){
 const base=meshes?.find(m=>m.part==='base');if(!base)return null;
 const foot=[];let minZ=Infinity;
 const bd=new DataView(base.buffer);
 for(let i=0;i<bd.getUint32(80,true);i++)for(let j=0;j<3;j++)minZ=Math.min(minZ,bd.getFloat32(104+50*i+j*12,true));
 for(let i=0;i<bd.getUint32(80,true);i++)for(let j=0;j<3;j++){const at=96+50*i+j*12;if(bd.getFloat32(at+8,true)<=minZ+.05)foot.push([bd.getFloat32(at,true),bd.getFloat32(at+4,true)]);}
 const points=[...new Map(foot.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const half=ps=>{const out=[];for(const p of ps){while(out.length>1&&turn(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p);}return out;};
 const hull=[...half(points).slice(0,-1),...half([...points].reverse()).slice(0,-1)];if(hull.length<3)return null;
 let mass=0,moment=[0,0,0];
 for(const mesh of meshes){const d=new DataView(mesh.buffer);let vol=0,m=[0,0,0];
  for(let i=0;i<d.getUint32(80,true);i++){const [a,b,c]=Array.from({length:3},(_,j)=>Array.from({length:3},(_,k)=>d.getFloat32(96+i*50+12*j+4*k,true)));const v=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;vol+=v;for(let k=0;k<3;k++)m[k]+=v*(a[k]+b[k]+c[k])/4;}
  if(Math.abs(vol)>1e-8){mass+=Math.abs(vol);for(let k=0;k<3;k++)moment[k]+=Math.sign(vol)*m[k];}
 }
 if(!mass)return null;
 const center=moment.map(n=>n/mass);let margin=Infinity;
 for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];margin=Math.min(margin,turn(a,b,center)/Math.hypot(b[0]-a[0],b[1]-a[1]));}
 return {center,margin,stable:margin>=.7};
}
