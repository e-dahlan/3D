import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Box,Boxes,Settings2,PackageOpen,Globe2,LoaderCircle} from 'lucide-react';
import Gallery from './Gallery.jsx';
import {dict} from './i18n.js';
import {settingsHash} from './lib/design-settings.js';
import './style.css';
import SiteSettings from './SiteSettings.jsx';
import RouteBoundary from './RouteBoundary.jsx';
import {removeLegacyOffline} from './lib/pwa.js';
import {recordUsage,routeEvent} from './lib/site-usage.js';
if(import.meta.env.PROD)removeLegacyOffline().catch(()=>{});
let lastRoute='';const countRoute=()=>{const event=routeEvent(location.hash),key=event.join(':');if(key!==lastRoute){lastRoute=key;recordUsage(...event)}};countRoute();window.addEventListener('hashchange',countRoute);
const App=React.lazy(()=>import('./App.jsx'));
const needsWorkspace=()=>location.hash==='#/tools'||/^#\/model\//.test(location.hash);
const openModel=(id,params)=>{const colors=params&&id==='monogram'?{English_Initial:params.base_color,Arabic_Name:params.text_color,SnapFit_Initial:params.base_color,SnapFit_Name:params.text_color}:params&&id==='topper'?{Backing_Stick:params.base_color,Front_Text:params.text_color}:{};location.hash=params?settingsHash(id,{params,colors,names:[],copies:1,printMode:'ams'}):'/model/'+id;};
function LibraryEntry(){
 const [workspace,setWorkspace]=useState(needsWorkspace),[projects,setProjects]=useState(false),[lang,setLang]=useState(()=>{try{return localStorage.getItem('formforge-lang')==='ar'?'ar':'en'}catch{return 'en'}});
 useEffect(()=>{const change=()=>{if(needsWorkspace())setWorkspace(true)};window.addEventListener('hashchange',change);change();return()=>window.removeEventListener('hashchange',change)},[]);
 useEffect(()=>{if(workspace)return;document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=(lang==='ar'?'مكتبة التصاميم':'Model Library')+' | MeshMakery';try{localStorage.setItem('formforge-lang',lang)}catch{}},[lang,workspace]);
 const t=dict[lang];
 return workspace?<RouteBoundary lang={lang}><React.Suspense fallback={<div className="route-loader"><LoaderCircle className="spin" size={30}/>{lang==='ar'?'جاري تحميل المحرّر…':'Loading editor…'}</div>}><App initialProjectsOpen={projects}/></React.Suspense></RouteBoundary>:<div className="app-shell gallery-shell"><header className="navbar"><button className="brand brand-home" onClick={()=>{location.hash='/';window.scrollTo(0,0)}} aria-label={t.model}><div className="logo"><img src={new URL(import.meta.env.BASE_URL+'favicon.svg',location.href).href} alt="" width="43" height="43"/></div><div><div className="brand-name">{t.brand}<span>.</span></div></div></button><span className="nav-divider"/><button className="nav-button library-nav active" onClick={()=>{location.hash='/';window.scrollTo(0,0)}} aria-label={t.model}><Boxes size={18}/><span>{t.model}</span></button><button className="nav-button workshop-nav" onClick={()=>location.hash='/tools'} aria-label={t.workshopNav}><Settings2 size={17}/><span>{t.workshopNav}</span></button><button className="nav-button projects-nav" onClick={()=>{setProjects(true);setWorkspace(true)}}><PackageOpen size={18}/><span>{lang==='ar'?'مشاريعي':'My projects'}</span></button><div className="grow"/><SiteSettings lang={lang}/><button className="language" onClick={()=>setLang(l=>l==='ar'?'en':'ar')}><Globe2 size={18}/><span>{t.lang}</span></button></header><Gallery lang={lang} t={t} onOpen={openModel}/></div>;
}
createRoot(document.getElementById('root')).render(<LibraryEntry/>);
