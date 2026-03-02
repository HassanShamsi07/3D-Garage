# 🏎️ APEX GARAGE — Futuristic 3D Car Showroom
### Complete Setup Guide for Beginners

---

## 📁 FOLDER STRUCTURE

```
futuristic-garage/
│
├── index.html              ← Main webpage (open this to run the site)
│
├── css/
│   └── style.css           ← All visual styling (colors, animations, layout)
│
├── js/
│   ├── cars.js             ← Car data (names, specs, model paths) ← EDIT THIS
│   ├── scene.js            ← Three.js 3D scene (garage, lighting, cars)
│   ├── shutter.js          ← Shutter door scroll animation
│   └── main.js             ← Main controller (loading screen, events)
│
├── models/                 ← Put your downloaded .GLB car models here
│   └── (place .glb files here)
│
└── README.md               ← This file!
```

---

## ⚙️ INSTALLATION — Step by Step

### Step 1: Install VS Code
1. Go to **https://code.visualstudio.com**
2. Click **Download** for your operating system (Windows/Mac/Linux)
3. Install it like a normal program

### Step 2: Install "Live Server" Extension in VS Code
This lets you open the website in your browser with one click.

1. Open VS Code
2. Click the **Extensions icon** on the left sidebar (it looks like 4 squares)
3. In the search box, type: `Live Server`
4. Click **Install** on the one by **Ritwick Dey**

### Step 3: Open the Project Folder
1. In VS Code, click **File → Open Folder**
2. Navigate to the `futuristic-garage` folder you downloaded/created
3. Click **Select Folder** (Windows) or **Open** (Mac)

### Step 4: Run the Website
1. In VS Code's file explorer (left panel), click on `index.html`
2. At the bottom-right of VS Code, click **"Go Live"** button
3. Your browser will open automatically with the website!
4. URL will be: `http://127.0.0.1:5500`

> ⚠️ **IMPORTANT**: Always use Live Server to open the site.
> Do NOT just double-click `index.html` — it won't work because
> browsers block 3D model loading from local files for security reasons.

---

## 🚗 HOW TO ADD 3D CAR MODELS

### Step 1: Download Free Car Models

**Best free sources:**

| Website | How to use |
|---------|-----------|
| **sketchfab.com** | Search "car", filter by "Downloadable", choose "GLB" format |
| **poly.pizza** | Search "car", click Download → GLB |
| **free3d.com** | Search cars, download GLTF/GLB format |
| **market.pmnd.rs** | React Three Fiber assets, many GLBs |

**What to look for:**
- File format: **.GLB** or **.GLTF** (Three.js reads these)
- Polygon count: Under 100,000 polygons for good performance
- Check the license: Look for "CC0" or "Free for commercial use"

### Step 2: Add the Model File
1. Download the `.glb` file
2. Copy it into your `models/` folder
3. Rename it to something simple like `sports_car.glb`

### Step 3: Link It in `cars.js`
1. Open `js/cars.js`
2. Find the car you want to give a real model
3. Change the `modelFile` line from `null` to the path:

```javascript
// BEFORE (placeholder):
modelFile: null,

// AFTER (real model):
modelFile: "models/sports_car.glb",
```

4. Save the file and refresh your browser — the real model will appear!

### Step 4: Adjust Position & Size
If the car model is too big, small, or in the wrong place, adjust these:

```javascript
position: [0, -0.8, -5],    // [left/right, up/down, forward/back]
scale: 0.9,                  // 1.0 = normal, 0.5 = half size, 2.0 = double
rotation: [0, Math.PI * 0.1, 0],  // Rotate the car [X, Y, Z] axes
```

**Position tips:**
- X axis: negative = left, positive = right
- Y axis: negative = lower, positive = higher (keep around -0.8 for floor level)
- Z axis: negative = further into garage, positive = closer to entrance

---

## ➕ HOW TO ADD A NEW CAR

Open `js/cars.js` and add a new car object to the `CARS` array.

Copy this template:

