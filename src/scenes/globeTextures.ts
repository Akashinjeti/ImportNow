import * as THREE from 'three';

/**
 * Generates a realistic procedural satellite Earth albedo + roughness texture pair
 * with accurate Eurasia, India, China, Africa, Australia, and Americas geography
 * so the Hero 3D Globe renders zero-404 and sharp on every device.
 */

type LonLat = [number, number];

function lonLatToCanvas(lon: number, lat: number, w: number, h: number): [number, number] {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  coords: LonLat[],
  w: number,
  h: number,
  fillStyle: string | CanvasGradient,
  strokeStyle?: string,
  lineWidth = 1.5,
) {
  if (coords.length < 3) return;
  ctx.beginPath();
  coords.forEach(([lon, lat], i) => {
    const [x, y] = lonLatToCanvas(lon, lat, w, h);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function paintBiomeBlob(
  ctx: CanvasRenderingContext2D,
  lon: number,
  lat: number,
  rx: number,
  ry: number,
  color: string,
  w: number,
  h: number,
) {
  const [cx, cy] = lonLatToCanvas(lon, lat, w, h);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// High-accuracy stylized continental outlines (focus detail on India, China, SE Asia, Middle East, Africa, Europe)
const EURASIA: LonLat[] = [
  [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 68],
  [28, 71], [42, 68], [60, 70], [75, 73], [105, 76], [135, 72], [165, 68], [178, 66],
  [162, 58], [142, 54], [135, 44], [130, 42], [126, 38], [129, 35], [126, 34], [124, 39],
  [121, 41], [118, 39], [122, 37], [120, 35], [122, 31], [121, 28], [119, 25], [114, 22],
  [110, 20], [108, 21], [106, 20], [109, 13], [105, 9], [101, 13], [100, 7], [103, 1.3],
  [100, 5], [98, 12], [96, 16], [94, 16], [92, 22], [89, 22], [86, 20], [83, 17], [80.3, 13],
  [79.5, 9.5], [77.5, 8], [75.8, 11], [74, 15], [72.8, 19], [72, 21.5], [69, 22.5], [67, 25],
  [61, 25], [56, 26], [51, 29], [48, 30], [50, 26], [56, 25], [59, 22], [53, 16], [44, 13],
  [41, 16], [35, 29], [33, 31], [35, 36], [27, 37], [26, 41], [20, 39], [16, 41], [12, 44],
  [5, 43], [0, 38], [-5, 36],
];

const SRI_LANKA: LonLat[] = [[79.8, 9.6], [81.2, 8.5], [81.8, 7.0], [80.6, 6.0], [79.8, 7.2]];
const TAIWAN: LonLat[] = [[121.5, 25.2], [121.9, 24.0], [120.8, 22.0], [120.1, 23.2]];
const HAINAN: LonLat[] = [[109.5, 20.0], [111.0, 19.8], [110.2, 18.3], [108.7, 18.9]];
const JAPAN: LonLat[] = [
  [130, 31], [134, 34], [140, 36], [141, 41], [145, 44], [141, 45], [139, 39], [136, 36], [131, 34],
];
const SUMATRA: LonLat[] = [[95.3, 5.5], [99.5, 2.5], [104.5, -2.0], [105.5, -5.8], [102.0, -4.0], [97.5, 1.5]];
const JAVA: LonLat[] = [[105.5, -6.2], [114.5, -8.2], [114.0, -8.8], [106.0, -7.2]];
const BORNEO: LonLat[] = [[109, 1], [115, 6], [118.5, 5], [117, -3.5], [111, -3], [109, 0]];
const PHILIPPINES: LonLat[] = [[120, 18.5], [122.5, 16], [124, 12], [126, 7], [122, 6.5], [120.5, 14]];
const UK: LonLat[] = [[-5, 50], [1.5, 51], [0, 54], [-3, 58.5], [-6, 57], [-5, 52]];

const AFRICA: LonLat[] = [
  [-17, 15], [-13, 28], [-6, 35], [3, 37], [11, 37], [15, 32], [25, 32], [32, 31],
  [35, 27], [43, 12], [51, 12], [49, 5], [41, -2], [40, -14], [35, -24], [28, -33],
  [18, -34], [14, -22], [12, -12], [9, -2], [9, 4], [2, 6], [-8, 5], [-16, 11],
];
const MADAGASCAR: LonLat[] = [[49.5, -12.5], [50.2, -16], [47, -25], [44, -24], [45, -16]];

const AUSTRALIA: LonLat[] = [
  [114, -22], [122, -18], [131, -12], [136, -12], [142, -11], [146, -18], [153, -28],
  [150, -37], [141, -38], [135, -34], [128, -32], [115, -34], [113, -26],
];

const NORTH_AMERICA: LonLat[] = [
  [-165, 65], [-140, 70], [-110, 70], [-82, 65], [-60, 52], [-66, 44], [-75, 36],
  [-81, 25], [-85, 30], [-97, 26], [-95, 19], [-87, 21], [-83, 10], [-78, 8],
  [-85, 11], [-95, 16], [-105, 20], [-112, 30], [-118, 34], [-124, 42], [-132, 54], [-152, 60],
];

const SOUTH_AMERICA: LonLat[] = [
  [-78, 9], [-68, 11], [-60, 8], [-50, 1], [-35, -6], [-39, -18], [-48, -26],
  [-58, -38], [-68, -54], [-74, -46], [-71, -20], [-81, -5], [-79, 2],
];

const GREENLAND: LonLat[] = [[-45, 60], [-22, 70], [-18, 82], [-50, 82], [-62, 74], [-52, 64]];

export interface GlobeTextureBundle {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createProceduralEarthTextures(maxAnisotropy = 4): GlobeTextureBundle {
  const width = 2048;
  const height = 1024;

  // 1. Albedo Canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient (realistic Blue Marble bathymetries)
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0d1e38');
  oceanGrad.addColorStop(0.25, '#091830');
  oceanGrad.addColorStop(0.5, '#071429');
  oceanGrad.addColorStop(0.75, '#091933');
  oceanGrad.addColorStop(1, '#10243d');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle oceanic bathymetry mottling
  const oceanPools: Array<[number, number, number, string]> = [
    [66, 15, 120, 'rgba(20, 56, 98, 0.45)'], // Arabian Sea
    [88, 14, 110, 'rgba(22, 64, 110, 0.48)'], // Bay of Bengal
    [115, 16, 130, 'rgba(24, 72, 122, 0.5)'], // South China Sea
    [126, 28, 100, 'rgba(24, 68, 118, 0.42)'], // East China Sea
    [80, -8, 180, 'rgba(14, 42, 76, 0.35)'], // Indian Ocean
  ];
  oceanPools.forEach(([lon, lat, r, col]) => paintBiomeBlob(ctx, lon, lat, r, r * 0.85, col, width, height));

  // Soft coastal shallow shelf halo before drawing continents
  const allLand = [
    EURASIA, SRI_LANKA, TAIWAN, HAINAN, JAPAN, SUMATRA, JAVA, BORNEO, PHILIPPINES, UK,
    AFRICA, MADAGASCAR, AUSTRALIA, NORTH_AMERICA, SOUTH_AMERICA, GREENLAND,
  ];

  ctx.save();
  ctx.shadowColor = 'rgba(44, 132, 186, 0.55)';
  ctx.shadowBlur = 14;
  allLand.forEach((poly) => drawPolygon(ctx, poly, width, height, '#1c4268'));
  ctx.restore();

  // Clip all terrain biomes inside the landmasses
  ctx.save();
  ctx.beginPath();
  allLand.forEach((poly) => {
    poly.forEach(([lon, lat], i) => {
      const [x, y] = lonLatToCanvas(lon, lat, width, height);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  });
  ctx.clip();

  // Base landmass satellite tone (rich earthy olive-tan)
  const landGrad = ctx.createLinearGradient(0, 0, 0, height);
  landGrad.addColorStop(0, '#cfd8dc');
  landGrad.addColorStop(0.16, '#465743');
  landGrad.addColorStop(0.35, '#8a7a5c');
  landGrad.addColorStop(0.5, '#3b5739');
  landGrad.addColorStop(0.7, '#9c7c57');
  landGrad.addColorStop(1, '#d8e0e5');
  ctx.fillStyle = landGrad;
  ctx.fillRect(0, 0, width, height);

  // Realistic regional satellite biomes focused on Asia, India, China, Middle East, Africa
  const biomes: Array<[number, number, number, number, string]> = [
    // Sahara & Arabia arid golden sands
    [15, 23, 210, 110, 'rgba(202, 174, 126, 0.92)'],
    [45, 24, 120, 85, 'rgba(206, 178, 132, 0.9)'],
    [58, 30, 110, 75, 'rgba(182, 152, 112, 0.85)'],
    // Central Asia, Taklamakan & Gobi deserts (Western China / Mongolia)
    [82, 40, 150, 80, 'rgba(194, 165, 118, 0.92)'],
    [102, 42, 130, 70, 'rgba(184, 158, 114, 0.88)'],
    // Tibetan Plateau & Himalayas (ochre + snow ridge)
    [88, 33, 135, 65, 'rgba(168, 144, 108, 0.92)'],
    [84, 29, 95, 24, 'rgba(238, 242, 245, 0.85)'], // Himalayan snow line
    // India — lush Gangetic plains, Western Ghats, Deccan & South India
    [78, 22, 90, 95, 'rgba(82, 108, 62, 0.88)'],
    [77, 13, 62, 75, 'rgba(54, 86, 48, 0.9)'],
    [85, 24, 70, 50, 'rgba(66, 98, 52, 0.88)'],
    [71, 26, 52, 42, 'rgba(186, 162, 118, 0.85)'], // Thar desert
    // Eastern & Southern China — lush river valleys & coastal green
    [114, 29, 130, 95, 'rgba(56, 86, 50, 0.92)'],
    [118, 35, 95, 70, 'rgba(72, 96, 58, 0.85)'],
    [105, 24, 95, 75, 'rgba(46, 78, 44, 0.92)'],
    // Southeast Asia tropical forests
    [102, 14, 95, 90, 'rgba(38, 72, 40, 0.92)'],
    [112, 0, 140, 80, 'rgba(34, 68, 38, 0.92)'],
    // Siberia & Northern Europe taiga
    [90, 58, 260, 110, 'rgba(54, 72, 52, 0.85)'],
    [25, 54, 160, 90, 'rgba(62, 86, 54, 0.88)'],
    // Sub-Saharan Africa & Australia
    [22, 0, 130, 110, 'rgba(42, 74, 42, 0.9)'],
    [134, -25, 120, 75, 'rgba(182, 126, 84, 0.9)'],
    // Americas
    [-98, 42, 160, 100, 'rgba(68, 92, 58, 0.82)'],
    [-62, -6, 140, 110, 'rgba(38, 74, 40, 0.92)'],
  ];
  biomes.forEach(([lon, lat, rx, ry, col]) => paintBiomeBlob(ctx, lon, lat, rx, ry, col, width, height));

  // Fine subtle satellite topographic relief (small crisp pixels, no large circles)
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6500; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const rw = 1.2 + rand() * 3.2;
    const rh = 1.0 + rand() * 2.2;
    const dark = rand() > 0.48;
    ctx.fillStyle = dark ? 'rgba(18, 24, 16, 0.09)' : 'rgba(232, 222, 198, 0.07)';
    ctx.fillRect(x, y, rw, rh);
  }
  ctx.restore();

  // Subtle wispy satellite cloud bands (kept delicate so India & China stay razor clear)
  const clouds: Array<[number, number, number, number, number]> = [
    [62, 4, 140, 22, 0.16],
    [95, -5, 170, 26, 0.18],
    [125, 16, 120, 20, 0.14],
    [138, 36, 150, 22, 0.16],
    [74, 48, 180, 24, 0.15],
    [108, 52, 150, 22, 0.15],
    [52, 12, 110, 16, 0.12],
  ];
  clouds.forEach(([lon, lat, rx, ry, alpha]) => {
    paintBiomeBlob(ctx, lon, lat, rx, ry, `rgba(255, 255, 255, ${alpha})`, width, height);
  });

  // 2. Roughness Map (oceans smoother = darker gray, land matte = bright white)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 1024;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#484848'; // Ocean specular sheen
  rCtx.fillRect(0, 0, 1024, 512);
  allLand.forEach((poly) => drawPolygon(rCtx, poly, 1024, 512, '#e6e6e6')); // Matte land

  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  return { albedoMap, roughnessMap };
}
