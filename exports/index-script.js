/*
  ============================================================
  CINE ACADEMY — index.html — JavaScript (Consolidated)
  All <script> blocks from the page merged into one file.
  Paste into your web builder's Custom JS field,
  or wrap in <script>...</script> and place before </body>.

  REQUIRES these CDN scripts in <head>:
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js"></script>
  ============================================================
*/


/* ══════════════════════════════════════════════════════════
   1. BOKEH CANVAS PARTICLES (Hero section)
   ══════════════════════════════════════════════════════════ */
(function() {
  var cv = document.getElementById('hero-canvas');
  if (!cv) return;
  var cx = cv.getContext('2d');
  var DPR = window.devicePixelRatio || 1;
  var W, H;

  function resize() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width  = W * DPR;
    cv.height = H * DPR;
    cx.scale(DPR, DPR);
  }
  window.addEventListener('resize', resize);
  resize();

  /* Brand-weighted palette */
  var PAL = [
    { c:[152,28,28],  w:5 },  /* crimson        */
    { c:[200,55,55],  w:3 },  /* bright crimson  */
    { c:[240,235,225],w:1 },  /* cream           */
    { c:[50, 72, 72], w:2 },  /* muted teal      */
  ];
  var TOTAL_W = PAL.reduce(function(s,p){return s+p.w;},0);

  function randColor() {
    var r = Math.random() * TOTAL_W, s = 0;
    for (var i=0;i<PAL.length;i++){
      s += PAL[i].w;
      if (r < s) return PAL[i].c;
    }
    return PAL[0].c;
  }

  var NUM = 52;
  var pts = [];

  function mkP(stagger) {
    var r = 1.8 + Math.random() * 11;
    return {
      x:   Math.random() * W,
      y:   stagger ? Math.random() * H : H + r * 5,
      r:   r,
      a:   0.06 + Math.random() * 0.20,
      vx:  (Math.random() - 0.5) * 0.14,
      vy:  -(0.05 + Math.random() * 0.20),
      c:   randColor(),
      t:   stagger ? Math.random() * 400 : 0,
      max: 260 + Math.floor(Math.random() * 340),
    };
  }

  for (var i=0;i<NUM;i++) pts.push(mkP(true));

  function draw(p) {
    var prog  = p.t / p.max;
    var fade  = prog < 0.12 ? prog/0.12 : prog > 0.82 ? (1-prog)/0.18 : 1;
    var alpha = p.a * fade;
    if (alpha < 0.004) return;
    var r = p.r, x = p.x, y = p.y;
    var c = p.c;
    /* Soft glow halo */
    var g2 = cx.createRadialGradient(x,y,0,x,y,r*4);
    g2.addColorStop(0,'rgba('+c[0]+','+c[1]+','+c[2]+','+(alpha*0.22)+')');
    g2.addColorStop(1,'rgba('+c[0]+','+c[1]+','+c[2]+',0)');
    cx.beginPath(); cx.arc(x,y,r*4,0,Math.PI*2);
    cx.fillStyle=g2; cx.fill();
    /* Core disc */
    var g1 = cx.createRadialGradient(x,y,0,x,y,r);
    g1.addColorStop(0,'rgba('+c[0]+','+c[1]+','+c[2]+','+alpha+')');
    g1.addColorStop(1,'rgba('+c[0]+','+c[1]+','+c[2]+',0)');
    cx.beginPath(); cx.arc(x,y,r,0,Math.PI*2);
    cx.fillStyle=g1; cx.fill();
  }

  var dead = false;
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ dead=true; } else { dead=false; loop(); }
  });

  function loop() {
    if (dead) return;
    cx.clearRect(0,0,W,H);
    for (var i=0;i<pts.length;i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy; p.t++;
      draw(p);
      if (p.t >= p.max || p.y < -p.r*5) pts[i] = mkP(false);
    }
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ══════════════════════════════════════════════════════════
   2. VSL SECTION — Intersection observer + 3D scroll animation
   ══════════════════════════════════════════════════════════ */
(function () {
  var els = document.querySelectorAll('#vsl-section .vsl-el');
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { entry.target.classList.add('vsl-visible'); }, delay);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(function (el) { obs.observe(el); });
})();

