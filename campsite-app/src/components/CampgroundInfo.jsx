import { PARK } from '../data/campgroundInfo';

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">{title}</p>
      {children}
    </div>
  );
}

export default function CampgroundInfo() {
  return (
    <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">{PARK.name}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{PARK.address} · {PARK.totalSites} sites</p>
        <p className="text-sm text-slate-400 leading-relaxed mt-2">{PARK.description}</p>
      </div>

      <Section title="Campgrounds">
        <div className="space-y-1.5">
          {PARK.loops.map((loop) => (
            <div key={loop.name} className="text-sm">
              <span className="text-white font-medium">{loop.name}</span>
              <span className="text-slate-400"> — {loop.notes}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Site types">
        <div className="grid grid-cols-1 gap-1.5">
          {PARK.siteTypes.map((t) => (
            <div key={t.label} className="text-sm flex items-baseline gap-2">
              <span className="text-white font-medium flex-shrink-0">{t.label}</span>
              <span className="text-slate-500 text-xs">{t.notes}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Amenities">
        <div className="flex flex-wrap gap-1.5">
          {PARK.amenities.map((a) => (
            <span key={a} className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 text-xs">
              {a}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Pricing">
        <p className="text-xs text-slate-500 mb-1">{PARK.pricing.note}</p>
        <div className="space-y-1">
          {PARK.pricing.tiers.map((t) => (
            <div key={t.label} className="text-sm flex justify-between">
              <span className="text-slate-300">{t.label}</span>
              <span className="text-white font-medium">{t.range}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Good to know">
        <ul className="space-y-1">
          {PARK.bookingRules.map((rule) => (
            <li key={rule} className="text-sm text-slate-400 flex gap-2">
              <span className="text-teal-400">·</span>
              {rule}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
