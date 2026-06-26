/* ===========================================================
   FRAME & FOLKLORE STUDIO — Script
   Vanilla JS only. No dependencies.
   =========================================================== */
(function () {
  'use strict';

  /* -----------------------------------------------------------
     Utility
  ----------------------------------------------------------- */
  var WHATSAPP_URL = 'https://wa.me/919384649323?text=Hi%20I%20am%20interested%20in%20your%20photography%20services';

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* -----------------------------------------------------------
     Footer year
  ----------------------------------------------------------- */
  var yearEl = qs('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -----------------------------------------------------------
     Sticky navbar on scroll
  ----------------------------------------------------------- */
  var navbar = qs('#navbar');
  function handleNavScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }
  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /* -----------------------------------------------------------
     Mobile hamburger menu
  ----------------------------------------------------------- */
  var hamburger = qs('#hamburger');
  var navLinks = qs('#navLinks');

  function closeMenu() {
    hamburger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    navbar.classList.remove('is-menu-open');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      navbar.classList.toggle('is-menu-open', isOpen);
    });

    qsa('.nav-link', navLinks).forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  /* -----------------------------------------------------------
     Smooth scroll for in-page anchors (native scroll-behavior
     already handles most of this; this adds an offset fix and
     closes the mobile menu on navigation)
  ----------------------------------------------------------- */
  qsa('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href');
      if (targetId.length < 2) return;
      var target = qs(targetId);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      var navHeight = navbar ? navbar.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 12;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* -----------------------------------------------------------
     Scroll-triggered reveal animations
  ----------------------------------------------------------- */
  var revealEls = qsa('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var delay = (i % 6) * 70;
          setTimeout(function () { el.classList.add('is-visible'); }, delay);
          revealObserver.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* -----------------------------------------------------------
     Portfolio filter
  ----------------------------------------------------------- */
  var filterBtns = qsa('.filter-btn');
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

      masonryItems.forEach(function (item) {
        var match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* -----------------------------------------------------------
     Lightbox gallery
  ----------------------------------------------------------- */
  var lightbox = qs('#lightbox');
  var lightboxImg = qs('#lightboxImg');
  var lightboxCaption = qs('#lightboxCaption');
  var lightboxClose = qs('#lightboxClose');
  var lightboxPrev = qs('#lightboxPrev');
  var lightboxNext = qs('#lightboxNext');
  var currentIndex = 0;
  var visibleItems = [];

  function getVisibleItems() {
    return masonryItems.filter(function (item) { return !item.classList.contains('is-hidden'); });
  }

  function openLightbox(index) {
    visibleItems = getVisibleItems();
    if (!visibleItems.length) return;
    currentIndex = index;
    renderLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function renderLightbox() {
    var item = visibleItems[currentIndex];
    if (!item) return;
    var caption = item.getAttribute('data-caption') || '';
    var bg = item.style.background;
    var imgEl = item.querySelector('img');

    lightboxImg.style.background = bg;
    lightboxImg.setAttribute('aria-label', caption);
    lightboxCaption.textContent = caption;

    // Show real photo in lightbox if available
    lightboxImg.innerHTML = '';
    if (imgEl) {
      var lbImg = document.createElement('img');
      lbImg.src = imgEl.src;
      lbImg.alt = caption;
      lbImg.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;';
      lightboxImg.appendChild(lbImg);
    }
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function showNext() {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex + 1) % visibleItems.length;
    renderLightbox();
  }

  function showPrev() {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    renderLightbox();
  }

  masonryItems.forEach(function (item, idx) {
    item.addEventListener('click', function () {
      var visible = getVisibleItems();
      var indexInVisible = visible.indexOf(item);
      openLightbox(indexInVisible === -1 ? 0 : indexInVisible);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', showNext);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrev);

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNext();
      if (e.key === 'ArrowLeft') showPrev();
    }
  });

  /* -----------------------------------------------------------
     Testimonial carousel dots (scroll-snap driven)
  ----------------------------------------------------------- */
  var track = qs('#testimonialTrack');
  var dotsWrap = qs('#testimonialDots');

  if (track && dotsWrap) {
    var cards = qsa('.testimonial-card', track);
    cards.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      dot.addEventListener('click', function () {
        var card = cards[i];
        track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
      });
      dotsWrap.appendChild(dot);
    });

    var dotEls = qsa('.dot', dotsWrap);

    var scrollTimeout;
    track.addEventListener('scroll', function () {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(function () {
        var trackLeft = track.scrollLeft;
        var closestIdx = 0;
        var closestDist = Infinity;
        cards.forEach(function (card, i) {
          var dist = Math.abs(card.offsetLeft - track.offsetLeft - trackLeft);
          if (dist < closestDist) { closestDist = dist; closestIdx = i; }
        });
        dotEls.forEach(function (d, i) { d.classList.toggle('is-active', i === closestIdx); });
      }, 100);
    }, { passive: true });
  }

  /* -----------------------------------------------------------
     FAQ accordion
  ----------------------------------------------------------- */
  qsa('.accordion-trigger').forEach(function (trigger) {
    var panel = trigger.nextElementSibling;

    trigger.addEventListener('click', function () {
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close all others (single-open accordion)
      qsa('.accordion-trigger').forEach(function (other) {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          other.nextElementSibling.style.maxHeight = null;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? null : panel.scrollHeight + 'px';
    });
  });

  /* -----------------------------------------------------------
     Contact form validation -> redirect to WhatsApp with details
  ----------------------------------------------------------- */
  var form = qs('#contactForm');
  var formSuccess = qs('#formSuccess');

  function setError(fieldName, message) {
    var errorEl = qs('[data-error-for="' + fieldName + '"]');
    var row = errorEl ? errorEl.closest('.form-row') : null;
    if (errorEl) errorEl.textContent = message || '';
    if (row) row.classList.toggle('has-error', !!message);
  }

  function validateForm(data) {
    var valid = true;

    if (!data.name.trim()) {
      setError('name', 'Please enter your name.');
      valid = false;
    } else {
      setError('name', '');
    }

    var phonePattern = /^[6-9]\d{9}$/;
    var cleanedPhone = data.phone.replace(/\D/g, '').slice(-10);
    if (!phonePattern.test(cleanedPhone)) {
      setError('phone', 'Enter a valid 10-digit mobile number.');
      valid = false;
    } else {
      setError('phone', '');
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(data.email.trim())) {
      setError('email', 'Enter a valid email address.');
      valid = false;
    } else {
      setError('email', '');
    }

    if (!data.service) {
      setError('service', 'Please choose a service.');
      valid = false;
    } else {
      setError('service', '');
    }

    return valid;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var data = {
        name: qs('#name').value,
        phone: qs('#phone').value,
        email: qs('#email').value,
        service: qs('#service').value,
        message: qs('#message').value
      };

      if (!validateForm(data)) {
        formSuccess.hidden = true;
        return;
      }

      var text = 'Hi, I am ' + data.name.trim() +
        '. I am interested in ' + data.service + '.' +
        (data.message.trim() ? ' Details: ' + data.message.trim() + '.' : '') +
        ' My email is ' + data.email.trim() + '.';

      var url = 'https://wa.me/919384649323?text=' + encodeURIComponent(text);

      formSuccess.hidden = false;
      setTimeout(function () {
        window.open(url, '_blank', 'noopener');
      }, 600);
    });

    // Clear individual field errors as the user types
    ['name', 'phone', 'email', 'service'].forEach(function (id) {
      var el = qs('#' + id);
      if (el) {
        el.addEventListener('input', function () { setError(id, ''); });
        el.addEventListener('change', function () { setError(id, ''); });
      }
    });
  }

  /* -----------------------------------------------------------
     Lazy-loading safeguard for any future <img> assets
     (native loading="lazy" is used in markup; this is a
     progressive-enhancement fallback for older browsers)
  ----------------------------------------------------------- */
  if ('loading' in HTMLImageElement.prototype === false) {
    qsa('img[loading="lazy"]').forEach(function (img) {
      if (img.dataset.src) img.src = img.dataset.src;
    });
  }

})();
