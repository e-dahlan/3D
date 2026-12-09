// QR Model 2, byte encoding, versions 1–5, error correction L.
// Single Reed–Solomon block per version; mask patterns scored by ISO penalties.
const CAP=[19,34,55,80,108],ECC=[7,10,15,20,26];
function gf(a,b){let r=0;while(b){if(b&1)r^=a;a=(a<<1)^((a&128)?0x11d:0);b>>=1;}return r;}
function parity(data,n){
 let gen=[1];for(let i=0,p=1;i<n;i++,p=gf(p,2)){let next=Array(gen.length+1).fill(0);gen.forEach((g,j)=>{next[j]^=g;next[j+1]^=gf(g,p)});gen=next;}
 let buf=[...data,...Array(n).fill(0)];for(let i=0;i<data.length;i++){const v=buf[i];for(let j=0;j<gen.length;j++)buf[i+j]^=gf(gen[j],v);}
 return buf.slice(data.length);
}
const esc=s=>String(s??'').replace(/[\\;,":]/g,'\\$&');
export function qrPayload(p){
 if(p.qr_type==='wifi')return 'WIFI:T:'+p.wifi_security+';S:'+esc(p.wifi_ssid)+';P:'+esc(p.wifi_security==='nopass'?'':p.wifi_password)+';;';
 if(p.qr_type==='contact')return 'MECARD:N:'+esc(p.contact_name)+';TEL:'+esc(p.contact_phone)+';;';
 return String(p.qr_text||'https://meshmakery.com');
}
export function encodeQR(value, forcedMask=null){
 const raw=new TextEncoder().encode(value),eci=raw.some(b=>b>=128);
 let version=CAP.findIndex(n=>raw.length*8+12+(eci?12:0)<=n*8)+1;
 if(!version)throw Error('QR content too long (max 106 UTF-8 bytes; shorten the text / اختصر النص).');
 const n=version*4+17,cap=CAP[version-1],bits=[];
 const push=(v,k)=>{for(let i=k-1;i>=0;i--)bits.push((v>>>i)&1)};
 if(eci){push(7,4);push(26,8);}push(4,4);push(raw.length,8);for(const b of raw)push(b,8);
 push(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
 let data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
 for(let i=0;data.length<cap;i++)data.push(i%2?0x11:0xec);
 const code=[...data,...parity(data,ECC[version-1])];
 function matrix(mask){
  const m=Array.from({length:n},()=>Array(n).fill(null));
  const put=(x,y,v)=>{if(x>=0&&x<n&&y>=0&&y<n)m[y][x]=+!!v};
  function find(cx,cy){for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let d=Math.max(Math.abs(dx),Math.abs(dy));put(cx+dx,cy+dy,d!==2&&d!==4);}}
  find(3,3);find(n-4,3);find(3,n-4);
  for(let i=8;i<n-8;i++){put(i,6,i%2===0);put(6,i,i%2===0);}
  if(version>1){let c=n-7;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)put(c+dx,c+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}
  let fmt=8+mask,rem=fmt;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);
  const f=((fmt<<10)|rem)^0x5412,bit=i=>(f>>i)&1;
  for(let i=0;i<=5;i++)put(8,i,bit(i));put(8,7,bit(6));put(8,8,bit(7));put(7,8,bit(8));
  for(let i=9;i<15;i++)put(14-i,8,bit(i));
  for(let i=0;i<8;i++)put(n-1-i,8,bit(i));for(let i=8;i<15;i++)put(8,n-15+i,bit(i));put(8,n-8,1);
  const masks=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2===0,(x,y)=>(x*y)%2+(x*y)%3===0,(x,y)=>((x*y)%2+(x*y)%3)%2===0,(x,y)=>((x+y)%2+(x*y)%3)%2===0];
  let i=0,up=true;
  for(let right=n-1;right>=1;right-=2){if(right===6)right--;for(let row=0;row<n;row++){let y=up?n-1-row:row;for(let x=right;x>=right-1;x--){if(m[y][x]!==null)continue;const b=i<code.length*8?(code[i>>3]>>(7-(i&7)))&1:0;put(x,y,b^+masks[mask](x,y));i++;}}up=!up;}
  return m;
 }
 function score(m){
  let total=0,black=0;
  for(let y=0;y<n;y++){black+=m[y].reduce((a,b)=>a+b,0);for(let x=0;x<n;x++)if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])total+=3;}
  for(const lines of [m,m[0].map((_,i)=>m.map(r=>r[i]))])for(const row of lines){let run=1;for(let i=1;i<=n;i++){if(row[i]===row[i-1])run++;else{if(run>=5)total+=run-2;run=1;}}let s=row.join('');for(let i=0;i<=n-11;i++)if(s.slice(i,i+11)==='10111010000'||s.slice(i,i+11)==='00001011101')total+=40;}
  return total+Math.floor(Math.abs(black*100/(n*n)-50)/5)*10;
 }
 if(forcedMask!==null)return matrix(forcedMask);
 let best=null,min=Infinity;for(let i=0;i<8;i++){let m=matrix(i),s=score(m);if(s<min){min=s;best=m;}}return best;
}
