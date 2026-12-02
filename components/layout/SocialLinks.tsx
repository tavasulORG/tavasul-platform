"use client";

import type { ComponentType, SVGProps } from "react";
import clsx from "clsx";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import type { SocialLinks as SocialLinkValues } from "@/types";

/* ----------------------------------------------------------------------------
 * The association's social accounts. The links are typed in the admin (Settings >
 * Contact details); a platform with no link is not shown, so no icon ever points nowhere.
 * Lucide has no brand logos, hence the small inline SVGs (Facebook, Instagram, X, Threads, YouTube, Telegram, TikTok, LinkedIn).
 * ------------------------------------------------------------------------- */

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

const FacebookIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
  </Svg>
);

const InstagramIcon = (props: IconProps) => (
  <Svg {...props}>
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Z"
    />
    <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="17.3" cy="6.7" r="1.25" />
  </Svg>
);

const XIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </Svg>
);

const ThreadsIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
  </Svg>
);

const YoutubeIcon = (props: IconProps) => (
  <Svg {...props}>
    <path
      fillRule="evenodd"
      d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"
    />
  </Svg>
);

const LinkedinIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
  </Svg>
);

const TelegramIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </Svg>
);

const TiktokIcon = (props: IconProps) => (
  <Svg {...props}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </Svg>
);

export type SocialKey = keyof SocialLinkValues;

interface Platform {
  key: SocialKey;
  label: string;
  Icon: ComponentType<IconProps>;
  /** Prefix used when only an account name is typed (e.g. "tavasul_ykd" or "@tavasul_ykd"). */
  base: string;
}

export const SOCIAL_PLATFORMS: Platform[] = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon, base: "https://facebook.com/" },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon, base: "https://instagram.com/" },
  { key: "x", label: "X", Icon: XIcon, base: "https://x.com/" },
  { key: "threads", label: "Threads", Icon: ThreadsIcon, base: "https://threads.com/@" },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon, base: "https://youtube.com/@" },
  { key: "telegram", label: "Telegram", Icon: TelegramIcon, base: "https://t.me/" },
  { key: "tiktok", label: "TikTok", Icon: TiktokIcon, base: "https://tiktok.com/@" },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon, base: "https://linkedin.com/company/" },
];

/** A full link is kept; "facebook.com/x" gets https://; a bare account name or "@name" gets the platform's address. */
export function socialHref(platform: Platform, raw: string | undefined): string {
  const value = (raw ?? "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (/^www\./i.test(value) || /^[\w-]+(\.[\w-]+)+\//.test(value)) return `https://${value}`;
  return `${platform.base}${value.replace(/^@/, "")}`;
}

const STYLES = {
  /** White icons on the cyan top bar. */
  bar: "h-7 w-7 text-white/85 hover:bg-white/15 hover:text-white",
  /** Outlined circles on the dark footer. */
  footer: "h-9 w-9 border border-white/15 bg-white/5 text-slate-300 hover:border-primary-500 hover:bg-primary-500 hover:text-white",
  /** Soft cyan circles on the dark contact section. */
  panel: "h-11 w-11 bg-primary-500/15 text-primary-300 hover:bg-primary-500 hover:text-white",
} as const;

interface SocialLinksProps {
  variant?: keyof typeof STYLES;
  className?: string;
}

/** Row of round icons, one per social account that has a link. Renders nothing while none is set. */
export function SocialLinks({ variant = "footer", className }: SocialLinksProps) {
  const { settings } = useContent();
  const { t } = useLanguage();

  const items = SOCIAL_PLATFORMS.map((platform) => ({ platform, href: socialHref(platform, settings.socials?.[platform.key]) })).filter(
    (item) => item.href
  );
  if (items.length === 0) return null;

  return (
    <ul className={clsx("flex flex-wrap items-center gap-2", className)} aria-label={t("socialFollowUs")}>
      {items.map(({ platform: { key, label, Icon }, href }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={clsx("inline-flex items-center justify-center rounded-full transition-colors", STYLES[variant])}
          >
            <Icon className={variant === "bar" ? "h-3.5 w-3.5" : variant === "footer" ? "h-4 w-4" : "h-5 w-5"} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** True when at least one account has a link, so a surrounding heading can be left out otherwise. */
export function useHasSocials(): boolean {
  const { settings } = useContent();
  return SOCIAL_PLATFORMS.some((platform) => socialHref(platform, settings.socials?.[platform.key]));
}
