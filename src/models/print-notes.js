import {sectionFor} from './library.js';
const notes={
 names:['للأسماء القائمة: اطبع وفق وضع سرير الطباعة؛ افحص اتصال النقاط والحروف والثبات قبل التصدير.','For standing names, use the print-bed orientation; check dots, connected letters and stability.'],
 keychains:['اطبع الوجه الخلفي على السرير. راجع سماكة حلقة التعليق، وجرّب المقاس قبل الاستخدام.','Place the flat back down. Check the loop thickness and fit.'],
 cars:['اطبع اللوحة مسطحة؛ التفاصيل الصغيرة تحتاج إعدادات مناسبة للفوهة. للزينة فقط.','Print the plate flat; match small details to your nozzle. Decorative use only.'],
 desk:['افحص مساحة التلامس مع السرير. جرّب زاوية الحامل وسماكة الجهاز عند الحاجة.','Check bed contact and verify device thickness or display angle when relevant.'],
 signs:['اطبع اللوحة مستوية. راجع بروز النص والثقوب ومقاسات التثبيت.','Print the plaque flat; check text relief, holes and mounting size.'],
 lighting:['تحقق من بروزات الفتحات والسقف، واترك تهوية حول إضاءة LED. لا تستخدم لهبًا.','Check window/roof overhangs and ventilate the LED compartment. No flame.'],
 gifts:['افحص الأجزاء الصغيرة والبروزات. اطبع الأجزاء المتحركة منفصلة واختبر الخلوص إن وجدت.','Check small features and overhangs. Print moving parts separately and test fit where applicable.'],
 storage:['اطبع القاعدة على السرير؛ راجع الجدران والفواصل ومقاسات المحتويات.','Print base-down; verify walls, dividers and object dimensions.'],
 kitchen:['اطبع السطح المستوي للأسفل، وافحص حواف القص والملامسة. ملاءمة ملامسة الطعام تعتمد على الخامة والتشطيب والتنظيف.','Print flat-side down; check cutting/contact edges. Food contact suitability depends on material, finish and cleaning.'],
 printing:['راجع المقاسات الفعلية للبكرة أو الفوهة. افحص سماكة الأجزاء الحاملة قبل الاستخدام.','Verify actual spool/nozzle dimensions and thickness of load-bearing areas before use.'],
 tools:['تحقق من مقاسات الثقوب والجهاز، وراجع اتجاه الطبقات ومقاومة التحميل.','Verify holes and device dimensions, layer direction and load resistance.'],
 puzzles:['اطبع جميع القطع منفصلة واختبر حركة الأجزاء والخلوص قبل التجميع.','Print all pieces separately and test motion and clearance before assembly.'],
};
export function printNote(id,lang){return notes[sectionFor(id)?.id]?.[lang==='ar'?0:1]||'';}
