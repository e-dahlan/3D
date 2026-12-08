import {bounds} from './three-mf.js';
// Preview-only transforms: no mutation of STL buffers or exported plate layout.
export function bedPreview(groups,bed,index=-1){
 if(!groups?.length)return null;
 const selected=index<0?groups.map((g,i)=>({g,i})):[{g:groups[Math.min(index,groups.length-1)],i:Math.min(index,groups.length-1)}];
 const columns=Math.ceil(Math.sqrt(selected.length)),rows=Math.ceil(selected.length/columns),pitch=[bed[0]*1.12,bed[1]*1.12],plates=[],meshes=[];
 selected.forEach(({g,i},j)=>{
  const row=Math.floor(j/columns),count=Math.min(columns,selected.length-row*columns),x=(j%columns-(count-1)/2)*pitch[0],y=((rows-1)/2-row)*pitch[1],b=bounds(g);
  plates.push({index:i,center:[x,y,0]});for(const m of g)meshes.push({...m,previewOffset:[x-(b.min[0]+b.max[0])/2,y-(b.min[1]+b.max[1])/2,-b.min[2]]});
 });
 return {meshes,plates,key:selected.map(p=>p.i).join(',')+'|'+bed.join(',')};
}
