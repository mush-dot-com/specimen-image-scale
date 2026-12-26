# specimen-image-scale
[日本語](README.ja.md)

A small JavaScript library for converting lengths between pixels (px) and millimetres (mm) using a known reference length. Useful for specimen photography measurements and image scale bars. It does not load images, contact a network, or require external runtime dependencies.

## Installation

Install v0.1.0 from GitHub in your project.

```sh
npm install https://github.com/mush-dot-com/specimen-image-scale/archive/refs/tags/v0.1.0.tar.gz
```

ESM example:

```js
import { calibrate, toMm, toPx } from 'specimen-image-scale';

const scale = calibrate(400, 20);
console.log(toMm(150, scale)); // 7.5
console.log(toPx(7.5, scale));  // 150
```

A 20 mm reference spanning 400 px implies a 150 px target is 7.5 mm, assuming an isotropic scale on the same plane.

## API

| API | Input | Result |
|---|---|---|
| `calibrate(px, mm)` | Two finite positive numbers | `{ mmPerPx, pxPerMm }` |
| `toMm(px, scale)` | Finite non-negative pixel length, result of calibrate | Millimetres |
| `toPx(mm, scale)` | Finite non-negative millimetre length, result of calibrate | Pixels |

TypeScript declarations are included. Missing arguments and incorrect types throw TypeError. Invalid ranges and unrepresentable nonzero values (overflow or underflow) throw RangeError. Zero measurements are allowed; negative zero becomes zero. Use a calibration returned by calibrate without modifying or constructing it manually; conversion throws RangeError if the absolute difference between the ratio product and 1 exceeds 1e-12. Results are not rounded for display, but floating-point error is possible.

## Browser

Resolve the ESM package with a bundler or browser import map; no CDN is required. Example with a locally hosted copy of the distributed files:

```html
<script type="importmap">
{"imports":{"specimen-image-scale":"./vendor/specimen-image-scale/src/index.js"}}
</script>
<script type="module">
  import { calibrate, toMm } from 'specimen-image-scale';
  console.log(toMm(150, calibrate(400, 20)));
</script>
```

The numerical conversion has been tested in Node.js ESM, TypeScript strict mode and Chrome ESM. Minimum supported versions have not been established.

## Assumptions and limitations

* The reference and target must lie on the same plane, with identical horizontal and vertical scale. If an image is resized, the reference and target lengths must use the same pixel coordinate system.
* Perspective, camera tilt, lens distortion, subject height or thickness, automatic reference detection and image loading are outside the scope.
* Synthetic numerical tests do not guarantee accuracy in photographs. Validate against an independent known physical length.
* This is a numeric conversion library, not an automated image measurement tool.

## Development

Run `npm test` and `node examples/basic.mjs` from the repository root. No build step is required.

## License

[MIT](LICENSE)
