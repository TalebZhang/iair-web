import webpush from "web-push";
import { getCityData, prisma } from "../../services/data";

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).end();
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.NEXT_PUBLIC_VAPID_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );

  const settings = new Map(
    (await prisma.setting.findMany()).map((s) => [s.userId, s]),
  );
  const users = await prisma.user.findMany({ select: { id: true } });
  const favorites = await prisma.favorite.findMany({
    where: { userId: { in: users.map((u) => u.id) } },
    include: { city: true },
  });
  let sent = 0;

  for (const fav of favorites) {
    const { countryCode, slug } = fav.city;
    const { name, data } = await getCityData(countryCode, slug);
    const limit = settings.get(fav.userId);
    const over =
      (limit?.maxAqi != null && data.aqi > limit.maxAqi) ||
      (limit?.maxPm25 != null && data.pm25 > limit.maxPm25);
    let alerted = over;

    // Notify once when the limit is crossed, not on every check
    if (over && !fav.alerted) {
      alerted = false;
      const devices = await prisma.pushDevice.findMany({
        where: { userId: fav.userId },
      });
      for (const device of devices) {
        try {
          await webpush.sendNotification(
            JSON.parse(device.subscription),
            JSON.stringify({
              title: `${name}: AQI ${data.aqi}`,
              body: `PM2.5 is ${data.pm25} µg/m³`,
              url: `/${countryCode.toLowerCase()}/${slug}`,
            }),
          );
          alerted = true;
          sent++;
        } catch (e) {
          if (e.statusCode === 404 || e.statusCode === 410) {
            await prisma.pushDevice.delete({
              where: { endpoint: device.endpoint },
            });
          } else console.error(e);
        }
      }
    }
    await prisma.favorite.update({
      where: { userId_cityId: { userId: fav.userId, cityId: fav.cityId } },
      data: { alerted },
    });
  }
  res.status(200).json({ checked: favorites.length, sent });
}
