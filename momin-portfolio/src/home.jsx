import React, {useRef} from 'react';
import {m, useReducedMotion, useScroll, useTransform} from 'framer-motion';
import {domains, education, process, research, stackRow1, stackRow2, whatIDo} from './content';
import {projects} from './projects';
import {Button, Chips, Count, Eyebrow, Link, Reveal, SectionHead, Split, Timeline, useReveal} from './ui';
import {NodeGraph, Visual, Waves} from './visuals';
import {HeroFx} from './HeroFx';
import {GSec} from './SectionGlow';

const Divider = () => <div className="divider" aria-hidden="true"/>;

export const CV = ({outline = true}) => <Button href="/momin-ilyas-cv.pdf" download outline={outline}>Download CV</Button>;

/* ---------- 1. Hero ---------- */
const TITLE = [['Engineering', 0], ['the', 0], ['signals', 0], ['that', 0], ['connect', 0], ['Space,', 1], ['Networks', 1], ['&', 1], ['AI.', 1]];
function HeroTitle() {
  const reduce = useReducedMotion();
  const gn = TITLE.filter(([, g]) => g).length;
  let gi = -1;
  return <h1 id="hero-title" className="hero-title" aria-label="Engineering the signals that connect Space, Networks & AI.">
    {TITLE.map(([w, g], i) => {
      if (g) gi++;
      const style = g ? {backgroundSize: `${gn * 100}% 100%`, backgroundPosition: `${gn > 1 ? (gi / (gn - 1)) * 100 : 0}% 0`} : undefined;
      return <React.Fragment key={i}>
        <m.span aria-hidden="true" className={'hw' + (g ? ' ht-g' : '')} style={style}
          initial={reduce ? false : {opacity: 0, y: 20, filter: 'blur(12px)'}}
          animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
          transition={{duration: .8, delay: .2 + i * .05, ease: [.22, 1, .36, 1]}}>{w}</m.span>{' '}
      </React.Fragment>;
    })}
  </h1>;
}
const fadeUp = delay => ({initial: {opacity: 0, y: 16}, animate: {opacity: 1, y: 0}, transition: {duration: .7, delay, ease: [.22, 1, .36, 1]}});
function Hero() {
  const reduce = useReducedMotion();
  const stats = [[<Count to={domains.length}/>, 'Core Domains'], [<Count to={40} suffix="+"/>, 'Skills'], [<Count to={1}/>, 'Space Research Internship']];
  const f = d => reduce ? {} : fadeUp(d);
  return <section className="hero" aria-labelledby="hero-title">
    <HeroFx particles={70} nodes={9} fade/>
    <div className="wrap hero-body">
      <m.div className="role mono-label" {...f(.1)}><span className="pulse"/>Electrical Engineer · Telecommunication</m.div>
      <HeroTitle/>
      <m.p className="hero-copy" {...f(.95)}>
        Telecom-focused EE undergraduate at the University of the Punjab, with satellite payload research at SUPARCO and hands-on Generative AI, Computer Vision and AI automation.
      </m.p>
      <m.div className="actions" {...f(1.1)}>
        <Button to="/projects">View My Work</Button><Button to="/contact" outline>Contact Me</Button>
      </m.div>
      <m.dl className="hero-stats" {...f(1.25)}>
        {stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
      </m.dl>
      {!reduce && <m.p className="tip" {...f(1.4)}>Tip: grab a node and throw it</m.p>}
    </div>
  </section>;
}

/* ---------- 2. Ticker ---------- */
const WORDS = ['Momin Ilyas', 'Telecommunication', 'Wireless Networks', 'Satellite Systems', 'Generative AI', 'AI Automation'];
function Ticker() {
  const set = WORDS.map(w => <span key={w} className="tk">{w}<em>✦</em></span>);
  return <section className="ticker" aria-label="Areas of work"><div className="tick-track">{set}{set}</div></section>;
}

/* ---------- 3. Interactive ---------- */
const Playground = () => <section className="wrap section">
  <SectionHead n="01" label="Interactive" title="My domains, *connected.*">Seven areas, one network. Drag the nodes and watch the signal paths respond.</SectionHead>
  <Reveal><NodeGraph/></Reveal>
</section>;

/* ---------- 4. Tech stack ---------- */
function Marquee({items, reverse, slow}) {
  const set = items.map(t => <span className="pill" key={t}>{t}</span>);
  return <div className={'pill-row' + (reverse ? ' rev' : '') + (slow ? ' slow' : '')}><div className="pill-track">{set}{set}{set}</div></div>;
}
const Stack = () => <GSec glow={{position: 'right', size: 600, intensity: 0.12}} className="section stack">
  <div className="wrap"><SectionHead n="02" label="Tech stack" title="Tools I engineer with"/></div>
  <Marquee items={stackRow1}/><Marquee items={stackRow2} reverse slow/>
</GSec>;

/* ---------- 5. Manifesto ---------- */
const MANIFESTO = 'Signals carry information. Networks carry the world. AI decides what to do with it. I work where all three meet.';
const KEY_FROM = MANIFESTO.split(' ').length - 6; // "I work where all three meet."
function MWord({word, i, n, progress}) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.25, 1]);
  return <><m.span className={'mw' + (i >= KEY_FROM ? ' key' : '')} style={{opacity}}>{word}</m.span>{' '}</>;
}
function Manifesto() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const {scrollYProgress} = useScroll({target: ref, offset: ['start 0.85', 'end 0.55']});
  const words = MANIFESTO.split(' ');
  return <GSec glow={{position: 'center', size: 800, intensity: 0.14}} className="wrap section manifesto" innerRef={ref}>
    <Reveal y={12}><Eyebrow n="03">Manifesto</Eyebrow></Reveal>
    <p className="manifesto-text" aria-label={MANIFESTO}>
      {words.map((w, i) => reduce ? <span key={i} className={'mw' + (i >= KEY_FROM ? ' key' : '')}>{w} </span> : <MWord key={i} word={w} i={i} n={words.length} progress={scrollYProgress}/>)}
    </p>
  </GSec>;
}

