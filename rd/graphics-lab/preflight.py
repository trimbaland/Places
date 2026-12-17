"""Fail early if Blender's bundled Python or glTF exporter is unavailable."""
import bpy, numpy, tempfile, pathlib
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_cube_add()
with tempfile.TemporaryDirectory() as td:
    path=pathlib.Path(td)/'probe.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB')
    assert path.read_bytes()[:4]==b'glTF'
print('Blender',bpy.app.version_string,'NumPy',numpy.__version__,'GLB preflight PASS')
