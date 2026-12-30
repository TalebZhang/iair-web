import * as dotenv from "dotenv";
import { pm25ToAqi } from "./aqi";
dotenv.config();

const BASE = "https://api.openweathermap.org";
const key = () => process.env.OPENWEATHER_API_KEY;

async function getJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`OpenWeather error ${res.status}`);
  return res.json();
}

export async function getCoordinateForCity(countryCode, city) {
  const q = `${encodeURIComponent(city)},${encodeURIComponent(countryCode)}`;
  const [result] = await getJson(`${BASE}/geo/1.0/direct?q=${q}&limit=1&appid=${key()}`);
  if (!result) return null;
  return { name: result.name, lat: result.lat, lng: result.lon };
}

export async function getCityForCoordinate(lat, lng) {
  const [result] = await getJson(
    `${BASE}/geo/1.0/reverse?lat=${lat}&lon=${lng}&limit=1&appid=${key()}`
  );
  return result ? { cityName: result.name, countryCode: result.country } : {};
}

export async function getCurrentConditions(lat, lng) {
  const where = `lat=${lat}&lon=${lng}&appid=${key()}`;
  const [weather, air] = await Promise.all([
    getJson(`${BASE}/data/2.5/weather?${where}`),
    getJson(`${BASE}/data/2.5/air_pollution?${where}`),
  ]);
  const { pm2_5, pm10 } = air.list[0].components;
  return {
    temperature: weather.main.temp,
    humidity: weather.main.humidity,
    windSpeed: weather.wind.speed,
    gmtOffset: weather.timezone,
    sunrise: weather.sys.sunrise,
    sunset: weather.sys.sunset,
    pm25: pm2_5,
    pm10,
    aqi: pm25ToAqi(pm2_5),
  };
}
