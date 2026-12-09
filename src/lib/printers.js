// Nominal manufacturer's build volumes in X × Y × Z millimeters.
// Real slicer profiles may reserve small edge/purge zones.
export const printerGroups=[
 {brand:'Bambu Lab',models:[
 ['a1mini','A1 mini',180,180,180],['a1','A1',256,256,256],['p1p','P1P',256,256,256],['p1s','P1S',256,256,256],['p2s','P2S',256,256,256],['x1c','X1 Carbon',256,256,256],['h2d-single','H2D · Single nozzle',325,320,325],['h2d-total','H2D · Total dual-head volume',350,320,325]]},
 {brand:'Creality',models:[
 ['k2se','K2 SE',220,215,245],['k2','K2',260,260,260],['k2pro','K2 Pro',300,300,300],['k2plus','K2 Plus',350,350,350],['k1','K1',220,220,250],['k1c','K1C',220,220,250],['k1max','K1 Max',300,300,300],['ender3s1pro','Ender-3 S1 Pro',220,220,270],['ender3v3','Ender-3 V3',220,220,250],['ender3v3se','Ender-3 V3 SE',220,220,250],['ender3v3ke','Ender-3 V3 KE',220,220,240]]},
 {brand:'Prusa',models:[
 ['mini','MINI+',180,180,180],['mk3s','i3 MK3S+',250,210,210],['mk4s','MK4 / MK4S',250,210,220],['coreone','CORE One / CORE One+',250,220,270],['coreonel','CORE One L',300,300,330],['xl','XL',360,360,360]]},
 {brand:'ELEGOO',models:[
 ['neptune4','Neptune 4 / 4 Pro',225,225,265],['neptune4plus','Neptune 4 Plus',320,320,385],['neptune4max','Neptune 4 Max',420,420,480],['centauri','Centauri Carbon',256,256,256]]},
 {brand:'Anycubic',models:[
 ['kobra3','Kobra 3 / V2',250,250,260],['kobras1','Kobra S1',250,250,250],['kobra3max','Kobra 3 Max',420,420,500]]},
 {brand:'Flashforge',models:[['ad5m','Adventurer 5M',220,220,220],['ad5mpro','Adventurer 5M Pro',220,220,220]]},
 {brand:'QIDI',models:[['q1pro','Q1 Pro',245,245,240],['plus4','Plus 4',305,305,280],['xmax3','X-Max 3',325,325,315],['xplus3','X-Plus 3',280,280,270]]}
];
export const printers=printerGroups.flatMap(g=>g.models.map(([id,name,x,y,z])=>({id,name,brand:g.brand,size:[x,y,z]})));
export const dimensionsFor=(id,custom)=>id==='custom'?custom:(printers.find(x=>x.id===id)||printers.find(x=>x.id==='a1')).size;
export const fitsBed=(dimensions,bed)=>!!dimensions&&dimensions.every((n,i)=>n<=bed[i]+0.01);
