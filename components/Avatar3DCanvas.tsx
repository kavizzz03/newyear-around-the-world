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
  showStageHud?: boolean;
  className?: string;
}

interface RealisticRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightLeg: THREE.Group;
  leftLeg: THREE.Group;
  mouth: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  aiPin: THREE.Mesh;
}

/** Procedural realistic denim weave + subtle studio fade texture */
function createDenimTexture(
  baseHex: string,
  threadHex: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = threadHex;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const wash = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  wash.addColorStop(0, "rgba(255,255,255,0.1)");
  wash.addColorStop(1, "rgba(0,0,0,0.15)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural realistic leather / modern moto jacket texture with stitched sheen */
function createLeatherTexture(
  baseHex: string,
  sheenHex: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.5, sheenHex);
  grad.addColorStop(1, baseHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1500; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(255,255,255,0.038)" : "rgba(0,0,0,0.065)";
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle vertical tailor seam highlights
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 256);
  ctx.moveTo(192, 0);
  ctx.lineTo(192, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an upgraded, creative, realistic anatomically proportioned FULL-BODY 3D AI Avatar
 * inspired by modern GTA-6 Vice-Sunset streetwear fused with futuristic AI Host accents:
 * - Sculpted LatheGeometry torso, waist, hips & realistic full articulated legs
 * - Tailored moto jackets with metallic gold/rose zipper seams, shoulder piping & glowing AI lapel pin
 * - Sculpted facial anatomy, expressive blinking eyes, futuristic glowing micro-earpiece & layered hair
 * - Articulated left & right bending forearms for lifelike waving, cheering & natural talking gestures
 */
function buildRealisticCharacter(
  opts: {
    isFemale: boolean;
    skinHex: number;
    hairHex: number;
    jacketTex: THREE.CanvasTexture;
    denimTex: THREE.CanvasTexture;
    innerTopHex: number;
    shoeHex: number;
    accentHex: number;
    glowHex: number;
    lipHex: number;
  },
  disposables: THREE.Texture[]
): RealisticRig {
  const root = new THREE.Group();
  const isF = opts.isFemale;

  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinHex,
    roughness: 0.42,
    metalness: 0.03,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairHex,
    roughness: 0.44,
    metalness: 0.22,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    map: opts.jacketTex,
    roughness: 0.32,
    metalness: 0.32,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: opts.innerTopHex,
    roughness: 0.54,
    metalness: 0.05,
  });
  const denimMat = new THREE.MeshStandardMaterial({
    map: opts.denimTex,
    roughness: 0.66,
    metalness: 0.06,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: opts.shoeHex,
    roughness: 0.28,
    metalness: 0.24,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: opts.accentHex,
    emissive: opts.accentHex,
    emissiveIntensity: 0.34,
    roughness: 0.18,
    metalness: 0.92,
  });
  const holoGlowMat = new THREE.MeshStandardMaterial({
    color: opts.glowHex,
    emissive: opts.glowHex,
    emissiveIntensity: 0.95,
    roughness: 0.15,
    metalness: 0.5,
  });
  const leatherBeltMat = new THREE.MeshStandardMaterial({
    color: 0x1a1310,
    roughness: 0.36,
    metalness: 0.18,
  });

  // -------------------------------------------------------------------------
  // 1. SCULPTED HIPS, WAIST & REALISTIC FULL LEGS
  // -------------------------------------------------------------------------
  const hipProfile = isF
    ? [
        new THREE.Vector2(0.15, 0.0),
        new THREE.Vector2(0.226, 0.08),
        new THREE.Vector2(0.232, 0.18),
        new THREE.Vector2(0.164, 0.3),
      ]
    : [
        new THREE.Vector2(0.175, 0.0),
        new THREE.Vector2(0.215, 0.09),
        new THREE.Vector2(0.21, 0.2),
        new THREE.Vector2(0.195, 0.3),
      ];
  const pelvis = new THREE.Mesh(
    new THREE.LatheGeometry(hipProfile, 28),
    denimMat
  );
  pelvis.position.y = 0.88;
  pelvis.scale.set(1.06, 1, 0.72);
  root.add(pelvis);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isF ? 0.175 : 0.205,
      isF ? 0.185 : 0.208,
      0.058,
      26
    ),
    leatherBeltMat
  );
  belt.position.y = 1.15;
  belt.scale.set(1.06, 1, 0.73);
  root.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.084, 0.058, 0.032),
    goldMat
  );
  buckle.position.set(0, 1.15, isF ? 0.136 : 0.156);
  root.add(buckle);

  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * (isF ? 0.112 : 0.125), 0.94, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isF ? 0.094 : 0.102,
        isF ? 0.072 : 0.08,
        0.44,
        18
      ),
      denimMat
    );
    thigh.position.y = -0.22;
    leg.add(thigh);

    const knee = new THREE.Mesh(
      new THREE.SphereGeometry(isF ? 0.072 : 0.08, 14, 14),
      denimMat
    );
    knee.position.y = -0.44;
    leg.add(knee);

    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isF ? 0.068 : 0.076,
        isF ? 0.05 : 0.058,
        0.42,
        18
      ),
      denimMat
    );
    calf.position.y = -0.65;
    leg.add(calf);

    if (isF) {
      const bootShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.05, 0.13, 14),
        shoeMat
      );
      bootShaft.position.y = -0.84;
      leg.add(bootShaft);

      // Sleek gold boot collar accent
      const bootTrim = new THREE.Mesh(
        new THREE.TorusGeometry(0.054, 0.006, 8, 16),
        goldMat
      );
      bootTrim.rotation.x = Math.PI / 2;
      bootTrim.position.y = -0.78;
      leg.add(bootTrim);

      const vamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 14, 12),
        shoeMat
      );
      vamp.scale.set(0.95, 0.65, 1.95);
      vamp.position.set(0, -0.905, 0.055);
      leg.add(vamp);

      const heel = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.076, 0.045),
        goldMat
      );
      heel.position.set(0, -0.905, -0.05);
      leg.add(heel);
    } else {
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.064, 0.07, 14),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
      );
      cuff.position.y = -0.855;
      leg.add(cuff);

      const upper = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 14, 12),
        shoeMat
      );
      upper.scale.set(0.96, 0.68, 1.85);
      upper.position.set(0, -0.9, 0.05);
      leg.add(upper);

      // Luminous designer sneaker accent stripe
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.012, 0.22),
        holoGlowMat
      );
      stripe.position.set(0, -0.908, 0.05);
      leg.add(stripe);

      const sole = new THREE.Mesh(
        new THREE.BoxGeometry(0.138, 0.032, 0.272),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      sole.position.set(0, -0.928, 0.05);
      leg.add(sole);
    }

    root.add(leg);
    return leg;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // -------------------------------------------------------------------------
  // 2. SCULPTED ANATOMICAL UPPER BODY & CREATIVE AI HOST STREETWEAR JACKET
  // -------------------------------------------------------------------------
  const upperBody = new THREE.Group();
  upperBody.position.y = 1.15;
  root.add(upperBody);

  const torsoProfile = isF
    ? [
        new THREE.Vector2(0.155, 0.0),
        new THREE.Vector2(0.144, 0.14),
        new THREE.Vector2(0.196, 0.34),
        new THREE.Vector2(0.206, 0.46),
        new THREE.Vector2(0.11, 0.56),
      ]
    : [
        new THREE.Vector2(0.195, 0.0),
        new THREE.Vector2(0.206, 0.16),
        new THREE.Vector2(0.258, 0.38),
        new THREE.Vector2(0.268, 0.5),
        new THREE.Vector2(0.13, 0.58),
      ];

  const innerTorso = new THREE.Mesh(
    new THREE.LatheGeometry(torsoProfile, 28),
    innerMat
  );
  innerTorso.scale.set(1.05, 1, 0.66);
  upperBody.add(innerTorso);

  const jacketWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isF ? 0.226 : 0.276,
      isF ? 0.175 : 0.215,
      isF ? 0.4 : 0.54,
      26,
      1,
      false,
      Math.PI * 0.24,
      Math.PI * 1.52
    ),
    jacketMat
  );
  jacketWrap.position.y = isF ? 0.33 : 0.28;
  jacketWrap.scale.set(1.06, 1, 0.72);
  upperBody.add(jacketWrap);

  // Tailored Stand Collar behind neck
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isF ? 0.125 : 0.152,
      isF ? 0.14 : 0.168,
      0.085,
      22,
      1,
      true,
      Math.PI * 0.22,
      Math.PI * 1.56
    ),
    jacketMat
  );
  collar.position.y = isF ? 0.55 : 0.57;
  collar.scale.set(1.05, 1, 0.78);
  upperBody.add(collar);

  // Crisp Sculpted Jacket Lapels + Metallic Zipper Edge Trim
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, isF ? 0.38 : 0.52, 0.045),
      jacketMat
    );
    lapel.position.set(
      side * (isF ? 0.11 : 0.146),
      isF ? 0.33 : 0.28,
      isF ? 0.132 : 0.166
    );
    lapel.rotation.y = side * -0.38;
    lapel.rotation.z = side * 0.07;
    upperBody.add(lapel);

    // Metallic zipper trim along lapel edge
    const zip = new THREE.Mesh(
      new THREE.BoxGeometry(0.011, isF ? 0.36 : 0.49, 0.014),
      goldMat
    );
    zip.position.set(
      side * (isF ? 0.086 : 0.12),
      isF ? 0.33 : 0.28,
      isF ? 0.15 : 0.184
    );
    zip.rotation.z = side * 0.07;
    upperBody.add(zip);
  });

  // Glowing Holographic AI Concierge Lapel Pin (pulses when speaking!)
  const aiPin = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.022, 0),
    holoGlowMat
  );
  aiPin.position.set(isF ? 0.125 : 0.16, isF ? 0.43 : 0.44, isF ? 0.152 : 0.188);
  upperBody.add(aiPin);

  // Layered Gold Chain / Pendant Necklace
  const chain = new THREE.Mesh(
    new THREE.TorusGeometry(isF ? 0.092 : 0.105, 0.008, 8, 24, Math.PI),
    goldMat
  );
  chain.position.set(0, isF ? 0.5 : 0.53, isF ? 0.118 : 0.142);
  chain.rotation.z = Math.PI;
  chain.rotation.x = 0.42;
  upperBody.add(chain);

  if (isF) {
    const pendant = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.024, 0),
      goldMat
    );
    pendant.position.set(0, 0.402, 0.144);
    upperBody.add(pendant);
  }

  // Natural Rounded Shoulders + Articulated Upper Arm & Bending Forearms (Both Sides!)
  const shoulderX = isF ? 0.236 : 0.292;
  const shoulderY = isF ? 0.48 : 0.51;

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * shoulderX, shoulderY, 0.0);

    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(isF ? 0.072 : 0.09, 14, 14),
      jacketMat
    );
    shoulder.add(deltoid);

    // Subtle metallic shoulder piping
    const piping = new THREE.Mesh(
      new THREE.TorusGeometry(isF ? 0.068 : 0.084, 0.007, 6, 16, Math.PI),
      goldMat
    );
    piping.rotation.y = Math.PI / 2;
    piping.position.y = 0.015;
    shoulder.add(piping);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isF ? 0.052 : 0.068,
        isF ? 0.045 : 0.058,
        0.28,
        14
      ),
      jacketMat
    );
    upperArm.position.set(side * 0.02, -0.14, 0);
    upperArm.rotation.z = side * 0.1;
    shoulder.add(upperArm);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(side * 0.035, -0.28, 0.01);
    shoulder.add(forearmGroup);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isF ? 0.042 : 0.054,
        isF ? 0.032 : 0.04,
        0.26,
        14
      ),
      skinMat
    );
    forearm.position.set(side * 0.01, -0.13, 0.02);
    forearm.rotation.x = -0.15;
    forearmGroup.add(forearm);

    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(isF ? 0.042 : 0.05, 12, 12),
      skinMat
    );
    palm.scale.set(0.85, 1.15, 0.6);
    palm.position.set(side * 0.015, -0.28, 0.05);
    forearmGroup.add(palm);

    // Classic Watch / Smart Glowing Wristband
    if (side === -1 || isF) {
      const watch = new THREE.Mesh(
        new THREE.TorusGeometry(isF ? 0.036 : 0.044, 0.009, 8, 16),
        goldMat
      );
      watch.position.set(side * 0.012, -0.22, 0.04);
      watch.rotation.x = Math.PI / 2;
      forearmGroup.add(watch);
    }

    upperBody.add(shoulder);
    return { shoulder, forearmGroup };
  };

  const leftRig = buildArm(-1);
  const rightRig = buildArm(1);

  // -------------------------------------------------------------------------
  // 3. REALISTIC SCULPTED HEAD, FACIAL FEATURES, AI EARPIECE & LAYERED HAIR
  // -------------------------------------------------------------------------
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(
      isF ? 0.062 : 0.078,
      isF ? 0.072 : 0.09,
      0.17,
      18
    ),
    skinMat
  );
  neck.position.y = isF ? 0.6 : 0.63;
  upperBody.add(neck);

  const head = new THREE.Group();
  head.position.y = isF ? 0.81 : 0.85;
  upperBody.add(head);

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.185, 28, 28),
    skinMat
  );
  cranium.scale.set(0.9, 1.06, 0.96);
  cranium.position.y = 0.025;
  head.add(cranium);

  const jaw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, isF ? 0.088 : 0.112, 0.13, 22),
    skinMat
  );
  jaw.scale.set(0.92, 1, 0.9);
  jaw.position.set(0, -0.085, 0.018);
  head.add(jaw);

  if (!isF) {
    const stubble = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.148,
        0.106,
        0.095,
        20,
        1,
        true,
        -Math.PI * 0.42,
        Math.PI * 0.84
      ),
      new THREE.MeshStandardMaterial({
        color: 0x261c17,
        transparent: true,
        opacity: 0.24,
        roughness: 0.9,
      })
    );
    stubble.scale.set(0.94, 1, 0.93);
    stubble.position.set(0, -0.098, 0.022);
    head.add(stubble);
  }

  // Ears + Gold Hoops (Maya) + Sleek Luminous AI Voice Earpiece
  [-0.168, 0.168].forEach((ex) => {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 10, 10),
      skinMat
    );
    ear.scale.set(0.5, 1.15, 0.72);
    ear.position.set(ex, 0.0, 0.0);
    head.add(ear);
    if (isF) {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.028, 0.0055, 8, 18),
        goldMat
      );
      hoop.position.set(ex * 1.05, -0.042, 0.015);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    }
  });

  // Glowing futuristic AI Voice Comm Earpiece on right ear
  const earpiece = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 10, 10),
    holoGlowMat
  );
  earpiece.position.set(0.176, 0.002, 0.022);
  head.add(earpiece);

  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.1,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: isF ? 0x3b231b : 0x2a1f1a,
    roughness: 0.08,
  });
  const catchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const makeEye = (side: -1 | 1) => {
    const x = side * 0.066;
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 14, 14),
      scleraMat
    );
    eye.scale.set(1.12, 0.88, 0.85);
    eye.position.set(x, 0.025, 0.158);
    head.add(eye);

    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      irisMat
    );
    iris.position.set(x, 0.025, 0.175);
    head.add(iris);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 6, 6),
      catchMat
    );
    glint.position.set(x + 0.007, 0.032, 0.19);
    head.add(glint);

    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, isF ? 0.0048 : 0.003, 6, 12, Math.PI),
      hairMat
    );
    lash.position.set(x, 0.028, 0.165);
    head.add(lash);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, isF ? 0.011 : 0.015, 0.014),
      hairMat
    );
    brow.position.set(x, 0.072, 0.166);
    brow.rotation.z = side * (isF ? -0.1 : -0.05);
    head.add(brow);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.031, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      skinMat
    );
    lid.scale.set(1.14, 0.9, 0.88);
    lid.position.set(x, 0.025, 0.158);
    lid.rotation.x = -0.95;
    head.add(lid);
    return lid;
  };
  const leftEyelid = makeEye(-1);
  const rightEyelid = makeEye(1);

  const noseBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.018, 0.065, 10),
    skinMat
  );
  noseBridge.position.set(0, -0.005, 0.18);
  noseBridge.rotation.x = -0.22;
  head.add(noseBridge);

  const noseTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 10),
    skinMat
  );
  noseTip.position.set(0, -0.032, 0.192);
  head.add(noseTip);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, isF ? 0.011 : 0.0095, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: opts.lipHex, roughness: 0.26 })
  );
  mouth.position.set(0, -0.076, 0.164);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  // Sculpted Modern Layered Hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.196, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat
  );
  hairCap.scale.set(0.95, 1.06, 1.0);
  hairCap.position.set(0, 0.035, -0.012);
  head.add(hairCap);

  if (isF) {
    // Maya's stylish side-swept front fringe + long cascading dark waves
    const fringe = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.038, 0.14, 6, 12),
      hairMat
    );
    fringe.position.set(-0.075, 0.138, 0.135);
    fringe.rotation.z = 1.05;
    fringe.rotation.y = 0.28;
    head.add(fringe);

    [-0.155, 0.155].forEach((lx) => {
      const wave = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.056, 0.37, 8, 14),
        hairMat
      );
      wave.position.set(lx, -0.14, -0.03);
      wave.rotation.z = lx > 0 ? -0.1 : 0.1;
      head.add(wave);
    });
    const backWaves = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.235, 0.45, 18),
      hairMat
    );
    backWaves.position.set(0, -0.15, -0.078);
    head.add(backWaves);
  } else {
    // Kavizz's sharp modern swept-quiff + tapered sides
    const topCrop = new THREE.Mesh(
      new THREE.SphereGeometry(0.122, 16, 16),
      hairMat
    );
    topCrop.scale.set(1.38, 0.58, 1.18);
    topCrop.position.set(-0.012, 0.186, 0.052);
    topCrop.rotation.z = -0.12;
    head.add(topCrop);
  }

  void disposables;

  return {
    root,
    upperBody,
    head,
    rightArm: rightRig.shoulder,
    rightForearm: rightRig.forearmGroup,
    leftArm: leftRig.shoulder,
    leftForearm: leftRig.forearmGroup,
    rightLeg,
    leftLeg,
    mouth,
    leftEyelid,
    rightEyelid,
    aiPin,
  };
}

