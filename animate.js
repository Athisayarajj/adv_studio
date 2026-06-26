/* ===========================================================
   FRAME & FOLKLORE STUDIO — Animation Engine
   Vanilla JS. Zero dependencies.
   Features: page loader, char split, parallax, cursor trail,
             gold particle dust, 3D tilt cards, counter roll,
             magnetic buttons, masonry filter morph
   =========================================================== */
(function () {
  'use strict';

  /* ── helpers ────────────────────────────────────────────── */
  var qs  = function (s, ctx) { return (ctx || document).querySelector(s); };
  var qsa = function (s, ctx) { return Array.from((ctx || document).querySelectorAll(s)); };
  var isMobile = window.matchMedia('(max-width: 768px)').matches;
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ══════════════════════════════════════════════════════════
     1. PAGE LOADER
     ══════════════════════════════════════════════════════════ */
  var loaderEl = document.createElement('div');
  loaderEl.id = 'page-loader';
  loaderEl.innerHTML =
    '<div class="loader-logo">' +
      '<svg viewBox="0 0 40 40" width="48" height="48">' +
        '<rect x="2" y="2" width="36" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="20" cy="20" r="8.5" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="20" cy="20" r="2.6" fill="currentColor"/>' +
      '</svg>' +
    '</div>' +
    '<div class="loader-bar-wrap"><div class="loader-bar"></div></div>';
  document.body.insertBefore(loaderEl, document.body.firstChild);

  function hideLoader() {
    loaderEl.classList.add('is-hidden');
    setTimeout(function () { loaderEl.remove(); }, 700);
  }

  if (document.readyState === 'complete') {
    setTimeout(hideLoader, 900);
  } else {
    window.addEventListener('load', function () {
      setTimeout(hideLoader, 900);
    });
  }

  /* ══════════════════════════════════════════════════════════
     2. HERO TITLE — CHAR SPLIT ANIMATION
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion) {
    var heroTitle = qs('.hero-title');
    if (heroTitle) {
      var html = heroTitle.innerHTML;
      // Wrap each char (skip tags & spaces)
      var result = '';
      var inTag = false;
      var delay = 0;
      for (var i = 0; i < html.length; i++) {
        var ch = html[i];
        if (ch === '<') { inTag = true; result += ch; continue; }
        if (ch === '>') { inTag = false; result += ch; continue; }
        if (inTag) { result += ch; continue; }
        if (ch === ' ') { result += ch; continue; }
        var ms = 200 + delay * 28;
        result += '<span class="char" style="animation-delay:' + ms + 'ms">' + ch + '</span>';
        delay++;
      }
      heroTitle.innerHTML = result;
    }
  }

  /* ══════════════════════════════════════════════════════════
     3. PARALLAX HERO — rAF driven
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion && !isMobile) {
    var ticking = false;
    var scrollY = 0;

    window.addEventListener('scroll', function () {
      scrollY = window.pageYOffset;
      if (!ticking) {
        requestAnimationFrame(function () {
          document.documentElement.style.setProperty('--parallax-y', scrollY);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════
     4. CUSTOM CURSOR TRAIL
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion && !isMobile) {
    var dot  = document.createElement('div'); dot.className  = 'cursor-dot';
    var ring = document.createElement('div'); ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var mx = -200, my = -200;
    var rx = -200, ry = -200;
    var rAFCursor;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });

    function animateCursor() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      rAFCursor = requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand ring on hoverable elements
    var hoverables = 'a, button, .service-card, .masonry-item, .package-card, .testimonial-card';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverables)) ring.classList.add('is-hovering');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverables)) ring.classList.remove('is-hovering');
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', function () {
      dot.style.opacity = '0'; ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', function () {
      dot.style.opacity = ''; ring.style.opacity = '';
    });
  }

  /* ══════════════════════════════════════════════════════════
     5. GOLD PARTICLE DUST
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion) {
    var canvas = document.createElement('canvas');
    canvas.id = 'particle-canvas';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    function resizeCanvas() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    var PARTICLE_COUNT = isMobile ? 18 : 36;
    var particles = [];

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -(Math.random() * 0.4 + 0.1),
        life: 1,
        decay: Math.random() * 0.003 + 0.001,
        gold: Math.random() > 0.3,
      };
    }

    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var p = createParticle();
      p.life = Math.random(); // stagger start
      particles.push(p);
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(function (p, idx) {
        p.x  += p.vx;
        p.y  += p.vy;
        p.life -= p.decay;

        if (p.life <= 0 || p.y < -10) {
          particles[idx] = createParticle();
          particles[idx].y = canvas.height + 10;
          return;
        }

        ctx.save();
        ctx.globalAlpha = p.life * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? '#c9a04f' : '#f3ecdd';
        ctx.shadowBlur = 4;
        ctx.shadowColor = p.gold ? '#c9a04f' : '#f3ecdd';
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  /* ══════════════════════════════════════════════════════════
     6. TESTIMONIAL CARD 3D TILT
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion && !isMobile) {
    qsa('.testimonial-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var cx = rect.left + rect.width  / 2;
        var cy = rect.top  + rect.height / 2;
        var dx = (e.clientX - cx) / (rect.width  / 2);
        var dy = (e.clientY - cy) / (rect.height / 2);
        card.style.transform = 'perspective(700px) rotateY(' + (dx * 7) + 'deg) rotateX(' + (-dy * 5) + 'deg) translateZ(8px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     7. MAGNETIC BUTTONS
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion && !isMobile) {
    qsa('.btn, .filter-btn').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - rect.left - rect.width  / 2) * 0.25;
        var dy = (e.clientY - rect.top  - rect.height / 2) * 0.25;
        btn.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) translateY(-3px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
        btn.style.transition = 'transform .4s cubic-bezier(.34,1.56,.64,1)';
        setTimeout(function () { btn.style.transition = ''; }, 400);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     8. WHY-US NUMBER COUNTER ROLL
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion) {
    var statTexts = [
      { selector: '.why-item:nth-child(1) .why-no', from: 0, to: 1,   suffix: '', prefix: '0' },
      { selector: '.why-item:nth-child(2) .why-no', from: 0, to: 2,   suffix: '', prefix: '0' },
      { selector: '.why-item:nth-child(3) .why-no', from: 0, to: 3,   suffix: '', prefix: '0' },
      { selector: '.why-item:nth-child(4) .why-no', from: 0, to: 4,   suffix: '', prefix: '0' },
      { selector: '.why-item:nth-child(5) .why-no', from: 0, to: 5,   suffix: '', prefix: '0' },
    ];

    var whySection = qs('#why-us');
    if (whySection) {
      var whyObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          statTexts.forEach(function (stat) {
            var el = qs(stat.selector);
            if (!el) return;
            var start = performance.now();
            var dur   = 900;
            function tick(now) {
              var t = Math.min((now - start) / dur, 1);
              var ease = 1 - Math.pow(1 - t, 3);
              var val  = Math.round(stat.from + (stat.to - stat.from) * ease);
              el.textContent = stat.prefix + val;
              if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
          whyObserver.disconnect();
        });
      }, { threshold: 0.4 });
      whyObserver.observe(whySection);
    }
  }

  /* ══════════════════════════════════════════════════════════
     9. MAP EMBED REVEAL
     ══════════════════════════════════════════════════════════ */
  var mapEl = qs('.map-embed');
  if (mapEl) {
    var mapObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          mapObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    mapObserver.observe(mapEl);
  }

  /* ══════════════════════════════════════════════════════════
     10. MASONRY FILTER — SMOOTH MORPH (hide/show with layout)
     ══════════════════════════════════════════════════════════ */
  // Override the existing filter behaviour to add animation
  var filterBtns   = qsa('.filter-btn');
  var masonryItems = qsa('.masonry-item');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');

      filterBtns.forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      masonryItems.forEach(function (item, idx) {
        var match = filter === 'all' || item.getAttribute('data-category') === filter;
        if (match) {
          item.style.display = '';
          item.style.visibility = '';
          item.style.position = '';
          setTimeout(function () {
            item.style.opacity  = '1';
            item.style.transform = '';
          }, idx * 40);
        } else {
          item.style.opacity  = '0';
          item.style.transform = 'scale(.88)';
          setTimeout(function () {
            item.style.display = 'none';
          }, 380);
        }
      });
    });
  });

  /* ══════════════════════════════════════════════════════════
     11. SECTION TITLE UNDERLINE TRIGGER
         (CSS handles the draw, JS ensures class propagation)
     ══════════════════════════════════════════════════════════ */
  qsa('.section-head').forEach(function (head) {
    var title = qs('.section-title', head);
    if (!title) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          head.classList.add('is-visible');
          obs.unobserve(head);
        }
      });
    }, { threshold: 0.3 });
    obs.observe(head);
  });

  /* ══════════════════════════════════════════════════════════
     12. SERVICE CARD ICON ENTRANCE (stagger on scroll)
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion) {
    qsa('.service-card').forEach(function (card, idx) {
      card.style.transitionDelay = (idx * 80) + 'ms';
    });
  }

  /* ══════════════════════════════════════════════════════════
     13. HERO SCROLL CUE — FADE OUT ON SCROLL
     ══════════════════════════════════════════════════════════ */
  var scrollCue = qs('.hero-scroll-cue');
  if (scrollCue) {
    window.addEventListener('scroll', function () {
      var opacity = Math.max(0, 1 - window.pageYOffset / 200);
      scrollCue.style.opacity = opacity;
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════
     14. PACKAGE CARD PRICE COUNT-UP
     ══════════════════════════════════════════════════════════ */
  if (!prefersReducedMotion) {
    var prices = [
      { selector: '.package-card:nth-child(1) .package-price', target: 35000 },
      { selector: '.package-card:nth-child(2) .package-price', target: 75000 },
      { selector: '.package-card:nth-child(3) .package-price', target: 150000 },
    ];

    var packagesSection = qs('#packages');
    if (packagesSection) {
      var pkgObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          prices.forEach(function (item) {
            var el = qs(item.selector);
            if (!el) return;
            var spanEl = qs('span', el);
            var spanText = spanEl ? spanEl.outerHTML : '';
            var start = performance.now();
            var dur   = 1100;
            function tick(now) {
              var t    = Math.min((now - start) / dur, 1);
              var ease = 1 - Math.pow(1 - t, 4);
              var val  = Math.round(item.target * ease);
              el.textContent = '₹' + val.toLocaleString('en-IN');
              if (spanText) el.insertAdjacentHTML('beforeend', spanText);
              if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
          pkgObserver.disconnect();
        });
      }, { threshold: 0.4 });
      pkgObserver.observe(packagesSection);
    }
  }

})();
