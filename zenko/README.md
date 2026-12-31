# Zenko

An adult fox-spirit woman (善狐, "good fox"), modelled from nothing with Blender's Python module. No downloaded models or textures: every shape and picture comes from the numbers in these files.

- `parts.py`: modelling kit (lofts, tubes, strands, materials)
- `face.py`: paints the face, the iris and the neck tattoo, and holds the shape of the eye opening
- `build.py`: builds her, sets the night light and renders

Run: `python3 build.py <output folder> <samples> <views>`, views are any of `face,eyes,mouth,full,side,back`. `SCALE=60` renders smaller for a quick look. Needs `pip install bpy pillow numpy` and a Japanese font (for example IPA Gothic). Full quality is 40 samples and takes about 3 minutes with the views in three parallel runs. Every run also writes `zenko.blend` when `face` is rendered.

`days/` holds the pictures of every day, `IDEAS.md` the plan.

`outfit.py` is a fabric study on a dress form (satin, pleats, lace, leather, frayed cuts, chain). Its first lines say how to run it.
