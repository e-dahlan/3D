import {labSamples,labModels} from './lab-models.js';
import keychain from './keychain.scad?raw';
import bin from './bin.scad?raw';
import dual from './Dual_Name_Keychain_Generator.scad?raw';
import monogram from './FINAL_Monogram_Customizer.scad?raw';
import name from './Custom_Name_Generator.scad?raw';
import stencil from './Coffee_Cocoa_Stencil_Generator.scad?raw';
import topper from './Arabic_Cake_Topper_Generator.scad?raw';
import cable from './Snap_On_Cable_Label_Generator.scad?raw';
import plate from './Saudi_License_Plate_Generator.scad?raw';
import bookmark from './Arabic_Calligraphy_Bookmark_Generator.scad?raw';
import parking from './Car_Parking_Phone_Plate_Generator.scad?raw';

import basket from './basket.scad?raw';
import drawer from './drawer.scad?raw';
import gridfinity from './gridfinity.scad?raw';
import battery from './battery.scad?raw';
import electronics from './electronics.scad?raw';
import rack_shelf from './rack_shelf.scad?raw';
import nozzle_organizer from './nozzle_organizer.scad?raw';
import silica from './silica.scad?raw';
import desk_sign from './desk_sign.scad?raw';
import house_sign from './house_sign.scad?raw';
import qr_sign from './qr_sign.scad?raw';
import luggage from './luggage.scad?raw';
import phone_stand from './phone_stand.scad?raw';
import wire_guide from './wire_guide.scad?raw';
import screw_organizer from './screw_organizer.scad?raw';
import cookie_tool from './cookie_tool.scad?raw';

import {studioSamples,studioModels} from './studio-additions.js';
import {readyModels} from './ready.js';
import nationalAddress from './national_address.scad?raw';
import uaePlate from './uae_plate.scad?raw';
import bahrainPlate from './bahrain_plate.scad?raw';
import qatarPlate from './qatar_plate.scad?raw';
import kuwaitPlate from './kuwait_plate.scad?raw';
import jordanPlate from './jordan_plate.scad?raw';
import egyptPlate from './egypt_plate.scad?raw';
import {nationalAddressModel} from './national-address-presets.js';

