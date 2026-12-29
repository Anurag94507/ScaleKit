'use client';

import { useState } from 'react';

type Lab = 'meta' | 'branding' | 'seo' | 'automation';

const tabs: { id: Lab; label: string; note: string }[] = [
  { id: 'meta', label: 'Meta Ads', note: 'Creative, audience and enquiries' },
  { id: 'branding', label: 'Branding', note: 'Identity and applications' },
  { id: 'seo', label: 'SEO', note: 'Sample audit and keywords' },
  { id: 'automation', label: 'AI & automation', note: 'Rules-based workflows' }
];

function MetaLab() {
  const [goal, setGoal] = useState('Enquiries');
  const [industry, setIndustry] = useState('Gym');


  const creative =
    industry === 'Gym'
      ? { brand: 'Ironforge', line: 'Find your strength.', sub: 'Train with a coach who plans every session.', cta: 'Claim a free trial' }
      : industry === 'Pharmacy'
        ? { brand: 'MediNova', line: 'Care, closer to home.', sub: 'Upload a request. A pharmacist checks every order.', cta: 'Order on WhatsApp' }
        : { brand: 'Aurevia', line: 'Admissions are open for 2027.', sub: 'Six programmes. One campus. Apply in four steps.', cta: 'Start your application' };

  return (
    <div className="lab-grid">
      <div className="lab-panel">
        <h4>Campaign planner</h4>
        <p>Choose a campaign goal and see the journey we would design around it.</p>
        <div className="lab-toggle">{['Awareness','Enquiries','Bookings'].map(g=><button key={g} type="button" className={goal===g?'is-on':''} onClick={()=>setGoal(g)}>{g}</button>)}</div>
        <div className="sk50-campaign-flow">{['Audience & creative','Landing page',goal==='Awareness'?'Engaged visitors':goal==='Bookings'?'Appointment request':'Qualified enquiry','Measure & improve'].map((stage,i)=><div key={stage}><b>{i+1}</b><span>{stage}</span></div>)}</div>
        <p className="lab-note">Campaign strategy preview. No ad spend, price or predicted results.</p>
      </div>

      <div className="lab-panel">
        <h4>Sample creative</h4>
        <div className="lab-toggle">
          {['Gym', 'Pharmacy', 'College'].map((item) => (
            <button key={item} type="button" className={industry === item ? 'is-on' : ''} onClick={() => setIndustry(item)}>{item}</button>
          ))}
        </div>
        <div className="lab-ad">
          <span className="lab-ad-brand">{creative.brand}<i>Sponsored</i></span>
          <div className="lab-ad-media"><img src={industry==='Gym'?'/assets/demos/gym/hero.jpg':industry==='Pharmacy'?'/assets/demos/pharmacy/hero.jpg':'/assets/demos/university/hero.jpg'} alt={`${industry} campaign concept`} loading="lazy"/></div>
          <strong>{creative.line}</strong>
          <p>{creative.sub}</p>
          <span className="lab-ad-cta">{creative.cta} →</span>
        </div>
        <div className="lab-ad lab-ad--story">
          <span className="lab-ad-brand">Story preview<i>9:16</i></span>
          <p>{creative.line}</p>
        </div>
        <p className="lab-note">Original concept creative. No live Meta account is connected.</p>
      </div>
    </div>
  );
}

const palettes = [
  { name: 'Cobalt', bg: '#10131b', ink: '#f6f4ef', accent: '#3455eb', logo: 'sk.' },
  { name: 'Clay', bg: '#f1e7dc', ink: '#221a14', accent: '#c2562f', logo: 'SK' },
  { name: 'Forest', bg: '#10231b', ink: '#eaf3ec', accent: '#7bc796', logo: 'sc' }
];

function BrandingLab() {
  const [index, setIndex] = useState(0);
  const p = palettes[index];
  return (
    <div className="lab-grid">
      <div className="lab-panel">
        <h4>Brand style switcher</h4>
        <div className="lab-toggle">
          {palettes.map((palette, i) => (
            <button key={palette.name} type="button" className={i === index ? 'is-on' : ''} onClick={() => setIndex(i)}>{palette.name}</button>
          ))}
        </div>
        <div className="lab-brand-card" style={{ background: p.bg, color: p.ink }}>
          <strong style={{ color: p.accent }}>{p.logo}</strong>
          <span>ScaleKit concept identity</span>
          <div>
            <i style={{ background: p.accent }} />
            <i style={{ background: p.ink, opacity: 0.7 }} />
            <i style={{ background: p.bg, border: `1px solid ${p.ink}` }} />
          </div>
        </div>
        <div className="lab-card-row">
          <div className="lab-bizcard" style={{ background: p.bg, color: p.ink }}>
            <b style={{ color: p.accent }}>{p.logo}</b>
            <span>Anurag Mishra<br />Team Leader</span>
            <small>India · Working worldwide</small>
          </div>
          <div className="lab-social" style={{ background: p.bg, color: p.ink }}>
            <span style={{ color: p.accent }}>Social sample</span>
            <b>Build Better.<br />Grow Faster.</b>
          </div>
        </div>
      </div>
      <div className="lab-panel">
        <h4>What the system covers</h4>
        <ul className="lab-list">
          <li><b>Voice</b><span>Short sentences. One clear claim. No filler.</span></li>
          <li><b>Type</b><span>A display face for headlines, a neutral face for detail.</span></li>
          <li><b>Colour</b><span>One anchor colour, one paper tone, one accent.</span></li>
          <li><b>Applications</b><span>Social, stationery and a deck your team can edit.</span></li>
        </ul>
        <p className="lab-note">Sample identity system. Not client work.</p>
      </div>
    </div>
  );
}

