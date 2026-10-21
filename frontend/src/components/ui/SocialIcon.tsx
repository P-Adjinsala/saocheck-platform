import type { ReactNode } from "react";
import type { SocialPlatform } from "../../data/contactInfo";

// Icônes de réseaux sociaux en SVG (style contour), sans dépendance externe.
const paths: Record<SocialPlatform, ReactNode> = {
  facebook: <path d="M14 8h2.5V5H14c-2 0-3.5 1.6-3.5 3.6V11H8v3h2.5v7h3v-7H16l.5-3h-3V9c0-.6.4-1 1-1Z" />,
  x: (
    <>
      <path d="M4.5 4h3.7l11.3 16h-3.7L4.5 4Z" />
      <path d="m19 4-6.2 7M5 20l6.2-7" />
    </>
  ),
  linkedin: (
    <>
      <path d="M6.5 10v8M6.5 6.5v.1M10.5 18v-8M10.5 13c0-1.7 1.2-3 3-3s3 1.3 3 3v5" />
    </>
  ),
  youtube: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3.5" />
      <path d="m10.5 9.5 4 2.5-4 2.5v-5Z" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M16.8 7.2v.1" />
    </>
  ),
  tiktok: <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.3 2.3 1.9 3.8 4 4" />,
  whatsapp: <path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12Z" />,
};

export default function SocialIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[platform]}
    </svg>
  );
}
