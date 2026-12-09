'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { fetchWebsitePageBySlug, getWebsitePageHeroImage } from '@/services/pages.service';

const FALLBACK_HERO_IMAGE = '/assets/home/heroimg2.png';

export default function HeroSection() {
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadHeroBanner() {
      try {
        const response = await fetchWebsitePageBySlug('hero-banner');

        if (!response.success || !response.data) {
          throw new Error(response.message || 'Unable to load the hero banner.');
        }

        const image = getWebsitePageHeroImage(response.data);
        if (!image) throw new Error('The hero-banner page did not include a usable image.');
        if (isMounted) setHeroImage(image);
      } catch (error: unknown) {
        if (isMounted) {
          setHeroImage(FALLBACK_HERO_IMAGE);
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load the dynamic hero banner.',
          );
        }
      }
    }

    void loadHeroBanner();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="hero-section">
      {loadError ? (
        <p className="sr-only" role="status">
          {loadError} Showing the default banner.
        </p>
      ) : null}
      <div className="hero-image-only relative animate__animated animate__jackInTheBox">
        {heroImage ? (
          <Image
            src={heroImage}
            alt="Hero Banner"
            width={1920}
            height={1000}
            priority
            unoptimized
            className={`hero-image ${isLoading ? 'invisible' : ''}`}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              if (heroImage !== FALLBACK_HERO_IMAGE) {
                setHeroImage(FALLBACK_HERO_IMAGE);
                setLoadError('The dynamic hero image could not be loaded.');
              } else {
                setIsLoading(false);
              }
            }}
          />
        ) : null}
        {isLoading ? (
          <div
            className="absolute inset-0 flex items-center justify-center"
            role="status"
            aria-label="Loading hero banner"
          >
            <span
              aria-hidden="true"
              className="h-12 w-12 animate-spin rounded-full border-4 border-[#f1dada] border-t-[#8e0101]"
            />
            <span className="sr-only">Loading hero banner...</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
