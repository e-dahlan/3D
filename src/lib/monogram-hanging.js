import {contains} from './direct-name.js';
// Position a small through-hole on the actual glyph's upper outline. No
// name/decor optimization, no pedestal, and no long artificial bridge.
export function hangingLoops(glyphs,mode){
 if(mode==='None')return [];
 if(!glyphs.length)throw Error('No main letter outline for hanging loop');
 const edges=glyphs.flatMap(g=>g.edges),points=glyphs.flatMap(g=>g.points);
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys),w=r-l,h=t-b;
 const inside=p=>glyphs.some(g=>contains(p,g));
 const dist=p=>Math.sqrt(Math.min(...edges.map(([a,c])=>{const x=c[0]-a[0],y=c[1]-a[1],n=x*x+y*y,u=n?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/n)):0;return (p[0]-a[0]-u*x)**2+(p[1]-a[1]-u*y)**2;})));
 const sampled=[];
 for(const [a,c] of edges){const n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/1.0));for(let i=0;i<=n;i++){const p=[a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n];if(p[1]>=b+h*.55)sampled.push(p);}}
 const result=[],sides=mode==='Both'?[-1,1]:mode==='Left'?[-1]:[1];
 for(const side of sides){
  let selected=null;
  const preferred=Math.min(5.75,Math.max(3.4,w*.19));
  for(const rad of [preferred,preferred*.85,preferred*.70]){
   const hole=Math.max(1.35,rad*.435);let best=null;
   for(const p of sampled){
    const rx=(p[0]-l)/w,ry=(p[1]-b)/h;
    if(side<0?rx>.58:rx<.42)continue;
    for(const degrees of [0,25,45,65]){
     const a=degrees*Math.PI/180,dx=side*Math.sin(a),dy=Math.cos(a),gap=rad-.9;
     const center=[p[0]+dx*gap,p[1]+dy*gap];
     if(inside(center))continue;
     const clearance=dist(center);if(clearance<hole+.25||clearance>rad-.55)continue;
     if(result.some(q=>Math.hypot(q.center[0]-center[0],q.center[1]-center[1])<q.outer+rad+.4))continue;
     // Prefer upper corners; preserve an open hole and a positive bite.
     const score=ry*1.3+(side<0?1-rx:rx)*.65+(rad-clearance)*.06-degrees*.001;
     if(!best||score>best.score)best={center,outer:rad,inner:hole,score};
    }
   }
   if(best){selected=best;break;}
  }
  if(!selected)throw Error('The main letter is too narrow for the requested hanging loops. Increase its size or use a wider font.');
  result.push(selected);
 }
 return result;
}
export function hangingLoopCode(loops){return loops.map(({center,outer,inner})=>'translate('+JSON.stringify(center.map(v=>+v.toFixed(5)))+') difference(){circle(r='+outer+',$fn=48);circle(r='+inner+',$fn=48); }').join('\n');}
