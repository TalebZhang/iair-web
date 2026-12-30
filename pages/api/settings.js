import { prisma } from "../../services/data";
import { getSessionUserId } from "../../services/user";

const num = (v) =>
  v === "" || v == null || !(Number(v) >= 0) ? null : Number(v);

export default async function handler(req, res) {
  const userId = getSessionUserId({ req, res });
  if (!userId) return res.status(401).json({ error: "Please log in." });
  ({ req, res });
  if (req.method === "POST") {
    const aqi = num(req.body.maxAqi);
    const data = {
      maxAqi: aqi == null ? null : Math.round(aqi),
      maxPm25: num(req.body.maxPm25),
    };
    await prisma.setting.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
    await prisma.favorite.updateMany({
      where: { userId },
      data: { alerted: false },
    });
  }
  res.json((await prisma.setting.findUnique({ where: { userId } })) ?? {});
}
