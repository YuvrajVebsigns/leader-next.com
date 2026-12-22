'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { usePathname } from 'next/navigation';
import { fetchWebsitePages, type WebsitePageSummary } from '@/services/pages.service';

const winnerLinks = [
  { label: 'Winner 2026', href: '/winners/winner-2026' },
  { label: 'Winner 2025', href: '/winners/winner-2025' },
  { label: 'Winner 2024', href: '/winners/winner-2024' },
  { label: 'Winner 2023', href: '/winners/winner-2023' },
];

const speakerLinks = [
  { label: 'Speaker 2025', href: '/speakers/speaker-2025' },
  { label: 'Speaker 2024', href: '/speakers/speaker-2024' },
  { label: 'Speaker 2023', href: '/speakers/speaker-2023' },
];

const partnerLinks = [
  { label: 'Partners 2025', href: '/partners/partner-2025' },
  { label: 'Partners 2024', href: '/partners/Partner-2024' },
  { label: 'Partners 2023', href: '/partners/Partner-2023' },
];

function getJuryPageLinks(pages: WebsitePageSummary[]) {
  return pages
    .filter(
      (page) =>
        /^jury(?:-|$)/i.test(page.slug) &&
        (!page.status || page.status.toUpperCase() === 'PUBLISHED'),
    )
    .map((page) => ({
      label: page.title.trim() || page.slug,
      href: `/jury/${encodeURIComponent(page.slug)}`,
    }))
    .sort((left, right) => {
      const leftYear = Number(left.href.match(/(?:19|20)\d{2}$/)?.[0] ?? 0);
      const rightYear = Number(right.href.match(/(?:19|20)\d{2}$/)?.[0] ?? 0);
      return rightYear - leftYear || left.label.localeCompare(right.label);
    });
}

