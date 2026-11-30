import { PROGRAM } from "./program";

export const COMPANY_NAME = "NexSal";
export const SITE_COUNTRY = "Sierra Leone";
export const SITE_COUNTRY_CODE = "SL";
export const SITE_LOCALE = "en_SL";

function normalizeSiteUrl(value: string | undefined): string {
  const trimmed = value?.trim();

  if (!trimmed) {
    return "http://localhost:3000";
  }

  return trimmed.replace(/\/+$/, "");
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const SITE_URL_WITH_SLASH = `${SITE_URL}/`;
export const REGISTRATION_URL = `${SITE_URL_WITH_SLASH}#register`;

export const SEO_TITLE = `${COMPANY_NAME} | Program to Master Fullstack Web Development in ${SITE_COUNTRY} | Register Now`;

export const SEO_DESCRIPTION =
  `${COMPANY_NAME} program to master fullstack web development in Sierra Leone. Learn HTML, CSS, JavaScript, React, Node.js and Databases step by step. Only 20 slots at LE 1000. Register now or call 033285333 for more information.`;

export const SEO_KEYWORDS = [
  "Program to master fullstack web development in Sierra Leone",
  "program to master fullstack web development in sierr leone",
  "fwd",
  "fwd program",
  COMPANY_NAME,
  `${COMPANY_NAME} programs`,
  `${COMPANY_NAME} fullstack web development`,
  `${COMPANY_NAME} web development training Sierra Leone`,
  "fullstack web development program Sierra Leone",
  "learn fullstack web development in Sierra Leone",
  "web development training Sierra Leone",
  "HTML CSS JavaScript React Node.js databases course",
  "frontend and backend development course",
  "coding bootcamp Sierra Leone",
  `${PROGRAM.name} registration`,
  PROGRAM.contactPhone,
];
