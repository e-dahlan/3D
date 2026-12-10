// Explicit opt-in, no identifiers, filenames, text, URLs or uploaded models.
import {catalog} from '../models/catalog-meta.js';
export const CONSENT='dahlan-usage-consent-v1',COUNTS='dahlan-local-usage-v1';
const ids=new Set(catalog.map(m=>m.id)),tools=new Set(['split','size','inspect','geometry','calibration','costCalc','filamentCalc','formats']),exportsSet=new Set(['stl','3mf','zip']);
export function validEvent(kind,key){return typeof key==='string'&&(kind==='page'&&['library','tools'].includes(key)||kind==='model'&&ids.has(key)||kind==='tool'&&tools.has(key)||kind==='export'&&exportsSet.has(key));}
export function readConsent(storage){try{return (storage||localStorage).getItem(CONSENT)==='yes'}catch{return false}}
export function readUsage(storage){try{const d=JSON.parse((storage||localStorage).getItem(COUNTS)||'{}');return Object.fromEntries(Object.entries(d).filter(([k,n])=>{const [a,b,...extra]=k.split(':');return !extra.length&&validEvent(a,b)&&Number.isSafeInteger(n)&&n>=0&&n<=1e9}));}catch{return {}}}
export function incrementUsage(kind,key,storage){if(!validEvent(kind,key)||!readConsent(storage))return false;try{const st=storage||localStorage,d=readUsage(st),k=kind+':'+key;d[k]=Math.min(1e9,(d[k]||0)+1);st.setItem(COUNTS,JSON.stringify(d));return true}catch{return false}}
export function setConsent(enabled,storage){const st=storage||localStorage;st.setItem(CONSENT,enabled?'yes':'no');if(!enabled)st.removeItem(COUNTS);}
export function recordUsage(kind,key){
 if(typeof navigator!=='undefined'&&(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'))return;
 if(!incrementUsage(kind,key))return;
 // Optional Pages Function. No retry queue, no background sync, no query or referrer.
 if(typeof location!=='undefined'&&location.hostname==='meshmakery.com'){
  fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,key}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'}).catch(()=>{});
 }
}
export function routeEvent(hash){const id=String(hash||'').match(/^#\/model\/([a-zA-Z0-9_-]+)(?:\?|$)/)?.[1];return id&&ids.has(id)?['model',id]:['page',hash==='#/tools'?'tools':'library'];}
export const initialTool=search=>{const v=new URLSearchParams(search||'').get('tool');return tools.has(v)?v:'split';};
