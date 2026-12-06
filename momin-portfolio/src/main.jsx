import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion} from 'framer-motion';
import Lenis from 'lenis';
import {Menu, X} from 'lucide-react';
import {email, github, linkedin} from './content';
import {Background} from './Background';
import {Link, getPath} from './ui';
import Home from './home';
import {About, Contact, Experience, Projects, Skills} from './pages';
import './styles.css';

const pages = ['Home', 'About', 'Experience', 'Projects', 'Skills', 'Contact'];
const urlFor = p => p === 'Home' ? '/' : '/' + p.toLowerCase();

const Logo = () => <Link to="/" className="brand" aria-label="Momin Ilyas home"><span>MI</span><i/>Momin Ilyas</Link>;

function Header({path}) {
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    const on = () => setSmall(scrollY > 40);
    on(); addEventListener('scroll', on, {passive: true});
    return () => removeEventListener('scroll', on);
  }, []);
  return <header className={'nav' + (small ? ' small' : '') + (open ? ' open' : '')}
    onKeyDown={e => { if (e.key === 'Escape' && open) { setOpen(false); document.getElementById('menu-toggle')?.focus(); } }}>
    <Logo/>
    <nav id="site-nav" aria-label="Main navigation">
      {pages.map(p => <Link key={p} to={urlFor(p)} aria-current={path === urlFor(p) ? 'page' : undefined}>{p}</Link>)}
    </nav>
    <Link to="/contact" className="nav-cta mono-label">Let's talk</Link>
    <button id="menu-toggle" className="menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="site-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={22} strokeWidth={1.5}/> : <Menu size={22} strokeWidth={1.5}/>}</button>
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div className="wrap">
      <div className="foot-top">
        <nav aria-label="Footer navigation" className="foot-nav">{pages.map(p => <Link key={p} to={urlFor(p)}>{p}</Link>)}</nav>
        <div className="foot-nav">
          <a href={'mailto:' + email}>Email</a>
          <a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          {github ? <a href={github} target="_blank" rel="noreferrer">GitHub</a> : <span title="Profile link pending" className="disabled">GitHub</span>}
        </div>
      </div>
      <div className="foot-big" aria-hidden="true">MOMIN ILYAS</div>
      <div className="foot-bottom mono-label"><span>© 2026 Momin Ilyas</span><span>Telecom · Space · AI</span></div>
    </div>
  </footer>;
}

function Wipe() {
  return <m.div className="wipe" aria-hidden="true" initial={{x: '-12vw'}} animate={{x: '112vw'}} transition={{duration: .75, ease: [.76, 0, .24, 1]}}/>;
}

const views = {'/': Home, '/about': About, '/experience': Experience, '/projects': Projects, '/skills': Skills, '/contact': Contact};
const NotFound = () => <div className="wrap section"><h1 className="h1">Page not found</h1><Link to="/" className="text-link">Back to home →</Link></div>;

function App() {
  const [path, setPath] = useState(getPath);
  const [wipe, setWipe] = useState(0);
  const reduce = useReducedMotion();
  const first = useRef(true);
  useEffect(() => {
    const handle = () => setPath(getPath());
    addEventListener('popstate', handle);
    return () => removeEventListener('popstate', handle);
  }, []);
  useEffect(() => {
    const t = pages.find(p => urlFor(p) === path);
    document.title = path === '/' ? 'Momin Ilyas | Telecom, Space & AI' : (t ?? 'Page not found') + ' | Momin Ilyas';
    if (first.current) { first.current = false; return; }
    if (!reduce) setWipe(w => w + 1);
  }, [path, reduce]);
  const toTop = () => { window.__lenis?.scrollTo(0, {immediate: true, force: true}); scrollTo(0, 0); document.getElementById('main')?.focus({preventScroll: true}); };
  const View = views[path] ?? NotFound;
  return <>
    <Background/>
    <a className="skip" href="#main">Skip to content</a>
    <Header path={path}/>
    {wipe > 0 && <Wipe key={wipe}/>}
    <main id="main" tabIndex={-1}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={toTop}>
        <m.div key={path} initial={reduce ? false : {opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: reduce ? 0 : .22}}><View/></m.div>
      </AnimatePresence>
    </main>
    <Footer/>
  </>;
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({lerp: .1});
  window.__lenis = lenis;
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
createRoot(document.getElementById('root')).render(<LazyMotion features={domAnimation} strict><App/></LazyMotion>);
