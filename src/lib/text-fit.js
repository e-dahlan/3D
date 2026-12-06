import {bidiRuns,hasArabic,preprocess} from './arabic.js';
import {arabicFamilies} from './font-options.js';

// Fit the real native glyph metrics of each Unicode bidi run. The numbers
// and Latin segments stay LTR, while Arabic words are shaped by HarfBuzz
// and placed RTL within their own visual run.
export function fittedTextModule(values,name='d3_fit',visual=false){
 const entries=[...new Set(values.map(v=>String(v)))].map(value=>{
  const transformed=preprocess(value,visual?'visual':'native');
  const runs=value.trim()?(visual?[[transformed,'ltr']]:bidiRuns(value)):[];
  return [transformed,runs.map(([text,dir])=>[text,dir,hasArabic(text)])];
 });
 const arPatterns=arabicFamilies.flatMap(f=>[f,f+':style=Bold',f+':style=Regular']);
 return `
function d3_sum_before(a,i) = i<=0 ? 0 : a[i-1]+d3_sum_before(a,i-1);
function d3_member(a,v) = len([for(x=a) if(x==v) 1])>0;
function d3_find_runs(value,dir) =
  let(rows=${JSON.stringify(entries)},match=[for(row=rows) if(row[0]==value) row[1]])
  len(match)>0?match[0]:[[value,dir,dir=="rtl"]];
function d3_font_for(family,run) =
    run[2]&&!d3_member(${JSON.stringify(arPatterns)},family)
       ? "Cairo:style=Bold" : family;
module ${name}(value,family,size,max_w,max_h,direction="ltr",lang="en",script="Latn") {
    runs=d3_find_runs(value,direction);
    if(len(value)>0 && len(runs)>0){
      run_fonts=[for(run=runs) d3_font_for(family,run)];
      metrics=[for(i=[0:len(runs)-1])
        textmetrics(runs[i][0],font=run_fonts[i],size=size,direction=runs[i][1])];
      advances=[for(m=metrics) abs(m.advance[0])];
      offsets=[for(i=[0:len(runs)-1]) d3_sum_before(advances,i)];
      left=min([for(i=[0:len(runs)-1]) offsets[i]+metrics[i].position[0]]);
      right=max([for(i=[0:len(runs)-1]) offsets[i]+metrics[i].position[0]+metrics[i].size[0]]);
      bottom=min([for(m=metrics) m.position[1]]);
      top=max([for(m=metrics) m.position[1]+m.size[1]]);
      factor=min(1,max_w/max(0.01,right-left),max_h/max(0.01,top-bottom));
      scale([factor,factor]) translate([-(left+right)/2,-(bottom+top)/2])
      for(i=[0:len(runs)-1])
        translate([offsets[i],0]) text(runs[i][0],font=run_fonts[i],size=size,direction=runs[i][1],halign="left",valign="baseline");
    }
}
`;
}
