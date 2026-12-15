const palette: Record<string, [string, string]> = {
  "fruit-veg": ["#e3f4e1", "#3f8f4b"],
  bakery: ["#f8ecd8", "#a86a2c"],
  dairy: ["#e6f0fa", "#3c6e9e"],
  pantry: ["#fbe9e4", "#b5493a"],
  drinks: ["#e4f5f5", "#2d7f80"],
  household: ["#efeaf7", "#6a55a0"],
};

/** Generated tile: the demo uses no product photos. */
export function ProductImage({ name, categoryId, size = 160 }: { name: string; categoryId: string; size?: number }) {
  const [background, foreground] = palette[categoryId] ?? ["#eeeeee", "#555555"];
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  return (
    <svg className="product-image" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" rx="12" fill={background} />
      <circle cx="50" cy="46" r="26" fill={foreground} opacity="0.18" />
      <text x="50" y="56" textAnchor="middle" fontSize="28" fontWeight="700" fill={foreground}>
        {initials}
      </text>
    </svg>
  );
}
