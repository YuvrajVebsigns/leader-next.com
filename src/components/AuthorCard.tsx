import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';

export type AuthorCardArticle = {
  title: string;
  href: string;
  publishedAt?: string;
};

export type AuthorCardProfile = {
  name: string;
  imageUrl?: string;
  designation?: string;
  company?: string;
  linkedInUrl?: string;
};

type AuthorCardProps = {
  author: AuthorCardProfile;
  articles: AuthorCardArticle[];
  allPostsHref: string;
  isLoadingArticles: boolean;
  onClose: () => void;
};

export default function AuthorCard({
  author,
  articles,
  allPostsHref,
  isLoadingArticles,
  onClose,
}: AuthorCardProps) {
  const name = author.name.trim() || 'Author';

  return (
    <aside
      id="blog-author-card"
      className={`author-card-card author-card-detail`}
      aria-label={`${name} author profile`}
    >
      <span className="author-card-detailDecoration" aria-hidden="true" />
      <header className="author-card-header">
        <div className="author-card-portrait">
          <span className="author-card-portraitAccent" aria-hidden="true" />
          {author.imageUrl ? (
            <Image
              className="author-card-avatar"
              src={author.imageUrl}
              alt={name}
              width={88}
              height={88}
            />
          ) : (
            <span className="author-card-initials" aria-hidden="true">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="author-card-identity">
          <h2 className="author-card-name">{name}</h2>
          <div className="author-card-meta">
            <p>
              {author.designation && author.company ? (
                <>
                  {author.designation} at{' '}
                  <strong className="author-card-company">{author.company}</strong>
                </>
              ) : (
                author.designation || author.company || 'Contributor'
              )}
            </p>
            {author.linkedInUrl ? (
              <a
                className="author-card-linkedin"
                href={author.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${name} on LinkedIn`}
              >
                <span className="author-card-linkedinIcon" aria-hidden="true">
                  in
                </span>
              </a>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          className="author-card-close"
          onClick={onClose}
          aria-label="Close profile"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      <section className="author-card-articles" aria-labelledby="author-card-articles">
        <h3 id="author-card-articles" className="author-card-articlesTitle">
          Latest insights
        </h3>

        {isLoadingArticles ? (
          <div className="author-card-loadingMessage" role="status" aria-label="Loading articles">
            <span className="author-card-loadingSpinner" aria-hidden="true" />
          </div>
        ) : articles.length > 0 ? (
          <ul className="author-card-articleList">
            {articles.map((article) => (
              <li key={article.href}>
                <Link className="author-card-post" href={article.href}>
                  <span className="author-card-postContent">
                    <strong className="author-card-articleName">{article.title}</strong>
                    {article.publishedAt ? (
                      <time className="author-card-articleDate">{article.publishedAt}</time>
                    ) : null}
                  </span>
                  <span className="author-card-postArrow" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="author-card-emptyMessage">No articles available yet.</p>
        )}

        <Link className="author-card-allPosts" href={allPostsHref}>
          View all posts <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </section>
    </aside>
  );
}
