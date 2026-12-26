# specimen-image-scale
[English](README.md)

画像上の長さを、既知の基準長を使ってピクセル（px）とミリメートル（mm）の間で換算する小さな JavaScript ライブラリです。標本写真の計測や画像上の目盛り表示に利用できます。外部の実行時依存、通信、画像処理はありません。

## インストール

GitHub の v0.1.0 を利用プロジェクトでインストールします。

```sh
npm install https://github.com/mush-dot-com/specimen-image-scale/archive/refs/tags/v0.1.0.tar.gz
```

ESM の利用例：

```js
import { calibrate, toMm, toPx } from 'specimen-image-scale';

const scale = calibrate(400, 20);
console.log(toMm(150, scale)); // 7.5
console.log(toPx(7.5, scale));  // 150
```

例：基準線 400 px の長さが 20 mm と分かっているとき、150 px の対象長は同一平面・等方縮尺を仮定すると 7.5 mm です。

## API

| API | 入力 | 結果 |
|---|---|---|
| `calibrate(px, mm)` | どちらも有限かつ正の number | `{ mmPerPx, pxPerMm }` |
| `toMm(px, scale)` | 有限かつ非負の画素長、calibrate の戻り値 | ミリメートル |
| `toPx(mm, scale)` | 有限かつ非負の長さ、calibrate の戻り値 | ピクセル |

TypeScript 型宣言を同梱。引数の型違いや不足で TypeError、不正範囲や非ゼロ値の表現不能（オーバーフロー／アンダーフロー）で RangeError。ゼロ測定値は許可し、-0 は 0 になります。縮尺オブジェクトは生成後に変更せず、独自構築せず、calibrate の戻り値を使用してください。両比率の積と1の差の絶対値が1e-12を超えると RangeError になります。表示用の丸めは行いませんが、浮動小数点誤差は発生します。

## ブラウザ

ESM をサポートするブラウザで、バンドラーまたはインポートマップにより依存名を解決してください。CDN は不要です。配布されたファイルをローカルWebサーバーに置く場合の例（パスは配置に合わせて変更）：

```html
<script type="importmap">
{"imports":{"specimen-image-scale":"./vendor/specimen-image-scale/src/index.js"}}
</script>
<script type="module">
  import { calibrate, toMm } from 'specimen-image-scale';
  console.log(toMm(150, calibrate(400, 20)));
</script>
```

Node.js ESM、TypeScript strict、Chrome の ESM で確認した範囲は換算計算だけです。対応保証の最小環境バージョンは未確定です。

## 注意点・対応外

* 画像内の基準と対象が同じ平面にあり、縦横で縮尺が同じことが前提です。画像の拡大・縮小後は、基準と測定長の両方を同じ画素座標系に換算してください。
* 写真の傾き、遠近法、レンズ歪み、被写体の高さ・厚み、自動基準尺検出、画像読込は扱いません。
* 合成入力での計算結果は実写の物理精度を保証しません。別の既知長で実測してください。
* 自動計測ツールではなく、既知の数値を換算するライブラリです。

## 開発

リポジトリのルートで `npm test` と `node examples/basic.mjs` を実行します。ビルドは不要です。

## ライセンス

[MIT](LICENSE)
