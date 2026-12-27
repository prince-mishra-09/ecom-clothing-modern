import * as THREE from 'three';

export interface ArtworkSpec {
  headline: string;
  subline?: string;
  tag?: string;
  accentColor?: string;
  inkColor?: string;
  motif?: 'orbit' | 'butterfly' | 'stripe' | 'badge' | 'minimal' | 'heart' | 'car' | 'star' | 'wave';
}

const textureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates a crisp, transparent, streetwear-grade CanvasTexture graphic
 * matching each specific WYBE product name, aesthetic, and colorway.
 * Cached by key so navigating across pages reuses GPU textures cleanly.
 */
export function getGarmentArtworkTexture(key: string, spec: ArtworkSpec): THREE.CanvasTexture {
  const cacheKey = `${key}:${spec.headline}:${spec.accentColor}:${spec.inkColor}:${spec.motif}`;
  const existing = textureCache.get(cacheKey);
  if (existing) return existing;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const ink = spec.inkColor || '#F5F2EB';
    const accent = spec.accentColor || '#C8F169';

    if (spec.motif === 'stripe') {
      // Opaque woven cotton base + crisp editorial vertical streetwear stripes
      ctx.fillStyle = '#1E2C45';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = accent;
      for (let x = 20; x < size; x += 48) {
        ctx.fillRect(x, 0, 10, size);
      }
      ctx.globalAlpha = 0.4;
      for (let x = 44; x < size; x += 48) {
        ctx.fillRect(x, 0, 4, size);
      }
      ctx.globalAlpha = 1;
    } else if (spec.motif === 'orbit') {
      // High-fashion cosmic Universe / Hoodie design graphic
      ctx.save();
      ctx.translate(size / 2, size * 0.44);

      // Outer dashed orbital ring
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 155, 58, -0.28, 0, Math.PI * 2);
      ctx.stroke();

      // Solid inner orbit ring
      ctx.setLineDash([]);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 122, 122, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Diagonal sleek cross star
      ctx.fillStyle = accent;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 54 : 16;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Small orbital satellites
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(146, -34, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-132, 30, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Bottom graphic text
      ctx.fillStyle = ink;
      ctx.font = '800 54px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.headline, size / 2, size * 0.8);
      if (spec.subline) {
        ctx.fillStyle = accent;
        ctx.font = '700 20px "Inter", sans-serif';
        ctx.fillText(spec.subline, size / 2, size * 0.88);
      }
    } else if (spec.motif === 'butterfly') {
      ctx.save();
      ctx.translate(size / 2, size * 0.44);
      // Stylized geometric cyber-butterfly wings
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 6;
      // Left upper wing
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-90, -110, -165, -40, -110, 28);
      ctx.bezierCurveTo(-75, 55, -20, 25, 0, 12);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      // Right upper wing
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(90, -110, 165, -40, 110, 28);
      ctx.bezierCurveTo(75, 55, 20, 25, 0, 12);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      // Lower wings
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-65, 20, -90, 95, -35, 105);
      ctx.bezierCurveTo(-12, 108, -4, 65, 0, 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(65, 20, 90, 95, 35, 105);
      ctx.bezierCurveTo(12, 108, 4, 65, 0, 40);
      ctx.stroke();
      // Body
      ctx.fillStyle = ink;
      ctx.fillRect(-5, -35, 10, 95);
      ctx.restore();

      ctx.fillStyle = ink;
      ctx.font = '800 50px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.headline, size / 2, size * 0.8);
    } else if (spec.motif === 'heart') {
      ctx.save();
      ctx.translate(size / 2, size * 0.42);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, 58);
      ctx.bezierCurveTo(-110, -25, -115, -105, -52, -105);
      ctx.bezierCurveTo(-20, -105, 0, -76, 0, -56);
      ctx.bezierCurveTo(0, -76, 20, -105, 52, -105);
      ctx.bezierCurveTo(115, -105, 110, -25, 0, 58);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = ink;
      ctx.font = '800 52px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.headline, size / 2, size * 0.78);
      if (spec.subline) {
        ctx.fillStyle = accent;
        ctx.font = '700 20px "Inter", sans-serif';
        ctx.fillText(spec.subline, size / 2, size * 0.86);
      }
    } else if (spec.motif === 'car') {
      ctx.save();
      ctx.translate(size / 2, size * 0.42);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      // Sleek minimalist sports coupe silhouette linework
      ctx.beginPath();
      ctx.moveTo(-165, 36);
      ctx.lineTo(-148, 2);
      ctx.quadraticCurveTo(-90, -54, -18, -58);
      ctx.quadraticCurveTo(60, -58, 112, -10);
      ctx.lineTo(168, 8);
      ctx.lineTo(162, 36);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(-96, 38, 22, 0, Math.PI * 2);
      ctx.arc(98, 38, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = ink;
      ctx.font = '800 58px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.headline, size / 2, size * 0.76);
      if (spec.subline) {
        ctx.fillStyle = accent;
        ctx.font = '700 22px "Inter", sans-serif';
        ctx.fillText(spec.subline, size / 2, size * 0.85);
      }
    } else if (spec.motif === 'badge') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(66, 130, 380, 240);
      ctx.fillStyle = accent;
      ctx.fillRect(66, 130, 380, 48);

      ctx.fillStyle = '#111111';
      ctx.font = '800 24px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.tag || 'WYBE STUDIO DROP', size / 2, 163);

      ctx.fillStyle = ink;
      ctx.font = '800 66px "Space Grotesk", sans-serif';
      ctx.fillText(spec.headline, size / 2, 266);

      if (spec.subline) {
        ctx.fillStyle = accent;
        ctx.font = '700 22px "Inter", sans-serif';
        ctx.fillText(spec.subline, size / 2, 326);
      }
    } else {
      // Bold minimalist streetwear typography (default for T-shirt text!)
      if (spec.tag) {
        ctx.fillStyle = accent;
        ctx.font = '700 22px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(spec.tag, size / 2, 152);
      }

      const lines = spec.headline.split('\n');
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      const fontSize = lines.length >= 2 ? 78 : spec.headline.length > 9 ? 54 : 84;
      ctx.font = `800 ${fontSize}px "Space Grotesk", sans-serif`;

      const startY = lines.length === 1 ? 268 : 228;
      lines.forEach((line, idx) => {
        ctx.fillStyle = idx === lines.length - 1 && lines.length > 1 ? accent : ink;
        ctx.fillText(line, size / 2, startY + idx * (fontSize * 1.05));
      });

      if (spec.subline) {
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.82;
        ctx.font = '600 20px "Inter", sans-serif';
        ctx.fillText(spec.subline, size / 2, 382);
        ctx.globalAlpha = 1;
      }

      // Clean architectural underline bar
      ctx.fillStyle = accent;
      ctx.fillRect(146, 405, 220, 6);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * Derives a unique, faithful 3D chest graphic spec for every single WYBE product.
 */
export function getArtworkSpecForProduct(slug: string, name: string, primaryColorHex: string): ArtworkSpec {
  const isLight = (() => {
    try {
      const c = new THREE.Color(primaryColorHex);
      const hsl = { h: 0, s: 0, l: 0 };
      c.getHSL(hsl);
      return hsl.l > 0.62;
    } catch {
      return false;
    }
  })();
  const ink = isLight ? '#151513' : '#F5F2EB';
  const accent = isLight ? '#111111' : '#C8F169';

  switch (slug) {
    case 'royal-blue-boxy-hoodie':
      return { headline: 'WYBE', subline: '360 GSM BOXY EDITION', tag: 'EST. INDIA', motif: 'orbit', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'black-zipper-boxy-hoodie':
      return { headline: 'WYBE.', subline: 'FULL ZIP · 360 GSM', tag: 'STUDIO DROP', motif: 'badge', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'grey-dual-zipper-boxy-hoodie':
      return { headline: 'DUAL\nZIP.', subline: 'WYBE HEAVYWEIGHT', tag: 'ARCHIVE 01', motif: 'minimal', inkColor: '#151513', accentColor: '#C8F169' };
    case 'universe-dtg':
      return { headline: 'UNIVERSE', subline: 'WEAR YOUR VIBE', motif: 'orbit', inkColor: '#151513', accentColor: '#2349A8' };
    case 'withlove':
      return { headline: 'WITH LOVE', subline: 'DUAL ZIPPER · WYBE', motif: 'heart', inkColor: '#F5F2EB', accentColor: '#E892A2' };
    case 'getout-here':
      return { headline: 'GET OUT\nHERE.', subline: 'VINTAGE FADED DROP', tag: 'LIMITED', motif: 'minimal', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'timeless':
      return { headline: 'TIMELESS', subline: 'WAFFLE ARCHIVE', tag: 'WYBE®', motif: 'badge', inkColor: '#151513', accentColor: '#2349A8' };
    case 'waffle-tee-bang-edfull-sleeve':
      return { headline: 'BANG!', subline: 'FULL SLEEVE WAFFLE', tag: 'DROP EDITION', motif: 'minimal', inkColor: '#F5F2EB', accentColor: '#FFD6D6' };
    case 'wybe-banger':
      return { headline: 'WORLDWIDE', subline: 'WYBE WAFFLE ARCHIVE', motif: 'orbit', inkColor: '#F5F2EB', accentColor: '#111111' };
    case 'unbound':
      return { headline: 'UNBOUND', subline: 'GRAPHITE WASH', tag: 'WYBE', motif: 'badge', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'butterfly':
      return { headline: 'BUTTERFLY', subline: '240 GSM FRENCH TERRY', motif: 'butterfly', inkColor: '#F5F2EB', accentColor: '#3FD8F2' };
    case 'porsche-boxy-fit-tee':
      return { headline: '911 GT', subline: 'WYBE MOTORSPORT', motif: 'car', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'unisex-terry-oversized-tee-15':
      return { headline: 'GAME\nOVER.', subline: '240 GSM TERRY', tag: 'LEVEL UP', motif: 'minimal', inkColor: '#151513', accentColor: '#111111' };
    case 'legacy-raglan':
      return { headline: 'LEGACY', subline: 'TOKYO STREET DROP', tag: 'RAGLAN', motif: 'badge', inkColor: '#151513', accentColor: '#B32B2B' };
    case 'men-shirt':
      return { headline: 'STRIPED', motif: 'stripe', inkColor: '#F5F2EB', accentColor: '#F5F2EB' };
    case 'wybe-plain-black-joggers-nirvana-combo-pack':
      return { headline: 'NIRVANA', subline: 'HEAVYWEIGHT CORD SET', motif: 'heart', inkColor: '#151513', accentColor: '#111111' };
    case 'blue-wybe-plain-black-joggers-combo-pack-1':
      return { headline: 'WYBE', subline: 'ROYAL BLUE DUO', motif: 'orbit', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    case 'women-ringer-tee-1':
      return { headline: 'LOVE', subline: 'WYBE RINGER', motif: 'heart', inkColor: '#151513', accentColor: '#C63A3A' };
    case 'baby-tee-3':
      return { headline: 'BONJOUR', subline: 'WYBE STUDIO', tag: 'PARIS / IN', motif: 'minimal', inkColor: '#151513', accentColor: '#2349A8' };
    case 'aop-full-sleeve-crop-top-1':
      return { headline: 'WYBE\nSTUDIO.', subline: 'FULL SLEEVE CROP', tag: 'DROP 09', motif: 'minimal', inkColor: '#F5F2EB', accentColor: '#C8F169' };
    default:
      return {
        headline: name.split(' ')[0].toUpperCase(),
        subline: 'WYBE CLOTHING',
        tag: 'WEAR YOUR VIBE',
        motif: 'minimal',
        inkColor: ink,
        accentColor: accent,
      };
  }
}
