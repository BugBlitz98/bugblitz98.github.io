let THREE = null;

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x05070a);

  const geos = [];
  const mats = [];

  const addPanel = (color, intensity, w, h, pos, lookAt) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
    geos.push(geo);
    mats.push(mat);
  };

  // Studio softboxes for liquid-chrome & glass refraction highlights
  addPanel(0xf5f8ff, 4.5, 10, 4, [0, 8, 2], [0, 0, 0]);
  addPanel(0x4285f4, 6.2, 8, 8, [-8, 2, 4], [0, 0, 0]);
  addPanel(0x34a853, 4.2, 7, 6, [7, -4, 3], [0, 0, 0]);
  addPanel(0xfbbc04, 5.0, 6, 5, [8, 4, -2], [0, 0, 0]);
  addPanel(0xa8c7fa, 3.6, 12, 3, [0, -7, 5], [0, 0, 0]);

  const envRT = pmrem.fromScene(envScene, 0.045);

  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  pmrem.dispose();

  return envRT;
}

function attachHeroBackdrop(hero) {
  hero.classList.add('has-labs-3d-hero');

  const canvas = document.createElement('canvas');
  canvas.className = 'labs-hero-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const scrim = document.createElement('div');
  scrim.className = 'labs-hero-scrim';
  scrim.setAttribute('aria-hidden', 'true');

  hero.insertBefore(scrim, hero.firstChild);
  hero.insertBefore(canvas, hero.firstChild);

  return canvas;
}

