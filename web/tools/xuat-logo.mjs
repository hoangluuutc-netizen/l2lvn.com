// Xuất các phiên bản web từ logo gốc 2Dragon. Chạy từ thư mục web/.
import sharp from 'sharp';
import fs from 'node:fs';
fs.mkdirSync('public', { recursive: true });
const icon='../logo/xuat/2dragon-bieu-tuong-nen-trong-suot.png';
const square='../logo/xuat/2dragon-logo-vuong-1200.png';
await sharp(icon).resize(160,160).webp({quality:90}).toFile('public/logo-160.webp');
await sharp(icon).resize(32,32).png().toFile('public/favicon-32.png');
await sharp(icon).resize(192,192).png().toFile('public/icon-192.png');
await sharp(icon).resize(180,180).flatten({background:'#F6EEDC'}).png().toFile('public/apple-touch-icon.png');
await sharp(square).resize(512,512).png({compressionLevel:9}).toFile('public/logo-512.png');
console.log('Đã xuất logo-160.webp, favicon-32.png, icon-192.png, apple-touch-icon.png, logo-512.png.');
