function toInputValue(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function TripControls({ arrivalDate, nights, onArrivalChange, onNightsChange }) {
  return (
    <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-3">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Your trip</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs text-slate-400 mb-1 block">Arrival date</span>
          <input
            type="date"
            value={toInputValue(arrivalDate)}
            min={toInputValue(new Date())}
            onChange={(e) => {
              if (!e.target.value) return;
              const [y, m, d] = e.target.value.split('-').map(Number);
              onArrivalChange(new Date(y, m - 1, d));
            }}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
          />
        </label>
        <label className="block">
          <span className="text-xs text-slate-400 mb-1 block">Nights</span>
          <input
            type="number"
            min={1}
            max={14}
            value={nights}
            onChange={(e) => onNightsChange(Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500"
          />
        </label>
      </div>
    </div>
  );
}
