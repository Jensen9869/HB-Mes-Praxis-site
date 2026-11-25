import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HERO_SLIDES, HeroSlide } from '../../data/heroSlides';
import { Button } from '../ui/Button';
import { ArrowRight, Users, Search } from 'lucide-react';
import { cn } from '../../lib/utils';

export const HeroCarousel: React.FC = () => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const touchEndY = useRef<number>(0);

  const slides: HeroSlide[] = HERO_SLIDES;
  const slideCount = slides.length;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goToSlide = (index: number) => {
    setCurrentSlideIndex(index);
  };

  // Single Owner Timer Architecture:
  // Automatically advances every 6.5 seconds; pauses on hover; restarts cleanly on slide change or hover leave.
  useEffect(() => {
    if (isHovered) return;

    const timer = setInterval(() => {
      nextSlide();
    }, 6500);

    return () => {
      clearInterval(timer);
    };
  }, [currentSlideIndex, isHovered, nextSlide]);

  // Mobile swipe gesture handlers with vertical scroll preservation
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchStartY.current = e.targetTouches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
    touchEndY.current = e.targetTouches[0].clientY;
  };

  const handleTouchEnd = () => {
    const deltaX = touchStartX.current - touchEndX.current;
    const deltaY = touchStartY.current - touchEndY.current;
    const threshold = 45;

    // Only swipe if horizontal motion exceeds threshold and is dominant over vertical scrolling
    if (Math.abs(deltaX) > threshold && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  const currentSlide = slides[currentSlideIndex];

  return (
    <section
      className="relative w-full h-[88vh] min-h-[580px] max-h-[850px] overflow-hidden bg-neutral-950 text-white select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="BM TeamHub Featured Teams Carousel"
    >
      {/* Background Image Slides (Smooth Crossfade + Subtle Ken Burns) */}
      <div className="absolute inset-0 z-0">
        {slides.map((slide, index) => {
          const isActive = index === currentSlideIndex;
          return (
            <div
              key={slide.id}
              className={cn(
                'absolute inset-0 transition-opacity ease-in-out',
                prefersReducedMotion ? 'duration-0' : 'duration-1000',
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              )}
            >
              <img
                src={slide.imageUrl}
                alt={slide.teamName}
                className={cn(
                  'w-full h-full object-cover object-center filter brightness-[0.42] contrast-[1.08]',
                  prefersReducedMotion
                    ? 'scale-100'
                    : cn(
                        'transition-transform duration-10000 ease-out',
                        isActive ? 'scale-105' : 'scale-100'
                      )
                )}
                referrerPolicy="no-referrer"
              />
              {/* Premium dark gradient overlays for maximum text legibility and contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-black/70" />
              <div className="absolute inset-0 bg-radial from-transparent via-neutral-950/30 to-neutral-950/80" />
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="relative z-20 h-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center">
        {/* Team Tag Indicator */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-xs font-semibold tracking-wide uppercase text-neutral-200 mb-6 transition-all duration-300">
          <span className="w-2 h-2 rounded-full bg-[#ea580c] animate-pulse" />
          <span>BM TeamHub</span>
          <span className="text-neutral-500">•</span>
          <span className="text-[#ea580c] font-bold">{currentSlide.teamName}</span>
        </div>

        {/* Authoritative Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.15] mb-5 sm:mb-6 transition-all duration-500">
          {currentSlide.headline}
        </h1>

        {/* Authoritative Subheading */}
        <p className="text-base sm:text-lg md:text-xl text-neutral-300 max-w-2xl font-normal leading-relaxed mb-8 sm:mb-10 transition-all duration-500">
          {currentSlide.subheading}
        </p>

        {/* Visible CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
          <Link to="/teamhub/teams" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto px-7 py-3.5 shadow-lg shadow-orange-950/50"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Explore Teams
            </Button>
          </Link>

          <Link to="/teamhub" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto px-7 py-3.5 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-md"
              icon={<Users className="w-4 h-4" />}
              iconPosition="left"
            >
              Meet the People
            </Button>
          </Link>

          <Link to="/teamhub/search" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto px-6 py-3.5 bg-neutral-900/80 hover:bg-neutral-800 border-neutral-700 text-white shadow-md backdrop-blur-md hover:border-orange-500/50 transition-all"
              icon={<Search className="w-4 h-4 text-[#ea580c]" />}
              iconPosition="left"
            >
              Search Members
            </Button>
          </Link>
        </div>
      </div>

      {/* Hero Bottom Navigation Dots (○ ● ○ ○ ○ ○ - No arrows, no play/pause) */}
      <div className="absolute bottom-8 left-0 right-0 z-30 flex flex-col items-center gap-3">
        <div
          className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10"
          role="tablist"
          aria-label="Carousel navigation dots"
        >
          {slides.map((slide, index) => {
            const isActive = index === currentSlideIndex;
            return (
              <button
                key={slide.id}
                onClick={() => goToSlide(index)}
                className={cn(
                  'transition-all duration-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#ea580c] focus:ring-offset-1 focus:ring-offset-black',
                  isActive
                    ? 'w-8 h-2.5 bg-[#ea580c]'
                    : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
                )}
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to slide ${index + 1}: ${slide.teamName}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