function initHeroBanner3D() {
  const hero = document.querySelector('.hero-section, .catalog-hero, .journey-hero, .app-hero');
  if (!hero) return;

  const canvas = attachHeroBackdrop(hero);

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const envRT = createStudioEnvMap(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.25, 8.6);

    const disposableGeos = [];
    const disposableMats = [];

    // Studio key & accent lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const blueLight = new THREE.PointLight(0x4285f4, 9.0, 22);
    blueLight.position.set(2.5, 2.8, 4.5);
    scene.add(blueLight);

    const emeraldLight = new THREE.PointLight(0x34a853, 6.5, 20);
    emeraldLight.position.set(-4.5, -2.0, 3.5);
    scene.add(emeraldLight);

    const amberLight = new THREE.PointLight(0xfbbc04, 5.2, 20);
    amberLight.position.set(5.2, -2.2, 3.2);
    scene.add(amberLight);

    // 1. Centerpiece Kinetic Liquid-Chrome Iridescent Sculpture
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const knotGeo = new THREE.TorusKnotGeometry(1.32, 0.31, 240, 48, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x111827,
      metalness: 0.78,
      roughness: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [180, 560],
      envMapIntensity: 2.6,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculptureGroup.add(knotMesh);
    disposableGeos.push(knotGeo);
    disposableMats.push(knotMat);

    // Architectural machined titanium rings & subtle geodesic wireframe halo
    const ring1Geo = new THREE.TorusGeometry(2.45, 0.016, 16, 160);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xa8c7fa,
      metalness: 0.92,
      roughness: 0.16,
      transparent: true,
      opacity: 0.62,
      envMapIntensity: 2.0,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(0.68, 0.34, 0.1);
    sculptureGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.05, 0.013, 16, 140);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x81c995,
      metalness: 0.9,
      roughness: 0.18,
      transparent: true,
      opacity: 0.5,
      envMapIntensity: 2.0,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-0.78, 0.5, 0.25);
    sculptureGroup.add(ring2);

    const icoBaseGeo = new THREE.IcosahedronGeometry(2.72, 1);
    const cageGeo = new THREE.EdgesGeometry(icoBaseGeo);
    icoBaseGeo.dispose();
    const cageMat = new THREE.LineBasicMaterial({
      color: 0xa8c7fa,
      transparent: true,
      opacity: 0.14,
    });
    const cageMesh = new THREE.LineSegments(cageGeo, cageMat);
    sculptureGroup.add(cageMesh);

    disposableGeos.push(ring1Geo, ring2Geo, cageGeo);
    disposableMats.push(ring1Mat, ring2Mat, cageMat);

    // Floating Refractive Crystal Prisms
    const prismDefs = [
      { color: 0x4285f4, radius: 0.34, orbit: 2.45, speed: 0.52, phase: 0.3, tilt: 0.65 },
      { color: 0x34a853, radius: 0.28, orbit: 2.08, speed: 0.68, phase: 2.4, tilt: -0.52 },
      { color: 0xfbbc04, radius: 0.26, orbit: 2.62, speed: 0.44, phase: 4.3, tilt: 0.38 },
    ];

    const prisms = [];
    for (const def of prismDefs) {
      const geo = new THREE.OctahedronGeometry(def.radius, 0);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.9,
        ior: 1.52,
        thickness: 1.2,
        roughness: 0.05,
        metalness: 0.04,
        attenuationColor: new THREE.Color(def.color),
        attenuationDistance: 1.1,
        clearcoat: 1.0,
        envMapIntensity: 2.3,
      });
      const mesh = new THREE.Mesh(geo, mat);
      sculptureGroup.add(mesh);
      disposableGeos.push(geo);
      disposableMats.push(mat);
      prisms.push({ mesh, ...def });
    }

    // 2. Custom GLSL Flowing Silk Aurora Horizon Ribbon
    const silkGeo = new THREE.PlaneGeometry(30, 12, 96, 36);
    const silkMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      wireframe: true,
      uniforms: {
        uTime: { value: 0 },
        uBlue: { value: new THREE.Color(0x4285f4) },
        uGreen: { value: new THREE.Color(0x34a853) },
        uGold: { value: new THREE.Color(0xfbbc04) },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vElevation;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave1 = sin(pos.x * 0.34 + uTime * 0.85) * cos(pos.y * 0.42 + uTime * 0.55) * 0.65;
          float wave2 = sin(pos.x * 0.72 - uTime * 1.15 + pos.y * 0.5) * 0.24;
          pos.z += wave1 + wave2;
          vElevation = wave1 + wave2;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uBlue;
        uniform vec3 uGreen;
        uniform vec3 uGold;
        varying vec2 vUv;
        varying float vElevation;
        void main() {
          float mixVal = clamp((vElevation + 0.75) / 1.5, 0.0, 1.0);
          vec3 col = mix(uBlue, uGreen, smoothstep(0.15, 0.65, vUv.x));
          col = mix(col, uGold, smoothstep(0.65, 1.0, mixVal) * 0.55);
          float edgeX = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
          float edgeY = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          float alpha = (0.09 + mixVal * 0.16) * edgeX * edgeY;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.rotation.x = -1.16;
    silkMesh.position.set(0, -2.35, -1.6);
    scene.add(silkMesh);
    disposableGeos.push(silkGeo);
    disposableMats.push(silkMat);

    // Responsive sizing & architectural balance
    function updateSize() {
      const w = hero.clientWidth || window.innerWidth;
      const h = hero.clientHeight || 560;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      if (w >= 1024) {
        sculptureGroup.position.set(2.95, 0.18, 0.1);
        sculptureGroup.scale.setScalar(1.04);
      } else if (w >= 640) {
        sculptureGroup.position.set(1.55, 0.45, -0.6);
        sculptureGroup.scale.setScalar(0.82);
      } else {
        sculptureGroup.position.set(0.25, 0.95, -1.35);
        sculptureGroup.scale.setScalar(0.68);
      }
    }

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(hero);

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    if (FINE_POINTER && !REDUCED_MOTION) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      });
    }

    let isVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 }
    );
    visObserver.observe(hero);

    const clock = new THREE.Clock();
    let rafId = 0;

    function renderFrame(elapsed) {
      pointerX += (targetX - pointerX) * 0.055;
      pointerY += (targetY - pointerY) * 0.055;

      const scrollFactor = Math.min((window.scrollY || 0) / Math.max(hero.offsetHeight || 600, 1), 1.4);

      sculptureGroup.rotation.y = elapsed * 0.2 + pointerX * 0.42 + scrollFactor * 0.5;
      sculptureGroup.rotation.x = Math.sin(elapsed * 0.28) * 0.16 - pointerY * 0.28 + scrollFactor * 0.22;
      knotMesh.rotation.z = elapsed * 0.14;

      ring1.rotation.z = elapsed * 0.22;
      ring2.rotation.z = -elapsed * 0.26;
      cageMesh.rotation.y = -elapsed * 0.08;
      cageMesh.rotation.x = elapsed * 0.05;

      for (const p of prisms) {
        const a = elapsed * p.speed + p.phase;
        p.mesh.position.set(
          Math.cos(a) * p.orbit,
          Math.sin(a * 1.12) * (p.orbit * 0.42) + Math.sin(elapsed + p.phase) * 0.12,
          Math.sin(a) * p.orbit * Math.cos(p.tilt)
        );
        p.mesh.rotation.x = elapsed * 0.8 + p.phase;
        p.mesh.rotation.y = elapsed * 1.05;
      }

      silkMat.uniforms.uTime.value = elapsed;
      camera.position.z = 8.6 + scrollFactor * 1.1;

      renderer.render(scene, camera);
    }

    function animate() {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      renderFrame(clock.getElapsedTime());
    }

    if (REDUCED_MOTION) {
      renderFrame(0.8);
    } else {
      animate();
    }

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      envRT.dispose();
      renderer.dispose();
    });
  } catch {
    initFallbackCanvasWave(hero, canvas);
  }
}

