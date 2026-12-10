export async function inspect3MFArchive(zip,parseXML){
 const entries=Object.values(zip.files).filter(e=>!e.dir);if(entries.length>3000)throw Error('Too many archive entries');
 const mandatory=['[Content_Types].xml','_rels/.rels','3D/3dmodel.model'],missing=mandatory.filter(n=>!zip.file(n));
 const models=entries.filter(e=>/^3D\/.*\.model$/i.test(e.name));if(!models.length)throw Error('No 3MF model XML');
 let total=0,stats={objects:0,triangles:0,buildItems:0,materials:0,unit:'millimeter'};
 for(const entry of models){const size=entry._data?.uncompressedSize;if(!Number.isFinite(size)||size>100*1024*1024||total+size>150*1024*1024)throw Error('Model XML exceeds inspection limit');
  total+=size;const s=parseXML(await entry.async('string'));for(const k of ['objects','triangles','buildItems','materials'])stats[k]+=s[k];stats.unit=s.unit;}
 return {...stats,files:entries.length,missing,project:entries.some(e=>/Metadata\/(project_settings|model_settings|Slic3r_PE)/i.test(e.name))};
}
