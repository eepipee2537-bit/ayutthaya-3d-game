/**
 * ==========================================================================
 * js/map.js - ภูมิประเทศ 3D แม่น้ำ คูเมือง และกำแพงวัง
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};

window.AyutthayaGame.modules.buildMap = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.0;
  const GROUND_Y = 1.2;
  const WATER_Y = -3.8;
  const WALL_SEGMENT_OVERLAP = 0.85;
  const ROYAL_GATE_OPENING_WIDTH = 3.2;
  const ROYAL_GATE_PILLAR_WIDTH = 0.68;
  const ROYAL_GATE_STEP_EXTRA_WIDTH = 1.4;
  const ROYAL_GATE_FOOTPRINT_HALF_WIDTH =
    (ROYAL_GATE_OPENING_WIDTH + ROYAL_GATE_PILLAR_WIDTH * 4.4 + ROYAL_GATE_STEP_EXTRA_WIDTH) / 2;
  G.GROUND_Y = GROUND_Y;
  G.WATER_Y = WATER_Y;
  G.wallWalks = [];
  G.wallRamps = [];

  const mapGroup = new THREE.Group();
  mapGroup.name = 'AyutthayaRealisticTerrain';
  G.mapGroup = mapGroup;

  const maxAniso = (G.renderer && G.renderer.capabilities) ? Math.min(2, G.renderer.capabilities.getMaxAnisotropy()) : 1;

  const WORLD_W = G.WORLD_W || (860 * S);
  const WORLD_D = G.WORLD_D || (680 * S);

  const rivers = [
    {
      width: 24,
      pts: [
        [-380, -320], [-305, -230], [-275, -155],
        [-280, -35], [-292, 95], [-265, 205], [-215, 275],
        [-115, 280], [-10, 240], [95, 175], [195, 185],
        [225, 210], [218, 310], [210, 365]
      ]
    },
    {
      width: 17,
      pts: [
        [-275, -155], [-195, -215], [-82, -225], [45, -228],
        [135, -265], [195, -320], [235, -365]
      ]
    },
    {
      width: 23,
      pts: [
        [235, -365], [242, -300], [248, -245], [248, -145],
        [246, -35], [248, 95], [225, 210]
      ]
    },
    {
      width: 12,
      pts: [
        [-340, -345], [-290, -265], [-225, -225], [-195, -215]
      ]
    },
    {
      width: 16,
      pts: [
        [246, -215], [305, -182], [355, -148]
      ]
    },
    {
      width: 13,
      pts: [
        [247, 25], [305, 8], [355, -8]
      ]
    }
  ];
  G.riverPaths = rivers;

  function distToSegment(px, pz, x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const l2 = dx * dx + dz * dz;
    if (l2 === 0) return Math.hypot(px - x1, pz - z1);
    let t = ((px - x1) * dx + (pz - z1) * dz) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
  }

  function getRiverFactor(bx, bz) {
    let maxFactor = 0;
    for (let r = 0; r < rivers.length; r++) {
      const rv = rivers[r];
      for (let i = 0; i < rv.pts.length - 1; i++) {
        const d = distToSegment(bx, bz, rv.pts[i][0], rv.pts[i][1], rv.pts[i + 1][0], rv.pts[i + 1][1]);
        const bankOuter = rv.width + 7.5;
        if (d < bankOuter) {
          const f = 1 - Math.max(0, Math.min(1, (d - rv.width * 0.45) / (bankOuter - rv.width * 0.45)));
          if (f > maxFactor) maxFactor = f;
        }
      }
    }
    const dPond = Math.hypot((bx - 18) / 1.2, (bz + 65) / 0.9);
    if (dPond < 34) {
      const fp = 1 - Math.max(0, Math.min(1, (dPond - 16) / 18));
      if (fp > maxFactor) maxFactor = fp;
    }
    return maxFactor;
  }

  G.isWaterAt = function (wx, wz, margin = 0) {
    const bx = wx / S;
    const bz = wz / S;
    if (margin <= 0) return getRiverFactor(bx, bz) > 0.08;
    return (
      getRiverFactor(bx, bz) > 0.05 ||
      getRiverFactor(bx + margin, bz) > 0.05 ||
      getRiverFactor(bx - margin, bz) > 0.05 ||
      getRiverFactor(bx, bz + margin) > 0.05 ||
      getRiverFactor(bx, bz - margin) > 0.05
    );
  };

  function getTerrainHeightAtBase(bx, bz, riverF = getRiverFactor(bx, bz)) {
    const inPalaceCompound = (bx >= -188 && bx <= -30 && bz >= -168 && bz <= -36);
    const inIslandFlat = (bx >= -255 && bx <= 215 && bz >= -205 && bz <= 255);
    const flatness = (inPalaceCompound || inIslandFlat) ? 0 : 1;
    const undulation = (Math.sin(bx * 0.035) * Math.cos(bz * 0.035) * 0.35 +
                        Math.sin(bx * 0.09 + bz * 0.07) * 0.12) * flatness;

    if (riverF > 0 && !inPalaceCompound) {
      const smoothDepth = riverF * riverF * (3 - 2 * riverF);
      return (GROUND_Y + undulation) * (1 - smoothDepth) - 11.5 * smoothDepth;
    }
    return inPalaceCompound ? GROUND_Y : GROUND_Y + undulation;
  }

  G.getTerrainHeight = function (wx, wz) {
    const bx = wx / S;
    const bz = wz / S;
    const pondDx = (bx + 158) / 36;
    const pondDz = (bz + 132) / 44;
    const pondRadius = pondDx * pondDx + pondDz * pondDz;
    if (pondRadius < 1) {
      const islandX = Math.abs(bx + 158) / 27;
      const islandZ = Math.abs(bz + 132) / 35;
      if (islandX * islandX + islandZ * islandZ >= 1) return WATER_Y - 1.2;
    }
    return getTerrainHeightAtBase(bx, bz);
  };

  function createRealisticGrassSet() {
    const size = 256;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = size;
    c.height = b.height = size;
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#5a6b34';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 6 + Math.random() * 15;
      const grad = ctx.createRadialGradient(x, y, 1, x, y, rad);
      const type = Math.random();
      if (type < 0.4) {
        grad.addColorStop(0, 'rgba(78, 94, 42, 0.35)');
        grad.addColorStop(1, 'rgba(78, 94, 42, 0)');
      } else if (type < 0.78) {
        grad.addColorStop(0, 'rgba(116, 124, 58, 0.3)');
        grad.addColorStop(1, 'rgba(116, 124, 58, 0)');
      } else {
        grad.addColorStop(0, 'rgba(118, 98, 64, 0.24)');
        grad.addColorStop(1, 'rgba(118, 98, 64, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 1 + Math.random() * 1.4;
      const h = 2 + Math.random() * 3.5;
      const pick = Math.random();
      if (pick < 0.5) {
        ctx.fillStyle = 'rgba(104, 122, 52, 0.42)';
        bCtx.fillStyle = 'rgba(210, 210, 210, 0.4)';
      } else if (pick < 0.85) {
        ctx.fillStyle = 'rgba(56, 70, 32, 0.42)';
        bCtx.fillStyle = 'rgba(55, 55, 55, 0.4)';
      } else {
        ctx.fillStyle = 'rgba(132, 118, 76, 0.32)';
        bCtx.fillStyle = 'rgba(165, 165, 165, 0.32)';
      }
      ctx.fillRect(x, y, w, h);
      bCtx.fillRect(x, y, w, h);
    }

    const map = new THREE.CanvasTexture(c);
    const bumpMap = new THREE.CanvasTexture(b);
    [map, bumpMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(80, 64);
      t.anisotropy = maxAniso;
    });
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    return { map, bumpMap };
  }

  const grassSet = createRealisticGrassSet();

  const segX = 180;
  const segZ = 140;
  const terrainGeo = new THREE.PlaneGeometry(WORLD_W, WORLD_D, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  const colLushGrass = new THREE.Color(0x637539);
  const colFieldGrass = new THREE.Color(0x75803d);
  const colPalaceLawn = new THREE.Color(0x6b7c3e);
  const colRiverBank = new THREE.Color(0x826c49);
  const colRiverBed = new THREE.Color(0x283029);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const wx = posAttr.getX(i);
    const wz = posAttr.getZ(i);
    const bx = wx / S;
    const bz = wz / S;

    const riverF = getRiverFactor(bx, bz);
    const inPalaceCompound = (bx >= -188 && bx <= -30 && bz >= -168 && bz <= -36);
    posAttr.setY(i, getTerrainHeightAtBase(bx, bz, riverF));

    if (riverF > 0.45 && !inPalaceCompound) {
      tmpCol.copy(colRiverBank).lerp(colRiverBed, (riverF - 0.45) / 0.55);
    } else if (riverF > 0.08 && !inPalaceCompound) {
      tmpCol.copy(colLushGrass).lerp(colRiverBank, (riverF - 0.08) / 0.37);
    } else {
      const noise = 0.5 + 0.5 * Math.sin(bx * 0.04) * Math.cos(bz * 0.04);
      tmpCol.copy(colLushGrass).lerp(colFieldGrass, noise);
      if (inPalaceCompound) tmpCol.lerp(colPalaceLawn, 0.72);
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: grassSet.map,
    bumpMap: grassSet.bumpMap,
    bumpScale: 0.2,
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.01
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  mapGroup.add(terrainMesh);

  function createBrickWalkwaySet() {
    const s = 128;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#5e4332';
    ctx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, 0, s, s);

    const rows = 12, cols = 6;
    const bh = s / rows, bw = s / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw / 2);
      for (let col = -1; col <= cols; col++) {
        const bx = col * bw + offset;
        const by = r * bh;
        const tone = 135 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.54)}, ${Math.floor(tone * 0.38)})`;
        ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
        bCtx.fillStyle = '#d8d8d8';
        bCtx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
      }
    }
    const map = new THREE.CanvasTexture(c);
    const bump = new THREE.CanvasTexture(b);
    [map, bump].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = maxAniso;
    });
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    return { map, bump };
  }

  const brickSet = createBrickWalkwaySet();
  G.palaceBrickPaths = G.palaceBrickPaths || [];

  function addBrickPath(bx1, bz1, bx2, bz2, width = 2.6) {
    const x1 = bx1 * S, z1 = bz1 * S;
    const x2 = bx2 * S, z2 = bz2 * S;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.5) return;
    const midX = (x1 + x2) / 2;
    const midZ = (z1 + z2) / 2;
    const angle = Math.atan2(x2 - x1, z2 - z1);

    const m = brickSet.map.clone();
    const bm = brickSet.bump.clone();
    m.needsUpdate = bm.needsUpdate = true;
    m.repeat.set(width / 1.5, len / 1.5);
    bm.repeat.set(width / 1.5, len / 1.5);

    const mat = new THREE.MeshStandardMaterial({
      map: m,
      bumpMap: bm,
      bumpScale: 0.14,
      roughness: 0.88
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width * S, len), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -angle;
    mesh.position.set(midX, GROUND_Y + 0.04, midZ);
    mesh.receiveShadow = true;
    mapGroup.add(mesh);

    G.palaceBrickPaths.push({
      x1, z1, x2, z2,
      width: width * S,
      isBridge: false
    });

  }

  // Main ceremonial routes through the palace compound.
  addBrickPath(-158, -162, -158, -42, 2.4);
  addBrickPath(-102, -162, -102, -42, 3.0);
  addBrickPath(-76, -162, -76, -42, 2.4);

  // East-west roads align with the palace gates and internal courtyards.
  addBrickPath(-178, -134, -37, -134, 2.6);
  addBrickPath(-178, -104, -37, -104, 2.8);
  addBrickPath(-178, -86, -37, -86, 2.6);
  addBrickPath(-178, -70, -37, -70, 2.8);

  // Cross-links connect the three palace zones and their side gates.
  addBrickPath(-158, -162, -158, -134, 2.2);
  addBrickPath(-158, -134, -102, -134, 2.4);
  addBrickPath(-102, -134, -76, -134, 2.2);
  addBrickPath(-76, -134, -76, -42, 2.2);

  addBrickPath(-134, -104, -134, -86, 2.0);
  addBrickPath(-134, -86, -65, -86, 2.2);
  addBrickPath(-65, -98, -65, -56, 2.0);

  // Gate approach roads continue the palace axes through the inner wall.
  addBrickPath(-158, -162, -158, -104, 2.2);
  addBrickPath(-158, -104, -158, -70, 2.2);
  addBrickPath(-65, -162, -65, -134, 2.2);
  addBrickPath(-65, -134, -65, -56, 2.2);

  function createRealisticWaterSet() {
    const s = 256;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#1b5869';
    ctx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const len = 8 + Math.random() * 20;
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(48, 118, 136, 0.25)' : 'rgba(16, 56, 68, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len * 0.5, y + (Math.random() - 0.5) * 3, x + len, y);
      ctx.stroke();

      bCtx.strokeStyle = Math.random() > 0.5 ? 'rgba(235, 235, 235, 0.35)' : 'rgba(30, 30, 30, 0.35)';
      bCtx.lineWidth = 1.6;
      bCtx.beginPath();
      ctx.moveTo(x, y);
      bCtx.quadraticCurveTo(x + len * 0.5, y + (Math.random() - 0.5) * 3, x + len, y);
      bCtx.stroke();
    }
    const map = new THREE.CanvasTexture(c);
    const bump = new THREE.CanvasTexture(b);
    [map, bump].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(32, 24);
    });
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    return { map, bump };
  }

  const waterSet = createRealisticWaterSet();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterSet.map,
    bumpMap: waterSet.bump,
    bumpScale: 0.15,
    color: 0x266c7e,
    roughness: 0.16,
    metalness: 0.52,
    transparent: true,
    opacity: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2
  });

  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_W + 40, WORLD_D + 40), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = WATER_Y;
  mapGroup.add(waterPlane);

  function createWallTextureSet() {
    const s = 128;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#f4f0e6';
    ctx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    for (let i = 0; i < 650; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 1 + Math.random() * 2;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(210, 202, 188, 0.18)' : 'rgba(255, 253, 248, 0.25)';
      ctx.fillRect(x, y, r, r);
      bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(115, 115, 115, 0.25)' : 'rgba(150, 150, 150, 0.25)';
      bCtx.fillRect(x, y, r, r);
    }

    const map = new THREE.CanvasTexture(c);
    const bump = new THREE.CanvasTexture(b);
    [map, bump].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4, 1);
      t.anisotropy = maxAniso;
    });
    if (THREE.SRGBColorSpace) map.colorSpace = THREE.SRGBColorSpace;
    return { map, bump };
  }

  const wallTex = createWallTextureSet();
  const outerWallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bump,
    bumpScale: 0.06,
    roughness: 0.84
  });
  const innerWallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bump,
    bumpScale: 0.06,
    color: 0xd98a6c,
    roughness: 0.84
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f2,
    roughness: 0.8
  });
  const gateRedMat = new THREE.MeshStandardMaterial({
    color: 0xc4281c,
    roughness: 0.62
  });
  const goldFinialMat = new THREE.MeshStandardMaterial({
    color: 0xeab938,
    roughness: 0.34,
    metalness: 0.58
  });

  function createRoyalGate(bx, bz, rotY = 0, scale = 1.0) {
    const gate = new THREE.Group();
    gate.position.set(bx * S, GROUND_Y, bz * S);
    gate.rotation.y = rotY;
    gate.scale.setScalar(scale);

    const footingH = 1.2;
    const openW = ROYAL_GATE_OPENING_WIDTH;
    const openH = 4.2;
    const pillarColW = ROYAL_GATE_PILLAR_WIDTH;
    const gateTotalW = openW + pillarColW * 4.4;

    for (let b = 0; b < 3; b++) {
      const bw = gateTotalW + ROYAL_GATE_STEP_EXTRA_WIDTH - b * 0.42;
      const bd = 2.6 - b * 0.25;
      const bh = 0.34;
      const stepBase = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
      stepBase.position.set(0, -footingH + b * bh + bh * 0.5, 0);
      stepBase.castShadow = true;
      stepBase.receiveShadow = true;
      gate.add(stepBase);
    }

    [-1, 1].forEach((side) => {
      const wingW = pillarColW * 2.2;
      const wingH = 5.4;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, wingH + footingH, 2.0), trimMat);
      wing.position.set(
        side * (openW * 0.5 + wingW * 0.5),
        (wingH + footingH) * 0.5 - footingH,
        0
      );
      wing.castShadow = true;
      wing.receiveShadow = true;
      gate.add(wing);

      for (let p = 0; p < 3; p++) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, wingH + 0.15, 0.28), trimMat);
        const px = side * (openW * 0.5 + 0.26 + p * 0.44);
        pil.position.set(px, wingH * 0.5, 1.06 - p * 0.08);
        pil.castShadow = true;
        gate.add(pil);

        const pilBack = pil.clone();
        pilBack.position.z = -(1.06 - p * 0.08);
        gate.add(pilBack);
      }

      const redJamb = new THREE.Mesh(new THREE.BoxGeometry(0.36, openH, 1.45), gateRedMat);
      redJamb.position.set(side * (openW * 0.5 + 0.14), openH * 0.5, 0);
      redJamb.castShadow = true;
      gate.add(redJamb);

      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.22, openH - 0.15, 1.35), gateRedMat);
      doorLeaf.position.set(side * (openW * 0.42), (openH - 0.15) * 0.5, -0.52);
      doorLeaf.rotation.y = side * 0.22;
      doorLeaf.castShadow = true;
      gate.add(doorLeaf);
    });

    const redHeader = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.64, 0.48, 1.55), gateRedMat);
    redHeader.position.set(0, openH + 0.22, 0.04);
    redHeader.castShadow = true;
    gate.add(redHeader);

    const whiteLintel = new THREE.Mesh(new THREE.BoxGeometry(gateTotalW + 0.5, 0.55, 2.35), trimMat);
    whiteLintel.position.set(0, 5.55, 0);
    whiteLintel.castShadow = true;
    gate.add(whiteLintel);

    for (let i = 0; i < 4; i++) {
      const w = (gateTotalW - 0.2) * Math.pow(0.76, i);
      const d = 2.15 * Math.pow(0.8, i);
      const h = 0.72;
      const y = 6.1 + i * 0.68;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
      tier.position.set(0, y, 0);
      tier.castShadow = true;
      gate.add(tier);

      const cornerCap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.22, d + 0.28), trimMat);
      cornerCap.position.set(0, y + h * 0.5, 0);
      gate.add(cornerCap);
    }

    const spireBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.4, 1.25), trimMat);
    spireBase.position.set(0, 9.2, 0);
    spireBase.castShadow = true;
    gate.add(spireBase);

    const spireMid = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.4, 4), trimMat);
    spireMid.rotation.y = Math.PI / 4;
    spireMid.position.set(0, 11.1, 0);
    spireMid.castShadow = true;
    gate.add(spireMid);

    const spireUpper = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.2, 4), trimMat);
    spireUpper.rotation.y = Math.PI / 4;
    spireUpper.position.set(0, 13.2, 0);
    spireUpper.castShadow = true;
    gate.add(spireUpper);

    const goldFinial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.55, 6), goldFinialMat);
    goldFinial.position.set(0, 14.95, 0);
    goldFinial.castShadow = true;
    gate.add(goldFinial);

    mapGroup.add(gate);
  }

  function createRedGuideWall(bx1, bz1, bx2, bz2, height = 3.2, isOuter = false) {
    const x1 = bx1 * S, z1 = bz1 * S;
    const x2 = bx2 * S, z2 = bz2 * S;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const rawLen = Math.hypot(dx, dz);
    if (rawLen < 0.2) return;

    const overlap = WALL_SEGMENT_OVERLAP;
    const ux = dx / rawLen;
    const uz = dz / rawLen;
    const sx1 = x1 - ux * overlap;
    const sz1 = z1 - uz * overlap;
    const sx2 = x2 + ux * overlap;
    const sz2 = z2 + uz * overlap;
    const len = rawLen + overlap * 2;

    const midX = (sx1 + sx2) / 2;
    const midZ = (sz1 + sz2) / 2;
    const angle = Math.atan2(sx2 - sx1, sz2 - sz1);

    const group = new THREE.Group();
    group.position.set(midX, GROUND_Y, midZ);
    group.rotation.y = angle;

    const footingH = 1.2;
    const thick = isOuter ? 1.05 : 0.88;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(thick, height + footingH, len),
      isOuter ? outerWallMat : innerWallMat
    );
    body.position.y = (height + footingH) * 0.5 - footingH;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(thick + 0.26, 0.3, len),
      trimMat
    );
    cap.position.y = height + 0.12;
    cap.castShadow = true;
    group.add(cap);

    mapGroup.add(group);
  }

  function createWallWithGates(bx1, bz1, bx2, bz2, height, isOuter, gateList) {
    const isHoriz = Math.abs(bz2 - bz1) < 0.01;
    const isVert = Math.abs(bx2 - bx1) < 0.01;

    if (isHoriz) {
      const z = bz1;
      const minX = Math.min(bx1, bx2);
      const maxX = Math.max(bx1, bx2);
      const sorted = gateList
        .filter((g) => Math.abs(g[1] - z) < 0.5 && g[0] >= minX - 0.5 && g[0] <= maxX + 0.5)
        .sort((a, b) => a[0] - b[0]);

      let cur = minX;
      for (const [gx, , , sc = 1.0] of sorted) {
        const gap = (ROYAL_GATE_FOOTPRINT_HALF_WIDTH * sc + WALL_SEGMENT_OVERLAP + 0.15) / S;
        const segEnd = gx - gap;
        if (segEnd - cur > 0.25) {
          createRedGuideWall(cur, z, segEnd, z, height, isOuter);
        }
        cur = gx + gap;
      }
      if (maxX - cur > 0.25) {
        createRedGuideWall(cur, z, maxX, z, height, isOuter);
      }
    } else if (isVert) {
      const x = bx1;
      const minZ = Math.min(bz1, bz2);
      const maxZ = Math.max(bz1, bz2);
      const sorted = gateList
        .filter((g) => Math.abs(g[0] - x) < 0.5 && g[1] >= minZ - 0.5 && g[1] <= maxZ + 0.5)
        .sort((a, b) => a[1] - b[1]);

      let cur = minZ;
      for (const [, gz, , sc = 1.0] of sorted) {
        const gap = (ROYAL_GATE_FOOTPRINT_HALF_WIDTH * sc + WALL_SEGMENT_OVERLAP + 0.15) / S;
        const segEnd = gz - gap;
        if (segEnd - cur > 0.25) {
          createRedGuideWall(x, cur, x, segEnd, height, isOuter);
        }
        cur = gz + gap;
      }
      if (maxZ - cur > 0.25) {
        createRedGuideWall(x, cur, x, maxZ, height, isOuter);
      }
    } else {
      createRedGuideWall(bx1, bz1, bx2, bz2, height, isOuter);
    }
  }

  const TOP_Z = -162;
  const BOT_Z = -42;
  const LEFT_X = -180;
  const RIGHT_X = -35;
  const SPLIT_LEFT_X = -134;
  const SPLIT_RIGHT_X = -65;

  const gates = [
    [-158, TOP_Z, Math.PI, 1.02],
    [-76,  TOP_Z, Math.PI, 1.02],
    [-158, BOT_Z, 0, 1.02],
    [-65,  BOT_Z, 0, 1.02],
    [LEFT_X, -134, Math.PI / 2, 1.0],
    [LEFT_X, -86,  Math.PI / 2, 1.0],
    [LEFT_X, -56,  Math.PI / 2, 1.0],
    [RIGHT_X, -144, -Math.PI / 2, 1.0],
    [RIGHT_X, -98,  -Math.PI / 2, 1.0],
    [RIGHT_X, -56,  -Math.PI / 2, 1.0],
    [SPLIT_LEFT_X, -104, Math.PI / 2, 0.92],
    [SPLIT_LEFT_X, -86,  Math.PI / 2, 0.92],
    [-158, -104, 0, 0.9],
    [-102, -94, 0, 0.9],
    [-158, -70, 0, 0.92],
    [-102, -70, 0, 0.92],
    [SPLIT_RIGHT_X, -98, -Math.PI / 2, 0.92],
    [SPLIT_RIGHT_X, -86, -Math.PI / 2, 0.92],
    [SPLIT_RIGHT_X, -56, -Math.PI / 2, 0.92]
  ];

  createWallWithGates(LEFT_X, TOP_Z, RIGHT_X, TOP_Z, 3.6, true, gates);
  createWallWithGates(LEFT_X, BOT_Z, RIGHT_X, BOT_Z, 3.6, true, gates);
  createWallWithGates(LEFT_X, TOP_Z, LEFT_X, BOT_Z, 3.6, true, gates);
  createWallWithGates(RIGHT_X, TOP_Z, RIGHT_X, BOT_Z, 3.6, true, gates);

  createWallWithGates(SPLIT_LEFT_X, TOP_Z, SPLIT_LEFT_X, -70, 3.0, false, gates);
  createWallWithGates(LEFT_X, -104, SPLIT_LEFT_X, -104, 2.8, false, gates);
  createWallWithGates(SPLIT_LEFT_X, -94, SPLIT_RIGHT_X, -94, 2.8, false, gates);
  createWallWithGates(SPLIT_RIGHT_X, TOP_Z, SPLIT_RIGHT_X, BOT_Z, 3.0, false, gates);
  createWallWithGates(SPLIT_RIGHT_X, -124, RIGHT_X, -124, 2.8, false, gates);
  createWallWithGates(LEFT_X, -70, RIGHT_X, -70, 2.8, false, gates);

  gates.forEach(([gx, gz, rotY, sc]) => {
    createRoyalGate(gx, gz, rotY, sc);
  });

  return {
    group: mapGroup,
    palaceAnchor: { x: -102 * S, y: GROUND_Y, z: -124 * S }
  };
};
