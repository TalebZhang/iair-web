import { getCityData, prisma } from "../../services/data";
import { getDefaultFormats } from "../../services/cookies";
import { getUserId } from "../../services/user";
import { FormatProvider } from "../../format";
import { CityDisplay } from "../../components";
import { setCookie } from "cookies-next";
import { getDetail } from "../../services/detail";

export async function getServerSideProps(context) {
  const { cc, city } = context.query;
  const data = await getCityData(cc.toUpperCase(), city);
  if (!data) return { notFound: true };
  if (data.slug !== city) {
    return {
      redirect: { destination: `/${cc}/${data.slug}/`, permanent: false },
    };
  }
  const userId = getUserId(context);
  const favorite = await prisma.favorite.findUnique({
    where: { userId_cityId: { userId, cityId: data.id } },
  });
  const defaultFormats = getDefaultFormats(context);
  setCookie("iair-lastcity", `/${cc}/${city}`, {
    req: context.req,
    res: context.res,
  });
  const detail = await getDetail(data.lat, data.lng).catch(() => null);
  return { props: { detail, data, favorite, defaultFormats } };
}

function City({ detail, data, favorite, defaultFormats }) {
  return (
    <FormatProvider defaultFormats={defaultFormats}>
      <CityDisplay data={data} favorite={favorite} detail={detail} />
    </FormatProvider>
  );
}

export default City;
