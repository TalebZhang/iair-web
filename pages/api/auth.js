import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { deleteCookie, getCookie } from "cookies-next";
import { prisma } from "../../services/data";
import { setSession } from "../../services/user";

const hash = (password, salt) => scryptSync(password, salt, 64).toString("hex");

async function moveFavorites(from, to) {
  if (!from) return;
  for (const { cityId } of await prisma.favorite.findMany({
    where: { userId: from },
  })) {
    await prisma.favorite.upsert({
      where: { userId_cityId: { userId: to, cityId } },
      update: {},
      create: { userId: to, cityId },
    });
  }
  await prisma.favorite.deleteMany({ where: { userId: from } });
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { action, email, password } = req.body ?? {};

  if (action === "logout") {
    deleteCookie("iair-session", { req, res });
    return res.status(204).end();
  }

  const address = String(email ?? "")
    .trim()
    .toLowerCase();
  if (
    !/^\S+@\S+\.\S+$/.test(address) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res
      .status(400)
      .json({ error: "Enter a valid email and at least 8 characters." });
  }

  let user = await prisma.user.findUnique({ where: { email: address } });
  if (action === "signup") {
    if (user)
      return res
        .status(409)
        .json({ error: "This email is already registered." });
    const salt = randomBytes(16).toString("hex");
    user = await prisma.user.create({
      data: { email: address, password: `${salt}:${hash(password, salt)}` },
    });
  } else {
    const [salt, saved] = user?.password.split(":") ?? [];
    if (
      !user ||
      !timingSafeEqual(Buffer.from(hash(password, salt)), Buffer.from(saved))
    ) {
      return res.status(401).json({ error: "Wrong email or password." });
    }
  }

  await moveFavorites(getCookie("iair-uid", { req, res }), user.id);
  setSession(req, res, user.id);
  res.status(204).end();
}
