'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useState } from 'react';

type ClassSlot = { id: string; time: string; name: string; coach: string; spots: string; intensity: string };

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const schedule: Record<(typeof days)[number], ClassSlot[]> = {
  Mon: [
    { id: 'mon1', time: '06:30', name: 'Strength Foundations', coach: 'Arjun', spots: '6 left', intensity: 'All levels' },
    { id: 'mon2', time: '12:15', name: 'Express HIIT', coach: 'Nidhi', spots: '4 left', intensity: 'Advanced' },
    { id: 'mon3', time: '19:00', name: 'Boxing Basics', coach: 'Kabir', spots: '9 left', intensity: 'Beginner' }
  ],
  Tue: [
    { id: 'tue1', time: '07:00', name: 'Barbell Club', coach: 'Arjun', spots: '3 left', intensity: 'Intermediate' },
    { id: 'tue2', time: '18:00', name: 'Conditioning Engine', coach: 'Nidhi', spots: '8 left', intensity: 'All levels' },
    { id: 'tue3', time: '20:00', name: 'Mobility & Recovery', coach: 'Mira', spots: '10 left', intensity: 'Gentle' }
  ],
  Wed: [
    { id: 'wed1', time: '06:30', name: 'Strength Foundations', coach: 'Arjun', spots: '5 left', intensity: 'All levels' },
    { id: 'wed2', time: '12:15', name: 'Core & Kettlebells', coach: 'Nidhi', spots: '7 left', intensity: 'Intermediate' },
    { id: 'wed3', time: '19:00', name: 'Boxing Rounds', coach: 'Kabir', spots: '2 left', intensity: 'Advanced' }
  ],
  Thu: [
    { id: 'thu1', time: '07:00', name: 'Olympic Lifting', coach: 'Arjun', spots: '4 left', intensity: 'Intermediate' },
    { id: 'thu2', time: '18:00', name: 'Metcon 45', coach: 'Nidhi', spots: '6 left', intensity: 'Advanced' },
    { id: 'thu3', time: '20:00', name: 'Yoga for Lifters', coach: 'Mira', spots: '11 left', intensity: 'Gentle' }
  ],
  Fri: [
    { id: 'fri1', time: '06:30', name: 'Full Body Strength', coach: 'Arjun', spots: '8 left', intensity: 'All levels' },
    { id: 'fri2', time: '12:15', name: 'Express HIIT', coach: 'Nidhi', spots: '5 left', intensity: 'Advanced' },
    { id: 'fri3', time: '19:00', name: 'Boxing Basics', coach: 'Kabir', spots: '7 left', intensity: 'Beginner' }
  ],
  Sat: [
    { id: 'sat1', time: '08:00', name: 'Weekend Warrior', coach: 'Nidhi', spots: '12 left', intensity: 'All levels' },
    { id: 'sat2', time: '10:00', name: 'Open Gym + Coach', coach: 'Arjun', spots: 'Unlimited', intensity: 'Open' },
    { id: 'sat3', time: '17:00', name: 'Boxing Open Ring', coach: 'Kabir', spots: '6 left', intensity: 'Intermediate' }
  ]
};

const plans = [
  { id: 'kickstart', name: 'Kickstart', monthly: 1499, annual: 1199, note: 'For getting started', perks: ['Full gym floor access', 'One induction session', 'Locker & towel service'] },
  { id: 'unlimited', name: 'Unlimited', monthly: 2499, annual: 1999, note: 'Most chosen in the demo', perks: ['Everything in Kickstart', 'All group classes included', 'Recovery zone & sauna', 'One guest pass each month'] },
  { id: 'elite', name: 'Elite', monthly: 3499, annual: 2799, note: 'For a real training plan', perks: ['Everything in Unlimited', 'Two personal sessions monthly', 'Nutrition check-in', 'Priority class booking'] }
];

const coaches = [
  { name: 'Arjun Mehta', role: 'Strength & powerlifting', img: '/assets/demos/gym/train.jpg', note: '12 years coaching. Best lift 260kg.' },
  { name: 'Nidhi Rao', role: 'Conditioning & HIIT', img: '/assets/demos/gym/session.jpg', note: 'Former national swimmer. Loves a hard finisher.' },
  { name: 'Kabir Shah', role: 'Boxing & engine work', img: '/assets/demos/gym/weights.jpg', note: 'Amateur boxing coach. Footwork first.' }
];

