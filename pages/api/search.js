import slugify from "slugify";
import { prisma } from "../../services/data";

const pathOf = (c) => `/${c.countryCode.toLowerCase()}/${c.slug}`;

export default async function handler(req, res) {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.json([]);
  const lower = q.toLowerCase();

  const cities = await prisma.city.findMany({
    where: { name: { contains: q } },
    include: { country: true },
    orderBy: { name: "asc" },
    take: 100,
  });

  // Suggestions: names that start with the text come first
  if (!req.query.exact) {
    const starts = (c) => Number(c.name.toLowerCase().startsWith(lower));
    cities.sort((a, b) => starts(b) - starts(a));
    return res.json(
      cities.slice(0, 8).map((c) => ({
        id: c.id,
        name: c.name,
        country: c.country.name,
        path: pathOf(c),
      })),
    );
  }

  // Search button: saved city first, otherwise ask OpenWeather
  const match = cities.find((c) => c.name.toLowerCase() === lower);
  if (match) return res.json({ path: pathOf(match) });

  const response = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=1&appid=${process.env.OPENWEATHER_API_KEY}`,
  );
  const [found] = response.ok ? await response.json() : [];
  if (!found) return res.status(404).json({});

  const countryCode = found.country;
  const slug = slugify(found.name, { lower: true, strict: true });
  const country = await prisma.country.findUnique({
    where: { code: countryCode },
  });
  if (!slug || !country) return res.status(404).json({});

  const city = await prisma.city.upsert({
    where: { country_city: { countryCode, slug } },
    update: {},
    create: {
      countryCode,
      slug,
      name: found.name,
      lat: found.lat,
      lng: found.lon,
    },
  });
  res.json({ path: pathOf(city) });
}
