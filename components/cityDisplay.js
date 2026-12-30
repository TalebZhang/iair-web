import { CityCard } from "./cityCard";
import { FavoriteButton } from "./favoriteButton";
import { useTemperature } from "../format";
import { getAqiLevel } from "../services/aqi";
import styles from "./cityDisplay.module.css";

const POLLUTANTS = [
  ["pm2_5", "PM2.5", "Fine particles", 9, 35.4],
  ["pm10", "PM10", "Coarse particles", 54, 154],
  ["o3", "O₃", "Ozone", 100, 160],
  ["no2", "NO₂", "Nitrogen dioxide", 100, 200],
  ["so2", "SO₂", "Sulfur dioxide", 100, 350],
  ["co", "CO", "Carbon monoxide", 4400, 9400],
];

function Hour({ hour, offset, first }) {
  const temp = useTemperature({ temperature: hour.temp + 273.15 });
  const clock = new Date((hour.time + offset) * 1000)
    .toISOString()
    .slice(11, 16);
  return (
    <div className={styles.hour}>
      <span>{first ? "Now" : clock}</span>
      <b
        style={{
          background: hour.aqi == null ? "#ddd" : getAqiLevel(hour.aqi).color,
        }}
      >
        {hour.aqi ?? "–"}
      </b>
      <span>{hour.isDay ? "☀️" : "🌙"}</span>
      <span>{temp.value}°</span>
      <span style={{ transform: `rotate(${hour.direction + 180}deg)` }}>↑</span>
      <span>{hour.wind} km/h</span>
      <span>💧{hour.humidity}%</span>
    </div>
  );
}

export function CityDisplay({
  data: { id, city, country, data },
  favorite,
  detail,
}) {
  const times = Math.round(data.pm25 / 5); // WHO annual PM2.5 guideline: 5 µg/m³
  return (
    <main className={styles.city}>
      <h1>
        {city}, {country}
      </h1>
      <CityCard
        city={city}
        link="#"
        data={data}
        action={
          <FavoriteButton key={id} cityId={id} initial={Boolean(favorite)} />
        }
      />
      {detail && (
        <>
          <section className={styles.panel}>
            <h3>Hourly forecast</h3>
            <div className={styles.hours}>
              {detail.hours.map((hour, i) => (
                <Hour
                  key={hour.time}
                  hour={hour}
                  offset={data.gmtOffset}
                  first={i === 0}
                />
              ))}
            </div>
          </section>
          <section className={styles.panel}>
            <h3>Air pollutants</h3>
            <div className={styles.grid}>
              {POLLUTANTS.map(([key, name, about, good, moderate]) => {
                const value = detail.pollutants[key];
                const color =
                  value <= good
                    ? "#9cd84e"
                    : value <= moderate
                      ? "#facf39"
                      : "#f65e5f";
                return (
                  <div key={key} className={styles.tile}>
                    <b>{name}</b>
                    <small>{about}</small>
                    <span>
                      <i style={{ color }}>●</i> {value} µg/m³
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
      <p className={styles.warning}>
        {times > 1
          ? `❗ PM2.5 is now ${times} times the WHO annual guideline.`
          : "PM2.5 is close to or within the WHO annual guideline."}
      </p>
    </main>
  );
}
