import { PROGRAM, formatFee } from "@/lib/config/program";
import {
  COMPANY_NAME,
  REGISTRATION_URL,
  SEO_DESCRIPTION,
  SITE_COUNTRY,
  SITE_COUNTRY_CODE,
  SITE_URL,
} from "@/lib/config/site";

export function buildCourseSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: PROGRAM.name,
    description: SEO_DESCRIPTION,
    url: SITE_URL,
    inLanguage: "en",
    provider: {
      "@type": "Organization",
      name: COMPANY_NAME,
      alternateName: `${PROGRAM.name} Program`,
      telephone: PROGRAM.contactPhone,
      address: {
        "@type": "PostalAddress",
        addressLocality: SITE_COUNTRY,
        addressCountry: SITE_COUNTRY_CODE,
      },
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: "Self-paced roadmap",
    },
    offers: {
      "@type": "Offer",
      category: "Education",
      price: String(PROGRAM.fee.amount),
      priceCurrency: "SLE",
      description: `Program fee: ${formatFee()}. Limited to ${PROGRAM.capacity} slots.`,
      url: REGISTRATION_URL,
      availability: "https://schema.org/LimitedAvailability",
    },
  };
}
