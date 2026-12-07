import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf} from '../src/lib/parser.js';
import {sweepPartColors} from '../src/lib/sweep-colors.js';
import {LAB_IDS} from '../src/lib/lab-data.js';
const dir='/tmp/d3-lab';fs.mkdirSync(dir,{recursive:true});
const data=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
const requested=process.argv.slice(2);
for(const id of LAB_IDS.filter(i=>!requested.length||requested.includes(i))){
 const s=fs.readFileSync('src/models/'+id+'.scad','utf8'),p=defaults(s);
 const styles=id==='lab_sweep'?[['',{}],['-fan',{sweep_style:'fan',sweep_angle:55,caption:'تصميم خاص',label:'إدريس'}],['-arabic',{label:'إدريس',caption:'دحلان'}]]:id==='lab_crazy'?[['',{}],['-play',{crazy_style:'play',label:'DAHLAN',crazy_icon:'heart'}],['-arabic',{label:'دحلان',crazy_icon:'none',connect_art:true}]]:id==='lab_illusion'?[['',{}],['-arabic',{label:'دحلان',second_text:'إدريس',font_size:12}]]:id==='lab_family'?[['',{}],['-leaf',{family_style:'leaf'}]]:id==='lab_heritage'?[['',{}],['-hejazi',{heritage_style:'hejazi'}],['-asiri',{heritage_style:'asiri'}]]:id==='lab_rose'?[['',{}],['-open',{open_angle:30}]]:id==='lab_shadow'?[['',{}],['-moon',{shadow_style:'moon'}],['-rectangle',{shadow_style:'rectangle'}]]:id==='lab_voice'?[['',{}],['-ribbon',{wave_style:'ribbon'}]]:id==='lab_maze'?[['',{}],['-open',{maze_preview:'open'}]]:id==='lab_cryptex'?[['',{}],['-unlocked',{locked_preview:false}]]:[['',{}]];
 for(const [suffix,changes] of styles)try{
  const entries=[];
  for(const part of partsOf(s).length?partsOf(s):['unified']){
   const params={...p,...changes,export_part:part};
   const logs=[];
   const buffer=await compile(prepareSource(s,params),data,m=>logs.push(m),true);
   if(!buffer){console.log(id,part,'empty');continue;}
   const filename=id+suffix+'-'+part+'.stl';fs.writeFileSync(dir+'/'+filename,Buffer.from(buffer));
   const color=(id==='lab_sweep'?sweepPartColors(params)[part]:null)||p[part+'_color']||({unified:p.base_color,body:p.base_color,decor:p.text_color,accent:p.accent_color,base:p.base_color,art:p.text_color})[part]||'#DDDDDD';
   entries.push({filename,color,part});
   console.log(id+suffix,part,(buffer.byteLength-84)/50,'triangles',logs.filter(l=>/WARNING:/.test(l)).slice(0,2));
  }
  fs.writeFileSync(dir+'/'+id+suffix+'.json',JSON.stringify(entries));console.log(id+suffix,'OK');
 }catch(e){console.error(id+suffix,e.message.slice(-2000));process.exitCode=1;}
}
