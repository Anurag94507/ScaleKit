const words = [
  'Social',
  'Paid media',
  'Creative',
  'Websites',
  'Apps',
  'UI/UX',
  'Performance',
  'Content'
];

export default function Marquee() {
  return (
    <div className="marquee" aria-label="What we do">
      <div className="marquee-track">
        {[0, 1].map((set) => (
          <div className="marquee-set" key={set} aria-hidden={set === 1}>
            {words.map((word) => (
              <span className="marquee-item" key={`${set}-${word}`}>
                {word}
                <span className="marquee-star" aria-hidden="true">
                  ✳
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
