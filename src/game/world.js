import * as THREE from 'three';

const makeMat = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const shadowed = (mesh, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; return mesh; };

function disposeTree(root) {
  root.traverse((object) => {
    object.geometry?.dispose();
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
    else object.material?.dispose();
  });
}

function roundedFootprint(width, length, radius = 0.6) {
  const shape = new THREE.Shape();
  const r = Math.min(radius, width * 0.16, length * 0.16);
  const x = width / 2;
  const y = length / 2;
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  return shape;
}

function createIslandNode(platform, color) {
  const baseY = platform.y ?? 0;
  const islandGroup = new THREE.Group();
  islandGroup.position.set(platform.x, baseY, platform.z);

  const footprint = roundedFootprint(platform.width, platform.length);
  const under = new THREE.ExtrudeGeometry(footprint, {
    depth: 0.76, bevelEnabled: true, bevelSegments: 3, steps: 1,
    bevelSize: 0.16, bevelThickness: 0.12, curveSegments: 6,
  });
  under.rotateX(Math.PI / 2);
  const underColor = platform.crumble ? 0x8b7158 : platform.move ? 0x457c82 : 0x5e8170;
  const base = shadowed(new THREE.Mesh(under, makeMat(underColor)));
  islandGroup.add(base);

  const surfaceColor = new THREE.Color(color);
  if (platform.crumble) surfaceColor.lerp(new THREE.Color(0xe5b268), 0.45);
  else if (platform.move) surfaceColor.lerp(new THREE.Color(0x7be0d6), 0.25);

  const top = new THREE.ShapeGeometry(footprint, 8);
  top.rotateX(-Math.PI / 2);
  const surfaceMaterial = makeMat(surfaceColor, 0.94);
  const surface = shadowed(new THREE.Mesh(top, surfaceMaterial), false);
  surface.position.y = 0.012;
  islandGroup.add(surface);

  if (platform.move) {
    const markerMat = makeMat(0xffe17d, 0.5);
    for (const side of [-1, 1]) {
      const pip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, platform.length * 0.45), markerMat);
      pip.position.set(side * (platform.width / 2 - 0.35), 0.04, 0);
      islandGroup.add(pip);
    }
  }

  const stone = shadowed(new THREE.Mesh(
    new THREE.DodecahedronGeometry(Math.min(platform.width, platform.length) * 0.28, 0),
    makeMat(0x728d80),
  ));
  stone.position.set(0, -7, -0.4);
  stone.scale.set(1.35, 1.7, 0.9);
  islandGroup.add(stone);

  for (let i = 0; i < 3; i += 1) {
    const rock = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 - i * 0.12, 0), makeMat(i % 2 ? 0x7e9987 : 0x6d897c)));
    rock.position.set(Math.sin(i * 2.1) * 2.1, -3.3 - (i % 2) * 0.9, -1 + Math.cos(i * 1.7) * 1.6);
    rock.scale.set(1.2, 1.8, 1.1);
    islandGroup.add(rock);
  }

  return {
    ...platform,
    baseX: platform.x,
    baseY,
    baseZ: platform.z,
    currentX: platform.x,
    currentY: baseY,
    currentZ: platform.z,
    dx: 0,
    dy: 0,
    dz: 0,
    state: 'solid',
    timer: 0,
    group: islandGroup,
    surfaceMaterial,
    baseSurfaceColor: surfaceColor.clone(),
  };
}

function isPointInPlatform(platform, x, z, margin = 0.08) {
  const halfW = platform.width / 2 - margin;
  const halfL = platform.length / 2 - margin;
  const r = Math.min(0.6, platform.width * 0.16, platform.length * 0.16);
  const ax = Math.abs(x - platform.currentX);
  const az = Math.abs(z - platform.currentZ);
  if (ax > halfW || az > halfL) return false;
  const innerW = Math.max(0, halfW - r);
  const innerL = Math.max(0, halfL - r);
  if (ax <= innerW || az <= innerL) return true;
  const cx = ax - innerW;
  const cz = az - innerL;
  return cx * cx + cz * cz <= r * r;
}

function groundInfoAt(platforms, x, z, maxY = Infinity) {
  let best = null;
  for (const platform of platforms) {
    if (platform.state === 'fallen') continue;
    const surfaceY = platform.currentY;
    if (surfaceY <= maxY && isPointInPlatform(platform, x, z)) {
      if (!best || surfaceY > best.y) best = { y: surfaceY, platform };
    }
  }
  return best;
}

