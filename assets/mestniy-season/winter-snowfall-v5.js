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
  let flakes = [], frame = 0, prev = 0, width = 0, height = 0, dpr = 0;
  function active() {
    return root.dataset.mestniySeason === 'fir' && root.hasAttribute('data-mestniy-snow')
      && !root.hasAttribute('data-mestniy-suspended') && !document.hidden && !motion.matches
      && scenes.some(el => el.classList.contains('active'));
  }
  function layout() {
    const nav = document.getElementById('bottomNav');
    const box = app.getBoundingClientRect();
    const w = Math.round(Math.min(innerWidth, box.width || innerWidth));
    const foreground = document.querySelector('#catalog.active #catalogGrid, #home.active .home-news-shell');
    const navTop = nav && !nav.hidden ? nav.getBoundingClientRect().top : innerHeight;
    const h = Math.max(0, Math.round(Math.min(innerHeight, navTop, foreground?.getBoundingClientRect().top ?? innerHeight)));
    const dpi = Math.min(devicePixelRatio || 1, 1.5);
    if (w <= 0 || h <= 0) return false;
    surface.style.left = Math.max(0, box.left) + 'px';
    if (w === width && h === height && dpi === dpr) return true;
    width = w; height = h; dpr = dpi;
    surface.style.width = w + 'px'; surface.style.height = h + 'px';
    surface.width = Math.round(w * dpi); surface.height = Math.round(h * dpi);
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    flakes = Array.from({length: Math.max(12, Math.min(44, Math.round(w * h / 8500)))}, (_, i) => {
      const depth = i % 8 === 0 ? 2 : (i % 3 === 0 ? 1 : 0);
      return { x:Math.random()*w, y:Math.random()*h, depth, phase:Math.random()*6.28,
        r:[.72,1.15,1.7][depth] + Math.random()*[.53,.55,.78][depth],
        vy:[19,28,39][depth]+Math.random()*[8,11,13][depth], vx:Math.random()*12-4,
        alpha:[.54,.69,.82][depth]+Math.random()*.1 };
    });
    return true;
  }
  function animate(now) {
    frame = 0;
    if (!active()) return stop();
    const dt = prev ? Math.min(.10, (now-prev)/1000) : 0;
    // Draw at ~30fps, using actual elapsed time for consistent speed.
    if (prev && now-prev < 29) { frame=requestAnimationFrame(animate); return; }
    prev=now;
    ctx.clearRect(0,0,width,height);
    for (const p of flakes) {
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
    if (!layout()) { stop(); return; }
    surface.setAttribute('data-running','');
    if (!frame) frame=requestAnimationFrame(animate);
  }
  const observer = new MutationObserver(sync);
  observer.observe(root, {attributes:true,attributeFilter:['data-mestniy-season','data-mestniy-snow','data-mestniy-suspended']});
  for (const scene of scenes) observer.observe(scene,{attributes:true,attributeFilter:['class','hidden']});
  const nav=document.getElementById('bottomNav');
  if(nav) observer.observe(nav,{attributes:true,attributeFilter:['hidden','class']});
  window.addEventListener('resize', sync,{passive:true});
  window.addEventListener('scroll', sync,{passive:true});
  window.visualViewport?.addEventListener('resize', sync,{passive:true});
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', sync);
  if (motion.addEventListener) motion.addEventListener('change',sync); else motion.addListener(sync);
  sync();
})();
