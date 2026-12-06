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

import {readyModels} from './ready.js';

export const samples={keychain,bin,dual,monogram,name,stencil,topper,cable,plate,bookmark,parking};
export const catalog=[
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
  {id:'plate',group:'vehicle',en:'Saudi plate · decorative keychain',ar:'ميدالية لوحة سعودية للزينة',descEn:'Novelty keychain and decorative display only · not an official plate',descAr:'ميدالية وعرض للزينة فقط، وليست بديلًا عن اللوحات الرسمية'},
].map(m=>({...m,type:'parametric',thumbnail:'thumbnails/'+m.id+'.webp',photos:['thumbnails/'+m.id+'.webp','thumbnails/'+m.id+'-2.webp','thumbnails/'+m.id+'-3.webp']})).concat(readyModels.map(m=>({...m,type:'ready'})));
export const modelGroups=[
  {id:'personal',en:'Names & gifts',ar:'الأسماء والهدايا'},
  {id:'utility',en:'Everyday tools',ar:'أدوات وتنظيم'},
  {id:'vehicle',en:'Car accessories',ar:'إكسسوارات السيارة'},
];
