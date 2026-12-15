function BasketIllustration() {
  return (
    <svg
      className="basket-illustration"
      viewBox="0 0 240 200"
      role="img"
      aria-label="A paper grocery bag filled with fresh produce"
    >
      <circle cx="80" cy="60" r="28" fill="#f4b740" />
      <ellipse cx="150" cy="52" rx="18" ry="34" fill="#7cc47f" />
      <circle cx="122" cy="72" r="22" fill="#e85d4a" />
      <path d="M40 80h160l-16 110H56z" fill="#f2e3c9" />
      <path d="M40 80h160l-3 20H43z" fill="#e2cfae" />
    </svg>
  );
}

export default BasketIllustration;
