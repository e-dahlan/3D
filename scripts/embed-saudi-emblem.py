"""Embed the supplied SVG in OpenSCAD, keeping its aspect ratio and path contours.
Run from any directory with Python and fontTools installed.
The generated SCAD geometry needs no SVG assets at runtime.
"""
import json, math
from pathlib import Path
from xml.etree import ElementTree as ET
from fontTools.svgLib.path import parse_path
from fontTools.pens.recordingPen import RecordingPen

root=Path(__file__).resolve().parents[1]
svg=ET.parse(root/'src/models/assets/saudi-palm-swords.svg').getroot()
pen=RecordingPen()
parse_path(svg.find('{http://www.w3.org/2000/svg}path').attrib['d'],pen)
def midpoint(a,b):return ((a[0]+b[0])/2,(a[1]+b[1])/2)
def distance(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]
    length=dx*dx+dy*dy
    if not length:return math.dist(p,a)
    t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length))
    return math.dist(p,(a[0]+t*dx,a[1]+t*dy))
def flatten(a,b,c,d):
    if max(distance(b,a,d),distance(c,a,d)) <= .35:
        return [d]
    ab,bc,cd=midpoint(a,b),midpoint(b,c),midpoint(c,d)
    abc,bcd=midpoint(ab,bc),midpoint(bc,cd)
    center=midpoint(abc,bcd)
    return flatten(a,ab,abc,center)+flatten(center,bcd,cd,d)
paths=[]
points=[]
for op,args in pen.value:
    if op=='moveTo':points=[args[0]]
    elif op=='lineTo':points.append(args[0])
    elif op=='curveTo':points+=flatten(points[-1],*args)
    elif op in ('closePath','endPath'):
        if math.dist(points[-1],points[0])<.001:points.pop()
        paths.append([[round(x-390,3),round(432-y,3)] for x,y in points])
    else:raise ValueError(op)
assert len(paths)==2
start='// BEGIN supplied palm-and-swords SVG geometry'
end='// END supplied palm-and-swords SVG geometry'
module=start+'\n// SVG viewBox 780 x 864; adaptive cubic tolerance 0.35 SVG units.\nmodule palm_and_swords(sz){\n scale([sz/864,sz/864]) union(){\n'+''.join('  polygon('+json.dumps(p,separators=(',',':'))+');\n' for p in paths)+' }\n}\n'+end
scad=root/'src/models/national_address.scad'
text=scad.read_text()
if start in text: text=text[:text.index(start)]+module+text[text.index(end)+len(end):]
else:
    a=text.index('// Original geometric palm-and-crossed-swords decorative motif.')
    b=text.index('// Simplified, original silhouette',a)
    text=text[:a]+module+'\n'+text[b:]
scad.write_text(text)
print('SVG path polygon vertices:',[len(p) for p in paths])
