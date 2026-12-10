import {decodeGrid} from './image-models.js';
export const badgeColors={"Instagram":"#C13584","Snapchat":"#FFE000","Facebook":"#1877F2","TikTok":"#20252F","WhatsApp":"#128C55","X":"#20252F","Website":"#315E82","Phone":"#297B6B","Location":"#CB5145","WiFi":"#315E82","NFC":"#425B75","Custom":"#536E75","None":"#536E75"};
export const badgeSlots=p=>Array.from({length:Math.max(1,Math.min(3,Math.floor(+p.columns||3)))},(_,i)=>i+1);
export function businessParts(p){
 const parts=['part_1'];if(p.show_card!==false){parts.push('Card');if(p.show_qr!==false||String(p.label||'').trim())parts.push('part_2');}
 for(const i of badgeSlots(p)){parts.push('Badge_'+i);if(p['badge_'+i+'_finish']!=='Engraved'&&(p['badge_'+i+'_type']!=='None'||p['badge_'+i+'_show_label']&&String(p['badge_'+i+'_label']||'').trim()))parts.push('Logo_'+i);}
 return parts;
}
export function badgeVisible(name,p){
 const m=/^(?:badge_(\d+)_|(?:Badge|Logo)_(\d+)_color)/.exec(name);
 if(m){const i=+(m[1]||m[2]),k='badge_'+i+'_';if(!badgeSlots(p).includes(i))return false;
  if(name===k+'custom')return p[k+'type']==='Custom';
  if(name===k+'label')return !!p[k+'show_label'];
  if(name==='Logo_'+i+'_color')return businessParts(p).includes('Logo_'+i);
 }
 if(['label','show_qr','Card_color','font_name','text_color','qr_text'].includes(name)&&p.show_card===false){return name==='font_name';}
 if(name==='qr_text'&&p.show_qr===false)return false;
 if(name==='tag_depth'&&p.include_nfc===false)return false;
 return true;
}
export function badgeTypePatch(i,type){return {['badge_'+i+'_type']:type,['badge_'+i+'_label']:type,['Badge_'+i+'_color']:badgeColors[type]||badgeColors.Custom,['Logo_'+i+'_color']:type==='Snapchat'?'#20252F':'#FFFFFF'};}
export function businessLayout(p){
 const d=+p.tag_diameter+6+Math.max(...badgeSlots(p).map(i=>Number(p['badge_'+i+'_extra'])||0)),cell=d*1.24,depth=Math.max(+p.depth,d+(p.show_card!==false?27:14));
 return {d,depth,height:Math.max(+p.height,.8+(p.include_nfc!==false?+p.tag_depth+.25:0)+2),capY:-depth/2-cell/2-8,badgeY:p.show_card!==false?-depth/2+d/2+6:0,slot:depth/2-8,cardLower:depth/2+8};
}
// Locally supplied monochrome images become compact row runs. A small positive
// overlap removes point-only contact between diagonally adjacent pixels.
export function badgeImageCode(p){
 const blocks=[];
 for(const i of badgeSlots(p)){
  if(p['badge_'+i+'_type']!=='Custom')continue;
  const g=decodeGrid(p['badge_'+i+'_image']);if(!g)continue;
  const rows=[];for(let y=0;y<g.h;y++){let start=-1;for(let x=0;x<=g.w;x++){const on=x<g.w&&g.p[y*g.w+x]<128;if(on&&start<0)start=x;if(!on&&start>=0){rows.push([start,g.h-1-y,x-start]);start=-1;}}}
  if(!rows.length)throw Error('Custom badge artwork has no dark pixels');
  blocks.push('if(i=='+(i-1)+') scale(min(w/'+g.w+',h/'+g.h+')) translate(['+(-g.w/2)+','+(-g.h/2)+']) offset(r=.06,$fn=8) union(){'+rows.map(([x,y,n])=>'translate(['+x+','+y+'])square(['+n+',1]);').join('')+'}');
 }
 return 'module uploaded_badge(i,w,h){'+blocks.join('\n')+'}';
}