function nearestPlatformHeight(platforms, x, z) {
  let bestDist = Infinity;
  let bestY = 0;
  for (const platform of platforms) {
    const dx = Math.max(0, Math.abs(x - platform.currentX) - platform.width / 2);
    const dz = Math.max(0, Math.abs(z - platform.currentZ) - platform.length / 2);
    const dist = Math.hypot(dx, dz);
    if (dist < bestDist) {
      bestDist = dist;
      bestY = platform.currentY;
    }
  }
  return bestY;
}

function terrainProfile(level, x, z) {
  const ridge = Math.max(0, 1 - Math.abs(Math.abs(x) - 36) / 23);
  const wave = Math.sin(z * 0.045 + x * 0.035) * 0.45 + Math.cos(z * 0.08 - x * 0.04) * 0.3;
  const elevation = ridge * (5 + (wave + 1) * 6.5) + Math.max(0, 2.5 * Math.sin(x * 0.07 + z * 0.035));
  return { ridge, elevation };
}

function addLandscape(group, level) {
  const centerZ = (level.start.z + level.finishZ) / 2;
  const geometry = new THREE.PlaneGeometry(500, 500, 88, 88);
  const positions = geometry.attributes.position;
  const colors = [];
  const low = new THREE.Color(level.colors.land);
  const high = new THREE.Color(level.colors.farMountain);
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const z = -positions.getY(i) + centerZ;
    const { ridge, elevation } = terrainProfile(level, x, z);
    positions.setZ(i, elevation);
    const blend = THREE.MathUtils.clamp(ridge * 0.48 + (elevation / 30) * 0.3, 0, 0.62);
    const color = low.clone().lerp(high, blend);
    if (level.colors.snow && blend > 0.54) color.lerp(new THREE.Color(level.colors.snow), (blend - 0.54) * 4);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  positions.needsUpdate = true;
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
  ground.position.set(0, -17, centerZ);
  ground.receiveShadow = true;
  group.add(ground);

  for (let index = 0; index < 6; index += 1) {
    const z = level.start.z - 20 - index * ((level.start.z - level.finishZ - 18) / 5);
    for (const side of [-1, 1]) {
      const radius = 12 + ((index + (side > 0 ? 1 : 0)) % 3) * 2.5;
      const height = 29 + (index % 3) * 5;
      const peakColor = index % 2 ? level.colors.mountain : level.colors.farMountain;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 8, 2), makeMat(peakColor, 1));
      peak.position.set(side * (25 + (index % 2) * 2), -13, z);
      peak.rotation.z = side * (0.025 + (index % 3) * 0.018);
      peak.castShadow = true;
      group.add(peak);
      if (level.colors.snow) {
        const capHeight = 9;
        const snow = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.43, capHeight, 8, 1), makeMat(level.colors.snow, 0.95));
        snow.position.set(peak.position.x, -13 + height / 2 - capHeight / 2 + 0.4, z);
        group.add(snow);
      }
    }
  }
}

function addTree(group, x, z, height, tint, groundY = 0) {
  const tree = new THREE.Group();
  tree.position.set(x, groundY, z);
  const trunk = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, height, 9), makeMat(0x825d43)));
  trunk.position.y = height / 2;
  tree.add(trunk);
  for (let tier = 0; tier < 3; tier += 1) {
    const foliage = shadowed(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), makeMat(tier % 2 ? tint : 0x4caa79)));
    const scale = 1.1 - tier * 0.18;
    foliage.scale.set(scale, 0.9, scale);
    foliage.position.set(tier === 1 ? 0.18 : 0, height * 0.68 + tier * 0.53, 0);
    tree.add(foliage);
  }
  group.add(tree);
  return tree;
}

function addCloud(group, x, y, z, scale = 1) {
  const cloud = new THREE.Group();
  const material = makeMat(0xf5ffff, 1);
  const puffs = [
    [0, 0, 0, 1.4], [-1.05, -0.08, 0.05, 1], [0.95, 0.08, -0.08, 1.05],
    [-0.3, 0.46, 0.06, 1.05], [0.46, 0.42, 0.12, 0.88],
  ];
  puffs.forEach(([px, py, pz, radius]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius, 15, 12), material);
    puff.position.set(px, py, pz);
    puff.scale.y = 0.7;
    cloud.add(puff);
  });
  cloud.position.set(x, y, z);
  cloud.scale.setScalar(scale);
  group.add(cloud);
  return cloud;
}

