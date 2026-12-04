/**
 * ==========================================================================
 * js/riversideCommunity.js - ชุมชน บ้านเรือน และถนนริมแม่น้ำนอกเกาะกลาง
 * ==========================================================================
 */
window.AyutthayaGame = window.AyutthayaGame || { modules: {}, colliders: [], animatedObjects: [] };
window.AyutthayaGame.modules = window.AyutthayaGame.modules || {};
window.AyutthayaGame.modules.buildRiversideCommunity = function (G) {
  const { THREE } = G;
  const S = G.MAP_SCALE || 2.0;
  const GROUND_Y = G.GROUND_Y || 1.2;
  if (!Array.isArray(G.riverPaths) || typeof G.isWaterAt !== 'function' ||
      typeof G.getTerrainHeight !== 'function') {
    throw new Error('Riverside communities require river and terrain data from js/map.js.');
  }

  const group = new THREE.Group();
  group.name = 'RiversideCommunitiesAndRoads';

  const centralIsland = { minX: -186, maxX: -30, minZ: -168, maxZ: -36 };
  const centralCenter = { x: -40, z: 20 };
  const halfWorldX = (G.WORLD_W || 860 * S) / (2 * S);
  const halfWorldZ = (G.WORLD_D || 680 * S) / (2 * S);
  G.noNatureZones = G.noNatureZones || [];
  const occupiedSites = [];

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x80502f, roughness: 0.86 });
  const lightWoodMat = new THREE.MeshStandardMaterial({ color: 0xb07a4d, roughness: 0.82 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.9 });
  const roofMats = [
    new THREE.MeshStandardMaterial({ color: 0x98472d, roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ color: 0xa95a35, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x76513a, roughness: 0.88 })
  ];
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x77664c, roughness: 0.96 });
  const laneMat = new THREE.MeshStandardMaterial({ color: 0x9a8060, roughness: 0.94 });
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0x9a805d, roughness: 0.92 });
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x735033, roughness: 0.88 });

  const housePostGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.5, 7);
  const houseFootingGeo = new THREE.BoxGeometry(0.46, 0.2, 0.46);
  const houseFloorGeo = new THREE.BoxGeometry(6.8, 0.32, 8.0);
  const houseCabinGeo = new THREE.BoxGeometry(6.1, 2.65, 7.1);
  const houseDoorGeo = new THREE.BoxGeometry(1.05, 1.8, 0.14);
  const houseWindowGeo = new THREE.BoxGeometry(0.16, 0.9, 1.1);
  const houseRoofGeo = new THREE.BoxGeometry(4.85, 0.26, 9.4);
  const houseRidgeGeo = new THREE.BoxGeometry(0.3, 0.22, 8.6);
  const porchGeo = new THREE.BoxGeometry(5.8, 0.26, 2.0);
  const stepGeo = new THREE.BoxGeometry(1.45, 0.18, 0.46);
  const HOUSE_WIDTH = 6.1;
  const HOUSE_DEPTH = 7.1;
  const HOUSE_STILT_HEIGHT = 1.5;
  const HOUSE_FLOOR_Y = 1.66;
  const HOUSE_WALL_HEIGHT = 2.65;
  const ROOF_EAVE_Y = HOUSE_FLOOR_Y + HOUSE_WALL_HEIGHT + 0.16;
  const ROOF_RISE = 1.35;
  const ROOF_SLOPE = Math.atan2(ROOF_RISE, 4.85 / 2);

  function isInsideCentralIsland(point) {
    return point.x >= centralIsland.minX && point.x <= centralIsland.maxX &&
      point.z >= centralIsland.minZ && point.z <= centralIsland.maxZ;
  }

  function isDryBuildingSite(point, radiusWorld) {
    const radiusBase = radiusWorld / S;
    if (point.x - radiusBase < -halfWorldX || point.x + radiusBase > halfWorldX ||
        point.z - radiusBase < -halfWorldZ || point.z + radiusBase > halfWorldZ) return false;
    if (isInsideCentralIsland(point)) return false;
    if (G.isNearCityWall && G.isNearCityWall(point.x * S, point.z * S, radiusWorld + 2)) return false;
    return !G.isWaterAt(point.x * S, point.z * S, 4);
  }

  function findDryBuildingSite(point, outward, radiusWorld) {
    for (let attempt = 0; attempt <= 8; attempt++) {
      const offset = attempt * 1.5;
      const candidate = {
        x: point.x + outward.x * offset,
        z: point.z + outward.z * offset
      };
      if (isDryBuildingSite(candidate, radiusWorld)) return candidate;
    }
    return null;
  }

  function isSiteAvailable(point, radiusWorld, clearanceWorld = 2) {
    const radiusBase = radiusWorld / S;
    const clearanceBase = clearanceWorld / S;
    return occupiedSites.every((site) =>
      Math.hypot(point.x - site.x, point.z - site.z) >= radiusBase + site.radius + clearanceBase
    );
  }

  function reserveSite(point, radiusWorld) {
    occupiedSites.push({
      x: point.x,
      z: point.z,
      radius: radiusWorld / S
    });
  }

  function terrainHeight(point) {
    return G.getTerrainHeight(point.x * S, point.z * S);
  }

  function pointOnBank(start, tangent, outward, t, offset) {
    return {
      x: start.x + tangent.x * t + outward.x * offset,
      z: start.z + tangent.z * t + outward.z * offset
    };
  }

  function protectPoint(point, radiusWorld) {
    const padding = radiusWorld + 5;
    const x = point.x * S;
    const z = point.z * S;
    G.noNatureZones.push({
      minX: x - padding,
      maxX: x + padding,
      minZ: z - padding,
      maxZ: z + padding
    });
  }

  function addRoadSegment(start, end, width, material, name) {
    const startX = start.x * S;
    const startZ = start.z * S;
    const endX = end.x * S;
    const endZ = end.z * S;
    const dx = endX - startX;
    const dz = endZ - startZ;
    const length = Math.hypot(dx, dz);
    if (length < 0.2) return;

    const sideX = -dz / length;
    const sideZ = dx / length;
    for (let along = 0; along <= 10; along++) {
      for (let across = -2; across <= 2; across++) {
        const distance = width * across / (4 * S);
        const point = {
          x: start.x + dx * along / 10 + sideX * distance,
          z: start.z + dz * along / 10 + sideZ * distance
        };
        if (isInsideCentralIsland(point) || G.isWaterAt(point.x * S, point.z * S, 2) ||
            (G.isNearCityWall && G.isNearCityWall(point.x * S, point.z * S, width * 0.5))) return;
      }
    }

    const startY = terrainHeight(start);
    const endY = terrainHeight(end);
    const roadGroup = new THREE.Group();
    roadGroup.name = name;
    roadGroup.position.set((startX + endX) * 0.5, (startY + endY) * 0.5 + 0.08, (startZ + endZ) * 0.5);
    roadGroup.rotation.y = Math.atan2(dx, dz);

    const road = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, length + 0.2), material);
    road.rotation.x = -Math.atan2(endY - startY, length);
    road.receiveShadow = true;
    roadGroup.add(road);
    group.add(roadGroup);

    const padding = width * 0.5 + 5;
    G.noNatureZones.push({
      minX: Math.min(startX, endX) - padding,
      maxX: Math.max(startX, endX) + padding,
      minZ: Math.min(startZ, endZ) - padding,
      maxZ: Math.max(startZ, endZ) + padding
    });
  }

  function createHouse(point, outward, scale, name, roofMat) {
    const house = new THREE.Group();
    house.name = name;
    house.position.set(point.x * S, terrainHeight(point), point.z * S);
    house.rotation.y = Math.atan2(-outward.x, -outward.z);
    house.scale.setScalar(scale);

    const postPositions = [
      [-HOUSE_WIDTH * 0.4, -HOUSE_DEPTH * 0.4],
      [ HOUSE_WIDTH * 0.4, -HOUSE_DEPTH * 0.4],
      [-HOUSE_WIDTH * 0.4,  HOUSE_DEPTH * 0.4],
      [ HOUSE_WIDTH * 0.4,  HOUSE_DEPTH * 0.4]
    ];
    postPositions.forEach(([x, z]) => {
      const footing = new THREE.Mesh(houseFootingGeo, lightWoodMat);
      footing.position.set(x, 0.1, z);
      footing.receiveShadow = true;
      house.add(footing);

      const post = new THREE.Mesh(housePostGeo, darkWoodMat);
      post.position.set(x, HOUSE_STILT_HEIGHT * 0.5, z);
      post.castShadow = true;
      house.add(post);
    });

    const floor = new THREE.Mesh(houseFloorGeo, lightWoodMat);
    floor.position.y = HOUSE_FLOOR_Y;
    floor.receiveShadow = true;
    floor.castShadow = true;
    house.add(floor);

    const cabin = new THREE.Mesh(houseCabinGeo, woodMat);
    cabin.position.y = HOUSE_FLOOR_Y + 0.16 + HOUSE_WALL_HEIGHT * 0.5;
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    house.add(cabin);

    const door = new THREE.Mesh(houseDoorGeo, darkWoodMat);
    door.position.set(0, HOUSE_FLOOR_Y + 0.16 + 0.92, HOUSE_DEPTH * 0.5 + 0.08);
    house.add(door);

    [-1, 1].forEach((side) => {
      const window = new THREE.Mesh(houseWindowGeo, lightWoodMat);
      window.position.set(side * (HOUSE_WIDTH * 0.5 + 0.06), HOUSE_FLOOR_Y + 0.16 + 1.45, 0);
      house.add(window);
    });

    [-1, 1].forEach((side) => {
      const roof = new THREE.Mesh(houseRoofGeo, roofMat);
      roof.position.set(side * 1.2, ROOF_EAVE_Y + ROOF_RISE * 0.5, 0);
      roof.rotation.z = side < 0 ? ROOF_SLOPE : -ROOF_SLOPE;
      roof.castShadow = true;
      house.add(roof);
    });
    const ridge = new THREE.Mesh(houseRidgeGeo, darkWoodMat);
    ridge.position.y = ROOF_EAVE_Y + ROOF_RISE;
    house.add(ridge);

    const porch = new THREE.Mesh(porchGeo, lightWoodMat);
    porch.position.set(0, HOUSE_FLOOR_Y - 0.02, HOUSE_DEPTH * 0.5 + 1.0);
    porch.receiveShadow = true;
    house.add(porch);

    for (let step = 0; step < 3; step++) {
      const stair = new THREE.Mesh(stepGeo, woodMat);
      stair.position.set(
        0,
        0.25 + step * 0.38,
        HOUSE_DEPTH * 0.5 + 2.35 + (2 - step) * 0.46
      );
      house.add(stair);
    }

    group.add(house);

    const colliderRadius = 7.5 * scale;
    G.colliders.push({
      minX: house.position.x - colliderRadius,
      maxX: house.position.x + colliderRadius,
      minZ: house.position.z - colliderRadius,
      maxZ: house.position.z + colliderRadius
    });
    protectPoint(point, colliderRadius);
  }

  function createMeetingHall(point, outward, name) {
    const hall = new THREE.Group();
    hall.name = name;
    hall.position.set(point.x * S, terrainHeight(point), point.z * S);
    hall.rotation.y = Math.atan2(-outward.x, -outward.z);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.34, 9.5), lightWoodMat);
    floor.position.y = 0.72;
    floor.receiveShadow = true;
    hall.add(floor);

    [-4.3, 0, 4.3].forEach((x) => {
      [-3.6, 3.6].forEach((z) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 8), darkWoodMat);
        post.position.set(x, 2.15, z);
        post.castShadow = true;
        hall.add(post);
      });
    });

    const roofWidth = 6.3;
    const roofRise = 1.55;
    const roofSlope = Math.atan2(roofRise, roofWidth * 0.5);
    [-1, 1].forEach((side) => {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(roofWidth, 0.3, 11.2), roofMats[0]);
      roof.position.set(side * roofWidth * 0.25, 3.85 + roofRise * 0.5, 0);
      roof.rotation.z = side < 0 ? roofSlope : -roofSlope;
      roof.castShadow = true;
      hall.add(roof);
    });

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 10.2), darkWoodMat);
    ridge.position.y = 3.85 + roofRise;
    hall.add(ridge);
    group.add(hall);

    const colliderRadius = 7;
    G.colliders.push({
      minX: hall.position.x - colliderRadius,
      maxX: hall.position.x + colliderRadius,
      minZ: hall.position.z - colliderRadius,
      maxZ: hall.position.z + colliderRadius
    });
    protectPoint(point, colliderRadius);
  }

  function createPier(start, end, outward, name) {
    const startX = start.x * S;
    const startZ = start.z * S;
    const endX = end.x * S;
    const endZ = end.z * S;
    const dx = endX - startX;
    const dz = endZ - startZ;
    const length = Math.hypot(dx, dz);
    const deckY = terrainHeight(start) + 0.04;
    const pier = new THREE.Group();
    pier.name = name;
    pier.position.set((startX + endX) * 0.5, deckY, (startZ + endZ) * 0.5);
    pier.rotation.y = Math.atan2(-outward.x, -outward.z);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, length), pierMat);
    deck.position.y = -0.02;
    deck.receiveShadow = true;
    deck.castShadow = true;
    pier.add(deck);

    const landing = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 4.2), lightWoodMat);
    landing.position.set(0, -0.02, length * 0.5 - 2.1);
    landing.receiveShadow = true;
    landing.castShadow = true;
    pier.add(landing);

    const postHeight = Math.max(1.2, deckY - (G.WATER_Y || -1.6));
    [-length * 0.3, 0, length * 0.3].forEach((z) => {
      [-0.75, 0.75].forEach((x) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, postHeight, 6), darkWoodMat);
        post.position.set(x, -postHeight * 0.5, z);
        post.castShadow = true;
        pier.add(post);
      });
    });
    group.add(pier);

    const padding = 6;
    G.noNatureZones.push({
      minX: Math.min(startX, endX) - padding,
      maxX: Math.max(startX, endX) + padding,
      minZ: Math.min(startZ, endZ) - padding,
      maxZ: Math.max(startZ, endZ) + padding
    });
  }

  let houseCount = 0;
  let communityCount = 0;
  let settlementIndex = 0;

  function createSettlement(river, riverIndex, segmentIndex, start, end, outward, bankIndex) {
    const tangent = { x: end.x - start.x, z: end.z - start.z };
    const segmentLength = Math.hypot(tangent.x, tangent.z);
    if (segmentLength < 28) return;
    tangent.x /= segmentLength;
    tangent.z /= segmentLength;

    const settlementName = `river-${riverIndex}-segment-${segmentIndex}-bank-${bankIndex}`;
    const roadOffset = river.width + 20 + Math.random() * 7;
    const roadFractions = [0.02, 0.22, 0.42, 0.62, 0.82, 0.98];
    const roadNodes = roadFractions.map((fraction, index) => {
      const t = index === 0 || index === roadFractions.length - 1
        ? fraction
        : fraction + (Math.random() - 0.5) * 0.1;
      const offset = roadOffset + (Math.random() - 0.5) * 12;
      return {
        t,
        offset,
        point: pointOnBank(start, tangent, outward, segmentLength * t, offset)
      };
    }).sort((a, b) => a.t - b.t);

    for (let i = 1; i < roadNodes.length; i++) {
      addRoadSegment(
        roadNodes[i - 1].point,
        roadNodes[i].point,
        4.6 + Math.random() * 1.2,
        roadMat,
        `${settlementName}-road-${i}`
      );
    }

    function roadPositionAt(t) {
      let nextIndex = 1;
      while (nextIndex < roadNodes.length - 1 && roadNodes[nextIndex].t < t) nextIndex++;
      const from = roadNodes[nextIndex - 1];
      const to = roadNodes[nextIndex];
      const fraction = Math.max(0, Math.min(1, (t - from.t) / (to.t - from.t)));
      const roadT = from.t + (to.t - from.t) * fraction;
      const offset = from.offset + (to.offset - from.offset) * fraction;
      return {
        point: pointOnBank(start, tangent, outward, segmentLength * roadT, offset),
        offset
      };
    }

    let housesInSettlement = 0;
    const hubT = 0.35 + Math.random() * 0.3;
    const hubPoint = findDryBuildingSite(
      pointOnBank(start, tangent, outward, segmentLength * hubT, river.width + 31),
      outward,
      9
    );
    const hasHall = hubPoint && isSiteAvailable(hubPoint, 9, 3) &&
      (Math.random() < 0.34 || (riverIndex >= 3 && Math.random() < 0.4));

    let distanceAlongBank = 8 + Math.random() * 9;
    let houseIndex = 0;
    while (distanceAlongBank < segmentLength - 8) {
      const clusterCenter = distanceAlongBank + (Math.random() - 0.5) * 8;
      const clusterSize = 2 + Math.floor(Math.random() * 3);

      for (let i = 0; i < clusterSize; i++) {
        const jitteredDistance = Math.max(
          4,
          Math.min(segmentLength - 4, clusterCenter + (Math.random() - 0.5) * 18)
        );
        const rowOffsets = [river.width + 12 + Math.random() * 7];
        if (Math.random() < 0.5) rowOffsets.push(river.width + 31 + Math.random() * 11);

        rowOffsets.forEach((offset) => {
          const plannedPoint = pointOnBank(start, tangent, outward, jitteredDistance, offset);
          const scale = 0.82 + Math.random() * 0.34;
          const radius = 7.5 * scale;
          const housePoint = findDryBuildingSite(plannedPoint, outward, radius);
          if (!housePoint || !isSiteAvailable(housePoint, radius)) return;
          if (hasHall && Math.hypot(housePoint.x - hubPoint.x, housePoint.z - hubPoint.z) <
              (radius + 11) / S) return;

          const houseName = `${settlementName}-house-${houseIndex++}`;
          const roofMat = roofMats[Math.floor(Math.random() * roofMats.length)];
          createHouse(housePoint, outward, scale, houseName, roofMat);
          reserveSite(housePoint, radius);
          protectPoint(housePoint, radius);
          houseCount++;
          housesInSettlement++;

          const roadPosition = roadPositionAt(jitteredDistance / segmentLength);
          const towardRoad = offset <= roadPosition.offset ? 1 : -1;
          const laneStart = {
            x: housePoint.x + outward.x * towardRoad * (HOUSE_DEPTH * scale * 0.5 + 0.8) / S,
            z: housePoint.z + outward.z * towardRoad * (HOUSE_DEPTH * scale * 0.5 + 0.8) / S
          };
          addRoadSegment(
            laneStart,
            roadPosition.point,
            1.8 + Math.random() * 0.8,
            laneMat,
            `${houseName}-lane`
          );
        });
      }

      distanceAlongBank += 30 + Math.random() * 22;
    }

    if (housesInSettlement === 0) return;
    communityCount++;

    if (hasHall) {
      reserveSite(hubPoint, 9);
      const hallRotation = Math.atan2(-outward.x, -outward.z);
      const square = new THREE.Mesh(new THREE.BoxGeometry(15, 0.16, 13), plazaMat);
      square.position.set(hubPoint.x * S, terrainHeight(hubPoint) + 0.08, hubPoint.z * S);
      square.rotation.y = hallRotation;
      square.receiveShadow = true;
      group.add(square);
      createMeetingHall(hubPoint, outward, `${settlementName}-meeting-hall`);

      const hallRoad = pointOnBank(start, tangent, outward, segmentLength * hubT, roadOffset);
      addRoadSegment(hallRoad, hubPoint, 3.0, laneMat, `${settlementName}-hall-connector`);
    }

    const dockCount = 1 + (Math.random() < 0.45 ? 1 : 0);
    for (let i = 0; i < dockCount; i++) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const dockT = 0.14 + Math.random() * 0.72;
        const landEnd = pointOnBank(start, tangent, outward, segmentLength * dockT, river.width + 10);
        if (!isSiteAvailable(landEnd, 3, 1)) continue;
        if (G.isNearCityWall && G.isNearCityWall(landEnd.x * S, landEnd.z * S, 2)) continue;
        const waterEnd = pointOnBank(start, tangent, outward, segmentLength * dockT, river.width - 4);
        createPier(landEnd, waterEnd, outward, `${settlementName}-pier-${i + 1}`);
        break;
      }
    }

    settlementIndex++;
  }

  G.riverPaths.forEach((river, riverIndex) => {
    for (let segmentIndex = 0; segmentIndex < river.pts.length - 1; segmentIndex++) {
      const startPair = river.pts[segmentIndex];
      const endPair = river.pts[segmentIndex + 1];
      const start = { x: startPair[0], z: startPair[1] };
      const end = { x: endPair[0], z: endPair[1] };
      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const segmentLength = Math.hypot(dx, dz);
      if (segmentLength < 28) continue;

      const tangent = { x: dx / segmentLength, z: dz / segmentLength };
      const candidateNormals = [
        { x: -tangent.z, z: tangent.x },
        { x: tangent.z, z: -tangent.x }
      ];
      const midpoint = { x: (start.x + end.x) * 0.5, z: (start.z + end.z) * 0.5 };
      const awayFromIsland = { x: midpoint.x - centralCenter.x, z: midpoint.z - centralCenter.z };
      const outward = candidateNormals[0].x * awayFromIsland.x +
        candidateNormals[0].z * awayFromIsland.z >
        candidateNormals[1].x * awayFromIsland.x + candidateNormals[1].z * awayFromIsland.z
        ? candidateNormals[0]
        : candidateNormals[1];

      createSettlement(river, riverIndex, segmentIndex, start, end, outward, 0);
      if (riverIndex >= 3) {
        createSettlement(river, riverIndex, segmentIndex, start, end, {
          x: -outward.x,
          z: -outward.z
        }, 1);
      }
    }
  });

  group.userData.communityCount = communityCount;
  group.userData.houseCount = houseCount;
  group.userData.settlementCount = settlementIndex;
  return { group, communityCount, houseCount, settlementCount: settlementIndex };
};
