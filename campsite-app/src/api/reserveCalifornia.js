// Unofficial client for the ReserveCalifornia / UseDirect booking API.
//
// This is the same backend ReserveCalifornia's own web app talks to — there's
// no public/documented API, so endpoint paths and the base domain are not
// guaranteed to stay put. We keep a short list of candidate hosts and walk
// them in order; the first one that answers a metadata request wins for the
// rest of the session. If the browser can't reach any of them (most likely
// because the API doesn't send CORS headers for arbitrary origins), every
// caller gets a clear `ApiUnavailableError` so the UI can fall back to a
// deep link instead of failing silently.

const CANDIDATES = [
  { base: 'https://california-rdr.prod.cali.rd12.recreation-management.tylerapp.com', rdrPath: '' },
  { base: 'https://calirdr.usedirect.com', rdrPath: 'rdr/' },
];

const PARK_NAME_MATCH = 'san elijo';
const CACHE_KEY = 'sanElijo.reserveCa.parkResolution.v1';
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12h — facility/place IDs almost never change

export class ApiUnavailableError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'ApiUnavailableError';
    this.cause = cause;
  }
}

function endpoint(candidate, path) {
  return `${candidate.base}/${candidate.rdrPath}${path}`;
}

async function getJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.cachedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(resolution) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...resolution, cachedAt: Date.now() }));
  } catch {
    // localStorage unavailable (private mode, quota) — not fatal
  }
}

// Finds which candidate host is reachable, and resolves San Elijo's
// PlaceId + FacilityId + unit category/type-group name maps against it.
export async function resolvePark({ forceRefresh = false } = {}) {
  if (!forceRefresh) {
    const cached = readCache();
    if (cached) return cached;
  }

  const errors = [];

  for (const candidate of CANDIDATES) {
    try {
      const [places, facilities, filters] = await Promise.all([
        getJson(endpoint(candidate, 'rdr/fd/places')),
        getJson(endpoint(candidate, 'rdr/fd/facilities')),
        getJson(endpoint(candidate, 'rdr/search/filters')),
      ]);

      const place = (Array.isArray(places) ? places : Object.values(places)).find(
        (p) => typeof p?.Name === 'string' && p.Name.toLowerCase().includes(PARK_NAME_MATCH)
      );
      if (!place) throw new Error('San Elijo not found in places list');

      const facilityList = Array.isArray(facilities) ? facilities : Object.values(facilities);
      const facility = facilityList.find((f) => f.PlaceId === place.PlaceId) ??
        facilityList.find((f) => typeof f?.Name === 'string' && f.Name.toLowerCase().includes(PARK_NAME_MATCH));
      if (!facility) throw new Error('San Elijo facility not found');

      const unitCategories = {};
      for (const item of filters?.UnitCategories ?? []) {
        unitCategories[item.UnitCategoryId] = item.UnitCategoryName;
      }
      const unitTypeGroups = {};
      for (const item of filters?.UnitTypesGroups ?? []) {
        unitTypeGroups[item.UnitTypesGroupId] = item.UnitTypesGroupName;
      }

      const resolution = {
        candidate,
        placeId: place.PlaceId,
        facilityId: facility.FacilityId,
        facilityName: facility.Name,
        parkName: place.Name,
        unitCategories,
        unitTypeGroups,
        bookingUrl: `https://www.reservecalifornia.com/Web/Default.aspx#!park/${place.PlaceId}/${facility.FacilityId}`,
      };
      writeCache(resolution);
      return resolution;
    } catch (err) {
      errors.push(`${candidate.base}: ${err.message}`);
    }
  }

  throw new ApiUnavailableError(
    'Could not reach the ReserveCalifornia availability API from this browser.',
    errors
  );
}

function toApiDate(date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${mm}-${dd}-${yyyy}`;
}

// Queries the availability grid for [startDate, endDate) and returns one
// entry per site (unit) with the list of free nights within that range.
export async function fetchAvailability({ startDate, endDate, resolution }) {
  const park = resolution ?? (await resolvePark());

  const body = {
    IsADA: null,
    MinVehicleLength: null,
    UnitCategoryId: null,
    StartDate: toApiDate(startDate),
    WebOnly: true,
    UnitTypesGroupIds: [],
    SleepingUnitId: null,
    EndDate: toApiDate(endDate),
    UnitSort: 'orderby',
    InSeasonOnly: true,
    FacilityId: park.facilityId,
  };

  let response;
  try {
    response = await postJson(endpoint(park.candidate, 'rdr/search/grid'), body);
  } catch (err) {
    throw new ApiUnavailableError('Availability request failed.', err);
  }

  const units = response?.Facility?.Units ?? {};
  const nightsRequested = countNights(startDate, endDate);

  const sites = Object.values(units).map((unit) => {
    const slices = Object.values(unit.Slices ?? {});
    const freeNights = slices.filter((s) => s.IsFree).length;
    return {
      unitId: unit.UnitId,
      name: unit.Name,
      isAda: !!unit.IsAda,
      vehicleLength: unit.VehicleLength ?? null,
      categoryName: park.unitCategories[unit.UnitCategoryId] ?? null,
      typeGroupName: park.unitTypeGroups[unit.UnitTypeGroupId] ?? null,
      freeNights,
      nightsRequested,
      fullyAvailable: nightsRequested > 0 && freeNights >= nightsRequested,
      slices: slices
        .map((s) => ({ date: s.Date, isFree: s.IsFree, minStay: s.MinStay ?? null }))
        .sort((a, b) => (a.date < b.date ? -1 : 1)),
    };
  });

  sites.sort((a, b) => b.freeNights - a.freeNights);

  return { park, nightsRequested, sites };
}

function countNights(startDate, endDate) {
  const ms = endDate.getTime() - startDate.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}
