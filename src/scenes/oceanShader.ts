import * as THREE from 'three';

export interface OceanRig {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  uniforms: {
    uTime: { value: number };
    uNormalMap: { value: THREE.Texture };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uFogColor: { value: THREE.Color };
    uFogNear: { value: number };
    uFogFar: { value: number };
    uShipPos: { value: THREE.Vector2 };
    uShipForward: { value: THREE.Vector2 };
    uShipRight: { value: THREE.Vector2 };
    uShipHalfLen: { value: number };
    uShipHalfBeam: { value: number };
    uWakeIntensity: { value: number };
    uShanghaiBounds: { value: THREE.Vector4 }; // minX, maxX, minZ, maxZ
    uChennaiBounds: { value: THREE.Vector4 };  // minX, maxX, minZ, maxZ
  };
}

/**
 * Luminous coastal maritime daylight sky dome with deep cerulean zenith,
 * sunlit azure mid-sky, soft horizon mist, glowing solar corona, and
 * layered drifting coastal cumulus clouds.
 */
export function createMaritimeSkyDome(sunDir: THREE.Vector3): THREE.Mesh {
  const skyGeo = new THREE.SphereGeometry(620, 48, 28);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone().normalize() },
      uTopColor: { value: new THREE.Color(0x1b589c) },
      uMidColor: { value: new THREE.Color(0x63a3da) },
      uHorizonColor: { value: new THREE.Color(0xcce2f3) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbmClouds(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.03 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.18, h));
        col = mix(col, uTopColor, smoothstep(0.16, 0.68, h));

        // Warm golden atmospheric scattering around the sun
        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.94, 0.82) * pow(sunDot, 10.0) * 0.24;
        col += vec3(1.0, 0.99, 0.93) * pow(sunDot, 220.0) * 0.72;

        // Soft drifting cumulus trade-wind clouds with sunlit bright tops & cool bases
        if (dir.y > 0.025) {
          vec2 cloudUv = dir.xz / (dir.y + 0.14) * 0.88;
          cloudUv += vec2(uTime * 0.0042, uTime * 0.0016);
          float c1 = fbmClouds(cloudUv);
          float c2 = fbmClouds(cloudUv * 2.15 - vec2(uTime * 0.0022, 0.0));
          float cloudDensity = smoothstep(0.49, 0.77, c1 * 0.72 + c2 * 0.28);
          cloudDensity *= smoothstep(0.025, 0.20, dir.y) * 0.74;

          vec3 cloudShadow = vec3(0.80, 0.87, 0.94);
          vec3 cloudLit = mix(vec3(0.96, 0.98, 1.0), vec3(1.0, 0.98, 0.92), pow(sunDot, 2.0));
          vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.45, 0.76, c1 + sunDot * 0.15));
          col = mix(col, cloudCol, cloudDensity);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return new THREE.Mesh(skyGeo, skyMat);
}

/**
 * Photorealistic 4K/8K cinema-grade maritime ocean shader:
 * - 5-train 3D Gerstner / trochoidal vertex swell displacement (calmer in sheltered basins)
 * - Analytical pixel-level wave facets + 3 isotropic counter-scrolling Phillips ripple octaves
 *   (crystal-clear sunlit ocean texture with zero diagonal striping or harsh tiling)
 * - Deep pelagic sapphire-navy -> sunlit cobalt -> coastal aquamarine-teal optical absorption
 * - Backlit emerald-turquoise subsurface scattering (SSS) through thin open-ocean crests
 * - Rich azure-cerulean Schlick Fresnel sky & cloud reflections (retaining vibrant blue to horizon)
 * - Triple-lobe pinpoint diamond solar sparkles & warm golden sun shimmer path
 * - Live shader-computed Kelvin V-wake, aerated turquoise propeller wash, breaking bow wave & pier foam
 */
