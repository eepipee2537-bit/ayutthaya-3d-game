/**
 * ==========================================================================
 * js/riversideVillage.js - หมู่บ้านเรือนไทยความละเอียดสูง (วงกลมมุมล่างขวาเกาะเมือง)
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};
window.AyutthayaGame.modules.buildRiversideVillage = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.0;
  const GROUND_Y = G.GROUND_Y || 1.2;
  const group = new THREE.Group();
  group.name = 'AyutthayaLandVillage';

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8c562e, roughness: 0.78 });
  const lightWoodMat = new THREE.MeshStandardMaterial({ color: 0xa46b3e, roughness: 0.76 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4f2d16, roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xa84228, roughness: 0.68 });
  const roofLowerMat = new THREE.MeshStandardMaterial({ color: 0x8d3520, roughness: 0.74 });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xc95a38, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xebd9bc, roughness: 0.76 });
  const jarMat = new THREE.MeshStandardMaterial({ color: 0x9e5236, roughness: 0.85 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x4f6d2c, roughness: 0.86 });

  function isExactLand(wx, wz) {
    const bx = wx / S;
    const bz = wz / S;
    if (bx < -220 || bx > 180 || bz < -210 || bz > 190) return false;
    if (bx >= -186 && bx <= -30 && bz >= -168 && bz <= -36) return false;
    if (G.isNearCityWall && G.isNearCityWall(wx, wz, 10)) return false;
    if (Array.isArray(G.colliders) &&
        G.colliders.some((c) => {
          if (typeof c.radius === 'number') {
            return Math.hypot(wx - c.x, wz - c.z) < c.radius * S + 10;
          }
          return wx > c.minX - 12 && wx < c.maxX + 12 &&
            wz > c.minZ - 12 && wz < c.maxZ + 12;
        })) return false;
    if (G.isWaterAt && G.isWaterAt(wx, wz, 2.2)) return false;
    return true;
  }

  function findLocalLandPoint(baseX, baseZ) {
    if (isExactLand(baseX, baseZ)) return { x: baseX, z: baseZ };
    for (let i = 1; i <= 20; i++) {
      const ang = i * 0.65;
      const rad = (1.2 + i * 0.45) * S;
      const tx = baseX + Math.cos(ang) * rad;
      const tz = baseZ + Math.sin(ang) * rad;
      if (isExactLand(tx, tz)) return { x: tx, z: tz };
    }
    return null;
  }

  function createThaiHouse(x, z, rotY = 0, scale = 1.0, idx = 0) {
    const house = new THREE.Group();
    const isDetailed = idx < 90;
    house.position.set(x, GROUND_Y, z);
    house.rotation.y = rotY;
    house.scale.setScalar(scale);

    const w = 6.4;
    const d = 7.6;
    const stiltH = 1.65;
    const wallH = 2.65;

    const postPositions = [
      [-w * 0.43, -d * 0.42],
      [ 0,          -d * 0.42],
      [ w * 0.43, -d * 0.42],
      [-w * 0.43,  0],
      [ w * 0.43,  0],
      [-w * 0.43,  d * 0.42],
      [ 0,          d * 0.42],
      [ w * 0.43,  d * 0.42]
    ];
    const footingGeo = new THREE.BoxGeometry(0.56, 0.24, 0.56);
    const postGeo = new THREE.CylinderGeometry(0.16, 0.19, stiltH, 8);

    postPositions.forEach(([px, pz]) => {
      const footing = new THREE.Mesh(footingGeo, trimMat);
      footing.position.set(px, 0.12, pz);
      footing.castShadow = true;
      footing.receiveShadow = true;
      house.add(footing);

      const post = new THREE.Mesh(postGeo, darkWoodMat);
      post.position.set(px, stiltH * 0.5, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      house.add(post);
    });

    const crossBeamGeo = new THREE.BoxGeometry(w * 0.92, 0.26, 0.26);
    [-d * 0.42, 0, d * 0.42].forEach((bz) => {
      const beam = new THREE.Mesh(crossBeamGeo, darkWoodMat);
      beam.position.set(0, stiltH - 0.12, bz);
      beam.castShadow = true;
      house.add(beam);
    });

    const floorY = stiltH + 0.18;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.36, d + 0.5), lightWoodMat);
    floor.position.set(0, floorY, 0);
    floor.castShadow = true;
    floor.receiveShadow = true;
    house.add(floor);

    const cabinY = floorY + 0.18 + wallH * 0.5;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), woodMat);
    cabin.position.set(0, cabinY, 0);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    house.add(cabin);

    const beltTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.16, d + 0.18), darkWoodMat);
    beltTrim.position.set(0, floorY + 0.18 + wallH * 0.55, 0);
    cabin.castShadow = true;
    house.add(beltTrim);

    const winFrameGeo = new THREE.BoxGeometry(0.16, 1.15, 1.05);
    const winLeafGeo = new THREE.BoxGeometry(0.1, 0.96, 0.44);
    if (isDetailed) [-1, 1].forEach((side) => {
      [-1.65, 1.65].forEach((wz, wIdx) => {
        const wx = side * (w * 0.5 + 0.04);
        const wy = floorY + 0.18 + 1.35;

        const frame = new THREE.Mesh(winFrameGeo, darkWoodMat);
        frame.position.set(wx, wy, wz);
        house.add(frame);

        const leafL = new THREE.Mesh(winLeafGeo, lightWoodMat);
        leafL.position.set(wx + side * 0.08, wy, wz - 0.25);
        leafL.rotation.y = side * (wIdx % 2 === 0 ? 0.25 : 0.12);
        house.add(leafL);

        const leafR = new THREE.Mesh(winLeafGeo, lightWoodMat);
        leafR.position.set(wx + side * 0.08, wy, wz + 0.25);
        leafR.rotation.y = -side * (wIdx % 2 === 0 ? 0.25 : 0.12);
        house.add(leafR);
      });
    });

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.95, 0.18), darkWoodMat);
    doorFrame.position.set(0, floorY + 0.18 + 0.98, d * 0.5 + 0.04);
    house.add(doorFrame);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.78, 0.12), lightWoodMat);
    doorPanel.position.set(0, floorY + 0.18 + 0.9, d * 0.5 + 0.08);
    house.add(doorPanel);

    if (isDetailed) [-1.85, 1.85].forEach((wx) => {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.28, 0.12), trimMat);
      shutter.position.set(wx, floorY + 1.45, d * 0.5 + 0.10);
      shutter.castShadow = true;
      house.add(shutter);

      const shutterPanel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.86, 0.14), darkWoodMat);
      shutterPanel.position.set(wx, floorY + 1.45, d * 0.5 + 0.16);
      house.add(shutterPanel);
    });

    const porchW = w * 0.92;
    const porchD = 2.4;
    const porchZ = d * 0.5 + porchD * 0.5;
    const porch = new THREE.Mesh(new THREE.BoxGeometry(porchW, 0.28, porchD), lightWoodMat);
    porch.position.set(0, floorY - 0.04, porchZ);
    porch.castShadow = true;
    porch.receiveShadow = true;
    house.add(porch);

    [-porchW * 0.42, porchW * 0.42].forEach((px) => {
      const porchPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 0.16), darkWoodMat);
      porchPost.position.set(px, floorY + 0.55, porchZ + porchD * 0.42);
      house.add(porchPost);
    });

    const railTopGeo = new THREE.BoxGeometry(0.14, 0.12, porchD * 0.88);
    const railPostGeo = new THREE.BoxGeometry(0.16, 0.95, 0.16);
    [-1, 1].forEach((side) => {
      const rx = side * (porchW * 0.48);
      const railTop = new THREE.Mesh(railTopGeo, darkWoodMat);
      railTop.position.set(rx, floorY + 0.85, porchZ + 0.1);
      railTop.castShadow = true;
      house.add(railTop);

      [-0.75, 0.75].forEach((rz) => {
        const rPost = new THREE.Mesh(railPostGeo, darkWoodMat);
        rPost.position.set(rx, floorY + 0.42, porchZ + rz);
        rPost.castShadow = true;
        house.add(rPost);
      });
    });

    const stepCount = 4;
    const stairW = 1.45;
    const stairZ = porchZ + porchD * 0.5 + 0.75;
    for (let sIdx = 0; sIdx < stepCount; sIdx++) {
      const ratio = (stepCount - sIdx) / stepCount;
      const stepH = floorY * ratio;
      const stepMesh = new THREE.Mesh(
        new THREE.BoxGeometry(stairW, 0.18, 0.42),
        woodMat
      );
      stepMesh.position.set(0, Math.max(0.09, stepH - 0.09), stairZ - (stepCount - 1 - sIdx) * 0.36);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      house.add(stepMesh);
    }

    const roofBaseY = floorY + 0.18 + wallH;
    const spanX = w + 1.9;
    const spanZ = d + 2.2;

    const gableGeo = new THREE.ConeGeometry(w * 0.68, 1.45, 4);
    const gable = new THREE.Mesh(gableGeo, trimMat);
    gable.position.set(0, roofBaseY + 0.65, 0);
    gable.rotation.y = Math.PI / 4;
    gable.scale.set(1.0, 1.0, d / w);
    gable.castShadow = true;
    house.add(gable);

    const lowerRoof = new THREE.Mesh(
      new THREE.ConeGeometry((spanX + 0.9) * 0.78, 1.55, 4),
      roofLowerMat
    );
    lowerRoof.position.set(0, roofBaseY + 0.72, 0);
    lowerRoof.rotation.y = Math.PI / 4;
    lowerRoof.scale.set(1.05, 0.95, (spanZ + 0.9) / (spanX + 0.9));
    lowerRoof.castShadow = true;
    house.add(lowerRoof);

    const upperRoof = new THREE.Mesh(
      new THREE.ConeGeometry(spanX * 0.74, 2.35, 4),
      roofMat
    );
    upperRoof.position.set(0, roofBaseY + 1.75, 0);
    upperRoof.rotation.y = Math.PI / 4;
    upperRoof.scale.set(1.0, 1.05, spanZ / spanX);
    upperRoof.castShadow = true;
    house.add(upperRoof);

    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.24, d * 0.82),
      ridgeMat
    );
    ridge.position.set(0, roofBaseY + 2.92, 0);
    ridge.castShadow = true;
    house.add(ridge);

    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), jarMat);
    jar.scale.set(1.0, 1.15, 1.0);
    jar.position.set(w * 0.5 + 0.75, 0.48, d * 0.25);
    jar.castShadow = true;
    jar.receiveShadow = true;
    house.add(jar);

    if (idx % 2 === 0) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), foliageMat);
      bush.scale.set(1.2, 0.75, 1.1);
      bush.position.set(-w * 0.5 - 0.95, 0.65, -d * 0.25);
      bush.castShadow = true;
      bush.receiveShadow = true;
      house.add(bush);
    }

    house.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = isDetailed;
        child.receiveShadow = isDetailed;
      }
    });
    group.add(house);
    const clearance = 10 * scale + 3;
    G.noNatureZones.push({
      minX: x - clearance,
      maxX: x + clearance,
      minZ: z - clearance,
      maxZ: z + clearance
    });

  }

  const targetCircleSpots = [
    
  ];

  let focusPoint = { x: 154 * S, y: GROUND_Y, z: 105 * S };
  let placedCount = 0;
  const simplifyHousing = true;

  const houseCandidates = [];
  const random = (seed) => {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  const placedSites = [];
  for (let attempt = 0; attempt < 5000 && placedCount < 300; attempt++) {
    const idx = houseCandidates.length;
    const bx = -220 + random(attempt * 7 + 11) * 400;
    const bz = -210 + random(attempt * 13 + 17) * 400;
    if (placedSites.some((site) => Math.hypot((bx - site.x) * S, (bz - site.z) * S) < 11 * S)) continue;

    houseCandidates.push([bx, bz]);
    const safe = findLocalLandPoint(bx * S, bz * S);
    if (!safe) continue;

    if (placedSites.some((site) => Math.hypot(safe.x - site.x, safe.z - site.z) < 8)) continue;

    const sc = 0.82 + random(idx * 7 + 3) * 0.36;
    const rot = random(idx * 11 + 5) * Math.PI * 2;
    createThaiHouse(safe.x, safe.z, rot, sc, idx);
    placedSites.push({ x: safe.x, z: safe.z });

    if (placedCount === 12) {
      focusPoint = { x: safe.x, y: GROUND_Y, z: safe.z };
    }
    placedCount++;
  }

  G.villageFocusPoint = focusPoint;
  return { group, focusPoint };
};
