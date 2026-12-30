import { PrismaClient } from "@prisma/client";
import slugify from "slugify";

const prisma = new PrismaClient();
const SOURCE =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson";

const CHINA = `Shanghai Beijing Shenzhen Guangzhou
Chengdu Hangzhou Chongqing Wuhan Suzhou Xian Nanjing Changsha Zhengzhou Tianjin Hefei Qingdao Dongguan Ningbo Foshan
Jinan Wuxi Shenyang Kunming Fuzhou Xiamen Wenzhou Shijiazhuang Dalian Harbin Jinhua Quanzhou Nanning Changchun Changzhou Nanchang Nantong Guiyang Jiaxing Xuzhou Huizhou Taiyuan Yantai Linyi Baoding Taizhou Shaoxing Zhuhai Luoyang Weifang`.split(
  /\s+/,
);
const ALIAS = { Shenyang: "Shenyeng" }; // spelling used by the dataset
const FIX = {
  // the dataset would pick the wrong city of the same name
  Suzhou: { latitude: 31.3, longitude: 120.62 },
  Taizhou: { latitude: 28.66, longitude: 121.42 },
};

const places = (await (await fetch(SOURCE)).json()).features.map(
  (f) => f.properties,
);
const china = CHINA.map((name) => {
  const found = places
    .filter((p) => p.adm0_a3 === "CHN" && p.nameascii === (ALIAS[name] ?? name))
    .sort((a, b) => b.pop_max - a.pop_max)[0];
  if (!found) console.warn("Not found:", name);
  return found && { ...found, ...FIX[name], nameascii: name };
}).filter(Boolean);
const capitals = places.filter(
  (p) => p.adm0cap === 1 && /^[A-Z]{2}$/.test(p.iso_a2),
);

for (const p of [...capitals, ...china]) {
  const code = p.iso_a2;
  const slug = slugify(p.nameascii, { lower: true, strict: true });
  await prisma.country.upsert({
    where: { code },
    update: {},
    create: { code, name: p.adm0name },
  });
  await prisma.city.upsert({
    where: { country_city: { countryCode: code, slug } },
    update: {},
    create: {
      countryCode: code,
      slug,
      name: p.nameascii,
      lat: p.latitude,
      lng: p.longitude,
    },
  });
}
console.log("Cities added.");
await prisma.$disconnect();
