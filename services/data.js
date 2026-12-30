import { PrismaClient } from "@prisma/client";
import slugify from "slugify";
import { getCoordinateForCity, getCurrentConditions } from "./api";

export const prisma = new PrismaClient();

const CACHE_TIME = 60 * 60; // 1 hour
const FRONTPAGE = [
  "JP/tokyo",
  "US/new-york-city",
  "FR/paris",
  "AU/sydney",
  "RU/moscow",
  "BR/sao-paulo",
  "CN/beijing",
  "ZA/johannesburg",
  "PK/karachi",
  "NG/lagos",
];

const findCity = (countryCode, slug) =>
  prisma.city.findUnique({
    where: { country_city: { countryCode, slug } },
    include: { data: true, country: true },
  });

export async function getCityData(countryCode, cityName) {
  let city = await findCity(countryCode, cityName);

  if (!city) {
    const found = await getCoordinateForCity(countryCode, cityName);
    if (!found) return null;
    const slug = slugify(found.name).toLowerCase();
    city =
      (await findCity(countryCode, slug)) ??
      (await prisma.city.create({
        data: { slug, countryCode, ...found },
        include: { data: true, country: true },
      }));
  }

  let { data } = city;
  const now = Math.floor(Date.now() / 1000);
  if (data?.aqi == null || data.lastUpdate <= now - CACHE_TIME) {
    const fresh = {
      ...(await getCurrentConditions(city.lat, city.lng)),
      lastUpdate: now,
    };
    data = await prisma.cityData.upsert({
      where: { cityId: city.id },
      update: fresh,
      create: { cityId: city.id, ...fresh },
    });
  }

  const { id, slug, name, lat, lng } = city;
  return {
    id,
    slug,
    name,
    lat,
    lng,
    countryCode,
    city: name,
    country: city.country.name,
    data,
  };
}

export async function getFavorites(userId) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: { city: true },
  });
  return Promise.all(
    favorites.map(({ city }) => getCityData(city.countryCode, city.slug)),
  );
}

export function getMapCities() {
  return prisma.city.findMany({ include: { data: true } });
}

export function getCountryData(countryCode) {
  return prisma.country.findUnique({
    where: { code: countryCode.toUpperCase() },
    include: { cities: { include: { data: true } } },
  });
}

export async function getCountryName(countryCode) {
  const country = await prisma.country.findUnique({
    where: { code: countryCode.toUpperCase() },
  });
  return country?.name;
}
