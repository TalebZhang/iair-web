import "leaflet/dist/leaflet.css";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import { getAqiLevel } from "../services/aqi";

// Click an empty spot to open the nearest city
function ClickToFind() {
  const router = useRouter();
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  useMapEvents({
    click(e) {
      clearTimeout(timer.current);
      const { lat, lng } = e.latlng.wrap();
      // wait to see whether this is a double-click
      timer.current = setTimeout(async () => {
        const res = await fetch(
          `/api/geocode?lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}`,
        );
        if (res.ok) router.push((await res.json()).path.toLowerCase());
      }, 350);
    },
    dblclick: () => clearTimeout(timer.current),
    zoomstart: () => clearTimeout(timer.current),
  });
  return null;
}

export default function CityMap({ cities }) {
  const router = useRouter();
  return (
    <MapContainer
      center={[25, 20]}
      zoomAnimation={false}
      zoom={2}
      style={{ height: "80vh" }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      <ClickToFind />
      {cities.map((city) => (
        <CircleMarker
          key={city.id}
          center={[city.lat, city.lng]}
          radius={8}
          bubblingMouseEvents={false}
          pathOptions={{
            color: "white",
            fillColor:
              city.data?.aqi != null
                ? getAqiLevel(city.data.aqi).color
                : "#999",
            fillOpacity: 1,
          }}
          eventHandlers={{
            click: () =>
              router.push(`/${city.countryCode.toLowerCase()}/${city.slug}`),
          }}
        >
          <Tooltip>
            {city.name}: AQI {city.data?.aqi ?? "not loaded"}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
