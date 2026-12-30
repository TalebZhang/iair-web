import { useEffect } from "react";
import Router from "next/router";
import { setCookie } from "cookies-next";

export function Locator() {
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(async ({ coords }) => {
      const res = await fetch(
        `/api/geocode?lat=${coords.latitude.toFixed(2)}&lng=${coords.longitude.toFixed(2)}`,
      );
      if (!res.ok) return;
      const path = (await res.json()).path.toLowerCase();
      setCookie("iair-mycity", path);
      if (Router.pathname === "/city") Router.replace(path);
    });
  }, []);
  return null;
}
