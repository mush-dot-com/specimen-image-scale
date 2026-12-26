import { test } from "node:test";
import assert from "node:assert/strict";
import { calibrate, toMm, toPx } from 'specimen-image-scale';

test("400 px reference is 20 mm; 150 measured px is 7.5 mm", () => {
  const scale = calibrate(400, 20);
  assert.deepEqual(scale, { mmPerPx: 0.05, pxPerMm: 20 });
  assert.equal(toMm(150, scale), 7.5);
});

test("a different synthetic reference supports fractional lengths", () => {
  const scale = calibrate(2.5, 10);
  assert.equal(toMm(1.25, scale), 5);
});

test("no display rounding at either step", () => {
  const scale = calibrate(3, 1);
  assert.equal(scale.mmPerPx, 1 / 3);
  assert.equal(toMm(0.5, scale), 1 / 6);
});

test("a zero-length target is valid; negative zero normalizes to zero", () => {
  const scale = calibrate(10, 1);
  assert.equal(toMm(0, scale), 0);
  assert.equal(toMm(-0, scale), 0);
});

test("missing arguments are wrong types, not synthetic zero lengths", () => {
  assert.throws(() => calibrate(), TypeError);
  assert.throws(() => calibrate(100), TypeError);
  assert.throws(() => toMm(), TypeError);
  assert.throws(() => toMm(0), TypeError);
});

test("numeric strings, null, booleans and bigint are not coerced", () => {
  for (const bad of ["2", null, true, 10n]) {
    assert.throws(() => calibrate(bad, 1), TypeError);
    assert.throws(() => calibrate(1, bad), TypeError);
    assert.throws(() => toMm(bad, calibrate(1, 1)), TypeError);
  }
});

test("reference must be finite and strictly positive in each unit", () => {
  for (const bad of [0, -0, -1, Infinity, -Infinity, NaN]) {
    assert.throws(() => calibrate(bad, 20), RangeError);
    assert.throws(() => calibrate(400, bad), RangeError);
  }
});

test("reject negative or non-finite measurements", () => {
  const scale = calibrate(400, 20);
  for (const bad of [-1, Infinity, -Infinity, NaN]) {
    assert.throws(() => toMm(bad, scale), RangeError);
  }
});

test("reject malformed scale even for a zero measurement", () => {
  for (const bad of [undefined, null, [], 0.05, {}, { mmPerPx: 0.05 }, { mmPerPx: "0.05", pxPerMm: 20 }]) {
    assert.throws(() => toMm(0, bad), TypeError);
  }
  for (const bad of [{ mmPerPx: 0, pxPerMm: 1 }, { mmPerPx: 1, pxPerMm: Infinity }]) {
    assert.throws(() => toMm(0, bad), RangeError);
  }
});

test("no mutation or shared output objects; frozen calibration works", () => {
  const scale = Object.freeze(calibrate(400, 20));
  assert.equal(toMm(150, scale), toMm(150, scale));
  assert.deepEqual(scale, { mmPerPx: 0.05, pxPerMm: 20 });
  const next = calibrate(400, 20);
  assert.deepEqual(next, scale);
  assert.notStrictEqual(next, scale);
});

test("unrepresentable ratios or non-zero results raise RangeError", () => {
  assert.throws(() => calibrate(Number.MIN_VALUE, 1), RangeError);
  assert.throws(() => calibrate(1, Number.MIN_VALUE), RangeError);
  assert.throws(() => toMm(Number.MAX_VALUE, calibrate(1, 2)), RangeError);
  assert.throws(() => toMm(Number.MIN_VALUE, calibrate(2, 1)), RangeError);
});

test("toPx exact, fractional, zero, and -0 normalization", () => {
  const scale = calibrate(400, 20);
  assert.equal(toPx(7.5, scale), 150);
  const frac = calibrate(2.5, 10);
  assert.equal(toPx(5, frac), 1.25);
  assert.equal(Object.is(toPx(0, scale), 0), true);
  assert.equal(Object.is(toPx(-0, scale), 0), true);
});

