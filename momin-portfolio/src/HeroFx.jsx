import React, {useEffect, useRef} from 'react';

/* Breathing glow + interactive particle network (2D canvas).
   Parent must be position:relative with isolation:isolate. Dots drift, faint lines connect neighbours,
   the cursor nudges particles away, and the larger "nodes" can be grabbed and thrown. */
export function HeroFx({particles = 70, nodes = 9, small = false, fade = false}) {
  const cv = useRef(null);
  useEffect(() => {
    const canvas = cv.current, host = canvas.parentElement, ctx = canvas.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = innerWidth < 700;
    const nP = mobile ? Math.min(30, particles) : particles, nN = mobile ? Math.min(6, nodes) : nodes;
    const LINK = 130, REPEL = 150;
    const rand = (a, b) => a + Math.random() * (b - a);
    let W = host.clientWidth || 1, H = host.clientHeight || 1, dpr = 1, raf = 0;
    let visible = true, tabOn = !document.hidden, mouse = null, drag = null, hoverNode = null;

    // glow sprite (cheaper than shadowBlur)
    const sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
    const sc = sprite.getContext('2d'), g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,212,255,.9)'); g.addColorStop(.35, 'rgba(0,212,255,.25)'); g.addColorStop(1, 'rgba(0,212,255,0)');
    sc.fillStyle = g; sc.fillRect(0, 0, 64, 64);

    const make = node => {
      const vx = rand(-.15, .15), vy = rand(-.15, .15);
      return {x: rand(0, W), y: rand(0, H), vx, vy, bvx: vx, bvy: vy, node,
        r: node ? rand(4, 5) : rand(1, 2.5), a: node ? 1 : rand(.3, .9), glow: node || Math.random() < .25};
    };
    const dots = [...Array.from({length: nP}, () => make(false)), ...Array.from({length: nN}, () => make(true))];

    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      dots.forEach(d => { d.x *= w / W; d.y *= h / H; });
      W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    function step() {
      for (const d of dots) {
        if (drag && drag.d === d) continue;
        if (!d.node && mouse) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
          if (dist < REPEL && dist > .1) { const f = (1 - dist / REPEL) * .05; d.vx += dx / dist * f; d.vy += dy / dist * f; }
        }
        if (d.node) {
          const s = Math.hypot(d.vx, d.vy);
          if (s > .2) { d.vx *= .96; d.vy *= .96; }
        } else { d.vx = d.vx * .985 + d.bvx * .015; d.vy = d.vy * .985 + d.bvy * .015; }
        d.x += d.vx; d.y += d.vy;
        if (d.node) {
          if (d.x < d.r) { d.x = d.r; d.vx = Math.abs(d.vx) * .9; } else if (d.x > W - d.r) { d.x = W - d.r; d.vx = -Math.abs(d.vx) * .9; }
          if (d.y < d.r) { d.y = d.r; d.vy = Math.abs(d.vy) * .9; } else if (d.y > H - d.r) { d.y = H - d.r; d.vy = -Math.abs(d.vy) * .9; }
        } else {
          if (d.x < -5) d.x = W + 5; else if (d.x > W + 5) d.x = -5;
          if (d.y < -5) d.y = H + 5; else if (d.y > H + 5) d.y = -5;
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = .5;
      for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > LINK * LINK) continue;
        const k = 1 - Math.sqrt(d2) / LINK, alpha = .25 * k * (a.node || b.node ? 1.6 : 1);
        ctx.strokeStyle = `rgba(0,212,255,${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      for (const d of dots) {
        if (d.glow) { const s = d.r * (d.node ? 9 : 7); ctx.globalAlpha = d.a * (d === hoverNode || (drag && drag.d === d) ? 1 : .8); ctx.drawImage(sprite, d.x - s, d.y - s, s * 2, s * 2); }
        ctx.globalAlpha = d.a; ctx.fillStyle = '#00D4FF';
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const run = () => { raf = 0; if (!visible || !tabOn) return; step(); draw(); raf = requestAnimationFrame(run); };
    const wake = () => { if (!raf && visible && tabOn && !reduce) raf = requestAnimationFrame(run); };

    const ro = new ResizeObserver(resize); ro.observe(host);
    if (reduce) { resize(); return () => ro.disconnect(); }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, {threshold: 0});
    io.observe(host);
    const vis = () => { tabOn = !document.hidden; wake(); };
    document.addEventListener('visibilitychange', vis);

    const pt = e => { const b = canvas.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; };
    const nearest = p => {
      let best = null, bd = 24;
      for (const d of dots) if (d.node) { const dist = Math.hypot(d.x - p.x, d.y - p.y); if (dist < bd) { bd = dist; best = d; } }
      return best;
    };
    const interactive = t => t.closest && t.closest('a,button,input,textarea,label');
    const hostMove = e => {
      if (e.pointerType === 'mouse') mouse = pt(e);
      if (!drag) { const n = interactive(e.target) ? null : nearest(pt(e)); if (n !== hoverNode) { hoverNode = n; host.style.cursor = n ? 'grab' : ''; } }
    };
    const hostLeave = () => { mouse = null; if (!drag) { hoverNode = null; host.style.cursor = ''; } };
    const down = e => {
      if (interactive(e.target)) return;
      const p = pt(e), d = nearest(p);
      if (!d) return;
      e.preventDefault();
      drag = {d, samples: [{x: p.x, y: p.y, t: performance.now()}]};
      d.vx = d.vy = 0; host.style.cursor = 'grabbing';
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    };
    const move = e => {
      if (!drag) return;
      const p = pt(e), d = drag.d, t = performance.now();
      d.x = Math.min(W - d.r, Math.max(d.r, p.x)); d.y = Math.min(H - d.r, Math.max(d.r, p.y));
      drag.samples.push({x: d.x, y: d.y, t});
      while (drag.samples.length > 2 && t - drag.samples[0].t > 90) drag.samples.shift();
    };
    const up = () => {
      if (!drag) return;
      const s = drag.samples, a = s[0], b = s[s.length - 1], dt = Math.max(b.t - a.t, 16);
      let vx = (b.x - a.x) / dt * 16.7, vy = (b.y - a.y) / dt * 16.7;
      const sp = Math.hypot(vx, vy); if (sp > 30) { vx *= 30 / sp; vy *= 30 / sp; }
      drag.d.vx = vx; drag.d.vy = vy; drag = null; host.style.cursor = hoverNode ? 'grab' : '';
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    };
    const touch = e => { const t = e.touches[0]; if (t && !interactive(e.target) && nearest(pt(t)) && e.cancelable) e.preventDefault(); };
    host.addEventListener('pointermove', hostMove); host.addEventListener('pointerleave', hostLeave);
    host.addEventListener('pointerdown', down); host.addEventListener('touchstart', touch, {passive: false});
    resize(); wake();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      host.removeEventListener('pointermove', hostMove); host.removeEventListener('pointerleave', hostLeave);
      host.removeEventListener('pointerdown', down); host.removeEventListener('touchstart', touch);
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      host.style.cursor = '';
    };
  }, [particles, nodes]);
  return <>
    <div className={'fx-glow' + (small ? ' sm' : '')} aria-hidden="true"/>
    <canvas ref={cv} className="fx-canvas" aria-hidden="true"/>
    {fade && <div className="fx-fade" aria-hidden="true"/>}
  </>;
}
