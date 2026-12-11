// Shared pricing engine for the moving-cost estimators (homepage inline
// wizard + /calculator page). Single source of truth so the two surfaces can
// never drift apart on pricing.

export const BEDROOM_DATA = [
  { bedrooms: 0, label: "Studio",      avgCuft: 350,  avgBoxes: 15, emoji: "🏠", desc: "~350 cu ft  ·  Small studio or efficiency" },
  { bedrooms: 1, label: "1 Bedroom",   avgCuft: 500,  avgBoxes: 20, emoji: "🏠", desc: "~500 cu ft  ·  One-bedroom apartment or condo" },
  { bedrooms: 2, label: "2 Bedrooms",  avgCuft: 750,  avgBoxes: 30, emoji: "🏡", desc: "~750 cu ft  ·  Two-bedroom home or apartment" },
  { bedrooms: 3, label: "3 Bedrooms",  avgCuft: 1200, avgBoxes: 45, emoji: "🏘️", desc: "~1,200 cu ft  ·  Three-bedroom family home" },
  { bedrooms: 4, label: "4 Bedrooms",  avgCuft: 1500, avgBoxes: 60, emoji: "🏰", desc: "~1,500 cu ft  ·  Large four-bedroom home" },
  { bedrooms: 5, label: "5+ Bedrooms", avgCuft: 1700, avgBoxes: 80, emoji: "🏰", desc: "~1,700+ cu ft  ·  Estate or large family home" },
];

export const BOX_CUFT = 1.5;
export const CUFT_TO_LBS = 7; // industry average: ~7 lbs per cubic foot

// ─── CREW OPTIONS — local & mid-range hourly ──────────────────────────────────
export const CREW_OPTIONS = [
  { men: 2, rate: 169, minCharge: 507, label: "2 Men + Truck" },
  { men: 3, rate: 199, minCharge: 597, label: "3 Men + Truck" },
  { men: 4, rate: 229, minCharge: 687, label: "4 Men + Truck" },
];

// ─── LONG DISTANCE BANDS — cu ft-based ───────────────────────────────────────
export const LONG_DIST_BANDS = [
  { id: "ld_300_500",   label: "300–500 mi",     rateLo: 4.00, rateHi: 5.50, noMax: false },
  { id: "ld_500_1000",  label: "500–1,000 mi",   rateLo: 5.50, rateHi: 6.50, noMax: false },
  { id: "ld_1000_1300", label: "1,000–1,300 mi", rateLo: 6.50, rateHi: 8.00, noMax: false },
  { id: "ld_1300plus",  label: "1,300+ mi",       rateLo: 7.50, rateHi: 9.00, noMax: true  },
];

// ─── MID-RANGE (50–300 mi) DRIVE TIME ────────────────────────────────────────
// Mid-range moves are billed hourly, warehouse to warehouse, so the round-trip
// drive is billable crew time. BEDROOM_HOURS only covers load/unload, so we
// add round-trip drive hours at an average highway speed.
export const DRIVE_MPH = 50;

export const MID_RANGE_BANDS = [
  { id: "mr_50_100",  label: "50–100 mi",  milesLo: 50,  milesHi: 100 },
  { id: "mr_100_200", label: "100–200 mi", milesLo: 100, milesHi: 200 },
  { id: "mr_200_300", label: "200–300 mi", milesLo: 200, milesHi: 300 },
];

/** Round-trip drive hours for a one-way distance, rounded up to the half hour. */
export function roundTripDriveHours(miles: number) {
  return Math.ceil(((miles * 2) / DRIVE_MPH) * 2) / 2;
}

export function midRangeBandForMiles(miles: number) {
  if (miles < 100) return MID_RANGE_BANDS[0];
  if (miles < 200) return MID_RANGE_BANDS[1];
  return MID_RANGE_BANDS[2];
}

/**
 * Drive hours [lo, hi] for a mid-range move: exact when the one-way mileage
 * is known (from addresses), otherwise the band's min/max mileage.
 */
export function midRangeDrive(bandId: string, knownMiles?: number | null): [number, number] {
  if (knownMiles && knownMiles >= 50 && knownMiles < 300) {
    const h = roundTripDriveHours(knownMiles);
    return [h, h];
  }
  const band = MID_RANGE_BANDS.find(b => b.id === bandId) ?? MID_RANGE_BANDS[1];
  return [roundTripDriveHours(band.milesLo), roundTripDriveHours(band.milesHi)];
}

