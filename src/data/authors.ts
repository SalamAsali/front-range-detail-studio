/**
 * People named on the site. This is the only place a name, role or bio page
 * address is written: bylines, the bio page, its URL, the sitemap and the
 * schema all read from here.
 *
 * Changing `slug` changes the bio page's address, so once the page is live a
 * rename also needs a 301 from the old address in next.config.ts.
 */
export interface Author {
  slug: string;
  name: string;
  /** Used where the full name would be repeated, e.g. "Articles by Samer". */
  firstName: string;
  role: string;
  /** Shown in place of a photo until `photo` is set. */
  initials: string;
  photo?: string;
  metaDescription: string;
  bio: string[];
  credentials: string[];
}

export const samer: Author = {
  slug: "samer-kassir",
  name: "Samer Kassir",
  firstName: "Samer",
  role: "Owner",
  initials: "SK",
  metaDescription:
    "Samer Kassir owns Front Range Detail Studio, a paint protection film, ceramic coating, window tint and vinyl wrap studio in Englewood, CO near Denver.",
  /* The experience and certification lines describe the studio, because that
     is what the site states. Don't turn them into personal claims without the
     client confirming them. */
  bio: [
    "Samer Kassir owns Front Range Detail Studio, a paint protection film, ceramic coating, window tint and vinyl wrap studio in Englewood, Colorado.",
    "The studio has over 15 years of experience in the automotive detailing industry, working on cars, trucks, semi trucks, SUVs, RVs and boats. Installs are done in a climate-controlled studio, by appointment only.",
  ],
  credentials: [
    "Over 15 years in the automotive detailing industry",
    "Certified SunTek installer",
    "Authorized System X ceramic coating installer",
  ],
};

export const authors: Author[] = [samer];

export function authorPath(author: Author) {
  return `/about/${author.slug}/`;
}
