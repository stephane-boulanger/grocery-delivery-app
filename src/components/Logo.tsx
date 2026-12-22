/** Fictional brand mark; colours come from CSS so it follows light and dark themes. */
export function Logo() {
  return (
    <span className="logo">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <path d="M8 13h16l-2 11H10z" className="logo-bag" />
        <path d="M12 13a4 4 0 0 1 8 0" className="logo-handle" strokeWidth="2" fill="none" />
      </svg>
      <span className="logo-text">Corner Basket</span>
    </span>
  );
}
