"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const NODE_COLORS = [
  0x475569, // slate
  0x4f6f8f, // muted steel blue
  0x4d7c6f, // muted sage
  0x64748b, // cool gray
  0x5b6b7c, // misty blue
  0x526576, // deep slate
];

export function ThreeBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.z = 16;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Soft studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xa5b4fc, 1.4);
    keyLight.position.set(10, 12, 14);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf472b6, 1.1);
    rimLight.position.set(-12, -8, 10);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Create 3D floating system-architecture nodes
    const geometries = [
      new THREE.IcosahedronGeometry(0.62, 0),
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.BoxGeometry(0.85, 0.85, 0.85),
    ];

    interface FloatingNode {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      phase: number;
      speed: number;
      rotSpeed: THREE.Vector3;
    }

    const floatingNodes: FloatingNode[] = [];
    const nodeCount = 18;

    for (let i = 0; i < nodeCount; i += 1) {
      const geo = geometries[i % geometries.length];
      const color = NODE_COLORS[i % NODE_COLORS.length];
      const mat = new THREE.MeshPhysicalMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.25,
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0.78,
      });

      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 5.5 + (i % 3) * 2.8;
      const x = Math.cos(angle) * radius * 1.35;
      const y = Math.sin(angle) * radius * 0.72 + ((i % 2 === 0 ? 1 : -1) * 0.8);
      const z = -2 - (i % 5) * 1.4;
      mesh.position.set(x, y, z);

      const scale = 0.65 + (i % 4) * 0.22;
      mesh.scale.setScalar(scale);
      group.add(mesh);

      floatingNodes.push({
        mesh,
        basePos: new THREE.Vector3(x, y, z),
        phase: i * 0.9,
        speed: 0.35 + (i % 3) * 0.12,
        rotSpeed: new THREE.Vector3(
          0.002 + (i % 3) * 0.001,
          0.003 + (i % 2) * 0.0015,
          0.001
        ),
      });
    }

    // Subtle wireframe rings for depth
    const ringGeo = new THREE.TorusGeometry(8.5, 0.025, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.24,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = Math.PI / 10;
    ring.position.z = -5;
    group.add(ring);

    const ring2Geo = new THREE.TorusGeometry(11.5, 0.02, 16, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xe879f9,
      transparent: true,
      opacity: 0.16,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.y = -Math.PI / 8;
    ring2.position.z = -6;
    group.add(ring2);

    // Connecting lines between nearby nodes
    const linePositions: number[] = [];
    for (let i = 0; i < floatingNodes.length; i += 1) {
      for (let j = i + 1; j < floatingNodes.length; j += 1) {
        const dist = floatingNodes[i].basePos.distanceTo(floatingNodes[j].basePos);
        if (dist < 7.2) {
          linePositions.push(
            floatingNodes[i].basePos.x,
            floatingNodes[i].basePos.y,
            floatingNodes[i].basePos.z,
            floatingNodes[j].basePos.x,
            floatingNodes[j].basePos.y,
            floatingNodes[j].basePos.z
          );
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3)
    );
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.22,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    // Ambient particles
    const particleCount = 140;
    const particleCoords = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      particleCoords[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 32;
      particleCoords[i * 3 + 1] = (Math.sin(i * 78.233) * 43758.5453 % 1) * 20;
      particleCoords[i * 3 + 2] = -10 + Math.abs(Math.sin(i * 39.425)) * 12;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particleCoords, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: 0xc7d2fe,
      size: 0.1,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Smooth mouse parallax
    let targetRotX = 0;
    let targetRotY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetRotY = nx * 0.22;
      targetRotX = ny * 0.12;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        group.rotation.y += (targetRotY - group.rotation.y) * 0.04;
        group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
        ring.rotation.z = t * 0.06;
        ring2.rotation.z = -t * 0.04;
        particles.rotation.y = t * 0.015;

        for (const n of floatingNodes) {
          n.mesh.rotation.x += n.rotSpeed.x;
          n.mesh.rotation.y += n.rotSpeed.y;
          n.mesh.position.y = n.basePos.y + Math.sin(t * n.speed + n.phase) * 0.35;
        }
      }
      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderFrame();
    } else {
      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        renderFrame();
      };
      animate();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);

      geometries.forEach((g) => g.dispose());
      ringGeo.dispose();
      ring2Geo.dispose();
      ringMat.dispose();
      ring2Mat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      for (const n of floatingNodes) {
        (n.mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
