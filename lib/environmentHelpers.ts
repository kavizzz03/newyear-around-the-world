import * as THREE from "three";
import { getAdaptiveRenderProfile } from "@/lib/devicePerformance";

export type CameraPreset = "hero" | "waterfront" | "aerial";

export interface MovingVehicle {
  mesh: THREE.Object3D;
  axis: "x" | "z";
  min: number;
  max: number;
  speed: number;
}

export interface BobbingBoat {
  mesh: THREE.Object3D;
  baseY: number;
  phase: number;
}

export interface StageAnimData {
  ledStrips: { mat: THREE.MeshBasicMaterial; offset: number }[];
  lotusMats: THREE.MeshStandardMaterial[];
  lasers: { mesh: THREE.Object3D; baseAng: number; speed: number; tilt: number }[];
  fountains: { mesh: THREE.Mesh; phase: number; maxH: number }[];
  sparkles: { mesh: THREE.Mesh; seed: number }[];
  wheel: THREE.Object3D | null;
  ball: THREE.Object3D | null;
  searchlight: THREE.Object3D | null;
  confetti: THREE.Points | null;
  waterfallSparks: THREE.Points | null;
  waterMaterial: THREE.ShaderMaterial | null;
  skyMaterial: THREE.ShaderMaterial | null;
  bellRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; progress: number }[];
  tierJets: { mesh: THREE.Mesh; phase: number }[];
  vehicles: MovingVehicle[];
  boats: BobbingBoat[];
  cameraPresets: Record<
    CameraPreset,
    { pos: THREE.Vector3; target: THREE.Vector3 }
  >;
}

export interface BuildContext {
  scene: THREE.Scene;
  animData: StageAnimData;
  textures: THREE.Texture[];
  facadeTex1: THREE.CanvasTexture;
  facadeTex2: THREE.CanvasTexture;
  accent1: string;
  accent2: string;
}

