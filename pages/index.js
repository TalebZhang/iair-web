import { getCookie } from "cookies-next";
import Link from "next/link";
import { SearchBox } from "../components/searchBox";
import { CityCardList } from "../components";
import { FormatProvider } from "../format";
import { getDefaultFormats } from "../services/cookies";
import { getFavorites } from "../services/data";
import { getUserId } from "../services/user";

export async function getServerSideProps(context) {
  const cities = await getFavorites(getUserId(context));
  const defaultFormats = getDefaultFormats(context);

  return { props: { cities, defaultFormats } };
}

function Frontpage({ cities, defaultFormats }) {
  return (
    <FormatProvider defaultFormats={defaultFormats}>
      <main>
        <SearchBox />
        {cities.length === 0 && (
          <p>
            No favorites yet. <Link href="/map">Find a city on the map.</Link>
          </p>
        )}
        <CityCardList cities={cities} withCountry removable />
      </main>
    </FormatProvider>
  );
}

export default Frontpage;
