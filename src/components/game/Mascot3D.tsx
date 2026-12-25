"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { MascotEmotion } from "./MascotBuddy";

interface MonsterPalette {
  fur: number;
  sheen: number;
  tuft: number;
  iris: number;
}

// Soft, friendly matte fur tones inspired by a goofy fluffy monster.
const EMOTION_PALETTES: Record<MascotEmotion, MonsterPalette> = {
  idle: { fur: 0xc46d82, sheen: 0xe6a5b5, tuft: 0xb85e74, iris: 0x3b82b6 },
  correct: { fur: 0x5d9a82, sheen: 0xa6d6c3, tuft: 0x4f8a73, iris: 0x2f6d8c },
  error: { fur: 0xb5705c, sheen: 0xdfb1a3, tuft: 0xa15e4b, iris: 0x3d5a73 },
  hint: { fur: 0xb89c58, sheen: 0xe6d4a3, tuft: 0xa38746, iris: 0x3d5a73 },
  overloaded: { fur: 0xb85c62, sheen: 0xe3a3a7, tuft: 0xa1494f, iris: 0x2c4b66 },
  rejected: { fur: 0xa85868, sheen: 0xd99fa9, tuft: 0x914554, iris: 0x334155 },
  completed: { fur: 0x7b78a8, sheen: 0xc2bfe0, tuft: 0x676494, iris: 0x3878a8 },
};

interface Mascot3DProps {
  emotion: MascotEmotion;
  width?: number;
  height?: number;
}