/** High-detail architectural glass skyscraper window texture */
export function createFacadeTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  // Dark metallic glass base
  const grad = ctx.createLinearGradient(0, 0, 256, 512);
  grad.addColorStop(0, "#081224");
  grad.addColorStop(0.5, "#0d1b33");
  grad.addColorStop(1, "#060d1c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Structural vertical mullions & floor slab bands
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const cols = 12;
  const rows = 40;
  const padX = 256 / cols;
  const padY = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Occasional dark mechanical floor
    if (r % 13 === 0) {
      ctx.fillStyle = "#040812";
      ctx.fillRect(0, r * padY, 256, padY);
      continue;
    }
    const floorLitBias = Math.random() > 0.25 ? 0.58 : 0.22;
    for (let col = 0; col < cols; col++) {
      if (Math.random() < floorLitBias) {
        const roll = Math.random();
        if (roll < 0.5) ctx.fillStyle = "rgba(254, 243, 199, 0.9)";
        else if (roll < 0.78) ctx.fillStyle = "rgba(186, 230, 253, 0.82)";
        else if (roll < 0.9) ctx.fillStyle = "rgba(251, 191, 36, 0.85)";
        else ctx.fillStyle = accentHex;
        ctx.fillRect(col * padX + 2.5, r * padY + 2.5, padX - 5, padY - 5);
      } else {
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fillRect(col * padX + 2.5, r * padY + 2.5, padX - 5, padY - 5);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Times Square vibrant glowing LED billboard texture */
export function createBillboardTexture(
  headline: string,
  subline: string,
  bgA: string,
  bgB: string,
  fg: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, bgA);
  grad.addColorStop(1, bgB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle LED scanlines
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.fillStyle = fg;
  ctx.font = "bold 96px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(headline, 256, 112);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px monospace";
  ctx.fillText(subline, 256, 196);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Photorealistic Night Sky Dome Shader with glowing urban horizon haze & firework bounce */
export function addAtmosphericSkyDome(ctx: BuildContext, horizonHex: string): void {
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color(0x020510) },
      uMidColor: { value: new THREE.Color(0x08132d) },
      uHorizonColor: { value: new THREE.Color(horizonHex) },
      uFlashColor: { value: new THREE.Color(0xfbbf24) },
      uFlashIntensity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uFlashColor;
      uniform float uFlashIntensity;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor * 0.42, uMidColor, smoothstep(0.0, 0.24, h));
        col = mix(col, uTopColor, smoothstep(0.2, 0.72, h));
        col += uFlashColor * uFlashIntensity * 0.14 * (1.0 - smoothstep(0.0, 0.65, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(155, 32, 24), skyMat);
  ctx.scene.add(dome);
  ctx.animData.skyMaterial = skyMat;

  // Luminous Moon with soft halo in upper sky
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  moon.position.set(54, 58, -96);
  ctx.scene.add(moon);

  const moonGlow = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 20, 20),
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonGlow.position.copy(moon.position);
  ctx.scene.add(moonGlow);

  // Twinkling Star Dome
  const sCount = 1900;
  const sPos = new Float32Array(sCount * 3);
  const sCol = new Float32Array(sCount * 3);
  const starPalette = [
    new THREE.Color(0xf8fafc),
    new THREE.Color(0xbae6fd),
    new THREE.Color(0xfef08a),
  ];
  for (let i = 0; i < sCount; i++) {
    const r = 110 + Math.random() * 35;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    sPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    sPos[i * 3 + 1] = r * Math.cos(phi);
    sPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = starPalette[i % starPalette.length];
    sCol[i * 3] = c.r;
    sCol[i * 3 + 1] = c.g;
    sCol[i * 3 + 2] = c.b;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute("color", new THREE.BufferAttribute(sCol, 3));
  ctx.scene.add(
    new THREE.Points(
      sGeo,
      new THREE.PointsMaterial({
        size: 0.38,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    )
  );
}

/** Realistic animated reflective ocean / river / lake water shader */
export function addReflectiveWater(
  ctx: BuildContext,
  accentA: string,
  accentB: string
): void {
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlashColor: { value: new THREE.Color(0xfbbf24) },
      uFlashIntensity: { value: 0 },
      uAccentA: { value: new THREE.Color(accentA) },
      uAccentB: { value: new THREE.Color(accentB) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec3 pos = position;
        float w1 = sin(pos.x * 0.35 + uTime * 1.5) * 0.11;
        float w2 = cos(pos.y * 0.45 - uTime * 1.2) * 0.09;
        float w3 = sin((pos.x + pos.y) * 0.22 + uTime * 0.9) * 0.06;
        pos.z += w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uFlashColor;
      uniform float uFlashIntensity;
      uniform vec3 uAccentA;
      uniform vec3 uAccentB;
      varying vec3 vWorldPos;
      void main() {
        float dist = length(vWorldPos.xz);
        float r1 = sin(vWorldPos.x * 1.9 + uTime * 2.4) * cos(vWorldPos.z * 2.3 - uTime * 1.8);
        float r2 = sin(vWorldPos.x * 4.2 - uTime * 1.7 + vWorldPos.z * 2.8);
        float shimmer = smoothstep(0.35, 0.96, (r1 + r2) * 0.5 + 0.5);

        // Stretched vertical city-light reflections in the foreground water
        float columnMask = exp(-abs(vWorldPos.x) * 0.08) * smoothstep(-6.0, 42.0, vWorldPos.z);
        float sideColumns = exp(-abs(abs(vWorldPos.x) - 12.0) * 0.14) * smoothstep(-4.0, 35.0, vWorldPos.z);

        vec3 deepWater = vec3(0.012, 0.036, 0.088);
        vec3 centerReflect = mix(uAccentA, uAccentB, 0.4 + 0.3 * sin(uTime * 0.6)) * columnMask * (0.35 + shimmer * 0.85);
        vec3 sideReflect = vec3(0.95, 0.72, 0.32) * sideColumns * (0.2 + shimmer * 0.55);
        vec3 ambientGlow = vec3(0.06, 0.16, 0.34) * exp(-dist * 0.038) * (0.5 + shimmer * 0.5);
        vec3 flashReflect = uFlashColor * uFlashIntensity * (0.26 + shimmer * 0.65) * exp(-dist * 0.022);

        float fogFactor = smoothstep(32.0, 118.0, dist);
        vec3 color = deepWater + ambientGlow + centerReflect + sideReflect + flashReflect;
        color = mix(color, vec3(0.015, 0.03, 0.075), fogFactor);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const segs = getAdaptiveRenderProfile().waterSegments;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(280, 280, segs, segs),
    waterMat
  );
  water.rotation.x = -Math.PI / 2;
  ctx.scene.add(water);
  ctx.animData.waterMaterial = waterMat;
}

/** Distant 360-degree metropolitan horizon skyline ring (eliminates empty background void) */
export function addDistantSkylineRing(
  ctx: BuildContext,
  radius = 68,
  count = 46,
  maxHeight = 16
): void {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0a1326,
    emissive: 0x1e293b,
    emissiveIntensity: 0.35,
    roughness: 0.8,
  });
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    // Keep front camera viewing corridor clear
    if (Math.sin(ang) > 0.45) continue;
    const h = 3.5 + Math.pow(Math.random(), 1.4) * maxHeight;
    const w = 2.6 + Math.random() * 4.2;
    const d = 2.6 + Math.random() * 3.8;
    const dist = radius + (Math.random() - 0.5) * 14;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    box.position.set(Math.cos(ang) * dist, h / 2, Math.sin(ang) * dist);
    box.rotation.y = -ang;
    ctx.scene.add(box);

    // Occasional distant roof beacon
    if (h > maxHeight * 0.72) {
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      beacon.position.set(Math.cos(ang) * dist, h + 0.3, Math.sin(ang) * dist);
      ctx.scene.add(beacon);
    }
  }
}

/** Realistic architectural skyscraper with curtain wall, mechanical penthouse & roof beacon */
export function addRealisticSkyscraper(
  ctx: BuildContext,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  useSecondTex = false,
  crownHex?: string
): THREE.Mesh {
  // Reuse shared facade textures instead of cloning per building (saves 80% GPU VRAM on mobile!)
  const tex = useSecondTex ? ctx.facadeTex2 : ctx.facadeTex1;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.52,
    metalness: 0.78,
    roughness: 0.24,
  });

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, h / 2, z);
  ctx.scene.add(mesh);

  // Setback roof penthouse
  const pent = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.68, h * 0.08 + 0.6, d * 0.68),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.3 })
  );
  pent.position.set(x, h + (h * 0.08 + 0.6) / 2, z);
  ctx.scene.add(pent);

  // Illuminated architectural crown strip
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, 0.22, d + 0.14),
    new THREE.MeshBasicMaterial({ color: crownHex || ctx.accent2 })
  );
  crown.position.set(x, h + 0.1, z);
  ctx.scene.add(crown);

  // Aviation strobe on tall skyscrapers
  if (h >= 15) {
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.08, 2.4, 6),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8 })
    );
    mast.position.set(x, h + h * 0.08 + 1.8, z);
    ctx.scene.add(mast);

    const strobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    strobe.position.set(x, h + h * 0.08 + 3.0, z);
    ctx.scene.add(strobe);
  }

  return mesh;
}