function makeHurdle(scene, item, baseY = 0) {
  const group = new THREE.Group();
  const wood = makeMat(0x956d4d);
  const beam = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.28, item.width, 12), wood));
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 0.55;
  group.add(beam);
  for (const side of [-1, 1]) {
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 10), makeMat(0xb98457)));
    post.position.set(side * item.width * 0.45, 0.25, 0);
    group.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), makeMat(0xd9ad72));
    cap.position.set(side * item.width * 0.45, 0.62, 0);
    group.add(cap);
  }
  group.position.set(item.x, baseY, item.z);
  scene.add(group);
  return { ...item, y: baseY, mesh: group };
}

function makeSpinner(scene, item, baseY = 0) {
  const pivot = new THREE.Group();
  pivot.position.set(item.x, baseY + 0.57, item.z);
  const bar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, item.width, 12), makeMat(0xf0a44c)));
  bar.rotation.z = Math.PI / 2;
  pivot.add(bar);
  const softPads = [-1, 1].map((side) => {
    const pad = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), makeMat(0xffd274)));
    pad.position.x = side * item.width * 0.47;
    pivot.add(pad);
    return pad;
  });
  const hub = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 14), makeMat(0x188c82)));
  pivot.add(hub);
  scene.add(pivot);
  return { ...item, y: baseY, pivot, softPads };
}

function makeBouncePad(scene, item, baseY = 0) {
  const group = new THREE.Group();
  const radius = item.radius ?? 1.1;
  const rim = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.12, 0.16, 20), makeMat(0x1b7c75, 0.4)));
  rim.position.y = 0.08;
  group.add(rim);
  const spring = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: 0xffd15c, emissive: 0x6b4700, emissiveIntensity: 0.45, roughness: 0.35 }),
  );
  spring.position.y = 0.19;
  group.add(spring);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfff3b8 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.28;
  group.add(ring);
  group.position.set(item.x, baseY, item.z);
  scene.add(group);
  return {
    ...item,
    y: baseY,
    radius,
    power: item.power ?? 13.2,
    group,
    spring,
    ring,
    bounceAnim: 0,
  };
}

function makeLaserGate(scene, item, baseY = 0) {
  const group = new THREE.Group();
  const postMat = makeMat(0x56677f, 0.42);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xff4f78 });
  for (const side of [-1, 1]) {
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 12), postMat));
    post.position.set(side * (item.width / 2), 1.2, 0);
    group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, item.width, 10), beamMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 1.25;
  group.add(beam);
  group.position.set(item.x, baseY, item.z);
  scene.add(group);
  return { ...item, y: baseY, mesh: group, beam, active: true };
}

function makeMovingSaw(scene, item, baseY = 0) {
  const group = new THREE.Group();
  const bladeMat = makeMat(0xdde9f1, 0.32);
  bladeMat.metalness = 0.55;
  const blade = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(item.radius ?? 0.72, item.radius ?? 0.72, 0.16, 20), bladeMat));
  blade.rotation.x = Math.PI / 2;
  for (let tooth = 0; tooth < 12; tooth += 1) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 5), bladeMat);
    const angle = (tooth / 12) * Math.PI * 2;
    spike.position.set(Math.cos(angle) * (item.radius ?? 0.72), Math.sin(angle) * (item.radius ?? 0.72), 0);
    spike.rotation.z = angle - Math.PI / 2;
    group.add(spike);
  }
  group.add(blade);
  group.position.set(item.x, baseY + (item.radius ?? 0.72), item.z);
  scene.add(group);
  return { ...item, y: baseY, baseX: item.x, mesh: group, blade };
}

function makeSwingHammer(scene, item, baseY = 0) {
  const pivot = new THREE.Group();
  pivot.position.set(item.x, baseY + (item.height ?? 4), item.z);
  const chain = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, item.height ?? 4, 8), makeMat(0x5f6f77)));
  chain.position.y = -(item.height ?? 4) / 2;
  pivot.add(chain);
  const head = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(item.radius ?? 0.65, 1), makeMat(0xff7a4f)));
  head.position.y = -(item.height ?? 4);
  pivot.add(head);
  scene.add(pivot);
  return { ...item, y: baseY, pivot, head, baseHeight: item.height ?? 4 };
}

function makeLavaPatch(scene, item, baseY = 0) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0xff6534,
    emissive: 0xb82712,
    emissiveIntensity: 0.9,
    roughness: 0.28,
  });
  const lava = new THREE.Mesh(new THREE.CylinderGeometry(item.radius ?? 1.25, item.radius ?? 1.25, 0.12, 24), material);
  lava.position.y = 0.06;
  group.add(lava);
  group.position.set(item.x, baseY + 0.02, item.z);
  scene.add(group);
  return { ...item, y: baseY, radius: item.radius ?? 1.25, mesh: group, material };
}