```javascript
{
  id: 5,                           // Next number in sequence
  name: "MY NEW CAR",              // Car name (all caps looks best)
  subtitle: "MY TAGLINE HERE",     // Short description
  badge: "06",                     // Two-digit number shown on panel
  hp: "500 HP",                    // Horsepower
  topSpeed: "250 KM/H",            // Top speed
  accel: "3.0s",                   // 0-100 km/h time
  year: "2025",                    // Model year
  description: "Write 2-3 sentences about this car here. Make it dramatic and exciting!",
  colors: ["#ff0000", "#000000", "#ffffff"],  // CSS color codes for swatches
  modelFile: "models/my_car.glb",  // Path to model, or null for placeholder
  position: [0, -0.8, -18],        // Where in the garage
  rotation: [0, 0, 0],             // How it faces
  scale: 1.0,                      // Size
  color: "#ff0000"                  // Accent glow color (matches the car)
}
```

Add a comma after the last car's closing `}` then paste your new car.

---

## 🎨 HOW TO CHANGE COLORS / THEME

Open `css/style.css` and find this section at the top:

```css
:root {
  --neon-cyan: #00f5ff;    ← Change this for the main neon color
  --neon-blue: #0080ff;    ← Secondary accent color
  --dark-bg: #050810;      ← Background color (very dark = good)
  --text-primary: #e8f4f8; ← Main text color
}
```

Change the hex color codes (like `#00f5ff`) to any color you want!

**Free color picker:** https://coolors.co

---

## 🕹️ HOW TO USE THE WEBSITE

| Action | Result |
|--------|--------|
| **Scroll down** | Shutter door opens, camera enters garage |
| **Keep scrolling** | Camera moves deeper into garage |
| **Click a car** | Info panel slides in with specs |
| **Press Escape** | Closes the info panel |
| **Arrow keys ← →** | Navigate between cars |
| **Right side dots** | Click to jump to a specific car |

---

## 🔧 TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| Site shows blank page | Make sure you opened with Live Server, not by double-clicking |
| 3D model doesn't appear | Check the file path in cars.js, ensure file is in `/models/` folder |
| Shutter doesn't animate | Make sure you're scrolling. The page needs to scroll for it to work. |
| Website is slow/laggy | Reduce polygon count of your GLB models, or use fewer cars |
| Text/fonts look wrong | Check your internet connection — fonts load from Google Fonts |

---

## 🏆 ADVANCED UPGRADES (for Techathon Judges)

Want to go even further? Here are premium upgrades:

### 1. 🔊 Add Sound Effects
```javascript
// In main.js, add this when shutter opens:
const audio = new Audio('sounds/garage_open.mp3');
audio.play();
```

### 2. 💡 Animate Spotlights
Make the spotlights swing/pulse in scene.js's animate() function:
```javascript
// Inside animate() in scene.js:
spotlights.forEach((spot, i) => {
  spot.intensity = 3 + Math.sin(time * 2 + i) * 1;
});
```

### 3. 🌟 Add Particle Dust
Three.js Points system can create floating dust particles inside the garage.

### 4. 📱 Add Touch Support
GSAP ScrollTrigger already supports touch on mobile!

### 5. 🎯 Add Depth of Field
Use Three.js PostProcessing (BokehPass) to blur cars in the background.

### 6. 🔄 360° Car Viewer
When panel is open, auto-rotate the selected car:
```javascript
// In scene.js animate():
if (activeCarIndex !== -1) {
  carMeshes[activeCarIndex].rotation.y += 0.005;
}
```

### 7. 🌐 Deploy Online (Free)
Upload to **https://netlify.com** (free hosting):
1. Sign up at netlify.com
2. Drag and drop your project folder
3. Get a live URL instantly!

---

## 📜 TECH STACK SUMMARY

| Technology | Purpose | CDN Version Used |
|-----------|---------|-----------------|
| **HTML5** | Structure & layout | — |
| **CSS3** | Styling, glassmorphism, animations | — |
| **Three.js** | 3D rendering engine | r160 |
| **GSAP** | Professional animations | 3.12.5 |
| **ScrollTrigger** | Scroll-based animations | 3.12.5 (GSAP plugin) |
| **GLTFLoader** | Load .glb 3D models | Three.js addon |
| **Orbitron** | Futuristic display font | Google Fonts |
| **Rajdhani** | Body/UI font | Google Fonts |

---

*Built for Techathon 2025 — APEX GARAGE*
