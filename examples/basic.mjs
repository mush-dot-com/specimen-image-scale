import { calibrate, toMm, toPx } from 'specimen-image-scale';

// Synthetic measurements; no image, file, browser, or network access.
const scale = calibrate(400, 20);
const measuredMm = toMm(150, scale);
const roundtripPx = toPx(measuredMm, scale);
console.log(JSON.stringify({ scale, measuredMm, roundtripPx }));
