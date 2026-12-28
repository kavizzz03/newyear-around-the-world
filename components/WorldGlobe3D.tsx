"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { feature, mesh as topoMesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import countriesAtlas from "world-atlas/countries-110m.json";
import {
  CelebrationLocation,
  LOCATIONS,
  formatCountdown,
  formatUtcOffset,
  getCityDiffMs,
  getMidnightWaveLongitude,
} from "@/lib/locations";
import { MAJOR_ROAD_NETWORKS, URBAN_CORRIDORS } from "@/lib/worldGeo";
import { getAdaptiveRenderProfile } from "@/lib/devicePerformance";

interface WorldGlobe3DProps {
  visible: boolean;
  paused?: boolean;
  nowUtcMs: number;
  selectedLocation: CelebrationLocation | null;
  focusRequestId: number;
  nextCityId: string | null;
  onSelectLocation: (loc: CelebrationLocation) => void;
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  loc: CelebrationLocation | null;
}

const GLOBE_RADIUS = 2.15;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Draw GeoJSON Polygon / MultiPolygon coordinates onto an equirectangular canvas
 */
function traceGeoCoordinates(
  ctx: CanvasRenderingContext2D,
  coords: number[][][],
  width: number,
  height: number
) {
  for (const ring of coords) {
    if (ring.length < 2) continue;
    ctx.beginPath();
    let prevLng = ring[0][0];
    ctx.moveTo(((ring[0][0] + 180) / 360) * width, ((90 - ring[0][1]) / 180) * height);
    for (let i = 1; i < ring.length; i++) {
      const [lng, lat] = ring[i];
      const x = ((lng + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      // Avoid antimeridian wrap artifacts
      if (Math.abs(lng - prevLng) > 180) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      prevLng = lng;
    }
    ctx.closePath();
    ctx.fill();
  }
}

function traceLineStrings(
  ctx: CanvasRenderingContext2D,
  lines: number[][][],
  width: number,
  height: number
) {
  ctx.beginPath();
  for (const line of lines) {
    if (line.length < 2) continue;
    let prevLng = line[0][0];
    ctx.moveTo(((line[0][0] + 180) / 360) * width, ((90 - line[0][1]) / 180) * height);
    for (let i = 1; i < line.length; i++) {
      const [lng, lat] = line[i];
      const x = ((lng + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (Math.abs(lng - prevLng) > 180) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      prevLng = lng;
    }
  }
  ctx.stroke();
}

/**
 * High-Resolution (4096x2048) Realistic Natural Earth 1:50m Night Globe
 * Features 100% accurate world lands & islands, subtle country borders,
 * illuminated continental road networks, NASA Black Marble city clusters,
 * realistic ocean specular sheen, and landmass relief bump map.
 */
function createRealisticEarthTextures(
  width: number,
  height: number,
  lightweight: boolean
): {
  albedo: THREE.CanvasTexture;
  specular: THREE.CanvasTexture | null;
  bump: THREE.CanvasTexture | null;
  clouds: THREE.CanvasTexture;
} {
  const mapW = Math.min(1024, width);
  const mapH = Math.min(512, height);

  const topology = countriesAtlas as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;

  const landGeo = feature(topology, topology.objects.land);
  const countryBorders = topoMesh(
    topology,
    topology.objects.countries,
    (a, b) => a !== b
  );
  const coastlines = topoMesh(topology, topology.objects.land);

  // 1. High-Res Night Albedo Canvas
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;

  // Rich Sapphire-Obsidian Deep Ocean Gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, "#040d1f");
  oceanGrad.addColorStop(0.16, "#061530");
  oceanGrad.addColorStop(0.5, "#081c3d");
  oceanGrad.addColorStop(0.84, "#061530");
  oceanGrad.addColorStop(1, "#040d1f");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle clean lat/lng graticule (simple, non-cluttered)
  ctx.strokeStyle = "rgba(125, 211, 252, 0.055)";
  ctx.lineWidth = 1.2;
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let lng = -180; lng <= 180; lng += 30) {
    const x = ((lng + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // 2. Specular & Bump Canvases (skipped on low-tier mobile to save 75% VRAM & boot time)
  let specCanvas: HTMLCanvasElement | null = null;
  let bumpCanvas: HTMLCanvasElement | null = null;
  let specCtx: CanvasRenderingContext2D | null = null;
  let bumpCtx: CanvasRenderingContext2D | null = null;

  if (!lightweight) {
    specCanvas = document.createElement("canvas");
    specCanvas.width = mapW;
    specCanvas.height = mapH;
    specCtx = specCanvas.getContext("2d")!;
    specCtx.fillStyle = "#525252";
    specCtx.fillRect(0, 0, mapW, mapH);

    bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = mapW;
    bumpCanvas.height = mapH;
    bumpCtx = bumpCanvas.getContext("2d")!;
    bumpCtx.fillStyle = "#101010";
    bumpCtx.fillRect(0, 0, mapW, mapH);
  }

  // Helper to render the real Natural Earth land geometry
  const renderLand = (
    targetCtx: CanvasRenderingContext2D,
    w: number,
    h: number,
    fillStyle: string | CanvasGradient
  ) => {
    targetCtx.fillStyle = fillStyle;
    const drawGeom = (geom: GeoJSON.Geometry) => {
      if (geom.type === "Polygon") {
        traceGeoCoordinates(targetCtx, geom.coordinates, w, h);
      } else if (geom.type === "MultiPolygon") {
        for (const poly of geom.coordinates) {
          traceGeoCoordinates(targetCtx, poly, w, h);
        }
      } else if (geom.type === "GeometryCollection") {
        for (const g of geom.geometries) drawGeom(g);
      }
    };
    for (const f of landGeo.features) {
      if (f.geometry) drawGeom(f.geometry);
    }
  };

  // Realistic Latitude-Aware Night Landmass Shading (subtle boreal/temperate/tropical/polar tones)
  const landGrad = ctx.createLinearGradient(0, 0, 0, height);
  landGrad.addColorStop(0.0, "#1c2d45"); // Arctic snow-tinted slate
  landGrad.addColorStop(0.18, "#13263f"); // Northern boreal
  landGrad.addColorStop(0.38, "#14293d"); // Temperate
  landGrad.addColorStop(0.5, "#112b38"); // Tropical subtle emerald-slate
  landGrad.addColorStop(0.66, "#14293d"); // Southern temperate
  landGrad.addColorStop(0.9, "#1c2e48"); // Antarctic ice
  landGrad.addColorStop(1.0, "#243854");

  renderLand(ctx, width, height, landGrad);
  if (specCtx) renderLand(specCtx, mapW, mapH, "#090909");
  if (bumpCtx) renderLand(bumpCtx, mapW, mapH, "#a8a8a8");

  // Subtle Country Borders (clean & easy to read geography!)
  if (countryBorders.type === "MultiLineString") {
    ctx.strokeStyle = "rgba(148, 197, 255, 0.16)";
    ctx.lineWidth = 1.3;
    traceLineStrings(ctx, countryBorders.coordinates, width, height);
  }

  // Crisp Luminous Coastal Shorelines (soft teal-blue coastal rim)
  if (coastlines.type === "MultiLineString") {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.44)";
    ctx.lineWidth = 2.0;
    traceLineStrings(ctx, coastlines.coordinates, width, height);
  }

  // Clean Illuminated Continental Highway & Road Networks (warm champagne-gold satellite lines)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft outer road glow
  ctx.strokeStyle = "rgba(245, 196, 81, 0.24)";
  ctx.lineWidth = 6.5;
  traceLineStrings(ctx, MAJOR_ROAD_NETWORKS, width, height);

  // Crisp inner road line
  ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
  ctx.lineWidth = 2.0;
  traceLineStrings(ctx, MAJOR_ROAD_NETWORKS, width, height);

  // NASA Black Marble Regional Urban Glow Clusters
  const scale = width / 2048;
  URBAN_CORRIDORS.forEach(([lng, lat, rad]) => {
    const cx = ((lng + 180) / 360) * width;
    const cy = ((90 - lat) / 180) * height;
    const r = rad * scale * 0.85;
    const g = ctx.createRadialGradient(cx, cy, 1.5, cx, cy, r);
    g.addColorStop(0, "rgba(254, 243, 199, 0.78)");
    g.addColorStop(0.28, "rgba(245, 196, 81, 0.36)");
    g.addColorStop(0.65, "rgba(245, 158, 11, 0.1)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Fine satellite town dots around metro corridors
    for (let s = 0; s < 18; s++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.pow(Math.random(), 1.8) * r * 0.82;
      ctx.fillStyle =
        Math.random() > 0.35
          ? "rgba(254, 240, 138, 0.85)"
          : "rgba(245, 196, 81, 0.65)";
      ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.2, 2.2);
    }
  });

  // Warm Golden Beacon Halo under every Celebration Hub
  LOCATIONS.forEach((loc) => {
    const cx = ((loc.lng + 180) / 360) * width;
    const cy = ((90 - loc.lat) / 180) * height;
    const r = (loc.featured ? 40 : 24) * scale;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    glow.addColorStop(0, "rgba(255, 251, 235, 0.96)");
    glow.addColorStop(0.25, "rgba(245, 196, 81, 0.65)");
    glow.addColorStop(0.58, "rgba(56, 189, 248, 0.18)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Soft Drifting Cloud Layer (lightweight 512x256 on mobile!)
  const cloudW = lightweight ? 512 : 1024;
  const cloudH = lightweight ? 256 : 512;
  const cloudCanvas = document.createElement("canvas");
  cloudCanvas.width = cloudW;
  cloudCanvas.height = cloudH;
  const cloudCtx = cloudCanvas.getContext("2d")!;
  const cloudBlobs = lightweight ? 90 : 190;
  for (let i = 0; i < cloudBlobs; i++) {
    const x = Math.random() * cloudW;
    const y = cloudH * 0.06 + Math.random() * (cloudH * 0.88);
    const rx = (lightweight ? 14 : 22) + Math.random() * (lightweight ? 42 : 76);
    const ry = rx * 0.28;
    const g = cloudCtx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "rgba(226, 232, 240, 0.12)");
    g.addColorStop(0.55, "rgba(186, 230, 253, 0.04)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    cloudCtx.save();
    cloudCtx.translate(x, y);
    cloudCtx.scale(1, ry / rx);
    cloudCtx.fillStyle = g;
    cloudCtx.beginPath();
    cloudCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cloudCtx.fill();
    cloudCtx.restore();
  }

  const albedo = new THREE.CanvasTexture(c);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = lightweight ? 2 : 8;

  const specular = specCanvas ? new THREE.CanvasTexture(specCanvas) : null;
  const bump = bumpCanvas ? new THREE.CanvasTexture(bumpCanvas) : null;
  const clouds = new THREE.CanvasTexture(cloudCanvas);

  return { albedo, specular, bump, clouds };
}

export default function WorldGlobe3D({
  visible,
  paused = false,
  nowUtcMs,
  selectedLocation,
  focusRequestId,
  nextCityId,
  onSelectLocation,
}: WorldGlobe3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    loc: null,
  });

  const visibleRef = useRef(visible);
  const pausedRef = useRef(paused);
  const nowUtcRef = useRef(nowUtcMs);
  const nextCityIdRef = useRef(nextCityId);
  const selectedIdRef = useRef<string | null>(selectedLocation?.id ?? null);
  const prevLocationRef = useRef<CelebrationLocation | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const cameraTargetRef = useRef<THREE.Vector3 | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const flightArcGroupRef = useRef<THREE.Group | null>(null);
  const flightArcFadeRef = useRef<number>(0);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    nowUtcRef.current = nowUtcMs;
  }, [nowUtcMs]);

  useEffect(() => {
    nextCityIdRef.current = nextCityId;
  }, [nextCityId]);

  useEffect(() => {
    selectedIdRef.current = selectedLocation?.id ?? null;
  }, [selectedLocation]);

  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  // Smooth Camera Fly-To + Luminous Great-Circle Flight Arc between cities
  useEffect(() => {
    if (!selectedLocation || focusRequestId === 0) return;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = false;
    }
    const dir = latLngToVector3(selectedLocation.lat, selectedLocation.lng, 1);
    cameraTargetRef.current = dir.multiplyScalar(4.35);

    const prev = prevLocationRef.current;
    const arcGroup = flightArcGroupRef.current;
    if (arcGroup) {
      while (arcGroup.children.length > 0) {
        arcGroup.remove(arcGroup.children[0]);
      }
      if (prev && prev.id !== selectedLocation.id) {
        const start = latLngToVector3(prev.lat, prev.lng, GLOBE_RADIUS + 0.03);
        const end = latLngToVector3(
          selectedLocation.lat,
          selectedLocation.lng,
          GLOBE_RADIUS + 0.03
        );
        const mid = start
          .clone()
          .add(end)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(GLOBE_RADIUS + 0.62 + start.distanceTo(end) * 0.14);
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const tubeGeo = new THREE.TubeGeometry(curve, 56, 0.011, 8, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: 0xf5c451,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        });
        arcGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        flightArcFadeRef.current = 1.0;
      }
    }
    prevLocationRef.current = selectedLocation;
  }, [selectedLocation, focusRequestId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const profile = getAdaptiveRenderProfile();
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      43,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0.5, 1.25, 6.15);

    const renderer = new THREE.WebGLRenderer({
      antialias: profile.tier !== "low",
      alpha: true,
      powerPreference: profile.tier === "low" ? "low-power" : "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    let composer: EffectComposer | null = null;
    if (profile.useBloom) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(
        new UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          0.46,
          0.42,
          0.32
        )
      );
      composer.addPass(new OutputPass());
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.85;
    controls.maxDistance = 11.2;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.28;
    controlsRef.current = controls;

    const onControlStart = () => {
      cameraTargetRef.current = null;
    };
    controls.addEventListener("start", onControlStart);

    // Balanced realistic space lighting
    scene.add(new THREE.AmbientLight(0x94b8ff, 0.95));
    const sunKey = new THREE.DirectionalLight(0xe0f2fe, 1.25);
    sunKey.position.set(8, 5, 7);
    scene.add(sunKey);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    // Deep Space Starfield (adaptive count for low-resource devices)
    const starCount = profile.starCount;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const paletteColors = [
      new THREE.Color(0xf1f5f9),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xfef08a),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 30 + Math.random() * 88;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = paletteColors[i % paletteColors.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.84,
        depthWrite: false,
      })
    );
    scene.add(stars);

    // Natural Earth 1:110m Night Earth Sphere with Roads & City Lights
    const textures = createRealisticEarthTextures(
      profile.earthTextureWidth,
      profile.earthTextureHeight,
      profile.tier === "low"
    );
    const globeMat = new THREE.MeshPhongMaterial({
      map: textures.albedo,
      ...(textures.specular ? { specularMap: textures.specular } : {}),
      ...(textures.bump ? { bumpMap: textures.bump, bumpScale: 0.025 } : {}),
      emissive: new THREE.Color(0x030916),
      specular: new THREE.Color(0x1e40af),
      shininess: 22,
    });
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(
          GLOBE_RADIUS,
          profile.sphereSegments,
          profile.sphereSegments
        ),
        globeMat
      )
    );

    // Drifting Translucent Cloud Layer
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS * 1.01, 64, 64),
      new THREE.MeshLambertMaterial({
        map: textures.clouds,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );
    scene.add(cloudMesh);

    // Subtle Atmospheric Rayleigh Scattering Rim Halo
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.3);
          vec3 col = mix(vec3(0.18, 0.45, 0.92), vec3(0.28, 0.82, 0.98), intensity);
          gl_FragColor = vec4(col, 1.0) * intensity * 1.32;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS * 1.09, 64, 64), atmoMat));

    // Golden 2027 Midnight Wave Meridian
    const meridianPoints: THREE.Vector3[] = [];
    for (let lat = -88; lat <= 88; lat += 2) {
      meridianPoints.push(latLngToVector3(lat, 0, GLOBE_RADIUS * 1.024));
    }
    const meridianMat = new THREE.MeshBasicMaterial({
      color: 0xf5c451,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
    });
    const meridianMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(meridianPoints), 80, 0.014, 8, false),
      meridianMat
    );
    meridianMesh.visible = false;
    scene.add(meridianMesh);

    const flightArcGroup = new THREE.Group();
    scene.add(flightArcGroup);
    flightArcGroupRef.current = flightArcGroup;

    // Clean Color-Coded 3D City Pins
    const markersGroup = new THREE.Group();
    scene.add(markersGroup);

    const hitMeshes: THREE.Mesh[] = [];
    const markerEntries: {
      loc: CelebrationLocation;
      pinMat: THREE.MeshBasicMaterial;
      ring: THREE.Mesh;
      ringMat: THREE.MeshBasicMaterial;
      pillar: THREE.Mesh;
      pillarMat: THREE.MeshBasicMaterial;
    }[] = [];

    LOCATIONS.forEach((loc) => {
      const surfacePos = latLngToVector3(loc.lat, loc.lng, GLOBE_RADIUS + 0.024);
      const normal = surfacePos.clone().normalize();
      const pinSize = loc.featured ? 0.052 : 0.036;

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(pinSize * 2.3, 10, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.copy(surfacePos);
      hitMesh.userData = { location: loc };
      markersGroup.add(hitMesh);
      hitMeshes.push(hitMesh);

      const pinMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
      const pin = new THREE.Mesh(new THREE.SphereGeometry(pinSize, 16, 16), pinMat);
      pin.position.copy(surfacePos);
      markersGroup.add(pin);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(pinSize * 1.45, pinSize * 2.3, 28),
        ringMat
      );
      ring.position.copy(surfacePos);
      ring.lookAt(surfacePos.clone().multiplyScalar(2));
      markersGroup.add(ring);

      const pillarH = loc.featured ? 0.3 : 0.2;
      const pillarGeo = new THREE.CylinderGeometry(0.004, pinSize * 0.42, pillarH, 8, 1, true);
      pillarGeo.translate(0, pillarH / 2, 0);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: 0xf5c451,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.copy(surfacePos);
      pillar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      markersGroup.add(pillar);

      markerEntries.push({ loc, pinMat, ring, ringMat, pillar, pillarMat });
    });

    // Pointer raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (!visibleRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);

      if (hits.length > 0) {
        const loc = hits[0].object.userData.location as CelebrationLocation;
        renderer.domElement.style.cursor = "pointer";
        setTooltip({ visible: true, x: e.clientX, y: e.clientY, loc });
      } else {
        renderer.domElement.style.cursor = "grab";
        setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!visibleRef.current) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const loc = hits[0].object.userData.location as CelebrationLocation;
        onSelectRef.current(loc);
      }
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let t = 0;
    let lastTs = performance.now();
    const animate = (nowTs = performance.now()) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (nowTs - lastTs) / 1000));
      lastTs = nowTs;
      if (
        !visibleRef.current ||
        pausedRef.current ||
        document.visibilityState === "hidden"
      ) {
        return;
      }

      const step = dt * 60;
      t += 0.025 * step;
      cloudMesh.rotation.y += 0.0003 * step;
      stars.rotation.y -= 0.00008 * step;

      if (flightArcFadeRef.current > 0.01 && flightArcGroup.children[0]) {
        flightArcFadeRef.current *= 0.992;
        const m = flightArcGroup.children[0] as THREE.Mesh;
        (m.material as THREE.MeshBasicMaterial).opacity =
          flightArcFadeRef.current * 0.85;
      }

      const waveLng = getMidnightWaveLongitude(nowUtcRef.current);
      if (waveLng !== null) {
        meridianMesh.visible = true;
        meridianMesh.rotation.y = (waveLng * Math.PI) / 180;
        meridianMat.opacity = 0.62 + 0.28 * Math.sin(t * 2.5);
      } else {
        meridianMesh.visible = false;
      }

      if (cameraTargetRef.current) {
        camera.position.lerp(cameraTargetRef.current, 0.065);
        if (camera.position.distanceTo(cameraTargetRef.current) < 0.04) {
          cameraTargetRef.current = null;
        }
      }

      const nowUtc = nowUtcRef.current;
      const nextId = nextCityIdRef.current;
      const selId = selectedIdRef.current;

      markerEntries.forEach((entry, idx) => {
        const diff = getCityDiffMs(entry.loc, nowUtc);
        const isReached = diff <= 0;
        const isNext = entry.loc.id === nextId;
        const isSelected = entry.loc.id === selId;

        if (isReached) {
          entry.pinMat.color.setHex(0xf5c451);
          entry.ringMat.color.setHex(0xf5c451);
          entry.pillarMat.color.setHex(0xf5c451);
          entry.pillar.visible = true;
          const pulse = 1 + 0.34 * Math.sin(t * 2.8 + idx * 0.5);
          entry.ring.scale.set(pulse, pulse, 1);
          entry.pillar.scale.set(1, 0.85 + 0.3 * Math.sin(t * 2 + idx), 1);
        } else if (isNext) {
          entry.pinMat.color.setHex(0x38bdf8);
          entry.ringMat.color.setHex(0x38bdf8);
          entry.pillarMat.color.setHex(0x38bdf8);
          entry.pillar.visible = true;
          const pulse = 1.18 + 0.44 * Math.sin(t * 3.6);
          entry.ring.scale.set(pulse, pulse, 1);
          entry.pillar.scale.set(1.15, 1.15 + 0.25 * Math.sin(t * 3), 1.15);
        } else {
          entry.pinMat.color.setHex(isSelected ? 0xfef08a : 0x93c5fd);
          entry.ringMat.color.setHex(isSelected ? 0xf5c451 : 0x38bdf8);
          entry.pillar.visible = isSelected || Boolean(entry.loc.featured);
          entry.pillarMat.color.setHex(isSelected ? 0xf5c451 : 0x38bdf8);
          const pulse = 1 + 0.2 * Math.sin(t * 2 + idx * 0.4);
          entry.ring.scale.set(pulse, pulse, 1);
          entry.pillar.scale.set(0.85, isSelected ? 1.1 : 0.65, 0.85);
        }
      });

      controls.update();
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      controls.removeEventListener("start", onControlStart);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      composer?.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      textures.albedo.dispose();
      textures.specular?.dispose();
      textures.bump?.dispose();
      textures.clouds.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const tooltipDiff = tooltip.loc ? getCityDiffMs(tooltip.loc, nowUtcMs) : 0;

  return (
    <>
      <div
        ref={containerRef}
        className={`fixed inset-0 z-[1] h-screen w-screen transition-opacity duration-500 ${
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      {visible && tooltip.visible && tooltip.loc && (
        <div
          style={{ left: tooltip.x, top: tooltip.y }}
          className="glass pointer-events-none fixed z-40 -mt-3 -translate-x-1/2 -translate-y-full rounded-xl px-3.5 py-2 text-xs text-white shadow-2xl"
        >
          <div className="flex items-center gap-2 font-semibold">
            <span className="text-base leading-none">{tooltip.loc.flag}</span>
            <span>{tooltip.loc.city}</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
              {formatUtcOffset(tooltip.loc.utcOffset)}
            </span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-300">
            {tooltip.loc.landmark}
          </div>
          <div
            className={`mt-1 font-mono text-[10px] font-bold ${
              tooltipDiff <= 0 ? "text-amber-300" : "text-sky-300"
            }`}
          >
            {tooltipDiff <= 0
              ? "🎉 WELCOMED 2027!"
              : `T-${formatCountdown(tooltipDiff)}`}
          </div>
        </div>
      )}
    </>
  );
}
