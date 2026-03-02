/**
 * ============================================================
 * main.js — APPLICATION ENTRY POINT
 * ============================================================
 * This file:
 *  1. Runs the loading screen animation
 *  2. Initializes all other modules in the right order
 *  3. Sets up global event listeners (close button, cursor, etc.)
 *  4. Kicks off the whole experience
 * ============================================================
 */

/**
 * STARTUP SEQUENCE:
 *   Loading screen → Build shutter → Init 3D scene → Start experience
 */
document.addEventListener('DOMContentLoaded', () => {

  // ── STEP 1: Add scanlines div to body ──────────────────
  const scanlines = document.createElement('div');
  scanlines.className = 'scanlines';
  document.body.appendChild(scanlines);

  // ── STEP 2: Run loading screen (fake progress bar) ─────
  // This gives the 3D scene time to compile shaders / load assets
  runLoadingScreen(() => {

    // ── STEP 3: Once loading done, init everything ────────
    buildShutter();        // Create shutter door slats (shutter.js)
    initScene();           // Start the 3D scene (scene.js)
    setupShutterAnimation(); // Connect scroll to shutter (shutter.js)
    setupGlobalEvents();   // Buttons, cursor, etc.

    console.log('✅ APEX GARAGE initialized.');
    console.log('📜 Scroll down to open the garage!');
    console.log('🖱️  Click on any car to inspect it.');
  });
});

/**
 * Animates the loading screen progress bar from 0 to 100%,
 * then fades it out and calls the callback function.
 *
 * @param {Function} onComplete - Called when loading screen finishes
 */
function runLoadingScreen(onComplete) {
  const bar = document.getElementById('loaderBarFill');
  const text = document.getElementById('loaderText');

  const messages = [
    'INITIALIZING SYSTEMS...',
    'LOADING 3D ENGINE...',
    'CALIBRATING SENSORS...',
    'PRESSURIZING GARAGE...',
    'POLISHING CHROME...',
    'READY.'
  ];

  let progress = 0;
  let messageIndex = 0;

  // Fake progress: increments by random amounts with slight delays
  const interval = setInterval(() => {
    // Random increment — feels more "real" than a uniform march
    const increment = Math.random() * 18 + 5;
    progress = Math.min(progress + increment, 100);

    // Update the progress bar width
    bar.style.width = progress + '%';

    // Cycle through loading messages
    const msgIdx = Math.floor((progress / 100) * messages.length);
    if (msgIdx !== messageIndex && msgIdx < messages.length) {
      messageIndex = msgIdx;
      text.style.opacity = '0';
      setTimeout(() => {
        text.textContent = messages[messageIndex];
        text.style.opacity = '1';
      }, 200);
    }

    // When we reach 100%, fade out and continue
    if (progress >= 100) {
      clearInterval(interval);

      // Short pause at 100% so user can see it
      setTimeout(() => {
        text.textContent = 'READY.';

        // Fade out the loader
        gsap.to('#loader', {
          opacity: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            document.getElementById('loader').classList.add('hidden');
            // Wait a beat then call the callback
            setTimeout(onComplete, 200);
          }
        });
      }, 400);
    }
  }, 120);  // Run every 120ms
}

/**
 * Sets up global event listeners that aren't specific to one module.
 */
function setupGlobalEvents() {

  // ── CLOSE PANEL BUTTON ─────────────────────────────────
  document.getElementById('panelClose').addEventListener('click', () => {
    closePanelIfOpen();  // Defined in scene.js
  });

  // ── CUSTOM CURSOR (CSS variables track mouse position) ──
  document.addEventListener('mousemove', (e) => {
    // Update CSS variables so the ::after pseudo-element in CSS follows mouse
    document.documentElement.style.setProperty('--cursor-x', e.clientX + 'px');
    document.documentElement.style.setProperty('--cursor-y', e.clientY + 'px');
  });

  // ── CANVAS CLICK → CAR SELECTION ───────────────────────
  // Note: The actual raycast logic is in scene.js setupClickHandler()
  // We just need to call it after everything is initialized
  setupClickHandler();   // Defined in scene.js

  // ── KEYBOARD SHORTCUTS ─────────────────────────────────
  document.addEventListener('keydown', (e) => {
    switch(e.key) {
      case 'Escape':
        // Close panel with Escape key
        closePanelIfOpen();
        break;

      case 'ArrowRight':
      case 'ArrowDown':
        // Focus next car
        navigateCars(1);
        break;

      case 'ArrowLeft':
      case 'ArrowUp':
        // Focus previous car
        navigateCars(-1);
        break;
    }
  });
}

/**
 * Navigate between cars using arrow keys
 * @param {number} direction - +1 for next, -1 for previous
 */
function navigateCars(direction) {
  let next;
  if (activeCarIndex === -1) {
    // No car selected yet — go to first or last
    next = direction > 0 ? 0 : CARS.length - 1;
  } else {
    next = (activeCarIndex + direction + CARS.length) % CARS.length;
  }
  focusOnCar(next);  // Defined in scene.js
}

// ─────────────────────────────────────────────────────────────
// PERFORMANCE MONITOR (optional — shows FPS in dev mode)
// Uncomment this during development to check performance
// ─────────────────────────────────────────────────────────────
/*
let lastTime = performance.now();
let frameCount = 0;
let fps = 0;

function trackFPS() {
  const now = performance.now();
  frameCount++;
  if (now - lastTime > 1000) {
    fps = Math.round(frameCount * 1000 / (now - lastTime));
    frameCount = 0;
    lastTime = now;
    document.title = `APEX GARAGE — ${fps} FPS`;
  }
  requestAnimationFrame(trackFPS);
}
trackFPS();
*/
