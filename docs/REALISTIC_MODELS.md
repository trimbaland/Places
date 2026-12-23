# Realistic models (v92, Dec 2026): furniture and props with their own photographed surfaces

Ollie asked for "better more realistic models for the locations". The old pieces are built in code and dressed in our own tiles; these are other people's models and scans, whose folds, dents, wear and grain are in their own maps. All are free to use: Poly Haven (CC0, no credit needed) and the Khronos glTF sample library (CC0 or CC BY 4.0, credited on the phone's Time sheet under Furniture and in `docs/MODEL_CREDITS.md`).

## Adding one
1. **Find it.** Poly Haven's lists: `https://api.polyhaven.com/assets?type=models&category=furniture` (also `lighting`, `decor-art`, `food-kitchen`, `nature`, `leisure`); each gives the triangle count and the size in mm. `python3 tools/models/ph_get.py SRC id id ...` downloads the 1K glTF (the workspace may reach `api.polyhaven.com` and `dl.polyhaven.org`: Ollie allowed them on 23 Dec 2026). Check the licence of anything from elsewhere: CC0 or CC BY only.
2. **Describe it** in `tools/models/photo.json`: source, licence, `only`/`not` (parts by node or material name), `tris: [near, far]`, `size` (1024 for furniture, 512 for table things). Header of `tools/models/photo.mjs` lists the options (`foot`, `flames`, `share`, `split`, `mats`).
3. **Convert**: in a folder with `npm i @gltf-transform/core@4 @gltf-transform/extensions@4 draco3dgltf meshoptimizer sharp`, run a copy of `photo.mjs SPEC SRC models id`. It thins the triangles, packs every map into one atlas (one draw call) and writes `models/<id>.js` (50-600 KB).
4. **Place it.** List it for the place in `tools/models/photo_places.json` and call it in the builder:
   - `photoPut(id, x, y, z, ry, scale, over, opt)` returns true if it stands there, so `if (!photoPut(...)) oldPiece()`. `over.color` multiplies the photo (a new upholstery), `opt.m` takes a matrix instead.
   - `photoFor(() => photoPut(...), () => oldBuilder(), ['zmIron'])` keeps the old builder's colliders, lights and halos but hides its geometry (or only the materials named).
   - `photoCup(B, x, y, z, ry, liquid)`, `photoCandles(id, ..., flameMaterial, group)`.
   - Models face +z before `ry`, stand on y = 0 and are centred on their footprint.
5. **Re-bake** the place (`docs/BAKED_LIGHT.md`), look at it, check the triangles.

## How it works (`src/18_photo_models.js`)
They ride on the furniture system (`18_models.js`): merged per 4 m cell and material, the light version past 6.5 m, part of the baked light, and switched by Time sheet > Furniture. Stained glass (`as: 'lit'`) glows with its light group. Metal is capped at 0.8 so brass isn't black in dark rooms.

## Budget
A place loads only its own models. Near versions are 700-5,000 triangles (potted plants 10,000, the stained-glass lamp and the chess set 13,000); far ones about a third. Each 1024 model is about 12 MB of GPU memory, each 512 one about 3 MB: keep a place under a dozen.