function makeMeteor(worldGroup, item, baseY, fallTime) {
  const group = new THREE.Group();
  const warningMaterial = new THREE.MeshBasicMaterial({ color: 0xff5d3d, transparent: true, opacity: 0.72 });
  const warning = new THREE.Mesh(new THREE.TorusGeometry(item.radius + 0.5, 0.08, 8, 28), warningMaterial);
  warning.rotation.x = Math.PI / 2;
  warning.position.y = 0.12;
  group.add(warning);

  const meteorMaterial = new THREE.MeshStandardMaterial({
    color: 0xff783d,
    emissive: 0xb52d14,
    emissiveIntensity: 1.1,
    roughness: 0.38,
  });
  const meteor = shadowed(new THREE.Mesh(new THREE.IcosahedronGeometry(item.radius, 1), meteorMaterial));
  meteor.position.y = 14;
  group.add(meteor);
  group.position.set(item.x, baseY, item.z);
  worldGroup.add(group);
  return {
    ...item,
    type: 'meteor',
    y: baseY,
    mesh: group,
    meteor,
    warning,
    warningMaterial,
    meteorMaterial,
    fallTime,
    impact: false,
  };
}

function makeAvalanche(worldGroup, level, speed, platforms) {
  const group = new THREE.Group();
  const snow = makeMat(0xdff7ff, 0.72);
  const ice = makeMat(0x87d9ee, 0.45);
  const boulders = [-3.2, -1.6, 0, 1.6, 3.2].map((x, index) => {
    const radius = index === 2 ? 1.65 : 1.25;
    const ball = shadowed(new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), index % 2 ? ice : snow));
    ball.position.set(x, radius * 0.82, 0);
    ball.scale.set(1.25, 1.08, 0.9);
    group.add(ball);
    return ball;
  });
  for (let index = 0; index < 4; index += 1) {
    const powder = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 1), snow);
    powder.position.set((index - 1.5) * 1.35, 0.62, 1.3 + (index % 2) * 0.45);
    group.add(powder);
  }
  const z = level.start.z + 28;
  const y = groundInfoAt(platforms, 0, z)?.y ?? nearestPlatformHeight(platforms, 0, z);
  group.position.set(0, y, z);
  worldGroup.add(group);
  return { group, boulders, speed, z, active: true };
}

function closestPointOnSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSq = dx * dx + dz * dz || 1;
  const t = THREE.MathUtils.clamp(((px - ax) * dx + (pz - az) * dz) / lengthSq, 0, 1);
  const cx = ax + dx * t;
  const cz = az + dz * t;
  return { cx, cz, dist: Math.hypot(px - cx, pz - cz) };
}

