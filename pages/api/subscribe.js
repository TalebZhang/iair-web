import { prisma } from "../../services/data";
import { getSessionUserId } from "../../services/user";

export default async function handler(req, res) {
  const endpoint = req.body?.endpoint;
  if (req.method !== "POST" || typeof endpoint !== "string") {
    return res.status(400).end();
  }
  const userId = getSessionUserId({ req, res });
  if (!userId) return res.status(401).json({ error: "Please log in." });
  const data = { userId, subscription: JSON.stringify(req.body) };
  await prisma.pushDevice.upsert({
    where: { endpoint },
    update: data,
    create: { endpoint, ...data },
  });
  res.status(204).end();
}
