/**
 * ==========================================================================
 * js/nature.js - ต้นไม้ใหญ่ ต้นตาล กอหญ้า และบัวในบึงพระราม (ลดจำนวนอินสแตนซ์)
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};
window.AyutthayaGame.modules.buildNature = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.0;
  const GROUND_Y = G.GROUND_Y || 1.2;
  const WATER_Y = G.WATER_Y || -1.6;
  const natureGroup = new THREE.Group();
  natureGroup.name = 'AyutthayaRealisticNature';

  const spanX = 820 * S;
  const spanZ = 640 * S;

  function isInsideRoyalPalace(wx, wz) {
    const bx = wx / S;
    const bz = wz / S;
    return bx >= -183 && bx <= -32 && bz >= -165 && bz <= -39;
  }

  function isInsideCommunity(wx, wz) {
    return (G.noNatureZones || []).some((zone) =>
      wx >= zone.minX && wx <= zone.maxX && wz >= zone.minZ && wz <= zone.maxZ
    );
  }

  const treeCount = 1300;
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.52, 3.6, 6);
  const canopyGeo = new THREE.DodecahedronGeometry(2.7, 0);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e3624, roughness: 0.92 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const leafPalette = [
    new THREE.Color(0x3b632c),
    new THREE.Color(0x4b7836),
    new THREE.Color(0x5c8a41),
    new THREE.Color(0x315426),
    new THREE.Color(0x6d9645)
  ];

  const dummy = new THREE.Object3D();
  let placed = 0;

  const specialTrees = [
    [-168, -94], [-142, -92], [-172, -88],
    [-172, -52], [-156, -55],
    [-52, -135], [-46, -105], [-48, -75],
    [-25, -65], [60, -65], [18, -22], [18, -108]
  ];

  specialTrees.forEach(([bx, bz], idx) => {
    const tx = bx * S;
    const tz = bz * S;
    if (isInsideCommunity(tx, tz)) return;
    const sc = 1.15;
    dummy.position.set(tx, GROUND_Y + 1.8 * sc, tz);
    dummy.rotation.y = idx * 0.8;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(tx, GROUND_Y + 4.1 * sc, tz);
    dummy.scale.set(sc * 1.25, sc * 0.95, sc * 1.25);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(placed, dummy.matrix);
    canopyInst.setColorAt(placed, leafPalette[idx % leafPalette.length]);
    placed++;
  });

  for (let i = 0; i < treeCount * 3 && placed < treeCount; i++) {
    const tx = (Math.random() - 0.5) * spanX;
    const tz = (Math.random() - 0.5) * spanZ;

    const inPalace = isInsideRoyalPalace(tx, tz);
    const inWater = G.isWaterAt ? G.isWaterAt(tx, tz, 6) : false;
    const inCommunity = isInsideCommunity(tx, tz);

    if (!inPalace && !inWater && !inCommunity) {
      const sc = 0.85 + Math.random() * 0.95;
      dummy.position.set(tx, GROUND_Y + 1.8 * sc, tz);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(tx, GROUND_Y + 4.0 * sc, tz);
      dummy.scale.set(sc * (1.1 + Math.random() * 0.3), sc * 0.9, sc * (1.1 + Math.random() * 0.3));
      dummy.updateMatrix();
      canopyInst.setMatrixAt(placed, dummy.matrix);
      canopyInst.setColorAt(placed, leafPalette[placed % leafPalette.length]);
      placed++;
    }
  }

  trunkInst.count = placed;
  canopyInst.count = placed;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  natureGroup.add(trunkInst);
  natureGroup.add(canopyInst);

  const palmCount = 160;
  const palmTrunkGeo = new THREE.CylinderGeometry(0.16, 0.34, 9.5, 5);
  const palmCrownGeo = new THREE.ConeGeometry(2.1, 2.2, 6);
  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, trunkMat, palmCount);
  const palmCrownInst = new THREE.InstancedMesh(palmCrownGeo, new THREE.MeshStandardMaterial({ color: 0x3f6b2e, roughness: 0.8 }), palmCount);
  palmTrunkInst.castShadow = true;
  palmCrownInst.castShadow = true;

  let palmsPlaced = 0;
  for (let i = 0; i < palmCount * 4 && palmsPlaced < palmCount; i++) {
    const tx = (Math.random() - 0.5) * spanX;
    const tz = (Math.random() - 0.5) * spanZ;
    const inPalace = isInsideRoyalPalace(tx, tz);
    const inWater = G.isWaterAt ? G.isWaterAt(tx, tz, 6) : false;
    const inCommunity = isInsideCommunity(tx, tz);

    if (!inPalace && !inWater && !inCommunity) {
      const sc = 0.85 + Math.random() * 0.5;
      dummy.position.set(tx, GROUND_Y + 4.75 * sc, tz);
      dummy.rotation.set((Math.random() - 0.5) * 0.08, Math.random() * Math.PI, (Math.random() - 0.5) * 0.08);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      palmTrunkInst.setMatrixAt(palmsPlaced, dummy.matrix);

      dummy.position.set(tx, GROUND_Y + 9.6 * sc, tz);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      palmCrownInst.setMatrixAt(palmsPlaced, dummy.matrix);
      palmsPlaced++;
    }
  }
  palmTrunkInst.count = palmsPlaced;
  palmCrownInst.count = palmsPlaced;
  natureGroup.add(palmTrunkInst);
  natureGroup.add(palmCrownInst);

  const grassCount = 3000;
  const grassGeo = new THREE.ConeGeometry(0.55, 0.85, 4);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);

  const grassPalette = [
    new THREE.Color(0x558738),
    new THREE.Color(0x6b9e43),
    new THREE.Color(0x46732f),
    new THREE.Color(0x7ca84b)
  ];

  let grassPlaced = 0;
  for (let i = 0; i < grassCount * 2 && grassPlaced < grassCount; i++) {
    const gx = (Math.random() - 0.5) * spanX;
    const gz = (Math.random() - 0.5) * spanZ;

    const inPalace = isInsideRoyalPalace(gx, gz);
    const inWater = G.isWaterAt ? G.isWaterAt(gx, gz, 3) : false;
    const inCommunity = isInsideCommunity(gx, gz);

    if (!inPalace && !inWater && !inCommunity) {
      const sc = 0.7 + Math.random() * 1.1;
      dummy.position.set(gx, GROUND_Y + 0.3 * sc, gz);
      dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      dummy.scale.set(sc * 1.3, sc, sc * 1.3);
      dummy.updateMatrix();
      grassInst.setMatrixAt(grassPlaced, dummy.matrix);
      grassInst.setColorAt(grassPlaced, grassPalette[grassPlaced % grassPalette.length]);
      grassPlaced++;
    }
  }
  grassInst.count = grassPlaced;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  natureGroup.add(grassInst);

  const lotusCount = 80;
  const padGeo = new THREE.CircleGeometry(0.95, 8);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.65 });
  const padInst = new THREE.InstancedMesh(padGeo, padMat, lotusCount);

  for (let i = 0; i < lotusCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.random() * 24;
    const lx = (18 + Math.cos(angle) * rad * 1.2) * S;
    const lz = (-65 + Math.sin(angle) * rad * 0.9) * S;
    dummy.position.set(lx, WATER_Y + 0.04, lz);
    dummy.rotation.set(0, Math.random() * Math.PI, 0);
    dummy.scale.setScalar(0.6 + Math.random() * 0.8);
    dummy.updateMatrix();
    padInst.setMatrixAt(i, dummy.matrix);
  }
  natureGroup.add(padInst);

  return natureGroup;
};
