import { calculateTensilePoint, type ExperimentPoint } from "./engineering";

export interface SavedRun {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  containsSynthetic: boolean;
  points: ExperimentPoint[];
}

export interface UserMaterialRecord {
  id: string;
  name: string;
  densityKgM3: number | null;
  youngsModulusGPa: number | null;
  yieldStrengthMPa: number | null;
  provenance: string;
  updatedAt: string;
}

export type StorageResult<T> = { ok: true; data: T } | { ok: false; error: string; fallback: T };

export const STORAGE_KEYS = {
  savedRuns: "mechlabs.savedRuns.v1",
  activeWorkbench: "mechlabs.workbenchDraft.v1",
  materials: "mechlabs.materials.v1",
} as const;

export function makePlaceholderMaterials(): UserMaterialRecord[] {
  return [
    {
      id: "placeholder-specimen-a",
      name: "Specimen A (Placeholder — add your own textbook/datasheet values)",
      densityKgM3: null,
      youngsModulusGPa: null,
      yieldStrengthMPa: null,
      provenance: "",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "placeholder-specimen-b",
      name: "Specimen B (Placeholder — add your own textbook/datasheet values)",
      densityKgM3: null,
      youngsModulusGPa: null,
      yieldStrengthMPa: null,
      provenance: "",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "placeholder-specimen-c",
      name: "Specimen C (Placeholder — add your own textbook/datasheet values)",
      densityKgM3: null,
      youngsModulusGPa: null,
      yieldStrengthMPa: null,
      provenance: "",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ];
}

function describeStorageError(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === "QuotaExceededError" || err.code === 22) {
      return "Browser localStorage is full. Delete older saved runs or export your CSV before continuing.";
    }
    if (err.name === "SecurityError" || err.code === 18) {
      return "Browser localStorage access is blocked (private window or site storage permissions). Changes apply only in memory for this tab.";
    }
  }
  return "Could not access browser localStorage. Your data could not be persisted on this device.";
}

const snapshots = new Map<string, string | null>();
function validPoints(points: ExperimentPoint[]) {
  return (
    Array.isArray(points) &&
    new Set(points.map((p) => p.id)).size === points.length &&
    points.every((p) => {
      if (
        !p.id ||
        typeof p.id !== "string" ||
        !["N", "kN"].includes(p.loadUnit) ||
        !["mm2", "m2"].includes(p.areaUnit) ||
        (p.isSynthetic !== undefined && typeof p.isSynthetic !== "boolean")
      )
        return false;
      const model = calculateTensilePoint(
        {
          loadValue: p.loadInput,
          loadUnit: p.loadUnit,
          areaValue: p.areaInput,
          areaUnit: p.areaUnit,
          gaugeLengthMm: p.gaugeLengthMm,
          extensionMm: p.extensionMm,
        },
        p.secantModulusMPa !== null,
      );
      return Object.entries(model).every(
        ([key, value]) =>
          (value === null || Number.isFinite(value)) && p[key as keyof ExperimentPoint] === value,
      );
    })
  );
}

function valid(key: string, data: unknown): boolean {
  try {
    if (key === STORAGE_KEYS.activeWorkbench) {
      const draft = data as { runName: string; points: ExperimentPoint[] };
      return typeof draft.runName === "string" && validPoints(draft.points);
    }
    if (key !== STORAGE_KEYS.materials && key !== STORAGE_KEYS.savedRuns) return true;
    if (!Array.isArray(data) || new Set(data.map((x) => x.id)).size !== data.length) return false;
    return data.every(
      (x) =>
        typeof x.id === "string" &&
        x.id &&
        typeof x.name === "string" &&
        (key === STORAGE_KEYS.materials
          ? typeof x.provenance === "string" &&
            [x.densityKgM3, x.youngsModulusGPa, x.yieldStrengthMPa].every(
              (n) => n === null || (Number.isFinite(n) && n > 0),
            )
          : validPoints(x.points) &&
            x.points.length > 0 &&
            Number.isFinite(Date.parse(x.createdAt)) &&
            Number.isFinite(Date.parse(x.updatedAt)) &&
            x.containsSynthetic === x.points.some((p: ExperimentPoint) => p.isSynthetic)),
    );
  } catch {
    return false;
  }
}

export function readJsonStorage<T>(key: string, defaultFactory: () => T): StorageResult<T> {
  if (typeof window === "undefined") {
    return { ok: true, data: defaultFactory() };
  }
  try {
    const raw = window.localStorage.getItem(key);
    snapshots.set(key, raw);
    if (raw === null) {
      return { ok: true, data: defaultFactory() };
    }
    const parsed = JSON.parse(raw) as T;
    if (!valid(key, parsed))
      return {
        ok: false,
        error: "Stored data is invalid. Original preserved.",
        fallback: defaultFactory(),
      };
    return { ok: true, data: parsed };
  } catch (err) {
    return {
      ok: false,
      error: describeStorageError(err),
      fallback: defaultFactory(),
    };
  }
}

export function writeJsonStorage<T>(
  key: string,
  value: T,
): { ok: true } | { ok: false; error: string } {
  if (typeof window === "undefined") {
    return { ok: false, error: "Storage is only available in the browser." };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (snapshots.has(key) && snapshots.get(key) !== raw)
      return { ok: false, error: "Storage changed in another tab. Export changes and reload." };
    if ((raw !== null && !valid(key, JSON.parse(raw))) || !valid(key, value))
      return { ok: false, error: "Stored data is invalid. Original preserved." };
    const next = JSON.stringify(value);
    if (raw !== next) window.localStorage.setItem(key, next);
    snapshots.set(key, next);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: describeStorageError(err) };
  }
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
