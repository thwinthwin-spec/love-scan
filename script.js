/**
 * Romantic love site - password gate, reveal, floating hearts, lightbox.
 * Password: 201011
 */
(function () {
  'use strict';

  var PASSWORD = '201011';

  var gate = document.getElementById('gate');
  var site = document.getElementById('site');
  var form = document.getElementById('passForm');
  var input = document.getElementById('password');
  var errorEl = document.getElementById('passError');
  var toggle = document.getElementById('togglePass');
  var eyeIcon = document.getElementById('eyeIcon');
  var heartsLayer = document.getElementById('heartsLayer');

  // ---------- Floating hearts ----------
  var heartChars = ['\u2665', '\u2661', '\u2764'];
  function spawnHeart() {
    if (!heartsLayer) return;
    var h = document.createElement('span');
    h.className = 'floating-heart';
    h.textContent = heartChars[Math.floor(Math.random() * heartChars.length)];
    var size = 14 + Math.random() * 20;
    var left = Math.random() * 100;
    var duration = 8 + Math.random() * 8;
    var drift = (Math.random() * 80 - 40).toFixed(0) + 'px';
    h.style.left = left + 'vw';
    h.style.fontSize = size + 'px';
    h.style.animationDuration = duration + 's';
    h.style.setProperty('--drift', drift);
    heartsLayer.appendChild(h);
    setTimeout(function () { h.remove(); }, duration * 1000);
  }

  function startHearts(intense) {
    // a few initial hearts
    var initial = intense ? 10 : 6;
    for (var i = 0; i < initial; i++) {
      (function (delay) {
        setTimeout(spawnHeart, delay);
      })(i * 350);
    }
    // steady stream
    var interval = intense ? 700 : 1400;
    if (window._heartInterval) clearInterval(window._heartInterval);
    window._heartInterval = setInterval(spawnHeart, interval);
  }

  function burstHearts() {
    for (var i = 0; i < 18; i++) {
      (function (delay) { setTimeout(spawnHeart, delay); })(i * 120);
    }
  }

  // start gentle hearts on load
  startHearts(false);

  // ---------- Toggle password visibility ----------
  if (toggle && input) {
    toggle.addEventListener('click', function () {
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      if (eyeIcon) {
        eyeIcon.innerHTML = show
          ? '<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'
          : '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>';
      }
    });
  }

  // ---------- Unlock ----------
  function unlock() {
    if (!gate || !site) return;
    // remember unlock for this tab session
    try { sessionStorage.setItem('love_unlocked', '1'); } catch (e) {}

    gate.classList.add('leaving');
    burstHearts();
    startHearts(true);

    setTimeout(function () {
      gate.classList.add('hidden');
      gate.setAttribute('aria-hidden', 'true');
      site.style.display = 'block';
      site.setAttribute('aria-hidden', 'false');
      // force reflow then reveal
      void site.offsetHeight;
      site.classList.add('revealed');
      site.classList.add('visible');
      document.body.classList.remove('locked');
      window.scrollTo({ top: 0, behavior: 'instant' });
      initReveal();
    }, 850);
  }

  // ---------- Password form ----------
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = (input.value || '').trim();
      if (!val) {
        showError('password လေး ရိုက်ထည့်ပေးပါ ♥');
        shake();
        return;
      }
      if (val === PASSWORD) {
        errorEl.textContent = '';
        errorEl.style.color = '#7a9a7e';
        errorEl.textContent = 'Welcome, my love...';
        input.disabled = true;
        setTimeout(unlock, 450);
      } else {
        showError('password မှားနေတယ်နော်... ထပ်ကြိုးစားကြည့်ပါ ♥');
        shake();
        input.select();
      }
    });
  }

  function showError(msg) {
    errorEl.style.color = '#c44f63';
    errorEl.textContent = msg;
  }
  function shake() {
    input.classList.remove('shake');
    // reflow to restart animation
    void input.offsetWidth;
    input.classList.add('shake');
  }

  // ---------- Auto-unlock if already unlocked in this tab ----------
  function alreadyUnlocked() {
    try { return sessionStorage.getItem('love_unlocked') === '1'; } catch (e) { return false; }
  }

  if (alreadyUnlocked()) {
    // skip gate immediately
    gate.classList.add('hidden');
    gate.setAttribute('aria-hidden', 'true');
    site.style.display = 'block';
    site.setAttribute('aria-hidden', 'false');
    site.classList.add('revealed');
    site.classList.add('visible');
    document.body.classList.remove('locked');
    startHearts(true);
    // init reveal after DOM ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initReveal);
    } else {
      initReveal();
    }
  } else {
    document.body.classList.add('locked');
  }

  // ---------- Scroll reveal ----------
  function initReveal() {
    var targets = document.querySelectorAll('.letter-photo-wrap, .letter-card, .section-head, .g-item, .p-card, .promise-title, .promise-text, .promise-hearts');
    for (var i = 0; i < targets.length; i++) {
      targets[i].classList.add('reveal');
    }
    if (!('IntersectionObserver' in window)) {
      for (var j = 0; j < targets.length; j++) targets[j].classList.add('in');
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    for (var k = 0; k < targets.length; k++) obs.observe(targets[k]);
  }

  // ---------- Lightbox ----------
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  var currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function updateLightbox() {
    var item = galleryItems[currentIndex];
    if (!item) return;
    var img = item.querySelector('img');
    var cap = item.querySelector('figcaption span');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.getAttribute('alt') || 'Memory photo';
    lbCap.textContent = cap ? cap.textContent : '';
  }
  function step(dir) {
    currentIndex = (currentIndex + dir + galleryItems.length) % galleryItems.length;
    updateLightbox();
  }

  galleryItems.forEach(function (item, idx) {
    item.addEventListener('click', function () { openLightbox(idx); });
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(idx); }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { step(1); });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

})();
