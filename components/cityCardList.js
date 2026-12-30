import { CityCard } from "./cityCard";
import styles from "./cityCard.module.css";

export function CityCardList({ cities, withCountry = false, removable = false }) {
  return (
    <div className={styles.list}>
      {cities
        .filter((city) => city.data?.aqi != null)
        .map((city) => (
          <CityCard
            key={city.id}
            cityId={removable ? city.id : null}
            link={`/${city.countryCode.toLowerCase()}/${city.slug}`}
            city={city.name}
            country={withCountry ? city.country : null}
            data={city.data}
          />
        ))}
    </div>
  );
}
