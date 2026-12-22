import type { BlogPost } from "@/data/blog-posts";

/* Fixed to the studio's time zone so the build server's clock can't shift a
   late-evening post to the next day. */
const formatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "America/Denver",
});

export function formatPostDate(iso: string) {
  return formatter.format(new Date(iso));
}

/** Date line for blog cards: the publish date, or "Updated ..." once a post
 *  has been revised on a later day. */
export function cardDate(post: BlogPost) {
  const published = formatPostDate(post.datePublished);
  const updated = formatPostDate(post.dateModified);
  return updated === published ? published : `Updated ${updated}`;
}
