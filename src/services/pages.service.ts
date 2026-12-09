import { API_ENDPOINTS } from '@/constants/api';
import { apiFetch } from '@/services/apiFetch';
import { buildWebsiteAuthHeaders, ensureWebsiteAuth, getWebsiteDomain } from '@/lib/website-auth';

export interface WebsitePageContentBlock {
  id?: string;
  type?: string;
  data?: Record<string, unknown>;
}

export interface WebsitePageContent {
  time?: number;
  blocks?: WebsitePageContentBlock[];
  version?: string;
}

export interface WebsitePageSection {
  type?: string;
  order?: number;
  data?: Record<string, unknown>;
}

export interface WebsitePage {
  siteId: string;
  title: string;
  slug: string;
  shortDescription?: string;
  content?: WebsitePageContent;
  pageType?: string;
  status?: string;
  sections?: WebsitePageSection[];
  isHomepage?: boolean;
  publishedAt?: string;
  seo?: Record<string, unknown>;
  createdBy?: string;
  updatedBy?: string;
  id?: string;
}

export interface WebsitePageResponse {
  success: boolean;
  message: string;
  data: WebsitePage;
}

export interface WebsitePageSummary {
  title: string;
  slug: string;
  status?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractWebsitePageSummaries(response: unknown): WebsitePageSummary[] {
  if (!isRecord(response)) {
    throw new Error('The website pages response was invalid.');
  }

  if (response.success === false) {
    throw new Error(
      typeof response.message === 'string' ? response.message : 'Unable to load website pages.',
    );
  }

  function findPageList(value: unknown, depth = 0): unknown[] | undefined {
    if (Array.isArray(value)) return value;
    if (!isRecord(value) || depth >= 3) return undefined;

    for (const key of ['pages', 'items', 'results', 'docs', 'data']) {
      const pageList = findPageList(value[key], depth + 1);
      if (pageList) return pageList;
    }

    return undefined;
  }

  const pages = findPageList(response.data ?? response);
  if (!pages) {
    throw new Error('The website pages response did not contain a page list.');
  }

  return pages.flatMap((page): WebsitePageSummary[] => {
    if (!isRecord(page) || typeof page.slug !== 'string' || typeof page.title !== 'string') {
      return [];
    }

    return [
      {
        title: page.title,
        slug: page.slug,
        status: typeof page.status === 'string' ? page.status : undefined,
      },
    ];
  });
}

async function getWebsitePageHeaders() {
  const domain = getWebsiteDomain();
  const auth = await ensureWebsiteAuth(domain);

  return {
    ...buildWebsiteAuthHeaders(auth),
    'x-website-domain': domain,
  };
}

function getImageUrl(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const url = value.trim();
    return url && (!/^[a-z][a-z\d+.-]*:/i.test(url) || /^https?:\/\//i.test(url)) ? url : undefined;
  }

  if (typeof value !== 'object' || value === null) return undefined;

  const image = value as Record<string, unknown>;
  for (const key of [
    'url',
    'src',
    'original',
    'large',
    'medium',
    'desktop',
    'urlVariants',
    'image',
    'file',
  ]) {
    const url = getImageUrl(image[key]);
    if (url) return url;
  }

  return undefined;
}

function getImageFromRecord(value: unknown): string | undefined {
  if (typeof value !== 'object' || value === null) return undefined;

  const record = value as Record<string, unknown>;
  const imageKeys = [
    'heroImage',
    'heroImageUrl',
    'bannerImage',
    'bannerImageUrl',
    'banner',
    'image',
    'imageUrl',
    'backgroundImage',
    'desktopImage',
  ];

  for (const key of imageKeys) {
    const url = getImageUrl(record[key]);
    if (url) return url;
  }

  return undefined;
}

function getTestimonialAvatar(page: WebsitePage): string | undefined {
  const testimonialSections = (page.sections ?? [])
    .filter((section) => /testimonial/i.test(section.type ?? ''))
    .map((section) => section.data?.testimonials);
  const testimonialBlocks = (page.content?.blocks ?? [])
    .filter((block) => /testimonial/i.test(block.type ?? ''))
    .map((block) => block.data?.testimonials);

  for (const testimonials of [...testimonialSections, ...testimonialBlocks]) {
    if (!Array.isArray(testimonials)) continue;

    for (const testimonial of testimonials) {
      if (typeof testimonial !== 'object' || testimonial === null) continue;

      const avatar = getImageUrl((testimonial as Record<string, unknown>).avatar);
      if (avatar) return avatar;
    }
  }

  return undefined;
}

export function getWebsitePageHeroImage(page: WebsitePage): string | undefined {
  const testimonialAvatar = getTestimonialAvatar(page);
  if (testimonialAvatar) return testimonialAvatar;

  const heroSections = (page.sections ?? []).filter((section) =>
    /hero|banner/i.test(section.type ?? ''),
  );
  const heroBlocks = (page.content?.blocks ?? []).filter((block) =>
    /hero|banner/i.test(block.type ?? ''),
  );
  const records = [...heroSections, ...heroBlocks];

  for (const record of records) {
    const dataImage = record.data ? getImageFromRecord(record.data) : undefined;
    const sectionImage = getImageFromRecord(record);
    if (dataImage || sectionImage) return dataImage ?? sectionImage;
  }

  return getImageFromRecord(page);
}

export async function fetchWebsitePageBySlug(slug: string) {
  return apiFetch<WebsitePageResponse>(API_ENDPOINTS.WEBSITE.PAGES.BY_SLUG(slug), {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });
}

export async function fetchWebsitePages(): Promise<WebsitePageSummary[]> {
  const response = await apiFetch<unknown>(`${API_ENDPOINTS.WEBSITE.PAGES.BASE}?limit=100`, {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });

  return extractWebsitePageSummaries(response);
}
