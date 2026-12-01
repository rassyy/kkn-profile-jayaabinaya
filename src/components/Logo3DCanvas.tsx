"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Image from "next/image";

interface Logo3DCanvasProps {
  exploded: boolean;
  scrollProgressRef?: React.RefObject<number>;
}

const LAYER_CONFIG = [
  {
    src: "/images/logo/setengah-lingkaran.png",
    baseZ: -0.22,
    explodedZ: -1.0,
    explodedY: 0.16,
    explodedX: 0,
  },
  {
    src: "/images/logo/gunung.png",
    baseZ: -0.06,
    explodedZ: -0.34,
    explodedY: 0.02,
    explodedX: 0.08,
  },
  {
    src: "/images/logo/padi.png",
    baseZ: 0.1,
    explodedZ: 0.36,
    explodedY: 0.04,
    explodedX: -0.16,
  },
  {
    src: "/images/logo/tangan.png",
    baseZ: 0.24,
    explodedZ: 0.96,
    explodedY: -0.15,
    explodedX: 0.04,
  },
];

export function Logo3DCanvas({
  exploded,
  scrollProgressRef,
}: Logo3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const explodedRef = useRef(exploded);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0, 7.6);

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Subtle Architectural Orbital Rings
    const ringGeo1 = new THREE.TorusGeometry(2.08, 0.009, 16, 128);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x0d4f2e,
      transparent: true,
      opacity: 0.2,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    sculpture.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.26, 0.007, 16, 128);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xdf960a,
      transparent: true,
      opacity: 0.34,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.2, 0.4);
    sculpture.add(ring2);

    // Whisper-subtle floating depth motes
    const particleCount = 44;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + Math.random() * 1.15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: 0xdf960a,
      size: 0.045,
      transparent: true,
      opacity: 0.48,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pointsGeo, pointsMat);
    sculpture.add(particles);

    // 4 Aligned Logo Layers on Distinct 3D Z-Planes
    const loader = new THREE.TextureLoader();
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const planeGeo = new THREE.PlaneGeometry(3.25, 3.25);

    const layerMeshes: THREE.Mesh[] = LAYER_CONFIG.map((cfg, idx) => {
      const tex = loader.load(cfg.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAnisotropy);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        alphaTest: 0.015,
      });
      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.position.z = cfg.baseZ;
      mesh.renderOrder = idx + 1;
      sculpture.add(mesh);
      return mesh;
    });

    // Soft Floating Ground Shadow
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, "rgba(10, 36, 22, 0.14)");
      grad.addColorStop(0.55, "rgba(10, 36, 22, 0.05)");
      grad.addColorStop(1, "rgba(10, 36, 22, 0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.1, 0.85);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, -2.05, -0.3);
    scene.add(shadowMesh);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let hoverX = 0;
    let hoverY = 0;
    let currentRotY = 0;
    let currentRotX = 0;

    const el = renderer.domElement;
    el.style.touchAction = "pan-y";
    el.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      el.style.cursor = "grabbing";
      el.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragRotY += dx * 0.012;
        dragRotX = Math.max(-0.65, Math.min(0.65, dragRotX + dy * 0.008));
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      el.style.cursor = "grab";
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollP = scrollProgressRef?.current ?? 0;
      const explodeFactor = Math.max(explodedRef.current ? 1 : 0, scrollP * 0.92);

      if (!isDragging) {
        dragRotY *= 0.965;
        dragRotX *= 0.965;
      }

      const scrollOrbitY = scrollP * 0.85;
      const scrollOrbitX = scrollP * 0.18;

      const ambientY =
        (explodedRef.current ? 0.55 : 0) +
        Math.sin(t * 0.48) * 0.15 +
        scrollOrbitY;
      const ambientX =
        (explodedRef.current ? 0.12 : 0) +
        Math.cos(t * 0.36) * 0.05 +
        scrollOrbitX;

      const targetY = ambientY + dragRotY + hoverX * 0.28;
      const targetX = ambientX + dragRotX + hoverY * 0.18;

      currentRotY += (targetY - currentRotY) * 0.085;
      currentRotX += (targetX - currentRotX) * 0.085;

      sculpture.rotation.y = currentRotY;
      sculpture.rotation.x = currentRotX;
      sculpture.position.y = Math.sin(t * 1.15) * 0.08;

      for (let i = 0; i < layerMeshes.length; i++) {
        const mesh = layerMeshes[i];
        const cfg = LAYER_CONFIG[i];
        const tz = cfg.baseZ + (cfg.explodedZ - cfg.baseZ) * explodeFactor;
        const ty = cfg.explodedY * explodeFactor;
        const tx = cfg.explodedX * explodeFactor;
        mesh.position.z += (tz - mesh.position.z) * 0.095;
        mesh.position.y += (ty - mesh.position.y) * 0.095;
        mesh.position.x += (tx - mesh.position.x) * 0.095;
      }

      ring1.rotation.z = t * 0.14 + scrollP * 1.2;
      ring2.rotation.z = -t * 0.11 - scrollP * 0.9;
      particles.rotation.y = t * 0.05 + scrollP * 0.6;

      const shadowScale = 1 - Math.sin(t * 1.15) * 0.04;
      shadowMesh.scale.set(shadowScale, shadowScale, 1);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("pointerleave", onPointerLeave);
      planeGeo.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      layerMeshes.forEach((m) => {
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.dispose();
      });
      renderer.dispose();
    };
  }, [scrollProgressRef]);

  if (webglFailed) {
    return (
      <div className="relative mx-auto aspect-square w-full max-w-[380px]">
        <Image
          src="/images/logo/emblem-full.png"
          alt="Logo KKM Jaya Abinaya"
          fill
          priority
          sizes="380px"
          className="object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-cursor="DRAG 3D"
      aria-label="Logo 3D interaktif KKM Jaya Abinaya — geser untuk memutar"
      className="relative mx-auto aspect-square w-full max-w-[470px] select-none"
    />
  );
}
