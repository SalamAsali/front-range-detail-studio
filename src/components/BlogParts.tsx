import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Faq } from "@/data/blog-posts";

/* Building blocks for blog post bodies in src/data/scheduled. */

export function A({ href, children }: { href: string; children: ReactNode }) {
  const style = { color: "#00BCD4", textDecoration: "none" };
  return href.startsWith("/") ? (
    <Link href={href} style={style}>{children}</Link>
  ) : (
    <a href={href} style={style}>{children}</a>
  );
}

export function Photo({
  src,
  alt,
  caption = alt,
  width = 1024,
  height = 576,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  return (
    <figure>
      <Image src={src} alt={alt} width={width} height={height} style={{ width: "100%", height: "auto" }} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Faqs({ faqs }: { faqs: Faq[] }) {
  return (
    <>
      <h2>FAQs</h2>
      {faqs.map(({ q, a, body }) => (
        <section key={q}>
          <h3>{q}</h3>
          {body ?? a.split("\n\n").map((text) => <p key={text}>{text}</p>)}
        </section>
      ))}
    </>
  );
}
