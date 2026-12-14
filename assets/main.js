/* Sanskar Khandelwal — portfolio. Vanilla JS, no build step. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var lenis = null;

  /* ---------- theme ---------- */
  $('#theme').addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    var m = $('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#07070a' : '#f2f0ea';
  });

  /* ---------- smooth scroll (Lenis, optional) ---------- */
  function initLenis() {
    if (reduce || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var el = $(id); if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: -20, duration: 1.6 });
      });
    });
  }

  /* ---------- split hero text ---------- */
  $$('[data-split]').forEach(function (el, n) {
    var txt = el.textContent; el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--base', n * 200 + 'ms');
    txt.split('').forEach(function (c, i) {
      var s = d.createElement('span'); s.className = 'ch'; s.textContent = c;
      s.style.setProperty('--i', i); el.appendChild(s);
    });
  });

  /* ---------- scroll-words (about) ---------- */
  var words = [];
  (function () {
    var el = $('#aboutWords'); if (!el) return;
    var text = el.textContent.trim().split(/\s+/); el.textContent = '';
    text.forEach(function (w) {
      var s = d.createElement('span'); s.className = 'w'; s.textContent = w + ' ';
      el.appendChild(s); words.push(s);
    });
  })();
  function updateWords() {
    if (!words.length) return;
    var el = $('#aboutWords'), r = el.getBoundingClientRect(), vh = innerHeight;
    var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    p = Math.max(0, Math.min(1, p));
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
  }

  /* ---------- reveal ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  $$('.reveal').forEach(function (el, i) {
    el.style.setProperty('--d', (i % 3) * 0.08 + 's');
    io.observe(el);
  });
  setTimeout(function () { $$('.reveal').forEach(function (e) { e.classList.add('in'); }); }, 6000); // safety net

  /* ---------- count-up ---------- */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.dataset.count), dec = +el.dataset.decimals || 0,
          pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1800;
      function fmt(v) { return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; }
      if (reduce) return;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 4));
        el.textContent = fmt(v); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(to);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- typed role ---------- */
  (function () {
    var el = $('#typed'); if (!el || reduce) return;
    var roles = ['AI platform engineer', 'Technical Lead', 'Forward Deployed Engineer', 'MCP server builder'], r = 0, c = roles[0].length, del = true;
    (function step() {
      var w = roles[r];
      if (del) { c--; if (c <= 0) { del = false; r = (r + 1) % roles.length; } }
      else { c++; if (c >= roles[r].length) { del = true; el.textContent = roles[r]; return setTimeout(step, 1800); } }
      el.textContent = roles[r].slice(0, Math.max(c, 0)) || ' ';
      setTimeout(step, del ? 35 : 70);
    })();
    setTimeout(function () { }, 0);
  })();

  /* ---------- scroll progress, nav, marquee velocity ---------- */
  var bar = $('#progress'), nav = $('#nav'), track = $('#marquee');
  var mqPos = 0, vel = 0, lastY = scrollY, dir = -1;
  if (track) { var row = track.firstElementChild; track.appendChild(row.cloneNode(true)); track.appendChild(row.cloneNode(true)); }
  function frame() {
    var y = scrollY, max = d.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    nav.classList.toggle('scrolled', y > 10);
    vel += ((y - lastY) - vel) * 0.1; lastY = y;
    if (track && !reduce) {
      var w = track.firstElementChild.offsetWidth;
      mqPos += dir * (0.6 + Math.abs(vel) * 0.35);
      if (vel > 0.2) dir = -1; else if (vel < -0.2) dir = 1;
      if (mqPos <= -w) mqPos += w; if (mqPos > 0) mqPos -= w;
      track.style.transform = 'translate3d(' + mqPos + 'px,0,0)';
    }
    updateWords();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- cursor, glow, spotlight, tilt, magnetic ---------- */
  if (fine && !reduce) {
    var dot = $('#cDot'), ring = $('#cRing'), lab = $('#cLabel'), hero = $('.hero');
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    root.classList.add('has-cursor');
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (mx - r.left) + 'px'); hero.style.setProperty('--my', (my - r.top) + 'px');
    });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(loop); })();
    addEventListener('mousedown', function () { ring.classList.add('down'); });
    addEventListener('mouseup', function () { ring.classList.remove('down'); });
    d.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a,button,[data-cursor]');
      ring.classList.toggle('hover', !!t);
      var l = t && t.dataset.cursor;
      ring.classList.toggle('label', !!l); lab.textContent = l || '';
    });

    $$('.card,.project').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--cx', (e.clientX - r.left) + 'px'); el.style.setProperty('--cy', (e.clientY - r.top) + 'px');
      });
    });
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 8) + 'deg) translateZ(0)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.3 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.4 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- starfield (contact) ---------- */
  (function () {
    var cv = $('#stars'); if (!cv || reduce) return;
    var ctx = cv.getContext('2d'), stars = [], W, H, ratio = Math.min(devicePixelRatio || 1, 2);
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * ratio; cv.height = H * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = []; for (var i = 0; i < Math.min(140, W * H / 9000); i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.3, p: Math.random() * 6.28, s: 0.5 + Math.random() });
    }
    size(); addEventListener('resize', size);
    var vis = true; new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
    (function draw(t) {
      if (vis) {
        ctx.clearRect(0, 0, W, H);
        var col = getComputedStyle(root).getPropertyValue('--accent').trim() || '#3b3bff';
        ctx.fillStyle = col;
        stars.forEach(function (s) { ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t / 1000 * s.s + s.p)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill(); });
      }
      requestAnimationFrame(draw);
    })(0);
  })();

  /* ---------- intro preloader ---------- */
  var intro = $('#intro'), num = $('#introNum'), ibar = $('#introBar');
  function start() {
    root.classList.add('ready');
    initLenis();
    setTimeout(function () { $$('.hero-title').forEach(function (h) { h.classList.add('in'); }); }, 350);
  }
  var seen = false; try { seen = sessionStorage.getItem('introSeen'); } catch (e) {}
  if (reduce || seen) { intro.remove(); start(); }
  else {
    d.body.classList.add('loading');
    var t0 = performance.now(), dur = 1500;
    (function tick(t) {
      var k = Math.min(1, (t - t0) / dur), v = Math.round(k * 100);
      num.textContent = String(v).padStart(3, '0'); ibar.style.transform = 'scaleX(' + k + ')';
      if (k < 1) return requestAnimationFrame(tick);
      intro.classList.add('done'); d.body.classList.remove('loading');
      try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
      start(); setTimeout(function () { intro.remove(); }, 1100);
    })(t0);
  }
  // if Lenis loads after start() (defer ordering), init then
  addEventListener('load', function () { if (!lenis) initLenis(); });
})();