// Fixed hour ranges per bedroom count — same for all crew sizes
export const BEDROOM_HOURS: Record<number, [number, number]> = {
  0: [3,  5],   // Studio
  1: [4,  6],   // 1 BR
  2: [6, 10],   // 2 BR
  3: [8, 14],   // 3 BR
  4: [12, 18],  // 4 BR
  5: [18, 32],  // 5+ BR
};

/** Pick the long-distance band for a mileage estimate. */
export function bandForMiles(miles: number) {
  if (miles < 500) return LONG_DIST_BANDS[0];
  if (miles < 1000) return LONG_DIST_BANDS[1];
  if (miles < 1300) return LONG_DIST_BANDS[2];
  return LONG_DIST_BANDS[3];
}

/** Sensible default crew size for a bedroom count (hourly moves). */
export function defaultCrewForBedrooms(br: number) {
  const men = br <= 1 ? 2 : br <= 3 ? 3 : 4;
  return CREW_OPTIONS.find(c => c.men === men) ?? CREW_OPTIONS[0];
}

// Hourly engine — local + mid-range
// Formula: max(minCharge, (hours + drive) × rate) + 10% fuel + stairs + packing
// `drive` = round-trip drive hours [lo, hi] for mid-range moves; [0, 0] local.
export function calcHourly(
  br: number,
  rate: number, minCharge: number,
  packing: boolean, unpacking: boolean, stairs: number,
  drive: [number, number] = [0, 0],
) {
  const [workLo, workHi] = BEDROOM_HOURS[Math.min(br, 5)] ?? [6, 10];
  const [driveLo, driveHi] = drive;
  const hoursLo = workLo + driveLo;
  const hoursHi = workHi + driveHi;
  const laborLow  = Math.max(minCharge, hoursLo * rate);
  const laborHigh = Math.max(minCharge, hoursHi * rate);
  const fuelLow   = Math.round(laborLow  * 0.10);
  const fuelHigh  = Math.round(laborHigh * 0.10);
  const stairsCost = stairs * 75;
  const brData = BEDROOM_DATA.find(b => b.bedrooms === br) ?? BEDROOM_DATA[2];
  const cuft = brData.avgCuft;
  const lbs  = cuft * CUFT_TO_LBS;
  const packLow    = packing    ? Math.round(lbs * 0.15) : 0;
  const packHigh   = packing    ? Math.round(lbs * 0.21) : 0;
  const unpackLow  = unpacking  ? Math.round(lbs * 0.15) : 0;
  const unpackHigh = unpacking  ? Math.round(lbs * 0.21) : 0;
  const totalLow  = laborLow  + fuelLow  + stairsCost + packLow  + unpackLow;
  const totalHigh = laborHigh + fuelHigh + stairsCost + packHigh + unpackHigh;
  return {
    hoursLo, hoursHi, workLo, workHi, driveLo, driveHi,
    laborLow, laborHigh, fuelLow, fuelHigh,
    stairsCost, packLow, packHigh, unpackLow, unpackHigh,
    totalLow, totalHigh,
    cuft, totalCuft: cuft, noMax: false as const,
    moveLow: laborLow, moveHigh: laborHigh,
    hasTravelFee: true, travelLow: fuelLow, travelHigh: fuelHigh,
    packCost: packLow, unpackCost: unpackLow,
  };
}

// Cu-ft engine — long distance
// Formula: cuft × rate + 15% fuel + stairs + packing ($0.15–$0.21/lb)
export function calcLongDist(
  totalCuft: number,
  band: typeof LONG_DIST_BANDS[0],
  packing: boolean, unpacking: boolean, stairs: number,
) {
  const lbs  = totalCuft * CUFT_TO_LBS;
  const moveLow  = Math.round(totalCuft * band.rateLo);
  const moveHigh = Math.round(totalCuft * band.rateHi);
  const fuelLow  = Math.round(moveLow  * 0.15);
  const fuelHigh = Math.round(moveHigh * 0.15);
  const stairsCost = stairs * 75;
  const packLow    = packing   ? Math.round(lbs * 0.15) : 0;
  const packHigh   = packing   ? Math.round(lbs * 0.21) : 0;
  const unpackLow  = unpacking ? Math.round(lbs * 0.15) : 0;
  const unpackHigh = unpacking ? Math.round(lbs * 0.21) : 0;
  const totalLow  = moveLow  + fuelLow  + stairsCost + packLow  + unpackLow;
  const totalHigh = moveHigh + fuelHigh + stairsCost + packHigh + unpackHigh;
  return {
    totalCuft, moveLow, moveHigh, fuelLow, fuelHigh,
    stairsCost, packLow, packHigh, unpackLow, unpackHigh,
    totalLow, totalHigh,
    noMax: band.noMax,
    packCost: packLow, unpackCost: unpackLow,
  };
}
