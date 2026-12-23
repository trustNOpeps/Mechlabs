# MechLabs — Engineering Workbench

**Independent educational project** by **[haammkaki](https://github.com/trustNOpeps)**.

**[Live demo](https://mechlabs-workbench.vercel.app/)** · [Portfolio case study](https://github.com/trustNOpeps/trustNOpeps/blob/main/projects/mechlabs.md)

[English and Indonesian guide](docs/workbench.md) · [Release checks](docs/release.md)

A bilingual, browser-first toolkit for tensile-calculation learning, unit conversions, user-entered material comparisons and local experiment records.

## Engineering software experiments

- **[MECH.OS — Shaft Studio](experiments/mech-os/)** — [Public live demo](https://mech-os-shaft-studio-preview.vercel.app/) · interactive preliminary shaft design, 3D mesh preview, deterministic stress/deflection checks, and engineering exports. Built as a separate offline-first application; it does not alter the MechLabs Lovable demo.

## Modules
- **Workbench:** engineering stress σ = F/A₀ and strain ε = ΔL/L₀, XY chart, clearly synthetic sample data and CSV export.
- **Unit Lab:** N/kN/lbf, MPa/Pa/GPa/psi, mm/cm/m/in.
- **Material Compare:** source-tagged user-provided inputs; no assumed certified material properties.
- **Saved Runs:** browser-local persistence, rename/delete/export.
- **About:** scope, equations and limitations.

## Run from source

The app was originally generated on Lovable with React, TanStack Start, TypeScript, Vite and Tailwind.

```bash
bun install --frozen-lockfile
bun run test
bun run build
bun run dev
```

The English and Indonesian workbench is deployed separately on Vercel. The [original Lovable demo](https://mechlabs-engineering.lovable.app/) remains available for old records. Browser storage is specific to each origin. Export any old measurements there before changing sites. [Release evidence](docs/verified.md).

## Engineering limits

For learning only. No ASTM/ISO certification, laboratory affiliation or safety-critical use. Browser-local data is not cloud-backed. The optional ratio σ/ε is a single-point secant slope, not a verified Young's modulus.

The source includes deterministic engineering unit tests. See this repository's [standalone test and build workflow](.github/workflows/tests.yml) and its [Actions runs](https://github.com/trustNOpeps/mechlabs/actions) for the current results. The original [portfolio CI](https://github.com/trustNOpeps/trustNOpeps/blob/main/.github/workflows/mechlabs-ci.yml) also covered the snapshot before extraction. The Vercel release uses the Nitro vercel preset. Git pushes do not update it automatically.
