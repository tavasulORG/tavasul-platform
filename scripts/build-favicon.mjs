/**
 * Builds the browser icons from the emblem of the association's logo.
 *
 *   node scripts/build-favicon.mjs [path/to/logo.jpg]
 *
 * The logo is a wide wordmark; the emblem (the cyan leaf mark) is its first block of colour.
 * The script cuts that block out, turns the white paper around and inside it transparent,
 * and writes:
 *   public/favicon.ico      16, 32 and 48 px (PNG frames)
 *   public/icon.png         192 px, transparent
 *   public/apple-icon.png   180 px on white (iOS does not keep transparency)
 * app/layout.tsx points the page metadata at these files. Run it again after replacing the logo.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(process.argv[2] ?? path.join(root, "public", "images", "logo.jpg"));
const outDir = path.join(root, "public");

const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const at = (x, y) => (y * width + x) * channels;

/** A pixel of the emblem's solid colour: clearly blue-green, far from white and from the grey wordmark. */
const isInk = (x, y) => {
  const i = at(x, y);
  return data[i + 2] > 150 && data[i + 1] > 120 && data[i] < 120 && data[i + 2] - data[i] > 80;
};

// The emblem is the first run of columns that hold ink; a gap of blank columns ends it.
const inkPerColumn = Array.from({ length: width }, (_, x) => {
  let count = 0;
  for (let y = 0; y < height; y++) if (isInk(x, y)) count++;
  return count;
});
const left = inkPerColumn.findIndex((count) => count > 0);
if (left < 0) throw new Error(`No emblem colour found in ${source}`);
let right = left;
for (let x = left; x < width; x++) {
  if (inkPerColumn[x] > 0) right = x;
  else if (x - right > 12) break;
}
let top = height;
let bottom = 0;
let sum = [0, 0, 0];
let inkPixels = 0;
for (let y = 0; y < height; y++) {
  for (let x = left; x <= right; x++) {
    if (!isInk(x, y)) continue;
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    const i = at(x, y);
    sum = [sum[0] + data[i], sum[1] + data[i + 1], sum[2] + data[i + 2]];
    inkPixels++;
  }
}
const ink = sum.map((channel) => Math.round(channel / inkPixels));

// One flat colour with the coverage as alpha: every edge pixel is a mix of ink and white paper, so
// how far its red channel sits from white says how much ink it holds. The small margins at both
// ends drop the JPEG noise in the flat areas.
const emblemWidth = right - left + 1;
const emblemHeight = bottom - top + 1;
const rgba = Buffer.alloc(emblemWidth * emblemHeight * 4);
const span = 255 - ink[0];
for (let y = 0; y < emblemHeight; y++) {
  for (let x = 0; x < emblemWidth; x++) {
    const red = data[at(left + x, top + y)];
    const coverage = Math.min(1, Math.max(0, (255 - red - span * 0.06) / (span * 0.86)));
    const o = (y * emblemWidth + x) * 4;
    rgba[o] = ink[0];
    rgba[o + 1] = ink[1];
    rgba[o + 2] = ink[2];
    rgba[o + 3] = Math.round(coverage * 255);
  }
}
const emblem = sharp(rgba, { raw: { width: emblemWidth, height: emblemHeight, channels: 4 } });

/** The emblem centred on a square canvas; `margin` is the empty share on each side. */
async function square(size, margin, background) {
  const box = Math.round(size * (1 - margin * 2));
  const mark = await emblem.clone().resize(box, box, { fit: "inside", kernel: "lanczos3" }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: mark, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const white = { r: 255, g: 255, b: 255, alpha: 1 };

/** An .ico file whose frames are PNGs (every current browser reads them). */
function ico(frames) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  let offset = 6 + frames.length * 16;
  const entries = frames.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...frames.map((frame) => frame.png)]);
}

const frames = [];
for (const size of [16, 32, 48]) frames.push({ size, png: await square(size, 0.02, clear) });

await writeFile(path.join(outDir, "favicon.ico"), ico(frames));
await writeFile(path.join(outDir, "icon.png"), await square(192, 0.04, clear));
await writeFile(path.join(outDir, "apple-icon.png"), await square(180, 0.14, white));

console.log(`emblem ${emblemWidth}x${emblemHeight} at (${left},${top}), colour rgb(${ink.join(", ")})`);
console.log("wrote public/favicon.ico, public/icon.png, public/apple-icon.png");
