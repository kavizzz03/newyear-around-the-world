import * as THREE from "three";
import { CelebrationLocation } from "@/lib/locations";
import {
  BuildContext,
  addAtmosphericSkyDome,
  addAvenueTrees,
  addCrowdLights,
  addDistantSkylineRing,
  addHarbourYachts,
  addMovingTraffic,
  addRealisticSkyscraper,
  addReflectiveWater,
  addTropicalPalms,
  addVolumetricLasers,
  addWaterfrontPromenade,
  createBillboardTexture,
} from "@/lib/environmentHelpers";

/**
 * Prepares the ENTIRE realistic real-world location environment FIRST
 * (sky dome, moon, distant cityscape ring, reflective water or boulevard terrain,
 * seawalls, streetlamps, trees/palms, moving traffic, bobbing harbour yachts, crowds)
 * and THEN constructs the ultra-detailed architectural 3D landmark inside it.
 */
export function buildRealisticLocationStage(
  ctx: BuildContext,
  location: CelebrationLocation
): void {
  const { scene, animData, accent1, accent2 } = ctx;
  const id = location.id;

  // 1. Atmospheric Night Sky Dome, Moon, Starfield & Distant Horizon Cityscape
  addAtmosphericSkyDome(ctx, accent1);
  addDistantSkylineRing(ctx, 68, 52, 17);

  // 2. Base Ground or Animated Reflective Ocean / Harbour / River / Lake
  if (location.hasWaterfront) {
    addReflectiveWater(ctx, accent1, accent2);
  } else {
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.MeshStandardMaterial({
        color: 0x070e1d,
        metalness: 0.42,
        roughness: 0.52,
      })
    );
    plaza.rotation.x = -Math.PI / 2;
    scene.add(plaza);
  }

  // =========================================================================
  // ENTIRE-LOCATION + ARCHITECTURAL 3D MODELS (18 REAL LOCATIONS + GLOBAL SMART BUILDER)
  // =========================================================================

  if (id === "colombo") {
    // --- STEP A: ENTIRE COLOMBO WATERFRONT ENVIRONMENT ---
    // Galle Face Green coastal lawn + Marine Drive expressway + Port City Marina pier + Indian Ocean yachts
    addWaterfrontPromenade(ctx, 56, 5.2, 5.4, true);
    addMovingTraffic(ctx, 2.9, -27, 27, 16, 1.05);
    addTropicalPalms(ctx, [
      [-23, 6.2], [-17, 6.4], [-11, 6.3], [11, 6.3], [17, 6.4], [23, 6.2],
      [-19, -2.5], [21, -2.2],
    ]);
    // Port City Colombo Marina curved pier + bobbing luxury yachts
    const marinaPier = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.5, 2.2),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.35,
      })
    );
    marinaPier.position.set(-16.5, 0.28, 12.8);
    marinaPier.rotation.y = 0.22;
    scene.add(marinaPier);
    addHarbourYachts(ctx, [
      [-12, 16.5, 0.4], [-5, 19.2, -0.25], [8, 17.4, 0.7], [15, 14.5, -0.5],
    ]);
    addCrowdLights(ctx, -25, 25, 6.0, 120, 1.05);

    // Flanking Real Colombo Skyline: One Galle Face, Shangri-La, ITC Ratnadipa (with Sky Bridge!), Cinnamon Life
    addRealisticSkyscraper(ctx, -15.5, -5.5, 4.6, 16.5, 3.8, false, "#38bdf8");
    addRealisticSkyscraper(ctx, -9.8, -7.2, 3.8, 13.8, 3.4, true, "#fbbf24");
    addRealisticSkyscraper(ctx, -21.5, -4.0, 4.0, 11.5, 3.5, true, "#e879f9");
    // ITC Ratnadipa Twin Towers + Illuminated Sky-Bridge
    addRealisticSkyscraper(ctx, 8.8, -5.0, 3.4, 17.5, 3.2, false, "#34d399");
    addRealisticSkyscraper(ctx, 14.4, -5.0, 3.4, 15.8, 3.2, false, "#34d399");
    const skyBridge = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 1.05, 2.0),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    skyBridge.position.set(11.6, 11.2, -5.0);
    scene.add(skyBridge);
    addRealisticSkyscraper(ctx, 20.5, -3.2, 4.8, 14.2, 3.6, true, "#e879f9");

    // --- STEP B: ARCHITECTURAL 3D COLOMBO LOTUS TOWER ---
    // Stepped Lotus-shaped base podium over Beira Lake / waterfront
    const podiumMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.3,
    });
    const pod1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.8, 1.8, 16), podiumMat);
    pod1.position.set(0, 0.9, -4.5);
    scene.add(pod1);
    const pod2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 1.4, 16), podiumMat);
    pod2.position.set(0, 2.4, -4.5);
    scene.add(pod2);

    // Fluted Reinforced Concrete Tower Shaft + Glowing Vertical LED Spines
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.24,
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 2.1, 18.8, 24), stemMat);
    stem.position.set(0, 11.5, -4.5);
    scene.add(stem);

    for (let r = 0; r < 8; r++) {
      const ang = (r / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 18.4, 0.11),
        new THREE.MeshBasicMaterial({ color: r % 2 === 0 ? 0xe879f9 : 0x34d399 })
      );
      rib.position.set(Math.cos(ang) * 1.55, 11.5, -4.5 + Math.sin(ang) * 1.55);
      scene.add(rib);
    }

    // Glowing Sculpted Lotus Bud Core + 3-Layer 24-Petal Blooming Crown
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xf0abfc,
      emissive: 0xd946ef,
      emissiveIntensity: 1.05,
      metalness: 0.5,
      roughness: 0.18,
    });
    animData.lotusMats.push(bulbMat);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(2.95, 28, 28), bulbMat);
    bulb.scale.set(1, 1.38, 1);
    bulb.position.set(0, 21.8, -4.5);
    scene.add(bulb);

    for (let layer = 0; layer < 3; layer++) {
      const pCount = 8;
      const pMat = new THREE.MeshStandardMaterial({
        color: layer === 0 ? 0xe879f9 : layer === 1 ? 0xfbbf24 : 0x34d399,
        emissive: layer === 0 ? 0xc026d3 : layer === 1 ? 0xf59e0b : 0x10b981,
        emissiveIntensity: 0.92,
        metalness: 0.55,
        roughness: 0.18,
      });
      animData.lotusMats.push(pMat);
      for (let p = 0; p < pCount; p++) {
        const ang = (p / pCount) * Math.PI * 2 + layer * (Math.PI / pCount);
        const petal = new THREE.Mesh(
          new THREE.ConeGeometry(1.18 - layer * 0.16, 4.6 - layer * 0.5, 5),
          pMat
        );
        const rad = 2.45 - layer * 0.45;
        petal.position.set(
          Math.cos(ang) * rad,
          20.6 + layer * 1.35,
          -4.5 + Math.sin(ang) * rad
        );
        petal.rotation.z = -Math.cos(ang) * (0.52 - layer * 0.15);
        petal.rotation.x = Math.sin(ang) * (0.52 - layer * 0.15);
        scene.add(petal);
      }
    }

    // Revolving Restaurant Deck Ring + Tall Emerald-Gold Needle Spire + Aviation Beacon
    const obsRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.17, 12, 36),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    obsRing.rotation.x = Math.PI / 2;
    obsRing.position.set(0, 23.6, -4.5);
    scene.add(obsRing);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.38, 10.6, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    spire.position.set(0, 30.8, -4.5);
    scene.add(spire);

    addVolumetricLasers(ctx, 24.5, 8, 0xe879f9, 0x34d399, 0.52, -4.5);

    animData.cameraPresets = {
      hero: { pos: new THREE.Vector3(0, 14, 40), target: new THREE.Vector3(0, 14, -4) },
      waterfront: { pos: new THREE.Vector3(-19, 4.6, 24), target: new THREE.Vector3(1, 15, -4) },
      aerial: { pos: new THREE.Vector3(26, 32, 32), target: new THREE.Vector3(0, 12, -3) },
    };
  } else if (id === "dubai") {
    // --- STEP A: ENTIRE DOWNTOWN DUBAI & BURJ LAKE ENVIRONMENT ---
    scene.fog = new THREE.FogExp2(0x0b0509, 0.0095);
    addWaterfrontPromenade(ctx, 56, 13.5, 4.8, false);
    addMovingTraffic(ctx, 14.8, -26, 26, 16, 1.05);
    addTropicalPalms(ctx, [
      [-21, 12.2], [-14, 12.2], [-7, 12.2], [7, 12.2], [14, 12.2], [21, 12.2],
    ]);
    addCrowdLights(ctx, -22, 22, 12.5, 110, 1.05);

    // Downtown Dubai Luxury Skyscrapers (Address Downtown, Sheikh Zayed corridor)
    addRealisticSkyscraper(ctx, -15, -7, 4.8, 17, 4.6, false, "#ff8c00");
    addRealisticSkyscraper(ctx, 15, -8, 5.0, 19, 4.8, true, "#fbbf24");
    addRealisticSkyscraper(ctx, -21, 3, 4.4, 13, 4.2, true, "#ff4500");
    addRealisticSkyscraper(ctx, 21, 4, 4.6, 14, 4.2, false, "#fde047");
    addRealisticSkyscraper(ctx, -9, -16, 5.2, 22, 4.8, true, "#fbbf24");
    addRealisticSkyscraper(ctx, 10, -17, 5.4, 20, 5.0, false, "#ff8c00");

    // --- STEP B: 27-TIER SCULPTED Y-PLAN BURJ KHALIFA + DUBAI FOUNTAIN ---
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.94,
      roughness: 0.12,
    });
    const tiers = [
      { r: 4.5, h: 4.2, y: 2.1 },
      { r: 3.7, h: 4.4, y: 6.4 },
      { r: 3.0, h: 4.6, y: 10.9 },
      { r: 2.35, h: 4.6, y: 15.5 },
      { r: 1.75, h: 4.6, y: 20.1 },
      { r: 1.2, h: 4.4, y: 24.6 },
      { r: 0.72, h: 4.2, y: 28.9 },
      { r: 0.36, h: 3.8, y: 32.9 },
      { r: 0.12, h: 5.2, y: 37.4 },
    ];
    tiers.forEach((t, idx) => {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(t.r * 0.86, t.r, t.h, 6),
        glassMat
      );
      core.position.set(0, t.y, -2.5);
      core.rotation.y = idx * 0.32;
      scene.add(core);

      if (idx < 7) {
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(t.r * 1.06, 0.08, 8, 28),
          ringMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, t.y + t.h / 2, -2.5);
        scene.add(ring);
        animData.ledStrips.push({ mat: ringMat, offset: idx * 0.9 });
      }

      if (idx < 6) {
        for (let w = 0; w < 3; w++) {
          const ang = (w * Math.PI * 2) / 3 + idx * 0.22;
          const wing = new THREE.Mesh(
            new THREE.CylinderGeometry(t.r * 0.38, t.r * 0.54, t.h * 0.94, 12),
            glassMat
          );
          wing.position.set(
            Math.cos(ang) * t.r * 0.74,
            t.y - 0.1,
            -2.5 + Math.sin(ang) * t.r * 0.74
          );
          scene.add(wing);

          const stripMat = new THREE.MeshBasicMaterial({ color: 0xff6a00 });
          const strip = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, t.h * 0.98, 0.15),
            stripMat
          );
          strip.position.set(
            Math.cos(ang) * (t.r * 1.28),
            t.y,
            -2.5 + Math.sin(ang) * (t.r * 1.28)
          );
          scene.add(strip);
          animData.ledStrips.push({ mat: stripMat, offset: idx * 0.65 + w * 0.35 });
        }
      }
    });

    addVolumetricLasers(ctx, 27, 14, 0xffae00, 0xff3b00, 0.56, -2.5);

    // Choreographed Multi-Arc Dubai Fountain Water Jets in Burj Lake
    for (let f = -12; f <= 12; f += 1.2) {
      const jetMat = new THREE.MeshBasicMaterial({
        color: Math.abs(f) < 3.5 ? 0xffffff : 0xfef08a,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
      });
      const jet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.3, 1, 8),
        jetMat
      );
      jet.position.set(f, 0.5, 6.2 + Math.cos(f * 0.32) * 2.4);
      scene.add(jet);
      animData.fountains.push({
        mesh: jet,
        phase: f * 0.55,
        maxH: Math.abs(f) < 3.5 ? 10.5 : 7.0,
      });
    }

    animData.cameraPresets = {
      hero: { pos: new THREE.Vector3(0, 16, 44), target: new THREE.Vector3(0, 17, -2.5) },
      waterfront: { pos: new THREE.Vector3(18, 4.4, 26), target: new THREE.Vector3(0, 19, -2.5) },
      aerial: { pos: new THREE.Vector3(-26, 36, 36), target: new THREE.Vector3(0, 15, -2.5) },
    };
  } else if (id === "india") {
    // --- STEP A: ENTIRE KARTAVYA PATH CEREMONIAL BOULEVARD & LAWNS ---
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x0d331d, roughness: 0.9 });
    [-16, 16].forEach((lx) => {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 58), lawnMat);
      lawn.position.set(lx, 0.12, 10);
      scene.add(lawn);
    });

    // Twin Kartavya Path Reflecting Canals + Central Red Sandstone Ceremonial Avenue
    const canalMat = new THREE.MeshStandardMaterial({
      color: 0x091d36,
      metalness: 0.92,
      roughness: 0.08,
    });
    [-8.5, 8.5].forEach((cx) => {
      const canal = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 48), canalMat);
      canal.rotation.x = -Math.PI / 2;
      canal.position.set(cx, 0.08, 18);
      scene.add(canal);
    });

    addAvenueTrees(ctx, [
      [-12, 4], [-12, 11], [-12, 18], [-12, 25],
      [12, 4], [12, 11], [12, 18], [12, 25],
    ]);
    addMovingTraffic(ctx, 26, -24, 24, 10, 0.35);
    addCrowdLights(ctx, -18, 18, 12, 105, 0.45);

    // --- STEP B: ARCHITECTURAL NEW DELHI INDIA GATE + CHHATRI CANOPY ---
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xd98a3c,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.3,
      roughness: 0.62,
    });
    const baseStep = new THREE.Mesh(new THREE.BoxGeometry(18.5, 1.2, 6.2), stoneMat);
    baseStep.position.set(0, 0.6, -3);
    scene.add(baseStep);

    [-5.8, 5.8].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 14.5, 4.2), stoneMat);
      pillar.position.set(px, 8.2, -3);
      scene.add(pillar);
    });

    const archRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.78, 12, 28, Math.PI),
      stoneMat
    );
    archRing.position.set(0, 11.2, -3);
    scene.add(archRing);

    const entablature = new THREE.Mesh(new THREE.BoxGeometry(17.2, 4.8, 4.6), stoneMat);
    entablature.position.set(0, 16.8, -3);
    scene.add(entablature);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.9, 5.4), stoneMat);
    cornice.position.set(0, 19.6, -3);
    scene.add(cornice);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(14.0, 2.0, 3.8), stoneMat);
    crown.position.set(0, 20.9, -3);
    scene.add(crown);

    // Tricolor Architectural Floodlight Bands (Saffron, White, Green)
    [0xf97316, 0xffffff, 0x22c55e].forEach((c, i) => {
      const glow = new THREE.Mesh(
        new THREE.BoxGeometry(16.4, 0.58, 0.28),
        new THREE.MeshBasicMaterial({ color: c })
      );
      glow.position.set(0, 15.1 + i * 1.4, -0.62);
      scene.add(glow);
    });

    // Amar Jawan Jyoti Eternal Flame Pedestal
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.4, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x111827 })
    );
    pedestal.position.set(0, 1.8, -3);
    scene.add(pedestal);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.6, 8),
      new THREE.MeshBasicMaterial({ color: 0xff9500 })
    );
    flame.position.set(0, 3.3, -3);
    scene.add(flame);

    // Chhatri Canopy Pavilion silhouette behind India Gate
    const canopyDome = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      stoneMat
    );
    canopyDome.position.set(0, 8.2, -16);
    scene.add(canopyDome);
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 8.2, 8), stoneMat);
      col.position.set(Math.cos(a) * 1.8, 4.1, -16 + Math.sin(a) * 1.8);
      scene.add(col);
    }

    addVolumetricLasers(ctx, 21.5, 8, 0xf97316, 0x22c55e, 0.48, -3);

    animData.cameraPresets = {
      hero: { pos: new THREE.Vector3(0, 10.5, 32), target: new THREE.Vector3(0, 11, -3) },
      waterfront: { pos: new THREE.Vector3(0, 3.4, 26), target: new THREE.Vector3(0, 12, -3) },
      aerial: { pos: new THREE.Vector3(22, 26, 30), target: new THREE.Vector3(0, 9, -2) },
    };
  } else if (id === "sydney") {
    // --- STEP A: ENTIRE SYDNEY HARBOUR + HARBOUR OF LIGHT BOATS ---
    addHarbourYachts(ctx, [
      [-14, 14, 0.3], [-4, 17, -0.2], [7, 15, 0.4], [15, 12, -0.6], [2, 11, 0.15],
    ]);
    addRealisticSkyscraper(ctx, 16, -15, 4.8, 17, 4.2, false, "#38bdf8");
    addRealisticSkyscraper(ctx, 22, -12, 4.2, 13.5, 3.8, true, "#fbbf24");
    addRealisticSkyscraper(ctx, -18, -16, 4.4, 14, 4.0, true, "#f43f5e");

    // --- STEP B: SYDNEY HARBOUR BRIDGE + WATERFALL SPARKS + OPERA HOUSE ---
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.88,
      roughness: 0.24,
    });
    const archUpper = new THREE.Mesh(
      new THREE.TorusGeometry(15.2, 0.56, 12, 48, Math.PI),
      steelMat
    );
    archUpper.position.set(0, 3.2, -5.5);
    scene.add(archUpper);

    const archLower = new THREE.Mesh(
      new THREE.TorusGeometry(13.2, 0.36, 10, 44, Math.PI),
      steelMat
    );
    archLower.position.set(0, 2.6, -5.5);
    scene.add(archLower);

    // Steel truss vertical hanger cables
    for (let hx = -11.5; hx <= 11.5; hx += 2.3) {
      const hTop = 2.6 + Math.sqrt(Math.max(0, 13.2 * 13.2 - hx * hx));
      const cableH = Math.max(0.5, hTop - 4.4);
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, cableH, 4),
        steelMat
      );
      cable.position.set(hx, 4.4 + cableH / 2, -5.5);
      scene.add(cable);
    }

    const deck = new THREE.Mesh(new THREE.BoxGeometry(39, 0.8, 2.8), steelMat);
    deck.position.set(0, 4.4, -5.5);
    scene.add(deck);
    addMovingTraffic(ctx, -5.5, -18, 18, 12, 4.95);

    // 4 Granite Pylons
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.68 });
    [-15.4, 15.4].forEach((px) => {
      [-1.4, 1.4].forEach((pz) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, 11.2, 1.4), pylonMat);
        p.position.set(px, 5.6, -5.5 + pz);
        scene.add(p);
      });
    });

    // Arch Sparkle Lights + Cascading Golden Waterfall Curtain
    for (let a = 0.14; a <= Math.PI - 0.14; a += 0.16) {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      sp.position.set(Math.cos(a) * 15.2, 3.2 + Math.sin(a) * 15.2, -4.8);
      scene.add(sp);
      animData.sparkles.push({ mesh: sp, seed: a * 12 });
    }

    const wfCount = 380;
    const wfPos = new Float32Array(wfCount * 3);
    for (let i = 0; i < wfCount; i++) {
      wfPos[i * 3] = (Math.random() - 0.5) * 29;
      wfPos[i * 3 + 1] = Math.random() * 4.4;
      wfPos[i * 3 + 2] = -4.2 + (Math.random() - 0.5) * 0.6;
    }
    const wfGeo = new THREE.BufferGeometry();
    wfGeo.setAttribute("position", new THREE.BufferAttribute(wfPos, 3));
    const wfPts = new THREE.Points(
      wfGeo,
      new THREE.PointsMaterial({
        color: 0xfbbf24,
        size: 0.36,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(wfPts);
    animData.waterfallSparks = wfPts;

    // Bennelong Point Podium + Multi-Shell Sydney Opera House Sails
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(16, 1.4, 7.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    podium.position.set(-8.0, 0.7, 7.8);
    scene.add(podium);

    const sailMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.36,
      roughness: 0.22,
    });
    animData.lotusMats.push(sailMat);
    for (let s = 0; s < 5; s++) {
      const shell = new THREE.Mesh(
        new THREE.ConeGeometry(2.6 - s * 0.22, 6.6 - s * 0.65, 5),
        sailMat
      );
      shell.position.set(-13.0 + s * 2.5, 3.4 - s * 0.22, 7.8);
      shell.rotation.z = -0.34;
      shell.scale.set(0.75, 1.18, 1.5);
      scene.add(shell);
    }

    animData.cameraPresets = {
      hero: { pos: new THREE.Vector3(0, 11.5, 36), target: new THREE.Vector3(0, 8, -2) },
      waterfront: { pos: new THREE.Vector3(-19, 4.2, 23), target: new THREE.Vector3(0, 8.5, -3) },
      aerial: { pos: new THREE.Vector3(25, 27, 29), target: new THREE.Vector3(-2, 6.5, 0) },
    };
  } else if (id === "nyc") {
    // --- STEP A: ENTIRE TIMES SQUARE MANHATTAN CANYON ---
    addRealisticSkyscraper(ctx, -10.5, -2, 6.8, 24, 6.8, false, "#38bdf8");
    addRealisticSkyscraper(ctx, 10.5, -2, 6.8, 26, 6.8, true, "#f43f5e");
    addRealisticSkyscraper(ctx, -16.5, 6.5, 5.8, 19, 5.8, true, "#fbbf24");
    addRealisticSkyscraper(ctx, 16.5, 6.5, 5.8, 20, 5.8, false, "#a855f7");
    addRealisticSkyscraper(ctx, 0, -9, 7.6, 18, 5.4, false, "#fbbf24");

    addMovingTraffic(ctx, 8.5, -18, 18, 14, 0.35);
    addCrowdLights(ctx, -11, 11, 4.5, 130, 0.45);

    // Multi-Wall Animated LED Digital Billboards
    const bbTex1 = createBillboardTexture("2027", "HAPPY NEW YEAR NYC", "#1d4ed8", "#0f172a", "#fbbf24");
    const bbTex2 = createBillboardTexture("TIMES SQ", "LIVE GLOBAL COUNTDOWN", "#be123c", "#1e1b4b", "#38bdf8");
    const bbTex3 = createBillboardTexture("MIDNIGHT", "BALL DROP CELEBRATION", "#047857", "#0f172a", "#fef08a");
    ctx.textures.push(bbTex1, bbTex2, bbTex3);

    const screens: [number, number, number, number, number, number, THREE.CanvasTexture][] = [
      [0, 12.2, -6.15, 7.2, 3.8, 0, bbTex1],
      [0, 7.2, -6.15, 7.2, 3.2, 0, bbTex3],
      [-6.95, 11.2, -2, 6.2, 3.4, Math.PI / 2, bbTex2],
      [6.95, 12.8, -2, 6.2, 3.4, -Math.PI / 2, bbTex1],
      [-6.95, 6.5, -2, 6.2, 3.0, Math.PI / 2, bbTex3],
      [6.95, 7.2, -2, 6.2, 3.0, -Math.PI / 2, bbTex2],
    ];
    screens.forEach(([x, y, z, w, h, ry, tex]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      scene.add(m);
    });

    // --- STEP B: ONE TIMES SQUARE SPIRE + WATERFORD CRYSTAL BALL + 3D CONFETTI ---
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 13, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9 })
    );
    pole.position.set(0, 23.5, -7.2);
    scene.add(pole);

    const ballGroup = new THREE.Group();
    const ballCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.05, 2),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef08a,
        emissiveIntensity: 1.15,
        roughness: 0.08,
        metalness: 0.85,
      })
    );
    const ballWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.12, 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    ballGroup.add(ballCore, ballWire);
    ballGroup.position.set(0, 25.5, -7.2);
    scene.add(ballGroup);
    animData.ball = ballGroup;

    // 3D Swirling Metallic Confetti
    const confCount = 850;
    const confPos = new Float32Array(confCount * 3);
    const confCol = new Float32Array(confCount * 3);
    const cList = [
      new THREE.Color(0xfbbf24),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xf43f5e),
      new THREE.Color(0xe879f9),
      new THREE.Color(0xffffff),
    ];
    for (let i = 0; i < confCount; i++) {
      confPos[i * 3] = (Math.random() - 0.5) * 30;
      confPos[i * 3 + 1] = Math.random() * 34;
      confPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
      const c = cList[i % cList.length];
      confCol[i * 3] = c.r;
      confCol[i * 3 + 1] = c.g;
      confCol[i * 3 + 2] = c.b;
    }
    const confGeo = new THREE.BufferGeometry();
    confGeo.setAttribute("position", new THREE.BufferAttribute(confPos, 3));
    confGeo.setAttribute("color", new THREE.BufferAttribute(confCol, 3));
    const confetti = new THREE.Points(
      confGeo,
      new THREE.PointsMaterial({ size: 0.36, vertexColors: true, transparent: true, opacity: 0.95 })
    );
    scene.add(confetti);
    animData.confetti = confetti;

    animData.cameraPresets = {
      hero: { pos: new THREE.Vector3(0, 14.5, 31), target: new THREE.Vector3(0, 16, -6) },
      waterfront: { pos: new THREE.Vector3(0, 3.6, 22), target: new THREE.Vector3(0, 18, -7) },
      aerial: { pos: new THREE.Vector3(19, 31, 27), target: new THREE.Vector3(0, 14, -5) },
    };
  } else if (id === "london") {
    // --- STEP A: ENTIRE RIVER THAMES EMBANKMENT & WESTMINSTER BRIDGE ---
    addWaterfrontPromenade(ctx, 54, -8.5, 4.5, false);
    addHarbourYachts(ctx, [
      [-10, 12, 0.15], [4, 15, -0.1], [15, 11, 0.25],
    ]);
    // Westminster Bridge across the Thames with moving London bus/traffic lights
    const bridgeDeck = new THREE.Mesh(
      new THREE.BoxGeometry(52, 0.85, 3.0),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 })
    );
    bridgeDeck.position.set(0, 2.4, 5.2);
    scene.add(bridgeDeck);
    addMovingTraffic(ctx, 5.2, -24, 24, 14, 3.05);
    addCrowdLights(ctx, -22, 22, -7.8, 100, 1.05);

    // --- STEP B: LONDON EYE + PALACE OF WESTMINSTER & BIG BEN ---
    const wheelGroup = new THREE.Group();
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.3, 12, 56),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    const innerRim = new THREE.Mesh(
      new THREE.TorusGeometry(8.8, 0.14, 10, 56),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    wheelGroup.add(outerRim, innerRim);

    for (let i = 0; i < 32; i++) {
      const ang = (i / 32) * Math.PI * 2;
      if (i % 2 === 0) {
        const spoke = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.03, 9.6, 4),
          new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55 })
        );
        spoke.position.set(Math.cos(ang) * 4.8, Math.sin(ang) * 4.8, 0);
        spoke.rotation.z = ang - Math.PI / 2;
        wheelGroup.add(spoke);
      }
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 10, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf43f5e : 0xfef08a })
      );
      cap.position.set(Math.cos(ang) * 9.75, Math.sin(ang) * 9.75, 0);
      wheelGroup.add(cap);
    }
    wheelGroup.position.set(-7.2, 11.8, -4.5);
    scene.add(wheelGroup);
    animData.wheel = wheelGroup;

    const legMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82 });
    [-1, 1].forEach((dir) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 13.0, 8), legMat);
      leg.position.set(-7.2 + dir * 2.9, 5.9, -6.0);
      leg.rotation.z = dir * 0.24;
      scene.add(leg);
    });

    // Palace of Westminster Wing + Elizabeth Tower (Big Ben)
    const benMat = new THREE.MeshStandardMaterial({
      color: 0x9a7b4f,
      emissive: 0x451a03,
      emissiveIntensity: 0.35,
      roughness: 0.55,
    });
    const palace = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 4.2), benMat);
    palace.position.set(16.2, 3.1, -4.5);
    scene.add(palace);

    const ben = new THREE.Mesh(new THREE.BoxGeometry(3.8, 22, 3.8), benMat);
    ben.position.set(9.8, 11.0, -4.5);
    scene.add(ben);

    const clockMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const faceOffsets: [number, number, number, number][] = [
      [9.8, 18.2, -2.55, 0],
      [9.8, 18.2, -6.45, Math.PI],
      [11.75, 18.2, -4.5, Math.PI / 2],
      [7.85, 18.2, -4.5, -Math.PI / 2],
    ];
    faceOffsets.forEach(([x, y, z, ry]) => {
      const face = new THREE.Mesh(new THREE.CircleGeometry(1.32, 24), clockMat);
      face.position.set(x, y, z);
      face.rotation.y = ry;
      scene.add(face);
    });

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.75, 7.8, 4),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65 })
    );
    roof.position.set(9.8, 25.9, -4.5);
    roof.rotation.y = Math.PI / 4;
    scene.add(roof);

    for (let r = 0; r < 2; r++) {
      const bMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const bRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.0, 32), bMat);
      bRing.position.set(9.8, 22.0, -4.5);
      bRing.rotation.x = Math.PI / 2;
      scene.add(bRing);
      animData.bellRings.push({ mesh: bRing, mat: bMat, progress: r * 0.5 });
    }
  } else if (id === "paris") {
    // --- STEP A: CHAMP DE MARS GARDENS & CHAMPS-ÉLYSÉES AXIS ---
    addAvenueTrees(ctx, [
      [-12, 4], [-12, 10], [-12, 16], [-12, 22],
      [12, 4], [12, 10], [12, 16], [12, 22],
    ]);
    addMovingTraffic(ctx, 18, -24, 24, 12, 0.35);
    addCrowdLights(ctx, -14, 14, 9.5, 120, 0.45);

    // Distant Illuminated Arc de Triomphe silhouette along axis
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0xca8a04,
      emissive: 0x713f12,
      emissiveIntensity: 0.38,
    });
    const arcL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.0), arcMat);
    arcL.position.set(-16.5, 3.1, -14);
    const arcR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.0), arcMat);
    arcR.position.set(-11.5, 3.1, -14);
    const arcTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.4, 2.2), arcMat);
    arcTop.position.set(-14, 7.2, -14);
    scene.add(arcL, arcR, arcTop);

    // --- STEP B: SCULPTED 4-LEGGED IRON-LATTICE EIFFEL TOWER ---
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x92400e,
      emissive: 0xd97706,
      emissiveIntensity: 0.48,
      metalness: 0.78,
      roughness: 0.32,
      wireframe: true,
    });
    const solidIronMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      emissive: 0xb45309,
      emissiveIntensity: 0.4,
      metalness: 0.75,
      roughness: 0.35,
    });

    const lowerLat = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 7.2, 10, 4, 6, true), ironMat);
    lowerLat.position.set(0, 5.0, -2.5);
    lowerLat.rotation.y = Math.PI / 4;
    scene.add(lowerLat);

    const midLat = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 3.3, 9.5, 4, 6, true), ironMat);
    midLat.position.set(0, 14.75, -2.5);
    midLat.rotation.y = Math.PI / 4;
    scene.add(midLat);

    const topLat = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.65, 12.2, 4, 8, true), ironMat);
    topLat.position.set(0, 25.6, -2.5);
    topLat.rotation.y = Math.PI / 4;
    scene.add(topLat);

    [
      { y: 9.8, s: 6.8 },
      { y: 19.2, s: 3.8 },
      { y: 30.8, s: 1.6 },
    ].forEach((d) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(d.s, 0.8, d.s), solidIronMat);
      deck.position.set(0, d.y, -2.5);
      scene.add(deck);
    });

    // Rotating Twin Lighthouse Searchlight Beams
    const searchPivot = new THREE.Group();
    searchPivot.position.set(0, 32.0, -2.5);
    [-1, 1].forEach((dir) => {
      const coneGeo = new THREE.ConeGeometry(2.8, 52, 16, 1, true);
      coneGeo.translate(0, -26, 0);
      coneGeo.rotateZ((dir * Math.PI) / 2.25);
      const cone = new THREE.Mesh(
        coneGeo,
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      searchPivot.add(cone);
    });
    scene.add(searchPivot);
    animData.searchlight = searchPivot;

    // 200 Synchronized Diamond Strobe Sparkles
    for (let i = 0; i < 200; i++) {
      const h = 1.2 + Math.random() * 30;
      const r = Math.pow(1 - h / 34, 1.35) * 5.9;
      const ang = Math.random() * Math.PI * 2;
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      sp.position.set(Math.cos(ang) * r, h, -2.5 + Math.sin(ang) * r);
      scene.add(sp);
      animData.sparkles.push({ mesh: sp, seed: i * 3.17 });
    }
  } else if (id === "tokyo" || id === "seoul") {
    const isTokyo = id === "tokyo";
    addAvenueTrees(ctx, [
      [-15, 6], [-9, 6], [4, 7], [13, 7],
    ]);
    addMovingTraffic(ctx, 11.5, -24, 24, 14, 0.35);
    addCrowdLights(ctx, -18, 18, 7.5, 95, 0.45);

    const roofMat = new THREE.MeshStandardMaterial({
      color: isTokyo ? 0xdc2626 : 0x38bdf8,
      emissive: isTokyo ? 0x7f1d1d : 0x1e3a8a,
      emissiveIntensity: 0.55,
    });
    const timberMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    if (isTokyo) {
      // Vermilion Torii Entrance Gate
      const toriiMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.45,
      });
      [-2.2, 2.2].forEach((tx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 8), toriiMat);
        post.position.set(-7.5 + tx, 2.6, 5.2);
        scene.add(post);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.55, 0.6), toriiMat);
      lintel.position.set(-7.5, 5.3, 5.2);
      scene.add(lintel);
    }

    const tiers = isTokyo ? 5 : 2;
    for (let t = 0; t < tiers; t++) {
      const w = 6.4 - t * 0.85;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, w), timberMat);
      tier.position.set(-7.5, 1.4 + t * 3.2, -2.5);
      scene.add(tier);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.94, 1.6, 4), roofMat);
      roof.position.set(-7.5, 3.2 + t * 3.2, -2.5);
      roof.rotation.y = Math.PI / 4;
      scene.add(roof);
    }

    // Suspended Bronze Bell + Expanding Golden Midnight Shockwaves
    const bell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.98, 1.9, 16),
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x92400e,
        emissiveIntensity: 0.5,
        metalness: 0.86,
      })
    );
    bell.position.set(-7.5, 2.0, 1.2);
    scene.add(bell);

    for (let r = 0; r < 2; r++) {
      const bMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const bRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.4, 32), bMat);
      bRing.position.set(-7.5, 2.1, 1.2);
      bRing.rotation.x = Math.PI / 2;
      scene.add(bRing);
      animData.bellRings.push({ mesh: bRing, mat: bMat, progress: r * 0.5 });
    }

    if (isTokyo) {
      const redLat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 4.6, 28, 4, 9, true),
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xf43f5e,
          emissiveIntensity: 0.68,
          wireframe: true,
        })
      );
      redLat.position.set(8.8, 14, -4.5);
      redLat.rotation.y = Math.PI / 4;
      scene.add(redLat);
      addRealisticSkyscraper(ctx, 17, -9, 4.4, 17, 4.2, false, "#f43f5e");
      addRealisticSkyscraper(ctx, 1.5, -13, 4.6, 15, 4.4, true, "#fbbf24");
    } else {
      const lotte = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 3.8, 31, 10),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.38,
          metalness: 0.88,
          roughness: 0.14,
        })
      );
      lotte.position.set(8.8, 15.5, -4.5);
      scene.add(lotte);
      addVolumetricLasers(ctx, 27.5, 8, 0x38bdf8, 0xc084fc, 0.45, -4.5);
      addRealisticSkyscraper(ctx, 17.5, -8, 4.2, 14, 4.0, true, "#c084fc");
    }
  } else if (id === "taipei") {
    addAvenueTrees(ctx, [[-14, 7], [-7, 7], [7, 7], [14, 7]]);
    addMovingTraffic(ctx, 10.5, -24, 24, 14, 0.35);
    addCrowdLights(ctx, -16, 16, 7.5, 95, 0.45);

    for (let s = 0; s < 8; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(2.95 - s * 0.14, 2.1 - s * 0.11, 2.95, 4),
        new THREE.MeshStandardMaterial({
          color: 0x0f766e,
          emissive: 0x10b981,
          emissiveIntensity: 0.44,
          metalness: 0.75,
          roughness: 0.2,
        })
      );
      seg.position.set(0, 2.0 + s * 2.95, -3.5);
      seg.rotation.y = Math.PI / 4;
      scene.add(seg);

      for (let c = 0; c < 4; c++) {
        const ang = (c / 4) * Math.PI * 2;
        const jet = new THREE.Mesh(
          new THREE.ConeGeometry(0.26, 3.6, 6),
          new THREE.MeshBasicMaterial({
            color: s % 2 === 0 ? 0xfbbf24 : 0x38bdf8,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
          })
        );
        jet.position.set(
          Math.cos(ang) * (2.7 - s * 0.12),
          3.3 + s * 2.95,
          -3.5 + Math.sin(ang) * (2.7 - s * 0.12)
        );
        jet.rotation.z = -Math.cos(ang) * 1.15;
        jet.rotation.x = Math.sin(ang) * 1.15;
        scene.add(jet);
        animData.tierJets.push({ mesh: jet, phase: s * 0.65 + c * 0.2 });
      }
    }
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.42, 7.0, 10),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    spire.position.set(0, 29.0, -3.5);
    scene.add(spire);
    addRealisticSkyscraper(ctx, -13, -7, 4.4, 14, 4.0, false, "#38bdf8");
    addRealisticSkyscraper(ctx, 13, -6, 4.6, 15.5, 4.2, true, "#fbbf24");
  } else if (id === "singapore") {
    addWaterfrontPromenade(ctx, 50, 4.8, 4.2, false);
    addTropicalPalms(ctx, [[-19, 5.2], [-11, 5.2], [11, 5.2], [19, 5.2]]);
    addHarbourYachts(ctx, [[-9, 14, 0.3], [6, 16, -0.35], [14, 12, 0.5]]);
    addCrowdLights(ctx, -20, 20, 5.4, 95, 1.05);

    [-7.2, 0, 7.2].forEach((x) => {
      const tower = addRealisticSkyscraper(ctx, x, -4.5, 3.2, 19.5, 2.9, false, "#38bdf8");
      tower.rotation.z = 0.045;
    });

    const skyPark = new THREE.Mesh(
      new THREE.BoxGeometry(24.0, 1.4, 4.6),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.68,
        metalness: 0.78,
      })
    );
    skyPark.position.set(0.6, 20.2, -4.5);
    scene.add(skyPark);

    const poolGlow = new THREE.Mesh(
      new THREE.BoxGeometry(21.0, 0.26, 0.45),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    poolGlow.position.set(0.6, 21.05, -2.2);
    scene.add(poolGlow);

    // ArtScience Museum Lotus + Gardens by the Bay Supertrees
    const artMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe879f9,
      emissiveIntensity: 0.38,
    });
    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.98, 4.0, 4), artMat);
      petal.position.set(-14.5 + Math.cos(ang) * 1.65, 2.4, 3.2 + Math.sin(ang) * 1.65);
      petal.rotation.z = -Math.cos(ang) * 0.55;
      petal.rotation.x = Math.sin(ang) * 0.55;
      scene.add(petal);
    }

    // Glowing Supertrees behind MBS
    [-16, 17, 21].forEach((sx, idx) => {
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.85, 9 + idx, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      st.position.set(sx, (9 + idx) / 2, -13);
      scene.add(st);
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 0.5, 1.2, 12),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xe879f9 : 0x38bdf8 })
      );
      crown.position.set(sx, 9.2 + idx, -13);
      scene.add(crown);
    });

    addVolumetricLasers(ctx, 21.2, 8, 0x38bdf8, 0xfbbf24, 0.5, -4.5);
  } else if (id === "kualalumpur") {
    addAvenueTrees(ctx, [[-15, 7], [-9, 7], [9, 7], [15, 7]]);
    addCrowdLights(ctx, -18, 18, 8.5, 95, 0.45);

    // KLCC Lake Symphony Fountains
    for (let f = -6; f <= 6; f += 1.5) {
      const jet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.24, 1, 6),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
      );
      jet.position.set(f, 0.5, 4.5);
      scene.add(jet);
      animData.fountains.push({ mesh: jet, phase: f * 0.7, maxH: 5.5 });
    }

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.3,
      metalness: 0.9,
      roughness: 0.16,
    });
    [-5.4, 5.4].forEach((tx) => {
      [
        { r: 2.9, h: 11.5, y: 5.75 },
        { r: 2.4, h: 6.8, y: 14.8 },
        { r: 1.85, h: 4.8, y: 20.5 },
        { r: 1.2, h: 3.4, y: 24.6 },
        { r: 0.58, h: 2.8, y: 27.6 },
      ].forEach((tier) => {
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(tier.r, tier.r * 1.05, tier.h, 8),
          steelMat
        );
        m.position.set(tx, tier.y, -4);
        scene.add(m);
      });
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.26, 6.0, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      spire.position.set(tx, 32.0, -4);
      scene.add(spire);
    });

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 1.2, 1.6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    bridge.position.set(0, 12.8, -4);
    scene.add(bridge);
    addVolumetricLasers(ctx, 29, 8, 0x38bdf8, 0xfbbf24, 0.46, -4);
  } else if (id === "rio") {
    addWaterfrontPromenade(ctx, 56, 4.5, 5.8, false);
    addTropicalPalms(ctx, [[-22, 5.2], [-14, 5.2], [-6, 5.2], [6, 5.2], [14, 5.2], [22, 5.2]]);
    addHarbourYachts(ctx, [[-11, 15, 0.2], [0, 17, 0], [11, 15, -0.2]]);
    addCrowdLights(ctx, -24, 24, 5.8, 150, 1.05);

    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(14.5, 19.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f2922, roughness: 0.9 })
    );
    mountain.position.set(-4.5, 9.75, -13);
    scene.add(mountain);

    const statueMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfef08a,
      emissiveIntensity: 0.78,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 5.6, 10), statueMat);
    body.position.set(-4.5, 22.0, -13);
    const arms = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.6), statueMat);
    arms.position.set(-4.5, 23.6, -13);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 10), statueMat);
    head.position.set(-4.5, 25.2, -13);
    scene.add(body, arms, head);

    addRealisticSkyscraper(ctx, 15, -6, 4.6, 12, 4.0, false, "#fbbf24");
    addRealisticSkyscraper(ctx, 21, -4, 4.4, 11, 4.0, true, "#38bdf8");
  } else if (id === "auckland") {
    addWaterfrontPromenade(ctx, 48, 5.5, 4.5, false);
    addHarbourYachts(ctx, [[-12, 14, 0.4], [-3, 16, -0.2], [9, 13, 0.6]]);
    addCrowdLights(ctx, -18, 18, 6.2, 90, 1.05);

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 2.0, 24, 22),
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.34,
        metalness: 0.55,
      })
    );
    shaft.position.set(0, 12, -4);
    scene.add(shaft);

    const podMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.9,
    });
    animData.lotusMats.push(podMat);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 2.6, 3.4, 24), podMat);
    pod.position.set(0, 21.5, -4);
    scene.add(pod);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.42, 10.2, 10),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    spire.position.set(0, 28.0, -4);
    scene.add(spire);

    addRealisticSkyscraper(ctx, -11, -7, 4.0, 13, 3.8, false, "#38bdf8");
    addRealisticSkyscraper(ctx, 11, -6, 4.2, 15, 4.0, true, "#f472b6");
  } else if (id === "cairo") {
    const sandMat = new THREE.MeshStandardMaterial({
      color: 0xc28e48,
      emissive: 0x78350f,
      emissiveIntensity: 0.32,
      roughness: 0.82,
    });
    const p1 = new THREE.Mesh(new THREE.ConeGeometry(12, 15.5, 4), sandMat);
    p1.position.set(-6.5, 7.75, -7);
    p1.rotation.y = Math.PI / 4;
    const p2 = new THREE.Mesh(new THREE.ConeGeometry(9.8, 12.8, 4), sandMat);
    p2.position.set(8.5, 6.4, -11);
    p2.rotation.y = Math.PI / 4;
    const p3 = new THREE.Mesh(new THREE.ConeGeometry(5.8, 7.6, 4), sandMat);
    p3.position.set(14.5, 3.8, -1.5);
    p3.rotation.y = Math.PI / 4;
    scene.add(p1, p2, p3);
    addVolumetricLasers(ctx, 15.8, 10, 0xfbbf24, 0x38bdf8, 0.52, -7);
    addCrowdLights(ctx, -18, 18, 9, 85, 0.45);
  } else if (id === "istanbul") {
    // === ISTANBUL: BOSPHORUS BRIDGE (EUROPE <-> ASIA) + ORTAKÖY MOSQUE ===
    addHarbourYachts(ctx, [[-10, 13, 0.2], [5, 15, -0.3], [16, 11, 0.4]]);
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.9, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 })
    );
    deck.position.set(0, 5.2, -3.5);
    scene.add(deck);
    addMovingTraffic(ctx, -3.5, -26, 26, 18, 5.8);

    const towerMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xf43f5e,
      emissiveIntensity: 0.45,
    });
    [-14, 14].forEach((tx) => {
      [-1.3, 1.3].forEach((tz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 19.5, 0.95), towerMat);
        leg.position.set(tx, 9.75, -3.5 + tz);
        scene.add(leg);
      });
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 3.4), towerMat);
      cross.position.set(tx, 17.5, -3.5);
      scene.add(cross);
    });

    // Illuminated Suspension Cable Catenary
    const cablePts: THREE.Vector3[] = [];
    for (let x = -28; x <= 28; x += 2) {
      const y =
        Math.abs(x) <= 14
          ? 7.5 + Math.pow(x / 14, 2) * 11.5
          : 19 - ((Math.abs(x) - 14) / 14) * 13.5;
      cablePts.push(new THREE.Vector3(x, y, -2.2));
    }
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 64, 0.14, 6, false),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    scene.add(cable);

    // Ortaköy Waterfront Mosque Dome & Twin Minarets
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.3 })
    );
    dome.position.set(-18, 3.2, 6.5);
    scene.add(dome);
    [-20.8, -15.2].forEach((mx) => {
      const min = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.3, 8.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
      );
      min.position.set(mx, 4.25, 6.5);
      scene.add(min);
    });
  } else if (id === "berlin") {
    // === BERLIN: BRANDENBURG GATE + STRASSE DES 17. JUNI ===
    addAvenueTrees(ctx, [[-14, 5], [-14, 12], [-14, 19], [14, 5], [14, 12], [14, 19]]);
    addCrowdLights(ctx, -12, 12, 9, 130, 0.45);
    const gateMat = new THREE.MeshStandardMaterial({
      color: 0xd6c7a9,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
    });
    for (let c = -7.5; c <= 7.5; c += 3) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 11, 12), gateMat);
      col.position.set(c, 5.5, -3);
      scene.add(col);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(19.5, 3.2, 4.2), gateMat);
    lintel.position.set(0, 12.6, -3);
    scene.add(lintel);
    const quadriga = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.8, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0xfbbf24, emissiveIntensity: 0.55 })
    );
    quadriga.position.set(0, 15.6, -3);
    scene.add(quadriga);
    addVolumetricLasers(ctx, 15.8, 10, 0x38bdf8, 0xf43f5e, 0.54, -3);
  } else if (id === "la") {
    // === LAS VEGAS STRIP: LUXOR SKY-BEAM PYRAMID + BELLAGIO FOUNTAINS + NEON RESORTS ===
    addMovingTraffic(ctx, 11, -26, 26, 18, 0.35);
    addTropicalPalms(ctx, [[-18, 8.5], [-10, 8.5], [10, 8.5], [18, 8.5]]);
    addCrowdLights(ctx, -20, 20, 9.2, 115, 0.45);

    const luxor = new THREE.Mesh(
      new THREE.ConeGeometry(9.5, 11.5, 4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.92, roughness: 0.1 })
    );
    luxor.position.set(-10, 5.75, -6);
    luxor.rotation.y = Math.PI / 4;
    scene.add(luxor);

    // Iconic Vertical Luxor Sky Beam
    const skyBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 1.1, 60, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    skyBeam.position.set(-10, 41, -6);
    scene.add(skyBeam);

    addRealisticSkyscraper(ctx, 6, -6, 6.2, 20, 4.8, false, "#e879f9");
    addRealisticSkyscraper(ctx, 15, -4, 5.4, 16, 4.4, true, "#fbbf24");
    addRealisticSkyscraper(ctx, -21, -4, 5.0, 15, 4.2, true, "#38bdf8");

    // Bellagio Golden Dancing Fountains
    for (let f = -9; f <= 9; f += 1.5) {
      const jet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.28, 1, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 })
      );
      jet.position.set(f, 0.5, 4.2);
      scene.add(jet);
      animData.fountains.push({ mesh: jet, phase: f * 0.6, maxH: 8.5 });
    }
  } else {
    // === SMART CLIMATE-AWARE ENTIRE LOCATION GENERATOR FOR ALL REMAINING CITIES ===
    if (location.hasWaterfront) {
      addWaterfrontPromenade(ctx, 52, 5.0, 4.8, false);
      addHarbourYachts(ctx, [[-11, 14, 0.3], [3, 16, -0.2], [14, 12, 0.5]]);
    } else {
      addAvenueTrees(ctx, [[-14, 6], [-8, 6], [8, 6], [14, 6]]);
    }
    if (location.climate === "tropical" || location.climate === "desert") {
      addTropicalPalms(ctx, [[-18, 5.4], [-9, 5.4], [9, 5.4], [18, 5.4]]);
    }
    addMovingTraffic(ctx, 6.8, -24, 24, 12, location.hasWaterfront ? 1.05 : 0.35);
    addCrowdLights(ctx, -20, 20, 5.5, 95, location.hasWaterfront ? 1.05 : 0.45);

    addRealisticSkyscraper(ctx, -16, -5, 4.4, 14, 4.0, false, accent1);
    addRealisticSkyscraper(ctx, -9.5, -7, 4.8, 19, 4.4, true, accent2);
    addRealisticSkyscraper(ctx, -1.5, -4, 5.6, 24, 5.0, false, accent1);
    addRealisticSkyscraper(ctx, 6.8, -6, 5.0, 18, 4.4, true, accent2);
    addRealisticSkyscraper(ctx, 14, -4, 4.2, 14, 4.0, false, accent1);
    addRealisticSkyscraper(ctx, 20, -8, 4.6, 12, 4.0, true, accent2);
    addVolumetricLasers(
      ctx,
      23,
      8,
      new THREE.Color(accent1).getHex(),
      new THREE.Color(accent2).getHex(),
      0.48,
      -4
    );
  }
}
