// A real mismatch from the seed data, shown on the landing page. The strike and marker draw once on load.
export default function Specimen() {
  return (
    <figure className="rounded-md border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold leading-snug">Whole unit near Clementi, great value</h2>
        <p className="whitespace-nowrap text-2xl font-bold tabular-nums">$1,450<span className="text-sm font-normal text-slate">/mo</span></p>
      </div>

      <p className="mt-5 text-sm font-medium text-slate">What the agent tagged</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        <li className="rounded-full border border-flag/40 px-3 py-1 text-sm text-flag"><s className="draw-strike">whole unit</s></li>
        <li className="rounded-full border border-flag/40 px-3 py-1 text-sm text-flag"><s className="draw-strike" style={{ "--d": "0.9s" } as React.CSSProperties}>cooking allowed</s></li>
      </ul>

      <p className="mt-6 text-sm font-medium text-slate">What the description says</p>
      <blockquote className="mt-2 font-serif text-xl leading-relaxed">
        Very nice <mark className="sweep-mark quote-mark" style={{ "--d": "1.3s" } as React.CSSProperties}>common room</mark> in a 4-room HDB flat. The owner is staying in the master bedroom with her family. <mark className="sweep-mark quote-mark" style={{ "--d": "1.7s" } as React.CSSProperties}>Strictly no cooking</mark>, microwave only.
      </blockquote>

      <figcaption className="mt-6 border-t border-line pt-4 text-sm text-slate">
        RoomRecon reads every description and trusts it over the tags.
      </figcaption>
    </figure>
  );
}
