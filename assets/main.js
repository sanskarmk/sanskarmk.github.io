(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
    // safety net: never leave content hidden
    setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 4000);
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* count-up numbers */
  function fmt(n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10);
    var pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    var final = pre + fmt(target, d) + suf;
    el.textContent = final;
    if (reduce || !('IntersectionObserver' in window)) return;
    var seen = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      seen.disconnect();
      var start = performance.now(), dur = 1100;
      (function tick(t) {
        var p = Math.min((t - start) / dur, 1), v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = p < 1 ? pre + fmt(v, d) + suf : final;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.6 });
    seen.observe(el);
  });

  /* role typer */
  var out = document.getElementById('typed');
  var roles = ['Technical Lead', 'Forward Deployed Engineer', 'AI platform engineer', 'MCP server builder'];
  if (out && !reduce) {
    var r = 0, c = 0, del = false;
    (function loop() {
      var word = roles[r];
      out.textContent = word.slice(0, c);
      var wait = del ? 35 : 75;
      if (!del && c === word.length) { del = true; wait = 1400; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
      else { c += del ? -1 : 1; }
      setTimeout(loop, wait);
    })();
  }

  /* soft cursor light + card spotlight */
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
    document.querySelectorAll('.spot').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var b = card.getBoundingClientRect();
        card.style.setProperty('--cx', (e.clientX - b.left) + 'px');
        card.style.setProperty('--cy', (e.clientY - b.top) + 'px');
      });
    });
  }
})();
