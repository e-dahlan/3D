import {validEvent} from '../../src/lib/site-usage.js';
const out=status=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function onRequestPost({request,env}){
 // Only same-origin, consent-enabled clients should send these aggregate events.
 // No IP/user-agent/referrer/cookies retained by this function.
 if(new URL(request.url).hostname!=='meshmakery.com'||request.headers.get('Origin')!=='https://meshmakery.com')return out(403);
 if(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1')return out(204);
 if(!env.USAGE_DB)return out(204);
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return out(415);
 let raw='';try{const reader=request.body.getReader(),decoder=new TextDecoder();let bytes=0;while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>256){await reader.cancel();return out(413)}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();const p=JSON.parse(raw);if(!p||Object.keys(p).length!==2||!validEvent(p.kind,p.key))return out(400);
 const day=new Date().toISOString().slice(0,10);await env.USAGE_DB.prepare('INSERT INTO usage_daily(day,kind,event_key,n) VALUES(?,?,?,1) ON CONFLICT(day,kind,event_key) DO UPDATE SET n=n+1').bind(day,p.kind,p.key).run();return out(204);
 }catch{return out(503)}
}
