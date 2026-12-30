import { pm25ToAqi } from "./aqi";

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
};

export async function getDetail(lat, lng) {
  const air = `https://api.openweathermap.org/data/2.5/air_pollution`;
  const where = `lat=${lat}&lon=${lng}&appid=${process.env.OPENWEATHER_API_KEY}`;
  const [now, forecast, weather] = await Promise.all([
    get(`${air}?${where}`),
    get(`${air}/forecast?${where}`),
    get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,is_day&forecast_hours=5&timeformat=unixtime`,
    ),
  ]);
  const h = weather.hourly;
  const hours = h.time.map((time, i) => {
    const item = forecast.list.find((x) => x.dt >= time);
    return {
      time,
      aqi: item ? pm25ToAqi(item.components.pm2_5) : null,
      temp: h.temperature_2m[i],
      humidity: h.relative_humidity_2m[i],
      wind: Math.round(h.wind_speed_10m[i]),
      direction: h.wind_direction_10m[i],
      isDay: h.is_day[i],
    };
  });
  return { hours, pollutants: now.list[0].components };
}
