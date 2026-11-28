'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  PhoneCall,
} from 'lucide-react';
import { SkeletonImage } from './ui/skeleton-image';
import {
  BUSINESS_INFO,
  SERVICE_ITEMS,
  ServiceCategoryFilter,
  filterServicesByCategory,
} from '../data/barbershopData';
import { SalonServiceIcon } from './SalonServiceIcon';
import './ServicesSection.css';

const CATEGORY_TABS: { id: ServiceCategoryFilter; label: string; count: string }[] = [
  { id: 'all', label: 'All Services', count: '06' },
  { id: 'hair', label: 'Hair & Colour', count: '02' },
  { id: 'skin', label: 'Skin & Beauty', count: '02' },
  { id: 'bridal', label: 'Bridal & Nails', count: '02' },
];

const SERVICE_VISUALS: Record<
  string,
  {
    image: string;
    alt: string;
    kicker: string;
    title: string;
    detail: string;
    highlights: string[];
  }
> = {
  'ladies-haircuts-styling': {
    image: '/assets/characters/services/ladies-haircut.png',
    alt: '3D woman showing glossy layered hair and a fresh bouncy blowout',
    kicker: 'Hair Studio',
    title: 'Haircuts & Blow-Dry',
    detail: 'Layer, feather, and step cuts shaped around your face with a silky salon blow-dry finish.',
    highlights: ['Layer & feather', 'Bouncy blow-dry'],
  },
  'hair-color-keratin': {
    image: '/assets/characters/services/ladies-color.png',
    alt: '3D woman with caramel balayage highlights and smooth shiny hair',
    kicker: 'Colour Atelier',
    title: 'Colour, Balayage & Keratin',
    detail: 'Dimensional balayage, ammonia-free gloss, keratin smoothing, and deep-nourishing hair spa.',
    highlights: ['Balayage & gloss', 'Keratin smoothing'],
  },
  'facials-skin-rituals': {
    image: '/assets/characters/services/ladies-facial.png',
    alt: '3D woman with glowing skin holding a luxury facial serum dropper',
    kicker: 'Skin Rituals',
    title: 'Facials & Hydra Glow',
    detail: 'Tailored clean-ups, hydra-glow facials, and gentle de-tan rituals for luminous, calm skin.',
    highlights: ['Hydra facial', 'De-tan radiance'],
  },
  'threading-waxing-care': {
    image: '/assets/characters/services/ladies-threading.png',
    alt: '3D woman with neatly shaped eyebrows holding a sleek salon mirror',
    kicker: 'Precision Care',
    title: 'Threading & Waxing',
    detail: 'Gentle eyebrow sculpting, Rica & chocolate waxing, and soothing post-care hydration.',
    highlights: ['Brow sculpting', 'Rica waxing'],
  },
  'bridal-party-makeup': {
    image: '/assets/characters/services/ladies-bridal.png',
    alt: '3D Indian bride-to-be in maroon and gold lehenga with soft glam bridal makeup',
    kicker: 'Bridal Studio',
    title: 'Bridal & Party Makeup',
    detail: 'HD & airbrush bridal artistry, floral bun styling, and graceful saree & dupatta draping.',
    highlights: ['HD & airbrush', 'Hair & draping'],
  },
  'manicure-pedicure-nails': {
    image: '/assets/characters/services/ladies-nails.png',
    alt: '3D woman admiring her freshly manicured glossy nails',
    kicker: 'Nail Lounge',
    title: 'Mani-Pedi & Nail Art',
    detail: 'Spa manicure & pedicure, cuticle care, long-wear gel polish, and custom festive nail art.',
    highlights: ['Spa mani-pedi', 'Gel & nail art'],
  },
};