// Mid-Page & Finale Real 3D WebGL Backdrops so every major section feels spatial and alive
function initSection3DScenes() {
  // Scene A: Architectural 3D Neural Graph & Geodesic Core
  const matrixHost = document.querySelector(
    '.experience-section, .dual-journey-section, .apps-section, .app-switcher-section'
  );
  if (matrixHost) {
    mountConstellation3D(matrixHost);
  }

  // Scene B: Orbital Glass Gyroscope Rings & Floating Prisms in Contact / Finale
  const orbitalHost = document.querySelector('.contact-card, #ch8 .story-card');
  if (orbitalHost) {
    mountOrbitalGyro3D(orbitalHost);
  }
}

function mountConstellation3D(host) {
  host.classList.add('has-labs-3d-section');
  const canvas = document.createElement('canvas');
  canvas.className = 'labs-section-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.insertBefore(canvas, host.firstChild);

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const group = new THREE.Group();
    scene.add(group);

    // 3D Connected Graph Nodes
    const nodeCount = 46;
    const nodePositions = [];
    const pointCoords = new Float32Array(nodeCount * 3);
    const pointColors = new Float32Array(nodeCount * 3);
    const palette = [new THREE.Color(0x4285f4), new THREE.Color(0x34a853), new THREE.Color(0xa8c7fa)];

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.sin(i * 1.73) * 0.5 + (Math.random() - 0.5) * 0.5) * 14;
      const y = (Math.cos(i * 2.11) * 0.5 + (Math.random() - 0.5) * 0.5) * 7.5;
      const z = (Math.random() - 0.5) * 5.2;
      nodePositions.push(new THREE.Vector3(x, y, z));
      pointCoords[i * 3] = x;
      pointCoords[i * 3 + 1] = y;
      pointCoords[i * 3 + 2] = z;

      const c = palette[i % palette.length];
      pointColors[i * 3] = c.r;
      pointColors[i * 3 + 1] = c.g;
      pointColors[i * 3 + 2] = c.b;
    }

    const lineCoords = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 3.65) {
          lineCoords.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(pointCoords, 3));
    pointsGeo.setAttribute('color', new THREE.BufferAttribute(pointColors, 3));
    const pointsMat = new THREE.PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    group.add(new THREE.Points(pointsGeo, pointsMat));

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
    const linesMat = new THREE.LineBasicMaterial({
      color: 0x4285f4,
      transparent: true,
      opacity: 0.16,
    });
    group.add(new THREE.LineSegments(linesGeo, linesMat));

    // Subtle Rotating Architectural Geodesic Core
    const coreBase = new THREE.IcosahedronGeometry(2.3, 1);
    const coreGeo = new THREE.EdgesGeometry(coreBase);
    coreBase.dispose();
    const coreMat = new THREE.LineBasicMaterial({
      color: 0x81c995,
      transparent: true,
      opacity: 0.14,
    });
    const core = new THREE.LineSegments(coreGeo, coreMat);
    core.position.set(3.2, 0.2, -1.5);
    group.add(core);

    function resize() {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    if (FINE_POINTER && !REDUCED_MOTION) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
    }

    let visible = false;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const clock = new THREE.Clock();
    let rafId = 0;

    function draw(elapsed) {
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      group.rotation.y = elapsed * 0.045 + px * 0.18;
      group.rotation.x = Math.sin(elapsed * 0.12) * 0.06 - py * 0.12;
      core.rotation.y = -elapsed * 0.15;
      core.rotation.z = elapsed * 0.1;
      renderer.render(scene, camera);
    }

    function loop() {
      rafId = requestAnimationFrame(loop);
      if (!visible) return;
      draw(clock.getElapsedTime());
    }

    if (REDUCED_MOTION) {
      draw(0.5);
    } else {
      loop();
    }

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      pointsGeo.dispose();
      pointsMat.dispose();
      linesGeo.dispose();
      linesMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      renderer.dispose();
    });
  } catch {
    canvas.remove();
  }
}

