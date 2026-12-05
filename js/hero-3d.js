(() => {
  'use strict';
  const host = document.getElementById('hero-visual');
  const eligible = () => !(navigator.deviceMemory <= 1 || navigator.hardwareConcurrency <= 1);
  if (!host || !eligible() || !window.IntersectionObserver || !window.ResizeObserver) return;

  const paper = '#f7f8f7', ink = '#16181C', cyan = '#35C8D8';
  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext('2d');
  }

  function dashboard(ctx, progress, tick) {
    function rect(x, y, w, h, color, alpha = 1) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 1;
    }
    function label(value, x, y, size, weight = 400, color = ink) {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + size + 'px Arial, sans-serif';
      ctx.fillText(value, x, y);
    }
    rect(0, 0, 1024, 640, paper);
    rect(0, 0, 1024, 74, ink);
    rect(32, 25, 5, 26, cyan);
    label('Resumo operacional', 56, 50, 32, 600, paper);
    label('DEMONSTRAÇÃO', 800, 46, 21, 600, paper);
    ['Pedidos', 'Vendas', 'Estoque'].forEach((name, i) => {
      const x = 32 + 324 * i;
      rect(x, 102, 310, 126, ink, 0.055);
      label(name, x + 20, 140, 24);
      label(Math.round([128 + tick % 8, 8640, 512][i] * progress), x + 20, 202, 54, 700);
    });
    label('Vendas por dia', 32, 298, 34, 600);
    label('Últimos pedidos', 646, 298, 34, 600);
    const points = [476, 458, 474, 426, 439, 395, 414, 377, 389, 347];
    for (let i = 0; i < 5; i++) rect(32, 342 + i * 52, 554, 2, ink, 0.13);
    ctx.save();
    ctx.beginPath();
    ctx.rect(32, 330, 554 * progress, 228);
    ctx.clip();
    ctx.beginPath();
    points.forEach((y, i) => ctx[i ? 'lineTo' : 'moveTo'](36 + i * 60, y));
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    label('01 jun', 32, 592, 22);
    label('10 jun', 516, 592, 22);
    ['R$ 240', 'R$ 180', 'R$ 320', 'R$ 160'].forEach((value, i) => {
      const y = 370 + i * 62;
      label('#' + (1042 - i), 646, y, 27);
      label(value, 865, y, 27, 600);
      rect(646, y + 18, 344, 2, ink, 0.13);
    });
  }

  function start(T) {
    const mobile = matchMedia('(max-width: 48rem), (pointer: coarse)').matches;
    const renderer = new T.WebGLRenderer({ antialias: !mobile, alpha: true });
    const canvas = renderer.domElement;
    const events = new AbortController();
    let visibility, resize, frame = 0, stopped = false;
    function fallback() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      visibility?.disconnect();
      resize?.disconnect();
      events.abort();
      host.classList.remove('is-3d');
      canvas.remove();
      renderer.dispose();
    }
    try {
      canvas.addEventListener('webglcontextlost', fallback, { signal: events.signal });
      canvas.setAttribute('aria-hidden', 'true');
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(30, 16 / 9, 0.1, 50);
      camera.position.set(0, 3.05, 7.85);
      camera.lookAt(0, 0.92, 0);
      const body = new T.Group(), hinge = new T.Group();
      scene.add(body);
      body.add(hinge);
      const graphite = new T.Color(ink);
      const tint = amount => graphite.clone().lerp(new T.Color(paper), amount);
      const shell = new T.MeshStandardMaterial({ color: tint(0.035), roughness: 0.48 });
      const deck = new T.MeshStandardMaterial({ color: tint(0.07) });
      function box(parent, w, h, d, x, y, z, material) {
        const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
      }
      function panel(parent, ctx, w, h) {
        const map = new T.CanvasTexture(ctx.canvas);
        map.colorSpace = T.SRGBColorSpace;
        const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
        parent.add(mesh);
        return mesh;
      }
      box(body, 4, 0.13, 2.56, 0, 0, 0, shell);
      box(body, 3.95, 0.03, 2.51, 0, 0.08, 0, deck);
      box(body, 3.7, 0.014, 0.008, 0, 0.016, 1.281, new T.MeshBasicMaterial({ color: cyan }));
      const keys = surface(640, 200);
      keys.fillStyle = ink;
      keys.fillRect(0, 0, 640, 200);
      keys.fillStyle = paper;
      keys.globalAlpha = 0.15;
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 15; col++) {
          const space = row === 4 && col === 4;
          keys.fillRect(8 + col * 42, 7 + row * 38, space ? 287 : 35, 30);
          if (space) col += 6;
        }
      }
      const keyboard = panel(body, keys, 3.44, 1.24);
      keyboard.rotation.x = -Math.PI / 2;
      keyboard.position.set(0, 0.098, -0.28);
      box(body, 1.25, 0.012, 0.6, 0, 0.1, 0.81, new T.MeshStandardMaterial({ color: tint(0.10) }));
      hinge.position.set(0, 0.13, -1.19);
      box(hinge, 4, 2.53, 0.09, 0, 1.265, 0, shell);
      const screen = surface(1024, 640);
      const display = panel(hinge, screen, 3.76, 2.35);
      display.position.set(0, 1.28, 0.046);
      scene.add(new T.AmbientLight(paper, 1.35));
      const light = new T.DirectionalLight(paper, 2.2);
      light.position.set(-3, 5, 4);
      scene.add(light);

      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const mouse = matchMedia('(pointer: fine) and (hover: hover)');
      let targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;
      let visible = false, previous = null, elapsed = 0, lastStep = -1, lastTick = -1;
      const center = () => { targetX = targetY = 0; };
      host.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !mouse.matches || reduced.matches) return;
        const bounds = host.getBoundingClientRect();
        targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.16;
        targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.16;
      }, { signal: events.signal });
      host.addEventListener('pointerleave', center, { signal: events.signal });
      function parallax() {
        if (!visible || mouse.matches || reduced.matches) return;
        targetY = 0;
        const bounds = host.getBoundingClientRect();
        targetX = T.MathUtils.clamp((bounds.top + bounds.height / 2) / innerHeight - 0.5, -0.5, 0.5) * 0.08;
      }
      mouse.addEventListener('change', () => { center(); parallax(); }, { signal: events.signal });
      window.addEventListener('scroll', parallax, { passive: true, signal: events.signal });
      function schedule() {
        if (visible && !stopped && !frame) frame = requestAnimationFrame(draw);
      }
      function draw(now) {
        frame = 0;
        try {
          const still = reduced.matches;
          if (still) elapsed = 1.2;
          else if (previous !== null) elapsed += Math.min((now - previous) / 1000, 0.1);
          previous = still ? null : now;
          const p = 1 - (1 - Math.min(elapsed / 1.2, 1)) ** 3;
          const step = Math.round(p * 36);
          const tick = Math.max(0, Math.floor((elapsed - 1.2) / 2));
          if (step !== lastStep || tick !== lastTick) {
            dashboard(screen, step / 36, tick);
            display.material.map.needsUpdate = true;
            lastStep = step;
            lastTick = tick;
          }
          tiltX += (targetX - tiltX) * 0.09;
          tiltY += (targetY - tiltY) * 0.09;
          // Positive X folds the upright display forward onto the keyboard.
          hinge.rotation.x = T.MathUtils.degToRad(75 - 87 * p);
          body.rotation.x = still ? 0 : tiltX;
          body.rotation.y = -0.28 - 0.14 * (1 - p) + (still ? 0 : tiltY + (mouse.matches ? 0.027 : 0.055) * Math.sin(elapsed * 0.55));
          body.position.y = -0.18 * (1 - p) + (still ? 0 : 0.035 * Math.sin(elapsed * 1.1));
          canvas.style.opacity = String(p);
          renderer.render(scene, camera);
          if (renderer.getContext().isContextLost()) return fallback();
          if (!canvas.parentNode) {
            host.append(canvas);
            host.classList.add('is-3d');
          }
          if (!still) schedule();
        } catch { fallback(); }
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
      function fit() {
        const w = host.clientWidth, h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        schedule();
      }
      fit();
      resize = new ResizeObserver(fit);
      resize.observe(host);
      reduced.addEventListener('change', () => { center(); parallax(); previous = null; schedule(); }, { signal: events.signal });
      visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        previous = null;
        if (visible) { parallax(); schedule(); }
        else { cancelAnimationFrame(frame); frame = 0; center(); }
      });
      visibility.observe(host);
    } catch { fallback(); }
  }

  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    if (eligible()) import('three').then(start).catch(() => {});
  }, { rootMargin: '400px' });
  near.observe(host);
})();
