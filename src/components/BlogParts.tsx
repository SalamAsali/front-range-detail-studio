import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

/* Building blocks for blog post bodies in src/data/scheduled. */

export function A({ href, children }: { href: string; children: ReactNode }) {
  const style = { color: "#00BCD4", textDecoration: "none" };
  return href.startsWith("/") ? (
    <Link href={href} style={style}>{children}</Link>
  ) : (
    <a href={href} style={style}>{children}</a>
  );
}

export function Photo({ src, alt, caption = alt }: { src: string; alt: string; caption?: string }) {
  return (
    <figure>
      <Image src={src} alt={alt} width={1024} height={576} style={{ width: "100%", height: "auto" }} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
