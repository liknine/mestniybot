(() => {
  const root = document.documentElement;
  const app = document.getElementById('app');
  if (!app) return;
  const surface = document.createElement('canvas');
  surface.className = 'season-snowfall';
  surface.setAttribute('aria-hidden', 'true');
  app.append(surface);
  const ctx = surface.getContext('2d', { alpha: true });
  if (!ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = ['home', 'catalog', 'profile'].map(id => document.getElementById(id)).filter(Boolean);
  const nav = document.getElementById('bottomNav');
  const viewport = window.visualViewport;
  const telegram = window.Telegram?.WebApp;
  const flakes = [];
  let frame = 0, prev = 0, width = 0, height = 0, dpr = 0, top = 0, count = 0;
  let viewportLeft = 0;
  let scene, homeNews, layoutDirty = true, clipDirty = true, clipped = -1;
  function active() {
    return root.dataset.mestniySeason === 'fir' && root.hasAttribute('data-mestniy-snow')
      && !root.hasAttribute('data-mestniy-suspended') && !document.hidden && !motion.matches
      && scenes.some(el => el.classList.contains('active'));
  }
  function visibleHeight(edge = Infinity) {
    const navTop = nav && !nav.hidden ? nav.getBoundingClientRect().top - top : Infinity;
    return Math.max(0, Math.min(height, navTop, edge));
  }
  function clipToContent() {
    const edge = homeNews ? homeNews.getBoundingClientRect().top - top : Infinity;
    const inset = height - Math.min(visibleHeight(edge), telegram?.viewportHeight || Infinity);
    if (inset === clipped) return;
    clipped = inset;
    surface.style.clipPath = `inset(0 0 ${inset}px 0)`;
  }
  function layout() {
    const box = app.getBoundingClientRect();
    viewportLeft = viewport?.offsetLeft ?? 0;
    const left = Math.max(box.left, viewportLeft);
    const w = Math.round(Math.min(box.right, viewportLeft + (viewport?.width ?? innerWidth)) - left);
    const h = Math.round(Math.min(viewport?.height ?? innerHeight, telegram?.viewportStableHeight || Infinity));
    const dpi = Math.min(devicePixelRatio || 1, 1.5);
    if (w <= 0 || h <= 0) return false;
    top = viewport?.offsetTop ?? 0;
    surface.style.top = `${top}px`;
    surface.style.left = `${left}px`;
    const resized = w !== width || h !== height || dpi !== dpr;
    if (resized) {
      width = w; height = h; dpr = dpi;
      surface.style.width = `${w}px`;
      surface.style.height = `${h}px`;
      const pixelsWide = Math.round(w * dpi);
      const pixelsHigh = Math.round(h * dpi);
      if (surface.width !== pixelsWide) surface.width = pixelsWide;
      if (surface.height !== pixelsHigh) surface.height = pixelsHigh;
      ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    }
    const nextScene = scenes.find(el => el.classList.contains('active'));
    if (!resized && scene === nextScene) return true;
    scene = nextScene;
    homeNews = scene?.querySelector('.home-news-shell');
    const densityBoundary = homeNews || scene?.querySelector('#catalogGrid');
    const edgeAtTop = densityBoundary ? densityBoundary.getBoundingClientRect().top + window.scrollY - top : Infinity;
    // Use the scene's unscrolled opening to retain its density in the larger field.
    const opening = Math.max(Math.min(120, height), visibleHeight(edgeAtTop));
    const visibleCount = Math.max(12, Math.min(44, Math.round(width * opening / 8500)));
    count = Math.round(visibleCount * height / opening);
    for (let i = flakes.length; i < count; i++) {
      const depth = i % 8 === 0 ? 2 : (i % 3 === 0 ? 1 : 0);
      flakes.push({ x:Math.random()*w, y:Math.random()*h, depth, phase:Math.random()*6.28,
        r:[.72,1.15,1.7][depth] + Math.random()*[.53,.55,.78][depth],
        vy:[19,28,39][depth]+Math.random()*[8,11,13][depth], vx:Math.random()*12-4,
        alpha:[.54,.69,.82][depth]+Math.random()*.1 });
    }
    return true;
  }
  function animate(now) {
    frame = 0;
    if (!active()) return stop();
    const needsLayout = layoutDirty;
    if (needsLayout) {
      layoutDirty = false;
      if (!layout()) return stop();
      surface.setAttribute('data-running','');
    }
    if (clipDirty) {
      clipDirty = false;
      clipToContent();
    }
    const dt = prev ? Math.min(.10, (now-prev)/1000) : 0;
    // Draw at ~30fps, using actual elapsed time for consistent speed.
    if (!needsLayout && prev && now-prev < 29) { frame=requestAnimationFrame(animate); return; }
    prev=now;
    ctx.clearRect(0,0,width,height);
    for (let i = 0; i < count; i++) {
      const p = flakes[i];
      p.phase += dt * (.65 + p.depth*.37);
      p.x += dt * (p.vx + Math.sin(p.phase)*(8+p.depth*3));
      p.y += dt * p.vy;
      if (p.y > height+5) { p.y=-5-Math.random()*35; p.x=Math.random()*width; }
      if (p.x < -8) p.x=width+8; else if (p.x > width+8) p.x=-8;
      ctx.globalAlpha=p.alpha;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,2*Math.PI);
      ctx.fillStyle=['#e8f1f7','#f5faff','#ffffff'][p.depth]; ctx.fill();
      // Fine cool edge keeps the flakes readable over the white interface.
      ctx.lineWidth=[.44,.58,.68][p.depth]; ctx.strokeStyle='#8395a8'; ctx.stroke();
    }
    ctx.globalAlpha=1;
    frame=requestAnimationFrame(animate);
  }
  function stop() {
    if(frame) cancelAnimationFrame(frame);
    frame=0; prev=0;
    surface.removeAttribute('data-running');
    ctx.clearRect(0,0,width,height);
  }
  function sync() {
    if (!active()) { stop(); return; }
    layoutDirty = clipDirty = true;
    if (!frame) frame=requestAnimationFrame(animate);
  }
  function queueClip() { clipDirty = true; }
  const observer = new MutationObserver(sync);
  observer.observe(root, {attributes:true,attributeFilter:['data-mestniy-season','data-mestniy-snow','data-mestniy-suspended']});
  for (const scene of scenes) observer.observe(scene,{attributes:true,attributeFilter:['class','hidden']});
  if(nav) observer.observe(nav,{attributes:true,attributeFilter:['hidden','class']});
  if (window.ResizeObserver) {
    const boundaries = new ResizeObserver(queueClip);
    for (const el of [nav, ...document.querySelectorAll('#catalog .search-panel, #home .home-spacer')]) {
      if (el) boundaries.observe(el);
    }
  }
  window.addEventListener('resize', sync,{passive:true});
  window.addEventListener('scroll', queueClip,{passive:true});
  viewport?.addEventListener('resize', sync,{passive:true});
  if (viewport) {
    viewport.addEventListener('scroll', () => {
      if (viewport.offsetTop !== top || viewport.offsetLeft !== viewportLeft) sync();
    }, {passive:true});
  }
  telegram?.onEvent?.('viewportChanged', event => {
    if (event.isStateStable) sync();
    else queueClip();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', sync);
  if (motion.addEventListener) motion.addEventListener('change',sync); else motion.addListener(sync);
  sync();
})();
