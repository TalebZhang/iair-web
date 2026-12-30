import { getCookie, setCookie } from "cookies-next";
import { createHmac, randomUUID, timingSafeEqual } from "crypto";

const DAYS_30 = 60 * 60 * 24 * 30;

function sign(value) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(value).digest("hex");
}

const options = (req, res, maxAge) => ({
  req,
  res,
  maxAge,
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
});

export function setSession(req, res, userId) {
  const value = `${userId}.${Math.floor(Date.now() / 1000) + DAYS_30}`;
  setCookie(
    "iair-session",
    `${value}.${sign(value)}`,
    options(req, res, DAYS_30),
  );
}

export function getSessionUserId({ req, res }) {
  const [id, expires, signature] = String(
    getCookie("iair-session", { req, res }) || "",
  ).split(".");
  if (!signature || Number(expires) < Date.now() / 1000) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(`${id}.${expires}`));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

// Account id when logged in, otherwise an anonymous visitor id
export function getUserId({ req, res }) {
  const userId = getSessionUserId({ req, res });
  if (userId) return userId;
  let id = getCookie("iair-uid", { req, res });
  if (!id) {
    id = randomUUID();
    setCookie("iair-uid", id, options(req, res, DAYS_30 * 12));
  }
  return id;
}
