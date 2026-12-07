"""Save compressed contextual WebP images without changing model geometry."""
from pathlib import Path
from PIL import Image, ImageFilter
import os, sys
root=Path(os.environ.get('D3_ACTION_DIR','/tmp/d3-action'))
out=Path('public/actions')
out.mkdir(parents=True,exist_ok=True)
for file in sorted(root.glob('*-action.png')):
    im=Image.open(file).convert('RGB')
    # Mild edge-preserving smoothing reduces CPU-render sample noise while
    # leaving embossed lettering and small model features readable.
    im=im.filter(ImageFilter.SMOOTH).filter(ImageFilter.UnsharpMask(radius=.65,percent=60,threshold=4))
    im.save(out/(file.stem[:-7]+'.webp'),format='WEBP',quality=86,method=6)
print('Saved',len(list(out.glob('*.webp'))),'action scenes')
