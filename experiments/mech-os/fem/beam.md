# Static shaft kernel

## Conventions and inputs

Beam.solve(project) uses m, N, N·m, Pa, kg, rad and K. Density is kg/m³. Segments are contiguous concentric cylinders, supplied in increasing x order. D is outside diameter and d is the optional bore. Adjacent annuli must share a finite cross-section. Changes of bore, material and outside diameter are abrupt. Mass, polar mass moment, lateral area and exposed surface include shaft material only. Shoulders exclude the annular contact region. These quantities exclude attached discs and seat details.

At each station, Fy and Fz point along positive y and z. My and Mz are generalized couples conjugate to positive bending rotations **in** those planes. In a right-handed x,y,z basis these correspond to physical z and negative y moments. Gravity acts along negative y. Attached mass adds weight even when shaft self-weight is disabled. qy and qz (N/m) act from x to end and default to constant unless qyEnd or qzEnd is supplied. Multiple loads superpose.

A pin fixes lateral displacements, a fixed end also fixes both bending rotations, and an isotropic spring has lateral stiffness k (N/m). The optional kr is rotational stiffness in N·m/rad. Prescribed y,z values apply to pins and fixed ends, and sy,sz apply to fixed ends. The first support in input order locates the shaft axially and defines the twist datum. Add axial=true on other supports to restrain expansion. Even fixed supports impose no extra torsional restraint. Applied torques must balance. Positive N denotes tension. Positive internal T increases twist with x. Apply −T at the left end and +T at the right for positive uniform twist.

## Formulation and numerical controls

All discontinuities become nodes. The two transverse systems have two degrees of freedom per node per plane. On each constant section with linearly varying q, integrate V′ = q, M′ = V, r′ = M/EI and v′ = r − V/S. Here S = κGA for Timoshenko, with user-supplied shear coefficient κ. Euler–Bernoulli sets 1/S to zero. End compatibility determines V(0) and M(0). The local end vector [V(0), −M(0), −V(h), M(h)] evaluated for unit end motions produces the stiffness columns. Its negative at zero end motion produces the consistent load vector. This formulation retains the exact distributed-load particular solution between nodes, including shear compliance without a low-order shear locking approximation.

The reduced, diagonally scaled stiffness matrix is solved using band Cholesky. Near-zero pivots, unsupported mechanisms and excessive equilibrium residuals reject the result. Reactions are recovered from the full assembled equations or spring forces. Signed section fields retain both internal limits at discontinuities. Polynomial derivative roots and stationary points of squared two-plane magnitudes augment plotting samples. Interior roots use monotonic partitions and bisection in the element coordinate. sy,sz are section rotations, which differ from centerline slopes under Timoshenko theory.

Axial strain equals N/EA + αΔT and torsional rate equals T/GJ. Piecewise integration imposes axial compatibility between locating supports. A uniform project deltaT requires segment alpha for every material. Linear elasticity and small displacements apply. This kernel excludes local contact, nonlinear geometry, plasticity, warping restraint, tapered interpolation and noncircular sections. Nominal force results cannot establish local notch stresses or certify manufacturing readiness. Slenderness and displacement warnings are review heuristics only.

## Reproduction

Run node --test beam.test.cjs bench.test.cjs alongside the JavaScript modules. The supplementary tests include the two-span reaction, virtual work for a stepped cantilever, spring compatibility, axial restraint, shear compliance, heat expansion, static energy, mesh splitting, singular conditions and load reversal. Numerical agreement tests the mathematical model. It does not provide experimental validation.
