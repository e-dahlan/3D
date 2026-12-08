# DAHLAN 3D — bilingual design & print studio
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

- **Model library:** 11 built-in customizable designs, grouped by names/gifts,
  tools/organization, and car accessories. Search, filter and open a dedicated studio.
- **Ready to print:** the owner can publish fixed STL models alongside SCAD generators.
  Visitors cannot upload files, see a source editor or download SCAD from the UI.
- **Printer profiles:** 37 named nominal print volumes from Bambu Lab, Creality,
  Prusa, ELEGOO, Anycubic, Flashforge and QIDI. Choose Custom to enter X/Y/Z in millimeters.
  The viewport draws the actual bed, centers the assembled preview without
  modifying exported coordinates, and compares bounding dimensions to the volume.
  This is a dimensional check, not a guarantee of clearance or printability.
- **Language:** Arabic or English, persisted locally; direction and layout flip.
- **Viewport:** orbit, zoom, pan, wireframe, auto rotation, isometric/top/front,
  fit to view, real mesh dimensions (mm), part colors and visibility.
- **Rendering:** instant approximate procedural preview for the original keychain and bin
  with actual hole/box wall geometry and a text overlay. A debounced, cancelable
  worker compiles real SCAD geometry into binary STL for each declared part.
  All other models use their exact mesh. The faster Manifold backend is used for solid operations. Exact mesh replaces approximation. Export is locked until the current
  parameters have compiled; approximate preview is never used for STL files.
- **Print export:** single-color invokes a fresh OpenSCAD union for export_part
  "all" or "All" and serializes via Three.js STLExporter. The 3MF exporter
  writes indexed meshes, material colors, and Bambu/Orca-compatible project
  metadata. The multi-color printing selector offers CFS/AMS (aligned colors
  with separate beds for independently printable assemblies) or separation by
  filament (one bed per unique color). Separation preserves coplanar glyph
  arrangements, lays thin side lettering flat, and packs distinct clusters
  without scaling. Some parts require adhesive or an assembly fit check.
  Open as a project, verify your printer/filament presets, then slice.
  The exported file is unsliced and contains no G-code.
  Standard 3MF readers also receive the mesh and material resources; multi-plate
  display depends on support for the slicer's project metadata.

## DAHLAN Originals: model collection

The library contains 48 independently customizable model sources, organized into 35 browsing cards, including one Saudi short-address plaque customizer with five built-in style presets. The original twenty-seven include eleven original and sixteen additional
storage, electronics, printer accessory, personal and utility designs. All
gallery images are studio renders of the actual exported meshes, with alternate
formats shown for designs such as the UAE and Qatar plates. The two intentionally split assemblies (electronics enclosure and
desiccant holder) export the body and lid as separate 3MF plates. The monogram snap-fit mode also splits its independent print pieces.

Text fit uses actual OpenSCAD font bounds and bidirectional runs. Monograms directly embed the name into the initial without a support plate; the cake topper uses a closely fitted text outline with connected spikes. The stencil automatically adds bridges between detached cutout islands.
QR signs generate standards-compatible Model 2 byte-mode matrices locally
(versions 1–5, error correction L, UTF-8, URL/text, Wi-Fi or MECARD).
Use high-contrast filament and scan a printed sample. Gridfinity-style
42 mm modular feet and rack dimensions require a real-world fit test.

