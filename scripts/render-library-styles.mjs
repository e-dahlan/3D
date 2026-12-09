// Regenerate the alternate model meshes using the same compiler as the app.
import fs from 'node:fs';
import {compile,prepareSource,fonts} from '../src/lib/compiler.js';
import {defaults,partsOf,allPartOf} from '../src/lib/parser.js';
import {visualStyles} from '../src/models/visual-styles.js';
const special={plate:'Saudi_License_Plate_Generator',dual:'Dual_Name_Keychain_Generator',monogram:'FINAL_Monogram_Customizer',bookmark:'Arabic_Calligraphy_Bookmark_Generator',parking:'Car_Parking_Phone_Plate_Generator',topper:'Arabic_Cake_Topper_Generator'};
const colorDefaults={plate:['#F1F1EF','#202124','#F1F1EF','#006C35'],keychain:['#26364A','#F5C878'],dual:['#26364A','#F5C878'],monogram:['#168F90','#F7EEE4'],bookmark:['#26364A','#F5C878'],parking:['#252A35','#F5C878'],topper:['#D4AF37','#FFFFFF']};
const dir='/tmp/d3-library-styles';fs.mkdirSync(dir,{recursive:true});
const data=Object.fromEntries(fonts.map(f=>[f,fs.readFileSync('public/fonts/'+f+'.ttf')]));
for(const [id,presets] of Object.entries(visualStyles)){
 const variants=presets.filter(p=>p.photo.includes('style-'));
 if(!variants.length)continue;
 const source=fs.readFileSync('src/models/'+(special[id]||id)+'.scad','utf8');
 for(const style of variants){
  const p={...defaults(source),...style.params},stem=style.photo.split('/').pop().replace(/\.(webp|png)$/,'');
  if(fs.existsSync(dir+'/'+stem+'.json'))continue;
  try{
   const entries=[];
   const parts=partsOf(source);
   for(const [i,part] of (parts.length?parts:[allPartOf(source)]).entries()){
     const buffer=await compile(prepareSource(source,{...p,export_part:part}),data,()=>{},true);if(!buffer)continue;
     const filename=stem+'-'+i+'.stl';fs.writeFileSync(dir+'/'+filename,Buffer.from(buffer));
     entries.push({filename,color:[p.base_color,p.text_color,p.strip_color||p.accent_color||p.part_3_color][i]||colorDefaults[id]?.[i]||'#E6D7B8'});
   }
   fs.writeFileSync(dir+'/'+stem+'.json',JSON.stringify(entries));console.log(stem,'OK');
  }catch(e){console.error(stem,e.message.slice(-1000));process.exitCode=1}
 }
}