const keywordRows = [
  { term: 'medical store website design', intent: 'Commercial', volume: 'Low', difficulty: 'Medium' },
  { term: 'pharmacy software with GST billing', intent: 'Commercial', volume: 'Low', difficulty: 'Low' },
  { term: 'college ERP with admissions', intent: 'Commercial', volume: 'Low', difficulty: 'Medium' },
  { term: 'gym website with trial booking', intent: 'Commercial', volume: 'Low', difficulty: 'Low' }
];

function SeoLab() {
  const [checked, setChecked] = useState<string[]>(['title', 'canonical']);
  const score = 58 + checked.length * 8;

  function toggle(id: string) {
    setChecked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="lab-grid">
      <div className="lab-panel">
        <h4>Sample website audit</h4>
        <div className="lab-score" aria-label={`Sample audit score ${score} of 100`}>
          <strong>{Math.min(100, score)}</strong>
          <span>/ 100 sample score</span>
        </div>
        <ul className="lab-issues">
          {[
            ['title', 'Unique page titles', '+8'],
            ['canonical', 'Canonical links', '+8'],
            ['schema', 'Service structured data', '+8'],
            ['speed', 'Image and script budget', '+8'],
            ['internal', 'Internal links to service pages', '+8']
          ].map(([id, label, points]) => (
            <li key={id}>
              <label>
                <input type="checkbox" checked={checked.includes(id)} onChange={() => toggle(id)} />
                {label}
              </label>
              <span>{checked.includes(id) ? 'Fixed' : points}</span>
            </li>
          ))}
        </ul>
        <p className="lab-note">Simulated report. It does not scan your website.</p>
      </div>
      <div className="lab-panel">
        <h4>Keyword strategy preview</h4>
        <table className="lab-table">
          <thead><tr><th>Query</th><th>Intent</th><th>Difficulty</th></tr></thead>
          <tbody>
            {keywordRows.map((row) => (
              <tr key={row.term}><td>{row.term}</td><td>{row.intent}</td><td>{row.difficulty}</td></tr>
            ))}
          </tbody>
        </table>
        <h4>Sample recommendations</h4>
        <ol className="lab-list lab-list--num">
          <li>Give each service its own canonical page with a clear job.</li>
          <li>Fix the three largest speed problems before writing new content.</li>
          <li>Add internal links from concept work to the service it proves.</li>
        </ol>
      </div>
    </div>
  );
}

const workflows = {
  routing: {
    title: 'Lead routing',
    steps: ['New enquiry arrives', 'Rules check service and phone', 'Owner assigned: Anurag', 'Callback reminder in 15 minutes']
  },
  booking: {
    title: 'Appointment booking',
    steps: ['Visitor picks a time', 'Rules check the calendar', 'Slot held for 10 minutes', 'Confirmation queued']
  },
  enquiry: {
    title: 'Customer enquiry',
    steps: ['Message received', 'Intent grouped by keyword', 'Useful answer sent', 'Human handoff if asked']
  }
};

const replies = [
  { q: 'What does a website cost?', a: 'Share the pages, features and integrations you need. We will discuss a tailored proposal on a callback.' },
  { q: 'How fast can you start?', a: 'A small site can start in one to two weeks. Larger builds follow a written plan.' },
  { q: 'Can you run Meta Ads?', a: 'Yes. Creative, testing and measurement. No performance is guaranteed before a test.' }
];

function AutomationLab() {
  const [flow, setFlow] = useState<keyof typeof workflows>('routing');
  const [step, setStep] = useState(0);
  const [reply, setReply] = useState(replies[0]);

  return (
    <div className="lab-grid">
      <div className="lab-panel">
        <h4>Automation workflow</h4>
        <div className="lab-toggle">
          {(Object.keys(workflows) as (keyof typeof workflows)[]).map((key) => (
            <button key={key} type="button" className={flow === key ? 'is-on' : ''} onClick={() => { setFlow(key); setStep(0); }}>
              {workflows[key].title}
            </button>
          ))}
        </div>
        <ol className="lab-flow">
          {workflows[flow].steps.map((label, index) => (
            <li key={label} className={index <= step ? 'is-on' : ''}>
              <i aria-hidden="true">{index + 1}</i>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        <button type="button" className="lab-action" onClick={() => setStep((value) => (value + 1) % workflows[flow].steps.length)}>
          Run next step
        </button>
        <p className="lab-note">Rules-based simulation. No real messages are sent.</p>
      </div>
      <div className="lab-panel">
        <h4>Enquiry assistant</h4>
        <div className="lab-toggle lab-toggle--wrap">
          {replies.map((item) => (
            <button key={item.q} type="button" className={reply.q === item.q ? 'is-on' : ''} onClick={() => setReply(item)}>
              {item.q}
            </button>
          ))}
        </div>
        <div className="lab-chat">
          <span className="lab-chat-q">{reply.q}</span>
          <span className="lab-chat-a">{reply.a}</span>
        </div>
        <p className="lab-note">Sample answers from a fixed rule set, not a live AI model.</p>
      </div>
    </div>
  );
}

export default function ServiceLabs() {
  const [lab, setLab] = useState<Lab>('meta');
  return (
    <div className="labs">
      <div className="labs-tabs" role="tablist" aria-label="Digital growth service demonstrations">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={lab === tab.id}
            className={lab === tab.id ? 'is-on' : ''}
            onClick={() => setLab(tab.id)}
          >
            <strong>{tab.label}</strong>
            <span>{tab.note}</span>
          </button>
        ))}
      </div>
      <div className="labs-body" role="tabpanel">
        {lab === 'meta' ? <MetaLab /> : null}
        {lab === 'branding' ? <BrandingLab /> : null}
        {lab === 'seo' ? <SeoLab /> : null}
        {lab === 'automation' ? <AutomationLab /> : null}
      </div>
    </div>
  );
}
