import { useEffect, useState, useCallback } from 'react';
import { resolvePark, fetchAvailability, ApiUnavailableError } from '../api/reserveCalifornia';

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function SiteRow({ site }) {
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-700/60 px-3 py-2.5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white truncate">{site.name}</p>
        <p className="text-xs text-slate-500 mt-0.5">
          {[site.typeGroupName, site.categoryName, site.isAda ? 'ADA' : null, site.vehicleLength ? `≤${site.vehicleLength}ft` : null]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
      <div className="flex-shrink-0 text-right">
        {site.fullyAvailable ? (
          <span className="text-xs font-semibold text-emerald-400">All {site.nightsRequested} nights open</span>
        ) : (
          <span className="text-xs font-semibold text-amber-400">{site.freeNights}/{site.nightsRequested} nights open</span>
        )}
      </div>
    </div>
  );
}

export default function AvailabilityChecker({ arrivalDate, nights }) {
  const [status, setStatus] = useState('resolving'); // resolving | ready | unavailable
  const [park, setPark] = useState(null);
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('resolving');
    resolvePark()
      .then((p) => {
        if (cancelled) return;
        setPark(p);
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runCheck = useCallback(async () => {
    if (!park) return;
    setChecking(true);
    setCheckError(null);
    try {
      const departureDate = addDays(arrivalDate, nights);
      const data = await fetchAvailability({ startDate: arrivalDate, endDate: departureDate, resolution: park });
      setResult(data);
    } catch (err) {
      if (err instanceof ApiUnavailableError) {
        setStatus('unavailable');
      } else {
        setCheckError(err.message);
      }
    } finally {
      setChecking(false);
    }
  }, [park, arrivalDate, nights]);

  useEffect(() => {
    if (status === 'ready') runCheck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, arrivalDate, nights, park]);

  if (status === 'resolving') {
    return (
      <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 text-center text-sm text-slate-400">
        Connecting to ReserveCalifornia…
      </div>
    );
  }

  if (status === 'unavailable') {
    return (
      <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-2">
        <p className="text-sm text-amber-400 font-semibold">Live availability isn't reachable from this browser</p>
        <p className="text-xs text-slate-400 leading-relaxed">
          ReserveCalifornia's booking API doesn't allow requests from other websites (CORS), so this can't fetch
          live site-by-site availability directly. Use the countdown above to plan for the release window, then
          check and book on the real site:
        </p>
        <a
          href="https://www.reservecalifornia.com"
          target="_blank"
          rel="noreferrer"
          className="inline-block w-full text-center py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors"
        >
          Open ReserveCalifornia ↗
        </a>
        <p className="text-[11px] text-slate-500 text-center">Search "San Elijo State Beach" once there.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Live availability {park ? `· ${park.facilityName}` : ''}
        </p>
        <button
          onClick={runCheck}
          disabled={checking}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors disabled:opacity-50"
        >
          {checking ? 'Checking…' : '↺ Refresh'}
        </button>
      </div>

      {checkError && <p className="text-xs text-red-400">{checkError}</p>}

      {checking && !result && <p className="text-sm text-slate-400 text-center py-6">Checking sites…</p>}

      {result && (
        <>
          {result.sites.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No sites returned for these dates.</p>
          ) : (
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {result.sites
                .filter((s) => s.freeNights > 0)
                .map((s) => (
                  <SiteRow key={s.unitId} site={s} />
                ))}
              {result.sites.every((s) => s.freeNights === 0) && (
                <p className="text-sm text-slate-400 text-center py-4">Nothing open for these dates — fully booked.</p>
              )}
            </div>
          )}
          {park?.bookingUrl && (
            <a
              href={park.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block w-full text-center py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors"
            >
              Book on ReserveCalifornia ↗
            </a>
          )}
        </>
      )}
    </div>
  );
}
