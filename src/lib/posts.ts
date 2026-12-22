import { blogPosts, type BlogPost } from "@/data/blog-posts";
import { scheduledPosts, type ScheduledPost } from "@/data/scheduled-posts";

/* A Vercel preview shows every scheduled post, approved or not, so the whole
   queue can be read before it goes out. The live site never does. */
const showAll = process.env.VERCEL_ENV === "preview";

export function isRewrite(entry: ScheduledPost) {
  return entry.post.slug in blogPosts;
}

function isUp(entry: ScheduledPost, now: number) {
  return showAll || (entry.approved && Date.parse(entry.publishAt) <= now);
}

function currentPosts(now = Date.now()) {
  const posts: Record<string, BlogPost> = { ...blogPosts };
  for (const entry of scheduledPosts) {
    if (!isUp(entry, now)) continue;
    const { slug } = entry.post;
    posts[slug] = {
      ...entry.post,
      datePublished: blogPosts[slug]?.datePublished ?? entry.publishAt,
      dateModified: entry.publishAt,
    };
  }
  return posts;
}

/** Newest first by last update, so a rewritten post returns to the top. */
export function getPosts(): BlogPost[] {
  return Object.values(currentPosts()).sort(
    (a, b) => Date.parse(b.dateModified) - Date.parse(a.dateModified)
  );
}

export function getPost(slug: string): BlogPost | undefined {
  const posts = currentPosts();
  return Object.hasOwn(posts, slug) ? posts[slug] : undefined;
}

/** Approved posts that went up in the last `hours` hours. */
export function recentlyPublished(hours: number, now = Date.now()) {
  return scheduledPosts.filter((entry) => {
    const at = Date.parse(entry.publishAt);
    return entry.approved && at <= now && at > now - hours * 3_600_000;
  });
}
