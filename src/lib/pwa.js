let installEvent=null;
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
// Retire only this app's legacy offline worker and caches. Never clear
// localStorage, IndexedDB, saved projects, or calibration data.
export async function removeLegacyOffline(){
 if(typeof navigator!=='undefined'&&'serviceWorker' in navigator){
  const scope=new URL(import.meta.env.BASE_URL,location.href).href;
  const registration=await navigator.serviceWorker.getRegistration(scope).catch(()=>null);
  if(registration?.scope===scope)await registration.unregister().catch(()=>false);
 }
 if(typeof caches!=='undefined'){
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('dahlan-offline-')).map(k=>caches.delete(k)));
 }
}
