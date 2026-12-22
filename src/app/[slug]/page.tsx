import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogPostingSchema, BreadcrumbSchema, FAQSchema } from "@/components/JsonLd";
import { getPost, getPosts } from "@/lib/posts";
import { authorPath, type Author } from "@/data/authors";
import { cardDate, formatPostDate } from "@/lib/postDates";

const BASE = "https://frontrangedetailstudio.com";

/* Safety net: a scheduled post appears within the hour even if the daily job
   that refreshes these pages doesn't run. */
export const revalidate = 3600;

export async function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `${BASE}/${post.slug}/`;

  return pageMetadata({
    absoluteTitle: post.metaTitle,
    description: post.excerpt,
    path: `/${post.slug}/`,
    image: post.cardImage || post.heroImage,
    imageAlt: post.title,
    type: "article",
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
  });
}

function Byline({ label, person }: { label: string; person: Author }) {
  return (
    <span>
      {label}{" "}
      <Link
        href={authorPath(person)}
        style={{ color: "#00BCD4", textDecoration: "none", fontWeight: 600 }}
      >
        {person.name}
      </Link>
      , {person.role}
    </span>
  );
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    notFound();
  }

  const url = `${BASE}/${post.slug}/`;
  const morePosts = getPosts().filter((p) => p.slug !== post.slug);

  return (
    <div style={{ background: "#000", fontFamily: "'Manrope', sans-serif" }}>
      <BlogPostingSchema
        url={url}
        headline={post.title}
        description={post.excerpt}
        datePublished={post.datePublished}
        dateModified={post.dateModified}
        author={post.author}
        reviewer={post.reviewer}
        articleSection={post.categories.join(", ")}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: post.title, url: `/${post.slug}` },
        ]}
      />

      {post.faqs && <FAQSchema faqs={post.faqs} />}

      {/* Hero Image */}
      <section
        style={{
          position: "relative",
          aspectRatio: "2/1",
          maxHeight: 500,
          width: "100%",
          overflow: "hidden",
          marginTop: -82,
        }}
      >
        <Image
          src={post.heroImage}
          alt={post.heroImageAlt}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, #000 0%, rgba(0,0,0,0.2) 40%, transparent 65%)",
          }}
        />
      </section>

      {/* Article */}
      <section style={{ background: "#000", padding: "clamp(40px, 5vw, 64px) 0" }}>
        <div style={{ maxWidth: 840, margin: "0 auto", padding: "0 clamp(20px, 5vw, 56px)" }}>
          <article>
            {/* Categories */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {post.categories.map((cat) => (
                <span
                  key={cat}
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#00BCD4",
                    background: "rgba(0,188,212,0.1)",
                    padding: "4px 10px",
                    borderRadius: 4,
                  }}
                >
                  {cat}
                </span>
              ))}
            </div>

            <h1
              style={{
                margin: "0 0 16px",
                fontFamily: "'Archivo', sans-serif",
                fontWeight: 800,
                fontSize: "clamp(1.8rem, 3vw, 2.6rem)",
                lineHeight: 1.08,
              }}
            >
              {post.title}
            </h1>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginBottom: 40,
                fontFamily: "'Inter', sans-serif",
                fontSize: 13,
                lineHeight: 1.5,
                color: "rgba(255,255,255,0.6)",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", columnGap: 24, rowGap: 8 }}>
                <Byline label="Written by" person={post.author} />
                <Byline label="Reviewed by" person={post.reviewer} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", columnGap: 24, rowGap: 8 }}>
                <span>
                  Published{" "}
                  <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
                </span>
                <span>
                  Last updated{" "}
                  <time dateTime={post.dateModified}>{formatPostDate(post.dateModified)}</time>
                </span>
              </div>
            </div>

            {/* Content */}
            <div
              style={{
                fontFamily: "'Manrope', sans-serif",
                fontWeight: 300,
                fontSize: 16,
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.7)",
              }}
            >
              <style>{`
                .blog-content h2 {
                  font-family: 'Archivo', sans-serif;
                  font-weight: 700;
                  text-transform: uppercase;
                  font-size: clamp(1.3rem, 2vw, 1.6rem);
                  color: #fff;
                  margin: 40px 0 16px;
                }
                .blog-content h3 {
                  font-family: 'Archivo', sans-serif;
                  font-weight: 700;
                  font-size: clamp(1.1rem, 1.6vw, 1.25rem);
                  line-height: 1.3;
                  color: #fff;
                  margin: 32px 0 12px;
                }
                .blog-content p {
                  margin: 0 0 24px;
                }
                .blog-content ul {
                  margin: 0 0 24px;
                  padding-left: 24px;
                  list-style-type: disc;
                }
                .blog-content li {
                  margin-bottom: 8px;
                  line-height: 1.7;
                }
                .blog-content a {
                  color: #00BCD4;
                  text-decoration: none;
                }
                .blog-content .table-scroll {
                  margin: 0 0 24px;
                  overflow-x: auto;
                }
                .blog-content table {
                  width: 100%;
                  min-width: 520px;
                  border-collapse: collapse;
                  font-size: 15px;
                  line-height: 1.5;
                }
                .blog-content th, .blog-content td {
                  padding: 12px 14px;
                  border: 1px solid rgba(255,255,255,0.12);
                  text-align: left;
                  vertical-align: top;
                }
                .blog-content th {
                  font-weight: 700;
                  color: #fff;
                  background: rgba(0,188,212,0.12);
                }
                .blog-content strong {
                  font-weight: 700;
                  color: #fff;
                }
                .blog-content figure {
                  margin: 32px 0;
                }
                .blog-content img {
                  border-radius: 10px !important;
                  box-shadow: 0 16px 40px rgba(0,0,0,0.4);
                }
                .blog-content figcaption {
                  margin-top: 10px;
                  font-family: 'Inter', sans-serif;
                  font-size: 13px;
                  line-height: 1.5;
                  color: rgba(255,255,255,0.45);
                }
                .more-post-card {
                  transition: transform .3s ease, box-shadow .3s ease, border-color .3s ease;
                }
                .more-post-card:hover {
                  transform: translateY(-3px);
                  box-shadow: 0 20px 48px rgba(0,0,0,0.5);
                  border-color: rgba(0,188,212,0.35);
                }
                .more-post-card-img {
                  transition: transform .6s cubic-bezier(.2,.7,.2,1);
                }
                .more-post-card:hover .more-post-card-img {
                  transform: scale(1.06);
                }
              `}</style>
              <div className="blog-content">
                {post.content}
              </div>
            </div>

            {/* Tags */}
            <div
              style={{
                marginTop: 48,
                paddingTop: 24,
                borderTop: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <p
                style={{
                  margin: "0 0 8px",
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 12,
                  color: "rgba(255,255,255,0.4)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                Tags:
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 12,
                      color: "rgba(255,255,255,0.6)",
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      padding: "6px 14px",
                      borderRadius: 20,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* More posts */}
            {morePosts.length > 0 && (
              <div
                style={{
                  marginTop: 48,
                  paddingTop: 24,
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <h2
                  style={{
                    margin: "0 0 16px",
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.6)",
                  }}
                >
                  More Posts
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {morePosts.map((mp) => (
                    <Link
                      key={mp.slug}
                      href={`/${mp.slug}`}
                      className="more-post-card"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "120px 1fr",
                        alignItems: "stretch",
                        background: "#1a1a1a",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: 10,
                        overflow: "hidden",
                        textDecoration: "none",
                        color: "#fff",
                        boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
                      }}
                    >
                      <div style={{ position: "relative", overflow: "hidden" }}>
                        <Image
                          src={mp.cardImage}
                          alt={mp.cardImageAlt}
                          fill
                          sizes="120px"
                          className="more-post-card-img"
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, padding: "16px 20px" }}>
                        <span
                          style={{
                            fontFamily: "'Archivo', sans-serif",
                            fontWeight: 700,
                            fontSize: "1.05rem",
                            lineHeight: 1.25,
                            color: "#fff",
                          }}
                        >
                          {mp.title}
                        </span>
                        <time
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: 13,
                            color: "rgba(255,255,255,0.4)",
                          }}
                        >
                          {cardDate(mp)}
                        </time>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* About */}
            <div
              style={{
                marginTop: 48,
                padding: "clamp(24px, 3vw, 32px)",
                background: "rgba(0,188,212,0.05)",
                border: "1px solid rgba(0,188,212,0.18)",
                borderRadius: 12,
              }}
            >
              <h2
                style={{
                  margin: "0 0 16px",
                  fontFamily: "'Archivo', sans-serif",
                  fontWeight: 700,
                  fontSize: "clamp(1.3rem, 2vw, 1.6rem)",
                  color: "#fff",
                }}
              >
                About Front Range Detail Studio
              </h2>
              <p style={{ margin: 0, fontWeight: 300, fontSize: 16, lineHeight: 1.7, color: "rgba(255,255,255,0.7)" }}>
                <Link href="/" style={{ color: "#00BCD4", textDecoration: "none", fontWeight: 600 }}>
                  Front Range Detail Studio
                </Link>{" "}
                is Colorado&apos;s trusted destination for premium automotive
                protection and enhancement. Located in Englewood, we
                specialize in{" "}
                <Link href="/auto-detailing" style={{ color: "#00BCD4", textDecoration: "none" }}>
                  high-end detailing
                </Link>
                ,{" "}
                <Link href="/paint-protection-film-ppf" style={{ color: "#00BCD4", textDecoration: "none" }}>
                  paint protection film installation
                </Link>{" "}
                using SunTek Ultra,{" "}
                <Link href="/ceramic-coating" style={{ color: "#00BCD4", textDecoration: "none" }}>
                  advanced ceramic coatings
                </Link>
                , and precision window tinting with SunTek Evolve. Our
                mission is to preserve the beauty and value of every vehicle
                that enters our studio &mdash; from new luxury cars to
                exotic and performance models. Serving clients across the
                Front Range and Denver area, we combine expertise, passion,
                and meticulous craftsmanship in every project.
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