/** Waterfront stone embankment promenade with warm streetlamps */
export function addWaterfrontPromenade(
  ctx: BuildContext,
  width: number,
  zCenter: number,
  depth = 5.5,
  isGreenLawn = false
): void {
  // Seawall embankment
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.9, depth),
    new THREE.MeshStandardMaterial({
      color: isGreenLawn ? 0x0f3b22 : 0x1e293b,
      roughness: 0.78,
    })
  );
  wall.position.set(0, 0.45, zCenter);
  ctx.scene.add(wall);

  // Glowing waterfront edge handrail trim
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.12, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
  );
  edge.position.set(0, 0.96, zCenter + depth / 2 - 0.12);
  ctx.scene.add(edge);

  // Row of warm promenade streetlamps
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const step = 6.5;
  for (let x = -width / 2 + 3; x <= width / 2 - 3; x += step) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6), poleMat);
    pole.position.set(x, 2.2, zCenter + depth / 2 - 0.6);
    ctx.scene.add(pole);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbMat);
    bulb.position.set(x, 3.55, zCenter + depth / 2 - 0.6);
    ctx.scene.add(bulb);
  }
}

/** Tropical palm trees along coastal boulevards (Colombo, Dubai, Rio, Singapore, LA) */
export function addTropicalPalms(
  ctx: BuildContext,
  positions: [number, number][]
): void {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452c1e, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    emissive: 0x064e3b,
    emissiveIntensity: 0.35,
    roughness: 0.7,
  });

  positions.forEach(([x, z], idx) => {
    const g = new THREE.Group();
    const h = 3.2 + (idx % 3) * 0.65;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, h, 6), trunkMat);
    trunk.position.y = h / 2;
    trunk.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.09;
    g.add(trunk);

    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 4), leafMat);
      frond.position.set(Math.cos(ang) * 0.7, h + 0.1, Math.sin(ang) * 0.7);
      frond.rotation.z = -Math.cos(ang) * 1.15;
      frond.rotation.x = Math.sin(ang) * 1.15;
      g.add(frond);
    }
    g.position.set(x, 0.85, z);
    ctx.scene.add(g);
  });
}

