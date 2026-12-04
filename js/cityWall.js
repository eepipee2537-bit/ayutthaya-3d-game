/**
 * ==========================================================================
 * js/cityWall.js - แนวกำแพงเมืองบนแผ่นดินเกาะ + ประตูเมืองขนาดใหญ่เชื่อมหมู่บ้าน
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};

window.AyutthayaGame.modules.buildCityWall = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.5;
  const GROUND_Y = (typeof G.GROUND_Y === 'number') ? G.GROUND_Y : 1.2;
  G.wallWalks = G.wallWalks || [];
  G.wallRamps = G.wallRamps || [];
  G.bridgeWalks = [];
  G.colliders = G.colliders || [];
  G.noNatureZones = G.noNatureZones || [];
  G.cityWallZones = [];

  const cityWallGroup = new THREE.Group();
  cityWallGroup.name = 'AyutthayaCityWallPerimeter';
  const maxAniso = (G.renderer && G.renderer.capabilities) ? Math.min(2, G.renderer.capabilities.getMaxAnisotropy()) : 4;

  const CITY_WALK_HEIGHT = 3.0;
  const CITY_WALK_WIDTH = 2.5;
  const CITY_WALL_SEGMENT_OVERLAP = 0.35;
  const BASE_OFFSET_Y = GROUND_Y - 0.12;

  function registerCityWallClearance(x1, z1, x2, z2, clearance) {
    G.cityWallZones.push({ x1, z1, x2, z2, clearance });
    G.noNatureZones.push({
      minX: Math.min(x1, x2) - clearance,
      maxX: Math.max(x1, x2) + clearance,
      minZ: Math.min(z1, z2) - clearance,
      maxZ: Math.max(z1, z2) + clearance
    });
  }

  G.isNearCityWall = function (wx, wz, radius = 0) {
    return G.cityWallZones.some((zone) => {
      const dx = zone.x2 - zone.x1;
      const dz = zone.z2 - zone.z1;
      const lengthSq = dx * dx + dz * dz;
      const t = lengthSq === 0
        ? 0
        : Math.max(0, Math.min(1, ((wx - zone.x1) * dx + (wz - zone.z1) * dz) / lengthSq));
      const nearestX = zone.x1 + dx * t;
      const nearestZ = zone.z1 + dz * t;
      return Math.hypot(wx - nearestX, wz - nearestZ) <= zone.clearance + radius;
    });
  };
  const CITY_GATE = {
    id: 'south-main',
    x: 114,
    z: 134,
    rotation: 0,
    scale: 1.25,
    passageWidth: 7.4,
    towerWidth: 3.1,
    towerDepth: 3.5,
    bridgeEnd: { x: 114, z: 230 }
  };
  const CITY_GATES = [
    CITY_GATE,
    {
      id: 'north-west',
      x: 0,
      z: -195.2,
      rotation: 3.1074,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: 2, z: -270 }
    },
    {
      id: 'north-east',
      x: 165,
      z: -254.1667,
      rotation: -2.448,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: 130, z: -320 }
    },
    {
      id: 'east',
      x: 210,
      z: -30,
      rotation: Math.PI / 2,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: 290, z: -30 }
    },
    {
      id: 'west',
      x: -244,
      z: 35,
      rotation: -Math.PI / 2,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: -330, z: 35 }
    },
    {
      id: 'south-west',
      x: -70,
      z: 223.125,
      rotation: 0.3588,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: -40, z: 295 }
    },
    {
      id: 'south-center',
      x: 0,
      z: 190.3125,
      rotation: 0.5124,
      scale: 0.9,
      passageWidth: 7.4,
      towerWidth: 3.1,
      towerDepth: 3.5,
      bridgeEnd: { x: 35, z: 270 }
    }
  ];

  function createCityWallTextureSet() {
    const s = 256;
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

    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 1 + Math.random() * 2.5;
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

  function createWalkwayBrickSet() {
    const s = 256;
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

    const rows = 16, cols = 8;
    const bh = s / rows, bw = s / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw / 2);
      for (let col = -1; col <= cols; col++) {
        const bx = col * bw + offset;
        const by = r * bh;
        const tone = 135 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.54)}, ${Math.floor(tone * 0.38)})`;
        ctx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
        bCtx.fillStyle = '#d8d8d8';
        bCtx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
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

  const wallTex = createCityWallTextureSet();
  const deckTex = createWalkwayBrickSet();

  const cityWallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bump,
    bumpScale: 0.08,
    color: 0xe8e0d0,
    roughness: 0.86
  });

  const walkwayDeckMat = new THREE.MeshStandardMaterial({
    map: deckTex.map,
    bumpMap: deckTex.bump,
    bumpScale: 0.12,
    color: 0xc9a788,
    roughness: 0.86
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f2,
    roughness: 0.8
  });

  const warmBrickMat = new THREE.MeshStandardMaterial({
    color: 0xb85335,
    roughness: 0.85
  });

  const redDoorMat = new THREE.MeshStandardMaterial({
    color: 0xb82419,
    roughness: 0.62
  });

  const goldFinialMat = new THREE.MeshStandardMaterial({
    color: 0xeab938,
    roughness: 0.34,
    metalness: 0.58
  });

  function createCityFortBastion(bx, bz, scale = 1.0) {
    const bastion = new THREE.Group();
    bastion.position.set(bx * S, BASE_OFFSET_Y, bz * S);
    bastion.scale.setScalar(scale);
    const footingH = 3.2;

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, CITY_WALK_HEIGHT + footingH, 4.2),
      cityWallMat
    );
    base.position.y = (CITY_WALK_HEIGHT + footingH) * 0.5 - footingH;
    base.castShadow = true;
    base.receiveShadow = true;
    bastion.add(base);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.24, 4.45), walkwayDeckMat);
    deck.position.y = CITY_WALK_HEIGHT;
    deck.receiveShadow = true;
    bastion.add(deck);

    const parapetH = 0.85;
    const wallTh = 0.35;
    [
      [0, -2.05, 4.3, wallTh],
      [0, 2.05, 4.3, wallTh],
      [-2.05, 0, wallTh, 4.3],
      [2.05, 0, wallTh, 4.3]
    ].forEach(([px, pz, pw, pd]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(pw, parapetH, pd), trimMat);
      rail.position.set(px, CITY_WALK_HEIGHT + parapetH * 0.5, pz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      bastion.add(rail);
    });

    const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.7, 2.5), cityWallMat);
    turretBody.position.y = CITY_WALK_HEIGHT + 1.35;
    turretBody.castShadow = true;
    bastion.add(turretBody);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.34, 2.95), trimMat);
    cornice.position.y = CITY_WALK_HEIGHT + 2.8;
    bastion.add(cornice);

    const roofTier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 0.72, 4), trimMat);
    roofTier1.rotation.y = Math.PI / 4;
    roofTier1.position.y = CITY_WALK_HEIGHT + 3.28;
    roofTier1.castShadow = true;
    bastion.add(roofTier1);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.3, 6), trimMat);
    spire.position.y = CITY_WALK_HEIGHT + 4.78;
    spire.castShadow = true;
    bastion.add(spire);

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.1, 6), goldFinialMat);
    tip.position.y = CITY_WALK_HEIGHT + 6.45;
    bastion.add(tip);

    cityWallGroup.add(bastion);
  }

  function createSoldierRamp(bx, bz, angleY, rampLen = 6.5) {
    const rampGroup = new THREE.Group();
    rampGroup.position.set(bx * S, BASE_OFFSET_Y, bz * S);
    rampGroup.rotation.y = angleY;

    const rLen = rampLen * S;
    const rW = CITY_WALK_WIDTH;
    const slopeAngle = Math.atan2(CITY_WALK_HEIGHT, rLen);
    const hypLen = Math.hypot(rLen, CITY_WALK_HEIGHT);

    const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(rW, 0.35, hypLen), walkwayDeckMat);
    rampSlab.position.set(0, CITY_WALK_HEIGHT * 0.5 - 0.1, 0);
    rampSlab.rotation.x = slopeAngle;
    rampSlab.castShadow = true;
    rampSlab.receiveShadow = true;
    rampGroup.add(rampSlab);

    const underWall = new THREE.Mesh(new THREE.BoxGeometry(rW * 0.85, CITY_WALK_HEIGHT + 2.8, rLen), cityWallMat);
    underWall.position.set(0, (CITY_WALK_HEIGHT + 2.8) * 0.5 - 2.9, 0);
    underWall.castShadow = true;
    underWall.receiveShadow = true;
    rampGroup.add(underWall);

    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, hypLen), trimMat);
      rail.position.set(side * (rW * 0.5 - 0.12), CITY_WALK_HEIGHT * 0.5 + 0.35, 0);
      rail.rotation.x = slopeAngle;
      rail.castShadow = true;
      rampGroup.add(rail);
    });

    cityWallGroup.add(rampGroup);
    const rampHalfX = Math.sin(angleY) * rLen * 0.5;
    const rampHalfZ = Math.cos(angleY) * rLen * 0.5;
    registerCityWallClearance(
      bx * S - rampHalfX,
      bz * S - rampHalfZ,
      bx * S + rampHalfX,
      bz * S + rampHalfZ,
      rW * 0.5 + 6
    );
    G.wallRamps.push({
      x: bx * S,
      y: GROUND_Y,
      z: bz * S,
      topY: GROUND_Y + CITY_WALK_HEIGHT,
      width: rW,
      length: rLen,
      angleY
    });
  }

  function createWalkableCityWallSegment(bx1, bz1, bx2, bz2) {
    const x1 = bx1 * S, z1 = bz1 * S;
    const x2 = bx2 * S, z2 = bz2 * S;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const rawLen = Math.hypot(dx, dz);
    if (rawLen < 0.5) return;

    const overlap = CITY_WALL_SEGMENT_OVERLAP;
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

    const seg = new THREE.Group();
    seg.position.set(midX, BASE_OFFSET_Y, midZ);
    seg.rotation.y = angle;

    const footingH = 3.2;
    const wallBody = new THREE.Mesh(
      new THREE.BoxGeometry(CITY_WALK_WIDTH, CITY_WALK_HEIGHT + footingH, len),
      cityWallMat
    );
    wallBody.position.y = (CITY_WALK_HEIGHT + footingH) * 0.5 - footingH;
    wallBody.castShadow = true;
    wallBody.receiveShadow = true;
    seg.add(wallBody);

    const walkSurface = new THREE.Mesh(
      new THREE.BoxGeometry(CITY_WALK_WIDTH - 0.15, 0.2, len),
      walkwayDeckMat
    );
    walkSurface.position.y = CITY_WALK_HEIGHT - 0.06;
    walkSurface.receiveShadow = true;
    seg.add(walkSurface);

    const outerParapetX = CITY_WALK_WIDTH * 0.5 - 0.16;
    const outerRail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, len), trimMat);
    outerRail.position.set(outerParapetX, CITY_WALK_HEIGHT + 0.42, 0);
    outerRail.castShadow = true;
    outerRail.receiveShadow = true;
    seg.add(outerRail);

    const innerCurb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, len), trimMat);
    innerCurb.position.set(-(CITY_WALK_WIDTH * 0.5 - 0.11), CITY_WALK_HEIGHT + 0.13, 0);
    innerCurb.receiveShadow = true;
    seg.add(innerCurb);

    const stepDist = 2.8 * S;
    const merlonCount = Math.max(1, Math.floor(len / stepDist));
    for (let i = 0; i <= merlonCount; i++) {
      const mz = -len * 0.5 + (i * len) / Math.max(1, merlonCount);
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.55, 1.25), trimMat);
      merlon.position.set(outerParapetX, CITY_WALK_HEIGHT + 1.1, mz);
      merlon.castShadow = true;
      seg.add(merlon);
    }

    cityWallGroup.add(seg);
    registerCityWallClearance(
      sx1,
      sz1,
      sx2,
      sz2,
      CITY_WALK_WIDTH * 0.5 + 8
    );

    G.wallWalks.push({
      x1: sx1,
      z1: sz1,
      x2: sx2,
      z2: sz2,
      midX,
      midZ,
      walkY: GROUND_Y + CITY_WALK_HEIGHT,
      width: CITY_WALK_WIDTH,
      angle
    });
  }

  function createGrandCityGate({ id, x: bx, z: bz, rotation: rotY, scale, passageWidth, towerWidth, towerDepth }) {
    const gate = new THREE.Group();
    gate.name = `CityGate-${id}`;
    const wx = bx * S;
    const wz = bz * S;
    gate.position.set(wx, BASE_OFFSET_Y, wz);
    gate.rotation.y = rotY;
    gate.scale.setScalar(scale);

    const footingH = 2.6;
    const passageW = passageWidth;
    const archH = 5.4;
    const towerW = towerWidth;
    const towerD = towerDepth;

    const pathMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(passageW * 1.05, 16),
      walkwayDeckMat
    );
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.set(0, 0.16, 0);
    pathMesh.receiveShadow = true;
    gate.add(pathMesh);

    [-1, 1].forEach((side) => {
      const cx = side * (passageW * 0.5 + towerW * 0.5);

      for (let step = 0; step < 3; step++) {
        const bw = towerW + 1.1 - step * 0.32;
        const bd = towerD + 1.1 - step * 0.32;
        const bh = 0.3;
        const baseStep = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), trimMat);
        baseStep.position.set(cx, -footingH + step * bh + bh * 0.5, 0);
        baseStep.castShadow = true;
        baseStep.receiveShadow = true;
        gate.add(baseStep);
      }

      const towerH = 7.2;
      const towerBody = new THREE.Mesh(
        new THREE.BoxGeometry(towerW, towerH + footingH, towerD),
        cityWallMat
      );
      towerBody.position.set(cx, (towerH + footingH) * 0.5 - footingH, 0);
      towerBody.castShadow = true;
      towerBody.receiveShadow = true;
      gate.add(towerBody);

      const midBand = new THREE.Mesh(
        new THREE.BoxGeometry(towerW + 0.32, 0.34, towerD + 0.32),
        warmBrickMat
      );
      midBand.position.set(cx, towerH * 0.55, 0);
      midBand.castShadow = true;
      gate.add(midBand);

      const topCornice = new THREE.Mesh(
        new THREE.BoxGeometry(towerW + 0.48, 0.4, towerD + 0.48),
        trimMat
      );
      topCornice.position.set(cx, towerH + 0.15, 0);
      topCornice.castShadow = true;
      gate.add(topCornice);

      const doorLeaf = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, archH - 0.3, 2.1),
        redDoorMat
      );
      doorLeaf.position.set(
        side * (passageW * 0.5 - 0.32),
        (archH - 0.3) * 0.5,
        -side * 0.72
      );
      doorLeaf.rotation.y = side * 0.45;
      doorLeaf.castShadow = true;
      gate.add(doorLeaf);

      for (let t = 0; t < 3; t++) {
        const tw = (towerW - 0.4) * Math.pow(0.74, t);
        const td = (towerD - 0.4) * Math.pow(0.74, t);
        const th = 0.72;
        const ty = towerH + 0.65 + t * 0.68;
        const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), trimMat);
        tier.position.set(cx, ty, 0);
        tier.castShadow = true;
        gate.add(tier);
      }

      const sideFinial = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.5, 6), goldFinialMat);
      sideFinial.position.set(cx, towerH + 3.0, 0);
      sideFinial.castShadow = true;
      gate.add(sideFinial);
    });

    const spanW = passageW + towerW * 2;
    const lintel = new THREE.Mesh(
      new THREE.BoxGeometry(spanW, 1.3, 2.7),
      trimMat
    );
    lintel.position.set(0, archH + 0.55, 0);
    lintel.castShadow = true;
    lintel.receiveShadow = true;
    gate.add(lintel);

    const redTrim = new THREE.Mesh(
      new THREE.BoxGeometry(passageW + 0.4, 0.4, 2.85),
      redDoorMat
    );
    redTrim.position.set(0, archH - 0.1, 0);
    redTrim.castShadow = true;
    gate.add(redTrim);

    for (let u = 0; u < 4; u++) {
      const uw = (spanW - 1.1) * Math.pow(0.75, u);
      const ud = 2.4 * Math.pow(0.8, u);
      const uh = 0.7;
      const uy = archH + 1.5 + u * 0.66;
      const crownTier = new THREE.Mesh(new THREE.BoxGeometry(uw, uh, ud), trimMat);
      crownTier.position.set(0, uy, 0);
      crownTier.castShadow = true;
      gate.add(crownTier);
    }

    const spireBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 1.45), trimMat);
    spireBase.position.set(0, archH + 4.6, 0);
    spireBase.castShadow = true;
    gate.add(spireBase);

    const spireMid = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.4, 4), trimMat);
    spireMid.rotation.y = Math.PI / 4;
    spireMid.position.set(0, archH + 6.4, 0);
    spireMid.castShadow = true;
    gate.add(spireMid);

    const spireTop = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.1, 4), trimMat);
    spireTop.rotation.y = Math.PI / 4;
    spireTop.position.set(0, archH + 8.4, 0);
    spireTop.castShadow = true;
    gate.add(spireTop);

    const goldTip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.7, 6), goldFinialMat);
    goldTip.position.set(0, archH + 10.1, 0);
    goldTip.castShadow = true;
    gate.add(goldTip);

    cityWallGroup.add(gate);
    const gateClearance = Math.hypot(
      (passageW * 0.5 + towerW) * scale,
      towerD * 0.5 * scale
    ) * S + 7;
    registerCityWallClearance(wx, wz, wx, wz, gateClearance);

    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const localOffset = (passageW * 0.5 + towerW * 0.5) * scale;
    const colRadius = towerW * 0.5 * scale;
    [-1, 1].forEach((side) => {
      const lx = side * localOffset;
      G.colliders.push({
        x: wx + lx * cosR,
        z: wz - lx * sinR,
        radius: colRadius
      });
    });
  }

  function createCityBridge(gate) {
    const outwardX = Math.sin(gate.rotation);
    const outwardZ = Math.cos(gate.rotation);
    const start = {
      x: gate.x + outwardX * 3.5,
      z: gate.z + outwardZ * 3.5
    };
    const end = gate.bridgeEnd;
    const startX = start.x * S;
    const startZ = start.z * S;
    const endX = end.x * S;
    const endZ = end.z * S;
    const dx = endX - startX;
    const dz = endZ - startZ;
    const length = Math.hypot(dx, dz);
    if (length < 20 * S) return;

    const bridgeWidth = Math.max(6.2, gate.passageWidth * gate.scale * 0.9);
    const deckY = GROUND_Y + 0.18;
    const bridge = new THREE.Group();
    bridge.name = `CityBridge-${gate.id}`;
    bridge.position.set((startX + endX) * 0.5, deckY, (startZ + endZ) * 0.5);
    bridge.rotation.y = Math.atan2(dx, dz);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(bridgeWidth, 0.36, length + 0.5),
      walkwayDeckMat
    );
    deck.receiveShadow = true;
    deck.castShadow = true;
    bridge.add(deck);

    const railX = bridgeWidth * 0.5 - 0.16;
    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.0, length),
        trimMat
      );
      rail.position.set(side * railX, 0.62, 0);
      rail.castShadow = true;
      rail.receiveShadow = true;
      bridge.add(rail);

      const postSpacing = 6;
      const postCount = Math.floor(length / postSpacing);
      for (let i = 1; i < postCount; i++) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 1.15, 0.42),
          cityWallMat
        );
        post.position.set(
          side * railX,
          0.68,
          -length * 0.5 + (length * i) / postCount
        );
        post.castShadow = true;
        bridge.add(post);
      }
    });

    const lengthBase = length / S;
    for (let distance = 12; distance < lengthBase - 12; distance += 18) {
      const t = distance / lengthBase;
      const worldX = startX + dx * t;
      const worldZ = startZ + dz * t;
      if (!G.isWaterAt(worldX, worldZ)) continue;

      const bedY = G.getTerrainHeight(worldX, worldZ);
      const supportHeight = deckY - bedY;
      const support = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, supportHeight, 2.4),
        cityWallMat
      );
      support.position.set(0, (bedY - deckY) * 0.5, -length * 0.5 + distance * S);
      support.castShadow = true;
      support.receiveShadow = true;
      bridge.add(support);
    }

    cityWallGroup.add(bridge);
    registerCityWallClearance(
      startX,
      startZ,
      endX,
      endZ,
      bridgeWidth * 0.5 + 6
    );
    G.bridgeWalks.push({
      x1: startX,
      z1: startZ,
      x2: endX,
      z2: endZ,
      width: bridgeWidth - 0.8
    });
  }

  const islandEdgeWallPts = [
    [-232, -154],
    [-190, -180],
    [-82,  -198],
    [35,   -194],
    [130,  -225],
    [208,  -290],
    [210,  -220],
    [210,  -145],
    [210,   -65],
    [210,    20],
    [210,    95],
    [202,   134],
    [184,   140],
    [160,   134],
    [90,    134],
    [45,    165],
    [-35,   210],
    [-115,  240],
    [-195,  230],
    [-236,  184],
    [-242,  156],
    [-244,   76],
    [-244,   -4],
    [-232, -154]
  ];

  for (let i = 0; i < islandEdgeWallPts.length - 1; i++) {
    const [ax, az] = islandEdgeWallPts[i];
    const [bx, bz] = islandEdgeWallPts[i + 1];
    const dist = Math.hypot(bx - ax, bz - az);
    const edgeDx = bx - ax;
    const edgeDz = bz - az;
    const gateCuts = CITY_GATES.map((gate) => {
      const gateT = ((gate.x - ax) * edgeDx + (gate.z - az) * edgeDz) / (dist * dist);
      const gateProjectionX = ax + edgeDx * gateT;
      const gateProjectionZ = az + edgeDz * gateT;
      if (gateT <= 0 || gateT >= 1 ||
          Math.hypot(gate.x - gateProjectionX, gate.z - gateProjectionZ) >= 0.01) return null;

      const gateHalfWidth =
        (gate.passageWidth * 0.5 + gate.towerWidth + 0.55) * gate.scale;
      const gapFraction =
        (gateHalfWidth + CITY_WALL_SEGMENT_OVERLAP) / (dist * S);
      return {
        start: Math.max(0, gateT - gapFraction),
        end: Math.min(1, gateT + gapFraction)
      };
    }).filter(Boolean).sort((a, b) => a.start - b.start);

    let ranges = [[0, 1]];
    for (const cut of gateCuts) {
      ranges = ranges.flatMap(([rangeStart, rangeEnd]) => {
        if (cut.end <= rangeStart || cut.start >= rangeEnd) return [[rangeStart, rangeEnd]];
        const remaining = [];
        if (cut.start > rangeStart) remaining.push([rangeStart, cut.start]);
        if (cut.end < rangeEnd) remaining.push([cut.end, rangeEnd]);
        return remaining;
      });
    }

    for (const [rangeStart, rangeEnd] of ranges) {
      if (rangeEnd <= rangeStart) continue;
      const sectionLength = dist * (rangeEnd - rangeStart);
      const steps = Math.max(2, Math.ceil(sectionLength / 16));

      for (let s = 0; s < steps; s++) {
        const t1 = rangeStart + (rangeEnd - rangeStart) * s / steps;
        const t2 = rangeStart + (rangeEnd - rangeStart) * (s + 1) / steps;
        const p1x = ax + edgeDx * t1;
        const p1z = az + edgeDz * t1;
        const p2x = ax + edgeDx * t2;
        const p2z = az + edgeDz * t2;
        createWalkableCityWallSegment(p1x, p1z, p2x, p2z);
      }
    }

    createCityFortBastion(ax, az, 1.0);

    if (dist > 45 && gateCuts.length === 0) {
      const mx = (ax + bx) * 0.5;
      const mz = (az + bz) * 0.5;
      const segAng = Math.atan2((bx - ax) * S, (bz - az) * S);
      createSoldierRamp(mx, mz, segAng + Math.PI / 2, 6.5);
    }
  }

  CITY_GATES.forEach((gate) => {
    createGrandCityGate(gate);
    createCityBridge(gate);
  });

  return cityWallGroup;
};
