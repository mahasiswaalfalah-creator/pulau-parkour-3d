import * as THREE from 'three';
import { getCharacter } from './characters.js';

const makeMaterial = (color, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });

function addShadow(mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class Player {
  constructor(scene, characterId = 'raka') {
    this.root = new THREE.Group();
    this.root.name = 'Penjelajah';
    this.visual = new THREE.Group();
    this.root.add(this.visual);
    this.scene = scene;
    this.scene.add(this.root);

    this.shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x0f2f2c,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.blobShadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), this.shadowMaterial);
    this.blobShadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.blobShadow);

    this.velocity = new THREE.Vector3();
    this.velocityY = 0;
    this.grounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.standingPlatform = null;
    this.checkpointIndex = 0;
    this.runCycle = 0;
    this.idleCycle = 0;
    this.damageCooldown = 0;
    this.hitReaction = 0;
    this.hitDirection = 1;
    this.character = getCharacter(characterId);
    this.makeModel();
  }

  makeModel() {
    const palette = this.character.colors;
    const jacket = makeMaterial(palette.jacket);
    const jacketLight = makeMaterial(palette.jacketLight);
    const pants = makeMaterial(palette.pants);
    const skin = makeMaterial(palette.skin);
    const hair = makeMaterial(palette.hair);
    const shoes = makeMaterial(palette.shoes);
    const eye = new THREE.MeshStandardMaterial({ color: palette.eye, roughness: 0.5 });

    const torso = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.53, 5, 12), jacket));
    torso.position.y = 1.02;
    this.visual.add(torso);

    const chestStripe = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.295, 18, 14), jacketLight));
    chestStripe.scale.set(0.85, 0.56, 0.92);
    chestStripe.position.set(0, 1.24, -0.012);
    this.visual.add(chestStripe);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.17, 12), skin);
    neck.position.y = 1.38;
    this.visual.add(neck);
    const head = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 18), skin));
    head.position.y = 1.61;
    this.visual.add(head);
    const hairCap = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hair));
    hairCap.position.set(0, 1.68, 0.015);
    this.visual.add(hairCap);

    for (const side of [-1, 1]) {
      const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), eye);
      eyeMesh.position.set(side * 0.083, 1.615, -0.218);
      this.visual.add(eyeMesh);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), makeMaterial(0xefaa89));
      cheek.position.set(side * 0.13, 1.55, -0.191);
      this.visual.add(cheek);
    }

    this.armPivots = [];
    this.legPivots = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.32, 1.24, 0);
      const upperArm = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.3, 4, 10), jacket));
      upperArm.position.y = -0.23;
      upperArm.rotation.z = side * -0.13;
      arm.add(upperArm);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skin);
      hand.position.y = -0.48;
      arm.add(hand);
      this.visual.add(arm);
      this.armPivots.push({ group: arm, side });

      const leg = new THREE.Group();
      leg.position.set(side * 0.145, 0.62, 0);
      const thigh = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 4, 10), pants));
      thigh.position.y = -0.26;
      leg.add(thigh);
      const shoe = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), shoes));
      shoe.scale.set(0.8, 0.5, 1.25);
      shoe.position.set(0, -0.5, -0.06);
      leg.add(shoe);
      this.visual.add(leg);
      this.legPivots.push({ group: leg, side });
    }

    if (this.character.accessory === 'scarf') {
      const scarf = addShadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.39, 3, 8), makeMaterial(palette.accent)));
      scarf.position.set(0, 1.24, 0.34);
      scarf.rotation.x = -0.65;
      this.visual.add(scarf);
    }
    if (this.character.accessory === 'ponytail') {
      const ponytail = addShadow(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), hair));
      ponytail.scale.set(0.85, 0.85, 1.4);
      ponytail.position.set(0.2, 1.56, 0.16);
      this.visual.add(ponytail);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 14), makeMaterial(palette.accent));
      band.position.set(0.17, 1.62, 0.13);
      this.visual.add(band);
    }
    if (this.character.accessory === 'leaf') {
      const leafHat = addShadow(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.38, 8), makeMaterial(palette.accent)));
      leafHat.position.set(0, 1.91, 0.015);
      leafHat.rotation.z = 0.12;
      this.visual.add(leafHat);
    }
    if (this.character.accessory === 'visor') {
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.28, metalness: 0.35 }));
      visor.scale.set(0.92, 0.23, 0.28);
      visor.position.set(0, 1.66, -0.2);
      this.visual.add(visor);
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), makeMaterial(palette.jacketLight));
        ear.position.set(side * 0.24, 1.62, 0.015);
        this.visual.add(ear);
      }
    }
    if (this.character.accessory === 'flower') {
      const flowerMaterial = makeMaterial(palette.accent);
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = (petal / 5) * Math.PI * 2;
        const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), flowerMaterial);
        bloom.position.set(0.21 + Math.cos(angle) * 0.09, 1.78 + Math.sin(angle) * 0.09, -0.04);
        this.visual.add(bloom);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), makeMaterial(0xffed9d));
      center.position.set(0.21, 1.78, -0.105);
      this.visual.add(center);
    }
    this.visual.scale.setScalar(this.character.scale);
    this.body = torso;
  }

  setCharacter(characterId) {
    const next = getCharacter(characterId);
    if (this.character.id === next.id) return;
    this.visual.traverse((object) => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    });
    this.visual.clear();
    this.character = next;
    this.makeModel();
  }

  reset(position, checkpointIndex = 0) {
    this.root.position.set(position.x, position.y ?? 0, position.z);
    this.root.rotation.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    this.velocityY = 0;
    this.grounded = true;
    this.coyoteTimer = 0.11;
    this.jumpBufferTimer = 0;
    this.damageCooldown = 0;
    this.standingPlatform = null;
    this.checkpointIndex = checkpointIndex;
    this.body.position.y = 1.02;
    this.body.scale.set(1, 1, 1);
    this.visual.position.set(0, 0, 0);
    this.visual.rotation.set(0, 0, 0);
    this.hitReaction = 0;
    this.blobShadow.position.set(position.x, (position.y ?? 0) + 0.025, position.z);
    this.blobShadow.scale.setScalar(1);
    this.blobShadow.visible = true;
  }

  updateShadow(world) {
    const groundY = world.getGroundHeight(this.root.position.x, this.root.position.z, this.root.position.y + 0.5);
    if (groundY === null) {
      this.blobShadow.visible = false;
      return;
    }
    const heightAbove = Math.max(0, this.root.position.y - groundY);
    const scale = Math.max(0.42, 1 - heightAbove * 0.14);
    this.blobShadow.visible = true;
    this.blobShadow.position.set(this.root.position.x, groundY + 0.025, this.root.position.z);
    this.blobShadow.scale.setScalar(scale);
    this.shadowMaterial.opacity = 0.34 * scale;
  }

  update(dt, controls, world, callbacks = {}) {
    if (this.grounded && this.standingPlatform && this.standingPlatform.state !== 'fallen') {
      this.root.position.x += this.standingPlatform.dx;
      this.root.position.z += this.standingPlatform.dz;
    }

    const wasGrounded = this.grounded;
    const prevVelocityY = this.velocityY;
    this.coyoteTimer = this.grounded ? 0.11 : Math.max(0, this.coyoteTimer - dt);
    this.jumpBufferTimer = controls.jump ? 0.12 : Math.max(0, this.jumpBufferTimer - dt);

    const targetSpeed = controls.run ? 9.2 : 5.2;
    const targetX = controls.move.x * targetSpeed;
    const targetZ = controls.move.z * targetSpeed;
    const response = Math.min(1, dt * 11);
    this.velocity.x += (targetX - this.velocity.x) * response;
    this.velocity.z += (targetZ - this.velocity.z) * response;
    if (Math.abs(controls.move.x) < 0.01) this.velocity.x *= Math.pow(0.035, dt);
    if (Math.abs(controls.move.z) < 0.01) this.velocity.z *= Math.pow(0.035, dt);

    if (this.jumpBufferTimer > 0 && (this.grounded || this.coyoteTimer > 0)) {
      this.velocityY = 8.4;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.standingPlatform = null;
      callbacks.onJump?.();
    }

    this.velocityY -= 23 * dt;
    this.root.position.x += this.velocity.x * dt;
    this.root.position.z += this.velocity.z * dt;
    const currentY = this.root.position.y;
    const nextY = currentY + this.velocityY * dt;
    const groundInfo = world.getGroundInfo(this.root.position.x, this.root.position.z, currentY + 0.35);

    this.grounded = false;
    this.standingPlatform = null;
    if (this.velocityY <= 0 && groundInfo && nextY <= groundInfo.y + 0.04) {
      this.root.position.y = groundInfo.y;
      this.velocityY = 0;
      this.grounded = true;
      this.standingPlatform = groundInfo.platform;
      world.stepOnPlatform(groundInfo.platform);
      if (!wasGrounded && prevVelocityY < -3.5) callbacks.onLand?.();
    } else {
      this.root.position.y = nextY;
    }

    if (this.velocityY <= 1.5) {
      const pad = world.getBounceAt(this.root.position.x, this.root.position.z, this.root.position.y);
      if (pad) {
        this.velocityY = pad.power;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.standingPlatform = null;
        callbacks.onBounce?.(pad);
      }
    }

    const moveSpeed = Math.hypot(this.velocity.x, this.velocity.z);
    if (moveSpeed > 0.15) {
      const targetYaw = Math.atan2(-this.velocity.x, -this.velocity.z);
      const yawDelta = Math.atan2(Math.sin(targetYaw - this.root.rotation.y), Math.cos(targetYaw - this.root.rotation.y));
      this.root.rotation.y += yawDelta * Math.min(1, dt * 12);
    }

    if (this.grounded) {
      const activeCheckpoint = world.checkpointIndexAt(this.root.position.z);
      if (activeCheckpoint > this.checkpointIndex) {
        this.checkpointIndex = activeCheckpoint;
        world.activateCheckpoint(activeCheckpoint);
        callbacks.onCheckpoint?.(world.level.checkpoints[activeCheckpoint - 1]);
      }
    }

    const runAmount = THREE.MathUtils.clamp(moveSpeed / 6.5, 0, 1);
    this.idleCycle += dt * 2.6;
    if (!this.grounded) {
      this.legPivots.forEach(({ group, side }) => { group.rotation.x = 0.32 * side; });
      this.armPivots.forEach(({ group, side }) => { group.rotation.x = -0.38 + side * 0.12; });
      this.body.position.y = 1.055;
    } else if (moveSpeed <= 0.15) {
      const breath = Math.sin(this.idleCycle);
      this.legPivots.forEach(({ group }) => { group.rotation.x *= Math.max(0, 1 - dt * 12); });
      this.armPivots.forEach(({ group, side }) => { group.rotation.x = breath * 0.04 * side; });
      this.body.position.y = 1.02 + breath * 0.015;
    } else {
      this.runCycle += dt * (5 + runAmount * 8);
      const swing = Math.sin(this.runCycle) * runAmount * 0.58;
      this.legPivots.forEach(({ group, side }) => { group.rotation.x = swing * side; });
      this.armPivots.forEach(({ group, side }) => { group.rotation.x = -swing * side * 0.9; });
      this.body.position.y = 1.02 + Math.abs(Math.sin(this.runCycle)) * runAmount * 0.055;
    }
    this.damageCooldown = Math.max(0, this.damageCooldown - dt);
    this.hitReaction = Math.max(0, this.hitReaction - dt);
    const hitProgress = this.hitReaction > 0 ? 1 - this.hitReaction / 0.42 : 1;
    const hitAmount = this.hitReaction > 0 ? Math.sin(hitProgress * Math.PI) : 0;
    this.visual.rotation.z = controls.move.x * -0.035 + this.hitDirection * 0.48 * hitAmount;
    this.visual.rotation.x = -0.24 * hitAmount;
    this.visual.position.y = 0.08 * hitAmount;
    this.body.scale.set(1 - hitAmount * 0.12, 1 + hitAmount * 0.16, 1 - hitAmount * 0.1);
    if (hitAmount > 0.01) {
      this.armPivots.forEach(({ group, side }) => {
        group.rotation.x = -1.1 * hitAmount;
        group.rotation.z = side * 0.4 * hitAmount;
      });
    }

    const hit = this.damageCooldown <= 0 ? world.collides(this.root.position.x, this.root.position.z, this.root.position.y) : null;
    if (hit) {
      this.velocity.x = hit.nx * 9.2;
      this.velocity.z = hit.nz * 9.2;
      this.velocityY = 5.4;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.standingPlatform = null;
      this.damageCooldown = 0.85;
      this.hitReaction = 0.42;
      this.hitDirection = hit.nx || 1;
      callbacks.onHit?.(hit);
    }

    const fell = this.root.position.y < (world.lowestPlatformY ?? 0) - 10;
    if (fell) {
      const checkpoint = world.level.checkpoints[this.checkpointIndex - 1] ?? world.level.start;
      const checkpointY = checkpoint.y ?? world.getGroundHeight(checkpoint.x, checkpoint.z) ?? 0;
      this.reset({ x: checkpoint.x, y: checkpointY, z: checkpoint.z }, this.checkpointIndex);
      this.damageCooldown = 1.1;
      callbacks.onRespawn?.('fall');
      return;
    }

    this.visual.visible = this.damageCooldown <= 0 || Math.floor(this.damageCooldown * 10) % 2 === 0;
    this.updateShadow(world);
  }

  dispose() {
    this.visual.traverse((object) => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
      else object.material?.dispose();
    });
    this.blobShadow.geometry.dispose();
    this.shadowMaterial.dispose();
    this.scene.remove(this.blobShadow);
    this.scene.remove(this.root);
  }
}
