/**
 * Regenera todos los iconos desde la imagen fuente `src/assets/icono.png`
 * (cuadrada, ≥ 512 px): `npm run iconos`.
 *
 * El fondo blanco fuera del círculo se vuelve transparente, para que el icono
 * no se vea como un cuadrado blanco en pestañas oscuras. El icono de iOS
 * (apple-touch-icon) conserva el fondo blanco porque iOS no admite transparencia.
 */
import fs from 'node:fs';
import sharp from 'sharp';

const SRC = 'src/assets/icono.png';
const meta = await sharp(SRC).metadata();
const size = Math.min(meta.width, meta.height);
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
const round = await sharp(SRC).resize(size, size).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();

const png = (n, src = round) => sharp(src).resize(n, n, { kernel: 'lanczos3' }).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toBuffer();

fs.writeFileSync('public/favicon-32.png', await png(32));
fs.writeFileSync('public/icon-192.png', await png(192));
fs.writeFileSync('public/icon-512.png', await png(512));
fs.writeFileSync(
  'public/apple-touch-icon.png',
  await sharp(SRC).resize(180, 180, { kernel: 'lanczos3' }).flatten({ background: '#ffffff' }).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toBuffer(),
);

// favicon.ico con PNG embebidos de 16, 32 y 48 px
const sizes = [16, 32, 48];
const imgs = await Promise.all(sizes.map((n) => png(n)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((n, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(n, e); header.writeUInt8(n, e + 1); header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(imgs[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += imgs[i].length;
});
fs.writeFileSync('public/favicon.ico', Buffer.concat([header, ...imgs]));
console.log('Iconos generados desde', SRC);
