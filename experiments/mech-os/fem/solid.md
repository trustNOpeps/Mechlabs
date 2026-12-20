# Nominal geometry and external solid analysis

## Model and exchange

All segment lengths and diameters in the project are metres. Geometries are coaxial annuli or disks with square shoulders. Internal cavities can be sealed. A sealed bore may require assembly or a different manufacturing route. No local fillets, grooves, threads or keyways are inferred from stress factors. Resolve those details and supply tolerances, surface specifications and material condition before manufacture.

* Canvas uses orthographic projection. Drag to orbit, shift-drag to pan, wheel to zoom, double click to reset. Focus the view and use arrows, plus/minus, Home, I/F/E (iso/front/end), W (wireframe) and S (half cut). Painter sorting can give occlusion artifacts. Use section dimensions for measurement.
* SVG gives nominal longitudinal and x=0 sections with a station table. The two views have independent display scales. DXF contains longitudinal section lines at full scale in millimetres and a separate AXIS layer. Exclude AXIS when selecting profile edges. Neither file supplies production tolerances.
* ASCII STL uses mm by convention. Set the importer to mm. Each ring has 128 facets. Inscribed area ratio equals sin(2π/128)/(2π/128). Tests parse the triangles, check signed volume, normals, edge pairing and bounds. This is a faceted mesh.
* The FreeCAD macro uses editable millimetre rows. In FreeCAD, run the FCMacro to build a new document and optionally choose a STEP file. The script checks solid count, validity and volume both before export and after STEP read-back. Use a new filename. A successful macro run and independent CAD re-import remain unverified. FreeCAD and ccx were unavailable in the test environment.

## CalculiX deck

Solid.deck(project, level) generates a linear static CalculiX input string in m, N, Pa, kg. Use level 1, 2 or 3. The radial partitions include every OD and bore radius across all zones so adjacent meshes share nodes on material overlap. Each axial cut is a station, support, load or transition. Extrusion uses C3D8I incompatible-mode bricks. An O-grid around a square core fills disks. Tubes omit the core. Each zone uses isotropic elasticity with Poisson ratio E/(2G) − 1. Check the inferred value against actual material data.

Station loads act on the perimeter ring at the smaller adjacent OD. At azimuth θ a node receives 1/n of the net force, with axial increments −2(My cosθ + Mz sinθ)/(nr) and tangential force T/(nr). My and Mz are generalized couples conjugate to slopes in y and z. Attached mass contributes weight along negative y. Shaft gravity uses body acceleration of 9.80665 m/s² if enabled.

A pin suppresses average y and z translations of that ring. The first pin also suppresses average axial displacement and mean tangential displacement to remove rigid motions. Other axial restraints use the axial flag. Alternatively a first clamp fixes all three translations at every node in its section. These are idealizations. Bearing contact, prestress, springs, prescribed motion, distributed loads, thermal effects, imbalance and nonlinear material response are outside this deck.

## Reproduction and checks

1. Export shaft.inp. Review station spacing, thin radial layers, aspect ratios, material data and restraints.
2. With CalculiX installed, run `ccx shaft` in that directory. Check diagnostic messages and inspect shaft.frd in a compatible postprocessor. A generated deck alone is insufficient evidence of a solve.
3. Compare ring-average displacements at matching stations against beam results. Check reactions with constraint contributions included. Do not infer total support reaction from one dependent node. Compare remote section stress against nominal formulas. Sharp steps and idealized load transfer can produce singular local peaks.
4. Repeat with increasing refinement and quantify relative changes in deflection, strain energy and stress at fixed remote locations. Use a documented engineering tolerance. Refine independently if the bounded export reaches its node limit.

Node tests check the generated connectivity, positive corner Jacobians, polygonal volume and refinement, equation arity, unique dependent coordinates, load resultants and rejection paths. They do not establish solver acceptance or solution convergence.

Technical references are the archived CalculiX manual for [incompatible bricks](https://web.mit.edu/calculix_v2.7/CalculiX/ccx_2.7/doc/ccx/node28.html) and [linear equations](https://web.mit.edu/calculix_v2.7/CalculiX/ccx_2.7/doc/ccx/node200.html). Check the [solver distribution](https://www.calculix.de/) for the manual matching the installed binary.
