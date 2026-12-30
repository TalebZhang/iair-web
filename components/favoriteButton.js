import { useState } from "react";
import { HeartButton } from "./heartButton.js";

export function FavoriteButton({ cityId, initial }) {
  const [saved, setSaved] = useState(initial);
  async function toggle() {
    const res = await fetch("/api/favorites", {
      method: saved ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cityId }),
    });
    if (res.ok) setSaved(!saved);
  }
  return <HeartButton filled={saved} onClick={toggle} />;
}
