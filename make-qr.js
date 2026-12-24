const QRCode = require('qrcode');
const url = process.argv[2] || 'https://example.com';
QRCode.toFile('qr.png', url, { width: 600, margin: 2, color: { dark: '#8b1a3a', light: '#fff7f9' } }, (err) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('QR saved to qr.png for', url);
});
