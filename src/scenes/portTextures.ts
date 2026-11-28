import * as THREE from 'three';

/**
 * High-detail procedural CanvasTexture generators for the 3D Port-to-Port
 * Shipping Simulation:
 * - Realistic weathered steel vessel hull with IMPORTNOW lettering & draft marks
 * - Corrugated ISO shipping containers (albedo + bump)
 * - Concrete port quay apron with expansion joints & container bay markings
 * - Industrial warehouse facade with corrugated cladding & loading dock bays
 * - Metropolitan skyline tower facade with architectural glass bands
 * - Multi-deck vessel accommodation superstructure windows
 * - Chinese (CN) and Indian (IN) flags
 * - Seamless tangent-space ocean wave normal fallback
 */

/**
 * Renders the exact IMPORTNOW wordmark with its signature open-top circle and
 * downward import arrow replacing the "O", centered at (cx, cy).
 */
function drawImportNowLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const leftText = 'IMP';
  const rightText = 'RTNOW';
  const leftW = ctx.measureText(leftText).width;
  const rightW = ctx.measureText(rightText).width;
  const oSize = fontSize * 0.76;
  const pad = fontSize * 0.04;
  const totalW = leftW + pad + oSize + pad + rightW;
  const startX = cx - totalW / 2;

  ctx.fillText(leftText, startX, cy);

  // Draw the custom open-circle + downward arrow "O" icon
  const oCenterX = startX + leftW + pad + oSize / 2;
  const oCenterY = cy - fontSize * 0.015;
  const s = oSize / 20;

  ctx.beginPath();
  ctx.arc(oCenterX, oCenterY, 8.4 * s, (-62 * Math.PI) / 180, (242 * Math.PI) / 180);
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = 'butt';
  ctx.stroke();

  const arrowPts: Array<[number, number]> = [
    [-1.45, -10.0],
    [1.45, -10.0],
    [1.45, -1.19],
    [2.78, -2.52],
    [4.62, -0.68],
    [0.0, 3.94],
    [-4.62, -0.68],
    [-2.78, -2.52],
    [-1.45, -1.19],
  ];
  ctx.beginPath();
  arrowPts.forEach(([px, py], i) => {
    const x = oCenterX + px * s;
    const y = oCenterY + py * s;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillText(rightText, startX + leftW + pad + oSize + pad, cy);
  ctx.restore();
}

export function createHullBrandingTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich obsidian-navy marine hull coating with realistic upper-to-waterline gradient
  const hullGrad = ctx.createLinearGradient(0, 0, 0, 412);
  hullGrad.addColorStop(0, '#1f252e');
  hullGrad.addColorStop(0.45, '#141920');
  hullGrad.addColorStop(0.88, '#0f1318');
  hullGrad.addColorStop(1, '#1b2028');
  ctx.fillStyle = hullGrad;
  ctx.fillRect(0, 0, 2048, 512);

  // Subtle welded marine steel hull plating seams & vertical ribs
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (let y = 76; y < 390; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(2048, y);
    ctx.stroke();
  }
  for (let x = 96; x < 2048; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 396);
    ctx.stroke();
  }

  // Subtle vertical sea-salt weathering streaks near scuppers & waterline
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197 + 43) % 1980) + 32;
    const sw = 10 + (i % 4) * 6;
    const sGrad = ctx.createLinearGradient(sx, 260, sx, 404);
    sGrad.addColorStop(0, 'rgba(226,232,240,0)');
    sGrad.addColorStop(0.7, 'rgba(203,213,225,0.05)');
    sGrad.addColorStop(1, 'rgba(226,232,240,0.12)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(sx, 260, sw, 144);
  }

  // Crisp upper sheer white accent stripe & red pin-stripe along gunwale
  ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
  ctx.fillRect(0, 12, 2048, 8);
  ctx.fillStyle = '#E02424';
  ctx.fillRect(0, 24, 2048, 6);

  // Crisp white IMPORTNOW wordmark logo centered along the giant vessel flank
  drawImportNowLogo(ctx, 1040, 212, 134, '#f8fafc');

  // Authentic maritime Plimsoll load-line circle & TF/F/T/S/W marks midship
  ctx.strokeStyle = 'rgba(248,250,252,0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1040, 344, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1012, 344);
  ctx.lineTo(1068, 344);
  ctx.stroke();

  // Authentic draft marks at bow, midship, and stern + bulbous bow & bow-thruster markings
  ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
  ctx.font = '700 22px monospace';
  ctx.textAlign = 'left';
  ['16M', '14M', '12M', '10M'].forEach((label, idx) => {
    const dy = 266 + idx * 34;
    ctx.fillText(label, 1916, dy);
    ctx.fillText(label, 86, dy);
  });

  // Bow thruster circle emblem near forward quarter
  ctx.strokeStyle = 'rgba(248,250,252,0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(1785, 315, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1772, 304);
  ctx.lineTo(1798, 326);
  ctx.moveTo(1798, 304);
  ctx.lineTo(1772, 326);
  ctx.stroke();

  // Subtle tug push-zone markings along mid-hull
  ctx.fillStyle = 'rgba(248,250,252,0.55)';
  ctx.font = '700 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  [440, 1620].forEach((tx) => {
    ctx.fillText('TUG', tx, 336);
    ctx.fillRect(tx - 24, 344, 48, 3);
  });

  // Deep oxide-red marine antifouling boot-top below waterline
  const bootGrad = ctx.createLinearGradient(0, 404, 0, 512);
  bootGrad.addColorStop(0, '#a62024');
  bootGrad.addColorStop(0.5, '#86171b');
  bootGrad.addColorStop(1, '#5c0f12');
  ctx.fillStyle = bootGrad;
  ctx.fillRect(0, 404, 2048, 108);

  // Crisp bright white waterline separator band
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.fillRect(0, 398, 2048, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBrandedContainerTexture(
  bgHex: string,
  branded: boolean,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle top-to-bottom weathered daylight gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Deep trapezoidal corrugated steel ribs
  for (let x = 22; x < 490; x += 14) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, 18, 4, 220);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + 4, 18, 3, 220);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(x + 7, 18, 2, 220);
  }

  // Heavy top & bottom structural rails + corner castings
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);
  ctx.fillRect(0, 0, 16, 256);
  ctx.fillRect(496, 0, 16, 256);

  // Corner casting highlights
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(3, 3, 10, 10);
  ctx.fillRect(499, 3, 10, 10);
  ctx.fillRect(3, 243, 10, 10);
  ctx.fillRect(499, 243, 10, 10);

  // Realistic ISO container serial stenciling in upper-right
  ctx.fillStyle = 'rgba(255,255,255,0.58)';
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('INOW 482910', 484, 42);
  ctx.fillText('45G1', 484, 58);

  if (branded) {
    // Crisp IMPORTNOW wordmark logo stencil (containers & delivery lorry)
    drawImportNowLogo(ctx, 256, 132, 44, '#ffffff');

    // Authentic yellow/black high-cube corner caution stripe + DOT reflective tape
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 22, 26, 8);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(24, 22, 6, 8);
    ctx.fillRect(34, 22, 6, 8);

    // Subtle red/white DOT conspicuity tape dashes along lower side rail
    for (let tx = 28; tx < 484; tx += 36) {
      ctx.fillStyle = (tx / 36) % 2 === 0 ? 'rgba(255,255,255,0.82)' : 'rgba(220,38,38,0.88)';
      ctx.fillRect(tx, 232, 20, 5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContainerRearDoorsTexture(
  bgHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base painted steel doors
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal recessed door corrugation ribs
  for (let y = 26; y < 230; y += 22) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(20, y, 216, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(20, y + 6, 216, 4);
  }

  // Heavy dark frame & center door rubber gasket seam
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(125, 10, 6, 236);

  // 4 galvanized vertical cam-lock steel rods + handle latches
  const rodXs = [54, 100, 156, 202];
  rodXs.forEach((rx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(rx - 3, 14, 6, 228);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(rx + 2, 14, 2, 228);
    // Top/bottom cam keepers & mid-door locking handle
    ctx.fillStyle = '#475569';
    ctx.fillRect(rx - 6, 20, 12, 10);
    ctx.fillRect(rx - 6, 224, 12, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(rx - 4, 152, 16, 7);
  });

  // High-visibility yellow/black corner warning stripes & red/white rear tape
  ctx.fillStyle = '#facc15';
  ctx.fillRect(14, 14, 34, 10);
  ctx.fillRect(208, 14, 34, 10);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(22, 14, 8, 10);
  ctx.fillRect(36, 14, 8, 10);
  ctx.fillRect(216, 14, 8, 10);
  ctx.fillRect(230, 14, 8, 10);

  // Small crisp ISO serial & customs seal indicator
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('INOW 482910', 238, 46);
  ctx.fillText('MAX GR 32.5T', 238, 62);

  // Red customs security bolt seal tag on right inner handle
  ctx.fillStyle = '#facc15';
  ctx.fillRect(152, 162, 10, 14);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLicensePlateTexture(
  plateText: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  // Indian commercial vehicle HSRP yellow reflective plate
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = '#111113';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);

  // Blue IND country code badge strip on left
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(4, 4, 28, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 11px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IND', 18, 42);

  // Bold commercial registration text
  ctx.fillStyle = '#0a0a0b';
  ctx.font = '800 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, 144, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTruckCabFairingTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 160);

  // Crisp red racing accent bar along bottom of wind deflector
  ctx.fillStyle = '#E02424';
  ctx.fillRect(0, 128, 512, 16);

  // Exact IMPORTNOW logo centered on the aero roof fairing
  drawImportNowLogo(ctx, 256, 72, 48, '#0a0a0b');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTruckDoorTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Clean pearl-white cab paint
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle metallic lower body crease & dynamic red/obsidian fleet livery stripe
  ctx.fillStyle = '#E02424';
  ctx.fillRect(0, 152, 512, 20);
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 174, 512, 8);

  // Door panel vertical shut-line seam
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 14, 240, 224);

  // Recessed black door handle
  ctx.fillStyle = '#18181b';
  ctx.fillRect(216, 112, 34, 12);

  // Crisp IMPORTNOW fleet logo on cab door
  drawImportNowLogo(ctx, 144, 88, 30, '#0a0a0b');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 64, 14, 128, 64, 118);
  grad.addColorStop(0, 'rgba(10, 14, 22, 0.72)');
  grad.addColorStop(0.55, 'rgba(10, 14, 22, 0.42)');
  grad.addColorStop(1, 'rgba(10, 14, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  return new THREE.CanvasTexture(canvas);
}

export function createPortRoadTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Weathered dark terminal asphalt surface
  ctx.fillStyle = '#333b45';
  ctx.fillRect(0, 0, 1024, 128);

  // Subtle tire wear wheel tracks
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(0, 28, 1024, 18);
  ctx.fillRect(0, 82, 1024, 18);

  // Crisp yellow safety edge borders
  ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.fillRect(0, 4, 1024, 5);
  ctx.fillRect(0, 119, 1024, 5);

  // Dashed white lane divider center markings
  ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
  for (let x = 18; x < 1000; x += 64) {
    ctx.fillRect(x, 61, 34, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContainerBumpTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 128);

  for (let x = 10; x < 246; x += 8) {
    ctx.fillStyle = '#383838';
    ctx.fillRect(x, 8, 3, 112);
    ctx.fillStyle = '#d4d4d4';
    ctx.fillRect(x + 3, 8, 3, 112);
  }
  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, 256, 8);
  ctx.fillRect(0, 120, 256, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createConcreteApronTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base industrial concrete deck
  ctx.fillStyle = '#88929e';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle aggregate & weathering noise
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 1024;
    const y = rand() * 512;
    const s = 1 + rand() * 3.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(x, y, s, s);
  }

  // Concrete slab expansion joints
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.24)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Painted terminal traffic lane dashes & safety corridor near quay front
  ctx.fillStyle = 'rgba(248, 250, 252, 0.36)';
  for (let x = 24; x < 1000; x += 56) {
    ctx.fillRect(x, 422, 28, 5);
  }
  ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.fillRect(0, 466, 1024, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWarehouseFacadeTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Crisp industrial steel panel wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 256);
  wallGrad.addColorStop(0, '#e2e8f0');
  wallGrad.addColorStop(0.75, '#eef2f6');
  wallGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle vertical metal cladding seams
  for (let x = 0; x < 512; x += 12) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
    ctx.fillRect(x, 0, 2, 256);
  }

  // Concrete plinth base
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 216, 512, 40);

  // Upper clerestory translucent strip windows
  ctx.fillStyle = '#475569';
  ctx.fillRect(28, 30, 456, 26);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  for (let x = 36; x < 476; x += 38) {
    ctx.fillRect(x, 34, 30, 18);
  }

  // 4 Recessed cargo loading bay roller doors
  const doorPositions = [52, 166, 280, 394];
  doorPositions.forEach((dx) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx, 134, 68, 122);
    // Horizontal shutter slats
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let sy = 142; sy < 252; sy += 9) {
      ctx.fillRect(dx + 4, sy, 60, 2);
    }
    // Yellow safety bollards flanking each bay
    ctx.fillStyle = '#eab308';
    ctx.fillRect(dx - 7, 214, 5, 42);
    ctx.fillRect(dx + 70, 214, 5, 42);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkylineTowerTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a4b2c2';
  ctx.fillRect(0, 0, 128, 256);

  // Architectural horizontal glass spandrel bands
  for (let y = 8; y < 248; y += 12) {
    ctx.fillStyle = 'rgba(71, 85, 105, 0.32)';
    ctx.fillRect(6, y, 116, 6);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.25)';
    ctx.fillRect(6, y + 6, 116, 2);
  }
  // Vertical structural columns
  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
  for (let x = 24; x < 120; x += 26) {
    ctx.fillRect(x, 0, 4, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBridgeWindowsTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Clean marine-white painted steel superstructure with subtle vertical ambient shading
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#f8fafc');
  bg.addColorStop(0.55, '#f1f5f9');
  bg.addColorStop(1, '#dde4ec');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle vertical steel bulkhead panel seams
  ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
  for (let px = 64; px < 1024; px += 64) {
    ctx.fillRect(px, 0, 2, 1024);
  }

  // Upper deck soffit overhang shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(0, 0, 1024, 22);

  // 6 sleek architectural marine accommodation deck levels with continuous recessed ribbon windows
  for (let row = 0; row < 6; row++) {
    const y = 52 + row * 162;

    // Deck plate shadow band beneath external catwalk
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, y - 24, 1024, 10);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fillRect(0, y - 14, 1024, 10);

    // Sleek recessed horizontal marine ribbon window band (5 wide architectural cabin bays)
    for (let col = 0; col < 5; col++) {
      const wx = 42 + col * 192;
      const ww = 152;
      const wh = 56;
      // Anodized slate window surround
      ctx.fillStyle = '#475569';
      ctx.fillRect(wx - 4, y + 10, ww + 8, wh + 8);
      // Deep reflective tinted marine glazing
      const glassGrad = ctx.createLinearGradient(0, y + 14, 0, y + 14 + wh);
      glassGrad.addColorStop(0, '#1e3a5f');
      glassGrad.addColorStop(0.42, '#0d1b2e');
      glassGrad.addColorStop(1, '#091220');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(wx, y + 14, ww, wh);
      // Crisp sky highlight reflection strip
      ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
      ctx.fillRect(wx + 3, y + 17, ww - 6, 15);
      // Subtle center vertical mullion dividing each wide cabin bay
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wx + ww * 0.5 - 2, y + 14, 4, wh);
      // Subtle warm interior light on occasional cabins
      if ((row * 5 + col * 3) % 7 === 0) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(wx + 4, y + 38, ww * 0.5 - 8, 28);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rotOffset = -Math.PI / 2,
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotOffset + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function createChinaFlagTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#DE2910';
  ctx.fillRect(0, 0, 512, 340);

  ctx.fillStyle = '#FFDE00';
  drawFivePointStar(ctx, 86, 86, 36, 14);
  const smallStars: Array<[number, number]> = [
    [152, 36],
    [176, 68],
    [176, 110],
    [152, 140],
  ];
  smallStars.forEach(([x, y]) => drawFivePointStar(ctx, x, y, 12, 5));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createIndiaFlagTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FF9933';
  ctx.fillRect(0, 0, 512, 113);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 113, 512, 114);
  ctx.fillStyle = '#138808';
  ctx.fillRect(0, 227, 512, 113);

  // Ashoka Chakra wheel
  const cx = 256;
  const cy = 170;
  const r = 38;
  ctx.strokeStyle = '#000080';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * High-definition 512x512 isotropic seamless tileable Phillips-spectrum ocean
 * normal map with balanced omnidirectional harmonics (zero directional striping
 * or harsh gradient spikes across 4K/8K viewing distances).
 */
export function createWaterNormalFallbackTexture(maxAnisotropy = 8): THREE.DataTexture {
  const size = 512;
  const invSize = (Math.PI * 2) / size;

  // 20 omnidirectional periodic wave bands with natural Phillips slope falloff
  const waves: ReadonlyArray<[number, number, number, number]> = [
    [1, 0, 0.24, 0.4],
    [0, 1, 0.22, 1.9],
    [1, 1, 0.18, 3.1],
    [-1, 2, 0.15, 0.8],
    [2, -1, 0.15, 4.4],
    [2, 2, 0.11, 2.3],
    [-3, 1, 0.095, 5.1],
    [1, -3, 0.09, 1.2],
    [3, 2, 0.072, 3.7],
    [-2, -3, 0.068, 0.5],
    [4, -2, 0.052, 2.8],
    [-4, 3, 0.044, 4.9],
    [3, 4, 0.042, 1.6],
    [-5, -2, 0.035, 3.3],
    [5, -4, 0.028, 0.9],
    [-3, 6, 0.025, 2.4],
    [7, 3, 0.020, 4.2],
    [-6, -5, 0.018, 5.6],
    [9, -4, 0.013, 1.4],
    [-8, 7, 0.012, 3.9],
  ];

  const data = new Uint8Array(size * size * 4);
  const strength = 0.21;
  const waveCount = waves.length;

  for (let y = 0; y < size; y++) {
    const v = y * invSize;
    const rowOffset = y * size;
    for (let x = 0; x < size; x++) {
      const u = x * invSize;
      let dhdx = 0;
      let dhdy = 0;
      for (let w = 0; w < waveCount; w++) {
        const wave = waves[w];
        const kx = wave[0];
        const ky = wave[1];
        const amp = wave[2];
        const ang = kx * u + ky * v + wave[3];
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const deriv = amp * (c + 0.14 * (c * c - s * s));
        dhdx += deriv * kx;
        dhdy += deriv * ky;
      }

      const nx = -dhdx * strength;
      const ny = -dhdy * strength;
      const nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (rowOffset + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}
