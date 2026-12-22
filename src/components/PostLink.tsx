import type { ReactNode } from "react";
import { A } from "@/components/BlogParts";
import { getPost } from "@/lib/posts";

/**
 * Link to a blog post that may not be up yet. Until it is, this shows plain
 * text. When the sentence only exists to point at that post, put the rest of
 * it in `before` and `after`: then the whole sentence waits for the post.
 */
export function PostLink({
  slug,
  before,
  after,
  children,
}: {
  slug: string;
  before?: string;
  after?: string;
  children: ReactNode;
}) {
  const isUp = Boolean(getPost(slug));
  const isWholeSentence = before !== undefined;
  if (!isUp) return isWholeSentence ? null : <>{children}</>;
  return (
    <>
      {before}
      <A href={`/${slug}`}>{children}</A>
      {after}
    </>
  );
}
