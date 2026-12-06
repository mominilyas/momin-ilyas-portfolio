import React, {useEffect, useRef} from 'react';
import {domains} from './content';

/* ---------- Interactive node graph: drag + throw with simple physics ---------- */
const EDGES = [[0, 1], [0, 2], [2, 3], [1, 4], [3, 4], [4, 5], [5, 6], [1, 6], [0, 3]];
export function NodeGraph() {
  const wrap = useRef(null), cv = useRef(null);
  useEffect(() => {
    const canvas = cv.current, box = wrap.current, ctx = canvas.getContext('2d');
    let W = 0, H = 0, raf = 0, visible = false, placed = false, hover = -1, calm = 0;
    let drag = null;
    const nodes = domains.map(label => ({label, x: 0, y: 0, vx: 0, vy: 0, r: 6}));
    const PX = 52, PT = 26, PB = 62;

    const place = () => {
      nodes.forEach((n, i) => {
        const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
        n.x = W / 2 + Math.cos(a) * W * 0.3; n.y = H / 2 + Math.sin(a) * H * 0.28;
        n.vx = n.vy = 0;
      });
    };
    const clampAll = () => nodes.forEach(n => {
      n.x = Math.min(W - PX, Math.max(PX, n.x)); n.y = Math.min(H - PB, Math.max(PT, n.y));
    });
    const resize = () => {
      const b = box.getBoundingClientRect();
      W = b.width; H = b.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!placed) { place(); placed = true; } else clampAll();
      draw(); wake();
    };

    function step() {
      const ar = Math.min(2.2, Math.max(0.7, W / H)), rest = Math.max(100, Math.min(W, H) * 0.5);
      for (const n of nodes) { n.fx = (W / 2 - n.x) * 0.0005; n.fy = (H / 2 - n.y) * 0.0005; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 1, d = Math.sqrt(d2);
        if (d < 280) { const f = 2600 / (d2 + 900); a.fx -= f * dx / d; a.fy -= f * dy / d; b.fx += f * dx / d; b.fy += f * dy / d; }
      }
      for (const [i, j] of EDGES) {
        const a = nodes[i], b = nodes[j];
        const dx = (b.x - a.x) / ar, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.01, f = (d - rest) * 0.0016;
        a.fx += f * dx / d; a.fy += f * dy / d; b.fx -= f * dx / d; b.fy -= f * dy / d;
      }
      let maxV = 0;
      for (const n of nodes) {
        if (drag && drag.node === n) {
          n.x += (drag.tx - n.x) * 0.5; n.y += (drag.ty - n.y) * 0.5; n.vx = n.vy = 0; continue;
        }
        n.vx = (n.vx + n.fx) * 0.985; n.vy = (n.vy + n.fy) * 0.985;
        const s = Math.hypot(n.vx, n.vy);
        if (s > 40) { n.vx *= 40 / s; n.vy *= 40 / s; }
        n.x += n.vx; n.y += n.vy;
        if (n.x < PX) { n.x = PX; n.vx = -n.vx * 0.7; } else if (n.x > W - PX) { n.x = W - PX; n.vx = -n.vx * 0.7; }
        if (n.y < PT) { n.y = PT; n.vy = -n.vy * 0.7; } else if (n.y > H - PB) { n.y = H - PB; n.vy = -n.vy * 0.7; }
        maxV = Math.max(maxV, Math.abs(n.vx) + Math.abs(n.vy));
      }
      calm = maxV < 0.02 && !drag ? calm + 1 : 0;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const [i, j] of EDGES) {
        const a = nodes[i], b = nodes[j];
        const hot = (drag && (drag.node === a || drag.node === b)) || hover === i || hover === j;
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(0,212,255,${hot ? 0.16 : 0.07})`; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = `rgba(0,212,255,${hot ? 0.9 : 0.38})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.font = '500 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      nodes.forEach((n, i) => {
        const hot = (drag && drag.node === n) || hover === i, r = hot ? 8 : 6;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 5);
        g.addColorStop(0, `rgba(0,212,255,${hot ? 0.55 : 0.32})`); g.addColorStop(1, 'rgba(0,212,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, r * 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#0C0B0B'; ctx.strokeStyle = '#00D4FF'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#00D4FF'; ctx.beginPath(); ctx.arc(n.x, n.y, 2.2, 0, 7); ctx.fill();
        ctx.fillStyle = hot ? '#fff' : 'rgba(234,242,255,.78)';
        ctx.fillText(n.label.toUpperCase(), n.x, n.y + r + 18);
      });
    }

    const loop = () => {
      raf = 0;
      if (!visible) return;
      step(); draw();
      if (calm < 40 || drag) raf = requestAnimationFrame(loop);
    };
    function wake() { calm = 0; if (!raf && visible) raf = requestAnimationFrame(loop); }

    const pos = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const hit = (x, y) => {
      let best = -1, bd = 34;
      nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const down = e => {
      const [x, y] = pos(e), i = hit(x, y);
      if (i < 0) return;
      canvas.setPointerCapture(e.pointerId);
      drag = {node: nodes[i], tx: x, ty: y, samples: [{x, y, t: performance.now()}]};
      canvas.style.cursor = 'grabbing'; wake();
    };
    const move = e => {
      const [x, y] = pos(e);
      if (drag) {
        drag.tx = Math.min(W - PX, Math.max(PX, x)); drag.ty = Math.min(H - PB, Math.max(PT, y));
        const t = performance.now();
        drag.samples.push({x: drag.tx, y: drag.ty, t});
        while (drag.samples.length > 2 && t - drag.samples[0].t > 90) drag.samples.shift();
      } else {
        const i = hit(x, y);
        if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'grab' : 'default'; draw(); }
      }
    };
    const up = () => {
      if (!drag) return;
      const s = drag.samples, a = s[0], b = s[s.length - 1], dt = Math.max(b.t - a.t, 16);
      let vx = (b.x - a.x) / dt * 16.7, vy = (b.y - a.y) / dt * 16.7;
      const sp = Math.hypot(vx, vy);
      if (sp > 40) { vx *= 40 / sp; vy *= 40 / sp; }
      drag.node.vx = vx; drag.node.vy = vy;
      drag = null; canvas.style.cursor = hover >= 0 ? 'grab' : 'default'; wake();
    };
    // Only block page scroll when a touch actually starts on a node.
    const touch = e => {
      const t = e.touches[0], b = canvas.getBoundingClientRect();
      if (hit(t.clientX - b.left, t.clientY - b.top) >= 0 && e.cancelable) e.preventDefault();
    };

    const ro = new ResizeObserver(resize); ro.observe(box);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); }, {threshold: 0.05});
    io.observe(box);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('touchstart', touch, {passive: false});
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('touchstart', touch);
    };
  }, []);
  return <div className="graph" ref={wrap}>
    <canvas ref={cv} role="img" aria-label={'Interactive network graph of domains: ' + domains.join(', ')}/>
    <div className="graph-tip mono-label">Tip: grab a node and throw it</div>
  </div>;
}

