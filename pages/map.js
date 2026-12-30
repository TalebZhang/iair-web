import dynamic from "next/dynamic";
import { getMapCities } from "../services/data";

const CityMap = dynamic(() => import("../components/cityMap"), { ssr: false });

export async function getServerSideProps() {
  return { props: { cities: await getMapCities() } };
}

export default function MapPage({ cities }) {
  return (
    <main>
      <CityMap cities={cities} />
    </main>
  );
}