export const ServicesSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryFilter>('all');
  const [activeCard, setActiveCard] = useState(0);
  const deckRef = useRef<HTMLDivElement>(null);
  const dragX = useRef(0);
  const dragFrame = useRef(0);
  const touchStart = useRef<{ x: number; y: number; axis: 'horizontal' | 'vertical' | null } | null>(
    null
  );
  const didSwipe = useRef(false);

  useEffect(() => () => cancelAnimationFrame(dragFrame.current), []);

  const paintDrag = () => {
    dragFrame.current = 0;
    const deck = deckRef.current;
    if (!deck) return;
    const x = dragX.current;
    deck.dataset.dragging = String(x !== 0);
    deck.style.setProperty('--deck-drag', `${x}px`);
    deck.style.setProperty('--deck-drag-tilt', `${x / 14}deg`);
    deck.style.setProperty('--deck-drag-z', `${-Math.abs(x) * 0.3}px`);
    deck.style.setProperty('--deck-reveal-next', String(x < 0 ? Math.min(1, Math.abs(x) / 72) : 0));
    deck.style.setProperty('--deck-reveal-prev', String(x > 0 ? Math.min(1, Math.abs(x) / 72) : 0));
  };

  const resetDrag = () => {
    cancelAnimationFrame(dragFrame.current);
    dragX.current = 0;
    paintDrag();
    touchStart.current = null;
  };

  const visibleServices = filterServicesByCategory(SERVICE_ITEMS, selectedCategory);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="atelier-services"
    >
      {/* Subtle Ambient Architectural Halo */}
      <div aria-hidden="true" className="atelier-services__halo" />

      <div className="site-container atelier-services__container">
        {/* Editorial Section Header + Underlined Category Filter */}
        <header className="atelier-services__header">
          <div className="atelier-services__heading-group">
            <div className="atelier-services__kicker">
              <span className="atelier-services__kicker-rule" aria-hidden="true" />
              <span>Nita&rsquo;s Salon Menu</span>
              <span aria-hidden="true">·</span>
              <span>Rajkot</span>
            </div>

            <h2 id="services-heading" className="atelier-services__title">
              Our <em>Services</em>
            </h2>

            <p className="atelier-services__subtitle">
              Bespoke hair, radiant skincare, and bridal artistry crafted in a calm, women-only studio.
            </p>
          </div>

          <nav
            role="tablist"
            aria-label="Filter salon services by category"
            className="atelier-services__tabs"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(tab.id);
                    setActiveCard(0);
                    resetDrag();
                  }}
                  className="atelier-services__tab"
                  data-active={isActive}
                >
                  <span>{tab.label}</span>
                  <span className="atelier-services__tab-count tabular-nums">{tab.count}</span>
                  {isActive && (
                    <motion.span
                      layoutId="atelier-services-tab-indicator"
                      className="atelier-services__tab-rule"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Redesigned Botanical Atelier Arch Folio Grid (Swipeable Deck on Mobile) */}
        <div
          ref={deckRef}
          className="atelier-service-grid"
          data-dragging="false"
          role="region"
          aria-label="Salon services — swipe left or right on mobile"
          onTouchStart={(event) => {
            resetDrag();
            didSwipe.current = false;
            if (event.touches.length !== 1 || window.innerWidth >= 768) return;
            touchStart.current = {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
              axis: null,
            };
          }}
          onTouchMove={(event) => {
            if (!touchStart.current || event.touches.length !== 1) return;
            const dx = event.touches[0].clientX - touchStart.current.x;
            const dy = event.touches[0].clientY - touchStart.current.y;
            if (!touchStart.current.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
              touchStart.current.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
            }
            if (touchStart.current.axis === 'horizontal') {
              didSwipe.current = true;
              dragX.current = Math.max(-120, Math.min(120, dx));
              if (!dragFrame.current) dragFrame.current = requestAnimationFrame(paintDrag);
            }
          }}
          onTouchEnd={() => {
            const direction = dragX.current < 0 ? 1 : -1;
            if (Math.abs(dragX.current) > 36) {
              setActiveCard(
                (current) => (current + direction + visibleServices.length) % visibleServices.length
              );
            }
            resetDrag();
          }}
          onTouchCancel={resetDrag}
          onClickCapture={(event) => {
            if (didSwipe.current) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {visibleServices.map((service, index) => {
            const isFeatured = Boolean(service.featuredOrangeCard);
            const visual = SERVICE_VISUALS[service.id];
            const offset = (index - activeCard + visibleServices.length) % visibleServices.length;
            const position =
              offset > visibleServices.length / 2 ? offset - visibleServices.length : offset;

            return (
              <motion.div
                key={service.id}
                layout="position"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="atelier-service-slot"
                data-active={position === 0}
                data-visible={Math.abs(position) <= 1}
                data-pos={position}
                style={
                  {
                    '--deck-position': position,
                    '--deck-depth': Math.abs(position),
                    '--deck-tilt': position === 0 ? 'var(--deck-drag-tilt, 0deg)' : '0deg',
                    '--deck-opacity': position === 0 ? 1 : 0,
                    zIndex: visibleServices.length - Math.abs(position),
                  } as React.CSSProperties
                }
              >
                <article className="atelier-service-card" data-featured={isFeatured}>
                  {/* Top Editorial Index & Quiet Duration Metadata */}
                  <div className="atelier-service-card__top">
                    <div className="atelier-service-card__index-wrap">
                      <span className="atelier-service-card__index tabular-nums">
                        {service.indexLabel}
                      </span>
                      {isFeatured && (
                        <>
                          <span className="atelier-service-card__dot" aria-hidden="true">·</span>
                          <span className="atelier-service-card__signature">Signature</span>
                        </>
                      )}
                    </div>

                    <div className="atelier-service-card__meta">
                      {service.duration && (
                        <span className="tabular-nums">{service.duration}</span>
                      )}
                      <span className="atelier-service-card__dot" aria-hidden="true">·</span>
                      <span className="atelier-service-card__icon" aria-hidden="true">
                        <SalonServiceIcon serviceId={service.id} size={15} />
                      </span>
                    </div>
                  </div>

                  {/* Sculpted Double-Arch Botanical Alcove + Character Portrait */}
                  <div className="atelier-service-card__stage">
                    <div className="atelier-service-card__arch" aria-hidden="true">
                      <span className="atelier-service-card__arch-inner" />
                    </div>
                    <div className="atelier-service-card__floor" aria-hidden="true" />
                    <SkeletonImage
                      skeletonVariant={
                        service.id === 'bridal-party-makeup' ? 'standing-bride' : 'standing-girl'
                      }
                      src={visual.image}
                      alt={visual.alt}
                      loading={Math.abs(position) <= 1 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      width="1024"
                      height="1024"
                    />
                  </div>

                  {/* Editorial Content Body */}
                  <div className="atelier-service-card__body">
                    <p className="atelier-service-card__kicker">{visual.kicker}</p>
                    <h3 className="atelier-service-card__title">{visual.title}</h3>
                    <p className="atelier-service-card__desc">{visual.detail}</p>

                    <div className="atelier-service-card__highlights">
                      {visual.highlights.map((item, idx) => (
                        <React.Fragment key={item}>
                          {idx > 0 && (
                            <span className="atelier-service-card__dot" aria-hidden="true">·</span>
                          )}
                          <span>{item}</span>
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="atelier-service-card__actions">
                      <a
                        href={`${BUSINESS_INFO.bookingUrl}?text=${encodeURIComponent(
                          `Hi Nita's Salon, I would like to book ${visual.title}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="atelier-service-card__cta group"
                      >
                        <span>Book this ritual</span>
                        <span className="atelier-service-card__cta-orb" aria-hidden="true">
                          <ArrowUpRight size={14} />
                        </span>
                      </a>

                      <a
                        href={BUSINESS_INFO.phoneHref}
                        aria-label={`Call for ${visual.title} pricing`}
                        className="atelier-service-card__call"
                      >
                        Call for rate
                      </a>
                    </div>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Swipe Controls */}
        <div className="atelier-services__mobile-nav md:hidden">
          <div className="atelier-services__mobile-controls">
            <button
              type="button"
              aria-label="Previous service"
              onClick={() =>
                setActiveCard((activeCard - 1 + visibleServices.length) % visibleServices.length)
              }
              className="atelier-services__nav-btn"
            >
              <ArrowLeft size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>

            <div className="atelier-services__dots" aria-label="Choose a service">
              {visibleServices.map((service, index) => (
                <button
                  key={service.id}
                  type="button"
                  aria-label={`Show ${service.title}`}
                  aria-pressed={activeCard === index}
                  onClick={() => setActiveCard(index)}
                  className="atelier-services__dot"
                  data-active={activeCard === index}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next service"
              onClick={() => setActiveCard((activeCard + 1) % visibleServices.length)}
              className="atelier-services__nav-btn"
            >
              <ArrowRight size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
          <p className="atelier-services__mobile-hint tabular-nums" aria-live="polite">
            Swipe to explore · {activeCard + 1} / {visibleServices.length}
          </p>
        </div>

        {/* Refined Editorial Consultation Banner */}
        <div className="atelier-services__concierge">
          <div className="atelier-services__concierge-copy">
            <p className="atelier-services__concierge-eyebrow">Private Consultation</p>
            <h3 className="atelier-services__concierge-title">
              Looking for a custom haircut, bridal trial, or skin ritual?
            </h3>
            <p className="atelier-services__concierge-desc">
              Every session at Nita&rsquo;s Salon is tailored to your hair texture, skin tone, and occasion.
            </p>
          </div>

          <div className="atelier-services__concierge-actions">
            <a
              href={BUSINESS_INFO.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="atelier-services__btn-primary"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Book on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a href={BUSINESS_INFO.phoneHref} className="atelier-services__btn-secondary">
              <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{BUSINESS_INFO.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
