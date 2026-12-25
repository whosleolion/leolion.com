// a QR code as a picture. The encoder is qrcode-generator by Kazuhiko Arase (MIT), kept as it came.
import qr from './qrcode.js';
export const code = t => { const q = qr(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`; return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; };
