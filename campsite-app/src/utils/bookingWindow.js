// California State Parks (ReserveCalifornia) opens each calendar date for
// camping reservations exactly 6 months ahead, at 8:00 AM Pacific Time. This
// module computes that release instant for a given arrival date, correctly
// across DST boundaries, regardless of the visitor's own timezone.

const PARK_TIME_ZONE = 'America/Los_Angeles';
const RELEASE_HOUR = 8;
const MONTHS_AHEAD = 6;

// Subtracts whole calendar months from a date, clamping the day-of-month so
// e.g. Aug 31 - 6 months lands on Feb 28 (or 29) instead of overflowing into March.
function subtractMonthsClamped(date, months) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth() - months;
  const targetYear = year + Math.floor(monthIndex / 12);
  const targetMonth = ((monthIndex % 12) + 12) % 12;
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const day = Math.min(date.getDate(), daysInTargetMonth);
  return { year: targetYear, month: targetMonth, day };
}

// Resolves a wall-clock time in a specific IANA timezone to the correct UTC instant.
function zonedWallTimeToUtc(year, month, day, hour, minute, timeZone) {
  const guessMs = Date.UTC(year, month, day, hour, minute, 0);
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = Object.fromEntries(dtf.formatToParts(new Date(guessMs)).map((p) => [p.type, p.value]));
  const hour24 = parts.hour === '24' ? 0 : Number(parts.hour);
  const readBackMs = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hour24,
    Number(parts.minute),
    Number(parts.second)
  );
  return new Date(guessMs + (guessMs - readBackMs));
}

// Given a camping arrival date, returns the exact Date (as a UTC instant) at
// which that date's reservations become bookable.
export function getReleaseInstant(arrivalDate) {
  const { year, month, day } = subtractMonthsClamped(arrivalDate, MONTHS_AHEAD);
  return zonedWallTimeToUtc(year, month, day, RELEASE_HOUR, 0, PARK_TIME_ZONE);
}

export function isBookingWindowOpen(arrivalDate, now = new Date()) {
  return getReleaseInstant(arrivalDate).getTime() <= now.getTime();
}

export function formatCountdown(msRemaining) {
  if (msRemaining <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const totalSeconds = Math.floor(msRemaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
