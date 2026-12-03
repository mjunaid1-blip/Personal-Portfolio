(() => {
  'use strict';

  const canvas = document.getElementById('webgl-canvas');
  if (!canvas || typeof THREE === 'undefined') {
    window.PortfolioScene = { setTheme: () => {}, setScroll: () => {}, setHeroDissolve: () => {} };
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    window.PortfolioScene = { setTheme: () => {}, setScroll: () => {}, setHeroDissolve: () => {} };
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  // Theme palettes
  const PALETTES = {
    dark: {
      fog: 0x050607,
      wire: 0x9cf5c8,
      secondary: 0x8fb0ff,
      particle: 0xf5f4f0,
      wireOpacity: 0.2,
      ringOpacity: 0.16,
      particleOpacity: 0.36
    },
    light: {
      fog: 0xf4f2ed,
      wire: 0x1e56d9,
      secondary: 0x121419,
      particle: 0x1e56d9,
      wireOpacity: 0.22,
      ringOpacity: 0.18,
      particleOpacity: 0.35
    }
  };

  let activeTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  scene.fog = new THREE.FogExp2(PALETTES[activeTheme].fog, 0.065);

  // Core Geodesic Sculpture Group
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  const icoGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const icoWireGeo = new THREE.WireframeGeometry(icoGeo);
  const wireMat = new THREE.LineBasicMaterial({
    color: PALETTES[activeTheme].wire,
    transparent: true,
    opacity: PALETTES[activeTheme].wireOpacity
  });
  const outerWire = new THREE.LineSegments(icoWireGeo, wireMat);
  coreGroup.add(outerWire);

  const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
  const innerWireGeo = new THREE.WireframeGeometry(innerGeo);
  const innerMat = new THREE.LineBasicMaterial({
    color: PALETTES[activeTheme].secondary,
    transparent: true,
    opacity: PALETTES[activeTheme].wireOpacity * 1.2
  });
  const innerCore = new THREE.LineSegments(innerWireGeo, innerMat);
  coreGroup.add(innerCore);

  // Thin Minimal Orbital Rings
  const ringMat = new THREE.MeshBasicMaterial({
    color: PALETTES[activeTheme].secondary,
    transparent: true,
    opacity: PALETTES[activeTheme].ringOpacity
  });

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.007, 8, 96), ringMat);
  ringA.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
  coreGroup.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.006, 8, 96), ringMat);
  ringB.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0);
  coreGroup.add(ringB);

  // Morphing Particle Lattice (9x9x9 = 729 points)
  const COUNT = 729;
  const positions = new Float32Array(COUNT * 3);
  const sphereTargets = new Float32Array(COUNT * 3);
  const waveTargets = new Float32Array(COUNT * 3);
  const gridTargets = new Float32Array(COUNT * 3);
  const ringTargets = new Float32Array(COUNT * 3);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const gridSize = 9;
  const gridSpacing = 0.56;

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;

    // 1. Fibonacci Sphere
    const y = 1 - (i / (COUNT - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const rSphere = 3.2 + (i % 5) * 0.14;
    sphereTargets[i3] = Math.cos(theta) * radiusAtY * rSphere;
    sphereTargets[i3 + 1] = y * rSphere;
    sphereTargets[i3 + 2] = Math.sin(theta) * radiusAtY * rSphere;

    // 2. Flowing Algorithmic Wave Plane
    const col = i % 27;
    const row = Math.floor(i / 27);
    const wx = (col - 13) * 0.44;
    const wz = (row - 13) * 0.42;
    waveTargets[i3] = wx;
    waveTargets[i3 + 1] = Math.sin(wx * 0.7) * 0.65 + Math.cos(wz * 0.7) * 0.45 - 0.5;
    waveTargets[i3 + 2] = wz - 1.2;

    // 3. Structured 3D Data Cube (9x9x9)
    const gx = (i % gridSize) - 4;
    const gy = (Math.floor(i / gridSize) % gridSize) - 4;
    const gz = Math.floor(i / (gridSize * gridSize)) - 4;
    gridTargets[i3] = gx * gridSpacing - 1.2;
    gridTargets[i3 + 1] = gy * gridSpacing;
    gridTargets[i3 + 2] = gz * gridSpacing;

    // 4. Calm Wide Horizon Ring
    const angle = (i / COUNT) * Math.PI * 2;
    const ringRad = 3.6 + Math.sin(i * 0.5) * 0.45;
    ringTargets[i3] = Math.cos(angle) * ringRad;
    ringTargets[i3 + 1] = Math.sin(angle) * 1.15;
    ringTargets[i3 + 2] = Math.sin(angle * 2) * 0.9 - 1.0;

    // Initial positions
    positions[i3] = sphereTargets[i3];
    positions[i3 + 1] = sphereTargets[i3 + 1];
    positions[i3 + 2] = sphereTargets[i3 + 2];
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: PALETTES[activeTheme].particle,
    size: 0.036,
    transparent: true,
    opacity: PALETTES[activeTheme].particleOpacity,
    sizeAttenuation: true
  });

  const particleSystem = new THREE.Points(particleGeo, particleMat);
  scene.add(particleSystem);

  // Portrait-to-Particles System (sampled from assets/hero-cutout.png)
  const rawPortrait = Array.isArray(window.PORTRAIT_PARTICLES) ? window.PORTRAIT_PARTICLES : [];
  const P_COUNT = rawPortrait.length;
  const portraitBase = new Float32Array(P_COUNT * 3);
  const portraitPos = new Float32Array(P_COUNT * 3);
  const portraitVel = new Float32Array(P_COUNT * 3);
  const portraitColors = new Float32Array(P_COUNT * 3);
  const portraitSeeds = new Float32Array(P_COUNT);
  const portraitV = new Float32Array(P_COUNT);

  const portraitGeo = new THREE.BufferGeometry();
  const portraitMat = new THREE.PointsMaterial({
    size: 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    sizeAttenuation: true
  });

  for (let i = 0; i < P_COUNT; i++) {
    const i3 = i * 3;
    const u = rawPortrait[i][0];
    const v = rawPortrait[i][1];
    portraitV[i] = v;

    // Deterministic pseudo-random seed & outward explosion velocity
    const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const seed = s - Math.floor(s);
    portraitSeeds[i] = seed;

    const dx = u - 0.54;
    const dy = 0.45 - v;
    const spread = 0.65 + seed * 1.4;
    portraitVel[i3] = dx * 2.6 * spread + Math.cos(seed * Math.PI * 2) * 0.9;
    portraitVel[i3 + 1] = dy * 1.4 + 0.55 + Math.sin(seed * Math.PI * 2) * 0.65;
    portraitVel[i3 + 2] = (seed - 0.35) * 2.8;
  }

  function applyPortraitColors() {
    const isLight = activeTheme === 'light';
    for (let i = 0; i < P_COUNT; i++) {
      const i3 = i * 3;
      const lum = rawPortrait[i][2];
      if (isLight) {
        // Dark ink & cobalt highlights on light canvas
        const shade = Math.max(0.08, 0.72 - lum * 0.55);
        portraitColors[i3] = shade * 0.7;
        portraitColors[i3 + 1] = shade * 0.78;
        portraitColors[i3 + 2] = Math.min(1, shade * 1.25);
      } else {
        // Crisp monochrome + subtle mint sheen on bright highlights
        const b = Math.min(1, 0.22 + lum * 0.85);
        portraitColors[i3] = b * 0.88;
        portraitColors[i3 + 1] = Math.min(1, b * 1.02);
        portraitColors[i3 + 2] = b * 0.94;
      }
    }
    if (portraitGeo.attributes.color) {
      portraitGeo.attributes.color.needsUpdate = true;
    }
  }

  portraitGeo.setAttribute('position', new THREE.BufferAttribute(portraitPos, 3));
  portraitGeo.setAttribute('color', new THREE.BufferAttribute(portraitColors, 3));
  applyPortraitColors();

  const portraitPoints = new THREE.Points(portraitGeo, portraitMat);
  if (P_COUNT > 0) {
    scene.add(portraitPoints);
  }

  let pxToWorldScale = 1;
  function updatePortraitWorldBase() {
    if (P_COUNT === 0) return;
    const imgEl = document.querySelector('#hero-portrait img');
    const stageEl = document.querySelector('.hero-stage');
    if (!imgEl || !stageEl) return;

    const w = imgEl.offsetWidth || Math.min(window.innerHeight * 0.86, 760) * (764 / 1024);
    const h = imgEl.offsetHeight || Math.min(window.innerHeight * 0.86, 760);
    const stageRect = stageEl.getBoundingClientRect();
    const bottomAtZero = stageRect.bottom + (window.scrollY || 0);
    const topAtZero = bottomAtZero - h;
    const leftAtZero = (window.innerWidth - w) * 0.5 - w * 0.042;

    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * 8.2;
    const halfW = halfH * (window.innerWidth / window.innerHeight);
    pxToWorldScale = (halfH * 2) / window.innerHeight;

    for (let i = 0; i < P_COUNT; i++) {
      const i3 = i * 3;
      const sx = leftAtZero + rawPortrait[i][0] * w;
      const sy = topAtZero + rawPortrait[i][1] * h;
      const ndcX = (sx / window.innerWidth) * 2 - 1;
      const ndcY = -(sy / window.innerHeight) * 2 + 1;

      portraitBase[i3] = ndcX * halfW;
      portraitBase[i3 + 1] = ndcY * halfH;
      portraitBase[i3 + 2] = 0;
    }
  }
  updatePortraitWorldBase();
  window.addEventListener('load', updatePortraitWorldBase, { once: true });

  // State for smooth interpolation
  let targetScroll = 0;
  let smoothScroll = 0;
  let prevSmoothScroll = 0;
  let targetHeroDissolve = 0;
  let smoothHeroDissolve = 0;
  let targetScrollY = 0;
  let smoothScrollY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let spinVelocity = 0;
  let introProgress = reducedMotion ? 0 : 1;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    updatePortraitWorldBase();
    if (reducedMotion) renderFrame(0);
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function renderFrame(timeSec) {
    const isNarrow = window.innerWidth < 900;

    // Smoothly damp scroll & pointer (slow, cinematic particle conversion)
    smoothScroll = lerp(smoothScroll, targetScroll, reducedMotion ? 1 : 0.075);
    smoothHeroDissolve = lerp(smoothHeroDissolve, targetHeroDissolve, reducedMotion ? 1 : 0.045);
    smoothScrollY = lerp(smoothScrollY, targetScrollY, reducedMotion ? 1 : 0.055);
    const scrollDelta = smoothScroll - prevSmoothScroll;
    prevSmoothScroll = smoothScroll;
    spinVelocity = lerp(spinVelocity, Math.abs(scrollDelta) * 18, 0.12);

    smoothPointerX = lerp(smoothPointerX, pointerX, 0.06);
    smoothPointerY = lerp(smoothPointerY, pointerY, 0.06);
    introProgress = lerp(introProgress, 0, 0.032);

    // Core choreography across scroll progress [0..1] + reload entrance sweep
    const p = clamp01(smoothScroll);
    const heroX = 0.0;
    let targetX = heroX;
    let targetY = 0.35;
    let targetScale = isNarrow ? 0.92 : 1.12;

    if (p < 0.35) {
      const t = p / 0.35;
      targetX = lerp(heroX, isNarrow ? 0 : -1.8, t);
      targetY = lerp(0.35, 0.35, t);
      targetScale = lerp(isNarrow ? 0.92 : 1.12, 0.8, t);
    } else if (p < 0.72) {
      const t = (p - 0.35) / 0.37;
      targetX = lerp(isNarrow ? 0 : -1.8, isNarrow ? 0 : 1.85, t);
      targetY = lerp(0.35, -0.15, t);
      targetScale = lerp(0.8, 0.9, t);
    } else {
      const t = (p - 0.72) / 0.28;
      targetX = lerp(isNarrow ? 0 : 1.85, 0, t);
      targetY = lerp(-0.15, 0.1, t);
      targetScale = lerp(0.9, 0.72, t);
    }

    coreGroup.position.set(targetX, targetY - introProgress * 0.65, -0.6);
    coreGroup.scale.setScalar(targetScale * (1 - introProgress * 0.28));

    // Rotation driven by time + scroll progress + reload sweep + velocity
    coreGroup.rotation.y = timeSec * 0.14 + p * Math.PI * 2.2 + spinVelocity * 0.25 - introProgress * 2.4;
    coreGroup.rotation.x = Math.sin(timeSec * 0.2) * 0.15 + p * 1.1 + introProgress * 0.55;
    innerCore.rotation.y = -timeSec * 0.28 - p * 3.0 + introProgress * 3.2;
    innerCore.rotation.z = timeSec * 0.18;
    ringA.rotation.z = timeSec * 0.12 + p * 1.8;
    ringB.rotation.z = -timeSec * 0.09 - p * 1.4;

    // Camera subtle parallax + gentle zoom + reload approach
    camera.position.x = smoothPointerX * 0.45;
    camera.position.y = smoothPointerY * 0.32;
    camera.position.z = lerp(8.2, 7.4, Math.sin(p * Math.PI)) + introProgress * 3.4;
    camera.lookAt(0, 0, 0);

    // Morph particle buffer across 4 scroll keyframes
    const posAttr = particleGeo.attributes.position;
    const arr = posAttr.array;

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      let tx, ty, tz;

      if (p < 0.33) {
        const t = p / 0.33;
        tx = lerp(sphereTargets[i3], waveTargets[i3], t);
        ty = lerp(sphereTargets[i3 + 1], waveTargets[i3 + 1], t);
        tz = lerp(sphereTargets[i3 + 2], waveTargets[i3 + 2], t);
      } else if (p < 0.68) {
        const t = (p - 0.33) / 0.35;
        tx = lerp(waveTargets[i3], gridTargets[i3], t);
        ty = lerp(waveTargets[i3 + 1], gridTargets[i3 + 1], t);
        tz = lerp(waveTargets[i3 + 2], gridTargets[i3 + 2], t);
      } else {
        const t = (p - 0.68) / 0.32;
        tx = lerp(gridTargets[i3], ringTargets[i3], t);
        ty = lerp(gridTargets[i3 + 1], ringTargets[i3 + 1], t);
        tz = lerp(gridTargets[i3 + 2], ringTargets[i3 + 2], t);
      }

      // Subtle living wave breath
      const breath = reducedMotion ? 0 : Math.sin(timeSec * 0.9 + i * 0.04) * 0.04;
      arr[i3] = lerp(arr[i3], tx, reducedMotion ? 1 : 0.1);
      arr[i3 + 1] = lerp(arr[i3 + 1], ty + breath, reducedMotion ? 1 : 0.1);
      arr[i3 + 2] = lerp(arr[i3 + 2], tz, reducedMotion ? 1 : 0.1);
    }
    posAttr.needsUpdate = true;
    particleSystem.rotation.y = timeSec * 0.03 + p * 0.4;

    // Portrait Dissolve-to-Particles Animation
    if (P_COUNT > 0 && !reducedMotion) {
      const d = clamp01(smoothHeroDissolve);
      if (d > 0.01 && d < 0.995) {
        portraitPoints.visible = true;
        // Gradual fade-in over photo, linger mid-scroll, then gently fade out
        let pAlpha = 0;
        if (d < 0.28) {
          pAlpha = (d - 0.01) / 0.27;
        } else if (d < 0.70) {
          pAlpha = 1;
        } else {
          pAlpha = 1 - (d - 0.70) / 0.295;
        }
        portraitMat.opacity = clamp01(pAlpha) * 0.96;
        portraitMat.size = lerp(0.054, 0.022, d);

        const scrollWorldY = smoothScrollY * pxToWorldScale * 0.20;
        const pPosAttr = portraitGeo.attributes.position;
        const pArr = pPosAttr.array;

        for (let i = 0; i < P_COUNT; i++) {
          const i3 = i * 3;
          const seed = portraitSeeds[i];
          const v = portraitV[i];
          // Slow, staggered breakaway from top & edges
          const localT = clamp01((d - 0.04) * 1.12 - (1 - v) * 0.16 - seed * 0.18);
          const easeT = localT * localT * (3 - 2 * localT);
          const swirlX = Math.sin(timeSec * 1.1 + seed * 12.0 + v * 4.0) * 0.28 * easeT;
          const swirlY = Math.cos(timeSec * 0.95 + seed * 10.0) * 0.20 * easeT;

          pArr[i3] = portraitBase[i3] + portraitVel[i3] * easeT * 1.35 + swirlX;
          pArr[i3 + 1] = portraitBase[i3 + 1] + scrollWorldY + portraitVel[i3 + 1] * easeT * 1.2 + swirlY;
          pArr[i3 + 2] = portraitBase[i3 + 2] + portraitVel[i3 + 2] * easeT * 1.6;
        }
        pPosAttr.needsUpdate = true;
      } else {
        portraitPoints.visible = false;
        portraitMat.opacity = 0;
      }
    }

    renderer.render(scene, camera);
  }

  function animate(now) {
    renderFrame(now * 0.001);
    if (!reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  // Public API for main.js
  window.PortfolioScene = {
    setScroll(progress) {
      targetScroll = clamp01(progress);
      if (reducedMotion) renderFrame(0);
    },
    setHeroDissolve(heroRatio, scrollY) {
      targetHeroDissolve = clamp01(heroRatio);
      targetScrollY = scrollY || 0;
    },
    setTheme(theme) {
      activeTheme = theme === 'light' ? 'light' : 'dark';
      const pal = PALETTES[activeTheme];
      scene.fog.color.setHex(pal.fog);
      wireMat.color.setHex(pal.wire);
      wireMat.opacity = pal.wireOpacity;
      innerMat.color.setHex(pal.secondary);
      ringMat.color.setHex(pal.secondary);
      ringMat.opacity = pal.ringOpacity;
      particleMat.color.setHex(pal.particle);
      particleMat.opacity = pal.particleOpacity;
      applyPortraitColors();
      if (reducedMotion) renderFrame(0);
    }
  };

  if (reducedMotion) {
    renderFrame(0);
  } else {
    requestAnimationFrame(animate);
  }
})();
