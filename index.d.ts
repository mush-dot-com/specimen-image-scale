/** Both ratios describe the same plane and isotropic image scale. */
export interface Scale {
  readonly mmPerPx: number;
  readonly pxPerMm: number;
}

/** @throws TypeError for non-numbers; RangeError for invalid or unrepresentable lengths. */
export declare function calibrate(px: number, mm: number): Scale;

/** Use the Scale returned by calibrate. Non-negative pixel lengths only. Throws RangeError for inconsistent ratios. */
export declare function toMm(px: number, scale: Scale): number;

/** Inverse conversion using the Scale returned by calibrate. Non-negative mm lengths only. Throws RangeError for inconsistent ratios. */
export declare function toPx(mm: number, scale: Scale): number;
