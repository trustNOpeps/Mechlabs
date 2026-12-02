# MECH.OS — release verification (2 December 2026)

## Release 1.0 — preliminary shaft workbench

- Public production alias: https://mech-os-shaft-studio-preview.vercel.app/
- Source: [Mechlabs/experiments/mech-os](https://github.com/trustNOpeps/Mechlabs/tree/main/experiments/mech-os)
- [PR #4](https://github.com/trustNOpeps/Mechlabs/pull/4), merged commit `57029f86b0105363ad4ddc18d51385ff44f2d92a`.
- Vercel deployment `dpl_3jhttdGNaFRc6mfUrcUvFtUZuMmj` reported READY with existing production aliases and no alias error. Six runtime files were read from the merged GitHub commit for deployment.
- [Source acceptance CI](https://github.com/trustNOpeps/Mechlabs/actions/runs/46812784595): 25/25 Node engineering tests, parent Mechlabs tests/build, standalone build and 12 browser tests passed. The advanced workflow passed at 320, 390, 768 and 1440 px (load CSV, reactions, fatigue, CSV/JSON/STL, restore, print).
- [Public acceptance workflow](https://github.com/trustNOpeps/Mechlabs/actions/workflows/mech-os-live.yml) verifies six source hashes and the public browser workflow. Check the actual run conclusion for live acceptance rather than inferring it from READY.

## Scope

Separate multi-point two-plane static shaft workspace, signed force components, support reactions, exact piecewise elastic displacement, resultant maxima, constant torque, supplied theoretical concentration factors, optional independent Goodman/Soderberg fatigue screening, static required-diameter screening and sensitivity. Legacy center-load workspace, geometry preview, local studies and exports remain. Advanced study supports JSON backup rather than automatic persistence. STL is a nominal cylindrical mesh, not precision CAD.

No field validation, fatigue-life prediction, bearing selection/life, critical-speed analysis, notches/keyways geometry, actual manufacturing certification, formal accessibility conformance or safety assurance. Verify real load cases, geometry, material properties and assumptions independently. Manual visual inspection and cross-browser physical-device QA are not claimed for this release.

## Deployment maintenance

Vercel Git linking was not established in the previous release because the account requires a GitHub login connection. This release explicitly uploads source files from the merged GitHub commit to the existing Vercel project; it does not establish automatic Git deployment. No hosting migration. For future changes, rerun source CI, publish matching source to this project, and execute public acceptance.
