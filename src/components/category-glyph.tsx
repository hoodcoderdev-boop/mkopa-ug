import type { Category } from "@/lib/types";

/** Simple line art, one per category, so a product tile always has a picture. */
export function CategoryGlyph({
  category,
  className = "h-16 w-16",
}: {
  category: Category | string;
  className?: string;
}) {
  const common = {
    className,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (category) {
    case "phones":
      return (
        <svg {...common} aria-hidden="true">
          <rect x="14" y="6" width="20" height="36" rx="4" />
          <path d="M21 10h6M20 36h8" />
        </svg>
      );
    case "tv":
    default:
      return (
        <svg {...common} aria-hidden="true">
          <rect x="5" y="9" width="38" height="25" rx="3" />
          <path d="M18 41h12M24 34v7" />
        </svg>
      );
    case "appliances":
      return (
        <svg {...common} aria-hidden="true">
          <rect x="12" y="4" width="24" height="40" rx="4" />
          <path d="M12 19h24M18 11h6M18 26h6M18 33h6" />
        </svg>
      );
    case "motorbike":
      return (
        <svg {...common} aria-hidden="true">
          <circle cx="12" cy="33" r="7" />
          <circle cx="36" cy="33" r="7" />
          <path d="M12 33h8l6-13h5M19 20h9M26 33h3l4-8M12 26h6" />
        </svg>
      );
    case "furniture":
      return (
        <svg {...common} aria-hidden="true">
          <path d="M9 30v-7a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v7" />
          <rect x="5" y="28" width="38" height="9" rx="3" />
          <path d="M10 37v6M38 37v6" />
        </svg>
      );
  }
}