export function createWorld(scene, level) {
  const group = new THREE.Group();
  group.name = `Pulau ${level.id}`;
  scene.add(group);
  const trackColor = level.colors.track;

  const platforms = level.platforms.map((platform, index) => {
    const color = index % 3 === 1 ? new THREE.Color(trackColor).multiplyScalar(0.94) : trackColor;
    const node = createIslandNode(platform, color);
    group.add(node.group);
    return node;
  });

  addLandscape(group, level);

  const trees = [];
  level.platforms.forEach((platform, index) => {
    const start = platform.z - platform.length / 2 + 5;
    const end = platform.z + platform.length / 2 - 5;
    for (let z = start; z <= end; z += 11) {
      const leftX = platform.x - platform.width / 2 - 2.2;
      const leftY = -17 + terrainProfile(level, leftX, z).elevation;
      trees.push({ mesh: addTree(group, leftX, z, 3.5 + (index % 3) * 0.35, 0x67bb76, leftY), phase: index + z * 0.1 });
      if (index % 2 === 0) {
        const rightX = platform.x + platform.width / 2 + 2.4;
        const rightZ = z - 3;
        const rightY = -17 + terrainProfile(level, rightX, rightZ).elevation;
        trees.push({ mesh: addTree(group, rightX, rightZ, 2.9 + (index % 2) * 0.5, 0x72c281, rightY), phase: index + rightZ * 0.12 });
      }
    }
  });

  const clouds = [];
  for (let i = 0; i < 15; i += 1) {
    const x = (i % 2 ? -1 : 1) * (11 + (i % 4) * 2);
    const y = 4 + (i % 3) * 1.3;
    const z = 9 - i * 14;
    clouds.push({ mesh: addCloud(group, x, y, z, 0.85 + (i % 3) * 0.2), baseX: x, baseY: y, phase: i * 0.9 });
  }

  const checkpointMarkers = level.checkpoints.map((checkpoint) => {
    const cpY = checkpoint.y ?? groundInfoAt(platforms, checkpoint.x, checkpoint.z)?.y ?? 0;
    const marker = new THREE.Group();
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x6ad7bb, roughness: 0.42, emissive: 0x114d43, emissiveIntensity: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 10, 32), ringMat);
    ring.position.set(checkpoint.x, cpY + 1.45, checkpoint.z);
    marker.add(ring);
    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.35, 10), makeMat(0x8b6546));
    leftPost.position.set(checkpoint.x - 1.18, cpY + 0.62, checkpoint.z);
    const rightPost = leftPost.clone();
    rightPost.position.x = checkpoint.x + 1.18;
    marker.add(leftPost, rightPost);
    group.add(marker);
    return { ring, material: ringMat, baseY: cpY + 1.45, active: false };
  });

  const finishY = groundInfoAt(platforms, 0, level.finishZ)?.y ?? 0;
  const finishGate = new THREE.Group();
  const gateGold = makeMat(level.colors.accent, 0.4);
  const gateRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 12, 40), gateGold);
  gateRing.position.y = 2.05;
  finishGate.add(gateRing);
  for (const side of [-1, 1]) {
    const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 3.1, 12), gateGold));
    post.position.set(side * 1.45, 1.5, 0);
    finishGate.add(post);
  }
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 1), makeMat(0xffe28a, 0.32));
  crown.position.y = 4;
  finishGate.add(crown);
  finishGate.position.set(0, finishY, level.finishZ);
  group.add(finishGate);

  const obstacleObjects = level.obstacles.map((item) => {
    const itemY = item.y ?? groundInfoAt(platforms, item.x, item.z)?.y ?? 0;
    if (item.type === 'spinner') return makeSpinner(scene, item, itemY);
    if (item.type === 'laser') return makeLaserGate(scene, item, itemY);
    if (item.type === 'saw') return makeMovingSaw(scene, item, itemY);
    if (item.type === 'hammer') return makeSwingHammer(scene, item, itemY);
    if (item.type === 'lava') return makeLavaPatch(scene, item, itemY);
    return makeHurdle(scene, item, itemY);
  });

  const bouncePads = (level.bouncePads ?? []).map((item) => {
    const itemY = item.y ?? groundInfoAt(platforms, item.x, item.z)?.y ?? 0;
    return makeBouncePad(scene, item, itemY);
  });

  const meteorObjects = (level.boss?.meteors ?? []).map((item, index) => {
    const itemY = groundInfoAt(platforms, item.x, item.z)?.y ?? nearestPlatformHeight(platforms, item.x, item.z);
    const fallTime = level.boss.meteorFallTime * (index % 2 === 0 ? 1 : 0.9);
    return makeMeteor(group, item, itemY, fallTime);
  });
  const collisionObjects = obstacleObjects.concat(meteorObjects);
  const avalanche = level.boss?.avalancheSpeed
    ? makeAvalanche(group, level, level.boss.avalancheSpeed, platforms)
    : null;

  const crystalObjects = level.crystals.map((item, index) => {
    const itemY = item.y ?? groundInfoAt(platforms, item.x, item.z)?.y ?? nearestPlatformHeight(platforms, item.x, item.z);
    const crystal = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), makeMat(0x45d9ca, 0.28));
    gem.castShadow = true;
    crystal.add(gem);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 6, 24), new THREE.MeshBasicMaterial({ color: 0xa3fff1 }));
    halo.rotation.x = Math.PI / 2;
    crystal.add(halo);
    crystal.position.set(item.x, itemY + 1.28, item.z);
    crystal.userData = { baseY: itemY + 1.28, phase: index * 1.4, collected: false };
    scene.add(crystal);
    return crystal;
  });

  const lowestPlatformY = platforms.reduce((minY, p) => Math.min(minY, p.baseY), 0);
  const checkpointIndexAt = (z) => level.checkpoints.reduce((latest, checkpoint, index) => z <= checkpoint.z ? index + 1 : latest, 0);
  let bossElapsed = 0;
  let currentEarthquakeIntensity = 0;

  return {
    level,
    group,
    platforms,
    lowestPlatformY,
    obstacleObjects,
    bouncePads,
    crystalObjects,
    update(dt, time, isPlaying = false, playerZ = level.start.z) {
      if (isPlaying && level.boss) bossElapsed += dt;
      if (level.boss) {
        const quakePhase = (bossElapsed + level.boss.earthquakeInterval * 0.45) % level.boss.earthquakeInterval;
        currentEarthquakeIntensity = quakePhase < level.boss.earthquakeDuration
          ? level.boss.earthquakeIntensity
          : 0;
      }

      platforms.forEach((p) => {
        const prevX = p.currentX;
        const prevY = p.currentY;
        const prevZ = p.currentZ;

        if (p.move) {
          const offset = Math.sin(time * p.move.speed + (p.move.phase ?? 0)) * p.move.range;
          if (p.move.axis === 'z') p.currentZ = p.baseZ + offset;
          else p.currentX = p.baseX + offset;
        }

        if (p.crumble) {
          if (p.state === 'shaking') {
            p.timer -= dt;
            const shake = Math.sin(time * 52) * 0.08;
            p.group.position.set(p.currentX + shake, p.currentY, p.currentZ);
            p.surfaceMaterial.color.copy(p.baseSurfaceColor).lerp(new THREE.Color(0xef7b4f), 0.5 + 0.35 * Math.sin(time * 24));
            if (p.timer <= 0) {
              p.state = 'fallen';
              p.timer = 2.8;
              p.surfaceMaterial.color.copy(p.baseSurfaceColor);
            }
          } else if (p.state === 'fallen') {
            p.timer -= dt;
            p.currentY = Math.max(p.baseY - 6.5, p.currentY - dt * 11);
            p.group.position.set(p.currentX, p.currentY, p.currentZ);
            p.group.visible = p.currentY > p.baseY - 5.5;
            if (p.timer <= 0) {
              p.state = 'solid';
              p.currentY = p.baseY;
              p.group.visible = true;
              p.group.position.set(p.currentX, p.currentY, p.currentZ);
            }
          } else {
            p.group.position.set(p.currentX, p.currentY, p.currentZ);
          }
        } else {
          p.group.position.set(p.currentX, p.currentY, p.currentZ);
        }

        p.dx = p.currentX - prevX;
        p.dy = p.currentY - prevY;
        p.dz = p.currentZ - prevZ;
      });

      clouds.forEach((cloud) => {
        cloud.mesh.position.x = cloud.baseX + Math.sin(time * 0.25 + cloud.phase) * 1.4;
        cloud.mesh.position.y = cloud.baseY + Math.cos(time * 0.4 + cloud.phase) * 0.18;
      });

      trees.forEach((tree) => {
        tree.mesh.rotation.z = Math.sin(time * 1.4 + tree.phase) * 0.03;
      });

      checkpointMarkers.forEach((cp) => {
        if (!cp.active) return;
        cp.ring.rotation.y += dt * 1.5;
        cp.ring.position.y = cp.baseY + Math.sin(time * 3) * 0.08;
      });

      crown.rotation.y += dt * 1.6;
      crown.position.y = 4 + Math.sin(time * 2.2) * 0.15;

      obstacleObjects.forEach((obstacle) => {
        if (obstacle.type === 'spinner') obstacle.pivot.rotation.y += obstacle.speed * dt;
        if (obstacle.type === 'laser') {
          const cycle = 1.8 + (obstacle.phase ?? 0);
          obstacle.active = Math.sin(time * 2.4 + (obstacle.phase ?? 0)) > -0.18;
          obstacle.beam.visible = obstacle.active;
          obstacle.mesh.position.y = obstacle.y + (obstacle.active ? 0 : -0.05);
        }
        if (obstacle.type === 'saw') {
          const offset = Math.sin(time * (obstacle.speed ?? 1.2) + (obstacle.phase ?? 0)) * (obstacle.range ?? 2.2);
          obstacle.mesh.position.x = obstacle.baseX + offset;
          obstacle.blade.rotation.z += dt * (obstacle.speed ?? 1.2) * 9;
        }
        if (obstacle.type === 'hammer') {
          const angle = Math.sin(time * (obstacle.speed ?? 1.05) + (obstacle.phase ?? 0)) * (obstacle.angle ?? 0.75);
          obstacle.pivot.rotation.z = angle;
          obstacle.head.rotation.x += dt * 3;
        }
        if (obstacle.type === 'lava') {
          obstacle.material.emissiveIntensity = 0.75 + Math.sin(time * 4 + obstacle.z) * 0.25;
          obstacle.mesh.position.y = obstacle.y + 0.02 + Math.sin(time * 3 + obstacle.x) * 0.025;
        }
      });

      meteorObjects.forEach((meteor) => {
        const cycle = (bossElapsed + meteor.phase) % level.boss.meteorInterval;
        const fallStart = level.boss.meteorInterval - meteor.fallTime;
        const impactStart = level.boss.meteorInterval - 0.18;
        const warningStart = Math.max(0, fallStart - 0.9);
        const isFalling = cycle >= fallStart;
        const progress = isFalling ? THREE.MathUtils.clamp((cycle - fallStart) / meteor.fallTime, 0, 1) : 0;
        meteor.warning.visible = cycle >= warningStart && cycle < impactStart;
        meteor.warning.rotation.z += dt * 0.9;
        meteor.warningMaterial.opacity = 0.48 + Math.sin(time * 10) * 0.2;
        meteor.meteor.visible = isFalling;
        meteor.meteor.position.y = 14 - progress * 13.25;
        meteor.meteor.rotation.x += dt * 3.5;
        meteor.meteor.rotation.z += dt * 2.7;
        meteor.meteorMaterial.emissiveIntensity = 0.85 + progress * 0.75;
        meteor.impact = cycle >= impactStart;
      });

      if (avalanche?.active) {
        let chaseZ = avalanche.z - (isPlaying ? dt * avalanche.speed : 0);
        if (chaseZ < playerZ - 3 && chaseZ > level.finishZ - 20) chaseZ = playerZ + 18;
        if (chaseZ <= level.finishZ - 20) {
          avalanche.active = false;
          avalanche.group.visible = false;
        } else {
          avalanche.z = chaseZ;
          const groundY = groundInfoAt(platforms, 0, chaseZ)?.y ?? nearestPlatformHeight(platforms, 0, chaseZ);
          avalanche.group.position.set(0, groundY, chaseZ);
          avalanche.group.rotation.z = Math.sin(time * 5.5) * 0.035;
          avalanche.boulders.forEach((boulder, index) => {
            boulder.rotation.x += dt * (index % 2 ? 1.8 : -1.6);
            boulder.rotation.z += dt * 0.7;
          });
        }
      }

      bouncePads.forEach((pad) => {
        if (pad.bounceAnim > 0) {
          pad.bounceAnim = Math.max(0, pad.bounceAnim - dt * 4);
          const lift = Math.sin(pad.bounceAnim * Math.PI) * 0.26;
          pad.spring.position.y = 0.19 + lift;
          pad.ring.position.y = 0.28 + lift * 1.3;
        }
      });

      crystalObjects.forEach((crystal) => {
        if (crystal.userData.collected) return;
        crystal.position.y = crystal.userData.baseY + Math.sin(time * 2.4 + crystal.userData.phase) * 0.16;
        crystal.rotation.y += dt * 1.25;
      });
    },
    getGroundInfo(x, z, maxY = Infinity) {
      return groundInfoAt(platforms, x, z, maxY);
    },
    getGroundHeight(x, z, maxY = Infinity) {
      return groundInfoAt(platforms, x, z, maxY)?.y ?? null;
    },
    isOnTrack(x, z) {
      return groundInfoAt(platforms, x, z) !== null;
    },
    earthquakeIntensity() { return currentEarthquakeIntensity; },
    stepOnPlatform(platform) {
      if (platform?.crumble && platform.state === 'solid') {
        platform.state = 'shaking';
        platform.timer = 1.25;
      }
    },
    activateCheckpoint(index) {
      const marker = checkpointMarkers[index - 1];
      if (!marker || marker.active) return;
      marker.active = true;
      marker.material.color.setHex(0xffd36b);
      marker.material.emissive.setHex(0x8c5c00);
      marker.material.emissiveIntensity = 0.65;
    },
    checkpointIndexAt,
    getBounceAt(x, z, y) {
      for (const pad of bouncePads) {
        if (Math.hypot(x - pad.x, z - pad.z) <= pad.radius && y >= pad.y - 0.35 && y <= pad.y + 0.75) {
          pad.bounceAnim = 1;
          return pad;
        }
      }
      return null;
    },
    collides(x, z, y) {
      for (const obstacle of collisionObjects) {
        const obsY = obstacle.y ?? 0;
        if (obstacle.type === 'meteor') {
          const dx = x - obstacle.x;
          const dz = z - obstacle.z;
          if (obstacle.impact && Math.hypot(dx, dz) < obstacle.radius + 0.55 && y >= obsY - 0.3 && y < obsY + obstacle.radius * 2.5) {
            const length = Math.hypot(dx, dz) || 1;
            return { type: 'meteor', nx: dx / length, nz: dz / length };
          }
        } else if (obstacle.type === 'hurdle') {
          if (y >= obsY - 0.5 && y < obsY + 0.62 && Math.abs(z - obstacle.z) < 0.72 && Math.abs(x - obstacle.x) < obstacle.width * 0.49) {
            return { type: 'hurdle', nx: 0, nz: z >= obstacle.z ? 1 : -1 };
          }
        } else if (obstacle.type === 'laser') {
          if (obstacle.active && y >= obsY && y < obsY + 1.7 && Math.abs(z - obstacle.z) < 0.28 && Math.abs(x - obstacle.x) < obstacle.width / 2) {
            return { type: 'laser', nx: x >= obstacle.x ? 1 : -1, nz: z >= obstacle.z ? 1 : -1 };
          }
        } else if (obstacle.type === 'saw') {
          const dx = x - obstacle.mesh.position.x;
          const dz = z - obstacle.z;
          if (y >= obsY - 0.25 && y < obsY + 1.25 && Math.hypot(dx, dz) < (obstacle.radius ?? 0.72) + 0.35) {
            const length = Math.hypot(dx, dz) || 1;
            return { type: 'saw', nx: dx / length, nz: dz / length };
          }
        } else if (obstacle.type === 'hammer') {
          const headWorld = new THREE.Vector3();
          obstacle.head.getWorldPosition(headWorld);
          if (Math.hypot(x - headWorld.x, z - headWorld.z) < (obstacle.radius ?? 0.65) + 0.42 && y < headWorld.y + 0.7 && y > obsY - 0.5) {
            const dx = x - headWorld.x;
            const dz = z - headWorld.z;
            const length = Math.hypot(dx, dz) || 1;
            return { type: 'hammer', nx: dx / length, nz: dz / length };
          }
        } else if (obstacle.type === 'lava') {
          if (Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius && y >= obsY - 0.3 && y < obsY + 0.6) {
            return { type: 'lava', nx: x >= obstacle.x ? 1 : -1, nz: z >= obstacle.z ? 1 : -1 };
          }
        } else if (y >= obsY - 0.5 && y < obsY + 0.9) {
          const half = obstacle.width / 2;
          const angle = obstacle.pivot.rotation.y;
          const ax = obstacle.x - Math.cos(angle) * half;
          const az = obstacle.z + Math.sin(angle) * half;
          const bx = obstacle.x + Math.cos(angle) * half;
          const bz = obstacle.z - Math.sin(angle) * half;
          const { cx, cz, dist } = closestPointOnSegment(x, z, ax, az, bx, bz);
          if (dist < 0.58) {
            let nx = x - cx;
            let nz = z - cz;
            const len = Math.hypot(nx, nz);
            if (len < 0.01) {
              nx = Math.sin(angle);
              nz = Math.cos(angle);
            } else {
              nx /= len;
              nz /= len;
            }
            return { type: 'spinner', nx, nz };
          }
        }
      }
      if (avalanche?.active && Math.abs(z - avalanche.z) < 1.9 && Math.abs(x) < 4.4 && y >= avalanche.group.position.y - 0.35 && y < avalanche.group.position.y + 2.8) {
        return { type: 'avalanche', nx: x === 0 ? 1 : Math.sign(x), nz: z > avalanche.z ? -1 : 1 };
      }
      return null;
    },
    collectAt(x, z, y) {
      for (const crystal of crystalObjects) {
        if (crystal.userData.collected) continue;
        if (Math.hypot(x - crystal.position.x, z - crystal.position.z) < 0.9 && Math.abs(y + 0.95 - crystal.position.y) < 1.05) {
          crystal.userData.collected = true;
          crystal.visible = false;
          return { x: crystal.position.x, y: crystal.position.y, z: crystal.position.z };
        }
      }
      return null;
    },
    collectedCount() { return crystalObjects.filter((crystal) => crystal.userData.collected).length; },
    dispose() {
      scene.remove(group);
      disposeTree(group);
      obstacleObjects.forEach((obstacle) => {
        const root = obstacle.mesh ?? obstacle.pivot;
        scene.remove(root);
        disposeTree(root);
      });
      bouncePads.forEach((pad) => {
        scene.remove(pad.group);
        disposeTree(pad.group);
      });
      crystalObjects.forEach((crystal) => {
        scene.remove(crystal);
        disposeTree(crystal);
      });
    },
  };
}
