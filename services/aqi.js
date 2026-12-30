// US AQI from PM2.5 (µg/m³), US EPA 2024 breakpoints
const BANDS = [
  [0, 9.0, 0, 50],
  [9.1, 35.4, 51, 100],
  [35.5, 55.4, 101, 150],
  [55.5, 125.4, 151, 200],
  [125.5, 225.4, 201, 300],
  [225.5, 325.4, 301, 500],
];

export function pm25ToAqi(pm25) {
  const c = Math.floor(pm25 * 10) / 10;
  const band = BANDS.find(([, high]) => c <= high);
  if (!band) return 500;
  const [cLow, cHigh, iLow, iHigh] = band;
  return Math.round(((iHigh - iLow) / (cHigh - cLow)) * (c - cLow) + iLow);
}

const LEVELS = [
  { max: 50, label: "Good", color: "#a8e05f", dark: "#87c13c", face: "smile" },
  { max: 100, label: "Moderate", color: "#fdd64b", dark: "#efbe1d", face: "flat" },
  { max: 150, label: "Unhealthy for sensitive groups", color: "#ff9b57", dark: "#f0833a", face: "frown" },
  { max: 200, label: "Unhealthy", color: "#fe6a69", dark: "#e84b50", face: "mask" },
  { max: 300, label: "Very unhealthy", color: "#a97abc", dark: "#8c5fa3", face: "mask" },
  { max: Infinity, label: "Hazardous", color: "#a87383", dark: "#8c5768", face: "mask" },
];

export const getAqiLevel = (aqi) => LEVELS.find((l) => aqi <= l.max);
