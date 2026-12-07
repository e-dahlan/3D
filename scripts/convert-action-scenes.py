"""Save compressed contextual WebP images from the rendered model scene."""
from pathlib import Path
from PIL import Image, ImageFilter
import os
root=Path(os.environ.get('D3_ACTION_DIR','/tmp/d3-action'))
out=Path('public/actions')
out.mkdir(parents=True,exist_ok=True)
selected=set(os.environ.get('D3_ACTION_MODELS','').split(','))-{''}

def finish(im):
    # Cycles CPU builds may not ship OIDN. Smooth stochastic sample grain
    # within similarly colored pixels without rounding small raised lettering,
    # while retaining the photographic surface detail in the render.
    try:
        import numpy as np
    except ImportError:
        return im.filter(ImageFilter.SMOOTH).filter(ImageFilter.UnsharpMask(radius=.7,percent=45,threshold=5))
    a=np.asarray(im,dtype=np.float32)
    height,width=a.shape[:2]
    pad=np.pad(a,((2,2),(2,2),(0,0)),mode='reflect')
    accum=np.zeros_like(a);weights=np.zeros((height,width,1),dtype=np.float32)
    for dy in range(-2,3):
        for dx in range(-2,3):
            near=pad[2+dy:2+dy+height,2+dx:2+dx+width]
            d2=np.mean((near-a)**2,axis=2,keepdims=True)
            w=np.exp(-d2/(2*19**2)-(dx**2+dy**2)/(2*1.55**2))
            accum+=w*near;weights+=w
    a=(accum/weights).clip(0,255).astype(np.uint8)
    return Image.fromarray(a).filter(ImageFilter.UnsharpMask(radius=.7,percent=38,threshold=5))

count=0
for file in sorted(root.glob('*-action.png')):
    stem=file.stem[:-7]
    if selected and stem not in selected:continue
    im=finish(Image.open(file).convert('RGB'))
    im.save(out/(stem+'.webp'),format='WEBP',quality=89,method=6)
    count+=1
print('Saved',count,'action scenes')
