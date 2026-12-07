"""Compress the finished photographic composites for the public model gallery."""
from pathlib import Path
from PIL import Image
import os
root=Path(os.environ.get('D3_ACTION_DIR','/tmp/d3-action'))
out=Path('public/actions')
out.mkdir(parents=True,exist_ok=True)
files=sorted((root/'photographic').glob('*.png'))
for p in files:
    Image.open(p).convert('RGB').save(out/(p.stem+'.webp'),format='WEBP',quality=88,method=5)
print('Saved',len(files),'photographic action images')
