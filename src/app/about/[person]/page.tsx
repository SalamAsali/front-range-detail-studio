import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbSchema, ProfilePageSchema } from "@/components/JsonLd";
import { authorPath, authors } from "@/data/authors";
import { getPosts } from "@/lib/posts";
import { cardDate } from "@/lib/postDates";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ person: string }> };

/* Safety net: a scheduled post appears within the hour even if the daily job
   that refreshes these pages doesn't run. */
export const revalidate = 3600;

export const dynamicParams = false;

export function generateStaticParams() {
  return authors.map((a) => ({ person: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { person } = await params;
  const author = authors.find((a) => a.slug === person);
  if (!author) return {};

  return pageMetadata({
    title: `${author.name}, ${author.role}`,
    description: author.metaDescription,
    path: authorPath(author),
    image: "/images/og/og-about.jpg",
  });
}

const h2Style: React.CSSProperties = {
  margin: "0 0 18px",
  fontFamily: "'Archivo', sans-serif",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "-0.3px",
  fontSize: "clamp(1.3rem, 2vw, 1.6rem)",
  lineHeight: 1.12,
};

export default async function AuthorPage({ params }: Props) {
  const { person } = await params;
  const author = authors.find((a) => a.slug === person);
  if (!author) notFound();

  const posts = getPosts().filter((p) => p.author.slug === author.slug);

  return (
    <div style={{ background: "#000", fontFamily: "'Manrope', sans-serif" }}>
      <ProfilePageSchema author={author} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
          { name: author.name, url: authorPath(author) },
        ]}
      />

      {/* Header */}
      <section style={{ padding: "clamp(108px, 11vw, 138px) 0 clamp(40px, 5vw, 64px)" }}>
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: "0 clamp(20px, 5vw, 56px)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "clamp(24px, 4vw, 44px)",
          }}
        >
          <div
            style={{
              position: "relative",
              flex: "none",
              width: "clamp(112px, 18vw, 168px)",
              aspectRatio: "1",
              borderRadius: "50%",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#0d0d0d",
              border: "2px solid #00BCD4",
            }}
          >
            {author.photo ? (
              <Image src={author.photo} alt={author.name} fill priority sizes="168px" style={{ objectFit: "cover" }} />
            ) : (
              <span
                aria-hidden="true"
                style={{
                  fontFamily: "'Archivo', sans-serif",
                  fontWeight: 800,
                  fontSize: "clamp(2.2rem, 5vw, 3.4rem)",
                  color: "#00BCD4",
                }}
              >
                {author.initials}
              </span>
            )}
          </div>
          <div style={{ flex: "1 1 280px" }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "'Archivo', sans-serif",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "-0.5px",
                fontSize: "clamp(2.2rem, 5vw, 3.8rem)",
                lineHeight: 1,
              }}
            >
              {author.name}
            </h1>
            <p style={{ margin: "14px 0 0", fontSize: "1.05rem", color: "rgba(255,255,255,0.7)" }}>
              {author.role},{" "}
              <Link href="/about/" style={{ color: "#00BCD4", textDecoration: "none" }}>
                Front Range Detail Studio
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Bio */}
      <section style={{ background: "#0d0d0d", padding: "clamp(48px, 6vw, 80px) 0" }}>
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: "0 clamp(20px, 5vw, 56px)",
            display: "flex",
            flexDirection: "column",
            gap: 44,
          }}
        >
          {author.story.map((section) => (
            <div key={section.heading}>
              <h2 style={h2Style}>{section.heading}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {section.paragraphs.map((p) => (
                  <p
                    key={p}
                    style={{
                      margin: 0,
                      fontWeight: 300,
                      fontSize: "clamp(1rem, 1.3vw, 1.12rem)",
                      lineHeight: 1.7,
                      color: "rgba(255,255,255,0.82)",
                    }}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h2 style={h2Style}>At the Studio</h2>
            <ul style={{ margin: 0, paddingLeft: 20, listStyleType: "disc", lineHeight: 1.7, color: "rgba(255,255,255,0.82)" }}>
              {author.credentials.map((c) => (
                <li key={c} style={{ marginBottom: 6 }}>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {posts.length > 0 && (
            <div>
              <h2 style={h2Style}>Articles by {author.firstName}</h2>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {posts.map((post) => (
                  <li key={post.slug} style={{ padding: "16px 0", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                    <Link href={`/${post.slug}/`} style={{ color: "#fff", textDecoration: "none", fontWeight: 600, lineHeight: 1.45 }}>
                      {post.title}
                    </Link>
                    <p style={{ margin: "6px 0 0", fontFamily: "'Inter', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
                      {cardDate(post)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20 }}>
            <Link
              href="/free-quote/"
              style={{
                fontFamily: "'Michroma', sans-serif",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: 13,
                color: "#0d0d0d",
                background: "#00BCD4",
                borderRadius: "3.125rem",
                padding: "16px 30px",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Get A Free Quote
            </Link>
            <a
              href="tel:+13035208023"
              style={{
                fontFamily: "'Michroma', sans-serif",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                fontSize: 13,
                color: "#00BCD4",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Call (303) 520-8023
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