/* VSL card — 3D perspective scroll animation */
(function () {
  var card = document.getElementById('vsl-scroll-card');
  if (!card) return;

  function updateVSLCard() {
    var rect = card.getBoundingClientRect();
    var viewH = window.innerHeight;

    /* progress 0 = card top at viewport bottom; 1 = card fully settled */
    var progress = (viewH - rect.top) / (viewH * 0.72);
    progress = Math.max(0, Math.min(1, progress));

    var isMobile = window.innerWidth <= 768;
    var startScale = isMobile ? 0.82 : 0.88;

    var rotateX  = -20 + (20 * progress);
    var scale    = startScale + ((1 - startScale) * progress);
    var transY   = 60 * (1 - progress);
    var opacity  = Math.min(1, progress * 1.6);

    card.style.opacity   = opacity;
    card.style.transform =
      'perspective(1400px) rotateX(' + rotateX + 'deg) ' +
      'scale(' + scale + ') ' +
      'translateY(' + transY + 'px)';
  }

  window.addEventListener('scroll', updateVSLCard, { passive: true });
  window.addEventListener('resize', updateVSLCard);
  updateVSLCard();
})();


/* ══════════════════════════════════════════════════════════
   3. FEATURE SHOWCASE CAROUSEL
   ══════════════════════════════════════════════════════════ */
(function () {
  var DURATION = 5000;
  var current  = 0;
  var timer    = null;
  var outTimer = null;
  var slides   = Array.prototype.slice.call(document.querySelectorAll('.feat2-slide'));
  var tabs     = Array.prototype.slice.call(document.querySelectorAll('.feat2-tab'));
  var prog     = document.getElementById('feat2-prog');
  var counter  = document.getElementById('feat2-counter');
  var n = slides.length;

  function pad(x) { return x < 10 ? '0' + x : '' + x; }

  function updateCounter(idx) {
    if (!counter) return;
    counter.innerHTML = '<span>' + pad(idx + 1) + '</span> / ' + pad(n);
  }

  function startProg() {
    if (!prog) return;
    prog.style.transition = 'none';
    prog.style.width = '0%';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        prog.style.transition = 'width ' + DURATION + 'ms linear';
        prog.style.width = '100%';
      });
    });
  }

  /* Force-restart Ken Burns by cloning & reinserting the img */
  function restartKenBurns(slide) {
    var wrap = slide.querySelector('.feat2-img-wrap');
    if (!wrap) return;
    var img = wrap.querySelector('img');
    if (!img) return;
    var clone = img.cloneNode(true);
    wrap.replaceChild(clone, img);
  }

  function goTo(idx) {
    var prev = current;
    current  = ((idx % n) + n) % n;
    if (prev === current) return;

    var prevWrap = slides[prev].querySelector('.feat2-img-wrap');
    if (prevWrap) prevWrap.style.transform = '';

    slides[prev].classList.remove('f2-active');
    slides[prev].classList.add('f2-out');
    clearTimeout(outTimer);
    outTimer = setTimeout(function () { slides[prev].classList.remove('f2-out'); }, 620);

    restartKenBurns(slides[current]);
    slides[current].classList.add('f2-active');

    tabs[prev].classList.remove('f2-active');
    tabs[current].classList.add('f2-active');
    /* Scroll only the nav strip horizontally */
    var nav = document.getElementById('feat2-nav');
    if (nav) {
      var t = tabs[current];
      var tLeft = t.offsetLeft;
      var tRight = tLeft + t.offsetWidth;
      var navL = nav.scrollLeft;
      var navW = nav.offsetWidth;
      if (tLeft < navL + 10) {
        nav.scrollLeft = tLeft - 10;
      } else if (tRight > navL + navW - 10) {
        nav.scrollLeft = tRight - navW + 10;
      }
    }

    updateCounter(current);
    startProg();
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () { goTo(current + 1); }, DURATION);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { goTo(i); startTimer(); });
  });

  var prevBtn = document.getElementById('feat2-prev');
  var nextBtn = document.getElementById('feat2-next');
  if (prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); startTimer(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); startTimer(); });

  var stage = document.getElementById('feat2-stage');
  if (stage) {
    stage.addEventListener('mouseenter', function () { clearInterval(timer); });
    stage.addEventListener('mouseleave', function () {
      var wrap = slides[current].querySelector('.feat2-img-wrap');
      if (wrap) {
        wrap.style.transition = 'transform 0.6s ease-out';
        wrap.style.transform = '';
        setTimeout(function () { if (wrap) wrap.style.transition = 'transform 0.12s ease-out'; }, 620);
      }
      startTimer();
    });

    /* Mouse parallax */
    stage.addEventListener('mousemove', function (e) {
      var rect = stage.getBoundingClientRect();
      var mx = (e.clientX - rect.left) / rect.width  - 0.5;
      var my = (e.clientY - rect.top)  / rect.height - 0.5;
      var wrap = slides[current].querySelector('.feat2-img-wrap');
      if (wrap) {
        wrap.style.transform = 'translate(' + (mx * 18) + 'px, ' + (my * 11) + 'px)';
      }
    });
  }

  updateCounter(0);
  startProg();
  startTimer();
})();


