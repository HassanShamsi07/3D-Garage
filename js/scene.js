/**
 * ============================================================
 * scene.js — 3D GARAGE SCENE (Three.js)
 * ============================================================
 * This file:
 *  1. Creates the Three.js scene (the "world")
 *  2. Builds the garage environment (floor, walls, lights)
 *  3. Loads 3D car models OR creates placeholder shapes
 *  4. Handles click detection on cars (raycasting)
 *  5. Animates the scene loop (60fps)
 * ============================================================
 */

// ── SCENE GLOBALS ────────────────────────────────────────────
let scene, camera, renderer;
let carMeshes = [];          // Array of all car 3D objects
let carLabels = [];          // Array of HTML label divs
let activeCarIndex = -1;     // Which car is currently selected
let cameraTargetX = 0;       // Smooth camera target X position
let cameraTargetZ = 0;       // Smooth camera target Z position
let cameraProgress = 0;      // 0 to 1, how far along the garage scroll is
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const loader = new THREE.GLTFLoader();

/**
 * INIT SCENE — Called once at startup.
 * Sets up Three.js renderer, camera, and the whole garage.
 */
function initScene() {

  // ── 1. CREATE RENDERER ─────────────────────────────────
  // The renderer draws the 3D world onto the <canvas> element
  renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('garageCanvas'),
    antialias: true,    // Smooth edges
    alpha: false        // Solid background (we'll set clearColor)
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x for perf
  renderer.setClearColor(0x050810, 1);   // Very dark blue-black background
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft shadows
  renderer.toneMapping = THREE.ACESFilmicToneMapping; // Cinematic color
  renderer.toneMappingExposure = 0.8;

  // ── 2. CREATE SCENE ────────────────────────────────────
  scene = new THREE.Scene();
  // Slight fog gives depth — cars in distance are hazier
  scene.fog = new THREE.FogExp2(0x050810, 0.025);

  // ── 3. CREATE CAMERA ───────────────────────────────────
  // PerspectiveCamera(FOV, aspect ratio, near clip, far clip)
  camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.5, 3);   // Start: slightly above floor, facing garage
  camera.lookAt(0, 0.5, -5);

  // ── 4. BUILD THE GARAGE ────────────────────────────────
  buildGarageEnvironment();
  buildLighting();
  buildCarPlaceholders();    // Creates placeholder cars or loads real models
  buildLabels();
  buildNavDots();

  // ── 5. START RENDER LOOP ───────────────────────────────
  animate();

  // ── 6. WINDOW RESIZE HANDLER ───────────────────────────
  window.addEventListener('resize', onWindowResize);
}

// ─────────────────────────────────────────────────────────────
// BUILD GARAGE ENVIRONMENT
// Creates floor, ceiling, walls, grid lines, and decorations
// ─────────────────────────────────────────────────────────────
function buildGarageEnvironment() {

  // ── FLOOR ──────────────────────────────────────────────
  // A large dark reflective floor
  const floorGeo = new THREE.PlaneGeometry(20, 60); // Wide and long
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x080c18,
    metalness: 0.9,
    roughness: 0.1,
    envMapIntensity: 1.0,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2; // Rotate flat (PlaneGeometry is vertical by default)
  floor.position.set(0, -1, -10);
  floor.receiveShadow = true;
  scene.add(floor);

  // ── FLOOR GRID LINES (neon lines on floor) ─────────────
  // Creates that futuristic grid runway look
  const gridHelper = new THREE.GridHelper(60, 30, 0x001a3a, 0x001a3a);
  gridHelper.position.set(0, -0.99, -10);
  scene.add(gridHelper);

  // ── NEON RUNWAY LINES (two glowing lines down center) ──
  buildRunwayLine(-1.2, -20);  // Left runway line
  buildRunwayLine( 1.2, -20);  // Right runway line

  // ── SIDE WALLS ─────────────────────────────────────────
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0a0f1c,
    metalness: 0.7,
    roughness: 0.5,
  });

  // Left wall
  const leftWallGeo = new THREE.PlaneGeometry(60, 6);
  const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-8, 2, -10);
  scene.add(leftWall);

  // Right wall
  const rightWall = new THREE.Mesh(leftWallGeo, wallMat.clone());
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(8, 2, -10);
  scene.add(rightWall);

  // Back wall
  const backWallGeo = new THREE.PlaneGeometry(20, 6);
  const backWall = new THREE.Mesh(backWallGeo, wallMat.clone());
  backWall.position.set(0, 2, -22);
  scene.add(backWall);

  // ── CEILING ────────────────────────────────────────────
  const ceilGeo = new THREE.PlaneGeometry(20, 60);
  const ceilMat = new THREE.MeshStandardMaterial({
    color: 0x060a14,
    metalness: 0.5,
    roughness: 0.8,
  });
  const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 4, -10);
  scene.add(ceiling);

  // ── DECORATIVE WALL PANELS (vertical metal strips) ─────
  for (let z = -3; z >= -20; z -= 4) {
    addWallPanel(-7.9, z);  // Left wall panels
    addWallPanel( 7.9, z);  // Right wall panels
  }
}

