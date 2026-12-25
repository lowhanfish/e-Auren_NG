"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useThemeStore } from "@/store/useThemeStore";
import type { ThemeMode, ThemePalette } from "@/types/global";

const THREE_COLORS: Record<ThemePalette, { light: [number, number]; dark: [number, number] }> = {
  blue: { light: [0x0284c7, 0x0ea5e9], dark: [0x38bdf8, 0x7dd3fc] },
  gold: { light: [0x885e22, 0xb58842], dark: [0xe8c48a, 0xe8c48a] },
  silver: { light: [0x475569, 0x64748b], dark: [0xcbd5e1, 0x94a3b8] },
  amber: { light: [0xa1820b, 0xeab308], dark: [0xf6e05e, 0xfef08a] },
  green: { light: [0x059669, 0x10b981], dark: [0x34d399, 0x6ee7b7] },
  maroon: { light: [0x7f1d2d, 0x9b2236], dark: [0xe38896, 0xe38896] },
};

export function HeroThreeCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mode = useThemeStore((s) => s.mode);
  const palette = useThemeStore((s) => s.palette);
  const matRef = useRef<{ ring: THREE.MeshBasicMaterial; pts: THREE.PointsMaterial } | null>(null);

  useEffect(() => {
    const mats = matRef.current;
    if (!mats) return;
    const [ringHex, ptHex] = THREE_COLORS[palette][mode];
    mats.ring.color.setHex(ringHex);
    mats.ring.opacity = mode === "dark" ? 0.25 : 0.18;
    mats.pts.color.setHex(ptHex);
    mats.pts.opacity = mode === "dark" ? 0.56 : 0.36;
  }, [mode, palette]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    try {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      camera.position.set(0, 0, 9);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      const initialMode = (document.documentElement.getAttribute("data-theme") as ThemeMode) || "dark";
      const initialPalette = (document.documentElement.getAttribute("data-palette") as ThemePalette) || "silver";
      const [ringHex, ptHex] = (THREE_COLORS[initialPalette] ?? THREE_COLORS.silver)[initialMode];

      const rMat = new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: initialMode === "dark" ? 0.25 : 0.18,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.013, 16, 140), rMat);
      ring.position.set(2.8, 0, -2.2);
      ring.rotation.x = Math.PI / 2.7;
      scene.add(ring);

      const count = 190;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({
        color: ptHex,
        size: 0.05,
        transparent: true,
        opacity: initialMode === "dark" ? 0.56 : 0.36,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      matRef.current = { ring: rMat, pts: pMat };

      let tx = 0;
      let ty = 0;
      const onPointerMove = (e: PointerEvent) => {
        tx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.28;
        ty = -((e.clientY / window.innerHeight) * 2 - 1) * 0.2;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0 && renderer) {
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
          }
        }
      });
      ro.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        const t = clock.getElapsedTime();
        particles.rotation.y = t * 0.025;
        particles.rotation.x = Math.sin(t * 0.06) * 0.04;
        ring.rotation.z = t * 0.12;
        camera.position.x += (tx - camera.position.x) * 0.04;
        camera.position.y += (ty - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        renderer?.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove);
        ro.disconnect();
        pGeo.dispose();
        pMat.dispose();
        ring.geometry.dispose();
        rMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
        matRef.current = null;
      };
    } catch {
      return undefined;
    }
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" />;
}
