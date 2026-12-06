import React, {useState} from 'react';
import {domainsLong, education, email, linkedin, research, skills, softSkills} from './content';
import {filters, projects} from './projects';
import {Button, Chips, Count, Eyebrow, PageHeader, Reveal, Timeline} from './ui';
import {CTA, CV, ProjectCard} from './home';
import {GSec} from './SectionGlow';

const Block = ({n, title, children, side = 'left'}) => <GSec glow={{position: side, size: 600, intensity: 0.14}} className="wrap section sm">
  <Reveal y={12}><Eyebrow n={n}>{title}</Eyebrow></Reveal>{children}
</GSec>;

export function About() {
  return <>
    <PageHeader label="About" title="Hi, I'm *Momin.*">
      Highly motivated Electrical Engineering undergraduate specializing in Telecommunication, with research internship experience in satellite communication payload architectures at SUPARCO – RESOLVE, and practical expertise in Generative AI, Computer Vision and AI automation. Grounded in Digital &amp; Wireless Communication, Antenna &amp; Wave Propagation, Computer Communication Networks and Embedded Systems. Focused on innovative telecom, space-systems and AI-driven engineering projects.
    </PageHeader>
    <Block n="01" title="Focus areas" side="left">
      <ul className="rows">{domainsLong.map((d, i) => <li key={d}><Reveal delay={(i % 4) * .05}><div className="row"><span className="mono-label">0{i + 1}</span><span className="row-t">{d}</span></div></Reveal></li>)}</ul>
    </Block>
    <Block n="02" title="Education" side="right">
      <Timeline items={education}/>
    </Block>
    <Block n="03" title="Soft skills" side="left"><Reveal><Chips items={softSkills}/></Reveal></Block>
    <CTA/>
  </>;
}

export function Experience() {
  return <>
    <PageHeader label="Experience" title="Satellite communications *research*"/>
    <GSec glow={{position: 'right', size: 700, intensity: 0.16}} className="wrap section sm">
      <div className="feature card-lg">
        <div className="feature-left">
          <div className="mono-label">SUPARCO – RESOLVE · Lahore</div>
          <h2 className="h3 solid">Satellite Communications &amp; Payload Research Intern</h2>
          <p className="muted">Pakistan Space &amp; Upper Atmosphere Research Commission</p>
          <CV/>
        </div>
        <ol className="feature-list">
          {research.map(([t, d], i) => <li key={t}><Reveal delay={.05}><div className="mono-label">0{i + 1}</div><h3>{t}</h3><p>{d}</p></Reveal></li>)}
        </ol>
      </div>
    </GSec>
    <CTA/>
  </>;
}

export function Projects() {
  const [filter, setFilter] = useState('All');
  const visible = projects.filter(p => filter === 'All' || p.category === filter);
  return <>
    <PageHeader label="Portfolio" title="Selected *projects*">Research and builds across satellite communications, computer vision, generative AI and automation.</PageHeader>
    <GSec glow={{position: 'left', size: 700, intensity: 0.14}} className="wrap section sm">
      <div className="filters" role="group" aria-label="Filter projects">{filters.map(o => <button key={o} type="button" aria-pressed={filter === o} onClick={() => setFilter(o)}>{o}</button>)}</div>
      <p className="sr-only" aria-live="polite">{visible.length} projects shown</p>
      <div className="cards3">{visible.map((p, i) => <ProjectCard key={p.title + filter} project={p} delay={(i % 3) * .08}/>)}</div>
    </GSec>
  </>;
}

export function Skills() {
  return <>
    <PageHeader label="Skills" title="Technical *skills*"/>
    <GSec glow={{position: 'right', size: 700, intensity: 0.14}} className="wrap skills-sec">
      <Reveal y={12}><dl className="strip">
        <div><dd><Count to={40} suffix="+"/></dd><dt>Skills</dt></div>
        <div><dd><Count to={7}/></dd><dt>Domains</dt></div>
        <div><dd><Count to={9}/></dd><dt>Tools</dt></div>
      </dl></Reveal>
      <div className="bento">{skills.map(([title, desc, items, wide], i) => <Reveal key={title} className={wide ? 'span2' : ''} delay={(i % 3) * .07}>
        <article className="card bento-card">
          <div className="bento-top"><span className="mono-label">0{i + 1}</span><span className="bento-count">{items.length} skills</span></div>
          <h2>{title}</h2>
          <p>{desc}</p>
          <Chips items={items}/>
        </article>
      </Reveal>)}</div>
    </GSec>
    <CTA/>
  </>;
}

export function Contact() {
  const [draft, setDraft] = useState(false);
  function submit(event) {
    event.preventDefault();
    const d = new FormData(event.currentTarget);
    const subject = encodeURIComponent('Portfolio inquiry from ' + d.get('name'));
    const body = encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email'));
    setDraft(true);
    location.href = 'mailto:' + email + '?subject=' + subject + '&body=' + body;
  }
  const info = [['Email', email, 'mailto:' + email], ['LinkedIn', 'Momin Ilyas', linkedin], ['Location', 'Lahore, Pakistan', '']];
  return <>
    <PageHeader label="Contact" title="Let's build something that *connects.*"/>
    <GSec glow={{position: 'left', size: 700, intensity: 0.14}} className="wrap section sm contact-grid">
      <Reveal><form className="form" onSubmit={submit}>
        <label><span className="mono-label">Name</span><input name="name" autoComplete="name" required maxLength="120"/></label>
        <label><span className="mono-label">Email</span><input name="email" type="email" autoComplete="email" required maxLength="254"/></label>
        <label><span className="mono-label">Message</span><textarea name="message" rows="5" required maxLength="2000"/></label>
        <Button type="submit">Open email draft</Button>
        {draft && <p role="status" className="muted">Send the draft from your email app, or copy the address to send it manually.</p>}
      </form></Reveal>
      <Reveal delay={.1}><div className="info">
        {info.map(([l, v, h]) => <div className="info-row" key={l}><span className="mono-label">{l}</span>{h ? <a href={h} {...(h.startsWith('http') ? {target: '_blank', rel: 'noreferrer'} : {})}>{v} ↗</a> : <p>{v}</p>}</div>)}
        <CV/>
      </div></Reveal>
    </GSec>
  </>;
}
