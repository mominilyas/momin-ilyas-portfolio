import React, {useEffect, useRef} from 'react';

/* Global fixed backdrop: drifting gradient-mesh blobs, dot grid, grain, cursor spotlight.
   Everything animates transform/opacity only. Heavy bits are hidden by CSS on mobile / reduced motion. */
export function Background() {
  const spot = useRef(null);
  useEffect(() => {
    const el = spot.current;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!el || !fine || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x - 320}px,${y - 320}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const move = e => {
      tx = e.clientX; ty = e.clientY;
      el.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', move, {passive: true});
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return <div className="bg" aria-hidden="true">
    <div className="spot" ref={spot}/>
    <div className="grain"/>
  </div>;
}
