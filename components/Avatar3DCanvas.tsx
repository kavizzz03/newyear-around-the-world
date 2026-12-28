"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type AvatarMood = "wave" | "happy" | "excited" | "talking" | "bye";
export type AvatarSelection = "kavizz" | "maya" | "both";

interface Avatar3DCanvasProps {
  /** Which full-body 3D character(s) to show on the illuminated platform */
  selection: AvatarSelection;
  mood?: AvatarMood;
  /** Optional vertical framing: "full" shows head-to-toe including legs & shoes */
  framing?: "full" | "compact";
  className?: string;
}

interface FullBodyRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  rightLeg: THREE.Group;
  leftLeg: THREE.Group;
  mouth: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
}

/**
 * Builds a stylized realistic FULL-BODY 3D human character (head to toe: sculpted hair,
 * expressive face, blinking eyes, talking mouth, neck, modern GTA-6-inspired Vice-night
 * jacket/top, waist/belt, articulated arms & hands, hips, full thighs, knees, calves,
 * ankles, and detailed modern sneakers/boots!).
 */
function buildFullBodyCharacter(opts: {
  skinHex: number;
  hairHex: number;
  jacketHex: number;
  innerTopHex: number;
  pantsHex: number;
  shoeHex: number;
  accentHex: number;
  isFemale: boolean;
}): FullBodyRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinHex,
    roughness: 0.5,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairHex,
    roughness: 0.58,
    metalness: 0.14,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: opts.jacketHex,
    roughness: 0.42,
    metalness: 0.24,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: opts.innerTopHex,
    roughness: 0.62,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsHex,
    roughness: 0.68,
    metalness: 0.08,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: opts.shoeHex,
    roughness: 0.36,
    metalness: 0.22,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentHex,
    emissive: opts.accentHex,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.82,
  });

  // -------------------------------------------------------------------------
  // LOWER BODY: HIPS, FULL LEGS (THIGHS + KNEES + CALVES), AND STYLISH SHOES
  // Ground plane is at y = 0; Hip joint sits at y = 1.02
  // -------------------------------------------------------------------------
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.23 : 0.24,
      opts.isFemale ? 0.26 : 0.24,
      0.24,
      20
    ),
    pantsMat
  );
  pelvis.position.y = 1.02;
  pelvis.scale.set(1.06, 1, 0.72);
  root.add(pelvis);

  // Stylish Belt with Gold Buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.235 : 0.245,
      opts.isFemale ? 0.235 : 0.245,
      0.065,
      20
    ),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
  );
  belt.position.y = 1.13;
  belt.scale.set(1.07, 1, 0.74);
  root.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.04), accentMat);
  buckle.position.set(0, 1.13, 0.185);
  root.add(buckle);

  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * (opts.isFemale ? 0.125 : 0.135), 0.96, 0);

    // Thigh
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.088 : 0.096, 0.34, 8, 14),
      pantsMat
    );
    thigh.position.y = -0.22;
    legGroup.add(thigh);

    // Knee joint
    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(opts.isFemale ? 0.082 : 0.088, 12, 12),
      pantsMat
    );
    knee.position.y = -0.44;
    legGroup.add(knee);

    // Calf / Shin
    const calf = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.068 : 0.076, 0.36, 8, 14),
      pantsMat
    );
    calf.position.y = -0.66;
    legGroup.add(calf);

    // Ankle cuff / sneaker collar
    const ankle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.068, 0.08, 12),
      opts.isFemale ? skinMat : shoeMat
    );
    ankle.position.y = -0.87;
    legGroup.add(ankle);

    // Detailed Modern Streetwear Sneaker / Sleek Boot
    const shoeBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.095, 0.27),
      shoeMat
    );
    shoeBase.position.set(0, -0.92, 0.055);
    legGroup.add(shoeBase);

    // Crisp White / Gold Sneaker Sole Accent
    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.146, 0.032, 0.28),
      opts.isFemale ? accentMat : new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    sole.position.set(0, -0.955, 0.055);
    legGroup.add(sole);

    root.add(legGroup);
    return legGroup;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // -------------------------------------------------------------------------
  // UPPER BODY: TORSO, GTA-6-INSPIRED MODERN JACKET, ARTICULATED ARMS, HEAD
  // -------------------------------------------------------------------------
  const upperBody = new THREE.Group();
  upperBody.position.y = 1.14;
  root.add(upperBody);

  // Inner Tee / Modern Evening Top
  const innerTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.21 : 0.26,
      opts.isFemale ? 0.18 : 0.22,
      0.56,
      20
    ),
    innerMat
  );
  innerTorso.position.y = 0.28;
  innerTorso.scale.set(1.04, 1, 0.68);
  upperBody.add(innerTorso);

  // Open Fitted Modern Streetwear Jacket Panels (Left & Right) + Back
  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(opts.isFemale ? 0.15 : 0.17, opts.isFemale ? 0.44 : 0.56, 0.22),
      jacketMat
    );
    panel.position.set(
      side * (opts.isFemale ? 0.145 : 0.175),
      opts.isFemale ? 0.34 : 0.28,
      0.01
    );
    upperBody.add(panel);
  });

  const jacketBack = new THREE.Mesh(
    new THREE.BoxGeometry(opts.isFemale ? 0.38 : 0.46, opts.isFemale ? 0.44 : 0.56, 0.14),
    jacketMat
  );
  jacketBack.position.set(0, opts.isFemale ? 0.34 : 0.28, -0.1);
  upperBody.add(jacketBack);

  // Subtle Gold Chain Necklace / Lapel Accent
  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.012, 8, 24, Math.PI),
    accentMat
  );
  chain.position.set(0, 0.52, 0.14);
  chain.rotation.z = Math.PI;
  chain.rotation.x = 0.35;
  upperBody.add(chain);

  // Shoulders
  const shoulderX = opts.isFemale ? 0.27 : 0.32;
  [-shoulderX, shoulderX].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 14), jacketMat);
    sh.position.set(sx, 0.5, 0);
    upperBody.add(sh);
  });

  // Articulated Arms (Upper arm + Forearm + Hand)
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * shoulderX, 0.5, 0.01);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.056 : 0.068, 0.26, 8, 12),
      jacketMat
    );
    upper.position.set(side * 0.03, -0.16, 0);
    upper.rotation.z = side * 0.12;
    arm.add(upper);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.048 : 0.058, 0.24, 8, 12),
      opts.isFemale ? skinMat : jacketMat
    );
    forearm.position.set(side * 0.06, -0.4, 0.04);
    forearm.rotation.z = side * 0.08;
    forearm.rotation.x = -0.15;
    arm.add(forearm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(opts.isFemale ? 0.054 : 0.062, 12, 12),
      skinMat
    );
    hand.position.set(side * 0.075, -0.55, 0.07);
    arm.add(hand);

    // Watch / Gold Bracelet Accent
    const bracelet = new THREE.Mesh(
      new THREE.TorusGeometry(0.054, 0.012, 6, 16),
      accentMat
    );
    bracelet.position.set(side * 0.068, -0.49, 0.06);
    bracelet.rotation.x = Math.PI / 2;
    arm.add(bracelet);

    upperBody.add(arm);
    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.095, 0.18, 16),
    skinMat
  );
  neck.position.y = 0.62;
  upperBody.add(neck);

  // Articulated Head
  const head = new THREE.Group();
  head.position.y = 0.87;
  upperBody.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.225, 28, 28), skinMat);
  skull.scale.set(0.92, 1.1, 0.96);
  head.add(skull);

  // Ears + Gold Hoop Earrings for Maya
  [-0.205, 0.205].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    ear.scale.set(0.55, 1.15, 0.75);
    ear.position.set(ex, 0, 0.01);
    head.add(ear);
    if (opts.isFemale) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 16), accentMat);
      hoop.position.set(ex * 1.04, -0.05, 0.02);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    }
  });

  // Realistic Expressive Eyes + Blinking Lids
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x261812, roughness: 0.1 });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const makeEye = (side: -1 | 1) => {
    const x = side * 0.082;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), scleraMat);
    eye.position.set(x, 0.032, 0.188);
    head.add(eye);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 12), irisMat);
    iris.position.set(x, 0.032, 0.208);
    head.add(iris);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), catchMat);
    glint.position.set(x + 0.009, 0.042, 0.228);
    head.add(glint);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.018), hairMat);
    brow.position.set(x, 0.086, 0.2);
    brow.rotation.z = side * -0.08;
    head.add(brow);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.039, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.position.set(x, 0.032, 0.188);
    lid.rotation.x = -0.92;
    head.add(lid);
    return lid;
  };
  const leftEyelid = makeEye(-1);
  const rightEyelid = makeEye(1);

  // Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 10), skinMat);
  nose.position.set(0, -0.01, 0.222);
  nose.rotation.x = 0.24;
  head.add(nose);

  // Expressive Mouth
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.046, 0.013, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({
      color: opts.isFemale ? 0xc84b66 : 0x9b483a,
      roughness: 0.32,
    })
  );
  mouth.position.set(0, -0.076, 0.198);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  // Hair Sculpture
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.238, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.98, 1.08, 1.0);
  hairCap.position.set(0, 0.022, -0.012);
  head.add(hairCap);

  if (opts.isFemale) {
    // Maya's stylish flowing Vice-sunset dark waves down past shoulders
    [-0.19, 0.19].forEach((lx) => {
      const lock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.062, 0.38, 8, 12),
        hairMat
      );
      lock.position.set(lx, -0.14, -0.04);
      lock.rotation.z = lx > 0 ? -0.1 : 0.1;
      head.add(lock);
    });
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.25, 0.44, 16),
      hairMat
    );
    backHair.position.set(0, -0.14, -0.09);
    head.add(backHair);
  } else {
    // Kavizz's modern swept hair & subtle athletic jawline stubble shadow
    const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), hairMat);
    quiff.scale.set(1.42, 0.62, 1.05);
    quiff.position.set(-0.02, 0.21, 0.075);
    quiff.rotation.z = -0.18;
    head.add(quiff);
  }

  return {
    root,
    upperBody,
    head,
    rightArm,
    leftArm,
    rightLeg,
    leftLeg,
    mouth,
    leftEyelid,
    rightEyelid,
  };
}

