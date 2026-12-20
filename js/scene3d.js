/* ==========================================================================
   NEXATHON 2026 - "The Build" Three.js InstancedMesh Cube Cluster
   --------------------------------------------------------------------------
   Driven exclusively by external tick(dt) from gsap.ticker (no internal RAF).
   ScrollTrigger writes to targetState; tick(dt) smoothly lerps currentState
   (0.08), pointer offsets (0.10), and per-cube assembly speeds (0.06-0.12).
   Container-scoped via ResizeObserver; paused off-screen via IntersectionObserver.
   ========================================================================== */

const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
let threePromise = null;

function loadThree() {
  if (!threePromise) {
    threePromise = import(THREE_CDN);
  }
  return threePromise;
}

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createBeveledCubeGeometry(THREE, isMobile) {
  const half = 0.19;
  const r = 0.025;
  const shape = new THREE.Shape();

  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: isMobile ? 1 : 2,
    curveSegments: isMobile ? 1 : 2,
    steps: 1
  });
  geo.center();
  return geo;
}

export async function initCubeCluster(options) {
  const stage = options.stage;
  const canvas = options.canvas;
  const isMobile = Boolean(options.isMobile);
  const enablePointer = Boolean(options.enablePointer) && !isMobile;
  const initialMode = options.mode === "register" ? "register" : "hero";

  if (!stage || !canvas) return null;

  let THREE;
  try {
    THREE = await loadThree();
  } catch (err) {
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (err) {
    return null;
  }

  const maxDpr = isMobile ? 1.5 : 2;
  let width = Math.max(stage.clientWidth, 1);
  let height = Math.max(stage.clientHeight, 1);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
  camera.position.set(0, 0, 10.5);

  const ambientLight = new THREE.AmbientLight(0xF2EEE6, 0.85);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xFFFDF7, 2.0);
  dirLight.position.set(5, 6, 4.5);
  scene.add(dirLight);

  const count = isMobile ? 20 : 64;
  const geometry = createBeveledCubeGeometry(THREE, isMobile);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.04
  });

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const clusterGroup = new THREE.Group();
  clusterGroup.add(mesh);
  scene.add(clusterGroup);

  const paperColor = new THREE.Color(0xF2EEE6);
  const accentColor = new THREE.Color(0xE8451E);
  for (let i = 0; i < count; i++) {
    const isAccent = i % 7 === 2;
    mesh.setColorAt(i, isAccent ? accentColor : paperColor);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const assembledPos = new Float32Array(count * 3);
  const scatteredPos = new Float32Array(count * 3);
  const scatteredRot = new Float32Array(count * 3);
  const shatterPos = new Float32Array(count * 3);
  const shatterRot = new Float32Array(count * 3);
  const driftPhase = new Float32Array(count);
  const cubeLerpSpeed = new Float32Array(count);
  const cubeAssemble = new Float32Array(count);
  const cubeShatter = new Float32Array(count);
  const pushOffset = new Float32Array(count * 3);

  const spacing = 0.48;
  if (!isMobile) {
    let idx = 0;
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        for (let z = 0; z < 4; z++) {
          assembledPos[idx * 3] = (x - 1.5) * spacing;
          assembledPos[idx * 3 + 1] = (y - 1.5) * spacing;
          assembledPos[idx * 3 + 2] = (z - 1.5) * spacing;
          idx++;
        }
      }
    }
  } else {
    let idx = 0;
    for (let y = 0; y < 3 && idx < count; y++) {
      for (let x = 0; x < 3 && idx < count; x++) {
        for (let z = 0; z < 3 && idx < count; z++) {
          if (y === 2 && (x === 0 || z === 2)) continue;
          assembledPos[idx * 3] = (x - 1) * spacing;
          assembledPos[idx * 3 + 1] = (y - 1) * spacing;
          assembledPos[idx * 3 + 2] = (z - 1) * spacing;
          idx++;
        }
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const r1 = seededRandom(i + 1);
    const r2 = seededRandom(i + 101);
    const r3 = seededRandom(i + 201);
    const r4 = seededRandom(i + 301);
    const r5 = seededRandom(i + 401);
    const r6 = seededRandom(i + 501);

    scatteredPos[i * 3] = (r1 - 0.5) * (isMobile ? 3.8 : 5.6);
    scatteredPos[i * 3 + 1] = (r2 - 0.5) * (isMobile ? 2.6 : 3.6);
    scatteredPos[i * 3 + 2] = (r3 - 0.5) * 2.2;

    scatteredRot[i * 3] = (r4 - 0.5) * 2.2;
    scatteredRot[i * 3 + 1] = (r5 - 0.5) * 2.2;
    scatteredRot[i * 3 + 2] = (r6 - 0.5) * 2.2;

    const ax = assembledPos[i * 3] || (r1 - 0.5);
    const ay = assembledPos[i * 3 + 1] || (r2 - 0.5);
    const az = assembledPos[i * 3 + 2] || (r3 - 0.5);
    const mag = Math.hypot(ax, ay, az) || 1;
    const expand = 2.6 + r4 * 2.2;

    shatterPos[i * 3] = (ax / mag) * expand + (r1 - 0.5) * 0.7;
    shatterPos[i * 3 + 1] = (ay / mag) * expand + (r2 - 0.5) * 0.7;
    shatterPos[i * 3 + 2] = (az / mag) * expand * 0.7;

    shatterRot[i * 3] = (r5 - 0.5) * 3.0;
    shatterRot[i * 3 + 1] = (r6 - 0.5) * 3.0;
    shatterRot[i * 3 + 2] = (r1 - 0.5) * 3.0;

    driftPhase[i] = r1 * Math.PI * 2;
    // Organic staggered per-cube lerp speed between 0.06 and 0.12
    cubeLerpSpeed[i] = 0.06 + r2 * 0.06;
    cubeAssemble[i] = initialMode === "register" ? 1 : 0;
    cubeShatter[i] = 0;
  }

  // Target values updated by ScrollTrigger; currentState lerped every frame
  const targetState =
    initialMode === "register"
      ? {
          assemble: 1,
          shatter: 0,
          x: isMobile ? 0.55 : 2.15,
          y: isMobile ? 0.35 : 0.0,
          scale: isMobile ? 0.65 : 0.9,
          rotX: 0.34,
          rotY: -0.45
        }
      : {
          assemble: 0,
          shatter: 0,
          x: isMobile ? 0.55 : 2.25,
          y: isMobile ? 0.75 : 0.45,
          scale: isMobile ? 0.68 : 0.96,
          rotX: 0.34,
          rotY: -0.45
        };

  const currentState = Object.assign({}, targetState);

  stage.classList.add("is-webgl-ready");

  const dummy = new THREE.Object3D();
  const raycaster = new THREE.Raycaster();
  const pointerTargetNdc = new THREE.Vector2(99, 99);
  const pointerCurrentNdc = new THREE.Vector2(99, 99);
  const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const worldHit = new THREE.Vector3();
  const localPointer = new THREE.Vector3();
  let pointerInside = false;

  let isInView = true;
  let elapsed = 0;
  let disposed = false;

  function updateSize() {
    const nextW = Math.max(stage.clientWidth, 1);
    const nextH = Math.max(stage.clientHeight, 1);
    if (nextW === width && nextH === height) return;
    width = nextW;
    height = nextH;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
  }

  const resizeObserver =
    "ResizeObserver" in window
      ? new ResizeObserver(function () {
          updateSize();
        })
      : null;
  if (resizeObserver) {
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", updateSize, { passive: true });
  }

  const intersectionObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          function (entries) {
            isInView = Boolean(entries[0] && entries[0].isIntersecting);
          },
          { threshold: 0.01 }
        )
      : null;
  if (intersectionObserver) {
    intersectionObserver.observe(stage);
  }

  function onPointerMove(ev) {
    if (!enablePointer || !isInView) return;
    const rect = stage.getBoundingClientRect();
    if (
      ev.clientX < rect.left ||
      ev.clientX > rect.right ||
      ev.clientY < rect.top ||
      ev.clientY > rect.bottom
    ) {
      pointerInside = false;
      return;
    }
    const nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    if (!pointerInside) {
      pointerCurrentNdc.set(nx, ny);
    }
    pointerTargetNdc.set(nx, ny);
    pointerInside = true;
  }

  function onPointerLeave() {
    pointerInside = false;
  }

  if (enablePointer) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
  }

  // Called once per frame from gsap.ticker (no internal RAF)
  function tick(rawDt) {
    if (disposed || !isInView || document.hidden) return;

    // Cap delta to prevent jumps on lag spikes
    const dt = Math.min(Math.max(rawDt || 0.016, 0.001), 0.05);
    const frameScale = dt * 60;
    elapsed += dt;

    // Weighted group lerp (0.08 base)
    const groupAlpha = 1 - Math.pow(1 - 0.08, frameScale);
    currentState.x += (targetState.x - currentState.x) * groupAlpha;
    currentState.y += (targetState.y - currentState.y) * groupAlpha;
    currentState.scale += (targetState.scale - currentState.scale) * groupAlpha;
    currentState.rotX += (targetState.rotX - currentState.rotX) * groupAlpha;
    currentState.rotY += (targetState.rotY - currentState.rotY) * groupAlpha;
    currentState.assemble += (targetState.assemble - currentState.assemble) * groupAlpha;
    currentState.shatter += (targetState.shatter - currentState.shatter) * groupAlpha;

    clusterGroup.position.set(currentState.x, currentState.y, 0);
    clusterGroup.scale.setScalar(currentState.scale);
    clusterGroup.rotation.set(
      currentState.rotX,
      currentState.rotY + elapsed * 0.14,
      0
    );
    clusterGroup.updateMatrixWorld();

    // Pointer lerp (0.10 base)
    let hasLocalPointer = false;
    if (enablePointer && pointerInside) {
      const ptrAlpha = 1 - Math.pow(1 - 0.1, frameScale);
      pointerCurrentNdc.x += (pointerTargetNdc.x - pointerCurrentNdc.x) * ptrAlpha;
      pointerCurrentNdc.y += (pointerTargetNdc.y - pointerCurrentNdc.y) * ptrAlpha;

      raycaster.setFromCamera(pointerCurrentNdc, camera);
      if (raycaster.ray.intersectPlane(hitPlane, worldHit)) {
        localPointer.copy(worldHit);
        clusterGroup.worldToLocal(localPointer);
        hasLocalPointer = true;
      }
    }

    const pushAlpha = 1 - Math.pow(1 - 0.1, frameScale);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const cubeAlpha = 1 - Math.pow(1 - cubeLerpSpeed[i], frameScale);

      cubeAssemble[i] += (targetState.assemble - cubeAssemble[i]) * cubeAlpha;
      cubeShatter[i] += (targetState.shatter - cubeShatter[i]) * cubeAlpha;

      const a = cubeAssemble[i];
      const s = cubeShatter[i];
      const driftWeight = 1 - a * 0.88 + s * 0.9;

      let bx = scatteredPos[i3] + (assembledPos[i3] - scatteredPos[i3]) * a;
      let by = scatteredPos[i3 + 1] + (assembledPos[i3 + 1] - scatteredPos[i3 + 1]) * a;
      let bz = scatteredPos[i3 + 2] + (assembledPos[i3 + 2] - scatteredPos[i3 + 2]) * a;

      bx += (shatterPos[i3] - bx) * s;
      by += (shatterPos[i3 + 1] - by) * s;
      bz += (shatterPos[i3 + 2] - bz) * s;

      const ph = driftPhase[i];
      by += Math.sin(elapsed * 1.15 + ph) * 0.06 * driftWeight;
      bx += Math.cos(elapsed * 0.85 + ph) * 0.04 * driftWeight;

      let targetPushX = 0;
      let targetPushY = 0;
      let targetPushZ = 0;

      if (hasLocalPointer) {
        const dx = bx - localPointer.x;
        const dy = by - localPointer.y;
        const dz = bz - localPointer.z;
        const dist = Math.hypot(dx, dy, dz);
        const radius = 1.45;
        if (dist > 0.001 && dist < radius) {
          const strength = (1 - dist / radius) * 0.7;
          targetPushX = (dx / dist) * strength;
          targetPushY = (dy / dist) * strength;
          targetPushZ = (dz / dist) * strength * 0.6;
        }
      }

      pushOffset[i3] += (targetPushX - pushOffset[i3]) * pushAlpha;
      pushOffset[i3 + 1] += (targetPushY - pushOffset[i3 + 1]) * pushAlpha;
      pushOffset[i3 + 2] += (targetPushZ - pushOffset[i3 + 2]) * pushAlpha;

      dummy.position.set(
        bx + pushOffset[i3],
        by + pushOffset[i3 + 1],
        bz + pushOffset[i3 + 2]
      );

      const rx = scatteredRot[i3] * (1 - a) + shatterRot[i3] * s;
      const ry = scatteredRot[i3 + 1] * (1 - a) + shatterRot[i3 + 1] * s;
      const rz = scatteredRot[i3 + 2] * (1 - a) + shatterRot[i3 + 2] * s;
      dummy.rotation.set(rx, ry, rz);

      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // Initial render
  tick(0.016);

  return {
    targetState: targetState,
    tick: tick,
    dispose: function () {
      disposed = true;
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", updateSize);
      if (intersectionObserver) intersectionObserver.disconnect();
      if (enablePointer) {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
      }
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      stage.classList.remove("is-webgl-ready");
    }
  };
}