/* ---------- 6. What I do ---------- */
const WhatIDo = () => <GSec glow={{position: 'top-left', size: 700, intensity: 0.16}}>
  <SectionHead n="04" label="What I do" title="Three disciplines, *one thread.*"/>
  <div className="cards3">
    {whatIDo.map(([title, items], i) => <Reveal key={title} delay={i * .1}>
      <article className="card do-card">
        <div className="big-num">0{i + 1}</div>
        <h3>{title}</h3>
        <ul className="plain">{items.map(t => <li key={t}>{t}</li>)}</ul>
      </article>
    </Reveal>)}
  </div>
</GSec>;

/* ---------- 7. Experience highlight ---------- */
const Experience = () => <GSec glow={{position: 'right', size: 700, intensity: 0.16}}>
  <div className="feature card-lg">
    <div className="feature-left">
      <Eyebrow n="05">Experience</Eyebrow>
      <h2 className="h2 solid">SUPARCO <span className="g">– RESOLVE</span></h2>
      <p className="muted">Satellite Communications &amp; Payload Research Intern · Lahore</p>
      <Link to="/experience" className="text-link">Full experience →</Link>
    </div>
    <ol className="feature-list">
      {research.map(([t, d], i) => <li key={t}><Reveal delay={.05}>
        <div className="mono-label">0{i + 1}</div><h3>{t}</h3><p>{d}</p>
      </Reveal></li>)}
    </ol>
  </div>
</GSec>;

/* ---------- 8. Featured projects ---------- */
export function ProjectCard({project, delay = 0}) {
  const url = project.demo || project.github;
  const link = url ? <a href={url} target="_blank" rel="noreferrer" className="text-link">View project →</a> : <Link to="/projects" className="text-link">View project →</Link>;
  return <Reveal delay={delay}>
    <article className="card proj">
      <Visual kind={project.visual}/>
      <div className="proj-body">
        <div className="mono-label">{project.category}</div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <Chips items={project.tags}/>
        {link}
      </div>
    </article>
  </Reveal>;
}
const Featured = () => <GSec glow={{position: 'bottom', size: 800, intensity: 0.14}}>
  <div className="row-between"><SectionHead n="06" label="Projects" title="Selected *work*"/><Reveal y={12}><Link to="/projects" className="text-link">View all projects →</Link></Reveal></div>
  <div className="cards3">{projects.map((p, i) => <ProjectCard key={p.title} project={p} delay={(i % 3) * .1}/>)}</div>
</GSec>;

/* ---------- 9. Process ---------- */
function Process() {
  const [ref, inView] = useReveal(0.1);
  return <GSec glow={{position: 'left', size: 600, intensity: 0.12}}>
    <SectionHead n="07" label="How I work" title="From signal to *system*"/>
    <ol className={'steps' + (inView ? ' in' : '')} ref={ref}>
      <span className="steps-line" aria-hidden="true"/>
      {process.map(([t, d], i) => <li key={t} style={{'--i': i}}>
        <span className="step-dot" aria-hidden="true"/>
        <div className="mono-label">0{i + 1}</div><h3>{t}</h3><p>{d}</p>
      </li>)}
    </ol>
  </GSec>;
}

/* ---------- 10. Numbers ---------- */
const Numbers = () => <GSec glow={{position: 'center', size: 700, intensity: 0.16}}>
  <div className="numbers">
    {[[domains.length, 0, '', 'Core Domains'], [40, 0, '+', 'Skills'], [10, 0, '+', 'Tools'], [1, 0, '', 'Space Agency Internship']].map(([to, dec, suf, label], i) => <Reveal key={label} delay={i * .08}>
      <div className="num"><strong><Count to={to} decimals={dec} suffix={suf}/></strong><span className="mono-label">{label}</span></div>
    </Reveal>)}
  </div>
</GSec>;

/* ---------- 11. Education ---------- */
const Education = () => <section className="wrap section">
  <SectionHead n="08" label="Education & certifications" title="Where I *learned*"/>
  <Timeline items={education.map(([d, t, s]) => [d, t, s, ''])}/>
</section>;

/* ---------- 12. CTA ---------- */
export const CTA = () => <GSec glow={{position: 'center', size: 900, intensity: 0.22}}>
  <Reveal><div className="cta">
    <div className="cta-glow" aria-hidden="true"/><Waves/>
    <Eyebrow>Contact</Eyebrow>
    <h2 className="cta-title">Let's build something that <span className="g">connects.</span></h2>
    <div className="actions center"><Button to="/contact">Get in Touch</Button><CV/></div>
  </div></Reveal>
</GSec>;

export default function Home() {
  return <>
    <Hero/><Ticker/><Playground/><Divider/><Stack/><Divider/><Manifesto/><Divider/><WhatIDo/><Divider/><Experience/><Divider/><Featured/><Divider/><Process/><Divider/><Numbers/><Divider/><Education/><Divider/><CTA/>
  </>;
}