export default function Avatar3DCanvas({
  selection,
  mood = "wave",
  framing = "full",
  className = "h-56 w-56",
}: Avatar3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<AvatarMood>(mood);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      const tid = window.setTimeout(() => setWebglFailed(true), 0);
      return () => clearTimeout(tid);
    }

    const w = Math.max(140, container.clientWidth || 240);
    const h = Math.max(160, container.clientHeight || 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 40);

    // Frame the ENTIRE full body from head to shoes!
    const isBoth = selection === "both";
    const camZ =
      framing === "full"
        ? isBoth
          ? 5.05
          : 4.35
        : isBoth
        ? 4.75
        : 4.1;
    camera.position.set(0, 1.28, camZ);
    camera.lookAt(0, 1.12, 0);

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // Vice-Sunset / Midnight Studio 3-Point Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.6);
    keyLight.position.set(2.8, 4.2, 4.2);
    scene.add(keyLight);

    const sunsetRim = new THREE.DirectionalLight(0xf472b6, 1.15);
    sunsetRim.position.set(-3.2, 2.5, -2.2);
    scene.add(sunsetRim);

    const cyanFill = new THREE.PointLight(0x38bdf8, 1.05, 12);
    cyanFill.position.set(2.4, 1.4, 2.2);
    scene.add(cyanFill);

    // Illuminated Circular Showcase Stage Pedestal under feet (proves full-body grounding!)
    const padRadius = isBoth ? 1.28 : 0.82;
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(padRadius, padRadius * 1.08, 0.08, 36),
      new THREE.MeshStandardMaterial({
        color: 0x0b1429,
        metalness: 0.78,
        roughness: 0.25,
      })
    );
    pedestal.position.y = -0.04;
    scene.add(pedestal);

    const neonRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 0.99, 0.018, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xf5c451 })
    );
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.y = 0.005;
    scene.add(neonRing);

    // Subtle Starlight Dust
    const pCount = 36;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 4.5;
      pPos[i * 3 + 1] = Math.random() * 2.6;
      pPos[i * 3 + 2] = -0.9 - Math.random() * 1.6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0xf5c451,
        size: 0.048,
        transparent: true,
        opacity: 0.72,
      })
    );
    scene.add(dust);

    const rigs: { rig: FullBodyRig; isFemale: boolean; baseX: number }[] = [];

    // Kavizz — GTA-6-Inspired Stylish Modern Male Streetwear (Midnight Bomber + White Tee + Denim + Crisp Sneakers)
    if (selection === "kavizz" || selection === "both") {
      const kavizz = buildFullBodyCharacter({
        skinHex: 0xd89f78,
        hairHex: 0x16141d,
        jacketHex: 0x172554,
        innerTopHex: 0xf8fafc,
        pantsHex: 0x1e293b,
        shoeHex: 0x0f172a,
        accentHex: 0xf5c451,
        isFemale: false,
      });
      const x = isBoth ? -0.52 : 0;
      kavizz.root.position.set(x, 0, 0);
      scene.add(kavizz.root);
      rigs.push({ rig: kavizz, isFemale: false, baseX: x });
    }

    // Maya — GTA-6-Inspired Modern Female Streetwear (Cropped Violet-Rose Jacket + Champagne Top + High-Waist Denim + Gold-Trimmed Boots)
    if (selection === "maya" || selection === "both") {
      const maya = buildFullBodyCharacter({
        skinHex: 0xdeaa85,
        hairHex: 0x20151c,
        jacketHex: 0x6b1d4f,
        innerTopHex: 0xfef3c7,
        pantsHex: 0x172033,
        shoeHex: 0x111827,
        accentHex: 0x38bdf8,
        isFemale: true,
      });
      const x = isBoth ? 0.52 : 0;
      maya.root.position.set(x, 0, isBoth ? -0.05 : 0);
      maya.root.scale.setScalar(0.95);
      scene.add(maya.root);
      rigs.push({ rig: maya, isFemale: true, baseX: x });
    }

    const handleResize = () => {
      if (!container) return;
      const nw = Math.max(140, container.clientWidth);
      const nh = Math.max(160, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let t = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      t += 0.024;
      dust.rotation.y += 0.002;
      const curMood = moodRef.current;

      rigs.forEach(({ rig, isFemale }, idx) => {
        const phase = idx * 1.4;

        // Subtle confident idle stance & breathing
        rig.upperBody.position.y = 1.14 + Math.sin(t * 2.0 + phase) * 0.015;
        rig.root.rotation.y =
          (isBoth ? (isFemale ? -0.18 : 0.18) : 0) +
          Math.sin(t * 0.75 + phase) * 0.12;

        // Natural weight shift on legs
        rig.leftLeg.rotation.z = -0.035;
        rig.rightLeg.rotation.z = 0.035;

        // Head attentive gaze
        rig.head.rotation.y = Math.sin(t * 1.1 + phase) * 0.12;
        rig.head.rotation.x =
          curMood === "excited"
            ? -0.15 + Math.sin(t * 3.5) * 0.06
            : Math.sin(t * 1.3 + phase) * 0.04;

        // Realistic blinking
        const blinkCycle = (t + phase) % 3.9;
        const lidAngle = blinkCycle > 3.74 ? 0.15 : -0.94;
        rig.leftEyelid.rotation.x = lidAngle;
        rig.rightEyelid.rotation.x = lidAngle;

        // Expressive speaking / cheering mouth
        if (curMood === "talking" || curMood === "excited") {
          rig.mouth.scale.set(
            1.08,
            1 + Math.abs(Math.sin(t * 11 + phase)) * 0.72,
            1
          );
        } else {
          rig.mouth.scale.set(1, 1, 1);
        }

        // Articulated Waving / Cheering / Relaxed Arms
        if (curMood === "wave" || curMood === "bye") {
          rig.rightArm.rotation.z = 2.55 + Math.sin(t * 7.5 + phase) * 0.34;
          rig.rightArm.rotation.x = -0.35;
          rig.leftArm.rotation.z = -0.08;
        } else if (curMood === "excited") {
          rig.rightArm.rotation.z = 2.6 + Math.sin(t * 6.5 + phase) * 0.25;
          rig.leftArm.rotation.z = -2.55 - Math.cos(t * 6.5 + phase) * 0.25;
        } else {
          rig.rightArm.rotation.z = 0.08 + Math.sin(t * 1.4 + phase) * 0.05;
          rig.rightArm.rotation.x = 0;
          rig.leftArm.rotation.z = -0.08 - Math.sin(t * 1.4 + phase) * 0.05;
        }
      });

      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [selection, framing]);

  if (webglFailed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl border border-amber-300/35 bg-slate-900/80 text-3xl ${className}`}
      >
        {selection === "both" ? "🧑‍🚀👩‍🚀" : selection === "maya" ? "👩🏽" : "🧑🏽"}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-amber-300/35 bg-gradient-to-b from-slate-900/80 via-indigo-950/75 to-slate-950/90 shadow-[0_0_30px_rgba(245,196,81,0.18)] ${className}`}
    />
  );
}
