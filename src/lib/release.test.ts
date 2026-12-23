import { expect, test, vi } from "vitest";
import {
  buildExperimentCsv,
  buildSyntheticDataset,
  calculateTensilePoint,
  validateTensileInputs,
  parseFiniteNumber,
  convertLength,
  convertStress,
  convertForce,
} from "./engineering";
import { STORAGE_KEYS, readJsonStorage, writeJsonStorage } from "./storage";

test("reference quantities and bounds", () => {
  const input = {
    loadValue: 6.5,
    loadUnit: "kN",
    areaValue: 0.00005,
    areaUnit: "m2",
    gaugeLengthMm: 50,
    extensionMm: 0.08,
  } as const;
  expect(calculateTensilePoint(input, true)).toMatchObject({
    stressMPa: 130,
    strain: 0.0016,
    strainPercent: 0.16,
    secantModulusGPa: 81.25,
  });
  expect(calculateTensilePoint({ ...input, extensionMm: 0 }, true).secantModulusMPa).toBeNull();
  expect(convertLength(1, "in").mm).toBe(25.4);
  expect(convertStress(1, "psi").Pa).toBeCloseTo(6894.757293, 5);
  expect(convertForce(1, "lbf").N).toBeCloseTo(4.44822161526, 10);
  expect(parseFiniteNumber("0,08")).toBe(0.08);
  for (const bad of ["", "0xff", "1e-999", "Infinity", "1,000.00"])
    expect(parseFiniteNumber(bad)).toBeNull();
  for (const load of ["-2", "1e308", "NaN"])
    expect(
      validateTensileInputs({
        load,
        loadUnit: "kN",
        area: "50",
        areaUnit: "mm2",
        gaugeLength: "50",
        extension: "1",
      }).ok,
    ).toBe(false);
});

test("CSV preserves provenance and treats a formula-like name as text", () => {
  const csv = buildExperimentCsv(" =1+1", buildSyntheticDataset(true));
  expect(csv).toContain("' =1+1");
  expect(csv).toContain("synthetic_demo_not_measured");
});

test("invalid or changed local records survive writes", () => {
  let raw = "[]";
  const key = STORAGE_KEYS.savedRuns;
  vi.stubGlobal("window", {
    localStorage: {
      getItem: () => raw,
      setItem: (_: string, v: string) => {
        raw = v;
      },
    },
  });
  try {
    expect(readJsonStorage(key, () => []).ok).toBe(true);
    raw = "[ ]";
    expect(writeJsonStorage(key, []).ok).toBe(false);
    for (const damaged of ["{", "null", "[{}]"]) {
      raw = damaged;
      expect(readJsonStorage(key, () => []).ok).toBe(false);
      expect(writeJsonStorage(key, []).ok).toBe(false);
      expect(raw).toBe(damaged);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
