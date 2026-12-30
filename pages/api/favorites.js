import { prisma } from "../../services/data";
import { getUserId } from "../../services/user";

const toLimit = (v) => (v === "" || v == null || !(Number(v) >= 0) ? null : Number(v));

export default async function handler(req, res) {
  const userId = getUserId({ req, res });
  const { cityId, maxAqi, maxPm25 } = req.body ?? {};
  if (typeof cityId !== "string") return res.status(400).end();

  if (req.method === "DELETE") {
    await prisma.favorite.deleteMany({ where: { userId, cityId } });
  } else if (req.method === "POST") {
    const aqi = toLimit(maxAqi);
    const limits = {
      maxAqi: aqi == null ? null : Math.round(aqi),
      maxPm25: toLimit(maxPm25),
      alerted: false,
    };
    await prisma.favorite.upsert({
      where: { userId_cityId: { userId, cityId } },
      update: limits,
      create: { userId, cityId, ...limits },
    });
  } else {
    return res.status(405).end();
  }
  res.status(204).end();
}