/**
 * Creates one glowing runway line on the floor
 * @param {number} x - X position (left or right)
 * @param {number} zEnd - How far back the line goes
 */
function buildRunwayLine(x, zEnd) {
  const points = [
    new THREE.Vector3(x, -0.98, 3),
    new THREE.Vector3(x, -0.98, zEnd)
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({
    color: 0x00f5ff,
    transparent: true,
    opacity: 0.6
  });
  const line = new THREE.Line(geo, mat);
  scene.add(line);
}

/**
 * Creates a decorative vertical panel on the side walls
 */
function addWallPanel(x, z) {
  const panelGeo = new THREE.BoxGeometry(0.05, 3, 0.8);
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x0d1420,
    metalness: 0.95,
    roughness: 0.1,
    emissive: 0x001a2a,
    emissiveIntensity: 0.5,
  });
  const panel = new THREE.Mesh(panelGeo, panelMat);
  panel.position.set(x, 0.5, z);
  scene.add(panel);
}

// ─────────────────────────────────────────────────────────────
// BUILD LIGHTING
// Sets up the cinematic lighting rig for the garage
// ─────────────────────────────────────────────────────────────
function buildLighting() {

  // ── AMBIENT LIGHT (overall base light) ─────────────────
  // Low intensity so it's dramatic, not washed out
  const ambient = new THREE.AmbientLight(0x050b1a, 2);
  scene.add(ambient);

  // ── OVERHEAD STRIP LIGHTS (like real garage lighting) ──
  // These are PointLights placed along the ceiling
  const stripColors = [0x00f5ff, 0x0080ff, 0x00f5ff, 0x0080ff, 0x00f5ff];
  const stripPositions = [-4, -8, -12, -16, -20];

  stripColors.forEach((color, i) => {
    const light = new THREE.PointLight(color, 3, 10);
    light.position.set(0, 3.5, stripPositions[i]);
    light.castShadow = false; // We'll use dedicated shadow lights
    scene.add(light);
  });

  // ── KEY LIGHTS (dramatic shadows on cars) ──────────────
  // One strong light from upper-left
  const keyLight = new THREE.DirectionalLight(0xffffff, 2);
  keyLight.position.set(-5, 6, 2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 0.1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -15;
  keyLight.shadow.camera.right = 15;
  keyLight.shadow.camera.top = 15;
  keyLight.shadow.camera.bottom = -15;
  scene.add(keyLight);

  // Fill light from the right (softer)
  const fillLight = new THREE.DirectionalLight(0x001133, 1);
  fillLight.position.set(5, 4, 2);
  scene.add(fillLight);

  // ── COLORED ACCENT SPOTS for each car ──────────────────
  CARS.forEach((car, i) => {
    const spot = new THREE.SpotLight(
      new THREE.Color(car.color),  // Each car gets its own color spotlight
      4,        // Intensity
      10,       // Distance
      0.5,      // Angle (radians)
      0.3       // Penumbra (soft edge)
    );
    // Position the spotlight above and slightly behind each car
    spot.position.set(
      car.position[0],
      car.position[1] + 4,
      car.position[2] + 1
    );
    spot.target.position.set(...car.position);
    scene.add(spot);
    scene.add(spot.target);
  });
}

// ─────────────────────────────────────────────────────────────
// BUILD CAR PLACEHOLDERS
// If no .glb model is found, creates a stylized placeholder shape.
// Replace this with real models when you have them!
// ─────────────────────────────────────────────────────────────
function buildCarPlaceholders() {
  CARS.forEach((car, index) => {
    if (car.modelFile) {
      // ── LOAD REAL 3D MODEL ────────────────────────────
      loadCarModel(car, index);
    } else {
      // ── CREATE STYLIZED PLACEHOLDER ───────────────────
      createPlaceholderCar(car, index);
    }
  });
}

/**
 * Loads a real GLTF/GLB car model from the /models folder
 */
function loadCarModel(car, index) {
  loader.load(
    car.modelFile,
    (gltf) => {
      // Success! Model loaded
      const model = gltf.scene;
      model.position.set(...car.position);
      model.rotation.set(...car.rotation);
      model.scale.setScalar(car.scale);

      // Enable shadows on every mesh inside the model
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          // Store reference to parent car for click detection
          child.userData.carIndex = index;
          child.userData.isCar = true;
        }
      });

      model.userData.carIndex = index;
      model.userData.isCar = true;
      scene.add(model);
      carMeshes[index] = model;
    },
    (xhr) => {
      // Progress (optional)
      console.log(`${car.name}: ${Math.round(xhr.loaded / xhr.total * 100)}%`);
    },
    (error) => {
      // If model fails to load, show placeholder instead
      console.warn(`Could not load ${car.modelFile}, using placeholder`);
      createPlaceholderCar(car, index);
    }
  );
}