/** Festive fairy-lit avenue trees (New Delhi, Paris, London, Berlin, NYC, Tokyo) */
export function addAvenueTrees(
  ctx: BuildContext,
  positions: [number, number][]
): void {
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.9 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    emissive: 0x065f46,
    emissiveIntensity: 0.32,
  });
  const fairyMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  positions.forEach(([x, z], idx) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 6), trunkMat);
    trunk.position.set(x, 0.75, z);
    ctx.scene.add(trunk);

    const canopy = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.25 + (idx % 2) * 0.25, 1),
      canopyMat
    );
    canopy.position.set(x, 2.35, z);
    ctx.scene.add(canopy);

    // Warm fairy light speckles in canopy
    const lightDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), fairyMat);
    lightDot.position.set(x + 0.5, 2.6, z + 0.65);
    ctx.scene.add(lightDot);
  });
}

/** Live moving boulevard / bridge car headlight & taillight traffic streaks */
export function addMovingTraffic(
  ctx: BuildContext,
  zLine: number,
  minX: number,
  maxX: number,
  count = 14,
  y = 1.08
): void {
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  for (let i = 0; i < count; i++) {
    const goingRight = i % 2 === 0;
    const car = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.22, 0.32),
      goingRight ? whiteMat : redMat
    );
    const x = minX + Math.random() * (maxX - minX);
    car.position.set(x, y, zLine + (goingRight ? -0.45 : 0.45));
    ctx.scene.add(car);
    ctx.animData.vehicles.push({
      mesh: car,
      axis: "x",
      min: minX,
      max: maxX,
      speed: (goingRight ? 1 : -1) * (0.09 + Math.random() * 0.08),
    });
  }
}

/** Illuminated bobbing harbour yachts / New Year cruise boats */
export function addHarbourYachts(
  ctx: BuildContext,
  positions: [number, number, number][]
): void {
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.4,
    roughness: 0.4,
  });
  const cabinLightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const navCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  positions.forEach(([x, z, rotY], idx) => {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.85), hullMat);
    boat.add(hull);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, 0.62), cabinLightMat);
    cabin.position.set(-0.1, 0.34, 0);
    boat.add(cabin);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 1.4, 6),
      hullMat
    );
    mast.position.set(0.2, 0.9, 0);
    boat.add(mast);

    const mastTip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), navCyanMat);
    mastTip.position.set(0.2, 1.6, 0);
    boat.add(mastTip);

    boat.position.set(x, 0.25, z);
    boat.rotation.y = rotY;
    ctx.scene.add(boat);
    ctx.animData.boats.push({ mesh: boat, baseY: 0.25, phase: idx * 1.1 });
  });
}

/** Glowing celebratory crowd silhouettes along promenade / beach / square */
export function addCrowdLights(
  ctx: BuildContext,
  startX: number,
  endX: number,
  z: number,
  count = 80,
  y = 1.05
): void {
  const pts: number[] = [];
  const cols: number[] = [];
  const palette = [
    new THREE.Color(0xfef08a),
    new THREE.Color(0x38bdf8),
    new THREE.Color(0xf472b6),
    new THREE.Color(0xffffff),
  ];
  for (let i = 0; i < count; i++) {
    pts.push(
      startX + Math.random() * (endX - startX),
      y + Math.random() * 0.28,
      z + (Math.random() - 0.5) * 2.4
    );
    const c = palette[i % palette.length];
    cols.push(c.r, c.g, c.b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  ctx.scene.add(
    new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.36,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
      })
    )
  );
}

/** Volumetric sweeping sky lasers */
export function addVolumetricLasers(
  ctx: BuildContext,
  originY: number,
  count: number,
  hexA: number,
  hexB: number,
  tilt = 0.52,
  z = -3
): void {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const beamGeo = new THREE.CylinderGeometry(0.07, 0.65, 48, 10, 1, true);
    beamGeo.translate(0, 24, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? hexA : hexB,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0, originY, z);
    beam.rotation.z = tilt;
    beam.rotation.y = ang;
    ctx.scene.add(beam);
    ctx.animData.lasers.push({
      mesh: beam,
      baseAng: ang,
      speed: 0.62 + (i % 3) * 0.14,
      tilt,
    });
  }
}
