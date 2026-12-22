import { apiFetch } from '@/services/apiFetch';

export type WebsiteAuth = {
  token: string;
  websiteId: string;
  domain: string;
};

type WebsiteTokenResponse = {
  token?: string;
  websiteToken?: string;
  websiteId?: string;
  id?: string;
  website?: {
    id?: string;
    token?: string;
    websiteToken?: string;
  };
  data?: WebsiteTokenResponse;
};

const pendingWebsiteAuthRequests = new Map<string, Promise<WebsiteAuth>>();

/** Domain registered in the backend for this website (must match admin website). */
export function getWebsiteDomain(): string {
  const configuredDomain = process.env.NEXT_PUBLIC_WEBSITE_DOMAIN?.trim();
  if (configuredDomain) {
    try {
      const url = new URL(
        configuredDomain.includes('://') ? configuredDomain : `https://${configuredDomain}`,
      );
      return url.host.replace(/^www\./, '');
    } catch {
      return configuredDomain
        .replace(/^https?:\/\//i, '')
        .replace(/\/+$/, '')
        .replace(/^www\./i, '');
    }
  }

  if (typeof window !== 'undefined') {
    const host = window.location.hostname.replace(/^www\./, '');
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return host;
    }
  }

  return 'leader-next.com';
}

export function readStoredWebsiteAuth(domain?: string): WebsiteAuth | null {
  if (typeof window === 'undefined') return null;

  const raw = window.localStorage.getItem('websiteAuth');
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'token' in parsed &&
      'websiteId' in parsed &&
      'domain' in parsed &&
      typeof (parsed as { token?: unknown }).token === 'string' &&
      typeof (parsed as { websiteId?: unknown }).websiteId === 'string' &&
      typeof (parsed as { domain?: unknown }).domain === 'string'
    ) {
      const stored = {
        token: (parsed as { token: string }).token,
        websiteId: (parsed as { websiteId: string }).websiteId,
        domain: (parsed as { domain: string }).domain,
      };

      if (!domain || stored.domain === domain) {
        return stored;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function findWebsiteAuthValue(
  response: WebsiteTokenResponse,
  keys: Array<'token' | 'websiteToken' | 'websiteId' | 'id'>,
): string | null {
  const pending: WebsiteTokenResponse[] = [response];

  while (pending.length > 0) {
    const current = pending.shift();
    if (!current) continue;

    for (const key of keys) {
      const value = current[key];
      if (typeof value === 'string' && value.trim()) return value;
    }

    if (current.data) pending.push(current.data);
    if (current.website) pending.push(current.website);
  }

  return null;
}

function extractWebsiteToken(response: WebsiteTokenResponse) {
  return findWebsiteAuthValue(response, ['token', 'websiteToken']);
}

function extractWebsiteId(response: WebsiteTokenResponse) {
  return findWebsiteAuthValue(response, ['websiteId', 'id']);
}

export async function ensureWebsiteAuth(domain?: string): Promise<WebsiteAuth> {
  if (typeof window === 'undefined') {
    throw new Error('Website authentication is only available in the browser.');
  }

  const resolvedDomain = domain ?? getWebsiteDomain();
  const stored = readStoredWebsiteAuth(resolvedDomain);
  if (stored) return stored;

  const pendingRequest = pendingWebsiteAuthRequests.get(resolvedDomain);
  if (pendingRequest) return pendingRequest;

  const authRequest = apiFetch<WebsiteTokenResponse>(
    `/api/v1/website/token?domain=${encodeURIComponent(resolvedDomain)}`,
    {
      method: 'POST',
      requireAuth: false,
      useProxy: true,
      headers: {
        'Content-Type': 'application/json',
        'x-website-domain': resolvedDomain,
      },
      body: JSON.stringify({ domain: resolvedDomain }),
      cache: 'no-store',
    },
  ).then((tokenRes) => {
    const token = extractWebsiteToken(tokenRes);
    const websiteId = extractWebsiteId(tokenRes);

    if (!token || !websiteId) {
      throw new Error(
        'Could not obtain website token. Check NEXT_PUBLIC_WEBSITE_DOMAIN and API URL.',
      );
    }

    const auth: WebsiteAuth = {
      token,
      websiteId,
      domain: resolvedDomain,
    };
    window.localStorage.setItem('websiteAuth', JSON.stringify(auth));
    return auth;
  });

  pendingWebsiteAuthRequests.set(resolvedDomain, authRequest);

  try {
    return await authRequest;
  } finally {
    if (pendingWebsiteAuthRequests.get(resolvedDomain) === authRequest) {
      pendingWebsiteAuthRequests.delete(resolvedDomain);
    }
  }
}

export function buildWebsiteAuthHeaders(auth: WebsiteAuth): Record<string, string> {
  return {
    Authorization: `Bearer ${auth.token}`,
    'x-website-id': auth.websiteId,
  };
}

export function clearWebsiteAuth() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('websiteAuth');
  }
}

export function getApiErrorStatus(error: unknown) {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const statusCode = (error as { statusCode?: unknown }).statusCode;
    return typeof statusCode === 'number' ? statusCode : Number(statusCode);
  }

  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : Number(status);
  }

  return undefined;
}
