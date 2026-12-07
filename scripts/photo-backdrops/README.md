# Photographic usage-image backdrops

These generated photographs were commissioned for DAHLAN 3D as illustrative lifestyle locations. They are not photographs of physical DAHLAN 3D prints. Each photograph provides a suitable background for the exact STL geometry rendered by `render-photo-scenes.py`, including contact shadows. No real-world brand marks are used for the keychain samples.

To reproduce: compile sample geometries with `node scripts/compile-action-scenes.mjs` and `D3_ACTION_VARIANTS=1 node scripts/compile-action-scenes.mjs`; then run `blender -b -t 8 -P scripts/render-photo-scenes.py` and `python scripts/convert-photo-scenes.py`. Set `D3_PHOTO_OVERWRITE=1` when rerendering existing outputs.

The actual models, their original gallery thumbnails and all STL/3MF export geometry are unaffected by these photographic composites.
