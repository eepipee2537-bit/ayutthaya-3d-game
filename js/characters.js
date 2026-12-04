/**
 * ==========================================================================
 * js/characters.js - ตัวละครผู้เล่น (ขุนนาง/นักสำรวจ) และเรือสำเภาโบราณ
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};
window.AyutthayaGame.modules.buildCharacters = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.5;
  const GROUND_Y = G.GROUND_Y || 1.2;
  const WATER_Y = G.WATER_Y || -1.6;
  const charGroup = new THREE.Group();
  charGroup.name = 'AyutthayaCharactersAndShips';

  const player = new THREE.Group();
  player.position.set(-61 * S, GROUND_Y, -144 * S);
  player.rotation.y = -Math.PI / 2;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a077, roughness: 0.7 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const jongMat = new THREE.MeshStandardMaterial({ color: 0x8b261d, roughness: 0.75 });
  const sashMat = new THREE.MeshStandardMaterial({ color: 0xd4a237, roughness: 0.35, metalness: 0.6 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.95, 10), tunicMat);
  torso.position.y = 1.25;
  torso.castShadow = true;
  player.add(torso);

  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.34, 0.22, 10), sashMat);
  sash.position.y = 0.85;
  player.add(sash);

  const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.26, 0.65, 10), jongMat);
  lowerBody.position.y = 0.48;
  lowerBody.castShadow = true;
  player.add(lowerBody);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), skinMat);
  head.position.y = 1.95;
  head.castShadow = true;
  player.add(head);

  charGroup.add(player);

  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.code] = true; });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function isOnBridge(x, z) {
    const bridgeWalks = G.bridgeWalks || [];
    return bridgeWalks.some((bridge) => {
      const dx = bridge.x2 - bridge.x1;
      const dz = bridge.z2 - bridge.z1;
      const lengthSq = dx * dx + dz * dz;
      const t = ((x - bridge.x1) * dx + (z - bridge.z1) * dz) / lengthSq;
      if (t < 0 || t > 1) return false;
      const nearestX = bridge.x1 + dx * t;
      const nearestZ = bridge.z1 + dz * t;
      return Math.hypot(x - nearestX, z - nearestZ) <= bridge.width * 0.5;
    });
  }

  let walkCycle = 0;
  G.animatedObjects.push((delta) => {
    if (!G.isWalkMode) return;

    const forward = new THREE.Vector3();
    G.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();

    if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
    if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
    if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
    if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      const speed = (keys['ShiftLeft'] || keys['ShiftRight']) ? 45 : 18;
      const nextX = player.position.x + move.x * speed * delta;
      const nextZ = player.position.z + move.z * speed * delta;

      let blocked = false;
      for (const c of G.colliders) {
        if (nextX > c.minX - 0.8 && nextX < c.maxX + 0.8 &&
            nextZ > c.minZ - 0.8 && nextZ < c.maxZ + 0.8) {
          blocked = true;
          break;
        }
      }

      if (!blocked && G.isWaterAt && G.isWaterAt(nextX, nextZ, 2) &&
          !isOnBridge(nextX, nextZ)) {
        blocked = true;
      }

      if (!blocked) {
        player.position.x = nextX;
        player.position.z = nextZ;
        G.camera.position.x += move.x * speed * delta;
        G.camera.position.z += move.z * speed * delta;
        G.controls.target.set(player.position.x, GROUND_Y + 2.2, player.position.z);
      }

      player.rotation.y = Math.atan2(move.x, move.z);
      walkCycle += delta * 12;
      player.position.y = GROUND_Y + Math.abs(Math.sin(walkCycle)) * 0.14;
    } else {
      player.position.y = GROUND_Y;
    }
  });

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.75 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xefe6d5, roughness: 0.85, side: THREE.DoubleSide });

  function createJunkShip(bx, bz, rotY) {
    const ship = new THREE.Group();
    ship.position.set(bx * S, WATER_Y, bz * S);
    ship.rotation.y = rotY;
    ship.scale.setScalar(1.35);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 11.5), hullMat);
    hull.position.y = 0.8;
    hull.castShadow = true;
    ship.add(hull);

    [-2.2, 2.2].forEach((mz) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.5, 6), hullMat);
      mast.position.set(0, 5.2, mz);
      ship.add(mast);

      const sail = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 5.8), sailMat);
      sail.position.set(0, 5.8, mz);
      sail.rotation.y = Math.PI / 2;
      ship.add(sail);
    });

    charGroup.add(ship);
    return ship;
  }

  const shipCoords = [
    [250, 230, 0.2], [275, 195, 1.45], [225, 290, 0.12],
    [220, 380, 0.05], [145, 185, 1.15], [275, 45, 0.08],
    [265, -110, 0.04], [-140, 295, 1.5]
  ];

  const ships = shipCoords.map(([sx, sz, sr]) => createJunkShip(sx, sz, sr));

  let waveTime = 0;
  G.animatedObjects.push((delta) => {
    waveTime += delta * 1.8;
    ships.forEach((s, idx) => {
      s.rotation.z = Math.sin(waveTime + idx) * 0.035;
      s.position.y = WATER_Y + Math.cos(waveTime + idx * 0.7) * 0.08;
    });
  });

  return {
    group: charGroup,
    player
  };
};