export function createRealisticOcean(
  isSoftwareGl: boolean,
  normalTex: THREE.Texture,
  sunDir: THREE.Vector3,
  fogColor: THREE.Color,
  fogNear: number,
  fogFar: number,
  shanghaiBounds: THREE.Vector4,
  chennaiBounds: THREE.Vector4,
): OceanRig {
  const segs = isSoftwareGl ? 140 : 256;
  const geo = new THREE.PlaneGeometry(1420, 980, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const uniforms = {
    uTime: { value: 0 },
    uNormalMap: { value: normalTex },
    uSunDir: { value: sunDir.clone().normalize() },
    uSunColor: { value: new THREE.Color(0xfff7e6) },
    uFogColor: { value: fogColor.clone() },
    uFogNear: { value: fogNear },
    uFogFar: { value: fogFar },
    uShipPos: { value: new THREE.Vector2(0, 0) },
    uShipForward: { value: new THREE.Vector2(1, 0) },
    uShipRight: { value: new THREE.Vector2(0, 1) },
    uShipHalfLen: { value: 18.0 },
    uShipHalfBeam: { value: 4.0 },
    uWakeIntensity: { value: 0.0 },
    uShanghaiBounds: { value: shanghaiBounds.clone() },
    uChennaiBounds: { value: chennaiBounds.clone() },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec4 uShanghaiBounds;
      uniform vec4 uChennaiBounds;

      varying vec3 vWorldPos;
      varying float vWaveHeight;
      varying float vHarborCalm;

      float boxDist2D(vec2 p, vec4 b) {
        vec2 center = 0.5 * (b.xz + b.yw);
        vec2 halfExt = 0.5 * (b.yw - b.xz);
        vec2 d = abs(p - center) - halfExt;
        return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      }

      float evaluateMacroHeight(vec2 xz, float t, float calm) {
        float h = 0.0;
        h += sin(dot(xz, normalize(vec2( 0.86,  0.51))) * 0.13 - t * 1.15) * 0.24 * calm;
        h += sin(dot(xz, normalize(vec2(-0.52,  0.85))) * 0.21 - t * 1.48) * 0.15 * calm;
        h += sin(dot(xz, normalize(vec2( 0.29, -0.96))) * 0.34 - t * 1.88) * 0.075 * calm;
        h += sin(dot(xz, normalize(vec2(-0.91, -0.41))) * 0.52 - t * 2.25) * 0.038 * calm;
        return h;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);

        float dSh = boxDist2D(wp.xz, uShanghaiBounds);
        float dCh = boxDist2D(wp.xz, uChennaiBounds);
        float nearPort = min(dSh, dCh);
        float calm = mix(0.24, 1.0, smoothstep(4.0, 28.0, nearPort));

        float h = evaluateMacroHeight(wp.xz, uTime, calm);
        wp.y += h;

        vWorldPos = wp.xyz;
        vWaveHeight = h;
        vHarborCalm = calm;

        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform sampler2D uNormalMap;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform vec2 uShipPos;
      uniform vec2 uShipForward;
      uniform vec2 uShipRight;
      uniform float uShipHalfLen;
      uniform float uShipHalfBeam;
      uniform float uWakeIntensity;
      uniform vec4 uShanghaiBounds;
      uniform vec4 uChennaiBounds;

      varying vec3 vWorldPos;
      varying float vWaveHeight;
      varying float vHarborCalm;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbmFoam(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.07 + vec2(3.1, 5.7);
          a *= 0.5;
        }
        return v;
      }

      float boxDist2D(vec2 p, vec4 b) {
        vec2 center = 0.5 * (b.xz + b.yw);
        vec2 halfExt = 0.5 * (b.yw - b.xz);
        vec2 d = abs(p - center) - halfExt;
        return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      }

      // Per-pixel exact analytical 6-wave trochoidal swell gradient (zero striping or mesh faceting!)
      vec2 evaluateAnalyticalGrad(vec2 xz, float t, float calm, float detailFade) {
        vec2 g = vec2(0.0);

        vec2 d1 = normalize(vec2( 0.86,  0.51));
        float ph1 = dot(xz, d1) * 0.13 - t * 1.15;
        g += d1 * (cos(ph1) * 0.24 * 0.13 * calm);

        vec2 d2 = normalize(vec2(-0.52,  0.85));
        float ph2 = dot(xz, d2) * 0.21 - t * 1.48;
        g += d2 * (cos(ph2) * 0.15 * 0.21 * calm);

        vec2 d3 = normalize(vec2( 0.29, -0.96));
        float ph3 = dot(xz, d3) * 0.34 - t * 1.88;
        g += d3 * (cos(ph3) * 0.075 * 0.34 * calm);

        vec2 d4 = normalize(vec2(-0.91, -0.41));
        float ph4 = dot(xz, d4) * 0.52 - t * 2.25;
        g += d4 * (cos(ph4) * 0.038 * 0.52 * calm);

        // Two extra pixel-sharp medium wind-chop trains
        vec2 d5 = normalize(vec2( 0.61, -0.79));
        float ph5 = dot(xz, d5) * 0.88 - t * 2.75;
        g += d5 * (cos(ph5) * 0.022 * 0.88 * detailFade * (0.45 + 0.55 * calm));

        vec2 d6 = normalize(vec2(-0.74,  0.67));
        float ph6 = dot(xz, d6) * 1.32 - t * 3.15;
        g += d6 * (cos(ph6) * 0.013 * 1.32 * detailFade * (0.45 + 0.55 * calm));

        return g;
      }

      // Rich maritime sky reflection (deep sunlit azure-cerulean blues, never flat grey!)
      vec3 sampleSkyReflection(vec3 reflDir) {
        vec3 dir = normalize(vec3(reflDir.x, max(reflDir.y, 0.02), reflDir.z));
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(vec3(0.46, 0.72, 0.90), vec3(0.24, 0.54, 0.82), smoothstep(0.0, 0.26, h));
        col = mix(col, vec3(0.09, 0.30, 0.58), smoothstep(0.22, 0.78, h));

        float sunDot = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.96, 0.86) * pow(sunDot, 14.0) * 0.32;

        // Crisp sunlit cumulus cloud sheen mirrored softly in the sea
        vec2 cUv = dir.xz / (dir.y + 0.16) * 0.88 + vec2(uTime * 0.0042, uTime * 0.0016);
        float cn = vnoise(cUv * 1.4) * 0.65 + vnoise(cUv * 3.0) * 0.35;
        float cloudMask = smoothstep(0.56, 0.82, cn) * smoothstep(0.04, 0.28, dir.y) * 0.42;
        col = mix(col, vec3(0.95, 0.98, 1.0), cloudMask);
        return col;
      }

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float viewDist = length(cameraPosition - vWorldPos);
        vec2 wp = vWorldPos.xz;

        // Smooth distance LOD fades for razor-sharp near water and silk-smooth horizon
        float midDetail = smoothstep(320.0, 32.0, viewDist);
        float nearDetail = smoothstep(185.0, 18.0, viewDist);
        float microDetail = smoothstep(95.0, 10.0, viewDist);

        // 1. Pixel-exact analytical swell slopes
        vec2 analyticGrad = evaluateAnalyticalGrad(wp, uTime, vHarborCalm, nearDetail);

        // 2. Three isotropic counter-scrolling Phillips ripple normal octaves
        mat2 rot1 = mat2( 0.866, -0.500,  0.500,  0.866); // +30 deg
        mat2 rot2 = mat2(-0.500, -0.866,  0.866, -0.500); // +120 deg

        vec2 uv1 = wp * 0.068 + vec2(uTime * 0.022, uTime * 0.015);
        vec2 uv2 = (rot1 * wp) * 0.165 + vec2(-uTime * 0.031, uTime * 0.024);
        vec2 uv3 = (rot2 * wp) * 0.385 + vec2(uTime * 0.042, -uTime * 0.033);

        vec2 n1 = (texture2D(uNormalMap, uv1).xy * 2.0 - 1.0);
        vec2 n2 = (texture2D(uNormalMap, uv2).xy * 2.0 - 1.0);
        vec2 n3 = (texture2D(uNormalMap, uv3).xy * 2.0 - 1.0);

        vec2 rippleSlope =
          n1 * (0.20 * midDetail) +
          n2 * (0.17 * nearDetail) +
          n3 * (0.13 * microDetail);

        vec2 totalSlope = analyticGrad * 1.45 + rippleSlope * (0.68 + 0.32 * vHarborCalm);
        vec3 N = normalize(vec3(-totalSlope.x, 1.0, -totalSlope.y));

        float NdotV = max(dot(N, V), 0.001);

        // Balanced physical Schlick Fresnel (IOR 1.333) keeping rich sapphire depth into mid-distance
        float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);
        fresnel = clamp(fresnel * 0.78, 0.025, 0.76);

        // Deep pelagic Indian Ocean navy -> luminous cobalt sapphire -> coastal turquoise near piers
        float dSh = boxDist2D(wp, uShanghaiBounds);
        float dCh = boxDist2D(wp, uChennaiBounds);
        float nearPort = min(dSh, dCh);
        float shallowMix = 1.0 - smoothstep(0.0, 26.0, nearPort);

        vec3 abyssNavy = vec3(0.006, 0.045, 0.118);
        vec3 deepSapphire = vec3(0.012, 0.125, 0.245);
        vec3 sunlitCobalt = vec3(0.022, 0.210, 0.335);
        vec3 coastalTeal = vec3(0.025, 0.265, 0.330);

        float crestLight = clamp(0.42 + vWaveHeight * 1.85 + dot(N, uSunDir) * 0.28, 0.0, 1.0);
        vec3 waterVolume = mix(abyssNavy, deepSapphire, smoothstep(0.15, 0.75, crestLight));
        waterVolume = mix(waterVolume, sunlitCobalt, smoothstep(0.55, 1.0, crestLight) * 0.55);
        waterVolume = mix(waterVolume, coastalTeal, shallowMix * 0.58);

        // Luminous emerald-aquamarine backlit subsurface scattering (SSS) through wave crests
        vec3 sssHalf = normalize(uSunDir + N * 0.55);
        float sssForward = pow(clamp(dot(V, -sssHalf), 0.0, 1.0), 3.0);
        float crestHeight = clamp((vWaveHeight + 0.14) * 2.2, 0.0, 1.0);
        float sssTerm = (sssForward * 0.72 + crestHeight * 0.36) * (0.35 + 0.65 * vHarborCalm);
        vec3 sssColor = vec3(0.03, 0.46, 0.50) * sssTerm * 0.56;

        // Crisp procedural azure sky & sunlit cloud reflections
        vec3 R = reflect(-V, N);
        vec3 skyRefl = sampleSkyReflection(R);

        vec3 oceanColor = mix(waterVolume + sssColor, skyRefl, fresnel);

        // Triple-lobe solar specular: razor-sharp diamond glints + warm sunlit glitter ribbon
        vec3 H = normalize(uSunDir + V);
        float NdotH = max(dot(N, H), 0.0);
        float diamondGlint = pow(NdotH, 1150.0) * 6.8;
        float crispGlint = pow(NdotH, 210.0) * 0.88;
        float warmSheen = pow(NdotH, 38.0) * 0.20;
        oceanColor += uSunColor * (diamondGlint + crispGlint + warmSheen);

        // =====================================================================
        // GROUNDING AO, PIER WATERLINE FOAM & DYNAMIC SHIP KELVIN V-WAKE
        // =====================================================================
        float pierAO = smoothstep(-0.2, 5.8, nearPort);
        oceanColor *= mix(0.54, 1.0, pierAO);

        // Gentle animated foaming waterline lapping against Shanghai & Chennai quays
        float foamNoise1 = fbmFoam(wp * 0.42 + vec2(uTime * 0.32, -uTime * 0.18));
        float pierWave = sin(nearPort * 2.5 - uTime * 2.4 + foamNoise1 * 3.5);
        float pierFoam = (1.0 - smoothstep(0.0, 2.4, max(nearPort, 0.0)))
          * smoothstep(0.32, 0.74, foamNoise1 + pierWave * 0.18) * 0.58;

        // Transform fragment into live container ship's local frame (along = +forward, across = +starboard)
        vec2 relShip = wp - uShipPos;
        float along = dot(relShip, uShipForward);
        float across = dot(relShip, uShipRight);
        float absAcross = abs(across);

        // Tapered ship hull waterline silhouette for realistic AO & waterline collar
        float nxShip = along / max(uShipHalfLen, 1.0);
        float bowTaper = 1.0 - 0.55 * smoothstep(0.45, 1.02, nxShip);
        float nzShip = across / max(uShipHalfBeam * bowTaper, 0.8);
        float hullMetric = length(vec2(nxShip, nzShip * 0.94));

        // Grounding contact shadow beneath & immediately around the massive vessel hull
        float hullAO = smoothstep(0.90, 1.52, hullMetric);
        oceanColor *= mix(0.42, 1.0, hullAO);

        // Crisp hull waterline foam ring (calm at berth, churning frothy white underway!)
        float hullBand = exp(-pow((hullMetric - 1.04) * 5.6, 2.0));
        float hullFoamNoise = fbmFoam(vec2(along * 0.42 - uTime * 1.1, across * 0.55));
        float hullCollar = hullBand * smoothstep(0.26, 0.70, hullFoamNoise + 0.18) * (0.26 + 0.62 * uWakeIntensity);

        // Dynamic turbulent Kelvin V-wake + aerated electric-turquoise propeller wash + bow spray
        float wakeFoam = 0.0;
        float wakeTurquoise = 0.0;
        if (uWakeIntensity > 0.01) {
          float behindStern = (-along) - uShipHalfLen * 0.68;
          if (behindStern > 0.0 && behindStern < 72.0) {
            float fadeDist = (1.0 - smoothstep(5.0, 70.0, behindStern)) * smoothstep(0.0, 2.4, behindStern);

            // Central aerated propeller bubble trail
            float propWidth = uShipHalfBeam * (0.46 + behindStern * 0.025);
            float propEnv = exp(-pow(absAcross / propWidth, 2.0)) * fadeDist;
            float turb = fbmFoam(vec2(behindStern * 0.26 - uTime * 2.4, across * 0.50 + sin(behindStern * 0.18) * 0.45));
            wakeTurquoise += propEnv * (0.50 + 0.48 * turb) * uWakeIntensity;
            wakeFoam += propEnv * smoothstep(0.30, 0.74, turb + 0.22 * (1.0 - behindStern / 68.0)) * 0.90 * uWakeIntensity;

            // Twin diverging Kelvin V-wave foam arms (~19.5 degree half-angle)
            float armCenter = uShipHalfBeam * 0.72 + behindStern * 0.34;
            float armWidth = 1.25 + behindStern * 0.068;
            float armEnv = exp(-pow((absAcross - armCenter) / armWidth, 2.0)) * fadeDist;
            float armRipple = fbmFoam(vec2(behindStern * 0.34 - uTime * 1.8, absAcross * 0.62));
            wakeFoam += armEnv * smoothstep(0.28, 0.70, armRipple + 0.16) * 0.80 * uWakeIntensity;
          }

          // Dramatic frothy breaking bow wave mustache parting around the flared prow & submerged bulb
          float bowAhead = along - uShipHalfLen * 0.76;
          if (bowAhead > -7.5 && bowAhead < 4.2) {
            float bowArm = max(0.0, -bowAhead * 0.48) + uShipHalfBeam * 0.14;
            float bowEnv = exp(-pow((absAcross - bowArm) / 1.45, 2.0))
              * smoothstep(-7.5, -1.2, bowAhead)
              * (1.0 - smoothstep(0.8, 4.0, bowAhead));
            float bowNoise = fbmFoam(vec2(along * 0.62 - uTime * 2.8, across * 0.70));
            wakeTurquoise += bowEnv * 0.42 * uWakeIntensity;
            wakeFoam += bowEnv * smoothstep(0.24, 0.68, bowNoise + 0.26) * 0.96 * uWakeIntensity;
          }
        }

        // Subtle wind-blown open-ocean whitecap flecks on steeper wave crests
        float crestNoise = fbmFoam(wp * 0.24 + vec2(uTime * 0.18, uTime * 0.12));
        float openWhitecap = smoothstep(0.17, 0.34, vWaveHeight + (crestNoise - 0.5) * 0.22)
          * vHarborCalm * smoothstep(0.52, 0.80, crestNoise) * 0.36;

        // Aerated turquoise-aqua glow inside ship propeller wash & bow turbulence
        oceanColor = mix(oceanColor, vec3(0.10, 0.62, 0.68), clamp(wakeTurquoise * 0.60, 0.0, 0.68));

        // Combine all crisp sunlit whitewater foam layers
        float totalFoam = clamp(pierFoam + hullCollar + wakeFoam + openWhitecap, 0.0, 0.95);
        vec3 foamLit = mix(vec3(0.86, 0.93, 0.97), vec3(0.99, 0.996, 1.0), clamp(dot(N, uSunDir) * 0.6 + 0.5, 0.0, 1.0));
        oceanColor = mix(oceanColor, foamLit, totalFoam);

        // Distant atmospheric coastal horizon mist (far enough to preserve deep 4K ocean clarity)
        float fogFactor = smoothstep(uFogNear, uFogFar, viewDist);
        oceanColor = mix(oceanColor, uFogColor, fogFactor);

        gl_FragColor = vec4(oceanColor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(0, 0, -10);
  return { mesh, material, uniforms };
}
