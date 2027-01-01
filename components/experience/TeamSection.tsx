import { featuredMember, initialsOf, supportingTeam } from '@/lib/team';
import ConsultTrigger from './ConsultTrigger';

function Portrait({ member }: { member: (typeof supportingTeam)[number] }) {
  return (
    <figure className="v4-member-photo">
      {member.photo ? (
        <img
          src={member.photo}
          alt={member.photoAlt}
          width={member.photoWidth}
          height={member.photoHeight}
          loading="lazy" fetchPriority="low"
          decoding="async"
        />
      ) : (
        <span className="v4-member-placeholder" aria-hidden="true">
          <span>{initialsOf(member.name)}</span>
          <small>Photo to be added</small>
        </span>
      )}
    </figure>
  );
}

export default function TeamSection({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`v4-team ${compact ? 'v4-team--compact' : ''}`} id="team" aria-labelledby="v4-team-title">
      <div className="xp-shell">
        <div className="v4-section-top">
          <p className="xp-kicker">
            <span className="xp-dot xp-dot--blue" aria-hidden="true" />
            The people
          </p>
          <p className="v4-section-note">Small team. Senior hands. One standard.</p>
        </div>

        <div className="v4-team-head">
          <h2 className="v4-section-title" id="v4-team-title">
            The People Behind <em>ScaleKit</em>
          </h2>
          <p>
            A team bringing together creative design, technology and digital marketing to help businesses
            grow.
          </p>
        </div>

        <article className="v4-leader" id="anurag-mishra">
          <figure className="v4-leader-photo">
            {featuredMember.photo ? (
              <picture>
                <source srcSet="/images/team/anurag-mishra-studio.avif" type="image/avif" />
                <img
                  src={featuredMember.photo}
                  alt={featuredMember.photoAlt}
                  width={featuredMember.photoWidth}
                  height={featuredMember.photoHeight}
                  loading="lazy" fetchPriority="low"
                  decoding="async"
                />
              </picture>
            ) : null}
            <figcaption>
              <span className="v4-leader-badge">
                <i aria-hidden="true" />
                Team leader
              </span>
              <strong>{featuredMember.name}</strong>
              <span>{featuredMember.role}</span>
            </figcaption>
          </figure>

          <div className="v4-leader-body">
            <p className="v4-leader-kicker">The person you will speak to</p>
            <h3>{featuredMember.role}</h3>
            <p className="v4-leader-bio">{featuredMember.bio}</p>
            <ul className="v4-leader-list">
              {featuredMember.responsibilities.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="v4-leader-actions">
              <ConsultTrigger label="Book a consultation" className="xp-btn xp-btn--blue" />
              <a href="/about/" className="xp-text-link">
                More about the team <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>

        <div className="v4-team-grid">
          {supportingTeam.map((member) => (
            <article className="v4-member" key={member.slug}>
              <Portrait member={member} />
              <div className="v4-member-body">
                <h3>{member.name}</h3>
                <p className="v4-member-role">{member.role}</p>
                <p>{member.bio}</p>{member.slug === "kartikey-vishwakarma" && <a className="sk45-original-photo" href="/images/team/kartikey-vishwakarma-original.webp" target="_blank" rel="noreferrer">View original photograph</a>}
              </div>
            </article>
          ))}
        </div>

        <p className="v4-team-note">
          Team portraits are AI-assisted uniform edits from supplied photographs. Kartikey’s original photo is available for comparison.
        </p>
      </div>
    </section>
  );
}
