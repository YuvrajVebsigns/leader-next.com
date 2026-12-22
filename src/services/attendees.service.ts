import { API_ENDPOINTS } from '@/constants/api';
import {
  buildWebsiteAuthHeaders,
  clearWebsiteAuth,
  ensureWebsiteAuth,
  getApiErrorStatus,
} from '@/lib/website-auth';
import { apiFetch } from '@/services/apiFetch';

/** Matches backend RegisterAttendeeDto — all 6 fields sent on every request. */
export type RegisterAttendeeApiBody = {
  eventId: string;
  name: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  organization: string;
  [key: string]: unknown;
};

export type AttendeeRegistrationInput = {
  eventId: string;
  name: string;
  email: string;
  phoneNumber: string;
  countryCode?: string;
  organization: string;
  cioCrown?: boolean;
  fullName?: string;
  officialEmail?: string;
  personalEmail?: string;
  mobileNumber?: string;
  landlineNumber?: string;
  companyName?: string;
  jobTitle?: string;
  designation?: string;
  industryVertical?: string;
  industry?: string;
  city?: string;
  state?: string;
  country?: string;
  registrationType?: string;
  needMoreInformation?: string;
  message?: string;
  suggestion?: string;
  sponsorConsent?: boolean;
};

type RegistrationResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
};

function buildRegisterAttendeeBody(
  input: AttendeeRegistrationInput,
  auth: Awaited<ReturnType<typeof ensureWebsiteAuth>>,
): RegisterAttendeeApiBody {
  if (input.cioCrown) {
    const fullName = input.fullName ?? input.name;
    const organization = input.companyName ?? input.organization;
    const countryCode = input.countryCode ?? '+91';
    const phoneNumber = input.mobileNumber ?? input.phoneNumber;
    const officialEmail = input.officialEmail ?? input.email;
    const personalEmail = input.personalEmail ?? '';

    return {
      eventId: input.eventId,
      name: fullName,
      fullName,
      email: officialEmail,
      officialEmail,
      personalEmail,
      countryCode,
      phoneNumber,
      mobileNumber: phoneNumber,
      landlineNumber: input.landlineNumber ?? '',
      organization,
      companyName: organization,
      jobTitle: input.jobTitle ?? '',
      designation: input.designation ?? input.jobTitle ?? '',
      industryVertical: input.industryVertical ?? '',
      industry: input.industry ?? input.industryVertical ?? '',
      city: input.city ?? '',
      state: input.state ?? '',
      country: input.country ?? '',
      registrationType: input.registrationType ?? 'CIO Delegate Registration',
      needMoreInformation: input.needMoreInformation ?? '',
      message: input.message ?? input.suggestion ?? '',
      suggestion: input.suggestion ?? input.message ?? '',
      sponsorConsent: input.sponsorConsent ?? false,
      websiteId: auth.websiteId,
      websiteDomain: 'ciocrown.com',
      registrationSource: 'offline',
      isOffline: true,
      offlineKey: 'OFFLINE_EXCLUSIVE',
      mode: 'offline',
      source: 'offline',
    };
  }

  return {
    eventId: input.eventId,
    name: input.name,
    email: input.email,
    countryCode: input.countryCode ?? '+91',
    phoneNumber: input.phoneNumber,
    organization: input.organization,
  };
}

function assertRegistrationSaved(response: RegistrationResponse) {
  if (response.success === false) {
    throw new Error(response.message || 'Registration was not saved.');
  }
}

async function postAttendeeRegistration(
  body: RegisterAttendeeApiBody,
  auth: Awaited<ReturnType<typeof ensureWebsiteAuth>>,
) {
  return apiFetch<RegistrationResponse>(API_ENDPOINTS.WEBSITE.ATTENDEES.REGISTER, {
    method: 'POST',
    requireAuth: false,
    useProxy: true,
    headers: buildWebsiteAuthHeaders(auth),
    body: JSON.stringify(body),
  });
}

export async function submitAttendeeRegistration(input: AttendeeRegistrationInput) {
  let auth = await ensureWebsiteAuth();
  const body = buildRegisterAttendeeBody(input, auth);

  try {
    const response = await postAttendeeRegistration(body, auth);
    assertRegistrationSaved(response);
    return response;
  } catch (error: unknown) {
    const statusCode = getApiErrorStatus(error);

    if (statusCode === 401) {
      clearWebsiteAuth();
      auth = await ensureWebsiteAuth();
      const response = await postAttendeeRegistration(buildRegisterAttendeeBody(input, auth), auth);
      assertRegistrationSaved(response);
      return response;
    }

    throw error;
  }
}
