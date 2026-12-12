import {parseCustomizer} from './parser.js';
import {fitClearance} from './assembly-fit.js';
import {decodeAudioData,decodeMapData,decodeCrazyLayout,normalizeIllusionName} from './lab-data.js';
import {englishFamilies} from './font-options.js';
import {decodeGrid} from './image-models.js';
export function cleanParams(source,incoming={}){
 const result={};
 if(source.includes('// D3_MONOGRAM_DIRECT')&&Object.hasOwn(incoming,'smart_name_position')){
  incoming={...incoming};delete incoming.name_offset_x;delete incoming.name_offset_y;
 }
 if(source.includes('// D3_MONOGRAM_DIRECT')&&source.includes('hanging_loop =')&&!Object.hasOwn(incoming,'hanging_loop')&&incoming.base_style==='Hanging_Loop')incoming={...incoming,hanging_loop:'Both'};
 for(const p of parseCustomizer(source)){
  if(!Object.hasOwn(incoming,p.name))continue;
  const v=incoming[p.name];
  if(source.includes('// D3_MONOGRAM_DIRECT')&&p.name==='export_part'){result[p.name]='All';continue;}
  if(source.includes('illusion_pairs=[')){
   if(['label','second_text'].includes(p.name)&&typeof v==='string'){const name=normalizeIllusionName(v).trim();if(name)result[p.name]=name;continue;}
   if(p.name==='font_name'&&!englishFamilies.includes(String(v).split(':')[0]))continue;
  }
  if(/^badge_[123]_image$/.test(p.name)){if(decodeGrid(v))result[p.name]=v;continue;}
  if(p.hidden&&!['image_data','export_part','audio_data','map_data','wheel_turns','crazy_layout','name_drag_scale','name_locked'].includes(p.name)&&!/^decoration(?:_\d+)?_(?:mirror_[xy]|locked)$/.test(p.name))continue;
  if(p.name==='crazy_layout'){if(decodeCrazyLayout(v))result[p.name]=v;continue;}
  if(p.name==='audio_data'){if(decodeAudioData(v))result[p.name]=v;continue;}
  if(p.name==='map_data'){if(decodeMapData(v))result[p.name]=v;continue;}
  if(p.name==='wheel_turns'){if(typeof v==='string'&&/^\d{1,2}(,\d{1,2}){2,5}$/.test(v))result[p.name]=v;continue;}
  if(p.name==='image_data'){if(decodeGrid(v))result[p.name]=v;continue;}
  if(p.type==='select'){if(p.options.some(o=>Object.is(o.value,v))||(/font/i.test(p.name)&&typeof v==='string'&&v.length<100))result[p.name]=v;}
  else if(p.type==='range'&&Number.isFinite(v))result[p.name]=Math.min(p.max,Math.max(p.min,v));
  else if(p.type==='number'&&Number.isFinite(v))result[p.name]=Math.max(-2000,Math.min(2000,v));
  else if(p.type==='boolean'&&typeof v==='boolean')result[p.name]=v;
  else if(p.type==='color'&&/^#[0-9a-f]{6}$/i.test(v))result[p.name]=v;
  else if(p.type==='text'&&typeof v==='string')result[p.name]=v.slice(0,1000);
 }
 return result;
}
export function cleanSettings(source,settings={}){
 const colors=Object.fromEntries(Object.entries(settings.colors||{}).filter(([k,v])=>/^[\w-]{1,60}$/.test(k)&&/^#[0-9a-f]{6}$/i.test(v)));
 const names=Array.isArray(settings.names)?settings.names.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,100)).slice(0,8):[];
 const copies=Math.min(12,Math.max(1,Math.floor(Number(settings.copies)||1)));
 return {params:cleanParams(source,settings.params||{}),colors,names,copies,printMode:settings.printMode==='separate'?'separate':'ams',fitClearance:fitClearance(settings.fitClearance)};
}
export function settingsHash(id,settings){
 const p={...settings.params};for(const k of Object.keys(p))if(/^badge_[123]_image$/.test(k))delete p[k];delete p.image_data;delete p.wifi_password;delete p.audio_data;delete p.map_data;delete p.secret_word;delete p.wheel_turns;
 return '#/model/'+id+'?settings='+encodeURIComponent(JSON.stringify({...settings,params:p}));
}
export function readHashSettings(hash){
 try{const v=new URLSearchParams(hash.split('?')[1]||'').get('settings');return v&&v.length<=80000?JSON.parse(v):null;}catch{return null;}
}
