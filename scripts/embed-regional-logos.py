"""Generate printable 2-D SCAD polygons from the two supplied SVG logos.

Inkscape rasterizes SVG paths, including nested transforms and fill rules, at
high resolution. GDAL traces the colored masks into closed, topology-preserving
contours; minor sub-nozzle imperfections in the intricate emblem are filtered.
The two Dubai colors use the identical viewBox and pixel coordinate system.
Run with a Python installation containing GDAL, numpy, Pillow and scipy.
"""
import json, subprocess, tempfile
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
from osgeo import gdal, ogr
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'src/models/assets'

def render_svg(name):
    with tempfile.TemporaryDirectory() as t:
        png=Path(t)/'logo.png'
        subprocess.run(['inkscape',str(ASSETS/name),'--export-type=png','--export-filename='+str(png),'--export-width=768'],check=True,capture_output=True)
        return np.array(Image.open(png).convert('RGBA'))

def small_components(mask, minimum):
    labels,count=ndimage.label(mask)
    sizes=np.bincount(labels.ravel())
    keep=sizes>=minimum
    keep[0]=False
    return keep[labels]

def contours(mask,epsilon,min_area):
    h,w=mask.shape
    ras=gdal.GetDriverByName('MEM').Create('',w,h,1,gdal.GDT_Byte)
    band=ras.GetRasterBand(1);band.WriteArray(mask.astype('uint8'))
    ds=ogr.GetDriverByName('Memory').CreateDataSource('');layer=ds.CreateLayer('logo',geom_type=ogr.wkbPolygon)
    gdal.Polygonize(band,band,layer,-1,[],callback=None)
    shapes=[]
    def rings(polygon):
        # Simplified polygons have true outer rings and holes rather than independent sils.
        points=[];paths=[]
        for j in range(polygon.GetGeometryCount()):
            ring=polygon.GetGeometryRef(j)
            if j and abs(ring.GetArea())<min_area:continue
            coords=[(round((x-w/2)/w,6),round((h/2-y)/w,6)) for x,y,*_ in ring.GetPoints()[:-1]]
            clean=[]
            for a in coords:
                if not clean or clean[-1]!=a:clean.append(a)
            if len(clean)>1 and clean[0]==clean[-1]:clean.pop()
            if len(clean)<3:continue
            paths.append(list(range(len(points),len(points)+len(clean))));points.extend(clean)
        if paths:shapes.append((points,paths))
    for feat in layer:
        geom=feat.GetGeometryRef()
        if geom.GetArea()<min_area:continue
        geom=geom.SimplifyPreserveTopology(epsilon)
        if not geom or geom.IsEmpty():continue
        if geom.GetGeometryName()=='POLYGON':rings(geom)
        elif geom.GetGeometryName()=='MULTIPOLYGON':
            for i in range(geom.GetGeometryCount()):rings(geom.GetGeometryRef(i))
    return shapes

def module(name,shapes):
    lines=[f'module {name}(){{',' union(){']
    for pts,paths in shapes:
        lines.append('  polygon(points='+json.dumps(pts,separators=(',',':'))+',paths='+json.dumps(paths,separators=(',',':'))+');')
    lines+=[' }','}']
    return '\n'.join(lines)+'\n'

def report(name,m,eps,area):
    s=contours(m,eps,area)
    print(name,len(s),'polygons',sum(len(p) for p,_ in s),'vertices')
    return module(name,s)

q=render_svg('qatar-emblem.svgz')
qm=q[:,:,3]>=128
# Pad so the original viewBox extremities remain preserved after closing.
qm=np.pad(qm,4);qm=ndimage.binary_closing(qm,structure=np.ones((5,5),bool));qm=qm[4:-4,4:-4]
qm=small_components(qm,15);qm=~small_components(~qm,10)
(ASSETS/'qatar-emblem.inc').write_text('// From supplied Qatar SVG, printable normalized outlines.\n'+report('qatar_emblem',qm,1.6,15))
d=render_svg('dubai-logo.svg')
# Nearest RGB color; keep both masks aligned geometrically.
rgb=d[:,:,:3].astype('int32')
blue=((rgb-np.array([0,144,215]))**2).sum(axis=2)
pink=((rgb-np.array([186,44,135]))**2).sum(axis=2)
opaque=d[:,:,3]>=128
(ASSETS/'dubai-logo.inc').write_text('// From supplied two-color Dubai SVG, shared normalized viewBox.\n'+report('dubai_blue',opaque&(blue<=pink),.85,8)+report('dubai_pink',opaque&(pink<blue),.85,8))

# Abu Dhabi wordmark and emblem are independently positioned in the long layout.
a=render_svg('abu-dhabi-logo.svg')
rgb=a[:,:,:3].astype('int32')
gray=((rgb-np.array([76,76,78]))**2).sum(axis=2)
red=((rgb-np.array([195,32,50]))**2).sum(axis=2)
opaque=a[:,:,3]>=128
(ASSETS/'abu-dhabi-logo.inc').write_text('// From supplied Abu Dhabi SVG, shared normalized viewBox.\n'+report('abu_dhabi_gray',opaque&(gray<=red),.85,8)+report('abu_dhabi_red',opaque&(red<gray),.85,8))
