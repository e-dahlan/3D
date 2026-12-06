// Five built-in style presets for one customizable Saudi short-address model.
export const nationalAddressPresets=[
 {id:'national_address_classic',style:'horizontal',en:'Classic horizontal',ar:'كلاسيكي أفقي',descEn:'Horizontal palm motif and four-letter / four-digit code with optional name.',descAr:'لوحة أفقية بنخلة وسيفين زخرفيين وعنوان مختصر واسم اختياري.',width:180,height:105,base:'#d2d3d2',text:'#252b31',mount:'corners',caption:true},
 {id:'national_address_minimal',style:'minimal',en:'Minimal square',ar:'مربع عصري',descEn:'Clean square sign with bold code, divider and vertical screw holes.',descAr:'لوحة مربعة بسيطة بخط واضح وفاصل وثقبي تعليق.',width:128,height:128,base:'#202124',text:'#f5f2e7',mount:'two_vertical',caption:false},
 {id:'national_address_vertical',style:'vertical',en:'Elegant vertical',ar:'عمودي فاخر',descEn:'Tall decorative plaque with palm motif and optional name.',descAr:'لوحة طولية بزخرفة نخلة وسيفين واسم اختياري.',width:115,height:165,base:'#202124',text:'#e7ca93',mount:'corners',caption:true},
 {id:'national_address_map',style:'map',en:'Saudi map',ar:'خريطة المملكة',descEn:'Vertical sign with a simplified Saudi map ornament.',descAr:'لوحة طولية بزخرفة مبسطة على شكل خريطة المملكة.',width:120,height:155,base:'#e3dfd5',text:'#26353b',mount:'two_vertical',caption:false},
 {id:'national_address_heritage',style:'heritage',en:'Heritage',ar:'زخرفة تراثية',descEn:'Najdi-inspired architectural ornament and clear short address.',descAr:'زخرفة معمارية مستوحاة من التراث النجدي وعنوان واضح.',width:120,height:160,base:'#264653',text:'#f2cd92',mount:'corners',caption:false},
];
export const addressPresetValues=p=>({address_style:p.style,width:p.width,height:p.height,base_color:p.base,text_color:p.text,mount_type:p.mount,show_caption:p.caption});

export const nationalAddressModel={
 id:'national_address',group:'address',original:true,
 en:'Saudi national address plaque',ar:'لوحة العنوان الوطني السعودي',
 descEn:'Four letters and four digits · choose from five styles inside the customizer.',
 descAr:'أربعة أحرف وأربعة أرقام · اختر من 5 أشكال داخل المخصص.',
 thumbnail:'thumbnails/national_address_classic.webp',
 photos:['thumbnails/national_address_classic.webp','thumbnails/national_address_classic-2.webp','thumbnails/national_address_classic-3.webp'],
};
export const findAddressPreset=styleOrLegacyId=>nationalAddressPresets.find(p=>p.style===styleOrLegacyId||p.id===styleOrLegacyId);
export function applyAddressPreset(params,styleOrLegacyId){
 const preset=findAddressPreset(styleOrLegacyId);
 return preset?{...params,...addressPresetValues(preset)}:params;
}
