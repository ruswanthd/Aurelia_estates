import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { HIGHLIGHT_ZONES, HighlightZone } from '../data/estates';

export type AnatomyViewMode = 'solid' | 'xray';

interface Anatomy3DCanvasProps {
  activeZoneId: string;
  onSelectZone: (id: string) => void;
  exploded: boolean;
  autoRotate: boolean;
  viewMode: AnatomyViewMode;
  reducedMotion: boolean;
}

export function Anatomy3DCanvas({
  activeZoneId,
  onSelectZone,
  exploded,
  autoRotate,
  viewMode,
  reducedMotion,
}: Anatomy3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [webglError, setWebglError] = useState(false);

  const explodedRef = useRef<boolean>(exploded);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const viewModeRef = useRef<AnatomyViewMode>(viewMode);
  const reducedMotionRef = useRef<boolean>(reducedMotion);

  const cameraTweenRef = useRef<{
    azimuth: number;
    elevation: number;
    lookY: number;
  }>({
    azimuth: 0.72,
    elevation: 0.45,
    lookY: 0.9,
  });

  // Smooth GSAP camera & lookAt tween when active zone changes via click or desktop scroll
  useEffect(() => {
    const zone = HIGHLIGHT_ZONES.find((z) => z.id === activeZoneId);
    if (!zone) return;
    gsap.to(cameraTweenRef.current, {
      azimuth: zone.cameraAzimuth,
      elevation: zone.cameraElevation,
      lookY: 0.55 + zone.focusY * 0.45,
      duration: reducedMotion ? 0 : 0.95,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }, [activeZoneId, reducedMotion]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    const isMobile = window.innerWidth < 768 || !window.matchMedia('(pointer: fine)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const lookTarget = new THREE.Vector3(0, 0.9, 0);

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

    scene.add(new THREE.AmbientLight(0x3a3d4d, 1.25));
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.4);
    keyLight.position.set(7, 10, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6384cc, 1.45);
    fillLight.position.set(-8, 4, -6);
    scene.add(fillLight);

    const warmCoreLight = new THREE.PointLight(0xffb454, 4.2, 9, 1.4);
    warmCoreLight.position.set(0, 1.2, 0);
    scene.add(warmCoreLight);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const tierSubterranean = new THREE.Group();
    const tierPlinthPool = new THREE.Group();
    const tierMainLiving = new THREE.Group();
    const tierSkyCrown = new THREE.Group();
    modelGroup.add(tierSubterranean, tierPlinthPool, tierMainLiving, tierSkyCrown);

    const basaltMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x171820, roughness: 0.72, metalness: 0.18 })
    );
    const travertineMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9cdba, roughness: 0.48, metalness: 0.06 })
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.92 })
    );
    const glassMat = trackMat(
      isMobile
        ? new THREE.MeshStandardMaterial({
            color: 0x89b8dc,
            transparent: true,
            opacity: 0.36,
            roughness: 0.08,
            metalness: 0.25,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0x89b8dc,
            transparent: true,
            opacity: 0.36,
            roughness: 0.06,
            metalness: 0.15,
            side: THREE.DoubleSide,
          })
    );
    const glowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe4b3,
        emissive: new THREE.Color(0xffaa44),
        emissiveIntensity: 1.5,
      })
    );
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x184b6e,
        emissive: new THREE.Color(0x0d2d44),
        emissiveIntensity: 0.75,
        roughness: 0.1,
        metalness: 0.45,
        transparent: true,
        opacity: 0.88,
      })
    );

    const xrayBodyMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x1b2b4a,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      })
    );
    const xrayGoldMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      })
    );
    const wireEdgeMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.22 })
    );

    const meshPairs: { mesh: THREE.Mesh; solid: THREE.Material; xray: THREE.Material }[] = [];

    const makeBox = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      xrayMat: THREE.Material = xrayBodyMat
    ) => {
      const boxGeo = trackGeo(new THREE.BoxGeometry(w, h, d));
      const m = new THREE.Mesh(boxGeo, mat);
      m.position.set(x, y, z);
      parent.add(m);
      meshPairs.push({ mesh: m, solid: mat, xray: xrayMat });

      const edges = new THREE.LineSegments(
        trackGeo(new THREE.EdgesGeometry(boxGeo)),
        wireEdgeMat
      );
      edges.position.set(x, y, z);
      parent.add(edges);
      return m;
    };

    makeBox(tierSubterranean, 4.6, 0.52, 3.6, 0, -0.35, 0, basaltMat);
    makeBox(tierSubterranean, 1.8, 0.14, 1.4, -1.1, -0.05, -0.4, waterMat, xrayGoldMat);
    makeBox(tierSubterranean, 2.0, 0.04, 1.5, 1.0, -0.08, 0.4, glowMat, xrayGoldMat);

    makeBox(tierPlinthPool, 5.2, 0.18, 4.2, 0, 0.2, 0.2, travertineMat);
    makeBox(tierPlinthPool, 2.9, 0.12, 1.5, 0.9, 0.3, 1.45, waterMat, xrayGoldMat);
    makeBox(tierPlinthPool, 2.96, 0.05, 0.05, 0.9, 0.34, 2.22, goldMat, xrayGoldMat);

    makeBox(tierMainLiving, 3.8, 1.12, 2.4, -0.25, 0.9, -0.2, glassMat);
    makeBox(tierMainLiving, 1.4, 1.04, 1.0, 0.1, 0.88, -0.75, basaltMat);
    makeBox(tierMainLiving, 1.35, 0.82, 0.08, 0.1, 0.86, -0.22, glowMat, xrayGoldMat);
    for (const [cx, cz] of [
      [-2.05, 0.92],
      [-0.25, 0.92],
      [1.55, 0.92],
      [1.55, -1.32],
      [-2.05, -1.32],
    ]) {
      makeBox(tierMainLiving, 0.08, 1.16, 0.08, cx, 0.9, cz, goldMat, xrayGoldMat);
    }

    makeBox(tierSkyCrown, 5.1, 0.16, 3.2, 0.25, 1.56, -0.1, travertineMat);
    makeBox(tierSkyCrown, 5.14, 0.04, 3.24, 0.25, 1.49, -0.1, goldMat, xrayGoldMat);
    makeBox(tierSkyCrown, 2.7, 0.82, 2.0, 0.75, 2.05, -0.25, glassMat);
    makeBox(tierSkyCrown, 1.8, 0.68, 0.08, 0.75, 2.02, -1.0, glowMat, xrayGoldMat);
    makeBox(tierSkyCrown, 3.5, 0.14, 2.5, 0.75, 2.52, -0.25, travertineMat);

    const heliRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.62, 0.025, 10, 48)),
      goldMat
    );
    heliRing.rotation.x = Math.PI / 2;
    heliRing.position.set(-0.9, 1.67, -0.7);
    tierSkyCrown.add(heliRing);
    meshPairs.push({ mesh: heliRing, solid: goldMat, xray: xrayGoldMat });

    const guideMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.0 })
    );
    for (const [gx, gz] of [
      [-2.05, 0.92],
      [1.55, 0.92],
      [1.55, -1.32],
      [-2.05, -1.32],
    ]) {
      const lineGeo = trackGeo(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(gx, -0.7, gz),
          new THREE.Vector3(gx, 3.9, gz),
        ])
      );
      modelGroup.add(new THREE.Line(lineGeo, guideMat));
    }

    const gridHelper = new THREE.GridHelper(10, 20, 0xd4af37, 0x262632);
    gridHelper.position.y = -0.82;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    modelGroup.add(gridHelper);

    const baseRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.1, 0.015, 8, 96)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.3 }))
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.78;
    modelGroup.add(baseRing);

    // Smooth touch/pointer orbit with pointercancel cleanup & GSAP tween cancellation
    let currentAzimuth = 0.72;
    let currentElevation = 0.45;
    let currentLookY = 0.9;
    let isDragging = false;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      // Cancel any active zone-focus tween immediately so finger drag never fights camera
      gsap.killTweensOf(cameraTweenRef.current);
      isDragging = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) {
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const sensX = isMobile ? 0.0095 : 0.0075;
      const sensY = isMobile ? 0.0065 : 0.0055;
      cameraTweenRef.current.azimuth -= dx * sensX;
      cameraTweenRef.current.elevation = Math.max(
        0.14,
        Math.min(1.02, cameraTweenRef.current.elevation + dy * sensY)
      );
    };
    const stopDrag = () => {
      isDragging = false;
      activePointerId = null;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    let isVisible = true;
    let isTabVisible = !document.hidden;

    const visObs = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    visObs.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const clock = new THREE.Clock();
    let rafId = 0;
    let explodeFactor = 0;
    let lastAppliedMode: AnatomyViewMode = 'solid';
    const tmpProj = new THREE.Vector3();

    const zoneTierOffset = (zone: HighlightZone, exp: number) => {
      switch (zone.id) {
        case 'thermal-spa':
          return -0.75 * exp;
        case 'infinity-horizon':
          return -0.15 * exp;
        case 'curtain-glazing':
        case 'biometric-core':
          return 0.45 * exp;
        case 'sky-pavilion':
        case 'private-helipad':
          return 1.15 * exp;
        default:
          return 0;
      }
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || !isTabVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (viewModeRef.current !== lastAppliedMode) {
        lastAppliedMode = viewModeRef.current;
        const isXray = lastAppliedMode === 'xray';
        for (const pair of meshPairs) {
          pair.mesh.material = isXray ? pair.xray : pair.solid;
        }
        wireEdgeMat.opacity = isXray ? 0.88 : 0.16;
      }

      if (autoRotateRef.current && !isDragging && !reducedMotionRef.current) {
        cameraTweenRef.current.azimuth += dt * 0.22;
      }

      // Smooth frame easing (0.095 while dragging for snappy response, 0.075 idle)
      const ease = isDragging ? 0.14 : 0.075;
      currentAzimuth += (cameraTweenRef.current.azimuth - currentAzimuth) * ease;
      currentElevation += (cameraTweenRef.current.elevation - currentElevation) * ease;
      currentLookY += (cameraTweenRef.current.lookY - currentLookY) * 0.08;

      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor += (targetExplode - explodeFactor) * 0.08;

      tierSubterranean.position.y = -0.75 * explodeFactor;
      tierPlinthPool.position.y = -0.15 * explodeFactor;
      tierMainLiving.position.y = 0.45 * explodeFactor;
      tierSkyCrown.position.y = 1.15 * explodeFactor;
      guideMat.opacity = explodeFactor * 0.45;

      baseRing.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.015);

      const cw = container.clientWidth || 640;
      const ch = container.clientHeight || 520;
      // Pull camera back slightly on narrow portrait screens so entire 3D monolith fits cleanly
      const baseRadius = cw < 520 ? 11.2 : 8.4;
      const radius = baseRadius + explodeFactor * 1.35;

      camera.position.x = Math.sin(currentAzimuth) * Math.cos(currentElevation) * radius;
      camera.position.y = Math.sin(currentElevation) * radius + 0.65;
      camera.position.z = Math.cos(currentAzimuth) * Math.cos(currentElevation) * radius;
      lookTarget.set(0, currentLookY + explodeFactor * 0.3, 0);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      // Update pin positions directly on DOM nodes (zero React setState, zero CSS vibration!)
      for (let i = 0; i < HIGHLIGHT_ZONES.length; i++) {
        const btn = pinRefs.current[i];
        if (!btn) continue;
        const z = HIGHLIGHT_ZONES[i];
        tmpProj.set(
          z.pinPosition[0],
          z.pinPosition[1] + zoneTierOffset(z, explodeFactor),
          z.pinPosition[2]
        );
        tmpProj.project(camera);
        const x = (tmpProj.x * 0.5 + 0.5) * cw;
        const y = (-tmpProj.y * 0.5 + 0.5) * ch;
        const visible =
          tmpProj.z < 1 && x > 22 && x < cw - 22 && y > 22 && y < ch - 22;

        if (visible) {
          btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'auto';
        } else {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      visObs.disconnect();
      resizeObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#111116]">
        <img
          src="images/sculptural-atrium.jpg"
          alt="Architectural Sanctuary"
          className="h-full w-full object-cover opacity-80"
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none">
      {/* touch-none inside the 3D stage lets mobile users orbit 360° smoothly in any direction without triggering vertical scroll jitter */}
      <div
        ref={containerRef}
        className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Architectural Monolith — Drag to rotate 360 degrees"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {HIGHLIGHT_ZONES.map((pin, idx) => {
          const isActive = pin.id === activeZoneId;
          return (
            <button
              key={pin.id}
              ref={(el) => {
                pinRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectZone(pin.id)}
              style={{ opacity: 0 }}
              aria-label={`Inspect ${pin.title}`}
              className={`absolute left-0 top-0 flex h-8 min-w-[32px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold tracking-wider transition-[background-color,color,border-color,box-shadow] duration-200 sm:h-9 sm:px-3 ${
                isActive
                  ? 'z-20 bg-[#d4af37] text-[#09090b] shadow-[0_0_24px_rgba(212,175,55,0.6)]'
                  : 'z-10 hotspot-pulse border border-[#d4af37]/60 bg-[#09090b]/85 text-[#f5f2eb] hover:border-[#d4af37]'
              }`}
            >
              <span className="tabular-nums">{pin.code}</span>
              {isActive && (
                <span className="hidden text-xs font-semibold tracking-tight md:inline">
                  {pin.title}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
