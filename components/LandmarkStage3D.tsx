"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CelebrationLocation } from "@/lib/locations";
import {
  CameraPreset,
  StageAnimData,
  createFacadeTexture,
} from "@/lib/environmentHelpers";
import { buildRealisticLocationStage } from "@/lib/landmarkBuilders";
import { getAdaptiveRenderProfile } from "@/lib/devicePerformance";

export type { CameraPreset };

export interface LandmarkStageHandle {
  triggerFlash: (hexColor: string, intensity?: number) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  triggerBellWave: () => void;
}

interface LandmarkStage3DProps {
  visible: boolean;
  paused?: boolean;
  location: CelebrationLocation | null;
  autoOrbit: boolean;
}

const LandmarkStage3D = forwardRef<LandmarkStageHandle, LandmarkStage3DProps>(
  function LandmarkStage3D({ visible, paused = false, location, autoOrbit }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const visibleRef = useRef(visible);
    const pausedRef = useRef(paused);
    const autoOrbitRef = useRef(autoOrbit);

    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const flashLightRef = useRef<THREE.PointLight | null>(null);
    const flashLight2Ref = useRef<THREE.PointLight | null>(null);
    const animDataRef = useRef<StageAnimData | null>(null);
    const cameraAnimTargetRef = useRef<{
      pos: THREE.Vector3;
      target: THREE.Vector3;
    } | null>(null);
    const disposableTexturesRef = useRef<THREE.Texture[]>([]);

    useEffect(() => {
      visibleRef.current = visible;
    }, [visible]);

    useEffect(() => {
      pausedRef.current = paused;
    }, [paused]);

    useEffect(() => {
      autoOrbitRef.current = autoOrbit;
      if (controlsRef.current) {
        controlsRef.current.autoRotate = autoOrbit;
      }
    }, [autoOrbit]);

    useImperativeHandle(ref, () => ({
      triggerFlash(hexColor: string, intensity = 5.5) {
        const col = new THREE.Color(hexColor);
        if (flashLightRef.current) {
          flashLightRef.current.color.copy(col);
          flashLightRef.current.intensity = Math.max(
            flashLightRef.current.intensity,
            intensity
          );
          flashLightRef.current.position.set(
            (Math.random() - 0.5) * 22,
            26 + Math.random() * 14,
            6 + (Math.random() - 0.5) * 12
          );
        }
        if (flashLight2Ref.current) {
          flashLight2Ref.current.color.copy(col);
          flashLight2Ref.current.intensity = Math.max(
            flashLight2Ref.current.intensity,
            intensity * 0.68
          );
        }
        if (animDataRef.current?.waterMaterial) {
          animDataRef.current.waterMaterial.uniforms.uFlashColor.value.copy(col);
          animDataRef.current.waterMaterial.uniforms.uFlashIntensity.value =
            Math.min(1.8, intensity * 0.28);
        }
        if (animDataRef.current?.skyMaterial) {
          animDataRef.current.skyMaterial.uniforms.uFlashColor.value.copy(col);
          animDataRef.current.skyMaterial.uniforms.uFlashIntensity.value =
            Math.min(1.5, intensity * 0.22);
        }
      },
      setCameraPreset(preset: CameraPreset) {
        const presets = animDataRef.current?.cameraPresets;
        if (!presets || !presets[preset]) return;
        cameraAnimTargetRef.current = {
          pos: presets[preset].pos.clone(),
          target: presets[preset].target.clone(),
        };
      },
      triggerBellWave() {
        const rings = animDataRef.current?.bellRings;
        if (rings && rings.length > 0) {
          rings.forEach((r, idx) => {
            r.progress = -idx * 0.25;
          });
        }
      },
    }));

    // Initialize WebGL + HDR UnrealBloomPass Renderer once
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const profile = getAdaptiveRenderProfile();
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x030714);
      scene.fog = new THREE.FogExp2(0x030714, 0.0095);
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(
        46,
        window.innerWidth / window.innerHeight,
        0.1,
        360
      );
      camera.position.set(0, 14, 38);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: profile.tier !== "low",
        powerPreference: profile.tier === "low" ? "low-power" : "high-performance",
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio)
      );
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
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
            0.7,
            0.55,
            0.24
          )
        );
        composer.addPass(new OutputPass());
      }

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.055;
      controls.maxPolarAngle = Math.PI / 2 - 0.03;
      controls.minDistance = 10;
      controls.maxDistance = 88;
      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 0.42;
      controlsRef.current = controls;

      const onControlStart = () => {
        cameraAnimTargetRef.current = null;
      };
      controls.addEventListener("start", onControlStart);

      const handleResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        composer?.setSize(w, h);
      };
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
        t += 0.024 * step;
        const data = animDataRef.current;

        // Smooth camera preset transition
        if (cameraAnimTargetRef.current) {
          camera.position.lerp(cameraAnimTargetRef.current.pos, 0.06);
          controls.target.lerp(cameraAnimTargetRef.current.target, 0.06);
          if (
            camera.position.distanceTo(cameraAnimTargetRef.current.pos) < 0.08 &&
            controls.target.distanceTo(cameraAnimTargetRef.current.target) < 0.08
          ) {
            cameraAnimTargetRef.current = null;
          }
        }

        if (data) {
          if (data.waterMaterial) {
            data.waterMaterial.uniforms.uTime.value = t;
            data.waterMaterial.uniforms.uFlashIntensity.value *= 0.92;
          }
          if (data.skyMaterial) {
            data.skyMaterial.uniforms.uFlashIntensity.value *= 0.9;
          }

          // Live moving boulevard & bridge traffic (delta-time normalized!)
          data.vehicles.forEach((v) => {
            if (v.axis === "x") {
              v.mesh.position.x += v.speed * step;
              if (v.speed > 0 && v.mesh.position.x > v.max) v.mesh.position.x = v.min;
              if (v.speed < 0 && v.mesh.position.x < v.min) v.mesh.position.x = v.max;
            }
          });

          // Gently bobbing harbour yachts
          data.boats.forEach((b) => {
            b.mesh.position.y = b.baseY + Math.sin(t * 1.6 + b.phase) * 0.12;
            b.mesh.rotation.z = Math.sin(t * 1.2 + b.phase) * 0.04;
          });

          // Burj Khalifa LED fire cascade
          data.ledStrips.forEach((s) => {
            const wave = Math.sin(t * 3.5 - s.offset);
            if (wave > 0.35) s.mat.color.setHex(0xfef08a);
            else if (wave > -0.15) s.mat.color.setHex(0xff8c00);
            else s.mat.color.setHex(0xff2e00);
          });

          // Lotus Tower / Opera House / Sky Tower color cycling
          data.lotusMats.forEach((mat, idx) => {
            const hue = (0.82 + 0.24 * Math.sin(t * 0.52 + idx * 0.28)) % 1;
            mat.emissive.setHSL(hue < 0 ? hue + 1 : hue, 0.92, 0.54);
            mat.emissiveIntensity = 0.85 + 0.32 * Math.sin(t * 2.1 + idx);
          });

          // Volumetric sky lasers
          data.lasers.forEach((l) => {
            l.mesh.rotation.y = l.baseAng + Math.sin(t * l.speed) * 0.42;
            l.mesh.rotation.z = l.tilt + Math.cos(t * (l.speed * 1.2)) * 0.22;
          });

          // Dubai / KLCC / Bellagio dancing water fountains
          data.fountains.forEach((f) => {
            const h = 1.6 + Math.pow(Math.abs(Math.sin(t * 2.1 + f.phase)), 1.4) * f.maxH;
            f.mesh.scale.y = h;
            f.mesh.position.y = h / 2;
          });

          // Eiffel / Sydney twinkling strobe bulbs
          data.sparkles.forEach((sp) => {
            const v = Math.sin(t * 7.8 + sp.seed);
            sp.mesh.visible = v > 0.12;
            sp.mesh.scale.setScalar(0.75 + Math.max(0, v) * 0.85);
          });

          if (data.wheel) {
            data.wheel.rotation.z += 0.0045 * step;
          }

          if (data.ball) {
            data.ball.position.y = 22.8 + Math.sin(t * 0.65) * 3.4;
            data.ball.rotation.y += 0.028 * step;
            data.ball.rotation.x += 0.008 * step;
          }

          if (data.searchlight) {
            data.searchlight.rotation.y += 0.018 * step;
          }

          if (data.confetti) {
            const posAttr = data.confetti.geometry.getAttribute(
              "position"
            ) as THREE.BufferAttribute;
            for (let i = 0; i < posAttr.count; i++) {
              let y = posAttr.getY(i) - 0.095 * step;
              const x = posAttr.getX(i) + Math.sin(t * 2 + i) * 0.028 * step;
              if (y < 0.2) y = 34;
              posAttr.setXYZ(i, x, y, posAttr.getZ(i));
            }
            posAttr.needsUpdate = true;
          }

          if (data.waterfallSparks) {
            const posAttr = data.waterfallSparks.geometry.getAttribute(
              "position"
            ) as THREE.BufferAttribute;
            for (let i = 0; i < posAttr.count; i++) {
              let y = posAttr.getY(i) - (0.065 + (i % 5) * 0.014) * step;
              if (y < 0.1) y = 4.4;
              posAttr.setY(i, y);
            }
            posAttr.needsUpdate = true;
          }

          data.bellRings.forEach((r) => {
            r.progress += 0.012 * step;
            if (r.progress > 1.2) r.progress = 0;
            if (r.progress < 0) {
              r.mesh.visible = false;
            } else {
              r.mesh.visible = true;
              r.mesh.scale.setScalar(1 + r.progress * 7.8);
              r.mat.opacity = Math.max(0, 0.78 * (1 - r.progress / 1.2));
            }
          });

          data.tierJets.forEach((j) => {
            const burst = Math.max(0.15, Math.sin(t * 3.8 - j.phase));
            j.mesh.scale.set(1, 0.4 + burst * 2.2, 1);
          });
        }

        if (flashLightRef.current && flashLightRef.current.intensity > 0.01) {
          flashLightRef.current.intensity *= 0.91;
        }
        if (flashLight2Ref.current && flashLight2Ref.current.intensity > 0.01) {
          flashLight2Ref.current.intensity *= 0.91;
        }

        controls.update();
        if (composer) composer.render();
        else renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        controls.removeEventListener("start", onControlStart);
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
        disposableTexturesRef.current.forEach((tex) => tex.dispose());
        disposableTexturesRef.current = [];
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Rebuild entire realistic location stage whenever location changes
    useEffect(() => {
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!scene || !camera || !controls || !location) return;

      while (scene.children.length > 0) {
        scene.remove(scene.children[0]);
      }
      disposableTexturesRef.current.forEach((tex) => tex.dispose());
      disposableTexturesRef.current = [];

      const accent1 = location.palette[0] || "#38bdf8";
      const accent2 = location.palette[1] || "#fbbf24";
      const facadeTex1 = createFacadeTexture(accent1);
      const facadeTex2 = createFacadeTexture(accent2);
      disposableTexturesRef.current.push(facadeTex1, facadeTex2);

      // Base Night Lighting + Dual Firework Flash Lights
      scene.background = new THREE.Color(0x030714);
      scene.fog = new THREE.FogExp2(0x030714, 0.0095);
      scene.add(new THREE.AmbientLight(0x40547c, 1.0));

      const moonLight = new THREE.DirectionalLight(0xa5d8ff, 0.95);
      moonLight.position.set(24, 42, 22);
      scene.add(moonLight);

      const rimLight = new THREE.DirectionalLight(new THREE.Color(accent1), 0.58);
      rimLight.position.set(-22, 18, -16);
      scene.add(rimLight);

      const flash1 = new THREE.PointLight(0xfbbf24, 0, 140);
      flash1.position.set(0, 28, 8);
      scene.add(flash1);
      flashLightRef.current = flash1;

      const flash2 = new THREE.PointLight(0x38bdf8, 0, 110);
      flash2.position.set(0, 10, 18);
      scene.add(flash2);
      flashLight2Ref.current = flash2;

      const animData: StageAnimData = {
        ledStrips: [],
        lotusMats: [],
        lasers: [],
        fountains: [],
        sparkles: [],
        wheel: null,
        ball: null,
        searchlight: null,
        confetti: null,
        waterfallSparks: null,
        waterMaterial: null,
        skyMaterial: null,
        bellRings: [],
        tierJets: [],
        vehicles: [],
        boats: [],
        cameraPresets: {
          hero: { pos: new THREE.Vector3(0, 13, 38), target: new THREE.Vector3(0, 11, -3) },
          waterfront: { pos: new THREE.Vector3(16, 4.4, 25), target: new THREE.Vector3(0, 12, -3) },
          aerial: { pos: new THREE.Vector3(-24, 30, 34), target: new THREE.Vector3(0, 9, -2) },
        },
      };
      animDataRef.current = animData;
      cameraAnimTargetRef.current = null;

      buildRealisticLocationStage(
        {
          scene,
          animData,
          textures: disposableTexturesRef.current,
          facadeTex1,
          facadeTex2,
          accent1,
          accent2,
        },
        location
      );

      const hero = animData.cameraPresets.hero;
      camera.position.copy(hero.pos);
      controls.target.copy(hero.target);
      controls.update();
    }, [location]);

    return (
      <div
        ref={containerRef}
        className={`fixed inset-0 z-10 h-screen w-screen transition-opacity duration-500 ${
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    );
  }
);

export default LandmarkStage3D;
