import Link from 'next/link';

export default function HomePage() {
  const examples = [
    'AK-47 | Redline (Field-Tested)',
    'StatTrak™ AWP | Asiimov (Battle-Scarred)',
    'Sticker | Crown (Foil)'
  ];
  return (
    <div className="grid">
      <section className="card" aria-labelledby="intro-heading">
        <h1 id="intro-heading" className="h1">Welcome</h1>
        <p className="muted">Explore item analytics, seven-day price charts, indicators, forecasts, and actionable signals.</p>
        <div className="row" role="group" aria-label="Examples">
          {examples.map((name) => (
            <Link key={name} className="btn" href={`/item/${encodeURIComponent(name)}`}>Open {name}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
