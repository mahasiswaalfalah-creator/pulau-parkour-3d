import * as THREE from 'three';

export function createParticleSystem(scene) {
  const geometry = new THREE.SphereGeometry(0.11, 7, 6);
  const dustGeometry = new THREE.CircleGeometry(0.13, 6);
  const particles = [];

  function emitBurst({ x, y, z, color = 0xffffff, count = 8, speed = 3.6, upward = 2.6, scale = 1, life = 0.5 }) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const horizontal = speed * (0.45 + Math.random() * 0.65);
      const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(scale * (0.7 + Math.random() * 0.5));
      scene.add(mesh);
      particles.push({
        mesh,
        vx: Math.cos(angle) * horizontal,
        vy: upward * (0.6 + Math.random() * 0.7),
        vz: Math.sin(angle) * horizontal,
        age: 0,
        life: life * (0.8 + Math.random() * 0.4),
        baseScale: mesh.scale.x,
      });
    }
  }

  function emitDust({ x, y, z, color = 0xe9d6a5, count = 8, scale = 1, life = 0.42 }) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const drift = 0.65 + Math.random() * 0.8;
      const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.58, depthWrite: false });
      const mesh = new THREE.Mesh(dustGeometry, material);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x + Math.cos(angle) * 0.18, y, z + Math.sin(angle) * 0.18);
      mesh.scale.setScalar(scale * (0.65 + Math.random() * 0.5));
      scene.add(mesh);
      particles.push({
        mesh,
        vx: Math.cos(angle) * drift,
        vy: 0.22 + Math.random() * 0.28,
        vz: Math.sin(angle) * drift,
        age: 0,
        life: life * (0.8 + Math.random() * 0.4),
        baseScale: mesh.scale.x,
        gravity: 1.2,
        kind: 'dust',
      });
    }
  }

  function update(dt) {
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        scene.remove(p.mesh);
        p.mesh.material.dispose();
        particles.splice(i, 1);
        continue;
      }
      p.vy -= (p.gravity ?? 12) * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const progress = p.age / p.life;
      p.mesh.material.opacity = (1 - progress) * (p.kind === 'dust' ? 0.58 : 0.9);
      const size = p.kind === 'dust' ? 0.7 + progress * 1.2 : 1 - progress * 0.65;
      p.mesh.scale.setScalar(p.baseScale * size);
    }
  }

  function dispose() {
    particles.forEach((p) => {
      scene.remove(p.mesh);
      p.mesh.material.dispose();
    });
    particles.length = 0;
    geometry.dispose();
    dustGeometry.dispose();
  }

  return { emitBurst, emitDust, update, dispose };
}
