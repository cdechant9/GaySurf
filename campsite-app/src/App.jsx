import { useState } from 'react';
import TripControls from './components/TripControls';
import CountdownCard from './components/CountdownCard';
import AvailabilityChecker from './components/AvailabilityChecker';
import CampgroundInfo from './components/CampgroundInfo';

function defaultArrival() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d;
}

export default function App() {
  const [arrivalDate, setArrivalDate] = useState(defaultArrival());
  const [nights, setNights] = useState(2);

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="h-1.5 bg-gradient-to-r from-teal-500 via-cyan-400 to-amber-400" />

      <header className="px-4 pt-6 pb-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🏕️</span>
          <h1 className="text-3xl font-black text-white tracking-tight">San Elijo Camp Finder</h1>
        </div>
        <p className="text-slate-400 text-sm">
          Plan and check campsite availability at San Elijo State Beach, Cardiff-by-the-Sea.
        </p>
      </header>

      <main className="px-4 pb-16 max-w-2xl mx-auto space-y-4">
        <TripControls
          arrivalDate={arrivalDate}
          nights={nights}
          onArrivalChange={setArrivalDate}
          onNightsChange={setNights}
        />
        <CountdownCard arrivalDate={arrivalDate} nights={nights} />
        <AvailabilityChecker arrivalDate={arrivalDate} nights={nights} />
        <CampgroundInfo />
      </main>

      <footer className="px-4 pb-8 max-w-2xl mx-auto">
        <p className="text-xs text-slate-600 text-center leading-relaxed">
          Not affiliated with California State Parks or ReserveCalifornia. Availability data is best-effort and
          may not always be reachable from your browser — always confirm and complete your booking on{' '}
          <a href="https://www.reservecalifornia.com" className="underline hover:text-slate-400">
            ReserveCalifornia.com
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
