import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type LightingMood = 'day' | 'dusk' | 'night';
export type CameraPreset = 'aerial' | 'poolside' | 'cantilever' | 'courtyard';

interface HeroVilla3DProps {
  mood: LightingMood;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  resetSignal: number;
  reducedMotion: boolean;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { azimuth: number; elevation: number; radiusScale: number; focusY: number }
> = {
  aerial: { azimuth: 0.58, elevation: 0.28, radiusScale: 1.0, focusY: 0.95 },
  poolside: { azimuth: 0.12, elevation: 0.14, radiusScale: 0.82, focusY: 0.65 },
  cantilever: { azimuth: 1.18, elevation: 0.22, radiusScale: 0.88, focusY: 1.45 },
  courtyard: { azimuth: -0.78, elevation: 0.38, radiusScale: 0.92, focusY: 1.05 },
};

const MOOD_PRESETS: Record<
  LightingMood,
  {
    bgFog: [number, number, number];
    skyTop: [number, number, number];
    skyHorizon: [number, number, number];
    ambientColor: [number, number, number];
    ambientIntensity: number;
    keyColor: [number, number, number];
    keyIntensity: number;
    keyPos: [number, number, number];
    rimColor: [number, number, number];
    rimIntensity: number;
    interiorGlow: number;
    waterTint: [number, number, number];
    starOpacity: number;
  }
> = {
  day: {
    bgFog: [0.09, 0.11, 0.15],
    skyTop: [0.11, 0.17, 0.28],
    skyHorizon: [0.36, 0.33, 0.29],
    ambientColor: [0.46, 0.45, 0.44],
    ambientIntensity: 1.35,
    keyColor: [1.0, 0.94, 0.84],
    keyIntensity: 3.1,
    keyPos: [11, 13, 8],
    rimColor: [0.65, 0.78, 0.95],
    rimIntensity: 1.4,
    interiorGlow: 0.55,
    waterTint: [0.1, 0.24, 0.34],
    starOpacity: 0.06,
  },
  dusk: {
    bgFog: [0.05, 0.04, 0.07],
    skyTop: [0.03, 0.04, 0.09],
    skyHorizon: [0.34, 0.18, 0.14],
    ambientColor: [0.22, 0.18, 0.24],
    ambientIntensity: 0.95,
    keyColor: [1.0, 0.72, 0.42],
    keyIntensity: 2.7,
    keyPos: [12, 6, 7],
    rimColor: [0.83, 0.69, 0.22],
    rimIntensity: 1.85,
    interiorGlow: 1.45,
    waterTint: [0.12, 0.11, 0.14],
    starOpacity: 0.52,
  },
  night: {
    bgFog: [0.02, 0.03, 0.06],
    skyTop: [0.01, 0.02, 0.05],
    skyHorizon: [0.06, 0.1, 0.2],
    ambientColor: [0.1, 0.15, 0.23],
    ambientIntensity: 0.85,
    keyColor: [0.65, 0.77, 1.0],
    keyIntensity: 1.85,
    keyPos: [-9, 12, 9],
    rimColor: [0.44, 0.59, 0.88],
    rimIntensity: 1.85,
    interiorGlow: 1.95,
    waterTint: [0.04, 0.08, 0.16],
    starOpacity: 0.95,
  },
};

export function HeroVilla3D({
  mood,
  cameraPreset,
  autoRotate,
  resetSignal,
  reducedMotion,
}: HeroVilla3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const autoRotateRef = useRef<boolean>(autoRotate);
  const reducedMotionRef = useRef<boolean>(reducedMotion);

  // Refs to scene lighting objects so GSAP can tween Day/Dusk/Night directly
  const moodRigRef = useRef<{
    fog: THREE.FogExp2;
    skyUniforms: { uTopColor: { value: THREE.Vector3 }; uHorizonColor: { value: THREE.Vector3 } };
    ambientLight: THREE.AmbientLight;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    interiorGlowMat: THREE.MeshStandardMaterial;
    waterUniforms: { uTime: { value: number }; uTint: { value: THREE.Vector3 } };
    starMat: THREE.PointsMaterial;
  } | null>(null);

  const cameraCtrlRef = useRef<{
    dragAzimuth: number;
    dragElevation: number;
    radiusScale: number;
    focusY: number;
  }>({
    dragAzimuth: CAMERA_PRESETS.aerial.azimuth,
    dragElevation: CAMERA_PRESETS.aerial.elevation,
    radiusScale: 1,
    focusY: 0.95,
  });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  // GSAP-tweened Day / Dusk / Night sky, lights, and emissive window glow
  useEffect(() => {
    const rig = moodRigRef.current;
    if (!rig) return;
    const target = MOOD_PRESETS[mood];
    const dur = reducedMotion ? 0 : 1.15;

    gsap.to(rig.fog.color, {
      r: target.bgFog[0],
      g: target.bgFog[1],
      b: target.bgFog[2],
      duration: dur,
      ease: 'power2.out',
    });
    gsap.to(rig.skyUniforms.uTopColor.value, {
      x: target.skyTop[0],
      y: target.skyTop[1],
      z: target.skyTop[2],
      duration: dur,
      ease: 'power2.out',
    });
    gsap.to(rig.skyUniforms.uHorizonColor.value, {
      x: target.skyHorizon[0],
      y: target.skyHorizon[1],
      z: target.skyHorizon[2],
      duration: dur,
      ease: 'power2.out',
    });
    gsap.to(rig.ambientLight.color, {
      r: target.ambientColor[0],
      g: target.ambientColor[1],
      b: target.ambientColor[2],
      duration: dur,
    });
    gsap.to(rig.ambientLight, { intensity: target.ambientIntensity, duration: dur });

    gsap.to(rig.keyLight.color, {
      r: target.keyColor[0],
      g: target.keyColor[1],
      b: target.keyColor[2],
      duration: dur,
    });
    gsap.to(rig.keyLight, { intensity: target.keyIntensity, duration: dur });
    gsap.to(rig.keyLight.position, {
      x: target.keyPos[0],
      y: target.keyPos[1],
      z: target.keyPos[2],
      duration: dur,
      ease: 'power2.out',
    });

    gsap.to(rig.rimLight.color, {
      r: target.rimColor[0],
      g: target.rimColor[1],
      b: target.rimColor[2],
      duration: dur,
    });
    gsap.to(rig.rimLight, { intensity: target.rimIntensity, duration: dur });
    gsap.to(rig.interiorGlowMat, {
      emissiveIntensity: target.interiorGlow,
      duration: dur,
    });
    gsap.to(rig.waterUniforms.uTint.value, {
      x: target.waterTint[0],
      y: target.waterTint[1],
      z: target.waterTint[2],
      duration: dur,
    });
    gsap.to(rig.starMat, { opacity: target.starOpacity, duration: dur });
  }, [mood, reducedMotion]);

  // Camera Preset transition via GSAP
  useEffect(() => {
    const p = CAMERA_PRESETS[cameraPreset];
    gsap.to(cameraCtrlRef.current, {
      dragAzimuth: p.azimuth,
      dragElevation: p.elevation,
      radiusScale: p.radiusScale,
      focusY: p.focusY,
      duration: reducedMotion ? 0 : 1.1,
      ease: 'power3.out',
    });
  }, [cameraPreset, resetSignal, reducedMotion]);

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768 || !window.matchMedia('(pointer: fine)').matches;

    // Adaptive pixel ratio & shadow pass for locked 60fps on iOS/Android & crisp desktop
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const presetInit = MOOD_PRESETS[mood];
    const fog = new THREE.FogExp2(
      new THREE.Color(...presetInit.bgFog).getHex(),
      0.024
    );
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 140);
    const lookTarget = new THREE.Vector3(0, 0.95, 0);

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

