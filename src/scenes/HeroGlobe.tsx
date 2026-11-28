import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import { createProceduralEarthTextures } from './globeTextures';
import { detectSoftwareGl, scheduleAfterDraw } from '../utils/webgl';

interface CityNode {
  id: string;
  name: string;
  country: 'CN' | 'IN';
  lat: number;
  lon: number;
  labelOffsetX: number;
  labelOffsetY: number;
}

const CITIES: CityNode[] = [
  { id: 'shanghai', name: 'Shanghai', country: 'CN', lat: 31.23, lon: 121.47, labelOffsetX: 16, labelOffsetY: -6 },
  { id: 'yiwu', name: 'Yiwu', country: 'CN', lat: 29.3, lon: 120.07, labelOffsetX: -72, labelOffsetY: -2 },
  { id: 'guangzhou', name: 'Guangzhou', country: 'CN', lat: 23.13, lon: 113.26, labelOffsetX: 14, labelOffsetY: 2 },
  { id: 'nhava-sheva', name: 'Nhava Sheva', country: 'IN', lat: 18.95, lon: 72.95, labelOffsetX: -124, labelOffsetY: -6 },
  { id: 'hyderabad', name: 'Hyderabad', country: 'IN', lat: 17.38, lon: 78.48, labelOffsetX: 14, labelOffsetY: -2 },
  { id: 'chennai', name: 'Chennai', country: 'IN', lat: 13.08, lon: 80.27, labelOffsetX: 14, labelOffsetY: 4 },
];

interface TradeArcSpec {
  from: string;
  to: string;
  color: number;
  speed: number;
  phase: number;
  arcHeight: number;
}

const TRADE_ARCS: TradeArcSpec[] = [
  { from: 'shanghai', to: 'nhava-sheva', color: 0xe02424, speed: 0.24, phase: 0.0, arcHeight: 0.28 },
  { from: 'yiwu', to: 'hyderabad', color: 0xe02424, speed: 0.28, phase: 0.35, arcHeight: 0.24 },
  { from: 'guangzhou', to: 'hyderabad', color: 0xf8fafc, speed: 0.32, phase: 0.62, arcHeight: 0.21 },
  { from: 'guangzhou', to: 'chennai', color: 0xe02424, speed: 0.26, phase: 0.18, arcHeight: 0.2 },
  { from: 'shanghai', to: 'chennai', color: 0xfca5a5, speed: 0.22, phase: 0.78, arcHeight: 0.3 },
];

const GLOBE_RADIUS = 1.96;

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Generates a crisp 4-point luminous star-flare sprite texture for trade arc pulses.
 */
function createStarFlareTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  // Soft golden-white core halo
  const core = ctx.createRadialGradient(c, c, 0, c, c, c * 0.65);
  core.addColorStop(0, 'rgba(255, 255, 255, 1)');
  core.addColorStop(0.18, 'rgba(255, 245, 214, 0.92)');
  core.addColorStop(0.45, 'rgba(255, 136, 77, 0.42)');
  core.addColorStop(1, 'rgba(255, 80, 40, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Crisp horizontal & vertical star rays
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 2; i++) {
    ctx.rotate((Math.PI / 2) * i);
    const ray = ctx.createLinearGradient(-c * 0.85, 0, c * 0.85, 0);
    ray.addColorStop(0, 'rgba(255, 255, 255, 0)');
    ray.addColorStop(0.42, 'rgba(255, 240, 200, 0.65)');
    ray.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
    ray.addColorStop(0.58, 'rgba(255, 240, 200, 0.65)');
    ray.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.ellipse(0, 0, c * 0.85, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Interactive Three.js 3D Globe angled toward the China–India trade corridor
 * using bundled high-resolution NASA Blue Marble satellite photography,
 * topographic 3D normal mapping, ocean specular sheen, floating 3D cloud layer,
 * Fresnel blue atmosphere, glowing trade arcs with star-flare pulses, and
 * 3D-to-2D projected floating city pins.
 */
export const HeroGlobe: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const container = containerRef.current;
    const mount = canvasMountRef.current;
    if (!container || !mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 620;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.08, 6.95);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // Realistic orbital sunlight + cool sky fill + subtle blue atmospheric rim
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x0f172a, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaf0, 2.35);
    sunLight.position.set(5.5, 3.4, 6.4);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    fillLight.position.set(-5.5, 1.6, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
    rimLight.position.set(-6, 2, -4);
    scene.add(rimLight);

    // Root globe group oriented toward India & China (lon ~89°E, lat ~24°N)
    const globeGroup = new THREE.Group();
    const initialRotY = -THREE.MathUtils.degToRad(89 + 90);
    const initialRotX = THREE.MathUtils.degToRad(24);
    globeGroup.rotation.set(initialRotX, initialRotY, 0);
    scene.add(globeGroup);

    // Instant procedural fallback while local high-res NASA Blue Marble textures decode
    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const fallbackBundle = createProceduralEarthTextures(maxAniso);

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64);
    const earthMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      map: fallbackBundle.albedoMap,
      specular: new THREE.Color(0x3a5f8a),
      shininess: 22,
      normalScale: new THREE.Vector2(0.85, 0.85),
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Floating 3D Cloud Layer with subtle parallax above Earth surface
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.009, 72, 48);
    const cloudMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      shininess: 4,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    globeGroup.add(cloudMesh);

    // Load bundled local NASA Blue Marble textures (zero external network dependencies)
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];

    const configureTexture = (tex: THREE.Texture, isColor = false) => {
      if (isColor) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      loadedTextures.push(tex);
      return tex;
    };

    loader.load('/textures/earth-day.jpg', (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      configureTexture(tex, true);
      earthMat.map = tex;
      earthMat.needsUpdate = true;
    });

    loader.load('/textures/earth-normal.jpg', (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      configureTexture(tex, false);
      earthMat.normalMap = tex;
      earthMat.needsUpdate = true;
    });

    loader.load('/textures/earth-specular.jpg', (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      configureTexture(tex, false);
      earthMat.specularMap = tex;
      earthMat.needsUpdate = true;
    });

    loader.load('/textures/earth-clouds.png', (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      configureTexture(tex, true);
      cloudMat.map = tex;
      cloudMat.opacity = 0.42;
      cloudMat.needsUpdate = true;
    });

    // Subtle inner blue atmospheric rim scatter over Earth surface
    const innerAtmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.016, 64, 48);
    const innerAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float viewDot = clamp(dot(normalize(vNormal), normalize(vViewPos)), 0.0, 1.0);
          float fresnel = pow(1.0 - viewDot, 3.4);
          vec3 col = vec3(0.32, 0.64, 1.0);
          gl_FragColor = vec4(col, fresnel * 0.52);
        }
      `,
    });
    globeGroup.add(new THREE.Mesh(innerAtmoGeo, innerAtmoMat));

    // Outer luminous Fresnel blue atmosphere halo (matches hero reference glow)
    const outerHaloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.135, 64, 48);
    const outerHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float ndotv = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
          float rim = pow(ndotv, 2.3) * (1.0 - smoothstep(0.60, 0.96, ndotv));
          vec3 skyBlue = vec3(0.36, 0.64, 1.0);
          gl_FragColor = vec4(skyBlue, rim * 0.72);
        }
      `,
    });
    scene.add(new THREE.Mesh(outerHaloGeo, outerHaloMat));

    // City surface markers + pulsing concentric rings
    const cityLocalPos = new Map<string, THREE.Vector3>();
    const pulseRings: Array<{ mesh: THREE.Mesh; offset: number }> = [];
    const dotGeo = new THREE.SphereGeometry(0.024, 14, 14);
    const ringGeo = new THREE.RingGeometry(0.032, 0.044, 28);
    const outerRingGeo = new THREE.RingGeometry(0.056, 0.066, 28);
    const disposableMats: THREE.Material[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [];

    CITIES.forEach((city, idx) => {
      const pos = latLonToVec3(city.lat, city.lon, GLOBE_RADIUS * 1.012);
      cityLocalPos.set(city.id, pos);

      const isCn = city.country === 'CN';
      const accentColor = isCn ? 0xe02424 : 0xffffff;

      const dotMat = new THREE.MeshBasicMaterial({ color: accentColor });
      disposableMats.push(dotMat);
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(pos);
      globeGroup.add(dot);

      const normal = pos.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);

      const ring1Mat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      disposableMats.push(ring1Mat);
      const ring1 = new THREE.Mesh(ringGeo, ring1Mat);
      ring1.position.copy(pos);
      ring1.quaternion.copy(quat);
      globeGroup.add(ring1);

      const ring2Mat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      disposableMats.push(ring2Mat);
      const ring2 = new THREE.Mesh(outerRingGeo, ring2Mat);
      ring2.position.copy(pos);
      ring2.quaternion.copy(quat);
      globeGroup.add(ring2);
      pulseRings.push({ mesh: ring2, offset: idx * 0.7 });
    });

    // Curved 3D Trade Arcs & Star-Flare Animated Light Pulses
    const flareTexture = createStarFlareTexture();
    const arcPulses: Array<{
      curve: THREE.QuadraticBezierCurve3;
      flareSprite: THREE.Sprite;
      speed: number;
      phase: number;
    }> = [];

    TRADE_ARCS.forEach((arc) => {
      const start = cityLocalPos.get(arc.from);
      const end = cityLocalPos.get(arc.to);
      if (!start || !end) return;

      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + arc.arcHeight);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.0085, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: arc.color,
        transparent: true,
        opacity: 0.9,
      });
      disposableGeos.push(tubeGeo);
      disposableMats.push(tubeMat);
      globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const spriteMat = new THREE.SpriteMaterial({
        map: flareTexture,
        color: arc.color === 0xf8fafc ? 0xffffff : 0xffe8c8,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      disposableMats.push(spriteMat);
      const flareSprite = new THREE.Sprite(spriteMat);
      flareSprite.scale.set(0.26, 0.26, 1);
      globeGroup.add(flareSprite);

      arcPulses.push({ curve, flareSprite, speed: arc.speed, phase: arc.phase });
    });

    // Drag-to-rotate state
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = initialRotY;
    let targetRotX = initialRotX;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      container.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.006;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.005, -0.75, 0.95);
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
    };

    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointercancel', onPointerUp);

    // Pre-allocated scratch vectors (zero GC in loop)
    const _worldPos = new THREE.Vector3();
    const _projected = new THREE.Vector3();
    const _toCam = new THREE.Vector3();
    const _surfaceNormal = new THREE.Vector3();
    const _pulsePos = new THREE.Vector3();

    const startTime = performance.now();
    let prevTime = startTime;
    let frameId = 0;
    let disposed = false;

    const updatePins = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      globeGroup.updateMatrixWorld();

      CITIES.forEach((city) => {
        const el = pinRefs.current[city.id];
        const local = cityLocalPos.get(city.id);
        if (!el || !local) return;

        _worldPos.copy(local).applyMatrix4(globeGroup.matrixWorld);
        _surfaceNormal.copy(_worldPos).normalize();
        _toCam.copy(camera.position).sub(_worldPos).normalize();

        // Hide markers cleanly when rotated behind globe horizon
        const facing = _surfaceNormal.dot(_toCam);
        if (facing < 0.08) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }

        _projected.copy(_worldPos).project(camera);
        const sx = (_projected.x * 0.5 + 0.5) * cw + city.labelOffsetX;
        const sy = (-_projected.y * 0.5 + 0.5) * ch + city.labelOffsetY;

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        el.style.opacity = String(Math.min(1, (facing - 0.08) * 3.5));
        el.style.pointerEvents = 'auto';
      });
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - prevTime) / 1000, 0.1);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      // Gentle ambient sway when not dragging
      const idleOffsetY = isDragging ? 0 : Math.sin(elapsed * 0.26) * 0.035;
      const damp = 1 - Math.exp(-7 * delta);
      globeGroup.rotation.y += (targetRotY + idleOffsetY - globeGroup.rotation.y) * damp;
      globeGroup.rotation.x += (targetRotX - globeGroup.rotation.x) * damp;

      // Subtle atmospheric cloud drift for 3D depth parallax
      cloudMesh.rotation.y += delta * 0.008;

      // Animate city surface pulse rings
      pulseRings.forEach(({ mesh, offset }) => {
        const cycle = (elapsed * 0.8 + offset) % 1;
        const scale = 1 + cycle * 1.45;
        mesh.scale.set(scale, scale, 1);
        (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.55;
      });

      // Animate luminous star-flare trade arc pulses from China -> India
      arcPulses.forEach((item) => {
        const t = (elapsed * item.speed + item.phase) % 1;
        item.curve.getPoint(t, _pulsePos);
        item.flareSprite.position.copy(_pulsePos);
        const s = 0.22 + Math.sin(elapsed * 7 + item.phase * 10) * 0.05;
        item.flareSprite.scale.set(s, s, 1);
      });

      renderer.render(scene, camera);
      updatePins();

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 620;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);

      fallbackBundle.albedoMap.dispose();
      fallbackBundle.roughnessMap.dispose();
      flareTexture.dispose();
      loadedTextures.forEach((t) => t.dispose());
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      innerAtmoGeo.dispose();
      innerAtmoMat.dispose();
      outerHaloGeo.dispose();
      outerHaloMat.dispose();
      dotGeo.dispose();
      ringGeo.dispose();
      outerRingGeo.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="hero-globe"
      className="relative w-full h-[430px] sm:h-[520px] lg:h-[600px] select-none cursor-grab active:cursor-grabbing overflow-visible"
      aria-label="Interactive 3D globe showing China to India import trade routes"
    >
      {/* Isolated WebGL mount container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* 3D-to-2D Projected City Pins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CITIES.map((city) => (
          <div
            key={city.id}
            ref={(el) => {
              pinRefs.current[city.id] = el;
            }}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 -translate-y-1/2 will-change-transform transition-opacity duration-150"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#111113] shadow-[0_6px_20px_rgba(0,0,0,0.16)] border border-black/5 whitespace-nowrap">
              {city.country === 'CN' ? (
                <ChinaFlag className="w-4 h-2.5 shrink-0" />
              ) : (
                <IndiaFlag className="w-4 h-2.5 shrink-0" />
              )}
              <span>{city.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
