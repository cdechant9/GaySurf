import { useEffect, useState } from 'react';
import { getReleaseInstant, formatCountdown } from '../utils/bookingWindow';
import { downloadReleaseReminder } from '../utils/ics';

function Digit({ value, label }) {
  return (
    <div className="flex flex-col items-center min-w-[3.25rem]">
      <div className="text-2xl font-black text-white tabular-nums bg-slate-900 rounded-lg px-2 py-1 w-full text-center">
        {String(value).padStart(2, '0')}
      </div>
      <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">{label}</div>
    </div>
  );
}

export default function CountdownCard({ arrivalDate, nights }) {
  const releaseInstant = getReleaseInstant(arrivalDate);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const msRemaining = releaseInstant.getTime() - now.getTime();
  const isOpen = msRemaining <= 0;
  const { days, hours, minutes, seconds } = formatCountdown(msRemaining);

  const releaseLabel = releaseInstant.toLocaleString('en-US', {
    timeZone: 'America/Los_Angeles',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Booking window</p>
        {isOpen ? (
          <span className="text-xs font-semibold text-emerald-400">● Open now</span>
        ) : (
          <span className="text-xs font-semibold text-amber-400">● Not open yet</span>
        )}
      </div>

      {isOpen ? (
        <p className="text-sm text-slate-300">
          These dates opened for booking on <span className="text-white font-medium">{releaseLabel}</span> Pacific.
          Check availability below or head straight to ReserveCalifornia.
        </p>
      ) : (
        <>
          <div className="flex gap-2">
            <Digit value={days} label="days" />
            <Digit value={hours} label="hrs" />
            <Digit value={minutes} label="min" />
            <Digit value={seconds} label="sec" />
          </div>
          <p className="text-xs text-slate-400">
            Opens <span className="text-slate-200">{releaseLabel}</span> Pacific — that's exactly 6 months before
            your arrival date. Popular sites can go within minutes.
          </p>
          <button
            onClick={() => downloadReleaseReminder({ arrivalDate, releaseInstant, nights })}
            className="w-full py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors"
          >
            📅 Add reminder to calendar
          </button>
        </>
      )}
    </div>
  );
}