/**
 * Creates a futuristic-looking placeholder when no model is available.
 * Uses geometric shapes that look intentionally stylized.
 */
function createPlaceholderCar(car, index) {
  const group = new THREE.Group();
  const carColor = new THREE.Color(car.color);
  const darkColor = new THREE.Color(0x050810);

  // Main body — slightly rounded box
  const bodyGeo = new THREE.BoxGeometry(2.2, 0.6, 4.2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0a1020,
    metalness: 0.95,
    roughness: 0.05,
    envMapIntensity: 1.5,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.15;
  body.castShadow = true;
  group.add(body);

  // Cabin / roof
  const roofGeo = new THREE.BoxGeometry(1.7, 0.5, 2.2);
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x050810,
    metalness: 1.0,
    roughness: 0.0,
    transparent: true,
    opacity: 0.85,
  });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 0.72;
  roof.position.z = 0.2;
  roof.castShadow = true;
  group.add(roof);

  // Front grille / nose (slightly wider, colored with car's accent)
  const noseGeo = new THREE.BoxGeometry(2.0, 0.3, 0.2);
  const noseMat = new THREE.MeshStandardMaterial({
    color: carColor,
    emissive: carColor,
    emissiveIntensity: 0.5,
    metalness: 0.9,
    roughness: 0.1,
  });
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.set(0, 0.05, 2.1);
  group.add(nose);

  // Headlights (glowing small boxes)
  [-0.75, 0.75].forEach(xPos => {
    const lightGeo = new THREE.BoxGeometry(0.3, 0.1, 0.05);
    const lightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: carColor,
      emissiveIntensity: 2.0,
    });
    const headlight = new THREE.Mesh(lightGeo, lightMat);
    headlight.position.set(xPos, 0.1, 2.12);
    group.add(headlight);
  });

  // Taillights
  [-0.75, 0.75].forEach(xPos => {
    const tlGeo = new THREE.BoxGeometry(0.35, 0.08, 0.05);
    const tlMat = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: new THREE.Color(0xff1100),
      emissiveIntensity: 1.5,
    });
    const taillight = new THREE.Mesh(tlGeo, tlMat);
    taillight.position.set(xPos, 0.1, -2.12);
    group.add(taillight);
  });

  // Wheels (4 cylinders)
  const wheelPositions = [
    [-1.1, -0.3,  1.3],  // Front left
    [ 1.1, -0.3,  1.3],  // Front right
    [-1.1, -0.3, -1.3],  // Rear left
    [ 1.1, -0.3, -1.3],  // Rear right
  ];
  wheelPositions.forEach(pos => {
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.22, 16);
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      metalness: 0.6,
      roughness: 0.4,
    });
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2; // Lay cylinder on its side
    wheel.position.set(...pos);
    wheel.castShadow = true;
    group.add(wheel);

    // Wheel rim
    const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.23, 10);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x888888,
      metalness: 1.0,
      roughness: 0.0,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(...pos);
    group.add(rim);
  });

  // Position the whole car group in the garage
  group.position.set(...car.position);
  group.rotation.set(...car.rotation);
  group.scale.setScalar(car.scale);

  // Mark all meshes in this group as clickable cars
  group.traverse(child => {
    if (child.isMesh) {
      child.userData.carIndex = index;
      child.userData.isCar = true;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  group.userData.carIndex = index;
  group.userData.isCar = true;

  scene.add(group);
  carMeshes[index] = group;

  // ── CAR SHADOW CIRCLE (on floor below each car) ────────
  const shadowGeo = new THREE.CircleGeometry(1.4, 32);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.5,
  });
  const carShadow = new THREE.Mesh(shadowGeo, shadowMat);
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.set(car.position[0], -0.97, car.position[2]);
  scene.add(carShadow);
}

