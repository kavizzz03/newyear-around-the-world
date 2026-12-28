"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { getAdaptiveRenderProfile } from "@/lib/devicePerformance";

export type AvatarMood = "wave" | "happy" | "excited" | "talking" | "bye";
export type AvatarSelection = "kavizz" | "maya" | "both";

interface Avatar3DCanvasProps {
  selection: AvatarSelection;
  mood?: AvatarMood;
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
 * Creative Flagship Full-Body 3D Human Character Builder (Head to Toe)
 * GTA-6-inspired Vice-Gala 2027 streetwear with glowing jacket trim, holographic accessories,
 * articulated legs/knees/ankles/sneakers/boots, blinking eyes, and talking mouths.
 */
function buildFullBodyCharacter(opts: {
  skinHex: number;
  hairHex: number;
  jacketHex: number;
  trimHex: number;
  innerTopHex: number;
  pantsHex: number;
  shoeHex: number;
  accentHex: number;
  isFemale: boolean;
}): FullBodyRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinHex,
    roughness: 0.48,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairHex,
    roughness: 0.52,
    metalness: 0.16,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: opts.jacketHex,
    roughness: 0.36,
    metalness: 0.32,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: opts.trimHex,
    emissive: opts.trimHex,
    emissiveIntensity: 0.6,
    roughness: 0.2,
    metalness: 0.85,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: opts.innerTopHex,
    roughness: 0.58,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsHex,
    roughness: 0.62,
    metalness: 0.1,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: opts.shoeHex,
    roughness: 0.32,
    metalness: 0.25,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentHex,
    emissive: opts.accentHex,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.85,
  });

  // -------------------------------------------------------------------------
  // LOWER BODY: HIPS, WAIST CHAIN/BELT, FULL LEGS, KNEES, CALVES & LED SHOES
  // -------------------------------------------------------------------------
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.225 : 0.24,
      opts.isFemale ? 0.265 : 0.24,
      0.24,
      20
    ),
    pantsMat
  );
  pelvis.position.y = 1.02;
  pelvis.scale.set(1.06, 1, 0.72);
  root.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.232 : 0.246,
      opts.isFemale ? 0.232 : 0.246,
      0.065,
      20
    ),
    new THREE.MeshStandardMaterial({ color: 0x090f1d, roughness: 0.3 })
  );
  belt.position.y = 1.13;
  belt.scale.set(1.07, 1, 0.74);
  root.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.068, 0.042), accentMat);
  buckle.position.set(0, 1.13, 0.186);
  root.add(buckle);

  // Stylish side waist chain accent for Maya
  if (opts.isFemale) {
    const waistChain = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.008, 6, 18, Math.PI),
      accentMat
    );
    waistChain.position.set(0.14, 1.08, 0.14);
    waistChain.rotation.z = Math.PI;
    waistChain.rotation.y = 0.5;
    root.add(waistChain);
  }

  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * (opts.isFemale ? 0.125 : 0.135), 0.96, 0);

    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.088 : 0.096, 0.34, 8, 14),
      pantsMat
    );
    thigh.position.y = -0.22;
    legGroup.add(thigh);

    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(opts.isFemale ? 0.082 : 0.088, 12, 12),
      pantsMat
    );
    knee.position.y = -0.44;
    legGroup.add(knee);

    const calf = new THREE.Mesh(
      new THREE.CapsuleGeometry(opts.isFemale ? 0.068 : 0.076, 0.36, 8, 14),
      pantsMat
    );
    calf.position.y = -0.66;
    legGroup.add(calf);

    const ankle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.068, 0.08, 12),
      opts.isFemale ? skinMat : shoeMat
    );
    ankle.position.y = -0.87;
    legGroup.add(ankle);

    // Sleek Footwear + Glowing Neon/Gold Sole Strip
    const shoeBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.142, 0.095, 0.275),
      shoeMat
    );
    shoeBase.position.set(0, -0.92, 0.055);
    legGroup.add(shoeBase);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.148, 0.032, 0.285),
      trimMat
    );
    sole.position.set(0, -0.955, 0.055);
    legGroup.add(sole);

    root.add(legGroup);
    return legGroup;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // -------------------------------------------------------------------------
  // UPPER BODY: DESIGNER JACKET WITH LUMINOUS PIPING, ARMS & HEAD
  // -------------------------------------------------------------------------
  const upperBody = new THREE.Group();
  upperBody.position.y = 1.14;
  root.add(upperBody);

  const innerTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(
      opts.isFemale ? 0.205 : 0.26,
      opts.isFemale ? 0.178 : 0.22,
      0.56,
      20
    ),
    innerMat
  );
  innerTorso.position.y = 0.28;
  innerTorso.scale.set(1.04, 1, 0.68);
  upperBody.add(innerTorso);

  // Sculpted Jacket Front Panels + Glowing Piping Trim
  [-1, 1].forEach((side) => {
    const panelH = opts.isFemale ? 0.43 : 0.56;
    const panelY = opts.isFemale ? 0.345 : 0.28;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(opts.isFemale ? 0.15 : 0.175, panelH, 0.22),
      jacketMat
    );
    panel.position.set(side * (opts.isFemale ? 0.145 : 0.175), panelY, 0.01);
    upperBody.add(panel);

    const lapelTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, panelH, 0.02),
      trimMat
    );
    lapelTrim.position.set(side * (opts.isFemale ? 0.072 : 0.09), panelY, 0.125);
    upperBody.add(lapelTrim);
  });

  // Raised Stylish Jacket Collar
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.025, 8, 20, Math.PI * 1.25),
    jacketMat
  );
  collarRing.position.set(0, 0.56, -0.02);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.rotation.z = Math.PI * 0.875;
  upperBody.add(collarRing);

  const jacketBack = new THREE.Mesh(
    new THREE.BoxGeometry(opts.isFemale ? 0.38 : 0.46, opts.isFemale ? 0.43 : 0.56, 0.14),
    jacketMat
  );
  jacketBack.position.set(0, opts.isFemale ? 0.345 : 0.28, -0.1);
  upperBody.add(jacketBack);

  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.013, 8, 24, Math.PI),
    accentMat
  );
  chain.position.set(0, 0.52, 0.145);
  chain.rotation.z = Math.PI;
  chain.rotation.x = 0.35;
  upperBody.add(chain);

  const shoulderX = opts.isFemale ? 0.27 : 0.32;
  [-shoulderX, shoulderX].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 14), jacketMat);
    sh.position.set(sx, 0.5, 0);
    upperBody.add(sh);

    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 6, 16), trimMat);
    stripe.position.set(sx, 0.5, 0);
    stripe.rotation.y = Math.PI / 2;
    upperBody.add(stripe);
  });

  // Articulated Arms + Holographic Wrist Communicator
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

    // Glowing Futuristic Wristband / Watch
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.013, 6, 16),
      side === -1 ? trimMat : accentMat
    );
    band.position.set(side * 0.068, -0.485, 0.06);
    band.rotation.x = Math.PI / 2;
    arm.add(band);

    upperBody.add(arm);
    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Neck & Head
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.095, 0.18, 16),
    skinMat
  );
  neck.position.y = 0.62;
  upperBody.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.87;
  upperBody.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 24), skinMat);
  skull.scale.set(0.92, 1.1, 0.96);
  head.add(skull);

  [-0.205, 0.205].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    ear.scale.set(0.55, 1.15, 0.75);
    ear.position.set(ex, 0, 0.01);
    head.add(ear);
    if (opts.isFemale) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 16), accentMat);
      hoop.position.set(ex * 1.05, -0.05, 0.02);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    }
  });

  // Expressive Eyes with Glowing Specular Catchlights
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: opts.isFemale ? 0x2d1b24 : 0x1f1916,
    roughness: 0.1,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const makeEye = (side: -1 | 1) => {
    const x = side * 0.082;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), scleraMat);
    eye.position.set(x, 0.032, 0.188);
    head.add(eye);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 10), irisMat);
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
      new THREE.SphereGeometry(0.039, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.position.set(x, 0.032, 0.188);
    lid.rotation.x = -0.92;
    head.add(lid);
    return lid;
  };
  const leftEyelid = makeEye(-1);
  const rightEyelid = makeEye(1);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 10), skinMat);
  nose.position.set(0, -0.01, 0.222);
  nose.rotation.x = 0.24;
  head.add(nose);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.046, 0.013, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({
      color: opts.isFemale ? 0xd04b6a : 0x9b483a,
      roughness: 0.3,
    })
  );
  mouth.position.set(0, -0.076, 0.198);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  // Sculpted Hair + Maya Celestial Star Hairpin
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.238, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.98, 1.08, 1.0);
  hairCap.position.set(0, 0.022, -0.012);
  head.add(hairCap);

  if (opts.isFemale) {
    [-0.19, 0.19].forEach((lx) => {
      const lock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.062, 0.4, 8, 12),
        hairMat
      );
      lock.position.set(lx, -0.15, -0.04);
      lock.rotation.z = lx > 0 ? -0.1 : 0.1;
      head.add(lock);
    });
    const backHair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.26, 0.46, 16),
      hairMat
    );
    backHair.position.set(0, -0.15, -0.09);
    head.add(backHair);

    // Glowing Celestial Star Hairpin
    const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), trimMat);
    pin.position.set(0.15, 0.14, 0.16);
    head.add(pin);
  } else {
    const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.138, 14, 14), hairMat);
    quiff.scale.set(1.44, 0.64, 1.05);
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
  const userYawRef = useRef<number>(0);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const profile = getAdaptiveRenderProfile();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: profile.tier !== "low",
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

    const isBoth = selection === "both";
    const camZ =
      framing === "full"
        ? isBoth
          ? 5.05
          : 4.3
        : isBoth
        ? 4.75
        : 4.1;
    camera.position.set(0, 1.28, camZ);
    camera.lookAt(0, 1.12, 0);

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Handle WebGL context loss cleanly across all mobile/desktop OSes
    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    // Interactive Drag-to-Rotate Avatars smoothly!
    let isDragging = false;
    let lastX = 0;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      userYawRef.current += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Vice-Gala 3-Point Studio Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.92));

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.6);
    keyLight.position.set(2.8, 4.2, 4.2);
    scene.add(keyLight);

    const sunsetRim = new THREE.DirectionalLight(0xf472b6, 1.2);
    sunsetRim.position.set(-3.2, 2.6, -2.2);
    scene.add(sunsetRim);

    const cyanFill = new THREE.PointLight(0x38bdf8, 1.1, 12);
    cyanFill.position.set(2.4, 1.5, 2.2);
    scene.add(cyanFill);

    // Stage Master Pivot (rotates smoothly when user drags!)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Holographic Dual-Ring 2027 Pedestal
    const padRadius = isBoth ? 1.3 : 0.85;
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(padRadius, padRadius * 1.1, 0.08, 36),
      new THREE.MeshStandardMaterial({
        color: 0x0a1328,
        metalness: 0.82,
        roughness: 0.22,
      })
    );
    pedestal.position.y = -0.04;
    stageGroup.add(pedestal);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 0.99, 0.018, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xf5c451 })
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.006;
    stageGroup.add(goldRing);

    const holoOrbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 1.18, 0.01, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      })
    );
    holoOrbitRing.rotation.x = Math.PI / 2 + 0.18;
    holoOrbitRing.position.y = 0.25;
    stageGroup.add(holoOrbitRing);

    // Floating Holographic Mini-Globe & Starlight Orbs behind characters
    const holoOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 1),
        new THREE.MeshBasicMaterial({
          color: i === 0 ? 0xf5c451 : i === 1 ? 0x38bdf8 : 0xe879f9,
          wireframe: i === 0,
          transparent: true,
          opacity: 0.8,
        })
      );
      stageGroup.add(orb);
      holoOrbs.push(orb);
    }

    const rigs: { rig: FullBodyRig; isFemale: boolean }[] = [];

    if (selection === "kavizz" || selection === "both") {
      const kavizz = buildFullBodyCharacter({
        skinHex: 0xd89f78,
        hairHex: 0x16141d,
        jacketHex: 0x16244f,
        trimHex: 0xf5c451,
        innerTopHex: 0xf8fafc,
        pantsHex: 0x1e293b,
        shoeHex: 0x0f172a,
        accentHex: 0x38bdf8,
        isFemale: false,
      });
      kavizz.root.position.set(isBoth ? -0.52 : 0, 0, 0);
      stageGroup.add(kavizz.root);
      rigs.push({ rig: kavizz, isFemale: false });
    }

    if (selection === "maya" || selection === "both") {
      const maya = buildFullBodyCharacter({
        skinHex: 0xdeaa85,
        hairHex: 0x20151c,
        jacketHex: 0x6b1d4f,
        trimHex: 0x38bdf8,
        innerTopHex: 0xfef3c7,
        pantsHex: 0x172033,
        shoeHex: 0x111827,
        accentHex: 0xf5c451,
        isFemale: true,
      });
      maya.root.position.set(isBoth ? 0.52 : 0, 0, isBoth ? -0.05 : 0);
      maya.root.scale.setScalar(0.95);
      stageGroup.add(maya.root);
      rigs.push({ rig: maya, isFemale: true });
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
      if (document.visibilityState === "hidden") return;

      t += 0.024;
      const curMood = moodRef.current;

      // Smoothly follow user drag rotation
      stageGroup.rotation.y += (userYawRef.current - stageGroup.rotation.y) * 0.1;

      holoOrbitRing.rotation.z = t * 0.5;
      holoOrbs.forEach((orb, i) => {
        const ang = t * 0.8 + (i * Math.PI * 2) / 3;
        const rad = isBoth ? 1.35 : 0.95;
        orb.position.set(
          Math.cos(ang) * rad,
          1.35 + Math.sin(t * 1.4 + i) * 0.35,
          Math.sin(ang) * 0.55 - 0.55
        );
        orb.rotation.y += 0.025;
      });

      rigs.forEach(({ rig, isFemale }, idx) => {
        const phase = idx * 1.4;
        rig.upperBody.position.y = 1.14 + Math.sin(t * 2.0 + phase) * 0.015;
        rig.root.rotation.y =
          (isBoth ? (isFemale ? -0.18 : 0.18) : 0) +
          Math.sin(t * 0.7 + phase) * 0.08;

        rig.leftLeg.rotation.z = -0.035;
        rig.rightLeg.rotation.z = 0.035;

        rig.head.rotation.y = Math.sin(t * 1.1 + phase) * 0.12;
        rig.head.rotation.x =
          curMood === "excited"
            ? -0.15 + Math.sin(t * 3.5) * 0.06
            : Math.sin(t * 1.3 + phase) * 0.04;

        const blinkCycle = (t + phase) % 3.9;
        const lidAngle = blinkCycle > 3.74 ? 0.15 : -0.94;
        rig.leftEyelid.rotation.x = lidAngle;
        rig.rightEyelid.rotation.x = lidAngle;

        if (curMood === "talking" || curMood === "excited") {
          rig.mouth.scale.set(
            1.08,
            1 + Math.abs(Math.sin(t * 11 + phase)) * 0.72,
            1
          );
        } else {
          rig.mouth.scale.set(1, 1, 1);
        }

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
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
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
      title="Drag to rotate 3D avatar"
      className={`relative touch-none overflow-hidden rounded-2xl border border-amber-300/35 bg-gradient-to-b from-slate-900/80 via-indigo-950/75 to-slate-950/90 shadow-[0_0_30px_rgba(245,196,81,0.18)] ${className}`}
    />
  );
}