/* ══════════════════════════════════════════════════════════
   4. HERO TITLE CYCLING ANIMATION
   ══════════════════════════════════════════════════════════ */
(function () {
  var titles = ["Never Get", "Wish They Had", "Needed"];
  var idx = 0;

  function cycle() {
    var wrapper = document.getElementById("hero-anim-wrapper");
    var current = wrapper.querySelector(".active");
    idx = (idx + 1) % titles.length;

    var next = document.createElement("span");
    next.textContent = titles[idx];
    next.className = "hero-anim-span active";
    next.style.cssText =
      "position:absolute;inset:0;display:flex;align-items:center;color:#8C1818;" +
      "animation:heroIn 0.65s cubic-bezier(0.34,1.56,0.64,1) both;";

    current.classList.remove("active");
    current.style.animation = "heroOut 0.4s cubic-bezier(0.4,0,0.2,1) both";
    current.addEventListener(
      "animationend",
      function () {
        if (current.parentNode) current.parentNode.removeChild(current);
      },
      { once: true }
    );

    wrapper.appendChild(next);
  }

  setInterval(cycle, 2500);
})();


/* ══════════════════════════════════════════════════════════
   5. LENIS SMOOTH SCROLL
   ══════════════════════════════════════════════════════════ */
(function () {
  var lenis = new Lenis({
    lerp: 0.065,
    smoothWheel: true,
    wheelMultiplier: 1.3,
    touchMultiplier: 2.0,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
})();


/* ══════════════════════════════════════════════════════════
   6. TOPICS STACKING SCROLL ANIMATION
   ══════════════════════════════════════════════════════════ */
(function () {
  var stack = document.getElementById('topics-stack');
  if (!stack) return;
  var cards = stack.querySelectorAll('.t-inner');
  var n = cards.length;

  cards.forEach(function (c) { c.style.willChange = 'transform'; });

  function update() {
    var rect = stack.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;
    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));

    cards.forEach(function (card, i) {
      var rangeStart = i / n;
      var p = rangeStart >= 1
        ? 0
        : Math.max(0, Math.min(1, (progress - rangeStart) / (1 - rangeStart)));
      var targetScale = Math.max(0.72, 1 - (n - i - 1) * 0.05);
      var scale = 1 - (1 - targetScale) * p;
      card.style.transform = 'scale(' + scale + ')';
    });
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();


/* ══════════════════════════════════════════════════════════
   7. BREATHE SCROLL ANIMATION (sections scale in on enter)
   ══════════════════════════════════════════════════════════ */
(function () {
  var style = document.createElement('style');
  style.textContent = [
    '.breathe {',
    '  opacity: 0;',
    '  transform: scale(0.92) translateY(24px);',
    '  transition: opacity 0.72s ease, transform 0.80s cubic-bezier(0.34,1.56,0.64,1);',
    '  will-change: opacity, transform;',
    '}',
    '.breathe.breathe-in { opacity: 1; transform: scale(1) translateY(0); }',
  ].join('\n');
  document.head.appendChild(style);

  var sections = document.querySelectorAll('section');
  var targets  = [];

  sections.forEach(function (section, i) {
    if (i === 0) return;                       /* skip hero */
    if (section.id === 'vsl-section') return;  /* skip VSL  */

    var content = section.querySelector(':scope > div[style*="max-width"]');
    if (content) {
      content.classList.add('breathe');
      targets.push(content);
    }
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('breathe-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.10 });

  targets.forEach(function (el) { observer.observe(el); });
})();


/* ══════════════════════════════════════════════════════════
   8. PAIN SECTION TITLE CYCLING ANIMATION
   ══════════════════════════════════════════════════════════ */
(function () {
  var painTitles = ["The Fundamentals.", "The Tools.", "The Eye."];
  var painIdx = 0;

  function painCycle() {
    var wrapper = document.getElementById("pain-anim-wrapper");
    if (!wrapper) return;
    var current = wrapper.querySelector(".pain-anim-span.active");
    painIdx = (painIdx + 1) % painTitles.length;

    var next = document.createElement("span");
    next.textContent = painTitles[painIdx];
    next.className = "pain-anim-span active";
    next.style.cssText =
      "position:absolute;inset:0;display:flex;align-items:center;color:#8C1818;" +
      "animation:heroIn 0.65s cubic-bezier(0.34,1.56,0.64,1) both;";

    current.classList.remove("active");
    current.style.animation = "heroOut 0.4s cubic-bezier(0.4,0,0.2,1) both";
    current.addEventListener(
      "animationend",
      function () {
        if (current.parentNode) current.parentNode.removeChild(current);
      },
      { once: true }
    );

    wrapper.appendChild(next);
  }

  setInterval(painCycle, 2500);
})();