export default function GymDemo({ onToast }: { onToast: (t: string) => void }) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [day, setDay] = useState<(typeof days)[number]>('Mon');
  const [reserved, setReserved] = useState<string[]>([]);
  const [selectedPlan, setSelectedPlan] = useState('Unlimited');
  const [trialSent, setTrialSent] = useState(false);
  const [trial, setTrial] = useState({ name: '', email: '', goal: 'Build strength', when: 'Weekday mornings' });

  function toggleClass(slot: ClassSlot) {
    setReserved((current) => {
      if (current.includes(slot.id)) {
        onToast(`Spot released for ${slot.name} (demo).`);
        return current.filter((id) => id !== slot.id);
      }
      onToast(`Spot reserved for ${slot.name} (demo only).`);
      return [...current, slot.id];
    });
  }

  function choosePlan(name: string) {
    setSelectedPlan(name);
    onToast(`${name} selected — complete the trial form below to try Ironforge (demo).`);
  }

  function submitTrial(event: React.FormEvent) {
    event.preventDefault();
    setTrialSent(true);
    onToast('Free trial request captured locally — this is a demo.');
  }

  const classes = schedule[day];

  return (
    <div className="dxg">
      <header className="dxg-nav">
        <a href="#dxg-top" className="dxg-brand">
          Ironforge<span>.</span>
        </a>
        <nav aria-label="Ironforge demo sections">
          <a href="#dxg-classes">Classes</a>
          <a href="#dxg-plans">Plans</a>
          <a href="#dxg-coaches">Coaches</a>
        </nav>
        <a href="#dxg-trial" className="dx-btn dx-btn--accent">
          Free trial <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="dxg-hero" id="dxg-top" aria-labelledby="dxg-title">
        <img src="/assets/demos/gym/hero.jpg" alt="Dumbbell rack in a bright gym with an athlete training in the background" width="1600" height="1000" />
        <div className="dxg-hero-shade" />
        <div className="dx-shell dxg-hero-inner">
          <p className="dxg-eyebrow">Ironforge Athletic Club · Indiranagar, Bengaluru</p>
          <h1 id="dxg-title">
            Train with intent.
            <br />
            Build what <em>lasts.</em>
          </h1>
          <p>
            A strength-first gym with proper coaching, small classes and a room that pushes you
            without the noise.
          </p>
          <div className="dxg-hero-actions">
            <a href="#dxg-trial" className="dx-btn dx-btn--accent">
              Start a free trial <span aria-hidden="true">↗</span>
            </a>
            <a href="#dxg-classes" className="dx-btn dx-btn--outline-on-dark">
              See today&apos;s classes
            </a>
          </div>
        </div>
        <div className="dx-shell dxg-hero-stats">
          <div>
            <strong>2,400+</strong>
            <span>Sessions coached every month</span>
          </div>
          <div>
            <strong>18</strong>
            <span>Classes a week, capped at 12 people</span>
          </div>
          <div>
            <strong>06:00 — 22:00</strong>
            <span>Open seven days a week</span>
          </div>
          <div>
            <strong>1:1</strong>
            <span>Coach check-in with every plan</span>
          </div>
        </div>
      </section>
      <ObjectScrollStory slug="gyms" />


      <section className="dxg-classes dx-section" id="dxg-classes" aria-labelledby="dxg-classes-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxg-eyebrow">The timetable</p>
              <h2 id="dxg-classes-title">
                Pick your day.
                <br />
                <em>Book your spot.</em>
              </h2>
            </div>
            <p>Live-looking schedule, fully local. Reserve a spot to see it held in the list.</p>
          </div>

          <div className="dxg-days" role="tablist" aria-label="Day of the week">
            {days.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={day === item}
                className={`dx-chip dx-chip--dark ${day === item ? 'is-active' : ''}`}
                onClick={() => setDay(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="dxg-slots">
            {classes.map((slot) => {
              const isReserved = reserved.includes(slot.id);
              return (
                <article className={`dxg-slot ${isReserved ? 'is-reserved' : ''}`} key={slot.id}>
                  <span className="dxg-slot-time">{slot.time}</span>
                  <div className="dxg-slot-main">
                    <h3>{slot.name}</h3>
                    <p>
                      {slot.coach} · {slot.intensity} · {slot.spots}
                    </p>
                  </div>
                  <button type="button" className="dxg-slot-btn" aria-pressed={isReserved} onClick={() => toggleClass(slot)}>
                    {isReserved ? 'Reserved ✓' : 'Reserve spot'}
                  </button>
                </article>
              );
            })}
          </div>
          <p className="dxg-note">Demo availability only. No real class or payment is involved.</p>
        </div>
      </section>

      <section className="dxg-plans dx-section" id="dxg-plans" aria-labelledby="dxg-plans-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxg-eyebrow">Memberships</p>
              <h2 id="dxg-plans-title">
                No joining fee.
                <br />
                <em>No lock-in.</em>
              </h2>
            </div>
            <div className="dxg-billing" role="group" aria-label="Billing period">
              <button type="button" className={billing === 'monthly' ? 'is-active' : ''} onClick={() => setBilling('monthly')}>
                Monthly
              </button>
              <button type="button" className={billing === 'annual' ? 'is-active' : ''} onClick={() => setBilling('annual')}>
                Annual <span>save 20%</span>
              </button>
            </div>
          </div>

          <div className="dxg-plan-grid">
            {plans.map((plan) => (
              <article className={`dxg-plan ${selectedPlan === plan.name ? 'is-selected' : ''} ${plan.id === 'unlimited' ? 'is-featured' : ''}`} key={plan.id}>
                <span className="dxg-plan-note">{plan.note}</span>
                <h3>{plan.name}</h3>
                <p className="dxg-plan-price">
                  <strong>₹{billing === 'annual' ? plan.annual.toLocaleString('en-IN') : plan.monthly.toLocaleString('en-IN')}</strong>
                  <span>/ month</span>
                </p>
                <p className="dxg-plan-bill">{billing === 'annual' ? 'Billed yearly · 20% saved' : 'Billed monthly · cancel anytime'}</p>
                <ul>
                  {plan.perks.map((perk) => (
                    <li key={perk}>
                      <span aria-hidden="true">+</span>
                      {perk}
                    </li>
                  ))}
                </ul>
                <button type="button" className="dx-btn dx-btn--block dx-btn--accent" onClick={() => choosePlan(plan.name)}>
                  {selectedPlan === plan.name ? 'Selected ✓' : `Choose ${plan.name}`}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dxg-coaches dx-section" id="dxg-coaches" aria-labelledby="dxg-coaches-title">
        <div className="dx-shell">
          <div className="dx-section-head">
            <div>
              <p className="dxg-eyebrow">The coaching team</p>
              <h2 id="dxg-coaches-title">
                Coaches who
                <br />
                <em>show up.</em>
              </h2>
            </div>
            <p>Every coach on the floor is certified and on the floor — not behind a desk.</p>
          </div>
          <div className="dxg-coach-grid">
            {coaches.map((coach) => (
              <article className="dxg-coach" key={coach.name}>
                <figure>
                  <img src={coach.img} alt={`${coach.name}, coach at Ironforge Athletic Club`} width="800" height="1000" loading="lazy" />
                </figure>
                <div>
                  <h3>{coach.name}</h3>
                  <span>{coach.role}</span>
                  <p>{coach.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="dxg-trial dx-section" id="dxg-trial" aria-labelledby="dxg-trial-title">
        <div className="dx-shell dxg-trial-grid">
          <div className="dxg-trial-copy">
            <p className="dxg-eyebrow">Free trial</p>
            <h2 id="dxg-trial-title">
              Your first session
              <br />
              is <em>on us.</em>
            </h2>
            <p>
              One class, one coach check-in and a walk through the floor. No card needed, no pressure
              to join. We will ask about your training history and goals before you start.
            </p>
            <ul className="dxg-trial-list">
              <li>
                <span>01</span> Pick a class or open gym slot
              </li>
              <li>
                <span>02</span> 20-minute movement check-in
              </li>
              <li>
                <span>03</span> Try the session with the group
              </li>
            </ul>
            <figure className="dxg-trial-img">
              <img src="/assets/demos/gym/floor.jpg" alt="Weights and equipment on the Ironforge gym floor" width="1200" height="800" loading="lazy" />
            </figure>
          </div>

          <div className="dxg-trial-card">
            {trialSent ? (
              <div className="dx-success" role="status">
                <span className="dx-success-mark" aria-hidden="true">
                  ✓
                </span>
                <h3>You&apos;re on the list, {trial.name.split(' ')[0] || 'athlete'}.</h3>
                <p>
                  Goal: {trial.goal} · Preferred time: {trial.when} · Plan interest: {selectedPlan}
                </p>
                <p>This is a demo confirmation. No real trial was booked.</p>
                <button
                  type="button"
                  className="dx-btn dx-btn--accent"
                  onClick={() => {
                    setTrialSent(false);
                    setTrial({ name: '', email: '', goal: 'Build strength', when: 'Weekday mornings' });
                  }}
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form className="dx-form" onSubmit={submitTrial}>
                <h3>Book a free trial</h3>
                <label className="dx-field">
                  <span>Your name</span>
                  <input required value={trial.name} onChange={(e) => setTrial({ ...trial, name: e.target.value })} placeholder="Full name" />
                </label>
                <label className="dx-field">
                  <span>Email</span>
                  <input required type="email" value={trial.email} onChange={(e) => setTrial({ ...trial, email: e.target.value })} placeholder="you@email.com" />
                </label>
                <div className="dx-field-row">
                  <label className="dx-field">
                    <span>Main goal</span>
                    <select value={trial.goal} onChange={(e) => setTrial({ ...trial, goal: e.target.value })}>
                      {['Build strength', 'Lose fat', 'Get fitter', 'Return from injury', 'Try boxing'].map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </label>
                  <label className="dx-field">
                    <span>Preferred time</span>
                    <select value={trial.when} onChange={(e) => setTrial({ ...trial, when: e.target.value })}>
                      {['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Weekends'].map((w) => (
                        <option key={w}>{w}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="dxg-selected-note">
                  Plan interest: <strong>{selectedPlan}</strong>
                </p>
                <button type="submit" className="dx-btn dx-btn--accent dx-btn--block">
                  Claim my free session <span aria-hidden="true">↗</span>
                </button>
                <p className="dx-drawer-note">Demo only. Details stay in your browser and are never sent.</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="dx-footer dxg-footer">
        <div className="dx-shell dx-footer-inner">
          <span className="dxg-brand">
            Ironforge<span>.</span>
          </span>
          <span>Concept website demo by Scalekit. No real business is represented.</span>
          <a href="/demos">All demos ↗</a>
        </div>
      </footer>
    </div>
  );
}
