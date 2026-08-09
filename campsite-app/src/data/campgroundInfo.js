export const PARK = {
  name: 'San Elijo State Beach',
  address: '2050 S Coast Hwy 101, Cardiff-by-the-Sea, CA 92007',
  phone: '(800) 444-7275',
  totalSites: 171,
  description:
    "Two miles of Pacific-facing bluff and beach between Cardiff and Solana Beach, split into North and South campgrounds by the San Elijo lagoon inlet. About a third of the sites sit front-row above the surf — the rest line the highway side. A stairway/tunnel gives campers direct beach access, and it's a well-known spot for surfers checking the reef and beach breaks right out front.",
  loops: [
    {
      name: 'North Campground',
      notes: 'Highway-side and bluff-top sites for tents and RVs, no hookups. Closer to the day-use area and restrooms.',
    },
    {
      name: 'South Campground',
      notes: '28 sites with 30/50-amp electrical, water, and sewer hookups, plus the RV dump station. Best pick for bigger rigs.',
    },
  ],
  siteTypes: [
    { label: 'Non-hookup (tent/RV)', maxVehicleLength: 35, notes: 'Standard sites across both campgrounds.' },
    { label: 'Full hookup (RV)', maxVehicleLength: 24, notes: 'South Campground only — electric, water, sewer.' },
    { label: 'Hike/Bike', maxVehicleLength: null, notes: 'One shared first-come, first-served site, 4–9pm check-in window, not reservable online.' },
    { label: 'ADA', maxVehicleLength: null, notes: 'Available on request when booking — call or use the accessibility filter.' },
  ],
  amenities: [
    'Restrooms with hot showers',
    'Coin laundry',
    'RV dump station (South Campground)',
    'Camp store',
    'Restaurant nearby (Chart House, across the highway)',
    'Direct beach access via stairway/tunnel',
  ],
  pricing: {
    note: 'Rates vary by season and site — roughly this range for 2026:',
    tiers: [
      { label: 'Bluff-front, full hookup', range: '~$65–75/night' },
      { label: 'Ocean-side, no hookup', range: '~$45–55/night' },
      { label: 'Highway-side', range: '~$35–45/night' },
    ],
  },
  bookingRules: [
    'Reservations open exactly 6 months before the arrival date, at 8:00 AM Pacific.',
    'Max stay is typically 7 nights in summer.',
    'Popular bluff-front sites for weekends and holidays often go within minutes of the window opening.',
  ],
};
