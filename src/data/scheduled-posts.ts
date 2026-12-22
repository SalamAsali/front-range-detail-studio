import type { BlogPost } from "./blog-posts";
import { corvette } from "./scheduled/corvette";
import { dodgeRam } from "./scheduled/dodge-ram";

/**
 * Posts waiting for their day. Nothing here shows on the live site until BOTH
 * `approved` is true and `publishAt` has passed; then it goes up by itself.
 *
 * A post whose slug already exists in blog-posts.tsx is a rewrite: it replaces
 * the live version at the same address, keeps the original publish date, gets
 * publishAt as its "Last updated" date, and moves to the top of the blog.
 *
 * Link to another scheduled post with <PostLink>, never <Link>, so the link
 * only appears once that post is up.
 *
 * Times are UTC. 13:00 UTC is 8 AM in Toronto and 6 AM in Denver in winter.
 * The job in vercel.json runs a few minutes later to refresh the pages and
 * send the email, so keep publishAt at 13:00.
 */
export interface ScheduledPost {
  publishAt: string;
  approved: boolean;
  post: Omit<BlogPost, "datePublished" | "dateModified">;
}

export const scheduledPosts: ScheduledPost[] = [
  // Evening of Dec 21 in Denver and Toronto.
  { publishAt: "2026-12-22T03:00:00Z", approved: false, post: dodgeRam },
  { publishAt: "2026-12-25T13:00:00Z", approved: false, post: corvette },
];
