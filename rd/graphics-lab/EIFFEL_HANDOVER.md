# R9 Round 4: actual Eiffel receiver extraction and bake
Round 3 green: https://github.com/trimbaland/Places/actions/runs/50160404040. Combined removal measured ~44% CPU SwiftShader savings, not actual GPU. Proceed with a limited real-geometry pilot, not a production merge.

This lab branch is based on the older engine commit 26ddec6; main has subsequently advanced. Export from its own build, no edits to src. Claude must re-export from intended integration commit and validate hashes. No claims of actual suite lighting yet.

## Contract for Claude
Read-only QA exporter loads actual eiffel, then selects static gePaint and geCarpL/geCarpG triangles wholly inside living room. Context uses other opaque standard-material static triangles intersecting expanded bounds. Transparent, dynamic and specialist materials are excluded; material texture average and directional normals are not reconstructed yet (flat material colours and geometric normals used). Nearby exterior and hallway geometry included as approximate occluders. This is a first receiver pass, not whole-room coverage.
- eiffel_geometry.json: world-space metres Y-up positions and normals float32, uint32 triangle indices, UV0, source batch names and SHA256s of little-endian buffers. Context and receiver triangle indices refer to original batches.
- uv2_contract.json: per-face-corner UV2 (Blender bottom-left), exact original triangle and vertex indices, positions/index/UV0 hashes. At chart seams a source vertex may need duplication; preserve ALL engine attributes and keep non-receiver faces on old path. Never attach a per-corner chart to a conflicting indexed vertex. No glTF loader required in engine.
- bake_eiffel.py maps coordinates (x,y,z) -> (x,-z,y), positive determinant. Five isolated raw float32 groups: sky/chandelier/lamps/terrace/bed. Actual engine PLIGHTS positions, approximate watts; no direct sun included. Output top-down rows. Need calibrate using grey card and existing weights, add sky keys, refine lighting model and context before integration. Lamp colours white for now; do not blindly tint RGB bounce.
- validate_eiffel.py verifies strict pixel-centre UV overlap and exact float32 EXR round-trip. This does not prove chart padding or world-space texel density. PNG previews are diagnostics, not actual room renders.
- Next after successful artifacts: Claude adds feature-flagged geLiving receiver split/afterMerge attachment with hash fallback and shader; ChatGPT revises bake after calibration and compares actual app renders. Production unchanged, no Fal credits or paid GPU.

## Run
Push RUN_EIFFEL.txt triggers R9 / Actual Eiffel receiver bake. Export job builds the real app and reads geometry; bake depends on export. Two artifacts: eiffel-geometry and eiffel-receiver-bake. Both are experimental.