function mountOrbitalGyro3D(host) {
  host.classList.add('has-labs-3d-section');
  const canvas = document.createElement('canvas');
  canvas.className = 'labs-section-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.insertBefore(canvas, host.firstChild);

  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const envRT = createStudioEnvMap(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 9.2);

    const gyro = new THREE.Group();
    scene.add(gyro);

    const ringDefs = [
      { r: 3.1, tube: 0.028, color: 0x4285f4, rot: [0.5, 0.4, 0] },
      { r: 2.55, tube: 0.022, color: 0x34a853, rot: [-0.6, 0.25, 0.3] },
      { r: 1.95, tube: 0.018, color: 0xfbbc04, rot: [0.35, -0.7, 0.15] },
    ];

    const geos = [];
    const mats = [];
    const rings = [];

    for (const d of ringDefs) {
      const geo = new THREE.TorusGeometry(d.r, d.tube, 20, 160);
      const mat = new THREE.MeshPhysicalMaterial({
        color: d.color,
        metalness: 0.85,
        roughness: 0.14,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.55,
        envMapIntensity: 2.0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(d.rot[0], d.rot[1], d.rot[2]);
      gyro.add(mesh);
      geos.push(geo);
      mats.push(mat);
      rings.push(mesh);
    }

    function resize() {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    if (FINE_POINTER && !REDUCED_MOTION) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
    }

    let visible = false;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const clock = new THREE.Clock();
    let rafId = 0;

    function draw(elapsed) {
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      gyro.rotation.y = elapsed * 0.1 + px * 0.25;
      gyro.rotation.x = -py * 0.18;
      rings[0].rotation.z = elapsed * 0.18;
      rings[1].rotation.z = -elapsed * 0.22;
      rings[2].rotation.z = elapsed * 0.28;
      renderer.render(scene, camera);
    }

    function loop() {
      rafId = requestAnimationFrame(loop);
      if (!visible) return;
      draw(clock.getElapsedTime());
    }

    if (REDUCED_MOTION) {
      draw(0.5);
    } else {
      loop();
    }

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      envRT.dispose();
      renderer.dispose();
    });
  } catch {
    canvas.remove();
  }
}

