import Link from "next/link";
import { useRouter } from "next/router";

import { useTemperature } from "../format";
import { getAqiLevel } from "../services/aqi";
import { Face } from "./face";
import styles from "./cityCard.module.css";
import { HeartButton } from "./heartButton.js";

export function CityCard({ action, city, link, country = null, data, cityId }) {
  const router = useRouter();
  const temperature = useTemperature(data);
  const level = getAqiLevel(data.aqi);

  async function remove() {
    const res = await fetch("/api/favorites", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cityId }),
    });
    if (res.ok) router.replace(router.asPath);
  }

  return (
    <div className={styles.citycard}>
      <div className={styles.top} style={{ background: level.color }}>
        <div className={styles.heading}>
          <Link href={link} className={styles.title}>
            {city}
            {country && `, ${country}`}
          </Link>
          {cityId ? <HeartButton filled onClick={remove} /> : action}
        </div>
        <div className={styles.main}>
          <div className={styles.badge} style={{ background: level.dark }}>
            <strong>{data.aqi}</strong>
            <span>US AQI</span>
          </div>
          <div className={styles.label}>{level.label}</div>
          <Face type={level.face} />
        </div>
        <div className={styles.pollutant}>
          <span>PM2.5</span>
          <span>{data.pm25} µg/m³</span>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>
          🌡 {temperature.value}
          {temperature.unit}
        </span>
        <span>➤ {Math.round(data.windSpeed * 3.6)} km/h</span>
        <span>💧 {data.humidity}%</span>
      </div>
    </div>
  );
}
