import { useState } from "react";

const palette: Record<string, [string, string]> = {
  "fruit-veg": ["#e3f4e1", "#3f8f4b"],
  bakery: ["#f8ecd8", "#a86a2c"],
  dairy: ["#e6f0fa", "#3c6e9e"],
  pantry: ["#fbe9e4", "#b5493a"],
  drinks: ["#e4f5f5", "#2d7f80"],
  household: ["#efeaf7", "#6a55a0"],
};

interface ProductImageProps {
  productId: string;
  name: string;
  categoryId: string;
  size?: number;
  /** Load straight away (above the fold) instead of lazily. */
  eager?: boolean;
}

/** Product picture served from the app itself; falls back to an initials tile if it cannot load. */
export function ProductImage({ productId, name, categoryId, size = 160, eager = false }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return (
      <img
        className="product-image"
        src={`${import.meta.env.BASE_URL}images/products/${productId}.webp`}
        alt=""
        width={size}
        height={size}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return <InitialsTile name={name} categoryId={categoryId} size={size} />;
}

function InitialsTile({ name, categoryId, size }: { name: string; categoryId: string; size: number }) {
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
