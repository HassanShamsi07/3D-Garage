/**
 * ============================================================
 * cars.js — CAR DATA FILE
 * ============================================================
 * HOW TO ADD A NEW CAR:
 *
 * 1. Copy one of the car objects below
 * 2. Paste it at the end of the CARS array (before the ] )
 * 3. Add a comma after the previous car's closing }
 * 4. Fill in the details:
 *    - name:        The car's display name (shown in big text)
 *    - subtitle:    Short tagline (e.g., "HYPER GT")
 *    - badge:       Two-digit number like "01", "02", etc.
 *    - hp:          Horsepower (e.g., "1,020 HP")
 *    - topSpeed:    Top speed (e.g., "310 KM/H")
 *    - accel:       0-100 km/h time (e.g., "2.9s")
 *    - year:        Model year (e.g., "2024")
 *    - description: 2-3 sentence description of the car
 *    - colors:      Array of CSS color strings for the swatches
 *    - modelFile:   Path to your .glb 3D model file (e.g., "models/my_car.glb")
 *                   Set to null if you don't have a model yet
 *    - position:    Where in the 3D garage this car sits [x, y, z]
 *                   x = left/right, y = up/down, z = depth (negative = further back)
 *    - rotation:    How the car is rotated in 3D [x, y, z] in radians
 *                   (Math.PI / 4) = 45 degrees. Try Math.PI * 0.1 for slight angles
 *    - scale:       How big the car model appears (1.0 = default, 0.5 = half size)
 *    - color:       The glowing highlight color for this car's display
 *
 * FREE 3D MODEL SOURCES (see README for details):
 *    - sketchfab.com  (search "car glb free", filter by downloadable)
 *    - poly.pizza     (free low-poly models)
 *    - free3d.com
 *    Download .GLB or .GLTF format. Put the file in your /models folder.
 * ============================================================
 */

const CARS = [

  // ── CAR #1: PHANTOM X ──────────────────────────────────────
  {
    id: 0,
    name: "PHANTOM X",
    subtitle: "ELECTRIC HYPER GT",
    badge: "01",
    hp: "1,020 HP",
    topSpeed: "330 KM/H",
    accel: "2.1s",
    year: "2025",
    description: "The Phantom X redefines electric performance. Its adaptive aerodynamic shell generates 800kg of downforce at top speed, while the quad-motor system delivers instantaneous torque to all four wheels. A machine engineered beyond limits.",
    colors: ["#1a1a2e", "#e94560", "#0f3460", "#533483"],
    modelFile: null,         // Replace with: "models/phantom_x.glb" once you have the file
    position: [-3.5, -0.8, -5],  // Left side of garage
    rotation: [0, Math.PI * 0.15, 0],  // Slightly angled
    scale: 0.9,
    color: "#00f5ff"         // Neon cyan glow
  },

  // ── CAR #2: NOVA VOID ──────────────────────────────────────
  {
    id: 1,
    name: "NOVA VOID",
    subtitle: "STEALTH PREDATOR",
    badge: "02",
    hp: "850 HP",
    topSpeed: "298 KM/H",
    accel: "2.6s",
    year: "2025",
    description: "Forged in absolute darkness. The Nova Void's stealth composite body absorbs 99.2% of radar signatures, while its twin-turbo V8 breathes through active intake vanes. Silence is its signature, speed is its weapon.",
    colors: ["#0d0d0d", "#1a1a1a", "#2d2d2d", "#ff6b35"],
    modelFile: null,
    position: [3.5, -0.8, -5],  // Right side of garage
    rotation: [0, -Math.PI * 0.15, 0],
    scale: 0.9,
    color: "#ff6b35"          // Orange glow
  },

  // ── CAR #3: AEGIS SR ──────────────────────────────────────
  {
    id: 2,
    name: "AEGIS SR",
    subtitle: "TITANIUM SENTINEL",
    badge: "03",
    hp: "1,400 HP",
    topSpeed: "360 KM/H",
    accel: "1.8s",
    year: "2026",
    description: "Humanity's most powerful road-legal vehicle. The Aegis SR uses a hydrogen-electric hybrid powertrain generating 1,400 horsepower, channeled through a 9-speed adaptive gearbox. Its titanium monocoque chassis weighs just 198kg.",
    colors: ["#c0c0c0", "#808080", "#ffd700", "#1a1a2e"],
    modelFile: null,
    position: [0, -0.8, -8],   // Center-back of garage
    rotation: [0, 0, 0],        // Facing forward
    scale: 1.0,
    color: "#ffd700"            // Gold glow
  },

  // ── CAR #4: VORTEX RS ─────────────────────────────────────
  {
    id: 3,
    name: "VORTEX RS",
    subtitle: "TRACK DOMINATOR",
    badge: "04",
    hp: "720 HP",
    topSpeed: "285 KM/H",
    accel: "2.9s",
    year: "2024",
    description: "Born on the circuit, liberated for the road. The Vortex RS carries its race DNA openly — fixed wing, 6-point harness-ready interior, and carbon fiber everywhere. Street-legal barely describes it.",
    colors: ["#cc0000", "#ff3333", "#222222", "#ffffff"],
    modelFile: null,
    position: [-3.5, -0.8, -12],  // Left-back
    rotation: [0, Math.PI * 0.2, 0],
    scale: 0.85,
    color: "#ff3333"            // Red glow
  },

  // ── CAR #5: ELYSIAN ───────────────────────────────────────
  {
    id: 4,
    name: "ELYSIAN",
    subtitle: "LUXURY GRAND TOURER",
    badge: "05",
    hp: "600 HP",
    topSpeed: "260 KM/H",
    accel: "3.4s",
    year: "2025",
    description: "For those who demand the pinnacle of refinement. The Elysian wraps passengers in hand-stitched leather and active noise cancellation, while its twin-turbo V12 whispers at highway speeds and roars when provoked.",
    colors: ["#1b4332", "#2d6a4f", "#d4a017", "#f8f9fa"],
    modelFile: null,
    position: [3.5, -0.8, -12], // Right-back
    rotation: [0, -Math.PI * 0.2, 0],
    scale: 0.95,
    color: "#a8e6cf"            // Mint green glow
  }

  // ── ADD YOUR CAR HERE ─────────────────────────────────────
  // , {
  //   id: 5,
  //   name: "YOUR CAR NAME",
  //   subtitle: "YOUR TAGLINE",
  //   badge: "06",
  //   hp: "500 HP",
  //   topSpeed: "250 KM/H",
  //   accel: "3.0s",
  //   year: "2025",
  //   description: "Your description here.",
  //   colors: ["#ff0000", "#00ff00"],
  //   modelFile: "models/your_car.glb",
  //   position: [0, -0.8, -15],
  //   rotation: [0, 0, 0],
  //   scale: 1.0,
  //   color: "#ff00ff"
  // }

];