export function Mascot3D({ emotion, width = 195, height = 250 }: Mascot3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const emotionRef = useRef<MascotEmotion>(emotion);
  const boostRef = useRef<number>(0);

  useEffect(() => {
    emotionRef.current = emotion;
    boostRef.current = 1.0;
  }, [emotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / Math.max(1, height), 0.1, 50);
    camera.position.set(0, 0.2, 5.9);

    // Warm, soft studio lighting to emphasize plush fuzziness
    scene.add(new THREE.AmbientLight(0xffffff, 0.92));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.3);
    keyLight.position.set(3.5, 5.5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
    rimLight.position.set(-4, 2.5, -2.5);
    scene.add(rimLight);
    const bounceLight = new THREE.DirectionalLight(0xfce7f3, 0.45);
    bounceLight.position.set(0, -3, 3);
    scene.add(bounceLight);

    const monster = new THREE.Group();
    monster.position.y = -0.15;
    scene.add(monster);

    const p0 = EMOTION_PALETTES[emotionRef.current];
    const furMat = new THREE.MeshPhysicalMaterial({
      color: p0.fur,
      roughness: 0.92,
      metalness: 0.0,
      sheen: 1.0,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(p0.sheen),
    });
    const tuftMat = new THREE.MeshPhysicalMaterial({
      color: p0.tuft,
      roughness: 0.95,
      metalness: 0.0,
      sheen: 0.9,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color(p0.sheen),
    });
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      clearcoat: 0.8,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: p0.iris,
      roughness: 0.2,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mouthInsideMat = new THREE.MeshStandardMaterial({
      color: 0x2b1218,
      roughness: 0.8,
    });
    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xd97d8e,
      roughness: 0.55,
    });

    // === CHUBBY FLUFFY EGG BODY ===
    const bodyGeo = new THREE.SphereGeometry(1.05, 36, 36);
    bodyGeo.scale(0.98, 1.08, 0.9);
    const bodyMesh = new THREE.Mesh(bodyGeo, furMat);
    bodyMesh.position.y = 0.22;
    monster.add(bodyMesh);

    // Fluffy fur tufts around the silhouette for that hairy monster look
    const tuftGeo = new THREE.ConeGeometry(0.14, 0.34, 7);
    const tuftCount = 34;
    for (let i = 0; i < tuftCount; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / tuftCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = Math.sin(phi) * Math.cos(theta) * 0.98;
      const y = Math.cos(phi) * 1.08 + 0.22;
      const z = Math.sin(phi) * Math.sin(theta) * 0.85;

      // Keep face area clear
      if (z > 0.5 && y > -0.25 && y < 0.95) continue;

      const tuft = new THREE.Mesh(tuftGeo, i % 2 === 0 ? furMat : tuftMat);
      tuft.position.set(x, y, z);
      tuft.lookAt(x * 2, y * 2, z * 2);
      tuft.rotateX(Math.PI / 2);
      monster.add(tuft);
    }

    // Little cowlick hair tufts on the very top of the head
    const topTuftGeo = new THREE.ConeGeometry(0.12, 0.42, 8);
    const top1 = new THREE.Mesh(topTuftGeo, furMat);
    top1.position.set(-0.1, 1.4, 0.05);
    top1.rotation.z = 0.28;
    const top2 = new THREE.Mesh(topTuftGeo, furMat);
    top2.position.set(0.08, 1.42, 0.02);
    top2.rotation.z = -0.22;
    const top3 = new THREE.Mesh(topTuftGeo, tuftMat);
    top3.position.set(0.0, 1.36, -0.1);
    top3.rotation.x = -0.25;
    monster.add(top1, top2, top3);

    // === BIG GOOFY CARTOON EYES ===
    const makeEye = (x: number) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, 0.58, 0.82);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 24), scleraMat);
      sclera.scale.set(0.95, 1.08, 0.65);
      eyeGroup.add(sclera);

      const pupilGroup = new THREE.Group();
      pupilGroup.position.z = 0.16;

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.135, 24), irisMat);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.075, 20), pupilMat);
      pupil.position.z = 0.004;
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), glintMat);
      glint.position.set(-0.04, 0.045, 0.008);

      pupilGroup.add(iris, pupil, glint);
      eyeGroup.add(pupilGroup);

      return { eyeGroup, pupilGroup };
    };

    const leftEye = makeEye(-0.29);
    const rightEye = makeEye(0.29);
    monster.add(leftEye.eyeGroup, rightEye.eyeGroup);

    // Chunky fluffy eyebrows
    const browGeo = new THREE.CapsuleGeometry(0.075, 0.24, 8, 12);
    browGeo.rotateZ(Math.PI / 2);
    const leftBrow = new THREE.Mesh(browGeo, tuftMat);
    leftBrow.position.set(-0.3, 0.94, 0.78);
    leftBrow.rotation.z = 0.15;
    const rightBrow = new THREE.Mesh(browGeo, tuftMat);
    rightBrow.position.set(0.3, 0.94, 0.78);
    rightBrow.rotation.z = -0.15;
    monster.add(leftBrow, rightBrow);

    // === HUGE GOOFY SMILE WITH PINK TONGUE ===
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, 0.12, 0.87);
    monster.add(mouthGroup);

    const mouthGeo = new THREE.CircleGeometry(0.42, 28, Math.PI, Math.PI);
    const mouthBack = new THREE.Mesh(mouthGeo, mouthInsideMat);
    mouthBack.scale.set(1.12, 0.82, 1);
    mouthGroup.add(mouthBack);

    const lipGeo = new THREE.TorusGeometry(0.42, 0.032, 10, 28, Math.PI);
    const lip = new THREE.Mesh(lipGeo, tuftMat);
    lip.rotation.z = Math.PI;
    lip.scale.set(1.12, 0.82, 1);
    lip.position.z = 0.01;
    mouthGroup.add(lip);

    const tongueGeo = new THREE.SphereGeometry(0.18, 16, 16);
    tongueGeo.scale(1.2, 0.55, 0.45);
    const tongue = new THREE.Mesh(tongueGeo, tongueMat);
    tongue.position.set(0, -0.22, 0.02);
    mouthGroup.add(tongue);

    // === CHUNKY LEFT ARM (hanging playfully) ===
    const armGeo = new THREE.CapsuleGeometry(0.19, 0.58, 10, 16);
    const fingerGeo = new THREE.CapsuleGeometry(0.065, 0.18, 8, 10);

    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.98, 0.18, 0.05);
    const leftArmMesh = new THREE.Mesh(armGeo, furMat);
    leftArmMesh.position.y = -0.34;
    leftArmGroup.add(leftArmMesh);
    for (let f = -1; f <= 1; f += 1) {
      const finger = new THREE.Mesh(fingerGeo, furMat);
      finger.position.set(f * 0.09, -0.68, 0.05);
      finger.rotation.z = f * -0.18;
      leftArmGroup.add(finger);
    }
    leftArmGroup.rotation.z = -0.25;
    monster.add(leftArmGroup);

    // === RIGHT ARM RAISED POINTING UP ("Aha! Look here!") ===
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.95, 0.28, 0.05);
    const rightArmMesh = new THREE.Mesh(armGeo, furMat);
    rightArmMesh.position.y = 0.34;
    rightArmGroup.add(rightArmMesh);

    const fistGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const fist = new THREE.Mesh(fistGeo, furMat);
    fist.position.set(0, 0.68, 0.04);
    rightArmGroup.add(fist);

    const pointFingerGeo = new THREE.CapsuleGeometry(0.065, 0.26, 8, 12);
    const pointFinger = new THREE.Mesh(pointFingerGeo, furMat);
    pointFinger.position.set(0.02, 0.94, 0.05);
    pointFinger.rotation.z = -0.12;
    rightArmGroup.add(pointFinger);

    rightArmGroup.rotation.z = -0.45;
    monster.add(rightArmGroup);

    // === STUBBY LEGS & CHUNKY THREE-TOED FEET ===
    const legGeo = new THREE.CapsuleGeometry(0.22, 0.24, 10, 16);
    const toeGeo = new THREE.SphereGeometry(0.11, 14, 14);
    toeGeo.scale(0.95, 0.68, 1.35);

    const makeLeg = (x: number) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(x, -0.86, 0.02);
      const leg = new THREE.Mesh(legGeo, furMat);
      leg.position.y = -0.14;
      legGroup.add(leg);

      for (let t = -1; t <= 1; t += 1) {
        const toe = new THREE.Mesh(toeGeo, furMat);
        toe.position.set(t * 0.13, -0.34, 0.22);
        legGroup.add(toe);
      }
      return legGroup;
    };

    monster.add(makeLeg(-0.38), makeLeg(0.38));

    // Soft shadow under feet
    const shadowGeo = new THREE.CircleGeometry(0.95, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.18,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.42;
    scene.add(shadow);

    // Cursor tracking for goofy pupils
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = Math.max(-0.075, Math.min(0.075, (e.clientX - cx) / 500));
      targetY = Math.max(-0.07, Math.min(0.07, -(e.clientY - cy) / 500));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onClick = () => {
      boostRef.current = 1.25;
    };
    container.addEventListener("click", onClick);

    const cFur = new THREE.Color();
    const cSheen = new THREE.Color();
    const cTuft = new THREE.Color();
    const cIris = new THREE.Color();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const current = emotionRef.current;
      const palette = EMOTION_PALETTES[current];

      cFur.setHex(palette.fur);
      cSheen.setHex(palette.sheen);
      cTuft.setHex(palette.tuft);
      cIris.setHex(palette.iris);
      furMat.color.lerp(cFur, 0.1);
      furMat.sheenColor.lerp(cSheen, 0.1);
      tuftMat.color.lerp(cTuft, 0.1);
      irisMat.color.lerp(cIris, 0.12);

      boostRef.current = Math.max(0, boostRef.current - 0.028);
      const boost = boostRef.current;

      // Playful idle & emotion motions
      let bobY = Math.sin(t * 2.4) * 0.055;
      let tiltZ = Math.sin(t * 1.3) * 0.03;
      let rightWave = -0.45 + Math.sin(t * 3.8) * 0.12;
      let leftWave = -0.25 + Math.sin(t * 2.2) * 0.05;

      if (current === "correct" || current === "completed") {
        bobY = Math.abs(Math.sin(t * 6.5)) * 0.2;
        rightWave = -0.35 + Math.sin(t * 11) * 0.22;
        leftWave = -2.4 + Math.sin(t * 11) * 0.2;
      } else if (current === "error" || current === "rejected") {
        tiltZ = Math.sin(t * 16) * (0.06 + boost * 0.07);
        rightWave = -1.2;
      } else if (current === "overloaded") {
        tiltZ = Math.sin(t * 24) * 0.08;
        rightWave = -0.15 + Math.sin(t * 16) * 0.18;
      }

      if (!reducedMotion) {
        monster.position.y = -0.15 + bobY;
        monster.rotation.z += (tiltZ - monster.rotation.z) * 0.16;
        monster.rotation.y += (targetX * 3.2 - monster.rotation.y) * 0.08;
        rightArmGroup.rotation.z += (rightWave - rightArmGroup.rotation.z) * 0.14;
        leftArmGroup.rotation.z += (leftWave - leftArmGroup.rotation.z) * 0.14;
        monster.scale.setScalar(1 + boost * 0.08);
        shadow.scale.setScalar(1 - bobY * 0.5);
      }

      // Pupils track cursor
      leftEye.pupilGroup.position.x = targetX;
      leftEye.pupilGroup.position.y = targetY;
      rightEye.pupilGroup.position.x = targetX;
      rightEye.pupilGroup.position.y = targetY;

      // Funny blinking & eyebrows
      const blink = !reducedMotion && current === "idle" && Math.sin(t * 1.8) > 0.968;
      const eyeScaleY = blink ? 0.16 : current === "overloaded" ? 1.2 : 1.08;
      leftEye.eyeGroup.scale.y = eyeScaleY;
      rightEye.eyeGroup.scale.y = current === "hint" ? 0.55 : eyeScaleY;

      if (current === "error" || current === "rejected") {
        leftBrow.rotation.z = -0.35;
        rightBrow.rotation.z = 0.35;
        mouthGroup.rotation.z = Math.PI;
        mouthGroup.position.y = -0.05;
        tongue.visible = false;
      } else if (current === "overloaded") {
        leftBrow.rotation.z = 0.4;
        rightBrow.rotation.z = -0.4;
        mouthGroup.scale.set(0.65, 1.15, 1);
        mouthGroup.rotation.z = 0;
        mouthGroup.position.y = 0.12;
        tongue.visible = true;
      } else {
        leftBrow.rotation.z = current === "hint" ? 0.35 : 0.15;
        rightBrow.rotation.z = current === "hint" ? -0.1 : -0.15;
        mouthGroup.scale.set(1, 1, 1);
        mouthGroup.rotation.z = 0;
        mouthGroup.position.y = 0.12;
        tongue.visible = true;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("click", onClick);
      [bodyGeo, tuftGeo, topTuftGeo, browGeo, mouthGeo, lipGeo, tongueGeo, armGeo, fingerGeo, fistGeo, pointFingerGeo, legGeo, toeGeo, shadowGeo].forEach((g) => g.dispose());
      [furMat, tuftMat, scleraMat, irisMat, pupilMat, glintMat, mouthInsideMat, tongueMat, shadowMat].forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [height, width]);

  return (
    <div
      ref={containerRef}
      style={{ width, height }}
      className="shrink-0 cursor-pointer select-none"
      title="Click your fluffy guide!"
      aria-hidden="true"
    />
  );
}
