/* ===========================================================
   FRAME & FOLKLORE STUDIO — Background Animation Engine
   Aurora canvas WebGL-style rendered with 2D canvas API
   Floating colour orbs injected into hero
   =========================================================== */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  /* ══════════════════════════════════════════════════════════
     1. INJECT HERO COLOUR ORBS
     ══════════════════════════════════════════════════════════ */
  var hero = document.querySelector('.hero');
  if (hero) {
    var orbsDiv = document.createElement('div');
    orbsDiv.className = 'hero-orbs';
    orbsDiv.setAttribute('aria-hidden', 'true');
    for (var o = 1; o <= 5; o++) {
      var orb = document.createElement('div');
      orb.className = 'orb orb-' + o;
      orbsDiv.appendChild(orb);
    }
    // Insert after hero-bg
    var heroBg = hero.querySelector('.hero-bg');
    if (heroBg) {
      heroBg.insertAdjacentElement('afterend', orbsDiv);
    } else {
      hero.insertBefore(orbsDiv, hero.firstChild);
    }
  }

  /* ══════════════════════════════════════════════════════════
     2. AURORA CANVAS — floating blob field
     Uses layered sinusoidal blob rendering for a smooth,
     cinematic aurora borealis effect
     ══════════════════════════════════════════════════════════ */
  var canvas = document.createElement('canvas');
  canvas.id = 'aurora-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Aurora blob definitions — each drifts independently */
  var blobs = [
    // { cx, cy, rx, ry, rot, color, speed multipliers, phase }
    { cx: 0.15, cy: 0.2,  rx: 0.38, ry: 0.28, rot: 0,    color: [201,140,40],  ax:0.06, ay:0.04, ar:0.003, phase: 0 },
    { cx: 0.80, cy: 0.15, rx: 0.42, ry: 0.32, rot: 0.4,  color: [20,160,160],  ax:0.05, ay:0.07, ar:0.004, phase: 1.2 },
    { cx: 0.50, cy: 0.75, rx: 0.36, ry: 0.30, rot: -0.3, color: [180,50,120],  ax:0.04, ay:0.05, ar:0.002, phase: 2.4 },
    { cx: 0.10, cy: 0.65, rx: 0.30, ry: 0.24, rot: 0.6,  color: [90,60,200],   ax:0.07, ay:0.03, ar:0.005, phase: 0.7 },
    { cx: 0.88, cy: 0.70, rx: 0.28, ry: 0.22, rot: -0.2, color: [180,80,40],   ax:0.03, ay:0.06, ar:0.003, phase: 3.1 },
    { cx: 0.50, cy: 0.40, rx: 0.22, ry: 0.18, rot: 0.1,  color: [240,200,100], ax:0.02, ay:0.02, ar:0.002, phase: 1.8 },
  ];

  var t = 0;

  function drawBlob(blob) {
    var cx = (blob.cx + Math.sin(t * blob.ax + blob.phase) * 0.12) * W;
    var cy = (blob.cy + Math.cos(t * blob.ay + blob.phase * 0.7) * 0.10) * H;
    var rx = blob.rx * W * (1 + Math.sin(t * 0.03 + blob.phase) * 0.08);
    var ry = blob.ry * H * (1 + Math.cos(t * 0.025 + blob.phase) * 0.08);
    var rot = blob.rot + Math.sin(t * blob.ar + blob.phase) * 0.4;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
    var c = blob.color;
    grad.addColorStop(0,   'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.22)');
    grad.addColorStop(0.4, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.12)');
    grad.addColorStop(0.75,'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.04)');
    grad.addColorStop(1,   'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');

    ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  /* Scroll fade — aurora dims as user scrolls down */
  var scrollFactor = 1;
  window.addEventListener('scroll', function () {
    var maxScroll = document.body.scrollHeight - window.innerHeight;
    var progress  = window.pageYOffset / Math.max(maxScroll, 1);
    // stays bright for first 30% scroll, fades out after
    scrollFactor = Math.max(0.12, 1 - Math.max(0, (progress - 0.3) / 0.5));
    canvas.style.opacity = 0.38 * scrollFactor;
  }, { passive: true });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    blobs.forEach(drawBlob);
    t += 0.012;
    requestAnimationFrame(draw);
  }
  draw();

  /* ══════════════════════════════════════════════════════════
     3. MOUSE PARALLAX ON AURORA — subtle depth
     ══════════════════════════════════════════════════════════ */
  var mouseX = 0.5, mouseY = 0.5;
  var targetX = 0.5, targetY = 0.5;

  document.addEventListener('mousemove', function (e) {
    targetX = e.clientX / window.innerWidth;
    targetY = e.clientY / window.innerHeight;
  });

  /* Inject mouse offset into blob positions each frame */
  var origBlobPos = blobs.map(function (b) { return { cx: b.cx, cy: b.cy }; });

  var lastMouse = 0;
  function updateMouseParallax(now) {
    if (now - lastMouse > 16) {
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;
      var dx = (mouseX - 0.5) * 0.06;
      var dy = (mouseY - 0.5) * 0.06;
      blobs.forEach(function (b, i) {
        var depth = (i % 3 + 1) * 0.4;
        b.cx = origBlobPos[i].cx + dx * depth;
        b.cy = origBlobPos[i].cy + dy * depth;
      });
      lastMouse = now;
    }
    requestAnimationFrame(updateMouseParallax);
  }
  requestAnimationFrame(updateMouseParallax);

  /* ══════════════════════════════════════════════════════════
     4. SECTION COLOUR ACCENT BARS (animated top border)
     Injects a thin rainbow bar at the top of each section
     that shifts hue on scroll
     ══════════════════════════════════════════════════════════ */
  var sections = document.querySelectorAll('.section');
  var hueMap = [30, 180, 320, 260, 210, 15, 340];
  sections.forEach(function (sec, idx) {
    var bar = document.createElement('div');
    var h   = hueMap[idx % hueMap.length];
    bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText = [
      'position:absolute',
      'top:0',
      'left:0',
      'right:0',
      'height:1px',
      'background:linear-gradient(90deg,transparent 0%,hsl(' + h + ',70%,55%) 30%,hsl(' + ((h+40)%360) + ',65%,60%) 60%,transparent 100%)',
      'opacity:0.35',
      'pointer-events:none',
      'z-index:2',
    ].join(';');
    if (window.getComputedStyle(sec).position === 'static') {
      sec.style.position = 'relative';
    }
    sec.appendChild(bar);

    /* Fade bar in on scroll */
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        bar.style.opacity = entry.isIntersecting ? '0.45' : '0.15';
      });
    }, { threshold: 0.1 });
    observer.observe(sec);
  });

})();