function initFallbackCanvasWave(hero, canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function resize() {
    canvas.width = hero.clientWidth || window.innerWidth;
    canvas.height = hero.clientHeight || 560;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const colors = ['rgba(66,133,244,0.22)', 'rgba(52,168,83,0.18)', 'rgba(251,188,4,0.16)'];
    colors.forEach((col, band) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 18) {
        const y =
          h * (0.48 + band * 0.12) +
          Math.sin(x * 0.005 + t * (0.9 + band * 0.2) + band) * 34 +
          Math.cos(x * 0.0025 - t * 0.6) * 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    if (!REDUCED_MOTION) {
      t += 0.018;
      requestAnimationFrame(draw);
    }
  }
  draw();
}

function initTrending3DEffects() {
  const tiltSelectors = [
    '.card',
    '.why-hire-card',
    '.founder-card',
    '.founder-profile-card',
    '.timeline-card',
    '.step-card',
    '.story-card',
    '.milestone-box',
    '.contact-mode-card',
    '.spotlight-showcase-card',
    '.evolution-hub-wrapper',
    '.channel-card',
    '.app-identity-card',
    '.platform-avail-card',
    '.feature-card',
    '.app-preview-card',
    '.revenue-card-frame',
    '.phone-device-bezel',
    '.hero-metrics-strip',
  ].join(',');

  const cards = Array.from(document.querySelectorAll(tiltSelectors));

  if (FINE_POINTER && !REDUCED_MOTION) {
    cards.forEach((el) => {
      el.classList.add('labs-3d-card');

      const isLargeStage =
        el.classList.contains('hero-metrics-strip') ||
        el.classList.contains('spotlight-showcase-card') ||
        el.classList.contains('evolution-hub-wrapper') ||
        el.classList.contains('founder-card') ||
        el.classList.contains('founder-profile-card');

      const isHardware = el.classList.contains('phone-device-bezel');
      const maxTilt = isHardware ? 9.5 : isLargeStage ? 2.4 : 6.8;
      const liftZ = isHardware ? 14 : isLargeStage ? 4 : 10;

      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);

        const rx = (0.5 - py) * maxTilt * 2;
        const ry = (px - 0.5) * maxTilt * 2;
        const angle = (Math.atan2(py - 0.5, px - 0.5) * 180) / Math.PI + 90;

        el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--glare-opacity', '1');
        el.style.setProperty('--border-angle', `${angle.toFixed(1)}deg`);
        el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, ${liftZ}px)`;
      });

      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--glare-opacity', '0');
        el.style.transform = '';
      });
    });
  }

  // Smooth staggered 3D depth reveal as sections & cards enter viewport
  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    const revealTargets = Array.from(
      document.querySelectorAll(
        '.why-hire-card, .timeline-card, .step-card, .story-card, .founder-card, .founder-profile-card, .spotlight-showcase-card, .evolution-hub-wrapper, .contact-card, .contact-mode-card, .milestone-box, .feature-card, .channel-card'
      )
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('labs-3d-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach((target, index) => {
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        target.classList.add('labs-3d-visible');
      } else {
        target.style.transitionDelay = `${Math.min((index % 4) * 65, 195)}ms`;
        target.classList.add('labs-3d-reveal');
        observer.observe(target);
      }
    });
  }
}

async function bootstrapLabs3D() {
  initTrending3DEffects();

  try {
    THREE = await import('./three/three.module.js');
    initHeroBanner3D();
    initSection3DScenes();
  } catch {
    const hero = document.querySelector('.hero-section, .catalog-hero, .journey-hero, .app-hero');
    if (hero) {
      const canvas = attachHeroBackdrop(hero);
      initFallbackCanvasWave(hero, canvas);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapLabs3D);
} else {
  bootstrapLabs3D();
}
