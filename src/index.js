// Units travel with the scale so callers do not need to remember which ratio to invert.
function checkLength(value, name, allowZero = false) {
  if (typeof value !== "number") throw new TypeError(`${name} must be a number`);
  if (!Number.isFinite(value) || (allowZero ? value < 0 : value <= 0)) {
    throw new RangeError(`${name} must be finite and ${allowZero ? "non-negative" : "positive"}`);
  }
}

const MAX_RECIPROCAL_REL_ERROR = 1e-12;

function checkScale(scale) {
  if (scale === null || typeof scale !== "object" || Array.isArray(scale)) {
    throw new TypeError("scale must be a calibration object");
  }
  const { mmPerPx, pxPerMm } = scale;
  checkLength(mmPerPx, "mmPerPx");
  checkLength(pxPerMm, "pxPerMm");
  const product = mmPerPx * pxPerMm;
  if (!Number.isFinite(product) || Math.abs(product - 1) > MAX_RECIPROCAL_REL_ERROR) {
    throw new RangeError("scale mmPerPx and pxPerMm must be reciprocals");
  }
  return { mmPerPx, pxPerMm };
}

/** Calibrate one isotropic scale from two lengths of the same reference. */
export function calibrate(px, mm) {
  checkLength(px, "reference px");
  checkLength(mm, "reference mm");
  const mmPerPx = mm / px;
  const pxPerMm = px / mm;
  // Finite inputs can still produce an infinite ratio or underflow to zero.
  checkLength(mmPerPx, "mmPerPx");
  checkLength(pxPerMm, "pxPerMm");
  return { mmPerPx, pxPerMm };
}

/** Convert a pixel length in the same image plane. Do not round for display here. */
export function toMm(px, scale) {
  checkLength(px, "measurement px", true);
  const { mmPerPx } = checkScale(scale);
  if (px === 0) return 0;
  const mm = px * mmPerPx;
  checkLength(mm, "result mm");
  return mm;
}

/** Inverse conversion from millimetres to pixels in the same image plane. */
export function toPx(mm, scale) {
  checkLength(mm, "measurement mm", true);
  const { pxPerMm } = checkScale(scale);
  if (mm === 0) return 0;
  const px = mm * pxPerMm;
  checkLength(px, "result px");
  return px;
}
