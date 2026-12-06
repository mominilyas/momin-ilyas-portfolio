import React from 'react';

/* Soft, slowly drifting accent haze. Positive z-index (no negative stacking), no parent background needed.
   The outer div does the positioning/centering, the inner div does the drift so translate(-50%) is never overwritten. */
const POS = {
  'top-left': {top: -200, left: -200},
  'top-right': {top: -200, right: -200},
  left: {top: '50%', left: -250, transform: 'translateY(-50%)'},
  right: {top: '50%', right: -250, transform: 'translateY(-50%)'},
  center: {top: '50%', left: '50%', transform: 'translate(-50%,-50%)'},
  bottom: {bottom: -300, left: '50%', transform: 'translateX(-50%)'},
};

export function SectionGlow({position = 'center', size = 700, intensity = 0.16}) {
  const s = `min(${size}px, 130vw)`;
  return <div aria-hidden="true" className="sec-glow" style={{width: s, height: s, ...POS[position]}}>
    <div className="animate-drift" style={{
      width: '100%', height: '100%', borderRadius: '50%',
      background: `radial-gradient(circle, rgba(0,212,255,${intensity}) 0%, rgba(0,145,179,${(intensity * 0.35).toFixed(3)}) 40%, transparent 70%)`,
      filter: 'blur(50px)',
    }}/>
  </div>;
}

/* Section shell: transparent, positioned, clipped sideways; content sits above the glow. */
export function GSec({glow, children, className = 'wrap section', innerRef}) {
  return <section className="gsec">
    {glow && <SectionGlow {...glow}/>}
    <div className={className + ' gs-in'} ref={innerRef}>{children}</div>
  </section>;
}
