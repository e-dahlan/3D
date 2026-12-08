import lightbox from './lightbox.scad?raw';
import office_sign from './office_sign.scad?raw';
import wall_grid from './wall_grid.scad?raw';
import modular_drawer from './modular_drawer.scad?raw';
import flip_parking from './flip_parking.scad?raw';
import lithophane from './lithophane.scad?raw';
import wax_stamp from './wax_stamp.scad?raw';
import spool_holder from './spool_holder.scad?raw';
import router_mount from './router_mount.scad?raw';
import tool_battery_mount from './tool_battery_mount.scad?raw';
import ramadan_lantern from './ramadan_lantern.scad?raw';
import logo_cookie from './logo_cookie.scad?raw';
import name_magnet from './name_magnet.scad?raw';
import standalone_name from './standalone_name.scad?raw';
import calligraphy_name from './calligraphy_name.scad?raw';
export const studioSamples={lightbox,office_sign,wall_grid,modular_drawer,flip_parking,lithophane,wax_stamp,spool_holder,router_mount,tool_battery_mount,ramadan_lantern,logo_cookie,name_magnet,standalone_name,calligraphy_name};
export const studioModels=[
 ['lightbox','personal','Illuminated name lightbox','لوحة اسم مضيئة','Diffuser, name, LED channel and removable face','واجهة اسم وناشر ضوء ومكان LED وغطاء قابل للفك'],
 ['office_sign','personal','Office & room sign','لوحة مكتب وغرفة','Name, role, room number and screw holes','الاسم والمسمى ورقم الغرفة وفتحات التثبيت'],
 ['wall_grid','organization','Honeycomb wall organizer','منظم حائط سداسي معياري','Custom grid and matching detachable hook','شبكة سداسية بمقاسات مخصصة وخطاف قابل للفك'],
 ['modular_drawer','organization','Modular drawer organizer','منظم أدراج بفواصل قابلة للفك','Exact internal dimensions and removable grid insert','مقاسات داخلية دقيقة وشبكة فواصل قابلة للإزالة'],
 ['flip_parking','vehicle','Flip-over parking number','لوحة رقم جوال قابلة للقلب','Reversible number insert with a privacy position','لوحة رقم قابلة للقلب لإخفاء الرقم'],
 ['lithophane','personal','Photo to lithophane','تحويل الصور إلى ليتوفين','Upload a photo and control light-transmitting thickness','ارفع صورة وحوّلها إلى مجسم متدرج السماكة'],
 ['wax_stamp','personal','Personalized seal stamp','مولّد أختام شخصية','Arabic or Latin text, uploaded artwork and removable handle','نص أو شعار مخصص ومقبض منفصل للتركيب'],
 ['spool_holder','printer','Wall spool holder','حامل بكرة فلمنت جداري','Adjustable spool width, hub, rod and screw plate','عرض وقطر البكرة وقطر المحور مع تثبيت جداري'],
 ['router_mount','electronics','Router & fan mounting tray','حامل راوتر ومروحة','Measured internal size and fan mounting opening','المقاس الداخلي للجهاز وفتحات مروحة قابلة للتخصيص'],
 ['tool_battery_mount','organization','Power-tool battery rail','حامل بطاريات العدد','Adjustable measured slide-on rails and mounting holes','سكة بطارية بأبعاد مقاسة وفتحات تثبيت'],
 ['ramadan_lantern','personal','Ramadan LED lantern','فانوس رمضان للإضاءة','Crescent or arched windows and removable cap for LED','هلال أو نوافذ مقوسة وغطاء منفصل لإضاءة LED'],
 ['logo_cookie','utility','Image cookie cutter & stamp','قالب قص وختم من صورة','Create a cutter or mirrored stamp from uploaded artwork','رفع صورة وتحويلها إلى قالب قص أو ختم معكوس'],
 ['name_magnet','personal','Personalized name magnet','مغناطيس اسم للثلاجة','Nameplate with recessed magnet sockets','لوحة اسم مع تجاويف للمغناطيس'],
 ['calligraphy_name','personal','Layered Arabic calligraphy','أسماء بالخط العربي المتداخل','Flowing Arabic lettering with an optional raised second name, without a rectangular backing','اسم عربي بخط فني مع اسم ثانٍ عربي أو إنجليزي بارز، بدون لوحة خلفية مستطيلة'],
 ['standalone_name','personal','Freestanding name','اسم ثلاثي الأبعاد مستقل','Connected lettering with a discreet rear supporting rail','حروف مجسمة متصلة بدعامة خلفية رفيعة'],
].map(([id,group,en,ar,descEn,descAr])=>({id,group,en,ar,descEn,descAr,original:true,isNew:true,photos:['thumbnails/'+id+'.webp','thumbnails/'+id+'-2.webp']}));
