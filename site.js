(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu
  var toggle = document.getElementById('menuToggle'), links = document.getElementById('navLinks');
  toggle.addEventListener('click', function(){
    toggle.setAttribute('aria-expanded', links.classList.toggle('open'));
  });
  links.addEventListener('click', function(e){ if (e.target.closest('a')) links.classList.remove('open'); });
  var drop = document.querySelector('.drop-btn');
  drop.addEventListener('click', function(){ drop.setAttribute('aria-expanded', drop.parentElement.classList.toggle('open')); });
  document.addEventListener('click', function(e){ if (!e.target.closest('.has-dropdown')) drop.parentElement.classList.remove('open'); });

  // gentle fade-in while scrolling
  if (!reduce && 'IntersectionObserver' in window){
    var items = document.querySelectorAll('.reveal, .img-card, .article-item');
    items.forEach(function(el){ el.classList.add('reveal'); });
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function(list){
      list.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold: 0.12});
    items.forEach(function(el){ io.observe(el); });
  }

  var queued = false, draw = null;
  function onScroll(){ if (!queued && draw){ queued = true; requestAnimationFrame(function(){ queued = false; draw(); }); } }
  window.addEventListener('scroll', onScroll, {passive: true});

  var journey = document.getElementById('work');
  if (!journey){
    // work pages: light up each knot as you reach it
    var sections = document.querySelectorAll('.section');
    draw = function(){
      var end = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      sections.forEach(function(s){ s.classList.toggle('reached', end || s.getBoundingClientRect().top < window.innerHeight * 0.6); });
    };
    draw();
    return;
  }

  // homepage: the thread that draws itself
  var svg = document.getElementById('thread'), line = document.getElementById('line'),
      ghost = document.getElementById('ghost'), tip = document.getElementById('tip');
  var chapters = [].slice.call(document.querySelectorAll('.chapter'));
  var samples = [], total = 0, knotY = [];

  function build(){
    var box = journey.getBoundingClientRect(), w = box.width, h = box.height, small = w <= 760;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var pts = [{x: small ? 20 : w / 2, y: 0}];
    chapters.forEach(function(c){
      var k = c.querySelector('.knot').getBoundingClientRect();
      pts.push({x: k.left - box.left + k.width / 2, y: k.top - box.top + k.height / 2});
    });
    knotY = pts.slice(1).map(function(p){ return p.y; });
    pts.push({x: small ? 20 : w / 2, y: h});
    var d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++){
      var a = pts[i - 1], b = pts[i], dy = b.y - a.y;
      var swing = (small ? 16 : Math.min(w * 0.34, 380)) * (i % 2 ? 1 : -1);
      var far = small ? swing : -swing * (i % 3 === 0 ? 0.4 : 0.85);
      d += ' C' + (a.x + swing) + ' ' + (a.y + dy * 0.4) + ' ' + (b.x + far) + ' ' + (b.y - dy * 0.4) + ' ' + b.x + ' ' + b.y;
    }
    line.setAttribute('d', d); ghost.setAttribute('d', d);
    total = line.getTotalLength();
    samples = [];
    for (var s = 0; s <= 600; s++){
      var len = total * s / 600, p = line.getPointAtLength(len);
      samples.push({l: len, x: p.x, y: p.y});
    }
    line.style.strokeDasharray = total + ' ' + total;
    draw();
  }

  draw = function(){
    if (!samples.length) return;
    var target = reduce ? Infinity : window.innerHeight * 0.68 - journey.getBoundingClientRect().top;
    var at = samples[0];
    for (var i = 0; i < samples.length; i++){ if (samples[i].y <= target) at = samples[i]; else break; }
    line.style.strokeDashoffset = total - at.l;
    tip.setAttribute('cx', at.x); tip.setAttribute('cy', at.y);
    tip.style.display = (reduce || at.l === 0) ? 'none' : '';
    chapters.forEach(function(c, n){ c.classList.toggle('reached', target >= knotY[n] - 4); });
  };

  window.addEventListener('resize', build);
  window.addEventListener('load', build);
  if (window.ResizeObserver) new ResizeObserver(build).observe(journey);
  build();

  var art = document.getElementById('collage');
  if (art && !reduce){
    window.addEventListener('pointermove', function(e){
      if (e.pointerType !== 'mouse') return;
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      art.querySelectorAll('figure').forEach(function(f){
        f.style.setProperty('--mx', (x * f.dataset.depth) + 'px');
        f.style.setProperty('--my', (y * f.dataset.depth) + 'px');
      });
    });
  }
})();
