'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FaLinkedinIn } from 'react-icons/fa';
import PageHeroCard from '@/components/PageHeroCard';
import { getLinkedInProfileUrl, removeLinkedInUrls } from '@/lib/social-links';
import { fetchWebsitePageBySlug, type WebsitePage } from '@/services/pages.service';

type JuryMember = {
  author: string;
  role: string;
  quote: string;
  avatar?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getJuryMembers(page: WebsitePage): JuryMember[] {
  const testimonialGroups = [
    ...(page.sections ?? [])
      .filter((section) => /testimonial/i.test(section.type ?? ''))
      .map((section) => section.data?.testimonials),
    ...(page.content?.blocks ?? [])
      .filter((block) => /testimonial/i.test(block.type ?? ''))
      .map((block) => block.data?.testimonials),
  ];

  for (const group of testimonialGroups) {
    if (!Array.isArray(group)) continue;

    const members = group.flatMap((item): JuryMember[] => {
      if (!isRecord(item)) return [];

      const author = typeof item.author === 'string' ? item.author.trim() : '';
      const role = typeof item.role === 'string' ? item.role.trim() : '';
      const quote = typeof item.quote === 'string' ? item.quote.trim() : '';
      const avatar = typeof item.avatar === 'string' ? item.avatar.trim() : '';

      if (!author && !role && !quote && !avatar) return [];

      return [{ author: author || 'Jury Member', role, quote, avatar: avatar || undefined }];
    });

    if (members.length > 0) return members;
  }

  return [];
}

export default function JuryDetailClient({ slug }: { slug: string }) {
  const [page, setPage] = useState<WebsitePage | null>(null);
  const [juryMembers, setJuryMembers] = useState<JuryMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadJuryPage() {
      try {
        const response = await fetchWebsitePageBySlug(slug);
        if (!response.success || !response.data) {
          throw new Error(response.message || 'Unable to load this jury page.');
        }

        if (isMounted) {
          setPage(response.data);
          setJuryMembers(getJuryMembers(response.data));
        }
      } catch (loadError: unknown) {
        if (isMounted) {
          setError(
            loadError instanceof Error ? loadError.message : 'Unable to load this jury page.',
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadJuryPage();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  return (
    <main className="jury-page">
      <PageHeroCard
        kicker="Jury Profile"
        title={page?.title || slug.replace(/[-_]/g, ' ').toUpperCase()}
        // description="Meet the esteemed technology and business leaders guiding the LeaderNext selection process."
      />

      <section className="jury-section">
        <div className="jury-container">
          {isLoading ? (
            <div
              className="flex min-h-32 items-center justify-center"
              role="status"
              aria-label="Loading jury members"
            >
              <span
                aria-hidden="true"
                className="h-12 w-12 animate-spin rounded-full border-4 border-[#f1dada] border-t-[#8e0101]"
              />
              <span className="sr-only">Loading jury members...</span>
            </div>
          ) : null}
          {!isLoading && error ? <p className="jury-message error">{error}</p> : null}
          {!isLoading && !error && juryMembers.length === 0 ? (
            <p className="jury-message">No jury members available.</p>
          ) : null}
          {!isLoading && !error && juryMembers.length > 0 ? (
            <div className="jury-grid">
              {juryMembers.map((member, index) => {
                const linkedInUrl = getLinkedInProfileUrl(member, [member.role, member.quote]);
                const role = removeLinkedInUrls(member.role);
                const quote = removeLinkedInUrls(member.quote);

                return (
                  <article key={`${member.author}-${index}`} className="jury-card">
                    <div className="jury-image-wrap">
                      <Image
                        src={member.avatar || '/assets/team/Anoop-Mathur.png'}
                        alt={member.author}
                        width={400}
                        height={400}
                        unoptimized
                        className="jury-image"
                      />
                    </div>
                    <div className="jury-info">
                      <h3 className="jury-name">{member.author}</h3>
                      {role ? <p className="jury-position">{role}</p> : null}
                      {quote ? <p className="jury-company">{quote}</p> : null}
                      {linkedInUrl ? (
                        <a
                          href={linkedInUrl}
                          className="profile-linkedin"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${member.author}'s LinkedIn profile`}
                        >
                          <FaLinkedinIn aria-hidden="true" size={16} />
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
