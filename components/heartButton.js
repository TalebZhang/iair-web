export function HeartButton({ filled, onClick }) {
  return (
    <button
      type="button"
      className="heart"
      onClick={onClick}
      aria-pressed={filled}
      aria-label={filled ? "Remove from favorites" : "Add to favorites"}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        strokeWidth="2"
        fill={filled ? "#e5262b" : "none"}
        stroke={filled ? "#e5262b" : "#555"}
      >
        <path d="M12 21C5 15.5 3 12.5 3 8.8 3 6 5.2 4 7.7 4c1.8 0 3.4 1 4.3 2.6C12.9 5 14.5 4 16.3 4 18.8 4 21 6 21 8.8c0 3.7-2 6.7-9 12.2z" />
      </svg>
    </button>
  );
}
