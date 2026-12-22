import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { sendBlogEmail } from "@/lib/blogEmail";
import { recentlyPublished } from "@/lib/posts";

export const dynamic = "force-dynamic";

/**
 * Daily job (vercel.json). A scheduled post goes up by itself at its publishAt;
 * this refreshes the pages straight away and sends the "published" email.
 *
 * Safe to call again: it only looks at posts from the last 20 hours, and
 * Resend drops a repeat of the same email for 24. A failed send answers 500 so
 * it shows in the logs, and calling the address again the same day retries it.
 *
 * The path in vercel.json needs its trailing slash: `trailingSlash: true`
 * redirects the bare path, and Vercel's cron does not follow redirects.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const due = recentlyPublished(20);
  if (due.length === 0) return NextResponse.json({ published: [] });

  revalidatePath("/blog");
  revalidatePath("/[slug]", "page");
  revalidatePath("/category/[slug]", "page");
  revalidatePath("/about/[person]", "page");
  revalidatePath("/sitemap.xml");

  const published = due.map((entry) => entry.post.slug);

  // Previews never email the client.
  if (process.env.VERCEL_ENV !== "production") {
    return NextResponse.json({ published, emailed: false });
  }

  const failed: string[] = [];
  const held: string[] = [];
  for (const entry of due) {
    if (entry.holdEmail) {
      held.push(entry.post.slug);
      continue;
    }
    try {
      await sendBlogEmail(entry);
    } catch (err) {
      console.error("[publish-blogs] email failed", entry.post.slug, err);
      failed.push(entry.post.slug);
    }
  }

  console.log("[publish-blogs]", { published, failed, held });
  return NextResponse.json({ published, failed, held }, { status: failed.length ? 500 : 200 });
}
