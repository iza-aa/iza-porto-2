"use client";

import { useEffect, useRef, useSyncExternalStore, type ElementRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

import { prefersReducedMotion } from "@/lib/motion";

import styles from "./blank-object-3d.module.css";

gsap.registerPlugin(ScrollTrigger);

const LINE_COLOR = new THREE.Color("#dcd4c6");
const SIGNAL_COLOR = new THREE.Color("#c93624");

function BlankMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<ElementRef<typeof MeshDistortMaterial>>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: "#hero",
      endTrigger: "#paint",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => trigger.kill();
  }, []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const material = materialRef.current as unknown as {
      distort: number;
      color: THREE.Color;
    } | null;
    if (!mesh || !material) {
      return;
    }

    const progress = progressRef.current;
    mesh.rotation.y += delta * (0.15 + progress * 0.35);
    mesh.rotation.x += delta * 0.05;
    material.distort = 0.3 + progress * 0.25;
    material.color.copy(LINE_COLOR).lerp(SIGNAL_COLOR, progress);
  });

  return (
    <Sphere ref={meshRef} args={[1.4, 64, 64]}>
      <MeshDistortMaterial ref={materialRef} speed={2} roughness={0.4} />
    </Sphere>
  );
}

function subscribeNoop() {
  return () => {};
}

function getMountedSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function BlankObject3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(subscribeNoop, getMountedSnapshot, getServerSnapshot);

  useEffect(() => {
    const container = containerRef.current;
    if (!mounted || !container) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(container, { opacity: 0 });

      ScrollTrigger.create({
        trigger: "#hero",
        start: "top bottom",
        onEnter: () => gsap.to(container, { opacity: 1, duration: 0.5 }),
        onLeaveBack: () => gsap.to(container, { opacity: 0, duration: 0.3 }),
      });

      ScrollTrigger.create({
        trigger: "#paint",
        start: "bottom 60%",
        onEnter: () => gsap.to(container, { opacity: 0, duration: 0.5 }),
        onLeaveBack: () => gsap.to(container, { opacity: 1, duration: 0.3 }),
      });
    });

    return () => ctx.revert();
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  const canRender3D = typeof window.ResizeObserver === "function";

  if (prefersReducedMotion() || !canRender3D) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={styles.stage}
      aria-hidden="true"
      data-gsap="global-blank-object-3d"
    >
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 2, 3]} intensity={1.2} />
        <BlankMesh />
      </Canvas>
    </div>
  );
}
