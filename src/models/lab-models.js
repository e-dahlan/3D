import cryptex from './lab_cryptex.scad?raw';
import shadow from './lab_shadow.scad?raw';
import family from './lab_family.scad?raw';
import heritage from './lab_heritage.scad?raw';
import rose from './lab_rose.scad?raw';
import voice from './lab_voice.scad?raw';
import maze from './lab_maze.scad?raw';
import map from './lab_map.scad?raw';
import sweep from './lab_sweep.scad?raw';
import illusion from './lab_illusion.scad?raw';
import crazy from './lab_crazy.scad?raw';
export const labSamples={lab_cryptex:cryptex,lab_shadow:shadow,lab_family:family,lab_heritage:heritage,lab_rose:rose,lab_voice:voice,lab_maze:maze,lab_map:map,lab_sweep:sweep,lab_illusion:illusion,lab_crazy:crazy};
export const labModels=[
 ['lab_cryptex','Arabic secret-word cryptex','صندوق الأسرار العربي','Working rotating letter wheels and a hidden compartment.','حلقات حروف تدور وقفل بكلمة سر وحجرة مخفية.'],
 ['lab_shadow','Shadow projector','مجسم الظل السحري','Custom Arabic light projection with a fitted stencil and LED cradle.','لوحة إسقاط ضوئي بنص مخصص وحامل LED ومعاينة الظل.'],
 ['lab_family','Expandable family tree','شجرة العائلة القابلة للتوسع','Generate relationships, detachable name plaques and connecting branches.','رتّب أفراد العائلة تلقائيًا مع لوحات أسماء وفروع قابلة للتركيب.'],
 ['lab_heritage','Heritage house facade','واجهة البيت التراثية','Najdi, Hejazi and Asiri architectural-inspired wall reliefs.','واجهات مستوحاة من نجد والحجاز وعسير بألوان واسم مخصص.'],
 ['lab_rose','Mechanical memory flower','وردة الذكريات الميكانيكية','Twist the cam to slide six petals and reveal a gift.','قرص حلزوني يفتح البتلات الست ويكشف حجرة الهدية.'],
 ['lab_voice','Voice fingerprint','بصمة الصوت','Turn an actual audio recording into a waveform relief with optional QR.','حوّل تسجيلًا صوتيًا فعليًا إلى مجسم مع رمز QR اختياري.'],
 ['lab_maze','Secret maze gift box','صندوق المتاهة السرّي','A personalized cylindrical maze with a moving follower and decoy paths.','متاهة أسطوانية بمسار مخصص وغطاء متحرك ومسارات خادعة.'],
 ['lab_map','Memory location relief','مجسم مكان الذكريات','Real building footprints and elevation, with an editable caption.','مجسم لموقع جغرافي مع المباني والارتفاعات والنص المخصص.'],
 ['lab_sweep','Orbit name sculpture','منحوتة الاسم المنحنية','Original radial sweep with independent line sizes and optional flat letter caps.','منحوتة حروف بانحناء دائري أصلي مع تحكم مستقل بحجم كل سطر.'],
 ['lab_illusion','Two-view text illusion','منحوتة النص بوجهين','A single row of letters reveals two names from opposite diagonal viewing angles.','صف واحد من الحروف يظهر اسمًا مختلفًا من كل زاوية قطرية، مع دعم العربية.'],
 ['lab_crazy','Rhythmic name art','فن الأسماء المرحة','Freestanding overlapping tilted letters with variable thickness and optional icons.','حروف متداخلة ومائلة بسماكات مختلفة، دون لوحة مستطيلة، مع رمز اختياري.']
].map(([id,en,ar,descEn,descAr])=>({id,group:'lab',en,ar,descEn,descAr,original:!["lab_sweep","lab_illusion","lab_crazy"].includes(id),isNew:true,experimental:true,...(id==='lab_illusion'?{photoKinds:['anglePerspective','angleFront','angleSide','arabicExample','arabicFirstView','arabicSecondView'],photos:['lab_illusion','lab_illusion-2','lab_illusion-3','lab_illusion-arabic','lab_illusion-arabic-2','lab_illusion-arabic-3'].map(n=>'thumbnails/'+n+'.webp')}:id==='lab_sweep'?{photoKinds:['anglePerspective','angleFront','angleAlternate','arabicExample'],photos:['lab_sweep','lab_sweep-2','lab_sweep-3','lab_sweep-arabic'].map(n=>'thumbnails/'+n+'.webp')}:id==='lab_crazy'?{photoKinds:['anglePerspective','angleFront','angleAlternate','arabicExample'],photos:['lab_crazy','lab_crazy-2','lab_crazy-3','lab_crazy-arabic'].map(n=>'thumbnails/'+n+'.webp')}:{} )}));
