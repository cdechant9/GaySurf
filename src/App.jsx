import { useState, useMemo } from 'react';
import { SURF_BREAKS } from './data/breaks';
import { scoreBreak } from './utils/scoring';
import { useSurfConditions } from './hooks/useSurfConditions';

// ── helpers ──────────────────────────────────────────────────────────────────

function mToFt(m) {
  return (m * 3.281).toFixed(1);
}

function compassLabel(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
}

function qualityLabel(score) {
  if (score >= 8.5) return { text: 'Epic',      color: 'text-emerald-400' };
  if (score >= 7.0) return { text: 'Great',     color: 'text-green-400'   };
  if (score >= 5.5) return { text: 'Good',      color: 'text-yellow-400'  };
  if (score >= 3.5) return { text: 'Fair',      color: 'text-orange-400'  };
  return               { text: 'Poor',      color: 'text-red-400'     };
}

function scoreBarColor(score) {
  if (score >= 7) return 'from-emerald-500 to-green-400';
  if (score >= 5) return 'from-yellow-500 to-amber-400';
  return 'from-red-600 to-orange-500';
}

const RANK_STYLES = [
  'bg-gradient-to-br from-yellow-400 to-amber-500 text-amber-950',   // 1st
  'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-800',    // 2nd
  'bg-gradient-to-br from-orange-600 to-amber-700 text-amber-100',   // 3rd
];

// ── sub-components ────────────────────────────────────────────────────────────

function RainbowBar({ className = '' }) {
  return (
    <div
      className={`h-1.5 bg-gradient-to-r from-red-500 via-orange-400 via-yellow-400 via-green-400 via-blue-500 to-purple-600 ${className}`}
    />
  );
}

function Pill({ children, color = 'bg-slate-700 text-slate-300' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {children}
    </span>
  );
}

function ConditionsSummary({ conditions, slotLabel }) {
  if (!conditions) return null;
  const { waveHeight, wavePeriod, swellDir, windSpeed, windDirection } = conditions;
  return (
    <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 mb-4">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
        Conditions — {slotLabel}
      </p>
      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <div className="text-xl font-black text-sky-400">{mToFt(waveHeight)}<span className="text-sm font-normal">ft</span></div>
          <div className="text-xs text-slate-500 mt-0.5">Height</div>
        </div>
        <div>
          <div className="text-xl font-black text-violet-400">{wavePeriod?.toFixed(0)}<span className="text-sm font-normal">s</span></div>
          <div className="text-xs text-slate-500 mt-0.5">Period</div>
        </div>
        <div>
          <div className="text-xl font-black text-cyan-400">{compassLabel(swellDir)}</div>
          <div className="text-xs text-slate-500 mt-0.5">Swell</div>
        </div>
        <div>
          <div className="text-xl font-black text-teal-400">{windSpeed?.toFixed(0)}<span className="text-sm font-normal">km/h</span></div>
          <div className="text-xs text-slate-500 mt-0.5">Wind {compassLabel(windDirection)}</div>
        </div>
      </div>
    </div>
  );
}

function BreakCard({ rank, surfBreak, score, conditions, boardType, animDelay }) {
  const { text: ql, color: qc } = qualityLabel(score.total);
  const rankStyle = rank <= 3 ? RANK_STYLES[rank - 1] : 'bg-slate-700 text-slate-300';

  return (
    <div
      className="rounded-2xl bg-slate-800 border border-slate-700/60 hover:border-slate-500 transition-all duration-200 p-4 flex gap-3 animate-slide-up"
      style={{ animationDelay: `${animDelay}ms`, animationFillMode: 'both' }}
    >
      {/* Rank badge */}
      <div className="flex-shrink-0 flex flex-col items-center gap-1.5">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm ${rankStyle}`}>
          {rank}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="min-w-0">
            <h3 className="font-bold text-white text-base leading-tight truncate">{surfBreak.name}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{surfBreak.area} · {surfBreak.type}</p>
          </div>
          <div className="flex-shrink-0 text-right">
            <span className={`text-2xl font-black ${qc}`}>{score.total}</span>
            <span className="text-slate-500 text-xs">/10</span>
            <div className={`text-xs font-semibold ${qc}`}>{ql}</div>
          </div>
        </div>

        {/* Score bar */}
        <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden mb-2.5">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${scoreBarColor(score.total)} transition-all duration-700`}
            style={{ width: `${(score.total / 10) * 100}%` }}
          />
        </div>

        {/* Description */}
        <p className="text-slate-400 text-xs leading-relaxed mb-2.5">{surfBreak.description}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          <Pill color="bg-sky-900/60 text-sky-300">
            🌊 {mToFt(conditions.waveHeight)}ft
          </Pill>
          <Pill color="bg-violet-900/60 text-violet-300">
            ⏱ {conditions.wavePeriod?.toFixed(0)}s
          </Pill>
          <Pill color="bg-teal-900/60 text-teal-300">
            💨 {conditions.windSpeed?.toFixed(0)} km/h {compassLabel(conditions.windDirection)}
          </Pill>
          <Pill color={boardType === 'longboard' ? 'bg-orange-900/60 text-orange-300' : 'bg-pink-900/60 text-pink-300'}>
            {boardType === 'longboard' ? '🏄 LB' : '🤙 SB'}
          </Pill>
          <Pill color="bg-slate-700/80 text-slate-400">
            {surfBreak.difficulty}
          </Pill>
        </div>
      </div>
    </div>
  );
}