export default function Navbar() {
  type DropdownName = 'about' | 'winners' | 'speakers' | 'partners' | 'jury';

  const pathname = usePathname();

  const [isHidden, setIsHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownName | null>(null);
  const [juryLinks, setJuryLinks] = useState<ReturnType<typeof getJuryPageLinks>>([]);
  const navbarRef = useRef<HTMLElement>(null);

  const dropdownCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isWinnerPage = pathname.startsWith('/winners');
  const isAboutPage = pathname.startsWith('/aboutus');
  const isSpeakerPage = pathname.startsWith('/speakers');
  const isPartnerPage = pathname.startsWith('/partners');
  const isJuryPage = pathname.startsWith('/jury');

  const openDropdownMenu = (dropdown: DropdownName) => {
    if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
    dropdownCloseTimer.current = null;
    setOpenDropdown(dropdown);
  };

  const closeDropdownMenu = (dropdown: DropdownName) => {
    if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
    dropdownCloseTimer.current = setTimeout(() => {
      setOpenDropdown((currentDropdown) => (currentDropdown === dropdown ? null : currentDropdown));
      dropdownCloseTimer.current = null;
    }, 140);
  };

  const handleDropdownMouseEnter = (dropdown: DropdownName) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    openDropdownMenu(dropdown);
  };

  const handleDropdownMouseLeave = (dropdown: DropdownName) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    closeDropdownMenu(dropdown);
  };

  const toggleDropdownMenu = (dropdown: DropdownName, event: MouseEvent<HTMLButtonElement>) => {
    if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
    dropdownCloseTimer.current = null;

    const hoverPointerClick =
      event.detail > 0 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    setOpenDropdown((currentDropdown) =>
      hoverPointerClick || currentDropdown !== dropdown ? dropdown : null,
    );
  };

  const closeAllMenus = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setIsHidden(false);
    if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
    dropdownCloseTimer.current = null;
  };

  useEffect(() => {
    let isMounted = true;

    async function loadJuryPages() {
      try {
        const pages = await fetchWebsitePages();
        const links = getJuryPageLinks(pages);

        if (isMounted) {
          setJuryLinks(links);
        }
      } catch {
        if (isMounted) setJuryLinks([]);
      }
    }

    void loadJuryPages();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsHidden(currentScrollY > lastScrollY && currentScrollY > 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);

      if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
    };
  }, [lastScrollY]);

  useEffect(() => {
    if (!mobileOpen && !openDropdown) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || navbarRef.current?.contains(event.target)) return;

      if (window.matchMedia('(max-width: 992px)').matches) setMobileOpen(false);
      setOpenDropdown(null);
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [mobileOpen, openDropdown]);

  return (
    <header
      ref={navbarRef}
      className={`navbar ${isHidden ? 'navbar-hide' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
    >
      <div className="navbar-container">
        {/* <Link href="/" className="navbar-logo" onClick={closeAllMenus}>
          <Image
            src="/assets/logo/leader-next-logo.png"
            alt="Leader Next"
            width={100}
            height={200}
            priority
          />
        </Link> */}
        <Link href="/" className="footer-logo1">
          <Image
            src="/assets/logo/leader-next-logo.png"
            alt="Core Media"
            width={300}
            height={65}
            priority
          />
        </Link>

        <nav
          className={`navbar-menu ${mobileOpen ? 'open' : ''}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              if (dropdownCloseTimer.current) clearTimeout(dropdownCloseTimer.current);
              dropdownCloseTimer.current = null;
              setOpenDropdown(null);
            }
          }}
        >
          {/* <Link
            href="/"
            className={`nav-link ${pathname === '/' && activeHash === '' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Home
          </Link> */}

          {/* =================================================
              ABOUT US
          ================================================= */}

          <div
            className={`nav-dropdown ${openDropdown === 'about' ? 'open' : ''}`}
            onMouseEnter={() => handleDropdownMouseEnter('about')}
            onMouseLeave={() => handleDropdownMouseLeave('about')}
          >
            <button
              type="button"
              className={`nav-link ${isAboutPage ? 'active' : ''}`}
              aria-expanded={openDropdown === 'about'}
              onClick={(event) => toggleDropdownMenu('about', event)}
            >
              About Us
              <ChevronDown size={16} />
            </button>

            {openDropdown === 'about' && (
              <div
                className="mega-panel about-dropdown-panel"
                onMouseEnter={() => handleDropdownMouseEnter('about')}
                onMouseLeave={() => handleDropdownMouseLeave('about')}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      <li>
                        <a
                          href="https://core-mediagroup.com"
                          className="mega-item"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closeAllMenus}
                        >
                          <span className="mega-icon" aria-hidden />
                          <span>CORE Media Group</span>
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/process"
            className={`nav-link ${pathname === '/process' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Process
          </Link>

          <div
            className={`nav-dropdown ${openDropdown === 'partners' ? 'open' : ''}`}
            onMouseEnter={() => handleDropdownMouseEnter('partners')}
            onMouseLeave={() => handleDropdownMouseLeave('partners')}
          >
            <button
              type="button"
              className={`nav-link ${isPartnerPage ? 'active' : ''}`}
              aria-expanded={openDropdown === 'partners'}
              onClick={(event) => toggleDropdownMenu('partners', event)}
            >
              Partners
              <ChevronDown size={16} />
            </button>

            {openDropdown === 'partners' && (
              <div
                className="mega-panel"
                onMouseEnter={() => handleDropdownMouseEnter('partners')}
                onMouseLeave={() => handleDropdownMouseLeave('partners')}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {partnerLinks.map((partner) => (
                        <li key={partner.href}>
                          <Link
                            href={partner.href}
                            className={`mega-item ${pathname === partner.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{partner.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* <Link
            href="/blog"
            className={`nav-link ${pathname === '/blog' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Blog
          </Link>

          <Link
            href="/events"
            className={`nav-link ${pathname === '/events' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Event
          </Link> */}

          <div
            className={`nav-dropdown ${openDropdown === 'winners' ? 'open' : ''}`}
            onMouseEnter={() => handleDropdownMouseEnter('winners')}
            onMouseLeave={() => handleDropdownMouseLeave('winners')}
          >
            <button
              type="button"
              className={`nav-link ${isWinnerPage ? 'active' : ''}`}
              aria-expanded={openDropdown === 'winners'}
              onClick={(event) => toggleDropdownMenu('winners', event)}
            >
              Winners
              <ChevronDown size={16} />
            </button>

            {openDropdown === 'winners' && (
              <div
                className="mega-panel"
                onMouseEnter={() => handleDropdownMouseEnter('winners')}
                onMouseLeave={() => handleDropdownMouseLeave('winners')}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {winnerLinks.slice(0, 5).map((winner) => (
                        <li key={winner.href}>
                          <Link
                            href={winner.href}
                            className={`mega-item ${pathname === winner.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{winner.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mega-column">
                    <ul>
                      {winnerLinks.slice(5).map((winner) => (
                        <li key={winner.href}>
                          <Link
                            href={winner.href}
                            className={`mega-item ${pathname === winner.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{winner.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div
            className={`nav-dropdown ${openDropdown === 'speakers' ? 'open' : ''}`}
            onMouseEnter={() => handleDropdownMouseEnter('speakers')}
            onMouseLeave={() => handleDropdownMouseLeave('speakers')}
          >
            <button
              type="button"
              className={`nav-link ${isSpeakerPage ? 'active' : ''}`}
              aria-expanded={openDropdown === 'speakers'}
              onClick={(event) => toggleDropdownMenu('speakers', event)}
            >
              Speakers
              <ChevronDown size={16} />
            </button>

            {openDropdown === 'speakers' && (
              <div
                className="mega-panel"
                onMouseEnter={() => handleDropdownMouseEnter('speakers')}
                onMouseLeave={() => handleDropdownMouseLeave('speakers')}
              >
                <div className="mega-inner">
                  <div className="mega-column">
                    <ul>
                      {speakerLinks.slice(0, 5).map((speaker) => (
                        <li key={speaker.href}>
                          <Link
                            href={speaker.href}
                            className={`mega-item ${pathname === speaker.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{speaker.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mega-column">
                    <ul>
                      {speakerLinks.slice(5).map((speaker) => (
                        <li key={speaker.href}>
                          <Link
                            href={speaker.href}
                            className={`mega-item ${pathname === speaker.href ? 'active' : ''}`}
                            onClick={closeAllMenus}
                          >
                            <span className="mega-icon" aria-hidden />
                            <span>{speaker.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
          {juryLinks.length > 0 ? (
            <div
              className={`nav-dropdown ${openDropdown === 'jury' ? 'open' : ''}`}
              onMouseEnter={() => handleDropdownMouseEnter('jury')}
              onMouseLeave={() => handleDropdownMouseLeave('jury')}
            >
              <button
                type="button"
                className={`nav-link ${isJuryPage ? 'active' : ''}`}
                aria-expanded={openDropdown === 'jury'}
                onClick={(event) => toggleDropdownMenu('jury', event)}
              >
                Jury <ChevronDown size={16} />
              </button>

              {openDropdown === 'jury' && (
                <div
                  className="mega-panel"
                  onMouseEnter={() => handleDropdownMouseEnter('jury')}
                  onMouseLeave={() => handleDropdownMouseLeave('jury')}
                >
                  <div className="mega-inner">
                    <div className="mega-column">
                      <ul>
                        {juryLinks.map((juryItem) => (
                          <li key={juryItem.href}>
                            <Link
                              href={juryItem.href}
                              className={`mega-item ${pathname === juryItem.href ? 'active' : ''}`}
                              onClick={closeAllMenus}
                            >
                              <span className="mega-icon" aria-hidden />
                              <span>{juryItem.label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : null}
          <Link
            href="/register"
            className={`nav-link ${pathname === '/register' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Registration
          </Link>
          <a
            href="https://temp-websites-dccai-2026-3wmeyh-84e647-139-59-19-185.sslip.io/nominate"
            className="nav-link"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeAllMenus}
          >
            Nomination
          </a>

          {/* <Link
            href="/contact-us"
            className={`nav-link ${pathname === '/contact-us' ? 'active' : ''}`}
            onClick={closeAllMenus}
          >
            Contact
          </Link> */}
        </nav>

        <div className="navbar-actions">
          <Link href="/contact-us" className="talk-btn" onClick={closeAllMenus}>
            <span>Contact Us</span>

            <div className="talk-btn-icon">
              <ArrowUpRight size={18} />
            </div>
          </Link>

          <button
            className={`menu-btn ${mobileOpen ? 'open' : ''}`}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((s) => !s);
              setIsHidden(false);
            }}
          >
            {mobileOpen ? <X size={22} strokeWidth={2} /> : <Menu size={22} strokeWidth={2} />}
          </button>
        </div>
      </div>
    </header>
  );
}