    // Sky Dome Shader
    const skyUniforms = {
      uTopColor: { value: new THREE.Vector3(...presetInit.skyTop) },
      uHorizonColor: { value: new THREE.Vector3(...presetInit.skyHorizon) },
    };
    const skyMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float factor = pow(clamp(h * 1.4 + 0.15, 0.0, 1.0), 0.75);
            vec3 col = mix(uHorizonColor, uTopColor, factor);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    scene.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(65, 32, 24)), skyMat));

    // Starfield (adaptive count for mobile vs desktop)
    const starCount = isMobile ? 180 : 420;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 46 + Math.random() * 8;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 2;
      starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xf7ebd2,
        size: 0.14,
        transparent: true,
        opacity: presetInit.starOpacity,
      })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      new THREE.Color(...presetInit.ambientColor),
      presetInit.ambientIntensity
    );
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(
      new THREE.Color(...presetInit.keyColor),
      presetInit.keyIntensity
    );
    keyLight.position.set(...presetInit.keyPos);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      new THREE.Color(...presetInit.rimColor),
      presetInit.rimIntensity
    );
    rimLight.position.set(-10, 6, -9);
    scene.add(rimLight);

    const warmLight1 = new THREE.PointLight(0xffb85c, 4.8, 11, 1.5);
    warmLight1.position.set(0.2, 1.15, 0.3);
    scene.add(warmLight1);

    const warmLight2 = new THREE.PointLight(0xffa747, 4.0, 10, 1.5);
    warmLight2.position.set(1.4, 2.35, -0.35);
    scene.add(warmLight2);

    const fireLight = new THREE.PointLight(0xff7722, 2.6, 6, 1.8);
    fireLight.position.set(-2.5, 0.9, 2.15);
    scene.add(fireLight);

    const villaGroup = new THREE.Group();
    villaGroup.position.set(0, -0.35, 0);
    scene.add(villaGroup);

    const basaltMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x16171d, roughness: 0.78, metalness: 0.14 })
    );
    const travertineMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd6cab8, roughness: 0.52, metalness: 0.05 })
    );
    const darkBronzeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2a241d, roughness: 0.34, metalness: 0.85 })
    );
    const goldTrimMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.92 })
    );
    const glassMat = trackMat(
      isMobile
        ? new THREE.MeshStandardMaterial({
            color: 0x92b8da,
            transparent: true,
            opacity: 0.36,
            roughness: 0.08,
            metalness: 0.25,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0x92b8da,
            transparent: true,
            opacity: 0.35,
            roughness: 0.05,
            metalness: 0.18,
            reflectivity: 0.96,
            ior: 1.52,
            side: THREE.DoubleSide,
          })
    );
    const interiorGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe4b8,
        emissive: new THREE.Color(0xff9d3b),
        emissiveIntensity: presetInit.interiorGlow,
        roughness: 0.4,
      })
    );
    const warmCoveMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd788,
        emissive: new THREE.Color(0xffb44d),
        emissiveIntensity: 1.9,
        roughness: 0.2,
      })
    );
    const foliageMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x203227, roughness: 0.85, metalness: 0.04 })
    );

    const addBox = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      cast = true,
      receive = true
    ) => {
      const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    };

    // Cliffside Plinth & Terrace
    addBox(villaGroup, 10.8, 0.55, 8.8, 0, -0.35, 0.35, basaltMat, false, true);
    addBox(villaGroup, 9.2, 0.3, 7.2, 0.1, 0.08, 0.4, basaltMat, true, true);
    addBox(villaGroup, 9.24, 0.04, 7.24, 0.1, -0.06, 0.4, warmCoveMat, false, false);
    addBox(villaGroup, 8.6, 0.14, 6.6, 0.1, 0.3, 0.35, travertineMat, true, true);

    const reflectionDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(15, 64)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x070a10,
          roughness: 0.12,
          metalness: 0.85,
          transparent: true,
          opacity: 0.65,
        })
      )
    );
    reflectionDisc.rotation.x = -Math.PI / 2;
    reflectionDisc.position.y = -0.62;
    villaGroup.add(reflectionDisc);

    // Infinity Pool Shader
    const waterUniforms = {
      uTime: { value: 0 },
      uTint: { value: new THREE.Vector3(...presetInit.waterTint) },
    };
    const waterShaderMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: waterUniforms,
        transparent: true,
        vertexShader: `
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 pos = position;
            float wave = sin(pos.x * 3.5 + uTime * 1.6) * 0.016
                       + cos(pos.y * 4.4 - uTime * 1.2) * 0.013;
            pos.z += wave;
            vWave = wave;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uTint;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            float shimmer = smoothstep(0.008, 0.026, vWave);
            float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x)
                       * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
            vec3 goldReflect = vec3(0.88, 0.71, 0.36) * shimmer * 0.62;
            vec3 cyanEdge = vec3(0.18, 0.48, 0.66) * (1.0 - edge) * 0.42;
            vec3 col = uTint + goldReflect + cyanEdge;
            gl_FragColor = vec4(col, 0.92);
          }
        `,
      })
    );
    const poolMesh = new THREE.Mesh(
      trackGeo(
        new THREE.PlaneGeometry(4.8, 2.3, isMobile ? 22 : 44, isMobile ? 12 : 24)
      ),
      waterShaderMat
    );
    poolMesh.rotation.x = -Math.PI / 2;
    poolMesh.position.set(1.25, 0.39, 2.25);
    villaGroup.add(poolMesh);

    addBox(villaGroup, 4.86, 0.16, 0.06, 1.25, 0.32, 3.42, goldTrimMat, false, false);

    // Waterfall Shader
    const waterfallUniforms = { uTime: { value: 0 } };
    const waterfallMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: waterfallUniforms,
        transparent: true,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float flow = fract(vUv.y * 5.0 + uTime * 1.45);
            float streak = sin(vUv.x * 46.0 + sin(vUv.y * 8.0 + uTime * 2.0)) * 0.5 + 0.5;
            float highlight = smoothstep(0.55, 0.95, streak) * (0.55 + 0.45 * sin(flow * 6.2831));
            vec3 base = vec3(0.12, 0.32, 0.48);
            vec3 foam = vec3(0.92, 0.84, 0.66);
            vec3 col = mix(base, foam, highlight * 0.58);
            float alpha = 0.68 * smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
            gl_FragColor = vec4(col, alpha + 0.25);
          }
        `,
      })
    );
    const waterfallMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.78, 0.96, 16, 16)),
      waterfallMat
    );
    waterfallMesh.position.set(1.25, -0.15, 3.46);
    villaGroup.add(waterfallMesh);

    // Fire-pit & Pavilion
    addBox(villaGroup, 1.45, 0.14, 1.45, -2.4, 0.42, 2.15, basaltMat);
    addBox(villaGroup, 0.58, 0.18, 0.58, -2.4, 0.54, 2.15, darkBronzeMat);
    addBox(villaGroup, 0.32, 0.08, 0.32, -2.4, 0.64, 2.15, warmCoveMat, false, false);

    addBox(villaGroup, 5.4, 1.55, 0.28, -0.35, 1.14, -1.65, travertineMat);
    addBox(villaGroup, 0.3, 1.55, 2.8, -2.9, 1.14, -0.35, travertineMat);
    for (const [cx, cz] of [
      [-2.7, 1.0],
      [-0.4, 1.0],
      [2.2, 1.0],
      [2.2, -1.55],
    ]) {
      addBox(villaGroup, 0.1, 1.55, 0.1, cx, 1.14, cz, darkBronzeMat);
    }
    addBox(villaGroup, 5.05, 1.48, 0.04, -0.32, 1.12, 1.0, glassMat, false, false);
    addBox(villaGroup, 0.04, 1.48, 2.55, 2.2, 1.12, -0.28, glassMat, false, false);
    addBox(villaGroup, 3.2, 1.25, 0.08, -0.2, 1.05, -1.42, interiorGlowMat, false, false);
    addBox(villaGroup, 1.6, 0.18, 0.75, -0.4, 0.52, -0.15, darkBronzeMat);
    addBox(villaGroup, 0.45, 1.42, 0.45, -1.9, 1.08, -0.65, basaltMat);
    addBox(villaGroup, 0.48, 0.08, 0.15, -1.9, 0.72, -0.4, warmCoveMat, false, false);

    addBox(villaGroup, 7.3, 0.22, 4.1, 0.35, 1.98, -0.25, travertineMat);
    addBox(villaGroup, 7.34, 0.05, 4.14, 0.35, 1.88, -0.25, goldTrimMat, false, false);
    addBox(villaGroup, 5.1, 0.03, 0.12, 0.35, 1.86, 1.45, warmCoveMat, false, false);

    addBox(villaGroup, 4.4, 1.38, 2.8, 1.55, 2.78, -0.35, basaltMat);
    addBox(villaGroup, 3.9, 1.22, 0.04, 1.55, 2.75, 1.04, glassMat, false, false);
    addBox(villaGroup, 0.04, 1.22, 2.4, 3.74, 2.75, -0.35, glassMat, false, false);
    addBox(villaGroup, 3.1, 1.05, 0.08, 1.55, 2.7, -1.5, interiorGlowMat, false, false);

    for (let i = 0; i < 9; i++) {
      addBox(villaGroup, 0.04, 1.28, 0.16, -2.75 + i * 0.24, 2.74, 0.95, darkBronzeMat);
    }

    addBox(villaGroup, 5.5, 0.18, 3.6, 1.55, 3.55, -0.2, travertineMat);
    addBox(villaGroup, 5.54, 0.04, 3.64, 1.55, 3.47, -0.2, goldTrimMat, false, false);

    const heliPadRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.85, 0.025, 10, 64)),
      warmCoveMat
    );
    heliPadRing.rotation.x = Math.PI / 2;
    heliPadRing.position.set(-1.9, 2.11, -0.25);
    villaGroup.add(heliPadRing);

    addBox(villaGroup, 1.1, 0.32, 0.7, -3.55, 0.53, 1.35, basaltMat);
    for (const [tx, ty, tz, tr] of [
      [-3.65, 1.05, 1.35, 0.34],
      [-3.35, 0.92, 1.45, 0.24],
      [-3.45, 0.95, -1.6, 0.38],
      [4.0, 0.85, 1.4, 0.28],
    ]) {
      const canopy = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(tr, 2)),
        foliageMat
      );
      canopy.position.set(tx, ty, tz);
      canopy.castShadow = true;
      villaGroup.add(canopy);
    }

    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.18 })
    );
    const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.4, 0.014, 8, 128)), haloMat);
    ring1.rotation.x = Math.PI / 2 - 0.12;
    ring1.position.y = 0.75;
    villaGroup.add(ring1);

    const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(7.5, 0.01, 8, 128)), haloMat);
    ring2.rotation.x = Math.PI / 2 + 0.08;
    ring2.rotation.y = 0.22;
    ring2.position.y = 1.4;
    villaGroup.add(ring2);

    const ring3 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(8.4, 0.008, 6, 96, Math.PI * 1.25)),
      haloMat
    );
    ring3.rotation.x = Math.PI / 2 - 0.22;
    ring3.position.y = 2.1;
    villaGroup.add(ring3);

    const particleCount = isMobile ? 110 : 240;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 18;
      particlePos[i * 3 + 1] = Math.random() * 7.2 - 0.5;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particles = new THREE.Points(
      particleGeo,
      trackMat(
        new THREE.PointsMaterial({
          color: 0xebd38d,
          size: 0.05,
          transparent: true,
          opacity: 0.6,
        })
      )
    );
    villaGroup.add(particles);

    moodRigRef.current = {
      fog,
      skyUniforms,
      ambientLight,
      keyLight,
      rimLight,
      interiorGlowMat,
      waterUniforms,
      starMat,
    };

    // ScrollTrigger-driven 3D rotation
    const scrollState = { progress: 0 };
    const scrollTrigger = ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      },
    });

    // Pointer Drag Orbit (eases toward drag value at 0.075 per frame)
    let currentAzimuth = CAMERA_PRESETS.aerial.azimuth;
    let currentElevation = CAMERA_PRESETS.aerial.elevation;
    let currentRadiusScale = 1.0;
    let currentFocusY = 0.95;
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      gsap.killTweensOf(cameraCtrlRef.current);
      isDragging = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;

      if (isDragging && (activePointerId === null || e.pointerId === activePointerId)) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        cameraCtrlRef.current.dragAzimuth -= dx * 0.0065;
        cameraCtrlRef.current.dragElevation = Math.max(
          0.1,
          Math.min(0.78, cameraCtrlRef.current.dragElevation + dy * 0.004)
        );
      }
    };

    const onPointerUp = () => {
      isDragging = false;
      activePointerId = null;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    // Performance: render only when visible AND tab is active
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const visObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    visObserver.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || !isTabVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && !isDragging && !reducedMotionRef.current) {
        // Gentle auto-sway + slow orbital drift when idle
        cameraCtrlRef.current.dragAzimuth += dt * 0.1;
      }

      const swayOffset =
        !isDragging && !reducedMotionRef.current ? Math.sin(elapsed * 0.45) * 0.06 : 0;

      const s = scrollState.progress;
      const effectiveAzimuth =
        cameraCtrlRef.current.dragAzimuth + swayOffset + s * 0.85 + pointerX * 0.07;
      const effectiveElevation = Math.max(
        0.1,
        Math.min(0.82, cameraCtrlRef.current.dragElevation + s * 0.18 - pointerY * 0.05)
      );

      // Ease toward target at ~0.075 per frame
      currentAzimuth += (effectiveAzimuth - currentAzimuth) * 0.075;
      currentElevation += (effectiveElevation - currentElevation) * 0.075;
      currentRadiusScale +=
        (cameraCtrlRef.current.radiusScale - currentRadiusScale) * 0.075;
      currentFocusY += (cameraCtrlRef.current.focusY - currentFocusY) * 0.075;

      const baseRadius = container.clientWidth < 1024 ? 11.4 : 12.2;
      const radius = baseRadius * currentRadiusScale + s * 2.2;
      camera.position.x = Math.sin(currentAzimuth) * Math.cos(currentElevation) * radius;
      camera.position.y = Math.sin(currentElevation) * radius + 0.6;
      camera.position.z = Math.cos(currentAzimuth) * Math.cos(currentElevation) * radius;

      const shiftRight = container.clientWidth >= 1024 ? 1.85 : 0;
      const forwardX = -Math.sin(currentAzimuth);
      const forwardZ = -Math.cos(currentAzimuth);
      const rightX = -forwardZ;
      const rightZ = forwardX;

      lookTarget.set(-rightX * shiftRight, currentFocusY - s * 0.4, -rightZ * shiftRight);
      camera.lookAt(lookTarget);

      fireLight.intensity =
        2.4 + Math.sin(elapsed * 9.0) * 0.35 + Math.cos(elapsed * 14.0) * 0.2;

      waterUniforms.uTime.value = elapsed;
      waterfallUniforms.uTime.value = elapsed;

      ring1.rotation.z = elapsed * 0.05;
      ring2.rotation.z = -elapsed * 0.04;
      ring3.rotation.z = elapsed * 0.07;
      particles.rotation.y = elapsed * 0.028;
      stars.rotation.y = elapsed * 0.004;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      scrollTrigger.kill();
      visObserver.disconnect();
      resizeObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      moodRigRef.current = null;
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
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="images/villa-twilight.jpg"
          alt="Aurelia Luxury Cliffside Villa"
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/40 to-transparent" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D Luxury Architectural Villa — Drag to rotate"
    />
  );
}
