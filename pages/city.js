import { getCookie } from "cookies-next";

export function getServerSideProps({ req, res }) {
  const path =
    getCookie("iair-lastcity", { req, res }) ||
    getCookie("iair-mycity", { req, res });
  return path
    ? { redirect: { destination: path, permanent: false } }
    : { props: {} };
}

export default function NoCity() {
  return (
    <main>
      <p>Allow location access, or pick a city on the map.</p>
    </main>
  );
}
