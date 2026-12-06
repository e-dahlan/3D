import bidiFactory from 'bidi-js';
const bidi=bidiFactory();
const arabic=/\p{Script=Arabic}/u;
export const hasArabic=v=>typeof v==='string'&&arabic.test(v);
// Generate contextual form lookup from Unicode compatibility decompositions.
// Presentation forms missing in Cairo/Tajawal are not used by native mode.
const map=new Map();
for(const [a,b] of [[0xfb50,0xfdff],[0xfe70,0xfeff]])for(let i=a;i<=b;i++){
  const c=String.fromCodePoint(i),n=c.normalize('NFKC');
  if(n!==c&&[...n].length===1&&arabic.test(n)){
    const f=map.get(n)||[];f.push(c);map.set(n,f);
  }
}
const mark=c=>/\p{Mark}/u.test(c||'');
const prevJoin=c=>c==='ـ'||(map.get(c)?.length||0)>=2;
const nextJoin=c=>c==='ـ'||(map.get(c)?.length||0)>=4;
const lamAlef={'آ':['ﻵ','ﻶ'],'أ':['ﻷ','ﻸ'],'إ':['ﻹ','ﻺ'],'ا':['ﻻ','ﻼ']};
export function contextual(text){
  const chars=Array.from(text.normalize('NFC')),out=[];
  const adjacent=(i,step)=>{let j=i+step;while(mark(chars[j]))j+=step;return j;};
  for(let i=0;i<chars.length;i++){
    const c=chars[i],f=map.get(c),before=chars[adjacent(i,-1)],j=adjacent(i,1),after=chars[j];
    const joinPrev=nextJoin(before)&&prevJoin(c),joinNext=nextJoin(c)&&prevJoin(after);
    if(c==='ل'&&lamAlef[after]){out.push(lamAlef[after][joinPrev?1:0],...chars.slice(i+1,j));i=j;continue;}
    out.push(f?.[joinPrev&&joinNext?3:joinPrev?1:joinNext?2:0]||c);
  }
  return out.join('');
}
export function visualArabic(text){
  if(!hasArabic(text))return text;
  const shaped=contextual(text);
  const levels=bidi.getEmbeddingLevels(shaped);
  // Apply Unicode bidirectional reordering; embedded numbers and Latin stay LTR.
  return bidi.getReorderedString(shaped,levels);
}
export function preprocess(value,mode='visual'){
  if(!hasArabic(value))return value;
  return mode==='native'?value.normalize('NFC'):visualArabic(value);
}
// Resolve visual ordering of runs, but preserve logical character order within
// each run for HarfBuzz. This keeps Arabic joining and Latin/digits readable.
export function bidiRuns(text){
  text=text.normalize('NFC');
  if(!text)return [];
  const info=bidi.getEmbeddingLevels(text),runs=[],indexToRun=[];
  for(let i=0;i<text.length;i++){
    const level=info.levels[i],last=runs.at(-1);
    if(last?.level===level){last.text+=text[i];indexToRun.push(runs.length-1);}
    else{runs.push({text:text[i],level});indexToRun.push(runs.length-1);}
  }
  const order=indexToRun.slice();
  for(const [start,end] of bidi.getReorderSegments(text,info)){
    for(let i=start,j=end;i<j;i++,j--)[order[i],order[j]]=[order[j],order[i]];
  }
  return [...new Set(order)].map(i=>[runs[i].text,runs[i].level%2?'rtl':'ltr']);
}
