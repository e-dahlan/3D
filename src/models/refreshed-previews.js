// All personalized models whose old artwork may contain the retired brand.
export const refreshedModels=new Set(['keychain','dual','monogram','name','desk_sign','house_sign','luggage','lab_crazy','lab_cryptex','lab_family','lab_heritage','lab_maze','lab_shadow','lab_sweep','lab_illusion','lightbox','name_magnet','national_address','office_sign','qr_sign','standalone_name','wax_stamp','calligraphy_name']);
export function refreshedPhoto(path){
 if(typeof path!=='string'||!path.endsWith('.webp'))return path;
 const name=path.split('/').at(-1).slice(0,-5);
 const affected=[...refreshedModels].some(id=>name===id||name.startsWith(id+'-')||name.startsWith('style-'+id+'-')||id==='national_address'&&name.startsWith(id+'_'));
 return affected?'previews/'+path.replace(/\.webp$/,'.png'):path;
}
export const isRefreshed=path=>typeof path==='string'&&path.startsWith('previews/');
