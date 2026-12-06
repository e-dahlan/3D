// Actual text metrics are available in the bundled OpenSCAD WASM release.
// Compute each visual run's native advance and bounding rectangle, then
// scale uniformly; no stretching or cutting off glyphs.
export function fittedLabelModule(runs){
  return `
function ff_sum_before(a,i) = i<=0 ? 0 : a[i-1]+ff_sum_before(a,i-1);
module ff_fit_label(value, family, size, max_w, max_h, direction="ltr") {
    runs=${JSON.stringify(runs)};
    if(len(runs)>0){
      metrics=[for(run=runs) textmetrics(run[0],font=family,size=size,direction=run[1])];
      advances=[for(m=metrics) m.advance[0]];
      offsets=[for(i=[0:len(runs)-1]) ff_sum_before(advances,i)];
      left=min([for(i=[0:len(runs)-1]) offsets[i]+metrics[i].position[0]]);
      right=max([for(i=[0:len(runs)-1]) offsets[i]+metrics[i].position[0]+metrics[i].size[0]]);
      bottom=min([for(m=metrics) m.position[1]]);
      top=max([for(m=metrics) m.position[1]+m.size[1]]);
      factor=min(1,max_w/max(0.01,right-left),max_h/max(0.01,top-bottom));
      scale([factor,factor]) translate([-(left+right)/2,-(bottom+top)/2])
      for(i=[0:len(runs)-1])
        translate([offsets[i],0]) text(runs[i][0],font=family,size=size,direction=runs[i][1],halign="left",valign="baseline");
    }
}
`;
}
