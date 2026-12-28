import { useParams, Link } from "react-router-dom";
import { useEffect } from "react";
import { getBlogPostBySlug, getPublishedPosts } from "../data/blogPosts";
import { renderMarkdown } from "../lib/markdown";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

export default function BlogPost() {
  const { slug } = useParams();
  const post = getBlogPostBySlug(slug);

  useEffect(() => {
    if (post) {
      document.title = `${post.title} | VoiceLift Blog`;
      window.scrollTo(0, 0);

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.name = "description";
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = post.metaDescription || post.excerpt;

      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = `https://voicelift.app/blog/${post.slug}`;

      let ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.content = `${post.title} | VoiceLift Blog`;

      let ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.content = post.metaDescription || post.excerpt;

      const authorPerson = {
        "@type": "Person",
        "@id": "https://anthonysdigital.net/#person",
        name: "Anthony Smith",
        url: "https://anthonysdigital.net/",
      };
      const serialized = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        datePublished: post.date,
        author: authorPerson,
        creator: authorPerson,
        image: post.image,
        mainEntityOfPage: `https://voicelift.app/blog/${post.slug}`,
        publisher: {
          "@type": "Organization",
          name: "VoiceLift",
          logo: { "@type": "ImageObject", url: "https://voicelift.app/logo.svg" },
        },
      });
      const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
      let script = scripts.find((node) => {
        try {
          return JSON.parse(node.textContent)["@type"] === "BlogPosting";
        } catch {
          return false;
        }
      });
      let created = false;
      let original = null;
      if (script) {
        original = script.textContent;
        script.textContent = serialized;
      } else {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.dataset.blogPosting = post.slug;
        script.textContent = serialized;
        document.head.appendChild(script);
        created = true;
      }
      return () => {
        if (created) script.remove();
        else if (original != null) script.textContent = original;
      };
    }
  }, [post]);

  if (!post) {
    return (
      <div className="vl-page" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <SiteHeader />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <h2>Post not found</h2>
            <Link to="/blog" style={{ color: "var(--lime)", marginTop: "20px", display: "inline-block" }}>
              ← Back to blog
            </Link>
          </div>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const publishedPosts = getPublishedPosts();
  const currentIndex = publishedPosts.findIndex((p) => p.slug === slug);
  const nextPost = publishedPosts[currentIndex + 1];
  const prevPost = currentIndex > 0 ? publishedPosts[currentIndex - 1] : null;

  return (
    <div className="vl-page">
      <SiteHeader />
      <div className="grid-overlay" />
      <div style={{ background: "var(--bg)", color: "var(--text)", minHeight: "100vh" }}>
        <style>{`
        .blog-post-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 48px 40px 80px;
        }
        .blog-post-header {
          margin-bottom: 50px;
        }
        .blog-post-category {
          font-size: 12px;
          color: var(--lime);
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 12px;
        }
        .blog-post-title {
          font-family: var(--font-display);
          font-size: clamp(32px, 6vw, 48px);
          font-weight: 600;
          margin-bottom: 20px;
          line-height: 1.2;
        }
        .blog-post-meta {
          display: flex;
          gap: 20px;
          font-size: 14px;
          color: var(--muted);
          flex-wrap: wrap;
        }
        .blog-post-content {
          line-height: 1.8;
          font-size: 16px;
        }
        .blog-post-content h2 {
          font-size: 28px;
          font-weight: 600;
          margin: 50px 0 20px;
          color: var(--text);
        }
        .blog-post-content h3 {
          font-size: 22px;
          font-weight: 600;
          margin: 40px 0 16px;
          color: var(--text);
        }
        .blog-post-content p {
          margin-bottom: 20px;
          color: var(--muted);
        }
        .blog-post-content ul, .blog-post-content ol {
          margin-bottom: 20px;
          padding-left: 24px;
        }
        .blog-post-content li {
          margin-bottom: 12px;
          color: var(--muted);
        }
        .blog-post-content strong {
          color: var(--text);
          font-weight: 600;
        }
        .blog-post-content code {
          background: var(--card);
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 14px;
        }
        .blog-post-content a {
          color: var(--lime);
        }
        .blog-post-content img {
          max-width: 100%;
          height: auto;
          border-radius: 12px;
          margin: 24px 0;
        }
        .blog-post-content blockquote {
          margin: 24px 0;
          padding: 4px 0 4px 16px;
          border-left: 3px solid var(--lime);
        }
        .blog-post-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 24px 0;
          display: block;
          overflow-x: auto;
        }
        .blog-post-content th,
        .blog-post-content td {
          border: 1px solid var(--border);
          padding: 8px 12px;
          text-align: left;
          color: var(--muted);
        }
        .blog-post-content th {
          color: var(--text);
        }
        .blog-post-divider {
          border: none;
          border-top: 1px solid var(--border);
          margin: 80px 0;
        }
        .blog-post-nav {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          margin-top: 80px;
        }
        .blog-post-nav a {
          text-decoration: none;
          color: inherit;
          padding: 24px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          transition: all 0.3s;
        }
        .blog-post-nav a:hover {
          border-color: rgba(63,174,166,0.34);
          transform: translateY(-2px);
        }
        .blog-post-nav-label {
          font-size: 12px;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 8px;
        }
        .blog-post-nav-title {
          font-weight: 600;
          font-size: 16px;
        }
        .blog-post-featured-image {
          width: 100%;
          height: 400px;
          object-fit: cover;
          border-radius: 12px;
          margin: 50px 0;
        }
        .blog-post-author {
          margin-top: 20px;
          padding: 14px 16px;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          font-size: 14px;
          color: var(--muted);
          display: inline-block;
        }
        .blog-post-author a {
          color: var(--text);
          font-weight: 600;
        }
        .blog-post-author a:hover {
          color: var(--lime);
        }
        @media (max-width: 640px) {
          .blog-post-container {
            padding: 32px 20px 60px;
            max-width: 100%;
          }
          .blog-post-title {
            font-size: clamp(24px, 5vw, 32px);
          }
          .blog-post-content {
            font-size: 15px;
          }
          .blog-post-content h2 {
            font-size: 22px;
          }
          .blog-post-content h3 {
            font-size: 18px;
          }
          .blog-post-featured-image {
            height: 250px;
            margin: 30px 0;
          }
          .blog-post-nav {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .blog-post-nav a {
            padding: 16px;
          }
        }
      `}</style>

      <div className="blog-post-container">
        <Link to="/blog" style={{ color: "var(--lime)", textDecoration: "none", marginBottom: "40px", display: "inline-block" }}>
          ← Back to blog
        </Link>

        <div className="blog-post-header">
          <div className="blog-post-category">{post.category}</div>
          <h1 className="blog-post-title">{post.title}</h1>
          <div className="blog-post-meta">
            <span>{post.date}</span>
            <span>•</span>
            <span>{post.readTime}</span>
          </div>
          <p className="blog-post-author">
            Written by{" "}
            <a href="https://anthonysdigital.net/about.html" rel="author">
              Anthony Smith
            </a>
          </p>
        </div>

        <img
          src={post.image}
          alt={post.imageAlt || post.title}
          className="blog-post-featured-image"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />

        <article className="blog-post-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content, { title: post.title }) }} />

        <hr className="blog-post-divider" />

        <div className="blog-post-nav">
          {prevPost && (
            <Link to={`/blog/${prevPost.slug}`}>
              <div className="blog-post-nav-label">← Previous Post</div>
              <div className="blog-post-nav-title">{prevPost.title}</div>
            </Link>
          )}
          {nextPost && (
            <Link to={`/blog/${nextPost.slug}`}>
              <div className="blog-post-nav-label">Next Post →</div>
              <div className="blog-post-nav-title">{nextPost.title}</div>
            </Link>
          )}
        </div>
      </div>
      <SiteFooter />
    </div>
    </div>
  );
}

