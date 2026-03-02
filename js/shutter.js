/**
 * ============================================================
 * shutter.js — SHUTTER DOOR ANIMATION
 * ============================================================
 * This file handles:
 *  1. Building the shutter door (horizontal slats)
 *  2. The scroll-based opening animation using GSAP ScrollTrigger
 *  3. Triggering the garage reveal after shutter opens
 * ============================================================
 */

const SLAT_COUNT = 14;  // Number of horizontal metal panels

/**
 * Creates the shutter slats (metal panels) programmatically.
 * Called once at startup.
 */
function buildShutter() {
  const shutter = document.getElementById('shutter');

  // Create N slat divs and add them to the shutter
  for (let i = 0; i < SLAT_COUNT; i++) {
    const slat = document.createElement('div');
    slat.className = 'shutter-slat';
    shutter.appendChild(slat);
  }
}

/**
 * Sets up the GSAP ScrollTrigger animation for the shutter.
 *
 * HOW IT WORKS:
 * - User scrolls down
 * - ScrollTrigger detects scroll progress (0% to 100%)
 * - The shutter div's Y position animates from 0 to -100vh
 * - This makes the shutter "slide up" to reveal the garage
 * - When fully open, the garage HUD and nav dots appear
 */
function setupShutterAnimation() {

  // Register ScrollTrigger plugin with GSAP
  gsap.registerPlugin(ScrollTrigger);

  // ── MAIN SHUTTER SCROLL ANIMATION ──────────────────────
  gsap.timeline({
    scrollTrigger: {
      trigger: '#scrollContainer',   // What element triggers the scroll
      start: 'top top',              // Start when scroll container hits top of viewport
      end: '20% top',               // End when 20% of scroll container has passed
      scrub: 1.5,                    // Smooth scrubbing (higher = smoother but delayed)
      onUpdate: (self) => {
        // As shutter opens, pass scroll progress to the 3D scene
        updateCameraFromScroll(self.progress);
      }
    }
  })
  // The shutter slides UP (translateY goes from 0 to -100%)
  .to('#shutter', {
    y: '-100%',         // Move the entire shutter up
    ease: 'power2.inOut',
    duration: 1         // Duration within the timeline
  })
  // Fade out the shutter logo slightly before it disappears
  .to('.shutter-logo', {
    opacity: 0,
    y: -30,
    duration: 0.3
  }, 0); // Start at the same time as the shutter (position "0")

  // ── CAMERA CONTINUES MOVING THROUGH GARAGE ─────────────
  // After the shutter opens, user can keep scrolling to
  // move the camera deeper into the garage
  ScrollTrigger.create({
    trigger: '#scrollContainer',
    start: '20% top',    // Pick up after shutter finishes
    end: 'bottom top',   // Until the very bottom of scroll container
    scrub: 2,
    onUpdate: (self) => {
      // Map progress to full garage scroll (0.2 to 1.0 becomes 0 to 1)
      const garageProgress = self.progress;
      updateCameraFromScroll(garageProgress);
    }
  });

  // ── SHUTTER OPENED CALLBACK ─────────────────────────────
  // When shutter is fully open (progress = 1), reveal the HUD
  ScrollTrigger.create({
    trigger: '#scrollContainer',
    start: '15% top',
    onEnter: revealGarageUI,
    onLeaveBack: hideGarageUI
  });
}

/**
 * Called when the shutter has fully opened.
 * Shows HUD, nav dots, and scanlines.
 */
function revealGarageUI() {
  // Show HUD (heads-up display)
  document.getElementById('hud').classList.add('visible');

  // Show nav dots on the right
  document.getElementById('navDots').classList.add('visible');

  // Add scanlines overlay for CRT/cinematic effect
  document.querySelector('.scanlines').classList.add('visible');

  // Animate HUD elements flying in from top
  gsap.fromTo('#hud .hud-brand', {
    y: -20,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: 0.8,
    ease: 'power3.out'
  });

  gsap.fromTo('#hud .hud-tip', {
    y: -20,
    opacity: 0
  }, {
    y: 0,
    opacity: 1,
    duration: 0.8,
    delay: 0.2,
    ease: 'power3.out'
  });

  // Stagger the nav dots appearing one by one
  gsap.fromTo('.nav-dot', {
    x: 20,
    opacity: 0
  }, {
    x: 0,
    opacity: 1,
    stagger: 0.08,
    duration: 0.5,
    ease: 'power2.out',
    delay: 0.3
  });

  console.log('🚗 Garage revealed! Welcome to APEX GARAGE.');
}

/**
 * Called when user scrolls back up — hides the garage UI
 */
function hideGarageUI() {
  document.getElementById('hud').classList.remove('visible');
  document.getElementById('navDots').classList.remove('visible');
  document.querySelector('.scanlines').classList.remove('visible');
}
