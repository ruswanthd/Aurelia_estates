import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PropertyItem } from '../data/estates';

interface PropertyPreview3DProps {
  category: PropertyItem['category'];
}

export function PropertyPreview3D({ category }: PropertyPreview3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    const isMobile = window.innerWidth < 768 || !window.matchMedia('(pointer: fine)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    scene.add(new THREE.AmbientLight(0x3b4054, 1.3));
    const key = new THREE.DirectionalLight(0xffdfb3, 2.6);
    key.position.set(6, 9, 6);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x6988d4, 1.5);
    rim.position.set(-7, 4, -5);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const stoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd5c8b4, roughness: 0.48, metalness: 0.08 })
    );
    const darkMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x181922, roughness: 0.65, metalness: 0.25 })
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.92 })
    );
    const glassMat = trackMat(
      isMobile
        ? new THREE.MeshStandardMaterial({
            color: 0x8bb6db,
            transparent: true,
            opacity: 0.38,
            roughness: 0.08,
            metalness: 0.25,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0x8bb6db,
            transparent: true,
            opacity: 0.38,
            roughness: 0.06,
            metalness: 0.15,
          })
    );
    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe0ad,
        emissive: new THREE.Color(0xffa43c),
        emissiveIntensity: 1.5,
      })
    );
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x164a6c,
        emissive: new THREE.Color(0x0c2c42),
        emissiveIntensity: 0.7,
        roughness: 0.1,
        metalness: 0.5,
      })
    );

    const box = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material
    ) => {
      const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
      m.position.set(x, y, z);
      group.add(m);
      return m;
    };

    // Architectural Turntable Plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.4, 3.6, 0.22, 64)),
      darkMat
    );
    plinth.position.y = -0.35;
    group.add(plinth);

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.52, 0.02, 8, 96)),
      goldMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.24;
    group.add(ring);

    if (category === 'Penthouse') {
      // Sculptural Triplex Sky Tower Crown
      box(3.0, 1.3, 2.6, 0, 0.4, 0, darkMat);
      box(2.7, 1.15, 2.7, 0, 0.45, 0, glassMat);
      box(3.3, 0.12, 2.9, 0.15, 1.12, 0, stoneMat);
      box(3.34, 0.04, 2.94, 0.15, 1.06, 0, goldMat);

      box(2.3, 1.0, 2.1, 0.2, 1.68, -0.1, glassMat);
      box(1.5, 0.85, 1.3, 0.2, 1.65, -0.1, glowMat);
      box(2.9, 0.14, 2.5, 0.2, 2.24, -0.1, stoneMat);

      // Rooftop Sky Terrace & Infinity Plunge Pool
      box(1.3, 0.1, 0.9, -0.75, 2.34, 0.45, waterMat);
      box(0.06, 0.8, 0.06, 0.95, 2.65, -0.65, goldMat);
    } else if (category === 'Himalayan Retreat') {
      // Dramatic Angled Himalayan Chalet & Steaming Hydro-Spa
      box(4.2, 0.22, 3.2, 0, -0.1, 0, darkMat);
      box(2.8, 1.05, 2.1, -0.1, 0.55, -0.2, darkMat);
      box(2.4, 0.92, 2.15, -0.1, 0.55, -0.15, glassMat);
      box(1.6, 0.78, 0.1, -0.1, 0.52, -0.8, glowMat);

      // Pitched architectural roof wing
      const roof1 = box(3.6, 0.14, 2.7, -0.15, 1.35, -0.15, stoneMat);
      roof1.rotation.z = 0.22;
      const roof2 = box(2.4, 0.12, 2.2, 0.8, 1.48, 0.1, darkMat);
      roof2.rotation.z = -0.26;

      // Outdoor Spa Pool
      box(1.6, 0.14, 1.1, 1.1, 0.04, 0.85, waterMat);
      box(1.66, 0.04, 1.16, 1.1, 0.1, 0.85, goldMat);
    } else {
      // Coastal Cantilever Villa
      box(4.6, 0.18, 3.4, 0, -0.12, 0, stoneMat);
      box(2.6, 0.1, 1.3, 0.65, -0.01, 0.9, waterMat);
      box(2.9, 0.95, 1.7, -0.25, 0.45, -0.5, glassMat);
      box(2.1, 0.82, 0.1, -0.25, 0.45, -1.15, glowMat);
      box(4.0, 0.14, 2.3, 0.25, 0.98, -0.3, stoneMat);
      box(4.04, 0.04, 2.34, 0.25, 0.91, -0.3, goldMat);
      box(2.3, 0.82, 1.6, 0.75, 1.46, -0.3, glassMat);
      box(1.6, 0.68, 0.1, 0.75, 1.44, -0.9, glowMat);
      box(2.9, 0.12, 2.0, 0.75, 1.92, -0.3, stoneMat);
    }

    let azimuth = 0.65;
    let elevation = 0.42;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      azimuth -= (e.clientX - lastX) * 0.01;
      elevation = Math.max(0.14, Math.min(1.0, elevation + (e.clientY - lastY) * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const up = () => {
      dragging = false;
    };

    container.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    const onResize = () => {
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!dragging) azimuth += dt * 0.35;

      const r = 6.8;
      camera.position.set(
        Math.sin(azimuth) * Math.cos(elevation) * r,
        Math.sin(elevation) * r + 0.55,
        Math.cos(azimuth) * Math.cos(elevation) * r
      );
      camera.lookAt(0, 0.75, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [category]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y cursor-grab bg-gradient-to-b from-[#13131c] to-[#09090b] active:cursor-grabbing"
      aria-label={`Interactive 3D architectural maquette for ${category}`}
    />
  );
}