// ─────────────────────────────────────────────────────────────
// BUILD HTML LABELS (float above each car)
// ─────────────────────────────────────────────────────────────
function buildLabels() {
  CARS.forEach((car, i) => {
    const label = document.createElement('div');
    label.className = 'car-label';
    label.style.opacity = '0';
    label.innerHTML = `<div class="car-label-inner">${car.name}</div>`;
    document.body.appendChild(label);
    carLabels[i] = label;
  });
}

// ─────────────────────────────────────────────────────────────
// BUILD NAV DOTS (right side navigation)
// ─────────────────────────────────────────────────────────────
function buildNavDots() {
  const navDots = document.getElementById('navDots');
  CARS.forEach((car, i) => {
    const dot = document.createElement('div');
    dot.className = 'nav-dot';
    dot.setAttribute('data-label', car.name);
    dot.addEventListener('click', () => focusOnCar(i));
    navDots.appendChild(dot);
  });
}

// ─────────────────────────────────────────────────────────────
// CLICK / RAYCAST HANDLING
// Detects which car the user clicked on
// ─────────────────────────────────────────────────────────────
function setupClickHandler() {
  document.getElementById('garageCanvas').addEventListener('click', (event) => {
    // Convert mouse position to normalized device coordinates (-1 to +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Cast a ray from the camera through the mouse point
    raycaster.setFromCamera(mouse, camera);

    // Get all objects the ray intersects
    const allObjects = [];
    carMeshes.forEach(car => {
      if (car) car.traverse(child => { if (child.isMesh) allObjects.push(child); });
    });

    const intersects = raycaster.intersectObjects(allObjects);

    if (intersects.length > 0) {
      // Hit something! Find which car was clicked
      const hitObject = intersects[0].object;
      const carIndex = hitObject.userData.carIndex;
      if (carIndex !== undefined) {
        focusOnCar(carIndex);
        // Visual ripple click effect
        addClickRipple(event.clientX, event.clientY);
      }
    } else {
      // Clicked empty space — close panel
      closePanelIfOpen();
    }
  });
}

/**
 * Adds a CSS ripple effect at click position
 */
