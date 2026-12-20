# Rotor dynamics | verification note

The local browser API is Rotor.solve(project), Rotor.jeffcott(sagM), and Rotor.sweep(project, speedsRpm). In Node use require('./rotor.js'). Run node --test rotor.test.cjs from the test directory with the module next to it. All offsets, diameters and amplitudes use metres, forces use N, moduli use Pa, mass uses kg and phase uses radians. Enter rotational speed in rpm and read frequencies in Hz.

## Model

The solver assumes straight concentric circular sections, isotropic linear supports, equal bending rigidity in both planes and small displacements. Its cubic Hermite Euler–Bernoulli elements use consistent distributed mass. Optional project.rotary adds the Rayleigh beam rotary inertia integral ρI ∫ N′ᵀN′ dx and twice that integral to the polar gyroscopic matrix. Shear flexibility is excluded even if the static analysis uses Timoshenko elements.

Each load may specify mass, diametral Id and polar Ip in kg m², unbalance in kg m and phase, all zero by default. Disc inertia requires 0 ≤ Ip ≤ 2 Id. A prescribed unbalance can be independent of the modelled mass. Springs accept positive k in N/m and nonnegative viscous c in N s/m. A support may also specify kr in N m/rad. Pinned and clamped displacements are eliminated. The solution describes perturbations about equilibrium. Static forces, axial preload and thermal changes to stiffness are excluded.

K = LLᵀ is factored after constraint elimination. Symmetric Jacobi rotations find eigenpairs of L⁻¹ M L⁻ᵀ. Positive eigenvalues give 1/ω². The first six zero-speed modes have normalized nodal displacement and projected damping ζ = (φᵀ C φ)/(2ω φᵀ M φ). The damped frequency estimate uses ω√(1−ζ²), assumes uncoupled modes, and returns null for ζ ≥ 1. Rayleigh uses static gravity displacement as trial shape. Dunkerley uses the reciprocal square root of trace(K⁻¹M). These estimates bracket the first zero-spin FE frequency under positive stiffness and mass, subject to numerical precision.

For a circular forward wave at spin Ω the undamped dynamic matrix is K − ω²M + ωΩG. Here G is the symmetric scalar-plane polar inertia form after circular-coordinate reduction. With ω = Ω, positive eigenvalues of L⁻¹(M−G)L⁻ᵀ give forward synchronous crossings. The rpm array reports up to six such crossings. Signed separation is 100 × (1 − |operating rpm| / closest reported crossing). This is a descriptive difference. No permissible speed band is imposed. At high speeds verify additional modes.

The sweep solves the reciprocal-frequency pencil μ²I + μΩJ − H = 0 with H = L⁻¹ M L⁻ᵀ = BBᵀ, J = L⁻¹ G L⁻ᵀ. The symmetric block matrix with rows [−ΩJ, B] and [Bᵀ, 0] yields μ = 1/ω. Positive and negative branches are displayed by magnitude as forward and backward frequencies, ordered at each speed without tracking branch identity. Up to 201 speeds and 110 free sweep DOFs are supported.

Forced response solves [K − Ω²(M−G) + iΩC]q = Ω²U using a real block system with partial pivoting. U sums complex unbalances at the nodes. The orbit array reports nodal radius and phase of the circular orbit. responseM is the largest nodal radius, not a continuous maximum. Null means no effective excitation or an unresolved singular response. A crossing alone cannot establish an actual resonance amplitude. Cross-coupled bearings, anisotropy, instability, subsynchronous whirl and nonlinear dynamics need a more general model.

## Checks and limits

Seven automated tests passed using Node. They cover gravity sag, exact central-disc response, a simply supported sine series, mesh refinement, a cantilever, gyroscopic splitting and synchronous crossing, spring damping, destructive interference, invalid inputs, distributed rotary inertia and a damped closed-form response. The 1 mm Jeffcott reference gives 99.02853124 rad/s and 945.65281526 rpm. For the 1 m, 50 mm, 200 GPa, 7850 kg/m³ pinned example, 16 elements give 99.10840965 Hz and 5946.50458 rpm, a first crossing change of 0.001541% relative to the fine result when compared with eight elements.

Mesh stations include section boundaries, bearings and discs. The rotorElements target defaults to 16 and accepts 4–80, with up to 100 total nodes. Refinement compares only the first crossing against a half-target mesh. Check actual element counts and refine manually for each higher mode or local response of interest. The 0.5% change warning is a numerical diagnostic. Independent ROSS execution, physical modal correlation and engineering certification remain unverified.

Method context and external comparison targets:
- [ROSS modelling tutorial](https://ross.readthedocs.io/en/latest/user_guide/tutorial_modeling_part_1.html)
- [ROSS modal analysis and Campbell diagrams](https://ross.readthedocs.io/en/latest/user_guide/tutorial_analyses_part_1.html)
- [ROSS paper and reference formulation](https://github.com/petrobras/ross/blob/main/paper/paper.md)
