import type { ScheduledPost } from "@/data/scheduled-posts";
import { isRewrite } from "@/lib/posts";
import { formatPostDate } from "@/lib/postDates";
import { SITE_URL } from "@/lib/seo";

const AGENCY_EMAIL = "admin@thedreamsagency.com";

function esc(v: string) {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Everything comes from the post itself, never from the clock, so sending the
 *  same post twice produces the same email and Resend drops the repeat. */
export function buildBlogEmail(entry: ScheduledPost) {
  const { title, slug } = entry.post;
  const rewrite = isRewrite(entry);
  const url = `${SITE_URL}/${slug}/`;
  const date = formatPostDate(entry.publishAt);
  const heading = rewrite ? "Blog rewrite published" : "New blog published";
  const intro = rewrite
    ? "This is a rewrite of a post that was already on frontrangedetailstudio.com. The link is the same, and the post is back at the top of the blog:"
    : "A new blog post was just published on frontrangedetailstudio.com:";

  return {
    subject: `${heading}: ${title}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222">
<h2 style="color:#0097A7;margin-bottom:4px">${heading}</h2>
<p style="color:#555;margin-top:0">${date}</p>
<p>${intro}</p>
<p><a href="${url}" style="color:#0097A7;font-weight:600">${esc(title)}</a><br><span style="color:#555">${url}</span></p>
<p style="color:#666;font-size:12px">Sent automatically by the Front Range Detail Studio website when a scheduled post goes live.</p></div>`,
    text: `${heading} (${date})\n\n${intro}\n\n${title}\n${url}`,
  };
}

/** BLOG_EMAIL sends blog notices somewhere other than quote requests. Without
 *  it they go where the quote form goes. Keep the address in the hosting
 *  settings, not here: this repo is public. */
function recipients() {
  const client = (
    process.env.BLOG_EMAIL ||
    process.env.QUOTE_EMAIL ||
    "info@frontrangedetailstudio.com"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return [...new Set([...client, AGENCY_EMAIL])];
}

export async function sendBlogEmail(entry: ScheduledPost) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Resend ignores a repeat of the same key for 24 hours.
      "Idempotency-Key": `blog-${entry.post.slug}-${entry.publishAt}`,
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || "Front Range Detail Studio <quotes@frontrangedetailstudio.com>",
      to: recipients(),
      ...buildBlogEmail(entry),
    }),
  });
  if (!res.ok) throw new Error(`Resend HTTP ${res.status}: ${await res.text().catch(() => "")}`);
}
