import { lazy, Suspense } from "react";
import { useLanguage } from "@/lib/language";
import type { ExperimentPoint } from "@/lib/engineering";

const Plot = lazy(() =>
  import("./StressStrainPlot").then(({ StressStrainPlot }) => ({ default: StressStrainPlot })),
);

export function StressStrainChart({ points }: { points: ExperimentPoint[] }) {
  const { t, id } = useLanguage();
  if (points.length === 0) {
    return (
      <div className="eng-grid-bg flex h-72 w-full flex-col items-center justify-center rounded border border-dashed border-border p-6 text-center">
        <p className="eng-label">{t("XY Plot Canvas · Idle")}</p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {t(
            "Add one or more measurements—or load the marked synthetic curve—to plot derived engineering stress σ (MPa) against derived engineering strain ε (%).",
          )}
        </p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="eng-grid-bg h-72 p-6" role="status">
          {id ? "Memuat grafik…" : "Loading chart…"}
        </div>
      }
    >
      <Plot points={points} />
    </Suspense>
  );
}
