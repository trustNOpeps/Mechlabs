# Shaft Studio | Engineering and product research

20 December 2026 · Documentation review · No customer contact or paid purchases

## Decision

**REVISE** before commercial launch. **GO** for supervised educational pilots once the numerical release checks pass. Focus on designers who need a reproducible preliminary assessment and students who want to inspect assumptions. The strongest opportunity is making one shaft case portable between a browser, report and CAD review, with explicit limits. A web interface alone is weak differentiation because eAssistant already offers one. MITCalc already connects to CAD. Bearing manufacturers have an advantage in catalog data and application-specific factors.

## Engineering references and checks

| Source | Decision for the review |
|---|---|
| [TU Delft, Euler–Bernoulli](https://teachbooks.tudelft.nl/computational-modelling/structural_linear/euler_bernouilli.html) and [Timoshenko](https://teachbooks.tudelft.nl/computational-modelling/structural_linear/timoshenko.html) | A displacement-based Euler–Bernoulli element needs slope continuity. Test support slopes, exact nodal solutions and convergence. Check shear assumptions and the slender limit before preferring a shear-flexible formulation. |
| [Arizona torsion notes](https://wp.optics.arizona.edu/optomech/wp-content/uploads/sites/53/2016/10/OPTI_222_W15.pdf#page=1) and [Purdue column review](https://www.purdue.edu/freeform/me323/wp-content/uploads/sites/2/2025/04/Review-session-for-final-exam.pdf#page=12) | For circular segments sum TL/GJ with signed internal torque and actual polar moment. Euler column capacity depends on effective length and ideal elastic conditions. |
| [Drivetrain Hub force diagrams](https://www.drivetrainhub.com/notebooks/gears/strength/Chapter%201%20-%20Force%20Analysis.html) | For parallel cylindrical gears, use pitch diameter, Fₜ = 2T/d, tan αₜ = tan αₙ/cos β, Fᵣ = Fₜ tan αₜ, axial magnitude = absolute value of Fₜ tan β. Set directions from helix, mesh and drive direction. Test β = 0 and both helix signs. |
| [Iowa State, shaft design](https://www.engineering.iastate.edu/~gkstarns/me325/shafts_1.pdf#page=1) and [Union College, Goodman exercise](https://rbb.union.edu/courses/mer419/content/data/Assignments/Shigley%2010th%203-79%205-48%206-46%20Problem%20Solution.pdf#page=11) | Check the actual cycle at a material point. Fixed transverse load on a rotating shaft can yield reversed bending while transmitted torque is steady. A single static equivalent stress does not supply a life curve. |
| [SKF basic life](https://cdn.skfmediahub.skf.com/api/public/0901d1968020b9ca/pdf_preview_medium/0901d1968020b9ca_pdf_preview_medium.pdf#page=153) and [NTN technical manual](https://www.ntnglobal.com/tool/pdf/ecalc_manual_en.pdf#page=2) | L10 in million revolutions = (C/P)^p. Use the correct catalog equivalent load, exponent 3 for balls or 10/3 for rollers. Convert to hours by multiplying by 10⁶/(60 rpm) only at positive constant speed. L10 corresponds to 90% survival in the rating model. Check static, lubrication and contamination separately. |
| [ISO and DIN register](standards.md) | A simplified method needs a documented scope. Never infer licensed notch data, material curves or bearing factors from grade or product names. |

## Benchmark matrix

Each linked source documents a capability or an example. Versions are observed releases or documentation snapshots. A blank version, export, price or license means unverified. P means vendor product or service, with rights, seat terms and current access to confirm. Historical examples support a workflow comparison only. These are desk comparisons. No measured speed, numerical agreement, installed compatibility or permission to redistribute vendor data is implied. The last column is a proposed decision for Shaft Studio.

| Product and evidence | User and method | Inputs → workflow, result or exchange | Limitation or opportunity |
|---|---|---|---|
| [KISSsoft](https://www.kisssoft.com/en/products/products/modules/shafts-and-bearings) [2026](https://production.startpage.services.kisssoft.com/) | P · drivetrain designer | Coupled coaxial shafts and bearings → strength, rating life, torsional and bending frequencies | Preserve separate component identities and bearing models. |
| [MITCalc](https://www.mitcalc.com/doc/shafts/help/en/shaft.htm) | P · machine designer | Shaft, bearings and disk weights → deflection and speed estimates, [2D/3D CAD links](https://www.mitcalc.com/en/pricelist.htm) | Document which masses enter each speed. |
| [MESYS](https://www.mesys.ag/doc/FlyerShaftCalculation.pdf#page=1) [11/2026](https://www.mesys.ag/?p=4450) | P · gearbox analyst | Coaxial shafts, nonlinear bearing stiffness → displacements, DIN 743 strength and life | Linear supports need a stiffness sensitivity check. |
| [eAssistant](https://www.eassistant.eu/en/general/quick-info.html) | P · machine designer, browser workflow | [Cylindrical and conical sections](https://www.eassistant.eu/en/modules/shafts-and-bearings/shaft.html), bearings and loads → DIN 743 assessment | Distinguish unsupported taper and overhang cases. |
| [Inventor 2026](https://help.autodesk.com/cloudhelp/2026/ENU/Inventor-Help/files/GUID-9BDDFABF-0A38-4A10-AFDC-4D5450A51DD6.htm) | P · CAD designer | Shape, loads and supports → strength check and native shaft generation | Keep dimensions traceable to the calculation. |
| [MDESIGN 2026](https://www.mdesign.de/wp-content/uploads/2025/11/MDESIGN-ModuleOverview2026.pdf#page=2) | P · machine designer | Shaft and hub modules → DIN or ANSI calculations | Declare method and edition per report. |
| [Solid Edge Engineering Reference](https://www.plm.automation.siemens.com/en_us/Images/11209_tcm1023-21902.pdf#page=14) | P · CAD designer, historical paper | Variables and limits → in-model warnings | Use constrained inputs, confirm current module availability. |
| [SKF Bearing Select](https://cdn.skfmediahub.skf.com/api/public/0901d1968020b9ca/pdf_preview_medium/0901d1968020b9ca_pdf_preview_medium.pdf#page=162) | P · bearing selector | Catalog and operating conditions → web rating life | Request the relevant catalog inputs explicitly. |
| [SKF SimPro Quick](https://www.skf.com/binaries/pub12/Images/SKF-SimPro-Quick---16461-EN_tcm_12-306030.pdf#page=2) | P · single-shaft system designer | Bearing arrangement and service → application simulation | Do not equate a reaction with internal contact load. |
| [Schaeffler medias](https://medias-at.schaeffler.com/en/mounting-manager) | P · fitter | Select bearing, enter mounting data → procedure and mounting parameters | Add a separate mounting review. |
| [NSK Online Catalog](https://www.nsk.com/company/news/2024/nsk-offers-improved-engineering-tools-on-website/) | P · reliability analyst | Updated bearing ratings → technical calculations | Record the source revision with C. |
| [NTN technical tool](https://www.ntnglobal.com/tool/pdf/ecalc_manual_en.pdf#page=2) | P · bearing engineer | Bearing and lubricant → SI life calculation | Check lubrication independently. |
| [Timken Syber](https://engineering.timken.com/timken-syber-bearing-system-designer/) | P · system engineer | Application model → bearing and system life | Access by request. Avoid inferring system life from the weakest L10. |
| [ANSYS Mechanical / Rotor Dynamics 2024 R2](https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/wb_sim/ds_rotordynamics_analysis.html) | P · dynamic analyst | Speed-dependent FE solution → Campbell diagram | A stationary eigenfrequency cannot establish whirl branches. |
| [Abaqus](https://www.3ds.com/Products/SIMULIA/Abaqus) | P · structural analyst | FE model and interactions → nonlinear response | Escalate contact and plasticity to qualified solid analysis. |
| [SOLIDWORKS Simulation 2026](https://help.solidworks.com/2026/english/SolidWorks/cworks/c_sw_simulation_fundamentals.htm?id=26.4) | P · CAD analyst | Design → static, buckling, frequency, thermal or fatigue study | Use separate load cases and study metadata. |
| [CalculiX 2.24](https://www.calculix.de/) | GPL-2.0+ · CAE analyst | FE model → linear or nonlinear field simulation and OpenGL postprocessing | External benchmark candidate. Check mesh convergence before comparing peaks. |
| [Code_Aster](https://codeaster.gitlab.io/doc/docaster/manuals/man_r/r3/r3.08.01/index.html) | Structural analyst | Beam element formulations → structural response | Match section, load and rotation conventions. |
| [FreeCAD FEM](https://github.com/FreeCAD/FreeCAD/blob/main/src/Mod/Fem/Init.py) | LGPL-2.1+ module file · CAD analyst | [FreeCAD](https://www.freecad.org/news/freecad-1-1-1-released/) model → [solver workflow](https://forum.freecad.org/t/multibody-fem-add-on-assemblies-with-ties-contact-and-preloaded-bolts-calculix-and-code-aster/110221) | Record solver and add-on versions independently. |
| [OpenSees](https://opensees.github.io/OpenSeesDocumentation/user/manual/model/elements/ElasticBeamColumnElementWithStiffnessModifiers.html) | Researcher | Prismatic member and modifiers → beam-column model | Use unit modifiers for a simple reference. |
| [Frame3DD](https://frame3dd.sourceforge.net/) | GPL-3.0+ · structural analyst | 2D/3D frames → static and dynamic results | Useful independent frame reference after matching restraint DOFs. |
| [ROSS](https://github.com/petrobras/ross) [v3 API](https://pypi.org/project/ross-rotordynamics/) | Apache · rotor analyst | Timoshenko elements, disks, seals and bearings → [modal results](https://ross.readthedocs.io/en/v1.3.0/discussions/example_18.html) | Match rotary inertia, shear and damping before comparison. |
| [DyRoBeS](https://dyrobes.com/features/rotordynamics/) [23.31](https://dyrobes.com/2026/) | P · rotor analyst | Rotor FE model → lateral, axial, torsional and forced response | Test unbalance separately from critical speed. |
| [XLRotor](https://www.xlrotor.com/xlrotor/XLRotorDataSheet.pdf#page=1) | P · Excel user | Spreadsheet → rotordynamic analysis | Offer reusable tabular data exchange. |
| [Modelica Rotational](https://build.openmodelica.org/Documentation/Modelica.Mechanics.Rotational) | System modeler | Connected 1D rotating components → drivetrain dynamics | Candidate for torsional checks only. |
| [Open CASCADE Technology](https://github.com/Open-Cascade-SAS/OCCT/blob/master/README.md) | LGPL-2.1 with exception · CAD developer | Solid model → [STEP exchange](https://dev.opencascade.org/system/files/forum/release_notes_7.5.0beta.pdf#page=5) and visualization | Validate transferred solids by volume, bounds and topology. |
| [CadQuery](https://cadquery.readthedocs.io/en/latest/importexport.html) [package](https://pypi.org/project/cadquery/) | Apache-2.0 · Python CAD developer | Parametric program → STEP or tessellation | A neutral file loses program history. |
| [build123d](https://build123d.readthedocs.io/en/latest/how_to/faq.html) [package](https://pypi.org/project/build123d/) | Apache-2.0 · Python designer | Programmed shapes → STEP, DXF or STL | Retain a parametric source with the mesh. |
| [Fusion](https://help.autodesk.com/view/fusion360/ENU/?contextId=SLD-REVOLVE-SOLID) | P · machinist | Profile and axis → revolved solid | Close every profile before export. |
| [SOLIDWORKS 2023 help](https://help.solidworks.com/2023/english/SolidWorks/acadhelp/c_Examples_of_Sketched_Features.htm?id=6.2.3.0) | P · CAD designer | Sketch → revolved feature | Check shoulders and axial stations. |
| [Onshape](https://cad.onshape.com/help/Content/PartStudio/revolve.htm) | P · CAD team | Sketch regions → revolved additions or cuts | Separate bore and exterior validation. |
| [OpenSCAD](https://openscad.org/about.html) | CAD programmer | CSG or extrusion → geometry | Control tessellation error explicitly. |
| [NumPy 2.5](https://numpy.org/doc/stable/reference/generated/numpy.linalg.solve.html) | [BSD](https://numpy.org/about/) · numerical analyst | Matrix and RHS → linear solution | Compare scaled residuals. |
| [SciPy 1.18](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html) | [BSD](https://scipy.org/) · dynamic analyst | Symmetric K and positive definite M → generalized eigenpairs | Check mode normalization and residuals. |
| [SymPy 1.14](https://docs.sympy.org/latest/modules/physics/continuum_mechanics/beam.html) | [BSD](https://www.sympy.org/en/index.html) · educator | Symbolic beam loading → closed-form fields | Create exact fixtures away from UI samples. |
| [ml-matrix](https://www.npmjs.com/package/ml-matrix?activeTab=readme) | [MIT](https://github.com/mljs/matrix/blob/main/LICENSE) · JS developer | Dense array → QR, LU and eigenvectors | Measure dependency and condition handling before adoption. |
| [Eigen.js 0.2.2](https://www.npmjs.com/package/eigen?activeTab=code) | WebAssembly developer | Compiled Eigen subset → numerical operations | Check wrapper and upstream licensing, startup and memory cost. |

## Pilot economics in rupiah

**Source access.** TU Delft, the SKF handbook and Eigen.js were available as indexed excerpts. A direct retrieval attempt was blocked by the research tool. Confirm those pages manually before relying on full context.

**Observed.** The [MITCalc price list](https://www.mitcalc.com/en/pricelist.htm) displayed €89 for a year and €299 perpetual for the full 2D/3D calculation package. This covers multiple calculations. It cannot establish local willingness to pay for one tool. The documents above establish alternatives. No user count, customer quote, paid contract or observed conversion is available here.

**Hypotheses.** Instructors need auditable examples. Workshop staff and independent designers may value a report that reproduces a decision faster than an existing spreadsheet. Maintenance teams may need measured vibration histories and bearing data beyond this model. Ask those teams what they currently measure before investing in diagnostics. Keep inspection, correction of units, safety warnings and personal study exports free. Test paid value in custom templates, batch studies, supported deployments, teaching packs and team review records. Quote consulting and report customization separately by estimated hours, with qualified review and agreed liability boundaries. Check source ownership, third-party rights, distributor terms and professional insurance before charging.

**Illustration, no forecast.** Assume 160 additional engineering hours at Rp100,000 per hour for release preparation, or Rp16 million upfront. Allow Rp150,000 monthly for infrastructure and backups plus 12 hours of maintenance at Rp100,000 per hour. Fixed cost is Rp1.35 million per month. Assume Rp99,000 per individual per month, 5% collection cost and Rp15,000 of support per payer. Contribution per payer = Rp79,050. Operating break-even = ceiling(1,350,000 / 79,050) = **18**. Recovering upfront cost over 12 months requires **34**. Taxes, acquisition, refunds, compliance, churn and external engineering review are excluded.

| Hypothetical payers | Revenue/month | Contribution less monthly fixed costs | Months to recover upfront cost at constant volume |
|---:|---:|---:|---:|
| 0 | 0 | −1,350,000 | Never |
| 10 | 990,000 | −559,500 | Never |
| 25 | 2,475,000 | 626,250 | 25.55 |
| 50 | 4,950,000 | 2,602,500 | 6.15 |

At Rp30,000 support per payer, monthly break-even rises to 22. A six-month zero-sales pilot consumes Rp24.1 million including the assumed development effort. Avoid incurring it before observing real workflows.

## Validation kit

**Proposed landing copy.** Bring a shaft calculation to the design review. Change a section, check reactions and explain the governing margin. Keep a copy of the study for your next revision. Intended for preliminary engineering and teaching.

1. With permission, recruit six independent designers or workshop engineers and six instructors. Use public or de-identified cases. No outreach has occurred.
2. Ask before demonstrating: “Walk me through your last shaft revision. Which data were missing? How did you check the result? What took the longest? Who approved it? Which files did they need? What did the current method cost? What would prevent adoption?”
3. Demonstrate a simply supported center load. Ask the participant to predict P/2 per support, change the bore and explain why deflection rises. Have them save, reopen and explain a report. Check whether they can identify the assumed material, governing location and excluded failure modes.
4. Record role, frequency per month, baseline minutes, assisted minutes, number of prompts, incorrect decisions, missing evidence, trust on a 1–5 scale, preferred file type and next step. Ask which tool they would replace and who controls procurement.
5. Alternate two transparent, nonbinding offers for identical individual support at Rp79,000 and Rp129,000 per month. Rotate assignment within each segment. Ask for a dated pilot commitment or rejection reason. Test a five-seat team at Rp399,000/month and a course pack at Rp750,000/semester separately with budget owners. These are trial proposals. Small samples do not establish price elasticity.
6. Start with one reproducible technical case and an offline teaching exercise. Use a portfolio demonstration and invited design reviews before paid acquisition. Continue if at least 9/12 complete unassisted, median paired time saving is ≥25%, three request a repeat pilot and two budget owners commit in writing. Track four-week reuse and actual paid renewals separately. Stop the pilot immediately for a reproducible unsafe result or data loss. If no budget owner commits after two iterations, pause monetization and keep the educational edition.

Full equivalence with vendor software, every current product edition, pricing by region, and exact redistribution terms remain unverified. Review the actual pinned software licenses and catalogs if any dependency is adopted.

