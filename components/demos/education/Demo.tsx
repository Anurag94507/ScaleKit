'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useMemo, useState } from 'react';

type Course = {
  id: string;
  title: string;
  level: 'Undergraduate' | 'Postgraduate' | 'Online';
  duration: string;
  mode: string;
  seats: string;
  fee: string;
  summary: string;
  image: string;
  modules: string[];
};

const courses: Course[] = [
  {
    id: 'bsc-cs',
    title: 'BSc Computer Science',
    level: 'Undergraduate',
    duration: '3 years',
    mode: 'On campus',
    seats: '60 seats',
    fee: '₹1.8 L / year',
    summary: 'A rigorous foundation in programming, systems and mathematics with a studio-style final year project.',
    image: '/assets/demos/education/hero.jpg',
    modules: ['Programming foundations', 'Data structures & algorithms', 'Computer systems & networks', 'Capstone studio project']
  },
  {
    id: 'bba-digital',
    title: 'BBA Digital Business',
    level: 'Undergraduate',
    duration: '3 years',
    mode: 'On campus',
    seats: '60 seats',
    fee: '₹1.6 L / year',
    summary: 'Business fundamentals with a digital spine: marketing analytics, product thinking and live client briefs.',
    image: '/assets/demos/education/students.jpg',
    modules: ['Economics & accounting', 'Consumer behaviour online', 'Marketing analytics', 'Client strategy lab']
  },
  {
    id: 'msc-data',
    title: 'MSc Data Science',
    level: 'Postgraduate',
    duration: '2 years',
    mode: 'On campus',
    seats: '30 seats',
    fee: '₹2.4 L / year',
    summary: 'Statistics, machine learning and responsible deployment, taught by practising data scientists.',
    image: '/assets/demos/education/lecture.jpg',
    modules: ['Statistical inference', 'Machine learning systems', 'Data ethics & governance', 'Industry dissertation']
  },
  {
    id: 'ma-comm',
    title: 'MA Communication Design',
    level: 'Postgraduate',
    duration: '2 years',
    mode: 'On campus',
    seats: '24 seats',
    fee: '₹2.2 L / year',
    summary: 'For designers who want to think in systems and lead. Research, typography, motion and public-facing work.',
    image: '/assets/demos/education/class.jpg',
    modules: ['Design research methods', 'Typography & editorial', 'Motion & interaction', 'Thesis + public exhibition']
  },
  {
    id: 'diploma-ux',
    title: 'Diploma in UX Design',
    level: 'Online',
    duration: '9 months',
    mode: 'Live online',
    seats: '40 seats',
    fee: '₹1.1 L total',
    summary: 'Evening live classes for working professionals. Research to portfolio with weekly mentor reviews.',
    image: '/assets/demos/education/online.jpg',
    modules: ['User research & journeys', 'Interface & interaction', 'Prototyping & testing', 'Portfolio & interview studio']
  },
  {
    id: 'cert-sustain',
    title: 'Certificate in Sustainable Business',
    level: 'Online',
    duration: '6 months',
    mode: 'Self-paced + live clinics',
    seats: 'Open intake',
    fee: '₹48,000 total',
    summary: 'A practical certificate for managers building lower-waste, lower-carbon operations.',
    image: '/assets/demos/education/lecture.jpg',
    modules: ['Measuring impact', 'Circular supply chains', 'Green finance basics', 'Impact project']
  }
];

const levels = ['All', 'Undergraduate', 'Postgraduate', 'Online'] as const;
const intakes = ['September 2026', 'January 2027', 'May 2027'];

