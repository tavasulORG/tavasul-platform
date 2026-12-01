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
  const { t } = useLanguage();
  const { about } = useContent();
  const partners = about.partners.items.filter((partner) => partner.logo?.trim());

  if (partners.length === 0) return null;

  // One half of the track; the second half repeats it, so sliding by half a track loops without a jump.
  const half = Array.from({ length: Math.ceil(MIN_LOGOS / partners.length) }, () => partners).flat();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-slate-900 font-brand">{t("aboutPartnersTitle")}</h2>

      {/* Left to right in every language: a moving strip of logos has no reading direction.
          Hovering pauses it; with reduced motion it stands still and scrolls by hand (app/globals.css). */}
      <div
        dir="ltr"
        className="partners-strip overflow-hidden rounded-3xl border border-slate-200/80 bg-white py-8 shadow-sm motion-reduce:overflow-x-auto"
      >
        <ul
          className="animate-partners flex w-max items-center"
          style={{ animationDuration: `${half.length * SECONDS_PER_LOGO}s` }}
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
                className="h-14 w-auto max-w-[180px] object-contain sm:h-16 sm:max-w-[220px]"
              />
            );
            return (
              // The space between logos is padding, not a gap: both halves of the track then have the same width.
              <li key={i} aria-hidden={repeat || undefined} className="shrink-0 pr-12 sm:pr-16">
                {partner.website ? (
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={repeat ? -1 : undefined}
                    className="block transition-opacity hover:opacity-80"
                  >
                    {logo}
                  </a>
                ) : (
                  logo
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