/* ---------- Coded abstract visuals for project cards ---------- */
const sine = (amp, period, phase = 0, w = 800, y0 = 100) => {
  let d = '';
  for (let x = 0; x <= w; x += 8) d += (x ? 'L' : 'M') + x + ' ' + (y0 + amp * Math.sin(((x + phase) / period) * Math.PI * 2)).toFixed(1);
  return d;
};

export function Visual({kind}) {
  const common = {viewBox: '0 0 400 200', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true};
  let body;
  if (kind === 'scan') body = <>
    <rect className="v-grid" width="400" height="200" fill="url(#g-grid)"/>
    <g className="v-box"><path d="M70 80V60h20 M150 60h20v20 M170 120v20h-20 M90 140H70v-20" fill="none" stroke="#00D4FF" strokeWidth="1.5"/><text x="72" y="54" className="v-txt">car 0.94</text></g>
    <g className="v-box d2"><path d="M250 100V80h18 M318 80h18v20 M336 150v18h-18 M268 168h-18v-18" fill="none" stroke="#0091B3" strokeWidth="1.5"/><text x="252" y="74" className="v-txt t">person 0.88</text></g>
    <rect className="v-scan" x="0" y="0" width="400" height="26" fill="url(#g-scan)"/>
  </>;
  else if (kind === 'gen') body = <>
    <g className="v-gen">{Array.from({length: 11 * 5}).map((_, i) => <circle key={i} cx={22 + (i % 11) * 35.6} cy={26 + Math.floor(i / 11) * 37} r="2.2" fill="#00D4FF" style={{animationDelay: `${((i * 7) % 23) * 0.18}s`}}/>)}</g>
    <circle className="v-blob" cx="140" cy="100" r="70" fill="url(#g-b1)"/><circle className="v-blob d2" cx="270" cy="110" r="80" fill="url(#g-b2)"/>
  </>;
  else if (kind === 'orbit') body = <>
    <circle cx="200" cy="100" r="26" fill="url(#g-b1)"/><circle cx="200" cy="100" r="2.5" fill="#00D4FF"/>
    {[[60, 60, 0.4, 14], [105, 82, 0.28, 22], [150, 98, 0.2, 30]].map(([rx, ry, o, dur], i) => <g key={i}>
      <ellipse cx="200" cy="100" rx={rx} ry={ry} fill="none" stroke="#00D4FF" strokeOpacity={o} transform={`rotate(${-18 + i * 10} 200 100)`}/>
      <circle r="3.5" fill="#0091B3"><animateMotion dur={`${dur}s`} repeatCount="indefinite" rotate="auto" path={`M ${200 - rx} 100 a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0`}/></circle>
    </g>)}
  </>;
  else if (kind === 'enhance') body = <>
    <g>{Array.from({length: 34}).map((_, i) => { const h = 20 + 120 * Math.exp(-Math.pow((i - 7) / 7, 2)) + 18 * Math.sin(i * 1.7); return <rect key={i} className="v-bar" x={14 + i * 11.2} y={190 - h} width="6" height={h} rx="1" fill="#00D4FF" style={{animationDelay: `${i * 0.08}s`}}/>; })}</g>
    <rect className="v-sweep" x="0" y="0" width="60" height="200" fill="url(#g-sweep)"/>
  </>;
  else if (kind === 'flow') body = <>
    <path className="v-dash" d="M50 100 C 110 100, 110 50, 170 50 S 230 150, 290 150 S 330 100, 360 100" fill="none" stroke="#00D4FF" strokeWidth="1.4" strokeDasharray="5 6"/>
    <path className="v-dash" d="M50 100 C 110 100, 130 150, 190 150" fill="none" stroke="#0091B3" strokeOpacity=".6" strokeWidth="1.2" strokeDasharray="3 7"/>
    {[[50, 100], [170, 50], [190, 150], [290, 150], [360, 100]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="#0C0B0B" stroke="#00D4FF" strokeWidth="1.4"/><circle className="v-pulse" cx={x} cy={y} r="3" fill="#00D4FF" style={{animationDelay: `${i * 0.4}s`}}/></g>)}
  </>;
  else body = <>
    {[[70, 60, 200, 40], [200, 40, 330, 90], [70, 60, 120, 150], [120, 150, 250, 150], [250, 150, 330, 90], [200, 40, 250, 150]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#00D4FF" strokeOpacity=".35"/>)}
    {[[70, 60], [200, 40], [330, 90], [120, 150], [250, 150]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="7" fill="#0C0B0B" stroke="#00D4FF" strokeWidth="1.4"/><circle className="v-pulse" cx={x} cy={y} r="2.4" fill="#0091B3" style={{animationDelay: `${i * 0.5}s`}}/></g>)}
  </>;
  return <div className={'viz viz-' + kind}>
    <svg {...common}>
      <defs>
        <pattern id="g-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#00D4FF" strokeOpacity=".12"/></pattern>
        <linearGradient id="g-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#00D4FF" stopOpacity="0"/><stop offset="1" stopColor="#00D4FF" stopOpacity=".35"/></linearGradient>
        <linearGradient id="g-sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#00D4FF" stopOpacity=".28"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
        <radialGradient id="g-b1"><stop offset="0" stopColor="#00D4FF" stopOpacity=".5"/><stop offset="1" stopColor="#00D4FF" stopOpacity="0"/></radialGradient>
        <radialGradient id="g-b2"><stop offset="0" stopColor="#0091B3" stopOpacity=".35"/><stop offset="1" stopColor="#0091B3" stopOpacity="0"/></radialGradient>
      </defs>
      {body}
    </svg>
  </div>;
}

/* Animated sine-wave lines used as a quiet section accent */
export function Waves() {
  return <svg className="waves" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
    <g className="wv w1"><path d={sine(34, 200, 0, 1200)} fill="none" stroke="#00D4FF" strokeOpacity=".5" strokeWidth="1"/></g>
    <g className="wv w2"><path d={sine(22, 140, 40, 1200)} fill="none" stroke="#0091B3" strokeOpacity=".35" strokeWidth="1"/></g>
  </svg>;
}