export default function EducationDemo({ onToast }: { onToast: (t: string) => void }) {
  const [level, setLevel] = useState<(typeof levels)[number]>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    programme: courses[0].title,
    intake: intakes[0],
    message: ''
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (level !== 'All' && course.level !== level) return false;
      if (q && !`${course.title} ${course.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [level, query]);

  function apply(course: Course) {
    setForm((current) => ({ ...current, programme: course.title }));
    onToast(`${course.title} selected in the enrolment form.`);
    window.setTimeout(() => {
      document.getElementById('dxe-enrol')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSent(true);
    onToast('Enrolment enquiry captured locally — this is a demo.');
  }

  return (
    <div className="dxe">
      <header className="dxe-nav">
        <a href="#dxe-top" className="dxe-brand">
          Aster <em>Academy</em>
        </a>
        <nav aria-label="Aster Academy demo sections">
          <a href="#dxe-programmes">Programmes</a>
          <a href="#dxe-campus">Campus</a>
          <a href="#dxe-enrol">Enrol</a>
        </nav>
        <a href="#dxe-enrol" className="dx-btn dx-btn--accent">
          Apply for 2026 <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="dxe-hero" id="dxe-top" aria-labelledby="dxe-title">
        <div className="dx-shell dxe-hero-grid">
          <div className="dxe-hero-copy">
            <p className="dxe-eyebrow">Aster Academy · Bengaluru</p>
            <h1 id="dxe-title">
              Curiosity, turned
              <br />
              into <em>capability.</em>
            </h1>
            <p>
              Small cohorts, practising faculty and programmes built around real work. Undergraduate,
              postgraduate and online — taught with the attention of a studio, not a lecture hall.
            </p>
            <div className="dxe-hero-actions">
              <a href="#dxe-programmes" className="dx-btn dx-btn--accent">
                Explore programmes <span aria-hidden="true">↗</span>
              </a>
              <a href="#dxe-enrol" className="dx-btn dx-btn--outline">
                Talk to admissions
              </a>
            </div>
            <div className="dxe-hero-proof">
              <div>
                <strong>12:1</strong>
                <span>Student to faculty ratio</span>
              </div>
              <div>
                <strong>92%</strong>
                <span>Placed within six months (demo data)</span>
              </div>
              <div>
                <strong>38</strong>
                <span>Industry partners for live briefs</span>
              </div>
            </div>
          </div>
          <div className="dxe-hero-media">
            <figure>
              <img src="/assets/demos/education/hero.jpg" alt="Historic university building with students walking across the campus grounds" width="1400" height="1050" />
            </figure>
            <div className="dxe-hero-card">
              <span>Next intake</span>
              <strong>September 2026</strong>
              <p>Applications close 31 July. Scholarships available.</p>
            </div>
            <div className="dxe-hero-stamp" aria-hidden="true">
              <span>Est.</span>
              <strong>1998</strong>
            </div>
          </div>
        </div>
      </section>
      <ObjectScrollStory slug="education" />


      <section className="dxe-programmes dx-section" id="dxe-programmes" aria-labelledby="dxe-programmes-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxe-eyebrow">Programmes</p>
              <h2 id="dxe-programmes-title">
                Find your course.
                <br />
                <em>See what you&apos;ll study.</em>
              </h2>
            </div>
            <p>Filter by level or search by subject. Open any programme to preview its modules.</p>
          </div>

          <div className="dxe-filters">
            <div className="dxe-levels" role="tablist" aria-label="Programme level">
              {levels.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={level === item}
                  className={`dx-chip ${level === item ? 'is-active' : ''}`}
                  onClick={() => setLevel(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="dxe-search">
              <span className="sr-only">Search programmes</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search programmes…" />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="dxe-empty">
              <h3>No programmes match that search.</h3>
              <button
                type="button"
                className="dx-btn dx-btn--accent"
                onClick={() => {
                  setQuery('');
                  setLevel('All');
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="dxe-course-grid">
              {filtered.map((course) => {
                const isOpen = openId === course.id;
                return (
                  <article className={`dxe-course ${isOpen ? 'is-open' : ''}`} key={course.id}>
                    <figure className="dxe-course-media">
                      <img src={course.image} alt={`${course.title} at Aster Academy`} width="1200" height="800" loading="lazy" />
                      <span>{course.level}</span>
                    </figure>
                    <div className="dxe-course-body">
                      <h3>{course.title}</h3>
                      <p>{course.summary}</p>
                      <dl className="dxe-course-meta">
                        <div>
                          <dt>Duration</dt>
                          <dd>{course.duration}</dd>
                        </div>
                        <div>
                          <dt>Mode</dt>
                          <dd>{course.mode}</dd>
                        </div>
                        <div>
                          <dt>Intake</dt>
                          <dd>{course.seats}</dd>
                        </div>
                        <div>
                          <dt>Fee</dt>
                          <dd>{course.fee}</dd>
                        </div>
                      </dl>

                      <div className="dxe-course-actions">
                        <button
                          type="button"
                          className="dxe-curriculum-btn"
                          aria-expanded={isOpen}
                          aria-controls={`dxe-modules-${course.id}`}
                          onClick={() => setOpenId(isOpen ? null : course.id)}
                        >
                          {isOpen ? 'Hide curriculum −' : 'View curriculum +'}
                        </button>
                        <button type="button" className="dx-btn dx-btn--accent" onClick={() => apply(course)}>
                          Apply <span aria-hidden="true">↗</span>
                        </button>
                      </div>

                      <div className="dxe-modules" id={`dxe-modules-${course.id}`}>
                        <div className="dxe-modules-clip">
                          <ol>
                            {course.modules.map((mod, index) => (
                              <li key={mod}>
                                <span>{String(index + 1).padStart(2, '0')}</span>
                                {mod}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="dxe-campus dx-section" id="dxe-campus" aria-labelledby="dxe-campus-title">
        <div className="dx-shell dxe-campus-grid">
          <div className="dxe-campus-media">
            <figure className="dxe-campus-a">
              <img src="/assets/demos/education/class.jpg" alt="Students working together in a bright seminar room" width="1200" height="800" loading="lazy" />
            </figure>
            <figure className="dxe-campus-b">
              <img src="/assets/demos/education/students.jpg" alt="Students walking and talking on campus" width="800" height="1000" loading="lazy" />
            </figure>
            <figure className="dxe-campus-c">
              <img src="/assets/demos/education/online.jpg" alt="A student joining a live online class from a laptop" width="800" height="800" loading="lazy" />
            </figure>
          </div>
          <div className="dxe-campus-copy">
            <p className="dxe-eyebrow">Campus &amp; community</p>
            <h2 id="dxe-campus-title">
              Small by choice.
              <br />
              <em>Close by design.</em>
            </h2>
            <p>
              Aster is built for people who learn by doing. Studio days, critique sessions and live
              briefs from partner organisations are part of every programme — not an optional extra.
            </p>
            <blockquote>
              “I came for the degree and stayed for the studio culture. My first portfolio piece came
              from a real client brief in semester two.”
            </blockquote>
            <span className="dxe-quote-by">— Ananya, MA Communication Design (demo testimonial)</span>
            <ul className="dxe-campus-list">
              <li>Studio-style teaching with 12:1 student–faculty ratio</li>
              <li>Scholarships for first-generation graduates</li>
              <li>Online programmes with live evening classes and mentor reviews</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="dxe-enrol dx-section" id="dxe-enrol" aria-labelledby="dxe-enrol-title">
        <div className="dx-shell dxe-enrol-grid">
          <div className="dxe-enrol-copy">
            <p className="dxe-eyebrow">Admissions</p>
            <h2 id="dxe-enrol-title">
              Your next chapter
              <br />
              <em>starts with a hello.</em>
            </h2>
            <p>
              Share a few details and our admissions team will reply with the full programme guide,
              scholarship options and a date to visit campus or join a live class online.
            </p>
            <div className="dxe-enrol-steps">
              <div>
                <span>01</span>
                <p>Enquiry reviewed by a real admissions counsellor</p>
              </div>
              <div>
                <span>02</span>
                <p>Programme call and portfolio or transcript chat</p>
              </div>
              <div>
                <span>03</span>
                <p>Offer letter, scholarship decision and enrolment</p>
              </div>
            </div>
          </div>
          <div className="dxe-enrol-card">
            {sent ? (
              <div className="dx-success" role="status">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h3>Thanks, {form.name.split(' ')[0] || 'friend'}.</h3>
                <p>
                  Programme: {form.programme} · Intake: {form.intake}
                </p>
                <p>We will reply to {form.email}. This is a demo confirmation — no real application was filed.</p>
                <button
                  type="button"
                  className="dx-btn dx-btn--accent"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', programme: courses[0].title, intake: intakes[0], message: '' });
                  }}
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form className="dx-form" onSubmit={submit}>
                <h3>Enrolment enquiry</h3>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Your name</span>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
                  </label>
                  <label className="dx-field">
                    <span>Email</span>
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
                  </label>
                </div>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Programme</span>
                    <select value={form.programme} onChange={(e) => setForm({ ...form, programme: e.target.value })}>
                      {courses.map((course) => (
                        <option key={course.id}>{course.title}</option>
                      ))}
                    </select>
                  </label>
                  <label className="dx-field">
                    <span>Intake</span>
                    <select value={form.intake} onChange={(e) => setForm({ ...form, intake: e.target.value })}>
                      {intakes.map((intake) => (
                        <option key={intake}>{intake}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="dx-field">
                  <span>Your question (optional)</span>
                  <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Scholarships, eligibility, accommodation…" />
                </label>
                <button type="submit" className="dx-btn dx-btn--accent dx-btn--block">
                  Send enquiry <span aria-hidden="true">↗</span>
                </button>
                <p className="dx-drawer-note">Demo only. Details stay in your browser and are never sent.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="dx-footer dxe-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxe-brand">
            Aster <em>Academy</em>
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>
    </div>
  );
}
