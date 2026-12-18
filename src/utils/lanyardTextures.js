/**
 * Offscreen canvas texture generator for the 3D React Bits <Lanyard /> badge.
 * Produces crisp 1024x1440 front/back ID cards (compositing the user's real portrait)
 * and a repeating woven lanyard band texture.
 */

function loadImg(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function buildFrontCardTexture({
  photoSrc = '/images/profile.jpg',
  userName = 'NUR MUHAMMAD IQBAL YUSANTA, S.Pd.',
  monoMode = true,
}) {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Card base
  ctx.fillStyle = '#f8f8f6';
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid dots
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let gx = 48; gx < W; gx += 48) {
    for (let gy = 48; gy < H; gy += 48) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Outer frame
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  // Header metadata row (leaving breathing room for top metal clamp)
  ctx.fillStyle = '#18181b';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('ID • S.PD. INFORMATIKA', 72, 136);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#52525b';
  ctx.fillText('UMS // 2026', W - 72, 136);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(24,24,27,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 164);
  ctx.lineTo(W - 72, 164);
  ctx.stroke();

  // Portrait window
  const px = 72;
  const py = 198;
  const pw = W - 144;
  const ph = 840;

  ctx.save();
  drawRoundedRect(ctx, px, py, pw, ph, 26);
  ctx.clip();

  ctx.fillStyle = '#18181b';
  ctx.fillRect(px, py, pw, ph);

  const img = await loadImg(photoSrc);
  if (img) {
    // Cover-crop centering face cleanly slightly above geometric center
    const targetRatio = pw / ph;
    const imgRatio = img.width / img.height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imgRatio > targetRatio) {
      sw = img.height * targetRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / targetRatio;
      sy = Math.max(0, (img.height - sh) * 0.25);
    }

    ctx.filter = monoMode ? 'grayscale(100%) contrast(116%) brightness(99%)' : 'contrast(104%)';
    ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
    ctx.filter = 'none';

    // Subtle dark gradient vignette at bottom of portrait
    const grad = ctx.createLinearGradient(0, py + ph - 180, 0, py + ph);
    grad.addColorStop(0, 'rgba(9,9,11,0)');
    grad.addColorStop(1, 'rgba(9,9,11,0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(px, py + ph - 180, pw, 180);
  }
  ctx.restore();

  // Portrait inner border + badge tag
  ctx.strokeStyle = 'rgba(24,24,27,0.28)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, px, py, pw, ph, 26);
  ctx.stroke();

  ctx.fillStyle = 'rgba(9,9,11,0.78)';
  drawRoundedRect(ctx, px + 24, py + ph - 66, 232, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(monoMode ? 'MONO EDITION' : 'COLOR EDITION', px + 46, py + ph - 39);

  // Name & Role typography
  const cleanName = userName.replace(/,?\s*S\.Pd\.?/i, '').trim() || 'NUR MUHAMMAD IQBAL YUSANTA';
  ctx.fillStyle = '#09090b';
  ctx.font = '800 42px "Space Grotesk", sans-serif';
  // Split neatly into 2 lines if long
  const words = cleanName.split(' ');
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(' ');
  const line2 = `${words.slice(mid).join(' ')}, S.Pd.`;

  ctx.fillText(line1, 72, 1112);
  ctx.fillText(line2, 72, 1166);

  ctx.fillStyle = '#52525b';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PENDIDIK INFORMATIKA • WEB, AI & IOT DEVELOPER', 72, 1218);

  // Bottom verification bar & minimal barcode
  ctx.strokeStyle = 'rgba(24,24,27,0.16)';
  ctx.beginPath();
  ctx.moveTo(72, 1258);
  ctx.lineTo(W - 72, 1258);
  ctx.stroke();

  ctx.fillStyle = '#18181b';
  const bars = [6, 3, 8, 2, 5, 3, 9, 4, 2, 6, 3, 7, 2, 5, 4, 8, 3, 6];
  let bx = 72;
  bars.forEach((w, idx) => {
    if (idx % 2 === 0) ctx.fillRect(bx, 1286, w * 3.5, 62);
    bx += w * 3.5 + 5;
  });

  ctx.textAlign = 'right';
  ctx.fillStyle = '#18181b';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('PASS // 2026', W - 72, 1316);
  ctx.fillStyle = '#71717a';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('KLIK KARTU UNTUK BALIK', W - 72, 1348);

  return canvas.toDataURL('image/png');
}

export function buildBackCardTexture({ userName = 'NUR MUHAMMAD IQBAL YUSANTA, S.Pd.' } = {}) {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#101012';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  // Giant monogram
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 188px "Space Grotesk", sans-serif';
  ctx.fillText('NMIY.', 72, 340);

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('PORTFOLIO MONOKROM INTERAKTIF', 76, 396);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 460);
  ctx.lineTo(W - 72, 460);
  ctx.stroke();

  const specs = [
    ['PEMEGANG', userName],
    ['ALUMNI', 'Universitas Muhammadiyah Surakarta'],
    ['FOKUS UTAMA', 'EdTech, Web, AI Agent, IoT & Game Dev'],
    ['KREDENSIAL', 'SEAMEO Batch 11 • Dicoding SOLID • Cisco'],
  ];

  let y = 550;
  specs.forEach(([k, v]) => {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(k, 76, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(v, 76, y + 40);
    y += 126;
  });

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  drawRoundedRect(ctx, 72, 1210, W - 144, 140, 22);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('SCAN / KLIK UNTUK KEMBALI KE DEPAN', 110, 1290);

  return canvas.toDataURL('image/png');
}

export function buildStrapTexture() {
  const W = 256;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, W, H);

  // Subtle side border lines
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(14, 0, 3, H);
  ctx.fillRect(W - 17, 0, 3, H);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4f4f5';
  ctx.font = '800 38px "Space Grotesk", sans-serif';
  ctx.fillText('NMIY.  •  S.PD. INFORMATIKA  •  ', 0, 0);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
