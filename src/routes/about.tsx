import { useLanguage } from "@/lib/language";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { INCH_IN_MM, LBF_IN_NEWTONS, PSI_IN_PASCALS } from "@/lib/engineering";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & Notes — MechLabs by trustNOpeps" },
      {
        name: "description",
        content:
          "Educational scope, governing tensile equations, unit traceability, and limitations of MechLabs by Hamka (trustNOpeps).",
      },
      { property: "og:title", content: "About & Notes — MechLabs by trustNOpeps" },
      {
        property: "og:description",
        content:
          "Independent undergraduate mechanical engineering toolkit: formulas, exact unit definitions, and safety disclaimer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t, id } = useLanguage();
  return (
    <div className="space-y-6 max-w-4xl">
      <header className="border-b border-border pb-4 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="eng-label">{t("DOCUMENTATION · PROVENANCE & LIMITATIONS")}</p>
          <Badge variant="amber">{t("EDUCATIONAL BUILD · UNCERTIFIED")}</Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          {t("About MechLabs")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("Independent engineering-learning web toolkit built for")}{" "}
          <strong className="text-foreground">Hamka / trustNOpeps</strong>{" "}
          {t("(undergraduate mechanical engineering study) as a calm, rigorous companion to the")}{" "}
          <strong className="text-foreground">{t("Tensile Desk")}</strong> {t("project.")}
        </p>
      </header>

      <section className="rounded border border-border bg-surface p-4 space-y-2 text-sm">
        <h2 className="eng-label">{id ? "Latihan pertama" : "First experiment"}</h2>
        <p>
          {id
            ? "Masukkan 6,5 kN, 50 mm², panjang ukur 50 mm dan pertambahan panjang 0,08 mm. Periksa hasil 130 MPa dan 0,16%. Aktifkan sekan untuk melihat 81,25 GPa."
            : "Enter 6.5 kN, 50 mm², a 50 mm gauge and 0.08 mm extension. Check for 130 MPa and 0.16%. Enable the secant option to see 81.25 GPa."}
        </p>
        <p>
          {id
            ? "Tambahkan titik untuk setiap pasangan gaya dan pertambahan panjang pada spesimen yang sama. Beri nama, simpan, lalu ekspor CSV. Untuk membuka kembali data, pilih percobaan di Arsip. Simpan draf sebelum menggantinya."
            : "Add each load and extension pair for the same specimen. Name the run, save it and export CSV. Reopen a run from Saved Runs. Save your draft before replacing it."}
        </p>
        <p>
          {id
            ? "Gunakan Konversi untuk memeriksa satuan. Pada Bandingkan material, isi dua data beserta sumber dan pilih sifat yang sama. Tanda koma atau titik berarti desimal. Jangan pakai pemisah ribuan."
            : "Use Unit Lab to check units. In Material Compare, enter two sourced records with a shared property. A comma or dot means a decimal point. Omit thousands separators."}
        </p>
      </section>
      {/* Safety & Institutional Disclaimer */}
      <section
        aria-labelledby="disclaimer-heading"
        className="rounded border border-amber bg-amber-soft/75 p-4 sm:p-5 space-y-2"
      >
        <h2
          id="disclaimer-heading"
          className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-foreground"
        >
          {t("Important Scope & Safety Notice")}
        </h2>
        <p className="text-sm leading-relaxed text-foreground">
          {t("MechLabs is an")} <strong>{t("independent student educational project")}</strong>
          {t(". It is")} <strong>{t("not")}</strong>{" "}
          {t(
            "affiliated with an accredited testing laboratory, university certification body, or standards organization, and it does",
          )}{" "}
          <strong>{t("not")}</strong>{" "}
          {t(
            "claim compliance with ASTM, ISO, DIN, or JIS testing protocols. Do not use outputs from this application for safety-critical design, structural sign-off, commercial quality assurance, or certified material qualification.",
          )}
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Governing Formulas */}
        <section
          aria-labelledby="formulas-heading"
          className="eng-panel rounded p-4 sm:p-5 space-y-3"
        >
          <h2
            id="formulas-heading"
            className="text-sm font-semibold uppercase tracking-wide border-b border-border pb-2"
          >
            {t("Governing Equations")}
          </h2>
          <div className="space-y-3 text-xs leading-relaxed">
            <div>
              <p className="font-mono font-semibold text-foreground">
                {t("Engineering Stress: σ = F / A₀")}
              </p>
              <p className="text-muted-foreground mt-0.5">
                {t("Axial force")} <span className="font-mono">F</span>{" "}
                {t("converted to Newtons divided by original undeformed cross-sectional area")}{" "}
                <span className="font-mono">A₀</span> in <span className="font-mono">mm²</span>
                {t(", yielding")} <span className="font-mono">N/mm² = MPa</span>.
              </p>
            </div>
            <div>
              <p className="font-mono font-semibold text-foreground">
                {t("Engineering Strain: ε = ΔL / L₀")}
              </p>
              <p className="text-muted-foreground mt-0.5">
                {t("Axial gauge extension")} <span className="font-mono">ΔL</span>{" "}
                {t("(mm) divided by original gauge length")} <span className="font-mono">L₀</span>{" "}
                {t("(mm). Reported both as dimensionless ratio and percentage")}{" "}
                <span className="font-mono">100 · ε</span>.
              </p>
            </div>
            <div>
              <p className="font-mono font-semibold text-foreground">
                {t("Single-Point Secant Estimate: E_sec = σ / ε (for ε > 0)")}
              </p>
              <p className="text-muted-foreground mt-0.5">
                {t("Computes the straight-line slope from the origin")}{" "}
                <span className="font-mono">(0, 0)</span>{" "}
                {t(
                  "to a single point. Meaningful only inside an approximately linear-elastic region after toe/slack compensation; never a verified Young's modulus.",
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Unit Traceability */}
        <section
          aria-labelledby="traceability-heading"
          className="eng-panel rounded p-4 sm:p-5 space-y-3"
        >
          <h2
            id="traceability-heading"
            className="text-sm font-semibold uppercase tracking-wide border-b border-border pb-2"
          >
            {t("Unit Conversion Traceability")}
          </h2>
          <ul className="space-y-2.5 text-xs text-muted-foreground leading-relaxed">
            <li>
              <span className="font-mono text-foreground font-semibold">{t("Length:")}</span>{" "}
              <span className="font-mono">1 in = {INCH_IN_MM} mm</span>{" "}
              {t("exact (1959 international yard and pound definition),")}{" "}
              <span className="font-mono">1 cm = 10 mm</span>,{" "}
              <span className="font-mono">1 m = 1000 mm</span>.
            </li>
            <li>
              <span className="font-mono text-foreground font-semibold">{t("Force:")}</span>{" "}
              <span className="font-mono">1 kN = 1000 N</span>;{" "}
              <span className="font-mono">
                1 lbf = 0.45359237 kg × 9.80665 m/s² = {LBF_IN_NEWTONS} N
              </span>{" "}
              {t("exact.")}
            </li>
            <li>
              <span className="font-mono text-foreground font-semibold">{t("Stress:")}</span>{" "}
              <span className="font-mono">1 MPa = 10⁶ Pa</span>,{" "}
              <span className="font-mono">1 GPa = 10⁹ Pa</span>;{" "}
              <span className="font-mono">
                1 psi = 1 lbf / in² ≈ {PSI_IN_PASCALS.toFixed(6)} Pa
              </span>
              .
            </li>
          </ul>
        </section>
      </div>

      {/* Limitations & Modeling Assumptions */}
      <section
        aria-labelledby="limitations-heading"
        className="eng-panel rounded p-4 sm:p-5 space-y-3"
      >
        <h2
          id="limitations-heading"
          className="text-sm font-semibold uppercase tracking-wide border-b border-border pb-2"
        >
          {t("Physical & Numerical Limitations")}
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-muted-foreground leading-relaxed">
          <li>
            <strong className="text-foreground">{t("Nominal vs. True Stress/Strain:")}</strong>{" "}
            {t("Calculations use initial geometry (")}
            <span className="font-mono">A₀, L₀</span>
            {t(") rather than instantaneous cross-section or logarithmic true strain")}{" "}
            <span className="font-mono">ln(1 + ε)</span>. Post-necking nominal stress decreases even
            while true local stress continues rising.
          </li>
          <li>
            <strong className="text-foreground">{t("Machine Compliance & Grip Slip:")}</strong>{" "}
            {t(
              "Crosshead displacement includes load-train stiffness unless measured directly on the gauge section with an extensometer.",
            )}
          </li>
          <li>
            <strong className="text-foreground">{t("Zero Built-in Material Database:")}</strong>{" "}
            {t(
              "Material Compare intentionally ships empty placeholders so students cite real handbooks or lab sheets rather than trusting unverified web constants.",
            )}
          </li>
          <li>
            <strong className="text-foreground">{t("Browser-Only Persistence:")}</strong>{" "}
            {t("Experiments live only in")} <span className="font-mono">window.localStorage</span>{" "}
            {t("on your current device and browser profile, with no cloud sync or account login.")}
          </li>
        </ul>
      </section>

      {/* Author / Repository Link */}
      <section
        aria-labelledby="author-heading"
        className="eng-panel rounded p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 id="author-heading" className="text-sm font-semibold text-foreground">
            {t("Author & Source Profile")}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("Built for Hamka (")}
            <span className="font-mono">trustNOpeps</span>
            {t(") — undergraduate mechanical engineering portfolio & learning tools.")}
          </p>
        </div>
        <a
          href="https://github.com/trustNOpeps"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2 font-mono text-xs font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring self-start sm:self-center"
        >
          github.com/trustNOpeps
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
