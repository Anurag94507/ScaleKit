export default function Manifesto() {
  return (
    <section className="manifesto section-pad" id="studio" aria-labelledby="studio-title">
      <div className="container">
        <div className="section-top" data-reveal>
          <p className="eyebrow">
            <span>01</span> The studio
          </p>
          <p className="section-top-note">
            Independent by design.
            <br />
            Senior at every step.
          </p>
        </div>

        <div className="manifesto-grid">
          <div className="manifesto-side" data-reveal>
            <p className="manifesto-side-index">Scalekit®</p>
            <p className="manifesto-side-copy">
              A digital growth studio for people who care how the work feels
              and how it performs.
            </p>
            <div className="manifesto-pill">
              <span className="status-dot" aria-hidden="true" />
              Taking on a small number of partners
            </div>
          </div>

          <div className="manifesto-main">
            <h2 className="h-display manifesto-title" id="studio-title" data-reveal>
              Designed to be felt.
              <br />
              Built to <span className="accent-cobalt">perform.</span>
            </h2>
            <p className="manifesto-lead" data-reveal>
              Attention is not a media plan. It is a feeling. We build the idea,
              the world around it and the digital product people arrive at — so
              the brand is not just visible. It is chosen.
            </p>
          </div>
        </div>

        <div className="studio-pillars" data-reveal>
          <article className="pillar">
            <span className="pillar-num">01 / See</span>
            <h3>Find the sharp edge.</h3>
            <p>
              Positioning, audience insight and a creative direction with
              something real to say. No category wallpaper.
            </p>
          </article>
          <article className="pillar">
            <span className="pillar-num">02 / Make</span>
            <h3>Craft the world.</h3>
            <p>
              Identity, campaigns, content, sites and products. One visual and
              verbal language, carried from the first frame to the last tap.
            </p>
          </article>
          <article className="pillar">
            <span className="pillar-num">03 / Grow</span>
            <h3>Turn feeling into motion.</h3>
            <p>
              Paid media, social and product iteration connected by a clear
              measurement loop. We learn what works and compound it.
            </p>
          </article>
        </div>

        <div className="studio-line" data-reveal>
          <span className="studio-line-mark" aria-hidden="true">
            ✳
          </span>
          <p>
            One senior team across strategy, design, media and engineering.
            <span> No handoff maze.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
