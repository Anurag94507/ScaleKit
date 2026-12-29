'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useState } from 'react';
import { faculty, notices, programs } from './data';

type Props = {
  onApply: () => void;
  onServices: () => void;
  onStudent: () => void;
  onExploreProgram: (id: string) => void;
};

const gallery = [
  { src: '/assets/demos/university/campus.jpg', alt: 'Aurevia campus lawns and academic buildings in daylight', label: 'North campus' },
  { src: '/assets/demos/university/library.jpg', alt: 'A university library reading room with tall shelves', label: 'The Haddad Library' },
  { src: '/assets/demos/university/lab.jpg', alt: 'Students working in a science laboratory', label: 'Research labs' }
];

export default function PublicSite({ onApply, onExploreProgram, onServices, onStudent }: Props) {
  const [enquiry, setEnquiry] = useState({ name: '', email: '', question: '' });
  const [sent, setSent] = useState(false);
  const [query,setQuery]=useState(''),[level,setLevel]=useState('All');
  const filtered=programs.filter(p=>(level==='All'||p.level===level)&&`${p.name} ${p.department}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="av-public">
      <header className="av-nav">
        <a href="#av-top" className="av-brand">
          <span className="av-crest" aria-hidden="true">A</span>
          <span>
            <strong>Aurevia</strong>
            <small>University · Est. 1968</small>
          </span>
        </a>
        <nav aria-label="Aurevia sections">
          <a href="#av-programs">Programmes</a>
          <a href="#av-campus">Campus</a>
          <a href="#av-faculty">Faculty</a>
          <a href="#av-life">Student life</a>
        </nav>
        <button type="button" className="av-btn av-btn--gold" onClick={onApply}>Apply for 2027</button>
      </header>

      <section className="av-hero" id="av-top">
        <img src="/assets/demos/university/hero.jpg" alt="Aurevia University's stone academic building framed by trees" width="1600" height="1000" />
        <div className="av-hero-shade" />
        <div className="av-shell av-hero-inner">
          <p className="av-eyebrow">Admissions open · Autumn 2027</p>
          <h1>
            A place to think
            <br />
            <em>and then to build.</em>
          </h1>
          <p>
            A small university with wide ambitions. Six departments, one studio culture, and a campus
            where research reaches the street.
          </p>
          <div className="av-hero-actions">
            <button type="button" className="av-btn av-btn--gold" onClick={onApply}>Start an application <span aria-hidden="true">↗</span></button>
            <a href="#av-programs" className="av-btn av-btn--line">Explore programmes</a>
          </div>
        </div>
        <div className="av-shell av-hero-stats">
          <div><strong>6</strong><span>departments</span></div>
          <div><strong>32</strong><span>programmes · demo data</span></div>
          <div><strong>1:11</strong><span>faculty ratio · demo data</span></div>
          <div><strong>41</strong><span>countries represented · demo data</span></div>
        </div>
      </section>
      <ObjectScrollStory slug="aurevia" onExplore={onStudent}/>
      <div className="sk50-demo-access av-shell"><button type="button" onClick={onApply}>Explore admissions</button><button type="button" onClick={onStudent}>Open student portal</button><button type="button" onClick={onServices}>Campus service desk</button></div>


      <section className="av-intro av-section">
        <div className="av-shell av-intro-grid">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">The university</p>
            <h2>Rigour without <em>rigidity.</em></h2>
          </div>
          <div>
            <p className="av-lead">
              Aurevia was founded as a college of applied sciences and has grown into a university where
              engineers, designers, economists and architects share studios. Students learn to make
              decisions with evidence, defend them in critique, and ship work that matters outside the
              campus walls.
            </p>
            <div className="av-intro-points">
              <div><strong>Studio first</strong><span>Every programme includes critique-based studio work each semester.</span></div>
              <div><strong>Research with use</strong><span>Funded projects in health, climate and public infrastructure.</span></div>
              <div><strong>Small by design</strong><span>Cohorts capped so faculty know every student by name.</span></div>
            </div>
            <p className="av-disclaimer">All institutional statistics, placements and programme details on this page are demonstration data.</p>
          </div>
        </div>
      </section>

      <section className="av-programs av-section" id="av-programs">
        <div className="av-shell">
          <div className="av-sec-head">
            <div>
              <p className="av-eyebrow av-eyebrow--dark">Programmes</p>
              <h2>Choose a <em>direction.</em></h2>
            </div>
            <p>Six representative programmes from the demo catalogue. Select one to start an application.</p>
          </div>
          <div className="sk50-program-filter"><label>Find a programme<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search course or department…"/></label><label>Study level<select value={level} onChange={e=>setLevel(e.target.value)}>{['All','Undergraduate','Postgraduate','Doctoral'].map(l=><option key={l}>{l}</option>)}</select></label><span>{filtered.length} programmes</span></div>
          <div className="av-program-list">
            {filtered.map((program, index) => (
              <article className="av-program" key={program.id}>
                <span className="av-program-num">{String(index + 1).padStart(2, '0')}</span>
                <div className="av-program-main">
                  <span className="av-program-level">{program.level} · {program.department}</span>
                  <h3>{program.name}</h3>
                  <p>{program.desc}</p>
                </div>
                <div className="av-program-meta">
                  <span>{program.duration}</span>
                  <span>₹{program.fee.toLocaleString('en-IN')} / year (demo)</span>
                  <span>{program.seats} seats</span>
                </div>
                <button type="button" className="av-program-open" onClick={() => onExploreProgram(program.id)}>
                  Apply <span aria-hidden="true">↗</span>
                </button>
              </article>
            ))}
          </div>{!filtered.length&&<p>No matching programmes. Try a different search.</p>}
        </div>
      </section>

      <section className="av-campus av-section" id="av-campus">
        <div className="av-shell">
          <div className="av-sec-head av-sec-head--light">
            <div>
              <p className="av-eyebrow">Campus</p>
              <h2>Made for the <em>long conversation.</em></h2>
            </div>
            <p>Forty acres of lawns, labs, studios and a library that stays open when it matters.</p>
          </div>
          <div className="av-gallery">
            {gallery.map((item) => (
              <figure key={item.label}>
                <img src={item.src} alt={item.alt} width="1200" height="900" loading="lazy" />
                <figcaption>{item.label}</figcaption>
              </figure>
            ))}
          </div>
          <div className="av-campus-facts">
            <div><strong>Haddad Library</strong><span>86,000 volumes · 24-hour reading room during examinations</span></div>
            <div><strong>Maker labs</strong><span>Fabrication, electronics, wet labs and a media studio</span></div>
            <div><strong>Residence</strong><span>Four halls · 1,400 beds · demo data</span></div>
            <div><strong>Sport</strong><span>Athletics track, pool and six courts</span></div>
          </div>
        </div>
      </section>

      <section className="av-faculty av-section" id="av-faculty">
        <div className="av-shell">
          <div className="av-sec-head">
            <div>
              <p className="av-eyebrow av-eyebrow--dark">People</p>
              <h2>Teachers who <em>still make.</em></h2>
            </div>
            <p>Four of the faculty who lead studios and research groups across the university.</p>
          </div>
          <div className="av-faculty-grid">
            {faculty.map((person) => (
              <article key={person.id} className="av-faculty-card">
                <span className="av-faculty-mark" aria-hidden="true">{person.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                <h3>{person.name}</h3>
                <span>{person.role}</span>
                <p>{person.department}</p>
                <small>{person.subjects.join(' · ')}</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="av-life av-section" id="av-life">
        <div className="av-shell av-life-grid">
          <div>
            <p className="av-eyebrow av-eyebrow--dark">Student life</p>
            <h2>Work is only <em>half of it.</em></h2>
            <p>
              Over forty clubs, a student-run gallery, inter-university sport and a cultural festival each
              February. Life at Aurevia is designed to make room for both deep work and good company.
            </p>
            <ul className="av-notices">
              {notices.map((notice) => (
                <li key={notice.title}>
                  <span>{notice.tag}</span>
                  <strong>{notice.title}</strong>
                  <small>{notice.date}</small>
                </li>
              ))}
            </ul>
          </div>
          <form
            className="av-enquiry"
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <h3>Admission enquiry</h3>
            <p>Ask about a programme, scholarships or campus visits. Demo form — nothing is sent.</p>
            {sent ? (
              <div className="av-enquiry-sent" role="status">
                <strong>Thank you, {enquiry.name.split(' ')[0] || 'friend'}.</strong>
                <p>This is a demonstration confirmation. No message was sent to the university.</p>
                <button type="button" className="av-btn av-btn--navy" onClick={() => { setSent(false); setEnquiry({ name: '', email: '', question: '' }); }}>
                  Send another
                </button>
              </div>
            ) : (
              <>
                <label><span>Name</span><input required value={enquiry.name} onChange={(event) => setEnquiry({ ...enquiry, name: event.target.value })} /></label>
                <label><span>Email</span><input required type="email" value={enquiry.email} onChange={(event) => setEnquiry({ ...enquiry, email: event.target.value })} /></label>
                <label><span>Question</span><textarea required value={enquiry.question} onChange={(event) => setEnquiry({ ...enquiry, question: event.target.value })} placeholder="Programme, fees, scholarships…" /></label>
                <button type="submit" className="av-btn av-btn--navy av-btn--wide">Send enquiry (demo)</button>
                <small>Do not enter real personal information.</small>
              </>
            )}
          </form>
        </div>
      </section>

      <section className="av-cta">
        <div className="av-shell">
          <p className="av-eyebrow">Autumn 2027</p>
          <h2>Your next four years<br /><em>start with one form.</em></h2>
          <button type="button" className="av-btn av-btn--gold" onClick={onApply}>Start an application <span aria-hidden="true">↗</span></button>
          <p className="av-cta-note">Demo admissions only. Do not submit real identity documents.</p>
        </div>
      </section>

      <footer className="av-footer">
        <div className="av-shell av-footer-inner">
          <span className="av-brand av-brand--footer">
            <span className="av-crest" aria-hidden="true">A</span>
            <span><strong>Aurevia</strong><small>University · demo concept</small></span>
          </span>
          <span>Aurevia is a fictional university. Concept website demo by Scalekit. No accreditation, ranking or placement claim is real.</span>
        </div>
      </footer>
    </div>
  );
}
