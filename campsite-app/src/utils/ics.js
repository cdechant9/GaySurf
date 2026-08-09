// Generates a downloadable .ics calendar file so a booking-window reminder
// survives even if the tab is closed — more reliable than a browser
// Notification, which only fires while this page happens to be open.

function toIcsUtcStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function downloadReleaseReminder({ arrivalDate, releaseInstant, nights }) {
  const arrival = arrivalDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const start = toIcsUtcStamp(releaseInstant);
  const end = toIcsUtcStamp(new Date(releaseInstant.getTime() + 30 * 60 * 1000));
  const uid = `san-elijo-${releaseInstant.getTime()}@camp-finder`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//San Elijo Camp Finder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtcStamp(new Date())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:San Elijo State Beach booking window opens (${nights} night${nights === 1 ? '' : 's'}, arrive ${arrival})`,
    `DESCRIPTION:ReserveCalifornia opens this date for booking today at 8am Pacific. Be online a few minutes early — popular sites go fast.\\nBook at: https://www.reservecalifornia.com`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:San Elijo booking window opens in 15 minutes',
    'TRIGGER:-PT15M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `san-elijo-booking-window-${releaseInstant.toISOString().slice(0, 10)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
