import type { SocialLinks as Socials } from "@/types";

/*
 * Social profile links from site settings. lucide-react no longer ships brand icons,
 * so each platform carries its own small 24x24 glyph. Platforms without a URL are skipped.
 */

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const PLATFORMS: { key: keyof Socials; label: string; glyph: React.ReactNode }[] = [
  {
    key: "x",
    label: "X",
    glyph: (
      <path
        fill="currentColor"
        d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
      />
    ),
  },
  {
    key: "instagram",
    label: "Instagram",
    glyph: (
      <g {...STROKE}>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </g>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    glyph: <path {...STROKE} d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    key: "youtube",
    label: "YouTube",
    glyph: (
      <g {...STROKE}>
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </g>
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    glyph: (
      <g {...STROKE}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </g>
    ),
  },
];

export function SocialLinks({ socials, className }: { socials: Socials; className?: string }) {
  const links = PLATFORMS.filter((p) => socials[p.key]?.trim());
  if (links.length === 0) return null;

  return (
    <ul className={className ?? "flex items-center gap-2"}>
      {links.map((p) => (
        <li key={p.key}>
          <a
            href={socials[p.key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={p.label}
            title={p.label}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-primary-500 hover:text-white"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5">
              {p.glyph}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
