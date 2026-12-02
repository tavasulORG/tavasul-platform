import type { Language, LocalizedString } from "@/types";

/**
 * Notes on the association's own field photos (public/images/field), keyed by their path:
 * what each one shows, as alt text in every language, and where its subject stands, as the
 * object-position to use when a frame crops it. A photo chosen in the admin that is not listed
 * here keeps the alt text the caller gives and a centred crop.
 */
interface FieldPhoto {
  alt: LocalizedString;
  /** CSS object-position; the default is the centre. */
  position?: string;
}

const FIELD_PHOTOS: Record<string, FieldPhoto> = {
  // Education sector cover. The sectors page shows it in a tall 4:5 frame: 58% keeps the student
  // in the middle with the probe, the phone and the laptop screen beside him.
  "/images/field/vocational-training.jpg": {
    alt: {
      ar: "طالب يرتدي نظارات واقية يفحص هاتفًا محمولًا بمجس قياس في ورشة للتدريب المهني على صيانة الإلكترونيات",
      tr: "Elektronik onarım atölyesinde koruyucu gözlük takan bir öğrenci, bir ölçüm probuyla cep telefonunu inceliyor",
      en: "A student in safety glasses tests a mobile phone with a probe in an electronics repair training workshop",
    },
    position: "58% 50%",
  },
};

/** The photo's own description in this language, else the fallback (usually the section title). */
export function fieldPhotoAlt(src: string, language: Language, fallback: string): string {
  return FIELD_PHOTOS[src]?.alt[language] ?? fallback;
}

/** The object-position for this photo, or undefined for a centred crop. */
export function fieldPhotoPosition(src: string): string | undefined {
  return FIELD_PHOTOS[src]?.position;
}
