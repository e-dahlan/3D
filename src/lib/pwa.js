let registration,installEvent=null;
const listeners=new Set();
const notify=()=>listeners.forEach(f=>f());
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;notify()});
 window.addEventListener('appinstalled',()=>{installEvent=null;notify()});
}
export const canInstall=()=>!!installEvent;
export const isInstalled=()=>typeof window!=='undefined'&&(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
export const subscribeInstall=fn=>{listeners.add(fn);return ()=>listeners.delete(fn)};
export async function installApp(){if(!installEvent)return false;const e=installEvent;installEvent=null;notify();await e.prompt();return (await e.userChoice).outcome==='accepted';}
export function registerOffline(){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator))return Promise.reject(Error('unavailable'));
 if(!registration)registration=navigator.serviceWorker.register(new URL(import.meta.env.BASE_URL+'sw.js',location.href),{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).catch(e=>{registration=null;throw e});
 return registration;
}
