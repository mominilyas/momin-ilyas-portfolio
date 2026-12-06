import React, {useEffect, useRef, useState} from 'react';
import {HeroFx} from './HeroFx';
import {animate, m, useInView, useMotionValue, useReducedMotion, useSpring} from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1];
export const getPath = () => location.pathname.replace(/\/+$/, '') || '/';
export function navigate(to) {
  if (getPath() !== to) {
    history.pushState(null, '', to);
    dispatchEvent(new PopStateEvent('popstate'));
  }
}

export function Link({to, children, onClick, ...props}) {
  return <a href={to} {...props} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }}>{children}</a>;
}

/* Solid neon / glass-outline button with a magnetic hover (mouse only). */
export function Button({to, href, download, outline = false, type, children, ...rest}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, {stiffness: 350, damping: 22}), sy = useSpring(y, {stiffness: 350, damping: 22});
  const className = 'btn ' + (outline ? 'btn-outline' : 'btn-solid');
  const hover = {
    onPointerMove(event) {
      if (reduce || event.pointerType !== 'mouse') return;
      const b = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - b.left - b.width / 2) * 0.18);
      y.set((event.clientY - b.top - b.height / 2) * 0.3);
    },
    onPointerLeave() { x.set(0); y.set(0); },
  };
  const inner = <m.span className="btn-in" style={{x: sx, y: sy}}>{children}</m.span>;
  if (to) return <Link to={to} className={className} {...hover} {...rest}>{inner}</Link>;
  if (href) return <a href={href} className={className} download={download} {...hover} {...rest}>{inner}</a>;
  return <button className={className} type={type} {...hover} {...rest}>{inner}</button>;
}

/* Reveal-once hook: becomes true on first view and never goes back. A timed fallback shows anything
   that is on screen (or already scrolled past) even if the observer never fired. */
export function useReveal(amount = 0.1) {
  const ref = useRef(null);
  const seen = useInView(ref, {once: true, amount, margin: '0px 0px -50px 0px'});
  const [late, setLate] = useState(false);
  useEffect(() => {
    const check = () => { const el = ref.current; if (el && el.getBoundingClientRect().top < innerHeight) setLate(true); };
    const ids = [setTimeout(check, 2500), setTimeout(check, 6000)];
    return () => ids.forEach(clearTimeout);
  }, []);
  return [ref, seen || late];
}

/* Scroll reveal. Runs once, always ends at opacity 1. Wrap a card; never style the card's transform here. */
export function Reveal({children, className, delay = 0, y = 28}) {
  const reduce = useReducedMotion();
  const [ref, shown] = useReveal();
  return <m.div ref={ref} className={className}
    initial={reduce ? false : {opacity: 0, y}}
    animate={shown || reduce ? {opacity: 1, y: 0} : {opacity: 0, y}}
    transition={{duration: 0.7, delay, ease: EASE}}>{children}</m.div>;
}

/* Word-by-word masked reveal. Text between *asterisks* gets the animated gradient. */
export function Split({text, as: Tag = 'h2', className = '', delay = 0, mount = false}) {
  const reduce = useReducedMotion();
  const [ref, seen] = useReveal();
  const shown = mount || seen || reduce;
  const words = [];
  text.split('*').forEach((part, i) => part.split(' ').filter(Boolean).forEach(w => words.push({w, g: i % 2 === 1})));
  const plain = text.replace(/\*/g, '');
  return <Tag ref={ref} className={'split ' + className} aria-label={plain}>
    {words.map(({w, g}, i) => <React.Fragment key={i}>
      <span className="sw" aria-hidden="true">
        <m.span className={'swi' + (g ? ' g' : '')}
          initial={reduce ? false : {y: '112%'}}
          animate={{y: shown ? 0 : '112%'}}
          transition={{duration: 0.85, delay: delay + i * 0.06, ease: EASE}}>{w}</m.span>
      </span>{' '}
    </React.Fragment>)}
  </Tag>;
}

/* Counter that always lands on the exact final value. */
export function Count({to, decimals = 0, suffix = ''}) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, {once: true, amount: 0.4});
  const final = to.toFixed(decimals) + suffix;
  const [text, setText] = useState(reduce ? final : (0).toFixed(decimals) + suffix);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setText(final); return; }
    const controls = animate(0, to, {
      duration: 1.8, ease: EASE,
      onUpdate: v => setText(v.toFixed(decimals) + suffix),
      onComplete: () => setText(final),
    });
    return () => { controls.stop(); setText(final); };
  }, [inView, reduce, to, decimals, suffix, final]);
  return <span ref={ref} className="count" aria-label={final}><span aria-hidden="true">{text}</span></span>;
}

export const Eyebrow = ({n, children}) => <div className="eyebrow"><span className="dot"/>{n && <b>{n}</b>}{n && ' / '}{children}</div>;

export function SectionHead({n, label, title, children, as}) {
  return <div className="sec-head">
    <Reveal y={12}><Eyebrow n={n}>{label}</Eyebrow></Reveal>
    <Split text={title} as={as} className="h2"/>
    {children && <Reveal delay={0.15}><p className="lede">{children}</p></Reveal>}
  </div>;
}

export function PageHeader({label, title, children}) {
  return <header className="page-head">
    <HeroFx particles={30} nodes={4} small/>
    <div className="wrap">
      <Reveal y={12}><Eyebrow>{label}</Eyebrow></Reveal>
      <Split text={title} as="h1" className="h1" mount delay={0.15}/>
      {children && <Reveal delay={0.5}><p className="lede">{children}</p></Reveal>}
    </div>
  </header>;
}

export const Chips = ({items}) => <ul className="chips">{items.map(item => <li key={item}>{item}</li>)}</ul>;

export function Timeline({items}) {
  return <ol className="tl">{items.map(([date, title, sub, tags], i) => <li key={title}>
    <Reveal delay={i * 0.08}>
      <div className="tl-card">
        <span className="tl-dot" aria-hidden="true"/>
        <div className="mono-label">{date}</div>
        <h3>{title}</h3>
        <p>{sub}</p>
        {tags && <Chips items={tags.split('|')}/>}
      </div>
    </Reveal>
  </li>)}</ol>;
}
