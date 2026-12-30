export function Face({ type }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none"
      stroke="rgba(0,0,0,0.55)" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <circle cx="32" cy="32" r="28" />
      <path d="M22 25h.01M42 25h.01" strokeWidth="6" />
      {type === "smile" && <path d="M20 40q12 11 24 0" />}
      {type === "flat" && <path d="M22 43h20" />}
      {type === "frown" && <path d="M20 47q12-11 24 0" />}
      {type === "mask" && (
        <>
          <path d="M18 37q14-7 28 0v8q-14 12-28 0z" fill="rgba(255,255,255,0.6)" />
          <path d="M18 38L6 30M46 38l12-8" />
        </>
      )}
    </svg>
  );
}
