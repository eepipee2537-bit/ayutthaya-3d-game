/**
 * ==========================================================================
 * js/buildings.js - พระราชวังหลวงกรุงศรีอยุธยา (แปลงยอดพระปรางค์ตามภาพตัวอย่าง)
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};
window.AyutthayaGame.modules.buildBuildings = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.5;
  const GROUND_Y = G.GROUND_Y || 1.2;
  const buildingsRoot = new THREE.Group();
  buildingsRoot.name = 'AyutthayaBuildings';

  const ZONE2_X = -102 * S;
  const SURIYAT_Z = -154.5 * S;
  const SANPHET_Z = -135.5 * S;
  const WIHAN_Z   = -109.5 * S;

  const maxAniso = (G.renderer && G.renderer.capabilities) ? Math.min(2, G.renderer.capabilities.getMaxAnisotropy()) : 4;

  function prepTex(tex, rx, ry, isColor = true) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = maxAniso;
    if (isColor && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createAgedStuccoSet(baseHex, stainHex, rx, ry) {
    const s = 512;
    const c = document.createElement('canvas');
    const b = document.createElement('canvas');
    c.width = b.width = s;
    c.height = b.height = s;
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);

    const topWeath = ctx.createLinearGradient(0, 0, 0, s * 0.3);
    topWeath.addColorStop(0, 'rgba(92, 82, 68, 0.2)');
    topWeath.addColorStop(1, 'rgba(92, 82, 68, 0)');
    ctx.fillStyle = topWeath;
    ctx.fillRect(0, 0, s, s * 0.3);

    const botWeath = ctx.createLinearGradient(0, s * 0.72, 0, s);
    botWeath.addColorStop(0, 'rgba(85, 76, 62, 0)');
    botWeath.addColorStop(1, 'rgba(85, 76, 62, 0.24)');
    ctx.fillStyle = botWeath;
    ctx.fillRect(0, s * 0.72, s, s * 0.28);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 1.5 + Math.random() * 4;
      ctx.fillStyle = Math.random() > 0.45 ? stainHex : 'rgba(248, 242, 230, 0.16)';
      ctx.fillRect(x, y, r, r);
      bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(80, 80, 80, 0.4)' : 'rgba(175, 175, 175, 0.4)';
      bCtx.fillRect(x, y, r, r);
    }

    return {
      map: prepTex(new THREE.CanvasTexture(c), rx, ry, true),
      bumpMap: prepTex(new THREE.CanvasTexture(b), rx, ry, false)
    };
  }

  function createRoofSet(baseHex, hiHex, darkHex, rx, ry) {
    const s = 512;
    const cCan = document.createElement('canvas');
    const bCan = document.createElement('canvas');
    cCan.width = bCan.width = s;
    cCan.height = bCan.height = s;
    const cCtx = cCan.getContext('2d');
    const bCtx = bCan.getContext('2d');

    const cols = 10;
    const rows = 8;
    const tw = s / cols;
    const th = s / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * tw;
        const y = r * th;

        const cg = cCtx.createLinearGradient(x, y, x + tw, y);
        cg.addColorStop(0, darkHex);
        cg.addColorStop(0.5, hiHex);
        cg.addColorStop(1, darkHex);
        cCtx.fillStyle = cg;
        cCtx.fillRect(x + 2, y + 2, tw - 4, th - 4);

        cCtx.fillStyle = baseHex;
        cCtx.fillRect(x + tw * 0.25, y + 3, tw * 0.5, th - 6);

        cCtx.strokeStyle = darkHex;
        cCtx.lineWidth = 3;
        cCtx.strokeRect(x + 1, y + 1, tw - 2, th - 2);

        bCtx.fillStyle = '#353535';
        bCtx.fillRect(x, y, tw, th);
        bCtx.fillStyle = '#dcdcdc';
        bCtx.fillRect(x + tw * 0.2, y + 4, tw * 0.6, th - 8);
      }
    }

    return {
      map: prepTex(new THREE.CanvasTexture(cCan), rx, ry, true),
      bumpMap: prepTex(new THREE.CanvasTexture(bCan), rx, ry, false)
    };
  }

  function createGoldWallSet() {
    const s = 512;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3a240c';
    ctx.fillRect(0, 0, s, s);
    for (let y = 24; y < s; y += 48) {
      for (let x = 24; x < s; x += 48) {
        ctx.strokeStyle = '#dca942';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x, y - 16);
        ctx.quadraticCurveTo(x + 15, y, x, y + 16);
        ctx.quadraticCurveTo(x - 15, y, x, y - 16);
        ctx.stroke();

        ctx.fillStyle = 'rgba(235, 185, 75, 0.22)';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return { map: prepTex(new THREE.CanvasTexture(c), 5, 2.5, true) };
  }

  const stuccoWallSet = createAgedStuccoSet('#dcd3c6', 'rgba(128, 114, 94, 0.24)', 2, 1.5);
  const stuccoBaseSet = createAgedStuccoSet('#cbc2b5', 'rgba(110, 96, 78, 0.28)', 2.5, 1.5);
  const greenRoofSet = createRoofSet('#2b4a46', '#416964', '#162725', 3, 2);
  const brownRoofSet = createRoofSet('#73341e', '#9b4d31', '#3b170b', 2, 1.5);
  const goldWallSet = createGoldWallSet();

  const matPlaster = new THREE.MeshStandardMaterial({ map: stuccoWallSet.map, bumpMap: stuccoWallSet.bumpMap, bumpScale: 0.08, roughness: 0.88 });
  const matPlasterTrim = new THREE.MeshStandardMaterial({ map: stuccoBaseSet.map, bumpMap: stuccoBaseSet.bumpMap, bumpScale: 0.1, roughness: 0.86 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xc99224, roughness: 0.35, metalness: 0.58 });
  const matGoldBright = new THREE.MeshStandardMaterial({ color: 0xf4c44e, roughness: 0.28, metalness: 0.65 });
  const matGoldWall = new THREE.MeshStandardMaterial({ map: goldWallSet.map, roughness: 0.45, metalness: 0.52 });
  const matVermilion = new THREE.MeshStandardMaterial({ color: 0x6d1e16, roughness: 0.7 });
  const matCrimsonBand = new THREE.MeshStandardMaterial({ color: 0x7c1d14, roughness: 0.55, metalness: 0.2 });
  const matDarkArch = new THREE.MeshStandardMaterial({ color: 0x191411, roughness: 0.95 });
  const matGreenRoof = new THREE.MeshStandardMaterial({ map: greenRoofSet.map, bumpMap: greenRoofSet.bumpMap, bumpScale: 0.16, roughness: 0.6, side: THREE.DoubleSide });
  const matPavilionRoof = new THREE.MeshStandardMaterial({ map: brownRoofSet.map, bumpMap: brownRoofSet.bumpMap, bumpScale: 0.15, roughness: 0.65, side: THREE.DoubleSide });
  const matPoolWater = new THREE.MeshStandardMaterial({ color: 0x206578, roughness: 0.18, metalness: 0.45 });

  const sharedFlameGeo = new THREE.ConeGeometry(0.14, 0.72, 5);
  const sharedSmallFlameGeo = new THREE.ConeGeometry(0.1, 0.5, 4);
  const sharedNicheGeo = new THREE.ConeGeometry(0.24, 0.56, 4);

  function createSteppedBase(width, depth, height, x = 0, z = 0, y = 0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const tiers = [
      { wOff: 0.9,  dOff: 0.9,  hRatio: 0.22, mat: matPlasterTrim },
      { wOff: 0.56, dOff: 0.56, hRatio: 0.24, mat: matPlaster },
      { wOff: 0.28, dOff: 0.28, hRatio: 0.28, mat: matPlasterTrim },
      { wOff: 0.0,  dOff: 0.0,  hRatio: 0.26, mat: matPlaster }
    ];
    let curY = 0;
    tiers.forEach((t) => {
      const th = Math.max(0.05, height * t.hRatio);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width + t.wOff, th, depth + t.dOff), t.mat);
      mesh.position.y = curY + th / 2;
      group.add(mesh);
      curY += th;
    });
    return group;
  }

  function createGableRoofBlock(w, l, h, matRoof) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.45, l), matRoof);
    base.position.y = h * 0.225;
    g.add(base);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.15, w * 0.68, h * 0.65, 4), matRoof);
    upper.rotation.y = Math.PI / 4;
    upper.position.y = h * 0.72;
    g.add(upper);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 8), matGoldBright);
    finial.position.y = h * 1.12;
    g.add(finial);
    return g;
  }

  function createMiniTurret(turretScale = 0.34, withNeedle = true) {
    const mini = new THREE.Group();
    mini.scale.setScalar(turretScale);

    const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, 2.1), matGold);
    b.position.y = 0.6;
    mini.add(b);

    for (let i = 0; i < 4; i++) {
      const w = 2.35 - i * 0.45;
      const y = 1.4 + i * 0.48;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, w), matGoldBright);
      tier.position.y = y;
      mini.add(tier);

      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([cx, cz]) => {
        const fin = new THREE.Mesh(sharedFlameGeo, matGoldBright);
        fin.scale.setScalar(0.85);
        fin.position.set(cx * (w * 0.52), y + 0.24, cz * (w * 0.52));
        fin.rotation.z = -cx * 0.2;
        fin.rotation.x = cz * 0.2;
        mini.add(fin);
      });
    }

    if (withNeedle) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 8), matGoldBright);
      tip.position.y = 4.75;
      mini.add(tip);
    }

    return mini;
  }

  function createSpireTower(scale = 1.0) {
    const sp = new THREE.Group();
    sp.scale.setScalar(scale);

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.3, 3.9), matPlaster);
    base.position.y = 1.15;
    sp.add(base);

    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.32, 4.25), matGoldBright);
    baseTrim.position.y = 2.38;
    sp.add(baseTrim);

    [[-2.0, 0, Math.PI / 2], [2.0, 0, -Math.PI / 2], [0, 2.0, 0], [0, -2.0, Math.PI]].forEach(([px, pz, ry]) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.4, 0.22), matGold);
      frame.position.set(px, 1.2, pz);
      frame.rotation.y = ry;
      sp.add(frame);

      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.9, 4), matGoldBright);
      crest.position.set(px, 2.15, pz);
      crest.rotation.y = ry + Math.PI / 4;
      sp.add(crest);
    });

    const tierCount = 7;
    for (let i = 0; i < tierCount; i++) {
      const t = i / tierCount;
      const wBot = 4.05 * (1 - t * 0.68);
      const wTop = wBot * 0.76;
      const th = 0.76;
      const ty = 2.65 + i * 0.7;

      const slopeGeo = new THREE.CylinderGeometry(wTop * 0.68, wBot * 0.68, th, 4);
      slopeGeo.rotateY(Math.PI / 4);
      const slopeMesh = new THREE.Mesh(slopeGeo, matGold);
      slopeMesh.position.y = ty + th * 0.5;
      sp.add(slopeMesh);

      const ledge = new THREE.Mesh(new THREE.BoxGeometry(wTop + 0.22, 0.16, wTop + 0.22), matGoldBright);
      ledge.position.y = ty + th + 0.04;
      sp.add(ledge);

      const itemsPerSide = Math.max(3, 7 - i);
      const span = wBot * 0.88;
      for (let k = 0; k <= itemsPerSide; k++) {
        const offset = -span * 0.5 + (k / itemsPerSide) * span;
        const edgeDist = wBot * 0.48;

        [-1, 1].forEach((dirZ) => {
          const flame = new THREE.Mesh(sharedFlameGeo, matGoldBright);
          flame.position.set(offset, ty + th * 0.68, dirZ * edgeDist);
          flame.rotation.x = dirZ * 0.18;
          sp.add(flame);

          if (k < itemsPerSide) {
            const subCrest = new THREE.Mesh(sharedNicheGeo, matGold);
            subCrest.position.set(offset + (span / itemsPerSide) * 0.5, ty + th * 0.42, dirZ * (edgeDist + 0.04));
            subCrest.rotation.y = Math.PI / 4;
            sp.add(subCrest);
          }
        });

        [-1, 1].forEach((dirX) => {
          const flame = new THREE.Mesh(sharedFlameGeo, matGoldBright);
          flame.position.set(dirX * edgeDist, ty + th * 0.68, offset);
          flame.rotation.z = -dirX * 0.18;
          sp.add(flame);

          if (k < itemsPerSide) {
            const subCrest = new THREE.Mesh(sharedNicheGeo, matGold);
            subCrest.position.set(dirX * (edgeDist + 0.04), ty + th * 0.42, offset + (span / itemsPerSide) * 0.5);
            subCrest.rotation.y = Math.PI / 4;
            sp.add(subCrest);
          }
        });
      }

      if (i === 0 || i === 2) {
        const turScale = i === 0 ? 0.44 : 0.3;
        const cornerPos = wBot * 0.52;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([cx, cz]) => {
          const cornerTur = createMiniTurret(turScale, true);
          cornerTur.position.set(cx * cornerPos, ty, cz * cornerPos);
          sp.add(cornerTur);
        });
      }
    }

    const spireStartY = 2.65 + tierCount * 0.7 + 0.12;
    const segCount = 8;
    for (let sIdx = 0; sIdx < segCount; sIdx++) {
      const stT = sIdx / segCount;
      const rBot = 0.7 * (1 - stT * 0.75);
      const rTop = 0.7 * (1 - ((sIdx + 1) / segCount) * 0.75);
      const segH = 0.85;
      const segY = spireStartY + sIdx * 0.8;

      const segGeo = new THREE.CylinderGeometry(Math.max(0.12, rTop), Math.max(0.18, rBot), segH, 8);
      const segMesh = new THREE.Mesh(segGeo, matGold);
      segMesh.position.y = segY + segH * 0.5;
      sp.add(segMesh);

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.18, rBot * 1.18, 0.14, 8), matGoldBright);
      ring.position.y = segY + segH;
      sp.add(ring);

      if (sIdx < 3) {
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const microSpike = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
          microSpike.position.set(Math.cos(ang) * (rBot * 1.05), segY + 0.25, Math.sin(ang) * (rBot * 1.05));
          microSpike.rotation.z = -Math.cos(ang) * 0.2;
          microSpike.rotation.x = Math.sin(ang) * 0.2;
          sp.add(microSpike);
        }
      }
    }

    const finalTipY = spireStartY + segCount * 0.8 + 0.14;
    const finalNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 2.8, 8), matGoldBright);
    finalNeedle.position.y = finalTipY + 1.4;
    sp.add(finalNeedle);

    return sp;
  }

  function createPrangClusterTower(scale = 1.0) {
    const pr = new THREE.Group();
    pr.scale.setScalar(scale);

    const baseTiers = [
      { w: 6.2, h: 0.72, y: 0.0 },
      { w: 5.4, h: 0.72, y: 0.72 },
      { w: 4.6, h: 0.75, y: 1.44 }
    ];
    baseTiers.forEach((bt) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(bt.w, bt.h, bt.w), matGold);
      box.position.y = bt.y + bt.h * 0.5;
      pr.add(box);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(bt.w + 0.22, 0.16, bt.w + 0.22), matGoldBright);
      rim.position.y = bt.y + bt.h + 0.04;
      pr.add(rim);

      const teeth = 7;
      for (let i = 0; i <= teeth; i++) {
        const pos = -bt.w * 0.45 + (i / teeth) * (bt.w * 0.9);
        const halfE = bt.w * 0.5 + 0.06;
        [-1, 1].forEach((dir) => {
          const spkZ = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
          spkZ.position.set(pos, bt.y + bt.h + 0.28, dir * halfE);
          pr.add(spkZ);

          const spkX = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
          spkX.position.set(dir * halfE, bt.y + bt.h + 0.28, pos);
          pr.add(spkX);
        });
      }
    });

    const armAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    armAngles.forEach((ang) => {
      const arm = new THREE.Group();
      arm.rotation.y = ang;

      for (let m = 0; m < 3; m++) {
        const mw = 2.4 - m * 0.45;
        const md = 1.35 - m * 0.2;
        const mh = 0.55;
        const my = 0.35 + m * 0.62;
        const mz = 2.95 - m * 0.32;

        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), matGold);
        stepMesh.position.set(0, my, mz);
        arm.add(stepMesh);

        const gableCap = new THREE.Mesh(new THREE.ConeGeometry(mw * 0.42, 0.68, 4), matGoldBright);
        gableCap.rotation.y = Math.PI / 4;
        gableCap.position.set(0, my + mh * 0.5 + 0.22, mz);
        arm.add(gableCap);
      }
      pr.add(arm);
    });

    const neckBaseY = 2.35;
    const neckBands = [
      { h: 0.28, mat: matGoldBright },
      { h: 0.42, mat: matCrimsonBand },
      { h: 0.24, mat: matGoldBright },
      { h: 0.42, mat: matCrimsonBand },
      { h: 0.28, mat: matGoldBright }
    ];
    let curNeckY = neckBaseY;
    neckBands.forEach((nb, idx) => {
      const r = 1.92 - idx * 0.05;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, nb.h, 16), nb.mat);
      band.position.y = curNeckY + nb.h * 0.5;
      pr.add(band);
      curNeckY += nb.h;
    });

    const petalTiers = 7;
    for (let i = 0; i < petalTiers; i++) {
      const t = i / (petalTiers - 1);
      const curveProfile = Math.cos(t * Math.PI * 0.44);
      const rBot = 1.85 * curveProfile + 0.14;
      const rTop = Math.max(0.22, rBot * 0.84);
      const th = 0.66;
      const ty = curNeckY + i * 0.58;

      const core = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, th, 16), matGold);
      core.position.y = ty + th * 0.5;
      pr.add(core);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.06, rTop * 1.06, 0.12, 16), matGoldBright);
      collar.position.y = ty + th;
      pr.add(collar);

      const count = Math.max(6, 12 - Math.floor(i * 0.7));
      for (let p = 0; p < count; p++) {
        const ang = (p / count) * Math.PI * 2 + (i % 2) * (Math.PI / count);
        const leaf = new THREE.Mesh(sharedFlameGeo, matGoldBright);
        leaf.scale.set(0.85, 0.78, 0.85);
        leaf.position.set(
          Math.cos(ang) * (rBot * 0.96),
          ty + th * 0.52,
          Math.sin(ang) * (rBot * 0.96)
        );
        leaf.rotation.z = -Math.cos(ang) * 0.25;
        leaf.rotation.x = Math.sin(ang) * 0.25;
        pr.add(leaf);
      }
    }

    const topY = curNeckY + petalTiers * 0.58 + 0.1;
    const finialCap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), matGoldBright);
    finialCap.scale.set(1, 1.35, 1);
    finialCap.position.y = topY + 0.45;
    pr.add(finialCap);

    const nophasun = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.75, 8), matGoldBright);
    nophasun.position.y = topY + 1.65;
    pr.add(nophasun);

    return pr;
  }

  function createGableEndWall(halfW, gableH, thickness = 0.35, mat = matPlaster) {
    const shape = new THREE.Shape();
    shape.moveTo(-halfW, 0);
    shape.lineTo(halfW, 0);
    shape.lineTo(0, gableH);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    return new THREE.Mesh(geo, mat);
  }

  function createSlopedGableRoof(halfW, length, roofH, trimH = 0.22) {
    const g = new THREE.Group();
    const hw = halfW + 0.45;
    const slopeLen = Math.hypot(hw, roofH);
    const tilt = Math.atan2(roofH, hw);

    const tileRibSpacing = 1.3;
    const ribCount = Math.max(2, Math.floor(length / tileRibSpacing));
    const ribGeo = new THREE.CylinderGeometry(0.11, 0.13, slopeLen * 0.96, 6);
    ribGeo.rotateZ(Math.PI / 2);

    [-1, 1].forEach((side) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.24, length), matGreenRoof);
      panel.position.set(side * (hw * 0.5), roofH * 0.5, 0);
      panel.rotation.z = -side * tilt;
      g.add(panel);

      for (let rIdx = 0; rIdx <= ribCount; rIdx++) {
        const rz = -length * 0.46 + (rIdx / ribCount) * (length * 0.92);
        const rib = new THREE.Mesh(ribGeo, matGreenRoof);
        rib.position.set(side * (hw * 0.5), roofH * 0.5 + 0.14, rz);
        rib.rotation.z = -side * tilt;
        g.add(rib);
      }

      const eaveTrim = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.1, trimH, length + 0.18), matVermilion);
      eaveTrim.position.set(side * (hw * 0.52), roofH * 0.5 - 0.16, 0);
      eaveTrim.rotation.z = -side * tilt;
      g.add(eaveTrim);

      const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.16, 0.14, length + 0.24), matGoldBright);
      goldEdge.position.set(side * (hw * 0.53), roofH * 0.5 - 0.28, 0);
      goldEdge.rotation.z = -side * tilt;
      g.add(goldEdge);

      const sideSpikes = Math.max(4, Math.floor(slopeLen / 1.45));
      for (let s = 1; s < sideSpikes; s++) {
        const frac = s / sideSpikes - 0.5;
        const sx = side * (hw * 0.52) + frac * slopeLen * Math.cos(-side * tilt);
        const sy = roofH * 0.5 - 0.24 + frac * slopeLen * Math.sin(-side * tilt);
        [-1, 1].forEach((endZ) => {
          const spk = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
          spk.position.set(sx, sy, endZ * (length * 0.5 + 0.06));
          spk.rotation.z = -side * 0.35;
          g.add(spk);
        });
      }

      [-1, 1].forEach((dirZ) => {
        const chofa = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.45, 6), matGoldBright);
        chofa.position.set(side * (hw - 0.12), -0.05, dirZ * (length * 0.5 + 0.1));
        chofa.rotation.x = dirZ * 0.2;
        g.add(chofa);
      });
    });

    const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, length + 0.18), matGoldBright);
    ridgeBar.position.set(0, roofH + 0.05, 0);
    g.add(ridgeBar);

    const lamYongCount = Math.max(5, Math.floor(length / 2.4));
    for (let i = 1; i < lamYongCount; i++) {
      const lz = -length * 0.5 + (i / lamYongCount) * length;
      const spike = new THREE.Mesh(sharedFlameGeo, matGoldBright);
      spike.position.set(0, roofH + 0.58, lz);
      g.add(spike);
    }

    const frontGable = createGableEndWall(halfW, roofH, 0.35, matPlaster);
    frontGable.position.set(0, 0, length * 0.5 - 0.35);
    g.add(frontGable);

    const backGable = createGableEndWall(halfW, roofH, 0.35, matPlaster);
    backGable.position.set(0, 0, -length * 0.5);
    g.add(backGable);

    return g;
  }

  function createArchNiche() {
    const g = new THREE.Group();
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.26, 12), matDarkArch);
    hole.rotation.x = Math.PI / 2;
    hole.scale.set(0.85, 1, 1.3);
    hole.position.y = 0.92;
    g.add(hole);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.6, 4), matDarkArch);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 1.75;
    g.add(cap);
    return g;
  }

  function createPrasatWindow(isDoor = false) {
    const g = new THREE.Group();
    const w = isDoor ? 1.55 : 1.35;
    const h = isDoor ? 2.5 : 2.1;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.32), matGold);
    frame.position.y = h * 0.5;
    g.add(frame);

    const panel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, h * 0.82, 0.38), matGoldWall);
    panel.position.y = h * 0.5;
    g.add(panel);

    const topLedge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.2, 0.44), matGoldBright);
    topLedge.position.set(0, h + 0.06, 0.04);
    g.add(topLedge);

    const tier1 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, 0.95, 4), matGoldBright);
    tier1.rotation.y = Math.PI / 4;
    tier1.position.set(0, h + 0.55, 0.04);
    g.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.ConeGeometry(w * 0.5, 1.25, 4), matGoldBright);
    tier2.rotation.y = Math.PI / 4;
    tier2.position.set(0, h + 1.38, 0.04);
    g.add(tier2);

    [-1, 1].forEach((side) => {
      const sideFinial = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
      sideFinial.position.set(side * (w * 0.54), h + 0.34, 0.06);
      sideFinial.rotation.z = -side * 0.18;
      g.add(sideFinial);
    });

    const apexFinial = new THREE.Mesh(sharedSmallFlameGeo, matGoldBright);
    apexFinial.position.set(0, h + 2.15, 0.04);
    g.add(apexFinial);

    return g;
  }

  function createGroundStaircase(dropHeight) {
    const g = new THREE.Group();
    const totalRise = Math.max(2.0, dropHeight);
    const runLength = 6.2;
    const steps = 12;

    for (let i = 0; i < steps; i++) {
      const t = (i + 1) / steps;
      const st = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.42, 0.65), matPlasterTrim);
      st.position.set(0, -totalRise + t * totalRise, -runLength + t * runLength);
      g.add(st);
    }

    const slopeAngle = Math.atan2(totalRise, runLength);
    const railLen = Math.hypot(runLength, totalRise);
    [-1.4, 1.4].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, railLen), matPlaster);
      rail.position.set(rx, -totalRise * 0.5 + 0.55, -runLength * 0.5);
      rail.rotation.x = slopeAngle;
      g.add(rail);
    });

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, totalRise + 0.4, 12), matPlasterTrim);
    col.position.set(0, -totalRise * 0.5 + 0.2, -runLength - 0.15);
    g.add(col);
    return g;
  }

  function createTerracePavilion(px, py, pz, rotY = 0, scale = 1.0) {
    const pav = new THREE.Group();
    pav.position.set(px, py, pz);
    pav.rotation.y = rotY;
    pav.scale.setScalar(scale);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 4.2), matPlasterTrim);
    base.position.y = 0.325;
    pav.add(base);

    const colPositions = [
      [-2.2, -1.5], [0, -1.5], [2.2, -1.5],
      [-2.2,  1.5], [0,  1.5], [2.2,  1.5]
    ];
    colPositions.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.7, 10), matPlasterTrim);
      col.position.set(cx, 0.65 + 1.35, cz);
      pav.add(col);
    });

    const roof = createGableRoofBlock(6.4, 5.2, 2.7, matPavilionRoof);
    roof.position.y = 3.35;
    pav.add(roof);

    return pav;
  }

  function buildSuriyatAmarin(wx, wz) {
    const root = new THREE.Group();
    root.position.set(wx, GROUND_Y, wz);
    root.rotation.y = Math.PI / 2;
    root.scale.set(1.32, 1.48, 1.32);

    const BASE_H = 4.2;
    const WALL_H = 7.4;

    root.add(createSteppedBase(10.5, 42, BASE_H, 0, 0, 0));
    const baseMolding = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.42, 42.8), matPlasterTrim);
    baseMolding.position.y = BASE_H - 0.35;
    root.add(baseMolding);

    [-15, -9, -3, 3, 9, 15].forEach((az) => {
      [-5.35, 5.35].forEach((ax) => {
        const niche = createArchNiche();
        niche.position.set(ax, 0.6, az);
        if (ax < 0) niche.rotation.y = Math.PI;
        root.add(niche);
      });
    });

    [-2.8, 2.8].forEach((fx) => {
      const frontNiche = createArchNiche();
      frontNiche.position.set(fx, 0.6, 21.15);
      root.add(frontNiche);

      const backNiche = createArchNiche();
      backNiche.position.set(fx, 0.6, -21.15);
      backNiche.rotation.y = Math.PI;
      root.add(backNiche);
    });

    const worldDrop = BASE_H + (GROUND_Y / 1.48);
    const stairFront = createGroundStaircase(worldDrop);
    stairFront.position.set(0, BASE_H, 21.2);
    root.add(stairFront);

    const stairBack = createGroundStaircase(worldDrop);
    stairBack.rotation.y = Math.PI;
    stairBack.position.set(0, BASE_H, -21.2);
    root.add(stairBack);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(8.6, WALL_H, 38), matPlaster);
    wall.position.y = BASE_H + WALL_H / 2;
    root.add(wall);

    [-17.5, -11.5, -5.5, 5.5, 11.5, 17.5].forEach((pz) => {
      [-4.42, 4.42].forEach((px) => {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, WALL_H, 0.45), matPlasterTrim);
        pilaster.position.set(px, BASE_H + WALL_H / 2, pz);
        root.add(pilaster);

        const capGold = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.6), matGoldBright);
        capGold.position.set(px, BASE_H + WALL_H - 0.28, pz);
        root.add(capGold);
      });
    });

    [-14.5, -8.5, 8.5, 14.5].forEach((wzPos) => {
      [-4.45, 4.45].forEach((wxPos) => {
        const win = createPrasatWindow(false);
        win.position.set(wxPos, BASE_H + 1.4, wzPos);
        win.rotation.y = wxPos > 0 ? Math.PI / 2 : -Math.PI / 2;
        root.add(win);
      });
    });

    const frontDoor = createPrasatWindow(true);
    frontDoor.position.set(0, BASE_H + 1.2, 19.05);
    root.add(frontDoor);

    const backDoor = createPrasatWindow(true);
    backDoor.position.set(0, BASE_H + 1.2, -19.05);
    backDoor.rotation.y = Math.PI;
    root.add(backDoor);

    const porch = new THREE.Group();
    porch.position.set(5.4, BASE_H, 0);
    porch.add(createSteppedBase(3.4, 7.2, 1.2, 0, 0, 0));

    [[-1.25, -2.9], [1.25, -2.9], [-1.25, 2.9], [1.25, 2.9]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 12), matGold);
      col.position.set(cx, 1.2 + 2.6, cz);
      porch.add(col);
    });

    const porchRoof = createSlopedGableRoof(2.0, 7.6, 2.5, 0.2);
    porchRoof.rotation.y = Math.PI / 2;
    porchRoof.position.set(0, 6.35, 0);
    porch.add(porchRoof);
    root.add(porch);

    const roofY = BASE_H + WALL_H - 0.1;
    const midRoof = createSlopedGableRoof(4.9, 16.5, 4.1, 0.22);
    midRoof.position.set(0, roofY, 0);
    root.add(midRoof);

    const frontRoof = createSlopedGableRoof(4.6, 11.5, 3.5, 0.2);
    frontRoof.position.set(0, roofY - 0.55, 13.5);
    root.add(frontRoof);

    const backRoof = createSlopedGableRoof(4.6, 11.5, 3.5, 0.2);
    backRoof.position.set(0, roofY - 0.55, -13.5);
    root.add(backRoof);

    const mainSpire = createSpireTower(1.06);
    mainSpire.position.set(0, roofY + 3.2, 0);
    root.add(mainSpire);

    [-3.1, 3.1].forEach((sz) => {
      const subSpire = createSpireTower(0.45);
      subSpire.position.set(0, roofY + 2.6, sz);
      root.add(subSpire);
    });

    root.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    buildingsRoot.add(root);
    G.colliders.push({ minX: wx - 28, maxX: wx + 28, minZ: wz - 15, maxZ: wz + 15 });
  }

  function buildSanphetMahaprasat(wx, wz) {
    const palaceRoot = new THREE.Group();
    palaceRoot.position.set(wx, GROUND_Y, wz);
    palaceRoot.rotation.y = Math.PI / 2;
    palaceRoot.scale.set(1.32, 1.48, 1.32);

    const COURT_H = 0.95;
    const PLINTH_H = 2.45;
    const WALL_H = 7.4;

    const courtW = 44;
    const courtD = 76;
    palaceRoot.add(createSteppedBase(courtW, courtD, COURT_H, 0, 0, 0));

    const lowWallH = 0.85;
    const lowWallT = 0.45;
    const hwC = courtW * 0.5;
    const hdC = courtD * 0.5;

    const sideWallN = new THREE.Mesh(new THREE.BoxGeometry(courtW, lowWallH, lowWallT), matPlasterTrim);
    sideWallN.position.set(0, COURT_H + lowWallH * 0.5, -hdC + 0.25);
    palaceRoot.add(sideWallN);

    const sideWallS = new THREE.Mesh(new THREE.BoxGeometry(courtW, lowWallH, lowWallT), matPlasterTrim);
    sideWallS.position.set(0, COURT_H + lowWallH * 0.5, hdC - 0.25);
    palaceRoot.add(sideWallS);

    const endWallE = new THREE.Mesh(new THREE.BoxGeometry(lowWallT, lowWallH, courtD), matPlasterTrim);
    endWallE.position.set(hwC - 0.25, COURT_H + lowWallH * 0.5, 0);
    palaceRoot.add(endWallE);

    const endWallW = new THREE.Mesh(new THREE.BoxGeometry(lowWallT, lowWallH, courtD), matPlasterTrim);
    endWallW.position.set(-hwC + 0.25, COURT_H + lowWallH * 0.5, 0);
    palaceRoot.add(endWallW);

    for (let z = -32; z <= 32; z += 8) {
      [-hwC + 0.25, hwC - 0.25].forEach((xPos) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.75, lowWallH + 0.25, 0.75), matPlasterTrim);
        post.position.set(xPos, COURT_H + (lowWallH + 0.25) * 0.5, z);
        palaceRoot.add(post);

        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), matPlasterTrim);
        ball.position.set(xPos, COURT_H + lowWallH + 0.35, z);
        palaceRoot.add(ball);
      });
    }

    const midStair = createGroundStaircase(COURT_H + 0.2);
    midStair.position.set(0, COURT_H, hdC + 0.5);
    palaceRoot.add(midStair);

    palaceRoot.add(createSteppedBase(12.2, 48, PLINTH_H, 0, 0, COURT_H));

    const plinthLedge = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.36, 48.6), matPlasterTrim);
    plinthLedge.position.y = COURT_H + PLINTH_H - 0.22;
    palaceRoot.add(plinthLedge);

    const stairFront = createGroundStaircase(PLINTH_H + 0.35);
    stairFront.position.set(0, COURT_H + PLINTH_H, 24.1);
    palaceRoot.add(stairFront);

    const stairBack = createGroundStaircase(PLINTH_H + 0.35);
    stairBack.rotation.y = Math.PI;
    stairBack.position.set(0, COURT_H + PLINTH_H, -24.1);
    palaceRoot.add(stairBack);

    [-11.5, 11.5].forEach((sz) => {
      const sideStair = createGroundStaircase(PLINTH_H + 0.35);
      sideStair.rotation.y = Math.PI / 2;
      sideStair.position.set(6.2, COURT_H + PLINTH_H, sz);
      palaceRoot.add(sideStair);
    });

    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.6, WALL_H, 44), matPlaster);
    wall.position.y = COURT_H + PLINTH_H + WALL_H * 0.5;
    palaceRoot.add(wall);

    const wallCornice = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.38, 44.6), matPlasterTrim);
    wallCornice.position.y = COURT_H + PLINTH_H + WALL_H - 0.15;
    palaceRoot.add(wallCornice);

    [-20, -15, -10, -5, 0, 5, 10, 15, 20].forEach((pz) => {
      [-4.92, 4.92].forEach((px) => {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.36, WALL_H, 0.52), matPlasterTrim);
        pilaster.position.set(px, COURT_H + PLINTH_H + WALL_H * 0.5, pz);
        palaceRoot.add(pilaster);

        const goldCap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.65), matGoldBright);
        goldCap.position.set(px, COURT_H + PLINTH_H + WALL_H - 0.28, pz);
        palaceRoot.add(goldCap);
      });
    });

    [-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5].forEach((wzPos) => {
      [-4.96, 4.96].forEach((wxPos) => {
        const isMidDoor = (wzPos === -2.5 || wzPos === 2.5);
        const win = createPrasatWindow(isMidDoor);
        win.position.set(wxPos, COURT_H + PLINTH_H + 1.3, wzPos);
        win.rotation.y = wxPos > 0 ? Math.PI / 2 : -Math.PI / 2;
        palaceRoot.add(win);
      });
    });

    const sidePorch = new THREE.Group();
    sidePorch.position.set(6.2, COURT_H + PLINTH_H, 0);
    sidePorch.add(createSteppedBase(4.2, 9.6, 1.15, 0, 0, 0));

    [[-1.6, -4.0], [0, -4.0], [1.6, -4.0], [-1.6, 4.0], [0, 4.0], [1.6, 4.0]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.5, 12), matPlasterTrim);
      col.position.set(cx, 1.15 + 2.75, cz);
      sidePorch.add(col);
    });

    const sidePorchRoof = createSlopedGableRoof(2.5, 10.2, 2.9, 0.22);
    sidePorchRoof.rotation.y = Math.PI / 2;
    sidePorchRoof.position.set(0, 6.6, 0);
    sidePorch.add(sidePorchRoof);
    palaceRoot.add(sidePorch);

    const frontPorch = new THREE.Group();
    frontPorch.position.set(0, COURT_H + PLINTH_H, 23.2);
    frontPorch.add(createSteppedBase(7.6, 3.6, 1.1, 0, 0, 0));
    [[-3.1, 1.2], [3.1, 1.2], [-3.1, -1.2], [3.1, -1.2]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 12), matPlasterTrim);
      col.position.set(cx, 1.1 + 2.6, cz);
      frontPorch.add(col);
    });
    const frontPorchRoof = createSlopedGableRoof(4.2, 4.2, 2.7, 0.2);
    frontPorchRoof.position.set(0, 6.25, 0);
    frontPorch.add(frontPorchRoof);
    palaceRoot.add(frontPorch);

    const backPorch = frontPorch.clone();
    backPorch.position.z = -23.2;
    backPorch.rotation.y = Math.PI;
    palaceRoot.add(backPorch);

    const roofBaseY = COURT_H + PLINTH_H + WALL_H - 0.1;

    const lowerTierRoof = createSlopedGableRoof(6.2, 45.2, 3.4, 0.24);
    lowerTierRoof.position.set(0, roofBaseY - 1.1, 0);
    palaceRoot.add(lowerTierRoof);

    const midTierRoof = createSlopedGableRoof(5.7, 43.4, 3.8, 0.24);
    midTierRoof.position.set(0, roofBaseY - 0.35, 0);
    palaceRoot.add(midTierRoof);

    const mainRoof = createSlopedGableRoof(5.2, 41.6, 4.3, 0.24);
    mainRoof.position.set(0, roofBaseY + 0.45, 0);
    palaceRoot.add(mainRoof);

    const crossRoof = createSlopedGableRoof(6.4, 15.6, 4.2, 0.22);
    crossRoof.rotation.y = Math.PI / 2;
    crossRoof.position.set(0, roofBaseY + 0.15, 0);
    palaceRoot.add(crossRoof);

    const spire = createSpireTower(1.32);
    spire.position.set(0, roofBaseY + 4.1, 0);
    palaceRoot.add(spire);

    [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]].forEach(([sx, sz]) => {
      const subSpire = createSpireTower(0.42);
      subSpire.position.set(sx, roofBaseY + 3.2, sz);
      palaceRoot.add(subSpire);
    });

    palaceRoot.add(createTerracePavilion(-15.5, COURT_H, 27.5, 0, 1.05));
    palaceRoot.add(createTerracePavilion(15.5, COURT_H, 27.5, 0, 1.05));
    palaceRoot.add(createTerracePavilion(-15.5, COURT_H, -27.5, Math.PI, 1.05));
    palaceRoot.add(createTerracePavilion(15.5, COURT_H, -27.5, Math.PI, 1.05));

    palaceRoot.traverse((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
    buildingsRoot.add(palaceRoot);
    G.colliders.push({ minX: wx - 36, maxX: wx + 36, minZ: wz - 18, maxZ: wz + 18 });
  }

  function buildWihanSomdet(wx, wz) {
    const root = new THREE.Group();
    root.position.set(wx, GROUND_Y, wz);
    root.rotation.y = Math.PI / 2;
    root.scale.set(1.32, 1.48, 1.32);

    const COURT_H = 0.95;
    const PLINTH_H = 2.55;
    const WALL_H = 7.6;

    const courtW = 42;
    const courtD = 72;
    root.add(createSteppedBase(courtW, courtD, COURT_H, 0, 0, 0));

    const lowWallH = 0.85;
    const lowWallT = 0.45;
    const hwC = courtW * 0.5;
    const hdC = courtD * 0.5;

    const wallN = new THREE.Mesh(new THREE.BoxGeometry(courtW, lowWallH, lowWallT), matPlasterTrim);
    wallN.position.set(0, COURT_H + lowWallH * 0.5, -hdC + 0.25);
    root.add(wallN);

    const wallS = new THREE.Mesh(new THREE.BoxGeometry(courtW, lowWallH, lowWallT), matPlasterTrim);
    wallS.position.set(0, COURT_H + lowWallH * 0.5, hdC - 0.25);
    root.add(wallS);

    const wallE = new THREE.Mesh(new THREE.BoxGeometry(lowWallT, lowWallH, courtD), matPlasterTrim);
    wallE.position.set(hwC - 0.25, COURT_H + lowWallH * 0.5, 0);
    root.add(wallE);

    const wallW = new THREE.Mesh(new THREE.BoxGeometry(lowWallT, lowWallH, courtD), matPlasterTrim);
    wallW.position.set(-hwC + 0.25, COURT_H + lowWallH * 0.5, 0);
    root.add(wallW);

    for (let z = -30; z <= 30; z += 7.5) {
      [-hwC + 0.25, hwC - 0.25].forEach((xPos) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.72, lowWallH + 0.24, 0.72), matPlasterTrim);
        post.position.set(xPos, COURT_H + (lowWallH + 0.24) * 0.5, z);
        root.add(post);

        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), matPlasterTrim);
        ball.position.set(xPos, COURT_H + lowWallH + 0.34, z);
        root.add(ball);
      });
    }

    const midCourtStair = createGroundStaircase(COURT_H + 0.2);
    midCourtStair.position.set(0, COURT_H, hdC + 0.5);
    root.add(midCourtStair);

    root.add(createSteppedBase(11.6, 46, PLINTH_H, 0, 0, COURT_H));

    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(12.3, 0.36, 46.6), matPlasterTrim);
    plinthTrim.position.y = COURT_H + PLINTH_H - 0.22;
    root.add(plinthTrim);

    const mainStairFront = createGroundStaircase(PLINTH_H + 0.35);
    mainStairFront.position.set(0, COURT_H + PLINTH_H, 23.2);
    root.add(mainStairFront);

    const mainStairBack = createGroundStaircase(PLINTH_H + 0.35);
    mainStairBack.rotation.y = Math.PI;
    mainStairBack.position.set(0, COURT_H + PLINTH_H, -23.2);
    root.add(mainStairBack);

    [-11.0, 11.0].forEach((sz) => {
      const sideStair = createGroundStaircase(PLINTH_H + 0.35);
      sideStair.rotation.y = Math.PI / 2;
      sideStair.position.set(5.9, COURT_H + PLINTH_H, sz);
      root.add(sideStair);
    });

    const wall = new THREE.Mesh(new THREE.BoxGeometry(9.2, WALL_H, 42), matGoldWall);
    wall.position.y = COURT_H + PLINTH_H + WALL_H * 0.5;
    root.add(wall);

    const wallCornice = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.38, 42.6), matGold);
    wallCornice.position.y = COURT_H + PLINTH_H + WALL_H - 0.15;
    root.add(wallCornice);

    [-19, -14, -9, -4.5, 0, 4.5, 9, 14, 19].forEach((pz) => {
      [-4.72, 4.72].forEach((px) => {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.36, WALL_H, 0.52), matGold);
        pilaster.position.set(px, COURT_H + PLINTH_H + WALL_H * 0.5, pz);
        root.add(pilaster);

        const goldCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.68), matGoldBright);
        goldCap.position.set(px, COURT_H + PLINTH_H + WALL_H - 0.28, pz);
        root.add(goldCap);
      });
    });

    [-16.5, -11.5, -6.5, -2.2, 2.2, 6.5, 11.5, 16.5].forEach((wzPos) => {
      [-4.76, 4.76].forEach((wxPos) => {
        const isDoor = (wzPos === -2.2 || wzPos === 2.2);
        const win = createPrasatWindow(isDoor);
        win.position.set(wxPos, COURT_H + PLINTH_H + 1.3, wzPos);
        win.rotation.y = wxPos > 0 ? Math.PI / 2 : -Math.PI / 2;
        root.add(win);
      });
    });

    const sidePorch = new THREE.Group();
    sidePorch.position.set(5.9, COURT_H + PLINTH_H, 0);
    sidePorch.add(createSteppedBase(4.2, 9.8, 1.15, 0, 0, 0));

    [[-1.6, -4.1], [0, -4.1], [1.6, -4.1], [-1.6, 4.1], [0, 4.1], [1.6, 4.1]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.5, 12), matGold);
      col.position.set(cx, 1.15 + 2.75, cz);
      sidePorch.add(col);
    });

    const sidePorchRoof = createSlopedGableRoof(2.5, 10.4, 2.9, 0.22);
    sidePorchRoof.rotation.y = Math.PI / 2;
    sidePorchRoof.position.set(0, 6.6, 0);
    sidePorch.add(sidePorchRoof);
    root.add(sidePorch);

    const endPorchFront = new THREE.Group();
    endPorchFront.position.set(0, COURT_H + PLINTH_H, 22.4);
    endPorchFront.add(createSteppedBase(8.2, 4.2, 1.15, 0, 0, 0));
    [[-3.4, 1.5], [-1.1, 1.5], [1.1, 1.5], [3.4, 1.5], [-3.4, -1.5], [3.4, -1.5]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.5, 12), matGold);
      col.position.set(cx, 1.15 + 2.75, cz);
      endPorchFront.add(col);
    });
    const endPorchRoofFront = createSlopedGableRoof(4.6, 4.8, 2.9, 0.22);
    endPorchRoofFront.position.set(0, 6.6, 0);
    endPorchFront.add(endPorchRoofFront);
    root.add(endPorchFront);

    const endPorchBack = endPorchFront.clone();
    endPorchBack.position.z = -22.4;
    endPorchBack.rotation.y = Math.PI;
    root.add(endPorchBack);

    const roofBaseY = COURT_H + PLINTH_H + WALL_H - 0.1;

    const lowerRoof = createSlopedGableRoof(6.0, 43.2, 3.3, 0.24);
    lowerRoof.position.set(0, roofBaseY - 1.1, 0);
    root.add(lowerRoof);

    const midRoof = createSlopedGableRoof(5.5, 41.4, 3.7, 0.24);
    midRoof.position.set(0, roofBaseY - 0.35, 0);
    root.add(midRoof);

    const topRoof = createSlopedGableRoof(5.0, 39.6, 4.2, 0.24);
    topRoof.position.set(0, roofBaseY + 0.45, 0);
    root.add(topRoof);

    const crossRoof = createSlopedGableRoof(6.2, 15.0, 4.1, 0.22);
    crossRoof.rotation.y = Math.PI / 2;
    crossRoof.position.set(0, roofBaseY + 0.15, 0);
    root.add(crossRoof);

    const mainPrang = createPrangClusterTower(1.25);
    mainPrang.position.set(0, roofBaseY + 4.1, 0);
    root.add(mainPrang);

    const subPrangOffsets = [
      [-3.2, -3.2], [3.2, -3.2],
      [-3.2,  3.2], [3.2,  3.2]
    ];
    subPrangOffsets.forEach(([sx, sz]) => {
      const subPrang = createPrangClusterTower(0.52);
      subPrang.position.set(sx, roofBaseY + 3.25, sz);
      root.add(subPrang);
    });

    root.add(createTerracePavilion(-14.8, COURT_H, 26.0, 0, 1.05));
    root.add(createTerracePavilion(14.8, COURT_H, 26.0, 0, 1.05));
    root.add(createTerracePavilion(-14.8, COURT_H, -26.0, Math.PI, 1.05));
    root.add(createTerracePavilion(14.8, COURT_H, -26.0, Math.PI, 1.05));

    root.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    buildingsRoot.add(root);
    G.colliders.push({ minX: wx - 34, maxX: wx + 34, minZ: wz - 17, maxZ: wz + 17 });
  }

  buildSuriyatAmarin(ZONE2_X, SURIYAT_Z);
  buildSanphetMahaprasat(ZONE2_X, SANPHET_Z);
  buildWihanSomdet(ZONE2_X, WIHAN_Z);

  const HALL_XZ_SCALE = 1.26;
  const HALL_Y_SCALE = 1.36;

  function createThaiHall(bx, bz, w, l, rotY = 0, useRedRoof = false, hasSpire = false) {
    const wx = bx * S, wz = bz * S;
    const hall = new THREE.Group();
    hall.position.set(wx, GROUND_Y, wz);
    hall.rotation.y = rotY;
    hall.scale.set(HALL_XZ_SCALE, HALL_Y_SCALE, HALL_XZ_SCALE);

    hall.add(createSteppedBase(w + 1.6, l + 1.6, 1.0));
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, l), matPlaster);
    body.position.y = 2.9;
    body.castShadow = true;
    body.receiveShadow = true;
    hall.add(body);

    const roof = createGableRoofBlock(w * 1.25, l * 1.06, 4.2, useRedRoof ? matPavilionRoof : matGreenRoof);
    roof.position.y = 4.8;
    hall.add(roof);

    if (hasSpire) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(1.05, 7.4, 8), matGoldBright);
      sp.position.y = 11.2;
      hall.add(sp);
    }
    buildingsRoot.add(hall);
    return hall;
  }

  createThaiHall(-114, -111, 3.8, 10, Math.PI / 2, true, false);
  createThaiHall(-114, -108, 3.8, 10, Math.PI / 2, true, false);
  createThaiHall(-88, -110, 3.4, 8, Math.PI / 2, true, false);
  createThaiHall(-88, -104, 3.4, 8, Math.PI / 2, true, false);
  createThaiHall(-71, -148, 4.8, 14, 0, true, false);

  const pool3 = new THREE.Mesh(new THREE.BoxGeometry(26 * S, 0.25, 24 * S), matPoolWater);
  pool3.position.set(-158 * S, GROUND_Y + 0.08, -132 * S);
  buildingsRoot.add(pool3);
  createThaiHall(-158, -132, 4.8, 12, Math.PI / 2, true, true);
  [-172, -162, -152, -142].forEach((tx) => createThaiHall(tx, -154, 3.2, 7.5, Math.PI / 2, true, false));
  [-144, -124].forEach((tz) => createThaiHall(-138, tz, 3.2, 7.5, 0, true, false));

  [-95, -84, -73].forEach((kx) => {
    createThaiHall(kx, -86, 3.6, 8.5, Math.PI / 2, true, false);
    createThaiHall(kx, -78, 3.6, 8.5, Math.PI / 2, true, false);
  });
  [-136, -128, -120, -112, -104].forEach((sz) => createThaiHall(-71, sz, 3.2, 7.2, 0, true, false));

  const pool5 = new THREE.Mesh(new THREE.BoxGeometry(36 * S, 0.25, 8 * S), matPoolWater);
  pool5.position.set(-156 * S, GROUND_Y + 0.08, -81 * S);
  buildingsRoot.add(pool5);
  createThaiHall(-152, -93, 3.5, 9, Math.PI / 2, true, false);

  const pool6 = new THREE.Mesh(new THREE.BoxGeometry(18 * S, 0.25, 14 * S), matPoolWater);
  pool6.position.set(-166 * S, GROUND_Y + 0.08, -62 * S);
  buildingsRoot.add(pool6);
  createThaiHall(-166, -48, 3.8, 10, Math.PI / 2, true, false);

  function createChedi(bx, bz, scale = 1.0) {
    const chedi = new THREE.Group();
    chedi.position.set(bx * S, GROUND_Y, bz * S);
    chedi.scale.set(scale * 1.24, scale * 1.38, scale * 1.24);

    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 7.2), matPlaster);
    base.position.y = 1.6;
    base.castShadow = true;
    chedi.add(base);

    const bell = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.1, 5.8, 16), matPlasterTrim);
    bell.position.y = 6.0;
    bell.castShadow = true;
    chedi.add(bell);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.35, 7.8, 16), matGold);
    spire.position.y = 12.4;
    chedi.add(spire);
    buildingsRoot.add(chedi);
  }

  [-116, -104, -92].forEach((cx) => createChedi(cx, -58, 1.15));
  createThaiHall(-76, -58, 6.4, 16, Math.PI / 2, true, false);
  createThaiHall(-130, -58, 5.4, 13, Math.PI / 2, true, false);

  function createCloisterGallery(bx1, bz1, bx2, bz2) {
    const x1 = bx1 * S, z1 = bz1 * S, x2 = bx2 * S, z2 = bz2 * S;
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.2) return;
    const gal = new THREE.Group();
    gal.position.set((x1 + x2) / 2, GROUND_Y, (z1 + z2) / 2);
    gal.rotation.y = Math.atan2(x2 - x1, z2 - z1);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, len), matPlaster);
    wall.position.y = 1.55;
    wall.castShadow = true;
    gal.add(wall);

    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.65, len), matPavilionRoof);
    roofMesh.position.y = 3.4;
    roofMesh.castShadow = true;
    gal.add(roofMesh);
    buildingsRoot.add(gal);
  }

  createCloisterGallery(-138, -64, -68, -64);
  createCloisterGallery(-138, -52, -68, -52);
  createCloisterGallery(-138, -64, -138, -52);
  createCloisterGallery(-68, -64, -68, -52);

  [-144, -132, -120, -108, -96, -84, -72, -61].forEach((jx) => {
    createChedi(jx, -69, 0.45);
    createChedi(jx, -46, 0.45);
  });
  createThaiHall(-145, -58, 3.6, 12, 0, true, false);
  createThaiHall(-61, -58, 3.6, 12, 0, true, false);

  function buildPalaceWallOrnamentLine(bx1, bz1, bx2, bz2, spacing = 3.2) {
    const x1 = bx1 * S, z1 = bz1 * S, x2 = bx2 * S, z2 = bz2 * S;
    const dist = Math.hypot(x2 - x1, z2 - z1);
    if (dist < 1) return;
    const angleY = Math.atan2(x2 - x1, z2 - z1);
    const count = Math.max(2, Math.floor(dist / spacing));

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), matPlasterTrim);
      post.position.set(px, GROUND_Y + 1.1, pz);
      post.rotation.y = angleY;
      buildingsRoot.add(post);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.75, 4), matPlaster);
      cap.position.set(px, GROUND_Y + 2.55, pz);
      cap.rotation.y = angleY + Math.PI / 4;
      buildingsRoot.add(cap);
    }
  }

  buildPalaceWallOrnamentLine(-178, -42, -36, -42, 3.5);
  buildPalaceWallOrnamentLine(-178, -164, -178, -42, 3.5);

  [
    { x: 52, z: -102, scale: 1.15 },
    { x: 35, z: -132, scale: 1.0 }
  ].forEach((p) => {
    const wx = p.x * S, wz = p.z * S;
    if (G.isWaterAt && G.isWaterAt(wx, wz, 8)) return;
    const prang = new THREE.Group();
    prang.position.set(wx, GROUND_Y, wz);
    prang.scale.set(p.scale * 1.24, p.scale * 1.38, p.scale * 1.24);
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 12), matPlasterTrim);
    pBase.position.y = 2.5;
    pBase.castShadow = true;
    prang.add(pBase);

    const pTower = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 4.5, 18, 12), matPlaster);
    pTower.position.y = 13.5;
    pTower.castShadow = true;
    prang.add(pTower);
    buildingsRoot.add(prang);
  });

  return buildingsRoot;
};
