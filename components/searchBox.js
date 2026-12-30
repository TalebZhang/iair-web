import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export function SearchBox() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [list, setList] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(text)}`);
      if (res.ok && !cancelled) setList(await res.json());
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  async function search(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await fetch(
      `/api/search?exact=1&q=${encodeURIComponent(text)}`,
    );
    if (res.ok) router.push((await res.json()).path);
    else setMessage("City not found.");
  }

  return (
    <form className="search" onSubmit={search}>
      <input
        value={text}
        placeholder="Search city"
        onChange={(e) => {
          setText(e.target.value);
          setMessage("");
        }}
      />
      <button type="submit" className="search-icon" aria-label="Search">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#888"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M16.5 16.5L21 21" />
        </svg>
      </button>
      {text && list.length > 0 && (
        <ul>
          {list.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => router.push(c.path)}>
                {c.name}, {c.country}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p role="status">{message}</p>
    </form>
  );
}
