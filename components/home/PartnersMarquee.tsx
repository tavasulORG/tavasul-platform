"use client";

import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { assetUrl } from "@/lib/assets";

/* ----------------------------------------------------------------------------
 * "Our partners" at the foot of the home page: the logos of the partners move past
 * in an endless strip. A partner appears here once it has a logo (admin: About >
 * الشركاء); with no logo at all the section is not rendered.
 * ------------------------------------------------------------------------- */

/** The strip is at least this many logos long, so a few partners still fill a wide screen. */
const MIN_LOGOS = 12;
/** Seconds each logo takes to cross its own width's share of the track. */
const SECONDS_PER_LOGO = 4;

export function PartnersMarquee() {
  const { t, dir } = useLanguage();
  const { about } = useContent();
  const partners = about.partners.items.filter((partner) => partner.logo?.trim());

  if (partners.length === 0) return null;

  // One half of the track; the second half repeats it, so sliding by half a track loops without a jump.
  const half = Array.from({ length: Math.ceil(MIN_LOGOS / partners.length) }, () => partners).flat();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-brand">{t("homePartnersTitle")}</h2>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{t("homePartnersSubtitle")}</p>
      </div>

      {/* The track is laid out left to right in every language and runs the other way in Arabic,
          so the logos enter from the side the reader starts on. Hovering or focusing a logo pauses
          it; with reduced motion it stands still and scrolls by hand (app/globals.css). */}
      <div
        dir="ltr"
        className="partners-strip overflow-hidden rounded-3xl border border-slate-200/80 bg-white py-8 sm:py-10 motion-reduce:overflow-x-auto"
      >
        <ul
          className="animate-partners flex w-max items-center"
          style={{
            animationDuration: `${half.length * SECONDS_PER_LOGO}s`,
            animationDirection: dir === "rtl" ? "reverse" : "normal",
          }}
        >
          {[...half, ...half].map((partner, i) => {
            // Only the first run of logos is announced; the repeats are decoration.
            const repeat = i >= partners.length;
            const logo = (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={assetUrl(partner.logo)}
                alt={repeat ? "" : partner.name}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain"
              />
            );
            return (
              // Every logo gets the same box and keeps its own proportions inside it; every item
              // has the same width, so both halves of the track match and the loop does not jump.
              <li key={i} aria-hidden={repeat || undefined} className="shrink-0 px-5 sm:px-7">
                {partner.website ? (
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={repeat ? -1 : undefined}
                    className="flex h-16 w-36 items-center justify-center transition-opacity hover:opacity-80 sm:h-20 sm:w-44"
                  >
                    {logo}
                  </a>
                ) : (
                  <div className="flex h-16 w-36 items-center justify-center sm:h-20 sm:w-44">{logo}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
