import { getCityData, prisma } from "../../services/data";

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`)
    return res.status(401).end();

  const cities = await prisma.city.findMany();
  let failed = 0;
  for (const city of cities) {
    await getCityData(city.countryCode, city.slug).catch(() => failed++);
    // stay under the free plan's 60 calls a minute (2 per city)
    await new Promise((done) => setTimeout(done, 2100));
  }
  res.json({ total: cities.length, failed });
}
