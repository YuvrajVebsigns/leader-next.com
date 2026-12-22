'use client';

import { useEffect, useMemo, useState } from 'react';
import { City, Country as CountryData, State } from 'country-state-city';
import { getCountries, getCountryCallingCode, type Country } from 'react-phone-number-input';
import BackToHomeButton from '@/components/BackToHomeButton';
import CountryCodeSelect, { getDialCodeFromCountry } from '@/components/CountryCodeSelect';
import { submitAttendeeRegistration } from '@/services/attendees.service';
import {
  fetchWebsiteEvents,
  isLeaderNextEvent,
  type WebsiteEvent,
} from '@/services/events.service';

type EventItem = WebsiteEvent;

type CioField =
  | 'needMoreInformation'
  | 'fullName'
  | 'companyName'
  | 'industryVertical'
  | 'jobTitle'
  | 'personalEmail'
  | 'officialEmail'
  | 'country'
  | 'state'
  | 'city'
  | 'phoneCountry'
  | 'phone'
  | 'message'
  | 'sponsorConsent';

export default function RegisterPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState<Country>('IN');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<string | ''>('');
  const [defaultEventId, setDefaultEventId] = useState('');
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const selectedEventName = events.find((event) => event.id === selectedEvent)?.title?.trim();
  const isCioCrownSelected = /cio\s*crown/i.test(
    `${selectedEventName ?? ''} ${events.find((event) => event.id === selectedEvent)?.slug ?? ''}`,
  );

  const [needMoreInformation, setNeedMoreInformation] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industryVertical, setIndustryVertical] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [registrationCountry, setRegistrationCountry] = useState('');
  const [registrationState, setRegistrationState] = useState('');
  const [registrationCity, setRegistrationCity] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<Country | ''>('IN');
  const [landlineNumber, setLandlineNumber] = useState('');
  const [message, setMessage] = useState('');
  const [sponsorConsent, setSponsorConsent] = useState(false);
  const [cioErrors, setCioErrors] = useState<Partial<Record<CioField, string>>>({});

  function clearCioError(field: CioField) {
    setCioErrors((current) => ({ ...current, [field]: undefined }));
  }

  const countries = useMemo(
    () => CountryData.getAllCountries().sort((left, right) => left.name.localeCompare(right.name)),
    [],
  );

  const countryIsoCode = countries.find(
    (countryItem) => countryItem.name.toLowerCase() === registrationCountry.toLowerCase(),
  )?.isoCode;

  const states = useMemo(() => {
    if (!countryIsoCode) return [];
    return State.getStatesOfCountry(countryIsoCode).sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  }, [countryIsoCode]);

  const stateIsoCode = states.find(
    (stateItem) => stateItem.name.toLowerCase() === registrationState.toLowerCase(),
  )?.isoCode;

  const cities = useMemo(() => {
    if (!countryIsoCode || !stateIsoCode) return [];
    return City.getCitiesOfState(countryIsoCode, stateIsoCode).sort((left, right) =>
      left.name.localeCompare(right.name),
    );
  }, [countryIsoCode, stateIsoCode]);

  const phoneCountries = useMemo(
    () =>
      getCountries()
        .map((code) => ({
          code,
          name: CountryData.getCountryByCode(code)?.name ?? code,
          dialCode: `+${getCountryCallingCode(code)}`,
        }))
        .sort((left, right) => left.name.localeCompare(right.name)),
    [],
  );

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    countryCode?: string;
    phone?: string;
    organization?: string;
    selectedEvent?: string;
  }>({});

  useEffect(() => {
    const requestedEventId = new URLSearchParams(window.location.search).get('event');

    fetchWebsiteEvents()
      .then((data: WebsiteEvent[]) => {
        setEvents(data);

        const requestedEvent = data.find(
          (event) => event.id === requestedEventId || event.slug === requestedEventId,
        );
        const defaultEvent =
          requestedEvent ?? data.find((event) => isLeaderNextEvent(event) && event.id);

        if (defaultEvent?.id) {
          setDefaultEventId(defaultEvent.id);
          setSelectedEvent((currentEvent) => currentEvent || defaultEvent.id);
        }

        setIsEventsLoading(false);
      })
      .catch(() => {
        setEvents([]);
        setIsEventsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!popupMessage) return;

    const timer = window.setTimeout(() => {
      setPopupMessage(null);
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [popupMessage]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (isCioCrownSelected) {
      const nextErrors: Partial<Record<CioField, string>> = {};
      if (!needMoreInformation) nextErrors.needMoreInformation = 'Please select an option.';
      if (!fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
      if (!companyName.trim()) nextErrors.companyName = 'Please enter your company name.';
      if (!industryVertical) nextErrors.industryVertical = 'Please select an industry.';
      if (!jobTitle.trim()) nextErrors.jobTitle = 'Please enter your job title.';
      if (!personalEmail.trim()) nextErrors.personalEmail = 'Please enter your personal email.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail))
        nextErrors.personalEmail = 'Enter a valid personal email.';
      if (!officialEmail.trim()) nextErrors.officialEmail = 'Please enter your official email.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(officialEmail))
        nextErrors.officialEmail = 'Enter a valid official email.';
      if (!registrationCountry) nextErrors.country = 'Please select a country.';
      if (states.length > 0 && !registrationState) nextErrors.state = 'Please select a state.';
      if (cities.length > 0 && !registrationCity) nextErrors.city = 'Please select a city.';
      if (!phoneCountry) nextErrors.phoneCountry = 'Country code is required.';
      if (!phone.trim()) nextErrors.phone = 'Please enter your mobile number..';
      else if (phone.length < 6) nextErrors.phone = 'Enter a valid mobile number.';
      if (!message.trim()) nextErrors.message = 'Please enter your message or suggestion.';
      if (!sponsorConsent)
        nextErrors.sponsorConsent = 'Please accept the consent before submitting.';

      setCioErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        setPopupMessage(null);
        const firstField = Object.keys(nextErrors)[0];
        window.requestAnimationFrame(() => {
          const field = document.querySelector<HTMLElement>(`[data-cio-field="${firstField}"]`);
          field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          field?.focus();
        });
        return;
      }

      setLoading(true);
      setPopupMessage(null);

      try {
        await submitAttendeeRegistration({
          eventId: selectedEvent as string,
          name: fullName.trim(),
          fullName: fullName.trim(),
          email: officialEmail.trim(),
          officialEmail: officialEmail.trim(),
          personalEmail: personalEmail.trim(),
          countryCode: phoneCountry
            ? `+${getCountryCallingCode(phoneCountry)}`
            : getDialCodeFromCountry(country),
          phoneNumber: phone.trim(),
          mobileNumber: phone.trim(),
          landlineNumber: landlineNumber.trim(),
          organization: companyName.trim(),
          companyName: companyName.trim(),
          jobTitle: jobTitle.trim(),
          designation: jobTitle.trim(),
          industryVertical,
          industry: industryVertical,
          city: registrationCity,
          state: registrationState,
          country: registrationCountry,
          registrationType: 'CIO Delegate Registration',
          needMoreInformation,
          message: message.trim(),
          suggestion: message.trim(),
          sponsorConsent,
          cioCrown: true,
        });

        setPopupMessage('Event Registration submitted successfully.');
        setNeedMoreInformation('');
        setFullName('');
        setCompanyName('');
        setIndustryVertical('');
        setJobTitle('');
        setOfficialEmail('');
        setPersonalEmail('');
        setRegistrationCountry('');
        setRegistrationState('');
        setRegistrationCity('');
        setPhoneCountry('IN');
        setPhone('');
        setLandlineNumber('');
        setMessage('');
        setSponsorConsent(false);
        setCioErrors({});
      } catch (err) {
        setPopupMessage(err instanceof Error ? err.message : 'Network error. Please try again.');
      } finally {
        setLoading(false);
      }

      return;
    }

    const nextErrors: typeof errors = {};

    if (!name.trim()) {
      nextErrors.name = 'Name is required.';
    } else if (!/^[A-Za-z\s]+$/.test(name)) {
      nextErrors.name = 'Only alphabets are allowed.';
    }

    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email.';
    }

    const dialCode = getDialCodeFromCountry(country);
    if (!country || !dialCode) {
      nextErrors.countryCode = 'Please select a country code.';
    }

    const trimmedPhone = phone.trim();

    if (!trimmedPhone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(trimmedPhone)) {
      nextErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!organization.trim()) {
      nextErrors.organization = 'Organization is required.';
    }

    if (!selectedEvent) {
      nextErrors.selectedEvent = 'Please select an event.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setPopupMessage('Please fix the errors above.');
      return;
    }

    setLoading(true);
    setPopupMessage(null);

    try {
      const response = await submitAttendeeRegistration({
        eventId: selectedEvent as string,
        name: name.trim(),
        email: email.trim(),
        phoneNumber: phone.trim(),
        countryCode: getDialCodeFromCountry(country),
        organization: organization.trim(),
      });

      const apiMessage =
        response && typeof response === 'object' && 'message' in response
          ? String((response as { message?: string }).message)
          : '';

      setPopupMessage(apiMessage || 'Registration successful — thank you!');

      setName('');
      setEmail('');
      setCountry('IN');
      setPhone('');
      setOrganization('');
      setSelectedEvent(defaultEventId);
      setErrors({});
    } catch (err) {
      setPopupMessage(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="registration-section">
      <div className="registration-container">
        <div
          className={`registration-wrapper${isCioCrownSelected ? ' cio-crown-registration-wrapper' : ''}`}
        >
          {isEventsLoading ? (
            <div className="registration-loading" role="status" aria-live="polite">
              <span className="registration-loading-spinner" aria-hidden="true" />
              {/* <span>Loading registration form...</span> */}
            </div>
          ) : (
            <>
              {popupMessage ? (
                <div className="registration-popup" role="status" aria-live="polite">
                  <span className="registration-popup-dot" aria-hidden="true" />
                  <p>{popupMessage}</p>
                  <button
                    type="button"
                    onClick={() => setPopupMessage(null)}
                    aria-label="Close message"
                  >
                    ×
                  </button>
                </div>
              ) : null}

              <h2 className="registration-title">
                {isCioCrownSelected
                  ? 'CIO CROWN 2027 REGISTRATION'
                  : selectedEventName
                    ? `${selectedEventName} Registration`
                    : 'Event Registration'}
              </h2>

              {isCioCrownSelected ? (
                <form
                  onSubmit={handleSubmit}
                  className="registration-form cio-crown-registration-form"
                >
                  <label className="registration-label">
                    <span>Need More Information *</span>
                    <select
                      value={needMoreInformation}
                      data-cio-field="needMoreInformation"
                      onChange={(event) => {
                        setNeedMoreInformation(event.target.value);
                        clearCioError('needMoreInformation');
                      }}
                    >
                      <option value="">Select an option</option>
                      <option value="Need More Information">Need More Information</option>
                      <option value="Partnership opportunities">Partnership opportunities</option>
                      <option value="CIO Delegate Registration">CIO Delegate Registration</option>
                      <option value="Speaker Opportunities">Speaker Opportunities</option>
                    </select>
                    {cioErrors.needMoreInformation ? (
                      <span className="cio-field-error">{cioErrors.needMoreInformation}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Your Full Name *</span>
                    <input
                      value={fullName}
                      data-cio-field="fullName"
                      onChange={(event) => {
                        setFullName(event.target.value);
                        clearCioError('fullName');
                      }}
                      placeholder="Enter your full name"
                    />
                    {cioErrors.fullName ? (
                      <span className="cio-field-error">{cioErrors.fullName}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Your Company Name *</span>
                    <input
                      value={companyName}
                      data-cio-field="companyName"
                      onChange={(event) => {
                        setCompanyName(event.target.value);
                        clearCioError('companyName');
                      }}
                      placeholder="Enter your company name"
                    />
                    {cioErrors.companyName ? (
                      <span className="cio-field-error">{cioErrors.companyName}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Industry Verticals *</span>
                    <select
                      value={industryVertical}
                      data-cio-field="industryVertical"
                      onChange={(event) => {
                        setIndustryVertical(event.target.value);
                        clearCioError('industryVertical');
                      }}
                    >
                      <option value="">Industry Verticals</option>
                      <option>Banking &amp; Financial Services</option>
                      <option>Technology</option>
                      <option>Manufacturing</option>
                      <option>Healthcare</option>
                      <option>Retail</option>
                      <option>Government</option>
                      <option>Other</option>
                    </select>
                    {cioErrors.industryVertical ? (
                      <span className="cio-field-error">{cioErrors.industryVertical}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Your Job Title *</span>
                    <input
                      value={jobTitle}
                      data-cio-field="jobTitle"
                      onChange={(event) => {
                        setJobTitle(event.target.value);
                        clearCioError('jobTitle');
                      }}
                      placeholder="Enter your job title"
                    />
                    {cioErrors.jobTitle ? (
                      <span className="cio-field-error">{cioErrors.jobTitle}</span>
                    ) : null}
                  </label>
                  <label className="registration-label cio-personal-email-label">
                    <span>Your Personal Email Id *</span>
                    <input
                      type="email"
                      value={personalEmail}
                      data-cio-field="personalEmail"
                      onChange={(event) => {
                        setPersonalEmail(event.target.value);
                        clearCioError('personalEmail');
                      }}
                      placeholder="Enter your personal email"
                    />
                    {cioErrors.personalEmail ? (
                      <span className="cio-field-error">{cioErrors.personalEmail}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Your Official Email Id *</span>
                    <input
                      type="email"
                      value={officialEmail}
                      data-cio-field="officialEmail"
                      onChange={(event) => {
                        setOfficialEmail(event.target.value);
                        clearCioError('officialEmail');
                      }}
                      placeholder="Enter your official email"
                    />
                    {cioErrors.officialEmail ? (
                      <span className="cio-field-error">{cioErrors.officialEmail}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>Country *</span>
                    <select
                      value={registrationCountry}
                      data-cio-field="country"
                      onChange={(event) => {
                        setRegistrationCountry(event.target.value);
                        setRegistrationState('');
                        setRegistrationCity('');
                        clearCioError('country');
                      }}
                    >
                      <option value="">Country</option>
                      {countries.map((countryItem) => (
                        <option key={countryItem.isoCode} value={countryItem.name}>
                          {countryItem.name}
                        </option>
                      ))}
                    </select>
                    {cioErrors.country ? (
                      <span className="cio-field-error">{cioErrors.country}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>State *</span>
                    <select
                      value={registrationState}
                      disabled={!registrationCountry || states.length === 0}
                      data-cio-field="state"
                      onChange={(event) => {
                        setRegistrationState(event.target.value);
                        setRegistrationCity('');
                        clearCioError('state');
                      }}
                    >
                      <option value="">
                        {!registrationCountry
                          ? 'First select country'
                          : states.length === 0
                            ? 'No states available'
                            : 'Select state'}
                      </option>
                      {states.map((stateItem) => (
                        <option key={stateItem.isoCode} value={stateItem.name}>
                          {stateItem.name}
                        </option>
                      ))}
                    </select>
                    {cioErrors.state ? (
                      <span className="cio-field-error">{cioErrors.state}</span>
                    ) : null}
                  </label>
                  <label className="registration-label">
                    <span>City *</span>
                    <select
                      value={registrationCity}
                      disabled={!registrationState || cities.length === 0}
                      data-cio-field="city"
                      onChange={(event) => {
                        setRegistrationCity(event.target.value);
                        clearCioError('city');
                      }}
                    >
                      <option value="">
                        {!registrationState
                          ? 'First select state'
                          : cities.length === 0
                            ? 'No cities available'
                            : 'Select city'}
                      </option>
                      {cities.map((cityItem) => (
                        <option
                          key={`${cityItem.name}-${cityItem.latitude ?? ''}`}
                          value={cityItem.name}
                        >
                          {cityItem.name}
                        </option>
                      ))}
                    </select>
                    {cioErrors.city ? (
                      <span className="cio-field-error">{cioErrors.city}</span>
                    ) : null}
                  </label>
                  <div className="registration-label">
                    <span>Your Mobile Number *</span>
                    <div className="cio-mobile-row">
                      <select
                        className="registration-country-select"
                        value={phoneCountry}
                        data-cio-field="phoneCountry"
                        onChange={(event) => {
                          setPhoneCountry(event.target.value as Country | '');
                          clearCioError('phoneCountry');
                        }}
                      >
                        <option value="">Code</option>
                        {phoneCountries.map((countryItem) => (
                          <option key={countryItem.code} value={countryItem.code}>
                            {countryItem.name} {countryItem.dialCode}
                          </option>
                        ))}
                      </select>
                      <input
                        value={phone}
                        inputMode="numeric"
                        maxLength={15}
                        data-cio-field="phone"
                        onChange={(event) => {
                          setPhone(event.target.value.replace(/[^0-9]/g, '').slice(0, 15));
                          clearCioError('phone');
                        }}
                        placeholder="Enter mobile number"
                      />
                    </div>
                    {cioErrors.phoneCountry ? (
                      <span className="cio-field-error">{cioErrors.phoneCountry}</span>
                    ) : null}
                    {cioErrors.phone ? (
                      <span className="cio-field-error">{cioErrors.phone}</span>
                    ) : null}
                  </div>
                  <label className="registration-label">
                    <span>Your Landline Number</span>
                    <input
                      value={landlineNumber}
                      inputMode="numeric"
                      maxLength={15}
                      onChange={(event) =>
                        setLandlineNumber(event.target.value.replace(/[^0-9]/g, '').slice(0, 15))
                      }
                      placeholder="Enter landline number"
                    />
                  </label>
                  <label className="registration-label cio-message-field">
                    <span>Your Message / Suggestion *</span>
                    <textarea
                      value={message}
                      data-cio-field="message"
                      onChange={(event) => {
                        setMessage(event.target.value);
                        clearCioError('message');
                      }}
                      placeholder="Enter your message or suggestion"
                    />
                    {cioErrors.message ? (
                      <span className="cio-field-error">{cioErrors.message}</span>
                    ) : null}
                  </label>
                  <div className="registration-full-width">
                    <label className="registration-consent">
                      <input
                        type="checkbox"
                        checked={sponsorConsent}
                        data-cio-field="sponsorConsent"
                        onChange={(event) => {
                          setSponsorConsent(event.target.checked);
                          clearCioError('sponsorConsent');
                        }}
                      />
                      <span>
                        I agree to my contact data being passed to sponsors to contact me as
                        follow-up from my attendance of CIO CROWN 2026 *
                      </span>
                    </label>
                    {cioErrors.sponsorConsent ? (
                      <span className="cio-field-error cio-consent-error">
                        {cioErrors.sponsorConsent}
                      </span>
                    ) : null}
                  </div>
                  <div className="registration-button-wrap">
                    <button type="submit" className="registration-btn" disabled={loading}>
                      {loading ? 'Submitting...' : 'Submit'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSubmit} className="registration-form">
                  <label className="registration-label">
                    Name*
                    <input
                      type="text"
                      placeholder="Full name"
                      value={name}
                      pattern="^[A-Za-z\s]+$"
                      title="Only alphabets are allowed"
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.replace(/[^A-Za-z\s]/g, '');
                      }}
                      onChange={(e) => {
                        setName(e.target.value);

                        if (errors.name) {
                          setErrors({
                            ...errors,
                            name: undefined,
                          });
                        }
                      }}
                    />
                    {errors.name && <div className="registration-error">{errors.name}</div>}
                  </label>

                  <label className="registration-label">
                    Email*
                    <input
                      type="email"
                      placeholder="your@company.com"
                      value={email}
                      pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                      title="Enter a valid email address"
                      onChange={(e) => {
                        setEmail(e.target.value);

                        if (errors.email) {
                          setErrors({
                            ...errors,
                            email: undefined,
                          });
                        }
                      }}
                    />
                    {errors.email && <div className="registration-error">{errors.email}</div>}
                  </label>

                  <label className="registration-label" htmlFor="registration-country-code">
                    Country Code*
                    <CountryCodeSelect
                      id="registration-country-code"
                      value={country}
                      menuPlacement="bottom"
                      disabled={loading}
                      onChange={(nextCountry) => {
                        setCountry(nextCountry ?? 'IN');

                        if (errors.countryCode) {
                          setErrors({
                            ...errors,
                            countryCode: undefined,
                          });
                        }
                      }}
                    />
                    {errors.countryCode && (
                      <div className="registration-error">{errors.countryCode}</div>
                    )}
                  </label>

                  <label className="registration-label">
                    Phone Number*
                    <input
                      type="tel"
                      name="phoneNumber"
                      placeholder="9XXXXXXXX0"
                      value={phone}
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      title="Enter exactly 10 digit phone number"
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value
                          .replace(/[^0-9]/g, '')
                          .slice(0, 10);
                      }}
                      onChange={(e) => {
                        setPhone(e.target.value);

                        if (errors.phone) {
                          setErrors({
                            ...errors,
                            phone: undefined,
                          });
                        }
                      }}
                    />
                    {errors.phone && <div className="registration-error">{errors.phone}</div>}
                  </label>

                  <label className="registration-label">
                    Organization*
                    <input
                      type="text"
                      placeholder="Company name"
                      value={organization}
                      required
                      onChange={(e) => {
                        setOrganization(e.target.value);

                        if (errors.organization) {
                          setErrors({
                            ...errors,
                            organization: undefined,
                          });
                        }
                      }}
                    />
                    {errors.organization && (
                      <div className="registration-error">{errors.organization}</div>
                    )}
                  </label>

                  {/* <label className="registration-label">
                  Select Event*
                  <select
                    value={selectedEvent}
                    onChange={(e) => {
                      setSelectedEvent(e.target.value || '');

                      if (errors.selectedEvent) {
                        setErrors({
                          ...errors,
                          selectedEvent: undefined,
                        });
                      }
                    }}
                  >
                    <option value="">-- Select an event --</option>

                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                  {errors.selectedEvent && (
                    <div className="registration-error">{errors.selectedEvent}</div>
                  )}
                </label> */}

                  <div className="registration-button-wrap">
                    <button
                      type="submit"
                      className="registration-btn"
                      disabled={
                        loading ||
                        !!errors.name ||
                        !!errors.email ||
                        !!errors.countryCode ||
                        !!errors.phone ||
                        !!errors.organization ||
                        !!errors.selectedEvent ||
                        !name ||
                        !email ||
                        !country ||
                        !getDialCodeFromCountry(country) ||
                        phone.length !== 10 ||
                        !organization.trim() ||
                        !selectedEvent
                      }
                    >
                      {loading ? 'Submitting...' : 'Submit'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
        {!isEventsLoading ? (
          <div className="registration-back-row">
            <BackToHomeButton />
          </div>
        ) : null}
      </div>
    </section>
  );
}
