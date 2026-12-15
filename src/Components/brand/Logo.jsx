function Logo({ inverted = false }) {
  const color = inverted ? "#ffffff" : "#1f6f4a";
  return (
    <span className="logo" style={{ color }}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={color} />
        <path d="M8 13h16l-2 11H10z" fill={inverted ? "#1f6f4a" : "#ffffff"} />
        <path
          d="M12 13a4 4 0 0 1 8 0"
          stroke={inverted ? "#1f6f4a" : "#ffffff"}
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <span className="logo-text">Corner Basket</span>
    </span>
  );
}

export default Logo;
