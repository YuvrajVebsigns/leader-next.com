'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import BlogCard from '@/components/BlogCard';
import {
  getWebsiteBlogImage,
  fetchWebsiteBlogs,
  submitWebsiteBlogLike,
  type WebsiteBlogItem,
} from '@/services/blogs.service';

export default function BlogsSection() {
  const [blogs, setBlogs] = useState<WebsiteBlogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likedBlogs, setLikedBlogs] = useState<Set<string>>(new Set());

  const LIKED_KEY = 'likedBlogs';

  const blogRefs = [
    useScrollAnimation<HTMLDivElement>({
      animationClass: 'animate-fade-in-left',
      initialTransform: 'translateX(-40px)',
      threshold: 0.12,
      once: false,
    }),
    useScrollAnimation<HTMLDivElement>({
      animationClass: 'animate-fade-in',
      initialTransform: 'translateY(40px)',
      threshold: 0.12,
      once: false,
    }),
    useScrollAnimation<HTMLDivElement>({
      animationClass: 'animate-fade-in-right',
      initialTransform: 'translateX(40px)',
      threshold: 0.12,
      once: false,
    }),
  ];

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKED_KEY);
      if (!raw) return;

      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        setLikedBlogs(new Set(arr.map(String)));
      }
    } catch {
      setLikedBlogs(new Set());
    }
  }, []);

  function saveLikedBlogs(next: Set<string>) {
    try {
      window.localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore
    }
  }

  function addLikedBlog(id: string | number) {
    setLikedBlogs((prev) => {
      const next = new Set(prev);
      next.add(String(id));
      saveLikedBlogs(next);
      return next;
    });
  }

  function removeLikedBlog(id: string | number) {
    setLikedBlogs((prev) => {
      const next = new Set(prev);
      next.delete(String(id));
      saveLikedBlogs(next);
      return next;
    });
  }

  function getLikesCount(blog: WebsiteBlogItem) {
    return typeof blog.engagement?.likes === 'number' && blog.engagement.likes > 0
      ? blog.engagement.likes
      : 0;
  }

  function getCommentsCount(blog: WebsiteBlogItem) {
    return typeof blog.engagement?.commentsCount === 'number' ? blog.engagement.commentsCount : 0;
  }

  function getBlogDescription(blog: WebsiteBlogItem) {
    return blog.excerpt?.trim() || blog.seo?.metaDescription?.trim() || '';
  }

  async function handleLikeClick(e: React.MouseEvent<HTMLButtonElement>, blogId?: string) {
    e.stopPropagation();
    e.preventDefault();

    if (!blogId) return;

    const wasLiked = likedBlogs.has(String(blogId));

    if (wasLiked) {
      setBlogs((prev) =>
        prev.map((blog) =>
          blog.id === blogId
            ? {
                ...blog,
                engagement: {
                  ...blog.engagement,
                  likes: Math.max(0, (blog.engagement?.likes ?? 0) - 1),
                },
              }
            : blog,
        ),
      );

      removeLikedBlog(blogId);
      return;
    }

    setBlogs((prev) =>
      prev.map((blog) =>
        blog.id === blogId
          ? {
              ...blog,
              engagement: {
                ...blog.engagement,
                likes: (blog.engagement?.likes ?? 0) + 1,
              },
            }
          : blog,
      ),
    );

    addLikedBlog(blogId);

    try {
      await submitWebsiteBlogLike(blogId);
    } catch {
      setBlogs((prev) =>
        prev.map((blog) =>
          blog.id === blogId
            ? {
                ...blog,
                engagement: {
                  ...blog.engagement,
                  likes: Math.max(0, (blog.engagement?.likes ?? 1) - 1),
                },
              }
            : blog,
        ),
      );

      removeLikedBlog(blogId);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadBlogs() {
      try {
        const response = await fetchWebsiteBlogs(1, 3);

        if (isMounted) {
          setBlogs(response.data?.data?.slice(0, 3) ?? []);
          setIsLoading(false);
        }
      } catch {
        if (isMounted) {
          setBlogs([]);
          setIsLoading(false);
        }
      }
    }

    loadBlogs();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="blogs-section">
      <div className="blogs-container">
        <div className="blogs-heading" data-mobile-scroll-reveal>
          <span className="blogs-subtitle">
            <Image
              src="/assets/icon.png"
              alt="Key Clients"
              width={20}
              height={20}
              className="expertise-label-icon"
            />
            <span className="blogs-subtitle-text">INSIGHTS & IDEAS</span>
          </span>

          {/* <h2 className="blogs-title">
            Our <span>Blogs</span>
          </h2> */}
        </div>

        <div className="blog-design-grid">
          {!isLoading && blogs.length === 0 ? (
            <div className="blog-card" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
              <p>No blogs found right now.</p>
            </div>
          ) : null}

          {blogs.map((blog, index) => {
            const liked = likedBlogs.has(String(blog.id));

            return (
              <div className="blog-design-item" key={String(blog.id)} ref={blogRefs[index]}>
                <BlogCard
                  title={blog.title}
                  authorName={blog.author?.name || blog.author?.fullName || 'CORE Media Team'}
                  excerpt={getBlogDescription(blog)}
                  image={getWebsiteBlogImage(blog)}
                  imageAlt={blog.title}
                  href={`/blog/${blog.slug}`}
                  footerContent={
                    <span
                      className="blogpage-engagement blog-design-footer-extra"
                      aria-label="Blog engagement"
                    >
                      <button
                        type="button"
                        className={`blogpage-engagement-item ${liked ? 'liked' : ''}`}
                        aria-label={`${getLikesCount(blog)} likes`}
                        onClick={(event) => handleLikeClick(event, blog.id)}
                        style={liked ? { color: '#8e0101' } : undefined}
                      >
                        <Heart size={14} fill={liked ? '#8e0101' : 'none'} />
                        <span>{getLikesCount(blog)}</span>
                      </button>

                      <span
                        className="blogpage-engagement-item blog-comments-count"
                        aria-label={`${getCommentsCount(blog)} comments`}
                      >
                        <MessageCircle size={14} />
                        <span>{getCommentsCount(blog)}</span>
                      </span>
                    </span>
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="blogs-more" data-mobile-scroll-reveal>
          <Link href="/blog" className="blogs-more-btn" scroll={false}>
            <span>More Blogs </span>

            <span className="blogs-more-icon">
              <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