// ── main app ──────────────────────────────────────────────────────────────────

const TIME_SLOTS = [
  { id: 'morning',   label: 'Morning',   icon: '🌅', time: '6–10am'  },
  { id: 'afternoon', label: 'Afternoon', icon: '☀️',  time: '11am–3pm'},
  { id: 'sunset',    label: 'Sunset',    icon: '🌇', time: '5–7pm'   },
];

export default function App() {
  const [boardType, setBoardType]   = useState('longboard');
  const [timeSlot, setTimeSlot]     = useState('morning');
  const { slots, loading, error, fetchedAt, refresh } = useSurfConditions();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const activeSlot = TIME_SLOTS.find((s) => s.id === timeSlot);

  const ranked = useMemo(() => {
    if (!slots) return [];
    return SURF_BREAKS
      .map((b) => ({ ...b, score: scoreBreak(b, slots[timeSlot], boardType) }))
      .sort((a, b) => b.score.total - a.score.total);
  }, [slots, timeSlot, boardType]);

  return (
    <div className="min-h-screen bg-slate-950">
      <RainbowBar />

      {/* Header */}
      <header className="px-4 pt-6 pb-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🏳️‍🌈</span>
          <h1 className="text-4xl font-black rainbow-text tracking-tight">GaySurf</h1>
          <span className="text-2xl animate-wave">🏄</span>
        </div>
        <p className="text-slate-400 text-sm">
          San Diego surf break rankings · {today}
        </p>
      </header>

      {/* Controls */}
      <div className="px-4 max-w-2xl mx-auto space-y-3 mb-5">

        {/* Board type toggle */}
        <div className="flex rounded-xl overflow-hidden border border-slate-700 bg-slate-800/60">
          <button
            onClick={() => setBoardType('longboard')}
            className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
              boardType === 'longboard'
                ? 'bg-orange-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🏄 Longboard
          </button>
          <button
            onClick={() => setBoardType('shortboard')}
            className={`flex-1 py-2.5 text-sm font-semibold transition-all duration-200 ${
              boardType === 'shortboard'
                ? 'bg-pink-500 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🤙 Shortboard
          </button>
        </div>

        {/* Time slot tabs */}
        <div className="flex rounded-xl overflow-hidden border border-slate-700 bg-slate-800/60">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot.id}
              onClick={() => setTimeSlot(slot.id)}
              className={`flex-1 py-2 text-xs font-semibold transition-all duration-200 ${
                timeSlot === slot.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <div>{slot.icon} {slot.label}</div>
              <div className="opacity-60">{slot.time}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <main className="px-4 pb-16 max-w-2xl mx-auto">

        {loading && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4 animate-wave">🌊</div>
            <p className="text-slate-400">Checking today's swell…</p>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-16 space-y-3">
            <div className="text-4xl">🌧️</div>
            <p className="text-red-400 text-sm">Could not load conditions: {error}</p>
            <button
              onClick={refresh}
              className="mt-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {slots && !loading && (
          <>
            <ConditionsSummary conditions={slots[timeSlot]} slotLabel={activeSlot?.label} />

            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                {ranked.length} breaks · {activeSlot?.label} · {boardType === 'longboard' ? 'Longboard' : 'Shortboard'}
              </p>
              <button
                onClick={refresh}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                title="Refresh conditions"
              >
                ↺ {fetchedAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </button>
            </div>

            <div className="space-y-3">
              {ranked.map((b, i) => (
                <BreakCard
                  key={b.id}
                  rank={i + 1}
                  surfBreak={b}
                  score={b.score}
                  conditions={slots[timeSlot]}
                  boardType={boardType}
                  animDelay={i * 40}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <div className="fixed bottom-0 inset-x-0">
        <div className="max-w-2xl mx-auto px-4 pb-2 flex justify-center">
          <p className="text-xs text-slate-600">
            Wave data: <a href="https://open-meteo.com" className="underline hover:text-slate-400">Open-Meteo</a>
          </p>
        </div>
        <RainbowBar />
      </div>
    </div>
  );
}