export default function Avatar3DCanvas({
  selection,
  mood = "wave",
  framing = "full",
  showStageHud = true,
  className = "h-60 w-full",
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

    const w = Math.max(140, container.clientWidth || 280);
    const h = Math.max(170, container.clientHeight || 260);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 40);

    const isBoth = selection === "both";
    const camZ =
      framing === "full"
        ? isBoth
          ? 4.95
          : 4.15
        : isBoth
        ? 4.65
        : 3.95;
    camera.position.set(0, 1.24, camZ);
    camera.lookAt(0, 1.1, 0);

    renderer.setSize(w, h);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    // Interactive Drag-to-Turn 360°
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

    // Studio 3-Point Vice-Sunset + Holographic Cyan Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.88));

    const sunsetKey = new THREE.DirectionalLight(0xffedd5, 1.85);
    sunsetKey.position.set(3.2, 4.4, 4.0);
    scene.add(sunsetKey);

    const viceMagentaRim = new THREE.DirectionalLight(0xf472b6, 1.45);
    viceMagentaRim.position.set(-3.4, 2.5, -2.4);
    scene.add(viceMagentaRim);

    const viceCyanFill = new THREE.PointLight(0x38bdf8, 1.25, 12);
    viceCyanFill.position.set(2.5, 1.5, 2.5);
    scene.add(viceCyanFill);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Sleek Holographic Luxury Pedestal with Dual Counter-Rotating Energy Rings
    const padRadius = isBoth ? 1.28 : 0.84;
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(padRadius, padRadius * 1.14, 0.075, 40),
      new THREE.MeshStandardMaterial({
        color: 0x070d1f,
        metalness: 0.88,
        roughness: 0.16,
      })
    );
    pedestal.position.y = -0.038;
    stageGroup.add(pedestal);

    const goldRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 0.99, 0.017, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xf5c451 })
    );
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.y = 0.006;
    stageGroup.add(goldRing);

    const cyanRing = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 0.72, 0.01, 8, 44),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.75,
      })
    );
    cyanRing.rotation.x = Math.PI / 2;
    cyanRing.position.y = 0.008;
    stageGroup.add(cyanRing);

    const viceArc = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 1.16, 0.01, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0xf472b6,
        transparent: true,
        opacity: 0.62,
      })
    );
    viceArc.rotation.x = Math.PI / 2 + 0.16;
    viceArc.position.y = 0.22;
    stageGroup.add(viceArc);

    const upperHalo = new THREE.Mesh(
      new THREE.TorusGeometry(padRadius * 1.08, 0.007, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
      })
    );
    upperHalo.rotation.x = Math.PI / 2 - 0.14;
    upperHalo.position.y = 0.52;
    stageGroup.add(upperHalo);

    // Lightweight Floating Golden/Cyan Stardust Particles (36 pts — zero GPU lag!)
    const pCount = profile.tier === "low" ? 18 : 36;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const ang = (i / pCount) * Math.PI * 2;
      const rad = padRadius * (0.65 + (i % 5) * 0.15);
      pPos[i * 3] = Math.cos(ang) * rad;
      pPos[i * 3 + 1] = 0.15 + ((i * 0.29) % 2.15);
      pPos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.045,
      transparent: true,
      opacity: 0.72,
    });
    const dustPoints = new THREE.Points(pGeo, pMat);
    stageGroup.add(dustPoints);

    // Procedural PBR Fabric Textures
    const textures: THREE.Texture[] = [];
    const kavizzJacketTex = createLeatherTexture("#13203d", "#1e3a5f");
    const kavizzDenimTex = createDenimTexture("#1c2b45", "#60a5fa");
    const mayaJacketTex = createLeatherTexture("#581c4a", "#9d174d");
    const mayaDenimTex = createDenimTexture("#151e30", "#94a3b8");
    textures.push(kavizzJacketTex, kavizzDenimTex, mayaJacketTex, mayaDenimTex);

    const rigs: { rig: RealisticRig; isFemale: boolean }[] = [];

    if (selection === "kavizz" || selection === "both") {
      const kavizz = buildRealisticCharacter(
        {
          isFemale: false,
          skinHex: 0xd9a17c,
          hairHex: 0x161318,
          jacketTex: kavizzJacketTex,
          denimTex: kavizzDenimTex,
          innerTopHex: 0xf8fafc,
          shoeHex: 0x0f172a,
          accentHex: 0xf5c451,
          glowHex: 0x38bdf8,
          lipHex: 0x9f5244,
        },
        textures
      );
      kavizz.root.position.set(isBoth ? -0.48 : 0, 0, 0);
      stageGroup.add(kavizz.root);
      rigs.push({ rig: kavizz, isFemale: false });
    }

    if (selection === "maya" || selection === "both") {
      const maya = buildRealisticCharacter(
        {
          isFemale: true,
          skinHex: 0xdfab88,
          hairHex: 0x1f1418,
          jacketTex: mayaJacketTex,
          denimTex: mayaDenimTex,
          innerTopHex: 0xfef3c7,
          shoeHex: 0x111827,
          accentHex: 0xf5c451,
          glowHex: 0xf472b6,
          lipHex: 0xc94a6a,
        },
        textures
      );
      maya.root.position.set(isBoth ? 0.48 : 0, 0, isBoth ? -0.04 : 0);
      maya.root.scale.setScalar(0.95);
      stageGroup.add(maya.root);
      rigs.push({ rig: maya, isFemale: true });
    }

    const handleResize = () => {
      if (!container) return;
      const nw = Math.max(140, container.clientWidth);
      const nh = Math.max(170, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let t = 0;
    let lastTs = performance.now();
    const renderLoop = (nowTs = performance.now()) => {
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min(0.05, Math.max(0.001, (nowTs - lastTs) / 1000));
      lastTs = nowTs;
      if (document.visibilityState === "hidden") return;

      const step = dt * 60;
      t += 0.024 * step;
      const curMood = moodRef.current;

      stageGroup.rotation.y +=
        (userYawRef.current - stageGroup.rotation.y) * Math.min(1, 0.1 * step);
      viceArc.rotation.z = t * 0.48;
      upperHalo.rotation.z = -t * 0.34;
      dustPoints.rotation.y = t * 0.14;

      // Subtle holographic pulse on pedestal ring when talking or excited
      const isExpressive = curMood === "talking" || curMood === "excited";
      const ringScale = isExpressive ? 1 + Math.sin(t * 7.5) * 0.055 : 1;
      cyanRing.scale.set(ringScale, ringScale, 1);

      rigs.forEach(({ rig, isFemale }, idx) => {
        const phase = idx * 1.4;

        rig.upperBody.position.y = 1.15 + Math.sin(t * 1.9 + phase) * 0.012;
        rig.root.rotation.y =
          (isBoth ? (isFemale ? -0.16 : 0.16) : 0) +
          Math.sin(t * 0.65 + phase) * 0.07;

        rig.leftLeg.rotation.z = -0.03;
        rig.rightLeg.rotation.z = 0.03;

        rig.head.rotation.y = Math.sin(t * 1.0 + phase) * 0.11;
        rig.head.rotation.x =
          curMood === "excited"
            ? -0.14 + Math.sin(t * 3.4) * 0.05
            : curMood === "talking"
            ? Math.sin(t * 2.8 + phase) * 0.055
            : Math.sin(t * 1.2 + phase) * 0.035;

        // Subtle AI lapel pin rotation & pulse
        rig.aiPin.rotation.y = t * 2.2;
        const pinScale = isExpressive ? 1.15 + Math.sin(t * 9) * 0.2 : 1;
        rig.aiPin.scale.setScalar(pinScale);

        const blinkCycle = (t + phase) % 4.0;
        const lidAngle = blinkCycle > 3.84 ? 0.14 : -0.96;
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

        // Expressive articulated arm gestures for wave, talking, excited & idle
        if (curMood === "wave" || curMood === "bye") {
          rig.rightArm.rotation.z = 1.95;
          rig.rightArm.rotation.x = -0.3;
          rig.rightForearm.rotation.z =
            0.55 + Math.sin(t * 7.5 + phase) * 0.36;
          rig.leftArm.rotation.z = -0.08;
          rig.leftArm.rotation.x = 0;
          rig.leftForearm.rotation.z = 0;
        } else if (curMood === "excited") {
          rig.rightArm.rotation.z = 2.45 + Math.sin(t * 6.5 + phase) * 0.22;
          rig.rightArm.rotation.x = -0.15;
          rig.rightForearm.rotation.z = 0.2;
          rig.leftArm.rotation.z = -2.4 - Math.cos(t * 6.5 + phase) * 0.22;
          rig.leftArm.rotation.x = -0.15;
          rig.leftForearm.rotation.z = -0.2;
        } else if (curMood === "talking") {
          // Natural conversational gesturing with both forearms
          rig.rightArm.rotation.z = 0.28 + Math.sin(t * 3.8 + phase) * 0.12;
          rig.rightArm.rotation.x = -0.45 + Math.sin(t * 3.2 + phase) * 0.1;
          rig.rightForearm.rotation.z = 0.35 + Math.sin(t * 4.5 + phase) * 0.16;
          rig.leftArm.rotation.z = -0.22 - Math.cos(t * 3.4 + phase) * 0.1;
          rig.leftArm.rotation.x = -0.35;
          rig.leftForearm.rotation.z = -0.25;
        } else {
          rig.rightArm.rotation.z = 0.07 + Math.sin(t * 1.3 + phase) * 0.04;
          rig.rightArm.rotation.x = 0;
          rig.rightForearm.rotation.z = 0;
          rig.leftArm.rotation.z = -0.07 - Math.sin(t * 1.3 + phase) * 0.04;
          rig.leftArm.rotation.x = 0;
          rig.leftForearm.rotation.z = 0;
        }
      });

      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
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
      textures.forEach((tx) => tx.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [selection, framing]);

  const moodLabel =
    mood === "talking"
      ? "Speaking"
      : mood === "excited"
      ? "Celebrating"
      : mood === "bye"
      ? "Waving Bye"
      : mood === "wave"
      ? "Welcoming"
      : "AI Ready";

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
      title="Drag left/right to rotate Kavizz & Maya in 3D"
      className={`relative touch-none overflow-hidden rounded-2xl border border-amber-300/35 bg-[radial-gradient(circle_at_50%_22%,rgba(244,114,182,0.2),rgba(10,18,40,0.9)_58%,rgba(4,8,20,0.98))] shadow-[0_0_38px_rgba(245,196,81,0.16)] ${className}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {showStageHud && (
        <>
          {/* Sleek Studio Corner Viewfinder Ticks */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 rounded-tl-md border-t-2 border-l-2 border-amber-300/60" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 rounded-tr-md border-t-2 border-r-2 border-sky-400/60" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 rounded-bl-md border-b-2 border-l-2 border-sky-400/60" />
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 rounded-br-md border-r-2 border-b-2 border-amber-300/60" />

          {/* Live AI Mood Indicator Pill */}
          <div className="pointer-events-none absolute top-2.5 left-3 flex items-center gap-1.5 rounded-full border border-white/12 bg-slate-950/65 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-200 uppercase">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                mood === "talking"
                  ? "animate-ping bg-emerald-400"
                  : mood === "excited"
                  ? "animate-pulse bg-amber-300"
                  : "bg-sky-400"
              }`}
            />
            <span>{moodLabel}</span>
          </div>

          {/* 360° Interactive Hint Badge */}
          <div className="pointer-events-none absolute right-3 bottom-2 rounded-full border border-white/10 bg-slate-950/60 px-2 py-0.5 text-[9px] font-medium text-slate-300">
            360° Drag
          </div>
        </>
      )}
    </div>
  );
}
