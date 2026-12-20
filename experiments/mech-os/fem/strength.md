# Strength module | Design review notes

Use this module for preliminary comparison. All defaults are hypothetical inputs. They identify no alloy, heat treatment, bearing or commercial part. Obtain traceable properties at service temperature, corrected fully reversed fatigue strength Se at the target life, bearing factors for each applicable load ratio, stress concentration data and allowable limits before use. Units are m, N, kg, Pa, rad, K increments and rpm. A missing factor means zero demand or a model outside scope. It is not evidence of an acceptable design.

## Section recovery

At each beam station and both sides of section changes, A = π(D² − d²)/4, I = A(D² + d²)/16, Z = 2I/D. Surface normal stress is Kt(N/A ± |M|/Z), torsion is Kts T/(2Z). Both extreme fibres are checked for signed principal stresses. Surface yield uses the larger absolute normal stress with coincident torsion. The plane stress circle has center σ/2 and radius hypot(σ/2, τ). Principal values are center ± radius and zero. Tresca demand is twice the radius and von Mises is hypot(σ, √3 τ). Yield factor uses Sy and the tensile screen uses Sut. A tensile screen alone is unsuitable for brittle failure.

Transverse shear VQ/(Ib) at the neutral axis is reported independently, without adding the peak bending stress from another location. This is a web average there. The two screens do not cover all interior interactions, contact stresses, stress singularities or 3D notch effects. The single user specified notchX must coincide with a solver station, preferably a load or shoulder. The same Kt applies to axial and bending at that station and Kts to torque. Both sides of a step are screened. Coefficients are nominal-to-local multipliers, never apply to resolved local stresses.

## Fatigue

The existing advanced.js checks separate amplitude and mean inputs with Kf and Kfs applied to both and Kt and Kts for peak. The new rotating model assumes fixed transverse loading, one reversed bending cycle per revolution, steady axial stress and steady torque. For a stationary or co-rotating load use an independently defined cycle instead. Elastic mean and peak use theoretical factors, giving no credit for mean stress relaxation or compression. Alternating components use Kf = 1 + q(Kt − 1) and the analogous Kfs. A steady torque has no alternating component.

Let a = equivalent amplitude / Se, b = equivalent mean / Sut, c = equivalent mean / Sy. The factors are the reciprocal of a + b (Goodman), a + c (Soderberg), hypot(a,c) (elliptic) and (a + hypot(a,2b))/2 (Gerber under proportional load scaling). Each governing station is found independently. Factors do not establish infinite life. Reject elastic fatigue interpretations after yield.

Additional JavaScript APIs, independent of UI controls:

- Strength.cycle({normal1,normal2,shear1,shear2},design) uses two simultaneous signed nominal endpoints for proportional cycles, including pulsating or reversing torsion. Returns equivalent Pa and utilization ratios.
- Optional design.sn is an array of [cycles, corrected fully reversed amplitude in Pa] pairs with increasing life and decreasing strength. The worst Goodman-equivalent amplitude is interpolated in log-log space within measured bounds, only before yield and at positive rpm. No extrapolation.
- Strength.damage(Strength.rainflow(history),sn,Sut) counts an open signed uniaxial local stress history in Pa, including half cycles, applies a Goodman correction to tensile means, then sums count / life. Alternatively supply blocks with amplitude, mean and count. Inspect rows for damage contribution. This assumes elastic cycling, linear damage, no sequence effect and a compatible S-N curve. It does not implement multiaxial rainflow, strain life or certified ASTM procedures.

## Bearings, connections and manufacturing

Custom seats use identical input ratings and factors at all supports. P = X Fr + Y |Fa|, P0 = X0 Fr + Y0 |Fa|. The worst dynamic and static equivalent loads govern independently. L10 in million revolutions equals (C/P)^p, with p = 3 for balls or 10/3 for rollers. Hours use 10⁶/(60 rpm). Static factor is C0/P0. Omitted for reaction couples, missing positive coefficients for active directions or thermal overlay force. Verify manufacturer thresholds, axial arrangements, speed, lubrication, minimum loads, fit and misalignment separately. This is basic rated life, not a catalogue selection or service-life prediction.

Maximum 2|T|/D across sections is a hypothetical tangential connection load. Effective teeth = teeth × sharing. Divide force per effective tooth by width × length for shear and half height × length for nominal pressure. Use one tooth and full sharing for a rectangular key. Optional allowShear and allowPressure in Pa define required engagement. For splines supply the appropriate effective diameter separately in a dedicated check before release. This simple rectangular approximation omits tooth geometry, seating, hub and root strength. Direct cost uses finished mass × priceKg plus hourly × minutes / 60 in one currency. Blank waste, tooling, setup and overhead are excluded.

## Heat, stability and sizing

Use beam deltaT with per-segment alpha and actual axial restraints. Alternatively design.deltaT applies a uniform alpha and design.restraint fraction of free growth restrained by ideal end forces. This separate stress overlay adds −restraint × free growth / Σ(L/EA) to N, without altering the beam displacement or reaction plots. Do not combine models.

Euler load π²EI/(KL)² is reported only for one uniform segment under constant N and ideal end conditions. K is 2 for cantilever, 1 for pinned ends, about 0.699 for fixed/pinned, 0.5 for fixed ends. Suppressed when Euler stress exceeds half Sy. Check the actual proportional limit and imperfections separately. No collapse prediction or second-order response.

Optimization evaluates ascending common OD multipliers 0.50 to 2.00 in 0.05 steps with fixed bores. It returns the first feasible candidate because mass increases strictly on this grid. Recomputed constraints are surface yield, web shear, applicable Euler factor, Goodman, resultant displacement and twist range. Null means no feasible candidate on this grid. Recheck fit, fatigue data, changing notch geometry, supports, critical speeds, buckling applicability and manufacturing constraints independently.

## Verification and sources

Run node --test strength.test.cjs alongside beam.js and strength.js. Seven tests cover central bending, section factors, tube torsion, rectangular connection, cost, heating and stability, S-N interpolation, rainflow, damage, sizing and cyclic endpoints. These are numerical checks without physical validation.

- [SKF basic life and modification factors](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/Rolling_bearings_-_17000_1_EN_pdf_preview_medium.pdf)
- [Purdue, column buckling](https://purdue.edu/freeform/me323/wp-content/uploads/sites/2/2019/12/Lecture42_annotated.pdf)
- [Union College, shaft fatigue example](https://rbb.union.edu/courses/mer419/content/data/Assignments/Shigley%2010th%207-16%20Problem%20Solution.pdf)
- [MathWorks, rainflow counting](https://www.mathworks.com/help/signal/ref/rainflow.html)
- [Berkeley PEER, cumulative damage](https://peer.berkeley.edu/sites/default/files/0407_s._takhirov_g._fenves_e._fujisaki_and_d._clyde.pdf)