export const samples={...labSamples,...studioSamples,keychain,bin,dual,monogram,name,stencil,topper,cable,plate,bookmark,parking,basket,drawer,gridfinity,battery,electronics,rack_shelf,nozzle_organizer,silica,desk_sign,house_sign,qr_sign,luggage,phone_stand,wire_guide,screw_organizer,cookie_tool,national_address:nationalAddress,egypt_plate:egyptPlate,uae_plate:uaePlate,bahrain_plate:bahrainPlate,qatar_plate:qatarPlate,kuwait_plate:kuwaitPlate,jordan_plate:jordanPlate};
export const catalog=[
  ...labModels,
  ...studioModels,
  nationalAddressModel,
  {id:'keychain',group:'personal',en:'Nameplate keychain',ar:'ميدالية أسماء مخصصة',descEn:'Two-color printable nameplate',descAr:'ميدالية اسم قابلة للطباعة بلونين'},
  {id:'dual',group:'personal',en:'Dual-name keychain',ar:'ميدالية اسم مزدوجة',descEn:'Two lines of text with customizable contour and loop',descAr:'اسمان أو سطران مع قاعدة وحلقة قابلة للتخصيص'},
  {id:'monogram',group:'personal',en:'Luxury monogram',ar:'مونوغرام فاخر',descEn:'Decorative initial, Arabic name, optional frame and inlay',descAr:'حرف مزخرف واسم عربي مع خيارات الإطار والتطعيم'},
  {id:'name',group:'personal',en:'3D initial & Arabic name',ar:'حرف ثلاثي الأبعاد مع اسم عربي',descEn:'Standing English initial with a raised Arabic name',descAr:'حرف إنجليزي قائم مع اسم عربي بارز'},
  {id:'bookmark',group:'personal',en:'Arabic calligraphy bookmark',ar:'فاصل كتاب بالخط العربي',descEn:'Custom calligraphy, decorative head and tassel hole',descAr:'فاصل كتاب بعبارة مخصصة وزخرفة وثقب للتعليقة'},
  {id:'topper',group:'personal',en:'Arabic cake topper',ar:'زينة كيك بالخط العربي',descEn:'Two-line celebration topper with customizable sticks',descAr:'زينة كيك بعبارة من سطرين وأعواد تثبيت'},
  {id:'bin',group:'utility',en:'Stackable storage bin',ar:'علبة تنظيم قابلة للتكديس',descEn:'Open-top stackable organizer',descAr:'علبة تنظيم مفتوحة قابلة للتكديس'},
  {id:'stencil',group:'utility',en:'Coffee & cocoa stencil',ar:'قالب تزيين القهوة والكاكاو',descEn:'Personalized beverage stencil with bridge and handle options',descAr:'قالب تزيين بعبارة مخصصة وجسور ومقبض'},
  {id:'cable',group:'utility',en:'Snap-on cable label',ar:'مشبك تعريف الأسلاك',descEn:'Clip-on cable organizer with a raised label',descAr:'مشبك للأسلاك بملصق بارز قابل للتخصيص'},
  {id:'parking',group:'vehicle',en:'Parking phone display',ar:'لوحة رقم الجوال للسيارة',descEn:'Dashboard contact display with customizable phone number',descAr:'حامل عرض رقم الجوال على طبلون السيارة'},
  {id:'egypt_plate',group:'vehicle',original:true,en:'Egyptian plate · decorative miniature',ar:'لوحة سيارة مصرية مصغرة',descEn:'Six category colors, paired Arabic/Latin characters, six hanging styles and true color inlays. Decorative only.',descAr:'ستة ألوان، حروف وأرقام متقابلة، ستة خيارات للتعليق وألوان مدمجة. للزينة فقط.'},
  {id:'uae_plate',group:'vehicle',original:true,en:'UAE plate · decorative miniature',ar:'لوحة الإمارات مصغرة',descEn:'Dubai and Abu Dhabi, with long and compact Abu Dhabi layouts',descAr:'اختيار دبي أو أبوظبي، مع تصميم طويل وقصير لأبوظبي',photos:['thumbnails/uae_plate.webp','thumbnails/uae_plate-2.webp','thumbnails/uae_plate-3.webp','thumbnails/uae_plate-4.webp'],photoKinds:['anglePerspective','angleFront','abuDhabiWide','abuDhabiCompact']},
  {id:'bahrain_plate',photoKinds:['anglePerspective','angleFront','alternateDesign'],group:'vehicle',original:true,en:'Bahrain plate · decorative miniature',ar:'لوحة البحرين مصغرة',descEn:'Long and compact layouts with flag and blue lettering',descAr:'شكل طويل وقصير مع العلم والكتابة الزرقاء'},
  {id:'qatar_plate',photoKinds:['qatarOldCompact','qatarOldWide','qatarNewWide','qatarNewCompact'],photos:['thumbnails/qatar_plate.webp','thumbnails/qatar_plate-2.webp','thumbnails/qatar_plate-3.webp','thumbnails/qatar_plate-4.webp'],group:'vehicle',original:true,en:'Qatar plate · decorative miniature',ar:'لوحة قطر مصغرة',descEn:'Old and new generations, each with long and compact formats',descAr:'الجيل القديم والجديد، ولكل منهما شكل طويل وقصير'},
  {id:'kuwait_plate',photoKinds:['anglePerspective','angleFront','alternateDesign'],group:'vehicle',original:true,en:'Kuwait plate · decorative miniature',ar:'لوحة الكويت مصغرة',descEn:'Long and compact black-and-white layouts',descAr:'تصميم طويل وقصير بالأبيض والأسود'},
  {id:'jordan_plate',photoKinds:['anglePerspective','angleFront','alternateDesign'],group:'vehicle',original:true,en:'Jordan plate · decorative miniature',ar:'لوحة الأردن مصغرة',descEn:'Long and compact black-and-white layouts with code and number',descAr:'تصميم طويل وقصير بالأبيض والأسود مع الرمز والرقم'},
  {id:'plate',group:'vehicle',en:'Saudi plate · decorative keychain',ar:'ميدالية لوحة سعودية للزينة',descEn:'Novelty keychain and decorative display only · not an official plate',descAr:'ميدالية وعرض للزينة فقط، وليست بديلًا عن اللوحات الرسمية'},
  {"id": "basket", "group": "organization", "en": "Handled storage basket", "ar": "سلة تخزين بمقبض", "descEn": "Exact inside dimensions, reinforced handle, ventilation and dividers", "descAr": "مقاسات داخلية دقيقة، مقبض معزز، فتحات تهوية وفواصل", "original": true},
  {"id": "drawer", "group": "organization", "en": "Drawer organizer", "ar": "منظم أدراج مخصص", "descEn": "Custom compartments, floor and divider height", "descAr": "خانات وفواصل قابلة للتخصيص حسب مقاس الدرج", "original": true},
  {"id": "gridfinity", "group": "organization", "en": "Gridfinity-style bin", "ar": "علبة Gridfinity معيارية", "descEn": "42 mm grid, compartments, label shelf and optional magnet sockets", "descAr": "وحدات 42 مم، فواصل، رف للملصق وفتحات مغناطيس اختيارية", "original": true},
  {"id": "battery", "group": "organization", "en": "Battery organizer", "ar": "منظم البطاريات", "descEn": "AA, AAA, 18650, 21700 or custom diameter", "descAr": "خيارات AA وAAA و18650 و21700 أو قطر مخصص", "original": true},
  {"id": "electronics", "group": "electronics", "en": "Electronics enclosure", "ar": "صندوق إلكترونيات بغطاء", "descEn": "Internal dimensions, vents, port, mounting posts and separate lid", "descAr": "مقاسات داخلية وتهوية ومنفذ وقواعد تثبيت وغطاء منفصل", "original": true},
  {"id": "rack_shelf", "group": "electronics", "en": "Mini rack shelf", "ar": "رف أجهزة شبكات Rack", "descEn": "Custom rack width, mounting ears and vented shelf", "descAr": "عرض مخصص للراك وأذان تثبيت ورف بفتحات تهوية", "original": true},
  {"id": "nozzle_organizer", "group": "printer", "en": "Nozzle organizer", "ar": "منظم فوهات الطابعة", "descEn": "Custom sockets, size and raised label", "descAr": "فتحات للفوهات بأقطار مخصصة ونص بارز", "original": true},
  {"id": "silica", "group": "printer", "en": "Filament spool desiccant holder", "ar": "حافظة سيليكا لبكرة الفلمنت", "descEn": "Perforated cylinder and separate friction-fit lid", "descAr": "أسطوانة مثقبة وغطاء منفصل قابل للتركيب", "original": true},
  {"id": "desk_sign", "group": "personal", "en": "Desk name sign", "ar": "لوحة اسم مكتبية", "descEn": "Bilingual names and titles on a supported display stand", "descAr": "الاسم والمسمى باللغة العربية أو الإنجليزية على حامل مكتبي", "original": true},
  {"id": "house_sign", "group": "personal", "en": "House & door plaque", "ar": "لوحة منزل أو باب", "descEn": "Custom number, name, decorative border and optional mounting holes", "descAr": "رقم المنزل والاسم والإطار وفتحات تثبيت اختيارية", "original": true},
  {"id": "qr_sign", "group": "personal", "en": "QR code plaque", "ar": "لوحة QR Code", "descEn": "Create a real scannable URL, Wi-Fi or contact QR in two colors", "descAr": "رمز QR فعلي لرابط أو شبكة Wi-Fi أو جهة اتصال بلونين", "original": true},
  {"id": "luggage", "group": "personal", "en": "Luggage tag", "ar": "بطاقة تعريف حقيبة", "descEn": "Name, contact number and adjustable strap slot", "descAr": "الاسم ورقم التواصل وفتحة حزام قابلة للتعديل", "original": true},
  {"id": "phone_stand", "group": "utility", "en": "Adjustable phone stand", "ar": "حامل جوال مخصص", "descEn": "Device thickness, viewing angle and charging slot", "descAr": "سماكة الجهاز وزاوية العرض وفتحة الشحن", "original": true},
  {"id": "wire_guide", "group": "utility", "en": "Cable management rail", "ar": "منظم أسلاك متعدد", "descEn": "Cable diameter, clip count and screw mounting", "descAr": "قطر السلك وعدد المشابك والتثبيت بالمسامير", "original": true},
  {"id": "screw_organizer", "group": "organization", "en": "Screw & hardware organizer", "ar": "منظم المسامير والقطع", "descEn": "Custom compartments and identification label", "descAr": "خانات مخصصة للمسامير والقطع مع ملصق تعريف", "original": true},
  {"id": "cookie_tool", "group": "utility", "en": "Custom cutter & stamp", "ar": "قالب قص وختم مخصص", "descEn": "Choice of cutting edge or mirrored text stamp", "descAr": "قالب قص أو ختم نص معكوس للطباعة", "original": true},
].map(m=>({...m,type:'parametric',actionPhoto:'actions/'+m.id+'.webp',thumbnail:m.thumbnail||'thumbnails/'+m.id+'.webp',photos:m.photos||['thumbnails/'+m.id+'.webp','thumbnails/'+m.id+'-2.webp','thumbnails/'+m.id+'-3.webp']})).concat(readyModels.map(m=>({...m,type:'ready'})));
export const modelGroups=[
  {id:"lab",en:"DAHLAN LAB",ar:"مختبر الابتكار"},
  {id:'address',en:'National address signs',ar:'لوحات العنوان الوطني'},
  {id:'personal',en:'Names & gifts',ar:'الأسماء والهدايا'},
  {id:'utility',en:'Everyday tools',ar:'أدوات وتنظيم'},
  {id:'organization',en:'Storage & organization',ar:'التخزين والتنظيم'},
  {id:'electronics',en:'Electronics & networking',ar:'الإلكترونيات والشبكات'},
  {id:'printer',en:'3D printing accessories',ar:'ملحقات الطباعة ثلاثية الأبعاد'},
  {id:'vehicle',en:'Car accessories',ar:'إكسسوارات السيارة'},
];
