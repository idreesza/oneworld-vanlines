// Simple city-to-city distance estimator for Texas moves
// Uses Haversine formula with known city coordinates

const CITY_COORDS: Record<string, [number, number]> = {
  // DFW
  carrollton: [32.9537, -96.8903],
  dallas: [32.7767, -96.7970],
  plano: [33.0198, -96.6989],
  frisco: [33.1507, -96.8236],
  mckinney: [33.1972, -96.6398],
  allen: [33.1032, -96.6706],
  irving: [32.814, -96.9489],
  "fort worth": [32.7555, -97.3308],
  arlington: [32.7357, -97.1081],
  garland: [32.9126, -96.6389],
  mesquite: [32.7668, -96.5992],
  "grand prairie": [32.746, -96.9978],
  denton: [33.2148, -97.1331],
  lewisville: [33.0462, -96.9942],
  "flower mound": [33.0146, -97.0969],
  grapevine: [32.9343, -97.0781],
  southlake: [32.9412, -97.1342],
  euless: [32.8371, -97.0819],
  bedford: [32.844, -97.1431],
  mansfield: [32.5632, -97.1417],
  coppell: [32.9546, -97.015],
  addison: [32.9617, -96.8292],
  colleyville: [32.8809, -97.155],
  keller: [32.9343, -97.2293],
  hurst: [32.8235, -97.1706],
  desoto: [32.5899, -96.8567],
  "cedar hill": [32.5885, -96.9561],
  duncanville: [32.6518, -96.9083],
  richardson: [32.9483, -96.7299],
  // Austin
  austin: [30.2672, -97.7431],
  "round rock": [30.5083, -97.6789],
  "cedar park": [30.5052, -97.8203],
  pflugerville: [30.4394, -97.62],
  georgetown: [30.6333, -97.677],
  kyle: [30.0994, -97.8772],
  buda: [30.0852, -97.8403],
  leander: [30.5788, -97.8531],
  "san marcos": [29.8833, -97.9414],
  "new braunfels": [29.703, -98.1245],
  manor: [30.3408, -97.5469],
  bastrop: [30.1105, -97.3153],
  lakeway: [30.36, -97.9919],
  "bee cave": [30.3077, -97.9526],
  "dripping springs": [30.1903, -98.0853],
  wimberley: [29.9974, -98.0986],
  // Houston
  houston: [29.7604, -95.3698],
  "sugar land": [29.6197, -95.635],
  "the woodlands": [30.1658, -95.4613],
  katy: [29.7858, -95.8244],
  pearland: [29.5636, -95.286],
  spring: [30.0799, -95.4172],
  cypress: [29.9691, -95.6972],
  pasadena: [29.6911, -95.2091],
  baytown: [29.7355, -94.9774],
  // Other TX
  "san antonio": [29.4241, -98.4936],
  waco: [31.5493, -97.1467],
  "college station": [30.628, -96.3344],
  bryan: [30.6744, -96.3699],
  lubbock: [33.5779, -101.8552],
  amarillo: [35.222, -101.8313],
  "corpus christi": [27.8006, -97.3964],
  "el paso": [31.7619, -106.485],
  laredo: [27.5306, -99.4803],
  mcallen: [26.2034, -98.2301],
  brownsville: [25.9014, -97.4975],
  tyler: [32.3513, -95.3011],
  longview: [32.5007, -94.7405],
  beaumont: [30.086, -94.1014],
  abilene: [32.4487, -99.7331],
  "wichita falls": [33.9137, -98.4934],
  midland: [31.9974, -102.0779],
  odessa: [31.8457, -102.3676],
  temple: [31.0982, -97.3428],
  killeen: [31.1171, -97.7278],
};

// Approximate ZIP prefix centers for Texas
const ZIP_PREFIX_COORDS: Record<string, [number, number]> = {
  "750": [33.0, -96.8],
  "751": [32.6, -96.6],
  "752": [32.8, -96.8],
  "753": [32.8, -96.8],
  "754": [33.1, -96.3],
  "755": [33.1, -96.3],
  "756": [32.5, -94.7],
  "757": [32.3, -95.3],
  "758": [31.7, -95.6],
  "759": [31.3, -94.7],
  "760": [32.7, -97.3],
  "761": [32.7, -97.3],
  "762": [33.2, -97.1],
  "763": [33.9, -98.5],
  "764": [32.3, -98.7],
  "765": [31.0, -97.3],
  "766": [31.5, -96.9],
  "767": [31.5, -97.1],
  "768": [31.2, -99.5],
  "769": [31.4, -100.5],
  "770": [29.8, -95.4],
  "771": [29.8, -95.4],
  "772": [29.8, -95.4],
  "773": [30.1, -95.3],
  "774": [29.6, -95.6],
  "775": [29.7, -95.0],
  "776": [29.9, -94.9],
  "777": [30.0, -94.0],
  "778": [30.6, -96.3],
  "779": [28.8, -96.9],
  "780": [29.4, -98.5],
  "781": [29.4, -98.5],
  "782": [29.4, -98.5],
  "783": [28.0, -97.4],
  "784": [27.8, -97.4],
  "785": [26.2, -98.2],
  "786": [30.5, -97.7],
  "787": [30.3, -97.7],
  "788": [29.4, -100.1],
  "789": [29.9, -96.9],
  "790": [35.2, -101.8],
  "791": [35.2, -101.8],
  "792": [34.0, -100.3],
  "793": [33.6, -101.9],
  "794": [33.6, -101.9],
  "795": [32.7, -100.0],
  "796": [32.4, -99.7],
  "797": [31.8, -102.4],
  "798": [31.8, -102.4],
  "799": [31.8, -106.5],
};

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function getCoords(input: string): [number, number] | null {
  const clean = input.trim().toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ");
  // Try city name
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (clean === city || clean.includes(city)) return coords;
  }
  // Try zip code
  const zipMatch = clean.match(/(\d{5})/);
  if (zipMatch) {
    const prefix = zipMatch[1].slice(0, 3);
    return ZIP_PREFIX_COORDS[prefix] || null;
  }
  return null;
}

export function estimateDistance(
  from: string,
  to: string,
): { miles: number; category: "local" | "mid_range" | "long_distance" } | null {
  const c1 = getCoords(from);
  const c2 = getCoords(to);
  if (!c1 || !c2) return null;
  const miles = Math.round(haversine(c1[0], c1[1], c2[0], c2[1]));
  const category = miles < 50 ? "local" : miles < 300 ? "mid_range" : "long_distance";
  return { miles, category };
}
