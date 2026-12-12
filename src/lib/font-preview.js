import {extraFonts,arabicFamilies} from './font-options.js';
const files={'Cairo':'Cairo','Amiri':'Amiri','Tajawal':'Tajawal','Aref Ruqaa':'ArefRuqaa-Regular','Noto Kufi Arabic':'NotoKufiArabic-Bold','Noto Naskh Arabic':'NotoNaskhArabic-Bold','Reem Kufi':'ReemKufi','Liberation Sans':'LiberationSans','Liberation Serif':'LiberationSerif-Bold','DejaVu Serif':'DejaVuSerif-Bold','Barlow Condensed':'BarlowCondensed-Bold','Bangers':'Bangers-Regular','Noto Sans Mono':'NotoSansMono-Black',...Object.fromEntries(extraFonts.map(f=>[f.family,f.file]))};
export function fontPreview(value){const [family,style='']=String(value||'').split(':style=');let file=files[family];if(!file)return null;if(family==='Aref Ruqaa'&&/bold/i.test(style))file='ArefRuqaa-Bold';if(family==='Amiri'&&/bold/i.test(style))file='Amiri-Bold';if(family==='Liberation Sans'&&/bold/i.test(style))file='LiberationSans-Bold';if(family==='Liberation Serif'&&/italic/i.test(style))file='LiberationSerif-BoldItalic';return {family,style,file,arabic:arabicFamilies.includes(family)};}
// The edited field determines the preview text, not the candidate font's
// language. Never replace a nonempty user value with an unrelated sample.
export function fontSample(param,params={},arabic){
 const names=param==='initial_font'?['initial_letter']:
  param==='secondary_font'?['sub_text','secondary_name','second_text']:
  param==='english_font'?['english_name','latin_name','second_text','secondary_name','sub_text','label','arabic_name']:
  param.startsWith('arabic')?['main_name','arabic_name','primary_name','label','name','first_name']:
  ['label','main_name','arabic_name','english_name','name','primary_name','first_name','second_text','caption'];
 // The first existing string is authoritative, even when empty. Do not
 // borrow text from another field when the intended field has been cleared.
 const text=names.map(n=>params[n]).find(v=>typeof v==='string');
 return (text?.trim()||(param==='initial_font'?'A':arabic?'اسم':'Name')).slice(0,42);
}
