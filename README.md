# FormForge — bilingual parametric studio
استوديو تصميم بارامتري عربي / English for 3D printing

**No backend, login, API key, paid CAD service, or remote model processing.**
React + Vite + Tailwind CSS + Three.js + JSZip + OpenSCAD WASM in a dedicated Web Worker.

## Quick start

Install Node.js 22 or newer. From the source directory:

```sh
npm ci
npm run dev
```

Vite prints the local URL. Open it in a WebGL-capable modern browser.
To build production files:

```sh
npm test
npm run build
npm run preview
```

The output is `dist/`. A static HTTP server is required (opening index.html
using file:// is not supported because Web Workers and fonts need HTTP).
No special cross-origin isolation headers are required by this WASM build.

## Deploy free

### Cloudflare Pages — Git integration
1. Create a GitHub repository and upload the **contents** of this source archive.
2. In Cloudflare Pages, create a project connected to that repository.
3. Framework preset: Vite (or None). Build command: `npm run build`.
4. Build output directory: `dist`. Set Node.js 22 if the environment requires it.
5. Deploy. The app uses relative URLs and includes the engine and fonts locally.

### Cloudflare Pages — Direct Upload
Use the separate ready-built static ZIP, not the source ZIP. Create a Pages
Direct Upload project and upload the ZIP (or its extracted contents).
`index.html` must be at the deployed root. No build step is necessary.

### GitHub Pages
The repository includes `.github/workflows/deploy.yml`.
Push the source to the `main` branch, open Settings → Pages and select
GitHub Actions as the source. The included workflow installs dependencies,
tests, builds and deploys the `dist` directory. Relative asset paths support
a repository subpath. Alternatively publish the static ZIP contents to the
root of a `gh-pages` branch and select that branch in Pages settings.

## Using the studio

- **Model library:** Nameplate keychain and stackable open-top storage box.
- **Upload SCAD:** self-contained scripts up to 2 MB. Top-level number,
  string, boolean, color and annotated list variables become controls.
- **Source editor:** edit and apply SCAD, or download the parameterized script.
- **Language:** Arabic or English, persisted locally; direction and layout flip.
- **Viewport:** orbit, zoom, pan, wireframe, auto rotation, isometric/top/front,
  fit to view, real mesh dimensions (mm), part colors and visibility.
- **Rendering:** instant approximate procedural preview for built-in models
  with actual hole/box wall geometry and a text overlay. A debounced, cancelable
  worker compiles real SCAD geometry into binary STL for each declared part.
  Exact mesh replaces approximation. Export is locked until the current
  parameters have compiled; approximate preview is never used for STL files.
- **Print export:** single-color invokes a fresh OpenSCAD union for export_part
  "all" and serializes via Three.js STLExporter; multicolor uses separate exact
  meshes. ZIP preserves their shared coordinate system and contains STLs,
  a color manifest and import guidance. STL is unitless by specification;
  slicers interpret the coordinates as millimeters.
- Import all STLs at once as a **single multi-part object** in your slicer;
  assign filament slots. Unzip first; ZIP is not itself a slicer project.

## SCAD parameter conventions

```scad
/* [Dimensions] */
width = 60; // [20:150]
height = 30; // [10:5:100]
shape = "round"; // ["round","hex","square"]
add_hole = true;
/* [Text] */
label = "إدريس";
font_name = "Cairo"; // ["Cairo","Amiri","Tajawal","Liberation Sans"]
/* [Colors] */
base_color = "#222222";
text_color = "#ffffff";
/* [Hidden] */
export_part = "all"; // ["all","part_1","part_2"]

if (export_part=="all" || export_part=="part_1")
    color(base_color) cube([width,height,3]);
if (export_part=="all" || export_part=="part_2")
    color(text_color)
    translate([10,10,3]) linear_extrude(1)
    text(label,font=font_name,size=8,direction="rtl");
```

Use non-overlapping printable solids with matching coordinates and shared
contact surfaces. Include more `part_N` options for additional materials.
Name preview colors `part_1_color`, `part_2_color`, etc. or use the
built-in base/text/rim color pattern. A script with no part convention
exports a single mesh; the multiple-part export control is disabled.

## Arabic shaping

Cairo, Amiri, Tajawal and Liberation Sans TTFs are included along with OFL/
license notices. Inter is bundled for Latin UI. The compiler installs fonts
in /fonts and writes fonts.conf both in /fonts and /etc/fonts in its virtual
filesystem. It uses the prebuilt OpenSCAD release with HarfBuzz.

- **Auto / native:** preserve logical Unicode for native HarfBuzz contextual
  shaping. Built-in sample text has Unicode bidi run ordering (bidi-js) and
  per-run logical direction to keep Arabic letters, Latin names, and numbers
  legible. Experimental textmetrics in the bundled release supplies exact
  bounding boxes and uniform fitting, so long names shrink to fit rather
  than stretching. The original SCAD samples contain a simpler standalone
  geometry fallback for older desktop OpenSCAD versions.
- **Legacy visual:** compatibility contextual-form converter (including
  lam-alef) + bidi visual ordering, available when a model expects already
  shaped LTR input. All Arabic-containing parameter values are transformed
  in this mode. Where a `font_name` variable exists, Amiri is used because
  Cairo and Tajawal do not expose all Arabic presentation forms in their
  font cmap. Auto/native is recommended for diacritics and calligraphy.
- Liberation Sans does not include Arabic glyphs; Arabic input with that
  selection falls back to Amiri when the font_name convention is used.
- For uploaded scripts native mode detects direct `text(parameter)` and
  `text(text=parameter)` calls without an explicit direction. Authored
  direction takes precedence. Complex expressions/indirect text modules
  should use explicit direction and font parameters. Mixed-script per-run
  fitting is integrated in the two samples, not a general SCAD interpreter.

## Known limitations

- The parser handles top-level literal scalar assignments, basic slider
  metadata, string/numeric enums, and section markers, not all of OpenSCAD's
  expression grammar, vectors, or arbitrary metadata. Uploaded/user-authored
  labels and comments remain as entered, while built-in UI is translated.
- External SCAD include/use libraries, imported meshes, and arbitrary
  asset files are not automatically fetched or uploaded.
- The storage model is a general configurable storage bin, not a
  dimensional guarantee of official Gridfinity baseplate compatibility.
- Complex models can take time or hit browser memory limits. Jobs time
  out after 180 seconds; render status and compiler log show failures.
  WebGL is required for the 3D view. No support generation or physical
  print validation is performed; review the mesh in your slicer.
- Legacy presentation-form shaping does not cover all extended Arabic
  script combinations or diacritic placements; use native mode where possible.
- The engine is GPL-2.0-or-later. See bundled licenses and upstream source
  links in public/licenses/THIRD-PARTY.txt. The application source and
  lockfile are provided for rebuilding.

## Structure

```
src/App.jsx             bilingual workspace and render/export orchestration
src/Viewport.jsx        Three.js renderer and orbit controls
src/compile.worker.js   dedicated compiler worker
src/lib/compiler.js     OpenSCAD adapter and font filesystem
src/lib/arabic.js       contextual shaping and Unicode bidi
src/lib/text-fit.js     native run fitting
src/lib/parser.js       customizer parsing and literal rewrites
src/lib/preview.js      procedural fallback
src/lib/mesh.js         STL loader/exporter
src/models/*.scad      printable sample scripts
public/fonts/          local TTF fonts and licenses
tests/studio.test.js    parser, Arabic and true WASM STL integration tests
.github/workflows/     GitHub Pages deployment
```