function addClickRipple(x, y) {
  const ripple = document.createElement('div');
  ripple.className = 'click-ripple';
  ripple.style.left = x + 'px';
  ripple.style.top = y + 'px';
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

// ─────────────────────────────────────────────────────────────
// FOCUS ON CAR — Opens info panel for selected car
// ─────────────────────────────────────────────────────────────
function focusOnCar(index) {
  activeCarIndex = index;
  const car = CARS[index];

  // Update nav dots
  document.querySelectorAll('.nav-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });

  // Animate camera to face this car
  const targetX = car.position[0] * 0.3; // Don't go all the way — just lean
  const targetZ = car.position[2] + 5;   // Stay in front of the car

  gsap.to(camera.position, {
    x: targetX,
    z: targetZ,
    y: 1.2,
    duration: 1.2,
    ease: 'power3.inOut'
  });
  gsap.to(camera.rotation, {
    y: -targetX * 0.05,
    duration: 1.2,
    ease: 'power3.inOut'
  });

  // Populate and show the info panel
  populatePanel(car);
  showPanel();

  // Glow effect: highlight selected car, dim others
  carMeshes.forEach((mesh, i) => {
    if (!mesh) return;
    const isSelected = i === index;
    mesh.traverse(child => {
      if (child.isMesh && child.material) {
        gsap.to(child.material, {
          opacity: isSelected ? 1.0 : 0.4,
          duration: 0.5,
          ease: 'power2.out'
        });
      }
    });
  });
}

/**
 * Fills the info panel with this car's data
 */
function populatePanel(car) {
  document.getElementById('panelBadge').textContent = car.badge;
  document.getElementById('panelTitle').textContent = car.name;
  document.getElementById('panelSubtitle').textContent = car.subtitle;
  document.getElementById('specHP').textContent = car.hp;
  document.getElementById('specSpeed').textContent = car.topSpeed;
  document.getElementById('specAccel').textContent = car.accel;
  document.getElementById('specYear').textContent = car.year;
  document.getElementById('panelDesc').textContent = car.description;

  // Build color swatches
  const dotsContainer = document.getElementById('colorDots');
  dotsContainer.innerHTML = '';
  car.colors.forEach((color, i) => {
    const dot = document.createElement('div');
    dot.className = 'color-dot' + (i === 0 ? ' selected' : '');
    dot.style.background = color;
    dot.addEventListener('click', () => {
      dotsContainer.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
      dot.classList.add('selected');
    });
    dotsContainer.appendChild(dot);
  });
}

function showPanel() {
  const panel = document.getElementById('carPanel');
  panel.classList.remove('hidden');
}

function closePanelIfOpen() {
  const panel = document.getElementById('carPanel');
  if (!panel.classList.contains('hidden')) {
    panel.classList.add('hidden');
    activeCarIndex = -1;
    // Reset car opacities
    carMeshes.forEach(mesh => {
      if (!mesh) return;
      mesh.traverse(child => {
        if (child.isMesh && child.material) {
          gsap.to(child.material, { opacity: 1.0, duration: 0.5 });
        }
      });
    });
    // Reset nav dots
    document.querySelectorAll('.nav-dot').forEach(d => d.classList.remove('active'));
  }
}

// ─────────────────────────────────────────────────────────────
// UPDATE CAMERA POSITION based on scroll progress (0 to 1)
// Called by shutter.js/main.js when user scrolls
// ─────────────────────────────────────────────────────────────
function updateCameraFromScroll(progress) {
  cameraProgress = progress;

  // Camera travels from z=3 (entrance) to z=-15 (deep garage)
  const startZ = 3;
  const endZ = -10;
  const targetZ = startZ + (endZ - startZ) * progress;

  // Slight left-right camera sway as you scroll (cinematic feel)
  const swayX = Math.sin(progress * Math.PI * 1.5) * 0.8;

  // Smooth camera movement (lerp = gradual transition)
  camera.position.z += (targetZ - camera.position.z) * 0.05;
  camera.position.x += (swayX - camera.position.x) * 0.03;
  camera.position.y = 1.2 + Math.sin(progress * Math.PI) * 0.3; // Slight height change

  // Always look slightly ahead and down
  camera.lookAt(
    camera.position.x * 0.5,
    0.3,
    camera.position.z - 6
  );

  // Update label visibility based on distance to camera
  updateLabels();
}

/**
 * Updates floating car labels based on camera distance
 */
function updateLabels() {
  CARS.forEach((car, i) => {
    if (!carLabels[i] || !carMeshes[i]) return;

    // Project 3D position to 2D screen coordinates
    const pos = new THREE.Vector3(
      car.position[0],
      car.position[1] + 1.5,  // Label floats above the car
      car.position[2]
    );
    pos.project(camera);

    // If car is in front of camera (pos.z < 1) and on screen
    const x = (pos.x + 1) / 2 * window.innerWidth;
    const y = -(pos.y - 1) / 2 * window.innerHeight;
    const isOnScreen = pos.z < 1 && x > 0 && x < window.innerWidth;

    carLabels[i].style.left = x + 'px';
    carLabels[i].style.top = y + 'px';
    carLabels[i].style.opacity = isOnScreen ? '1' : '0';
  });
}

// ─────────────────────────────────────────────────────────────
// ANIMATION LOOP — Runs every frame (60fps)
// ─────────────────────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);  // Schedule next frame

  const time = Date.now() * 0.001; // Time in seconds

  // Animate car meshes — subtle floating & rotation
  carMeshes.forEach((mesh, i) => {
    if (!mesh) return;
    // Gentle hover up and down (each car at slightly different phase)
    mesh.position.y = CARS[i].position[1] + Math.sin(time * 0.8 + i * 1.2) * 0.06;

    // If selected car: slowly rotate to show it off
    if (activeCarIndex === i) {
      mesh.rotation.y += 0.003;
    }
  });

  renderer.render(scene, camera);
}

// ─────────────────────────────────────────────────────────────
// WINDOW RESIZE HANDLER
// ─────────────────────────────────────────────────────────────
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