test("toPx validates types, bounds, malformed scale, and overflow/underflow", () => {
  const scale = calibrate(400, 20);
  assert.throws(() => toPx(), TypeError);
  assert.throws(() => toPx(0), TypeError);
  for (const bad of ["2", null, true, 10n]) {
    assert.throws(() => toPx(bad, scale), TypeError);
  }
  for (const bad of [-1, Infinity, -Infinity, NaN]) {
    assert.throws(() => toPx(bad, scale), RangeError);
  }
  for (const bad of [undefined, null, [], 20, {}, { mmPerPx: 0.05 }, { mmPerPx: 0.05, pxPerMm: "20" }]) {
    assert.throws(() => toPx(0, bad), TypeError);
  }
  for (const bad of [{ mmPerPx: 0, pxPerMm: 1 }, { mmPerPx: 1, pxPerMm: Infinity }]) {
    assert.throws(() => toPx(0, bad), RangeError);
  }
  assert.throws(() => toPx(Number.MAX_VALUE, calibrate(2, 1)), RangeError);
  assert.throws(() => toPx(Number.MIN_VALUE, calibrate(1, 2)), RangeError);
});

test("roundtrip error tolerances across exact, repeating, and extreme ratios", () => {
  const cases = [
    [400, 20, 150],
    [3, 1, 7],
    [7, 3, 19.5],
    [137, 11, 250],
    [1e6, 1, 42000],
    [1, 1e6, 0.25],
  ];
  for (const [refPx, refMm, px] of cases) {
    const scale = calibrate(refPx, refMm);
    const mm = toMm(px, scale);
    const backPx = toPx(mm, scale);
    const relPxErr = Math.abs(backPx - px) / px;
    assert.ok(relPxErr <= 1e-12, `px roundtrip rel err ${relPxErr} for ${refPx}:${refMm}`);
    const backMm = toMm(backPx, scale);
    const relMmErr = Math.abs(backMm - mm) / mm;
    assert.ok(relMmErr <= 1e-12, `mm roundtrip rel err ${relMmErr} for ${refPx}:${refMm}`);
  }
});

test("independent synthetic ruler ticks keep absolute and relative error <= 1e-12", () => {
  const refs = [
    { px: 400, mm: 20 },
    { px: 337, mm: 17.5 },
  ];
  const targetsMm = [2.5, 12.3, 48.75, 120];
  for (const ref of refs) {
    const scale = calibrate(ref.px, ref.mm);
    for (const trueMm of targetsMm) {
      const syntheticPx = (trueMm / ref.mm) * ref.px;
      const measuredMm = toMm(syntheticPx, scale);
      const absErr = Math.abs(measuredMm - trueMm);
      const relErr = absErr / trueMm;
      assert.ok(relErr <= 1e-12, `relErr=${relErr} absErr=${absErr}`);
    }
  }
});

test("reject inconsistent caller-created scale objects with RangeError", () => {
  const bad = { mmPerPx: 1, pxPerMm: 5 };
  assert.throws(() => toMm(10, bad), RangeError);
  assert.throws(() => toPx(10, bad), RangeError);
  assert.throws(() => toMm(0, bad), RangeError);
  assert.throws(() => toPx(0, bad), RangeError);

  for (const s of [
    { mmPerPx: 0.05, pxPerMm: 20.001 },
    { mmPerPx: 1e300, pxPerMm: 1e300 },
    { mmPerPx: 1e-300, pxPerMm: 1e-300 },
  ]) {
    assert.throws(() => toMm(10, s), RangeError);
    assert.throws(() => toPx(10, s), RangeError);
  }
});

test("valid repeating, extreme finite, and frozen calibrated scales pass consistency check", () => {
  for (const [px, mm] of [
    [400, 20],
    [3, 1],
    [7, 3],
    [49, 1],
    [1e300, 1],
    [1, 1e300],
    [Number.MAX_VALUE, 1],
    [1, Number.MAX_VALUE],
    [1e-300, 1],
    [1, 1e-300],
  ]) {
    const scale = Object.freeze(calibrate(px, mm));
    assert.equal(toMm(0, scale), 0);
    assert.equal(toPx(0, scale), 0);
  }
  const rep = Object.freeze(calibrate(49, 1));
  const roundtrip = toPx(toMm(49, rep), rep);
  assert.ok(Math.abs(roundtrip - 49) / 49 <= 1e-12);
});