The decorative Saudi short-address plaque has five visual presets selected inside one customizer. The palm-and-crossed-swords geometry comes from the owner-supplied SVG (see src/models/assets and scripts/embed-saudi-emblem.py). The map outline uses the public-domain Natural Earth geographic mainland boundary (via [world.geo.json](https://github.com/johan/world.geo.json/blob/master/countries/SAU.geo.json)), projected with north up and scaled uniformly. Each style accepts exactly four Latin letters and four digits (including leading zeroes and Arabic-Indic digit entry). Each style has separate printable base and raised details, optional caption, adjustable dimensions and screw mounting holes. These decorative designs are not official address certificates.

Five additional decorative miniatures follow the supplied reference layouts: Dubai and Abu Dhabi (UAE, the latter long/compact), Bahrain long/compact, both Qatar generations in long/compact formats, and Kuwait and Jordan long/compact. They use only the reference layouts, with customizable numbers and codes, six hanging modes, and two to four aligned color inlays. These are scaled souvenir interpretations including the owner-supplied Qatar emblem and two-color Dubai and Abu Dhabi SVGs, not official registration plates. The supplied logos are stored in `src/models/assets`; `scripts/embed-regional-logos.py` converts them into printable, proportionate 2D contours, and `node scripts/generate-regional-plates.mjs` embeds those contours in the self-contained SCAD models. Snap-fit monograms retain every letter and dot of the name on the same build plate, independent of the initial.

The Egyptian decorative miniature plate offers six category strip colors from the reference, paired Arabic and Latin character cells (1–3 letters, 1–4 digits, optional English row), keychain/mirror/desk/custom widths, six hanging modes, adjustable hole diameter, flush or raised lettering, and three non-overlapping color inlays. It is for decoration, not road use. Amiri Bold and Barlow Condensed Bold are open-font approximations of the traditional reference.

## Model library and print preparation

The model library includes customizable name designs, a three-color LED lightbox,
office plaque, wall grid, drawer divider, flip parking number, photo lithophane,
personal stamp, spool holder, router mount, battery rail, Ramadan lantern,
logo cookie cutter, name magnet, and freestanding lettering. Image uploads
are processed locally on a bounded 64×64 raster and converted to geometry.
Saved designs remain in browser storage; shared links intentionally exclude
uploaded images and Wi-Fi passwords.

Print tools provide assembled/exploded and dimension views, repeated copies
or individual names, color-separated or multicolor bed plans, and export the
same planned bed placements to 3MF. Oversized parts may be split with dowels
where the geometry permits; otherwise the tool reports plain seams. Clearance
is adjustable on supported models and generated connectors. Material/cost
and printability checks are geometric estimates, not a slicer or physical fit
test. Verify the exported job with a slicer before printing.

### Separate-color assembly

Choosing **Separate by color** regenerates the actual receiving solids and
inserts, not just their build-plate placement. Raised lettering, numbers,
borders, QR/details, side-wall labels and inclined sign lettering receive
matching recessed pockets and an insertion profile. Existing flush plate
inlays receive adjustable pocket clearance. The default clearance is 0.15 mm
per side (adjustable 0.05–0.40 mm); pocket depth is constrained by wall/base
thickness, and thin rims keep an inset locating tongue. Existing lids, trays,
and other mechanical fits retain their original geometry/clearance settings.
The name and its dots stay on the same color bed. Tilted/front detail pieces
are rotated onto their insertion backs for printing. AMS/CFS and unified STL
retain the original geometry. Verify fit on a small sample and use adhesive
where needed, especially for tiny lettering. The classified model list and
regression tests in `tests/assembly-fit.test.js` cover every multi-part source.

### Library organization and style photography

The library opens with seven use-based sections, eight featured cards, search,
and tabs for all designs, new designs, favorites, and recently opened models.
The full library is paginated, and favorites/recent history are local to the
browser. `src/models/library.js` groups related models into presentation-only
families: existing model IDs, sources, share links and print behavior remain
unchanged. Choose a family member inside the customizer; switches retain drafts
during the current session. Country plates remain independent models.

`src/models/visual-styles.js` links genuine render thumbnails to parameter
presets. The illustrated presets are selected directly from the gallery or
the customizer; all other existing parameter options remain available.
To regenerate added preset artwork, run `node scripts/render-library-styles.mjs`
and `blender -b -t 3 -P scripts/render-library-styles.py`, then convert the PNGs
in `/tmp/d3-library-styles` into WebP thumbnails in `public/thumbnails`.
Library regression tests cover source reachability, family identity, country
plate independence, bilingual search and the validity of visual presets.

## Owner: publish a new model

### Customizable SCAD generator

1. Place the SCAD file in `src/models/` and import it with `?raw` in `src/models/catalog.js`.
2. Add its id/source to `samples`, and its localized title, category, and description
   to the catalog array. Add three 4:3 studio renders (recommended 960 × 720 WebP)
   in `public/thumbnails/` named `<id>.webp`, `<id>-2.webp`, and `<id>-3.webp`.
   The gallery uses these as perspective, detail and alternate-angle images.
   Each card has a full-size preview and a direct link into the customizer.
3. Run tests/build and push to GitHub. Cloudflare Pages rebuilds from main.

### Fixed, ready-to-print STL

1. Place the STL and optional thumbnail in `public/models/`, e.g.
   `public/models/pen-holder.stl`. The format may be binary or ASCII STL, in millimeters.
2. Add an entry to `src/models/ready.js`:

```js
export const readyModels = [{
  id: 'pen-holder', group: 'utility',
  en: 'Pen holder', ar: 'حامل أقلام',
  descEn: 'Ready to print', descAr: 'جاهز للطباعة',
  stl: 'models/pen-holder.stl', thumbnail: 'models/pen-holder.webp',
  // Optional: photos: ['models/pen-holder.webp', 'models/pen-holder-2.webp']
}];
```

Use an existing group (`personal`, `utility`, `vehicle`, `address`). The model appears under
Ready to print and opens a fixed-geometry view with printer select, filament preview,
bounding dimensions and STL export. No SCAD file is necessary.
Omit `photos` for a single-image card, or provide multiple actual model renders.

### Source visibility and deployment

The public UI has no SCAD upload, editor or SCAD download. **This is not code
protection.** Because the WASM compiler runs in the browser, a client can recover
embedded SCAD data from downloaded JavaScript assets; a public GitHub repository
also exposes source files directly. Private-repository deployment can restrict the
repository itself, but real SCAD confidentiality requires server-side compilation.
No paid server is introduced in this version.

### Printer dimensions

Presets represent nominal manufacturer's build volumes, not guaranteed printable
area. Models are checked in their current orientation; slicer-specific excluded
zones, multi-nozzle constraints, brim, purge tower, support and tolerances must be
verified in the slicer. H2D total dual-head volume is not the same as single/dual
nozzle individual usable areas. Sources: Bambu Lab official specs/quick start
guides, Creality product specs (including [K2 SE](https://www.creality.com/products/k2-se)),
Prusa product specs, ELEGOO product specs and Anycubic [official print volume guide](https://wiki.anycubic.com/en/software-and-app/new-page-anycubic-slicer-beta%28orca-version%29/print-size-range-restrictions).

## SCAD parameter conventions

```scad
/* [Dimensions] */
width = 60; // [20:150]
height = 30; // [10:5:100]
shape = "round"; // ["round","hex","square"]
add_hole = true;
/* [Text] */
label = "دحلان";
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
contact surfaces. Include more `part_N` options for additional materials, or use semantic names such as `Base_Tag` and `Raised_Text` in equality checks. The matching All value is preserved.
Name preview colors `part_1_color`, `part_2_color`, etc. or use the
built-in base/text/rim color pattern. A script with no part convention
exports a single mesh; the multiple-part export control is disabled.

## Arabic shaping

Cairo, Amiri, Tajawal, Aref Ruqaa (Regular and Bold), Noto Kufi Arabic, Noto Naskh Arabic, Reem Kufi, Barlow Condensed, DejaVu Serif, Liberation Sans and Liberation Serif are bundled with their licenses. Georgia, Times New Roman, Arial, Traditional Arabic and Tahoma are mapped to open-source substitutes. Additional fonts: Almarai, IBM Plex Sans Arabic, Noto Sans Arabic, Changa, El Messiri, Mada, Lalezar, Baloo Bhaijaan 2, Montserrat, Poppins, Oswald, Playfair Display, Bebas Neue and Roboto. Extra font files are loaded only when selected. Inter is bundled for Latin UI. The compiler installs fonts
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
- For SCAD scripts native mode detects direct `text(parameter)` and
  `text(text=parameter)` calls without an explicit direction. Authored
  direction takes precedence. Complex expressions/indirect text modules
  should use explicit direction and font parameters. Mixed-script per-run
  fitting is integrated in the two samples, not a general SCAD interpreter.

## Known limitations

- The parser handles top-level literal scalar assignments, basic slider
  metadata, string/numeric enums, and section markers, not all of OpenSCAD's
  expression grammar, vectors, or arbitrary metadata. Owner-authored
  labels and comments remain as entered when no translation exists.
- External SCAD include/use libraries, imported meshes, and arbitrary
  asset files are not automatically fetched or uploaded.
- The storage model is a general configurable storage bin, not a
  dimensional guarantee of official Gridfinity baseplate compatibility.
- Complex models can take time or hit browser memory limits. Jobs time
  out after 180 seconds; render status reports failures without exposing SCAD source.
  WebGL is required for the 3D view. No support generation or physical
  print validation is performed; review the mesh in your slicer.
- Legacy presentation-form shaping does not cover all extended Arabic
  script combinations or diacritic placements; use native mode where possible.
- The engine is GPL-2.0-or-later. See bundled licenses and upstream source
  links in public/licenses/THIRD-PARTY.txt. The application source and
  lockfile are provided for rebuilding.

## Structure

```
src/App.jsx             bilingual routing, workspace and render/export orchestration
src/Gallery.jsx         searchable categorized model library
src/models/catalog.js  model registry
src/models/ready.js    owner registry for fixed STL models
src/lib/printers.js     nominal build volumes and dimension checks
public/thumbnails/     generated model previews
src/Viewport.jsx        Three.js renderer and orbit controls
src/compile.worker.js   dedicated compiler worker
src/lib/compiler.js     OpenSCAD adapter and font filesystem
src/lib/arabic.js       contextual shaping and Unicode bidi
src/lib/text-fit.js     native run fitting
src/lib/parser.js       customizer parsing and literal rewrites
src/lib/preview.js      procedural fallback
src/lib/mesh.js         STL loader/exporter
src/lib/three-mf.js     3MF material, assembly and multi-plate project exporter
src/models/*.scad      printable sample scripts
public/fonts/          local TTF fonts and licenses
tests/studio.test.js    parser, Arabic and true WASM STL integration tests
.github/workflows/     GitHub Pages deployment
```

Saudi decorative plate hanging loops are printed exclusively in the base filament; the colored frame and strip are confined to the plate face.


## DAHLAN LAB

Eleven experimental parametric designs, generated locally from original SCAD geometry:
a rotating Arabic cryptex; LED shadow projector; expandable family tree; Saudi
architectural-inspired facade; cam-driven flower; voice waveform and optional
QR/NFC plaque; cylindrical maze; geographic relief; orbit name sculpture;
two-view text illusion; and rhythmic name art. Each has actual mesh renders,
bilingual controls, assembly guidance, and colored 3MF planning. Separate-color
inlays have matching receiving sockets. Mechanical pieces are placed individually,
grouped by material color; assembled multicolor parts remain aligned in AMS/CFS mode.

Current text artwork models use new constructions: a segmented-shear curved
circular-arc lettering swept from a planar glyph profile, a single rail of paired dual-view glyph solids, and
kinetic tapered letter tiles with independently drawn named geometric icons.
Native Arabic shaping, scalable font controls, and editable style presets
are supported. The dual-view rail uses a flat joining surface: separate
colors require bonding. Inspect overhangs before printing.

Historical attribution for the previous reference-based release remains in
public/licenses/THIRD-PARTY.txt; it does not describe the new geometric icons
or new text-art source files.

Bangers Regular and Noto Sans Mono Black (static instance of the upstream
variable font) are bundled with their OFL notices.

The audio waveform is derived locally from the uploaded file. The QR stores the
user's URL, not the audio. Real map data, when requested, depends on OpenStreetMap
and Open-Meteo/Copernicus data availability; the default map and waveform are clearly
marked examples. Models are experimental: automated geometry/3MF tests do not
replace a physical fit, support, or slicing test on the target printer.

Generate gallery images from production geometry:
```sh
node scripts/render-lab.mjs
blender -b --python scripts/render-lab.py
```
The render script writes PNGs under /tmp/d3-lab; convert to WebP for thumbnails.

The library opens with ten use-based folders. Vehicle plates retain seven independent country model IDs and presets, with consistent display names. Office decor and home signs are separate categories.

### Contextual model gallery and visual audit

Each parametric model has a contextual usage render generated from its production
OpenSCAD geometry. Alternate gallery presets use their matching geometry and usage
scene. Surroundings, keys, tools and other props are illustrative, not downloadable
model components. The model-only render is the default catalog image; desktop hover reveals the
usage image without separate display controls. On touch devices, the existing
expanded gallery shows every angle and usage shot.

Scene materials use generated photographic surface textures under
`scripts/action-textures`. Vehicle scenes use different illustrative key fob
profiles, finishes, backgrounds, accessory arrangements and perspectives.
Vehicle brands in the scenes are illustrative accessories and do not indicate
endorsement or affiliation. The street backdrop is generated, not a photograph
of an identified location.

To reproduce the audit and usage images (Node.js, Blender 4.3+ and Python Pillow):

```sh
node scripts/audit-visual-presets.mjs
node scripts/compile-action-scenes.mjs
D3_ACTION_VARIANTS=1 node scripts/compile-action-scenes.mjs
blender -b -t 8 -P scripts/render-action-scenes.py
python scripts/convert-action-scenes.py
```

Generated intermediate meshes and scenes are stored in `/tmp/d3-action`
(overridable with `D3_ACTION_DIR`). Use `D3_ACTION_OVERWRITE=1` to rerender
existing images. The audit checks closed mesh edges and print-bed dimensions;
physical fit, strength and slicer support must still be tested before printing.

### Model quality and local projects

The model library uses consistent 4:3 preview frames and searchable bilingual
synonyms, including Arabic diacritics, dialect variants and Arabic/Western digits.
The print panel displays model-specific printing guidance, exact build-volume fit,
part/color counts and background mesh-edge/overhang screening. Support detection
is approximate; slicer previews and real-world fit tests remain essential.

My Projects stores named design and print-preparation versions in this browser
using IndexedDB (including uploaded binary meshes, transformed meshes, generated
cut parts, pin positions and seam information). Recent edited sessions are saved
locally automatically; named versions remain separate. Undo/redo groups rapid
edits and keeps a bounded in-memory history. A .d3d project archive contains the
full project, including private text and images, and can be reimported locally.
These files are not cloud-synced. The application also exposes older saved design
settings in the project dialog.

Run the reproducible boundary audit:
    node scripts/audit-model-quality.mjs
This compiles the default and the minimum/maximum of one primary numeric
parameter for each independently customizable model, reports actual STL size
and topology, and flags rendering/edge failures. It does not exhaustively test
every parameter combination, mesh self-intersection, or physical print strength.
In phase two all 60 models (180 audited cases) passed after changing vertical
maze paths to stable planar-capsule extrusions instead of 3D convex hulls.

### Advanced mesh tools and all-bed preview

The print-bed view opens with all plates, numbered and arranged in a shared
preview scene, including exact per-plate geometry transforms. Choose a plate
from the selector or click a plate to focus it. Return to All beds to see the
complete layout. These preview transforms never modify export coordinates.

Print Tools → Mesh operations provides conservative approximate hollowing
(preserves the original exterior; closed cavity, no drain hole), Boolean merge
with an offset, independent solid separation (including nested cavities),
automatic non-overlapping bed arrangement with 90° rotation, wall thickness
sampling, text/image emboss or engraving on axis-aligned planar surfaces, and
a labeled five-clearance calibration gauge. The geometry worker enforces mesh
limits and closed meshes for solid operations. Review all results in the slicer.

Print Cost → Project & quote supports multi-part/multi-filament costs, saved
currency-specific operating and material price profiles, G-code and sliced 3MF
estimate metadata, and a local printable quotation. All amounts use the selected
currency without currency conversion. Length-derived mass uses the selected
material density and diameter.

The library uses a small initial bundle; the editor, workshop, geometry compiler
and map load only when needed. Production builds generate bilingual static model
and category information pages, canonical/Open Graph metadata and sitemap.
The library footer offers an explicit offline download (including model
generators, fonts and images). Maps require an internet connection; cached files
may be evicted by the browser. Offline files are refreshed per release.
