'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Camera,
  Download,
  Flower2,
  Heart,
  MoveHorizontal,
  Shuffle,
  Sparkles,
  Wand2,
  Wind,
  X,
} from 'lucide-react';
import { FadeIn } from './FadeIn';
import '../HeroSection.css';
import { Magnet } from './Magnet';
import {
  LivingBridePortrait,
  type CompareMode,
  type LivingBrideHandle,
} from './LivingBridePortrait';
import {
  BRIDAL_OUTFITS,
  type BridalOutfitId,
  type LightingMood,
} from './bridal-data';

interface HeroSectionProps {
  onOpenContact: (prefill?: string) => void;
  revealToken?: number;
}

const LIGHTING_OPTIONS: Array<{ id: LightingMood; label: string }> = [
  { id: 'studio', label: 'Studio' },
  { id: 'golden', label: 'Golden Hour' },
  { id: 'candle', label: 'Candlelight' },
];

const SHORT_DRAPE_LABELS: Record<BridalOutfitId, string> = {
  olive: 'Olive',
  pastel: 'Blush',
  ivory: 'Ivory',
  emerald: 'Emerald',
};

export function HeroSection({ onOpenContact, revealToken = 0 }: HeroSectionProps) {
  const brideRef = useRef<LivingBrideHandle | null>(null);
  useEffect(() => {
    if (revealToken > 0) brideRef.current?.triggerWelcome();
  }, [revealToken]);

  const portraitStageRef = useRef<HTMLDivElement | null>(null);
  const [beforeMode, setBeforeMode] = useState(false);
  const [compareMode, setCompareMode] = useState<CompareMode>('lens');
  const [splitPosition, setSplitPosition] = useState(0.5);
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [ctaHovering, setCtaHovering] = useState(false);
  const [outfit, setOutfit] = useState<BridalOutfitId>('olive');
  const [lighting, setLighting] = useState<LightingMood>('studio');
  const [glowIntensity, setGlowIntensity] = useState(0.45);
  const [breezeOn, setBreezeOn] = useState(false);
  const [glowTrailOn, setGlowTrailOn] = useState(false);
  const [cameraFlash, setCameraFlash] = useState(false);
  const [snapshot, setSnapshot] = useState<{
    dataUrl: string;
    outfitLabel: string;
    lightingLabel: string;
  } | null>(null);
  const [reactionNote, setReactionNote] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const announceReaction = useCallback((msg: string) => {
    setReactionNote(msg);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setReactionNote(null), 2600);
  }, []);

  const activeOutfit = BRIDAL_OUTFITS.find((o) => o.id === outfit) ?? BRIDAL_OUTFITS[0];
  const activeLighting = LIGHTING_OPTIONS.find((l) => l.id === lighting) ?? LIGHTING_OPTIONS[0];

  const handleCaptureLook = useCallback(() => {
    setCameraFlash(true);
    window.setTimeout(() => setCameraFlash(false), 280);
    const dataUrl = brideRef.current?.captureSnapshot({
      outfitLabel: activeOutfit.label,
      lightingLabel: activeLighting.label,
    });
    if (dataUrl) {
      setSnapshot({
        dataUrl,
        outfitLabel: activeOutfit.label,
        lightingLabel: activeLighting.label,
      });
      announceReaction(`Captured ${activeOutfit.label} look card`);
    }
  }, [activeOutfit.label, activeLighting.label, announceReaction]);

  const handleSurpriseStyle = useCallback(() => {
    const otherOutfits = BRIDAL_OUTFITS.filter((o) => o.id !== outfit);
    const nextOutfit = otherOutfits[Math.floor(Math.random() * otherOutfits.length)];
    const nextLight = LIGHTING_OPTIONS[Math.floor(Math.random() * LIGHTING_OPTIONS.length)];
    setBeforeMode(false);
    setOutfit(nextOutfit.id);
    setLighting(nextLight.id);
    setGlowIntensity(Number((0.4 + Math.random() * 0.55).toFixed(2)));
    brideRef.current?.triggerPetals();
    announceReaction(`Surprise edit: ${nextOutfit.label} · ${nextLight.label}`);
  }, [outfit, announceReaction]);

  // Drag handler for Split Wipe comparison curtain
  useEffect(() => {
    if (!draggingSplit) return;
    const onMove = (e: PointerEvent) => {
      const stage = portraitStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      setSplitPosition(Math.max(0.08, Math.min(0.92, ratio)));
    };
    const onUp = () => setDraggingSplit(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [draggingSplit]);

  // Quick studio keyboard shortcuts when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const hero = document.getElementById('top');
      if (!hero || hero.closest('[inert]')) return;
      const bounds = hero.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (
        (e.target as HTMLElement | null)?.isContentEditable ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT'
      ) {
        return;
      }
      if (e.key === '1') setOutfit('olive');
      else if (e.key === '2') setOutfit('pastel');
      else if (e.key === '3') setOutfit('ivory');
      else if (e.key === '4') setOutfit('emerald');
      else if (e.key.toLowerCase() === 'p') brideRef.current?.triggerPetals();
      else if (e.key.toLowerCase() === 'k') brideRef.current?.triggerKiss();
      else if (e.key.toLowerCase() === 's') brideRef.current?.triggerSparkle();
      else if (e.key.toLowerCase() === 'b') setBreezeOn((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const radiancePct = Math.round(glowIntensity * 100);

  return (
    <section
      id="top"
      data-lighting={lighting}
      aria-label="Interactive bridal styling studio"
      className="bridal-studio relative min-h-screen lg:h-screen flex flex-col justify-between transition-colors duration-700 overflow-hidden"
      style={{ overflowX: 'clip' }}
    >
      {/* Subtle Studio Camera Flash Overlay on Snap Look */}
      <AnimatePresence>
        {cameraFlash && (
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-50 bg-white"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Concentric Botanical Arch centered behind the Bride */}
      <div
        aria-hidden="true"
        className="bridal-arch pointer-events-none select-none absolute left-1/2 -translate-x-1/2 bottom-0 w-[min(92vw,680px)] h-[93%] rounded-t-full transition-all duration-700"
      >
        <div className="bridal-arch__inner absolute inset-3.5 sm:inset-5 bottom-0 rounded-t-full" />
      </div>

      {/* Main 3-Zone Editorial Hero Grid */}
      <div className="studio-grid relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-8 lg:pt-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-8 lg:gap-6 lg:pointer-events-none">
        {/* LEFT SIDE: Unboxed Haute-Couture Editorial Masthead */}
        <div className="studio-intro flex flex-col items-start lg:self-center lg:-mt-8 max-w-[375px] pointer-events-auto">
          <FadeIn delay={0} y={14}>
            <div className="studio-kicker flex items-center gap-3 mb-5">
              <span className="studio-kicker__rule" aria-hidden="true" />
              <span className="studio-kicker__text">Nita&rsquo;s Salon</span>
              <span className="studio-kicker__sep" aria-hidden="true">·</span>
              <span className="studio-kicker__text">Rajkot</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.1} y={24}>
            <h1 className="studio-headline font-serif-editorial">
              <span className="studio-headline__line">Your day,</span>
              <span className="studio-headline__line studio-headline__line--italic">
                timelessly
              </span>
              <span className="studio-headline__line">
                beautiful<span className="studio-headline__dot">.</span>
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.22} y={18}>
            <p className="studio-subcopy mt-5">
              Still you &mdash; only more luminous. Bespoke bridal hair, skin artistry &amp; couture draping tailored to your light.
            </p>
          </FadeIn>

          <FadeIn delay={0.32} y={16} className="mt-7 flex flex-wrap items-center gap-5">
            <Magnet padding={44} strength={4}>
              <button
                type="button"
                onClick={() =>
                  onOpenContact(
                    `Interested in ${activeOutfit.label} bridal look (${activeLighting.label} lighting, ${radiancePct}% radiance).`
                  )
                }
                onPointerEnter={() => setCtaHovering(true)}
                onPointerLeave={() => setCtaHovering(false)}
                className="studio-cta-primary group cursor-pointer inline-flex items-center gap-4 rounded-full pl-6 pr-2 py-2 text-sm font-medium tracking-wide transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Plan your bridal look</span>
                <span className="studio-cta-primary__orb w-9 h-9 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </Magnet>

            <button
              type="button"
              onClick={handleSurpriseStyle}
              aria-label="Try a surprise bridal look combination"
              className="studio-shuffle-link group cursor-pointer inline-flex items-center gap-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180" />
              <span>Surprise edit</span>
            </button>
          </FadeIn>

          <FadeIn delay={0.44} y={14} className="studio-footnote mt-8 w-full max-w-[310px]">
            <div className="studio-footnote__row">
              <span>The Bridal Edit</span>
              <span aria-hidden="true">·</span>
              <span>Private Appointments</span>
            </div>
          </FadeIn>
        </div>

        {/* Center Spacer on desktop for the Living Bride Portrait */}
        <div className="hidden lg:block lg:w-[clamp(390px,35vw,520px)] pointer-events-none" />

        {/* RIGHT SIDE: Weightless, Zero-Box Editorial Atelier Controls */}
        <FadeIn delay={0.18} y={16} className="studio-atelier pointer-events-auto">
          <div className="studio-atelier__inner" aria-labelledby="studio-atelier-title">
            <header className="studio-atelier__head">
              <p className="studio-atelier__eyebrow">Live Bridal Studio</p>
              <h2 id="studio-atelier-title" className="studio-atelier__title font-serif-editorial">
                Curate <em>her look</em>
              </h2>
            </header>

            {/* 1. Couture Drape — Tactile Circular Swatch Medallions */}
            <fieldset className="studio-atelier__group">
              <div className="studio-atelier__label-row">
                <legend className="studio-atelier__label">Couture Drape</legend>
                <span className="studio-atelier__value font-serif-editorial">
                  {activeOutfit.label}
                </span>
              </div>

              <div className="studio-drape-row" role="radiogroup" aria-label="Select bridal lehenga drape">
                {BRIDAL_OUTFITS.map((item) => {
                  const isSelected = outfit === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`Switch lehenga to ${item.label}`}
                      onClick={() => {
                        setBeforeMode(false);
                        setOutfit(item.id);
                        announceReaction(`Couture drape: ${item.label}`);
                      }}
                      className="studio-drape-btn group"
                      data-active={isSelected}
                    >
                      <span className="studio-drape-btn__ring-wrap">
                        {isSelected && (
                          <motion.span
                            layoutId="active-drape-orbit"
                            className="studio-drape-btn__orbit"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="studio-drape-btn__disc"
                          style={{
                            background: `radial-gradient(circle at 32% 28%, ${item.accent}66 0%, ${item.swatch} 54%, ${item.swatch} 100%)`,
                          }}
                        />
                      </span>
                      <span className="studio-drape-btn__name">
                        {SHORT_DRAPE_LABELS[item.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Ambience Lighting — Unboxed Editorial Hairline Tabs */}
            <fieldset className="studio-atelier__group">
              <div className="studio-atelier__label-row">
                <legend className="studio-atelier__label">Lighting Mood</legend>
              </div>

              <div className="studio-mood-tabs" role="radiogroup" aria-label="Select studio lighting mood">
                {LIGHTING_OPTIONS.map((option) => {
                  const isSelected = lighting === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setLighting(option.id);
                        announceReaction(`${option.label} lighting`);
                      }}
                      className="studio-mood-tab"
                      data-active={isSelected}
                    >
                      <span>{option.label}</span>
                      {isSelected && (
                        <motion.span
                          layoutId="active-lighting-rule"
                          className="studio-mood-tab__rule"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Skin Radiance — Ultra-Slim Brass Fader */}
            <div className="studio-atelier__group">
              <div className="studio-atelier__label-row">
                <label htmlFor="studio-radiance" className="studio-atelier__label">
                  Skin Radiance
                </label>
                <output
                  htmlFor="studio-radiance"
                  className="studio-atelier__metric tabular-nums"
                >
                  {radiancePct}%
                </output>
              </div>

              <div className="studio-fader">
                <input
                  id="studio-radiance"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={glowIntensity}
                  onChange={(event) => setGlowIntensity(Number(event.target.value))}
                  style={{
                    background: `linear-gradient(to right, var(--hero-accent) ${radiancePct}%, var(--hero-track) ${radiancePct}%)`,
                  }}
                />
              </div>
            </div>

            {/* 4. Editorial Link — Open Hairline Anchor */}
            <a className="studio-atelier__story-link group" href="#gallery">
              <span>Explore bridal stories</span>
              <ArrowUpRight
                aria-hidden="true"
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>
        </FadeIn>
      </div>

      {/* Single Full Waist-Up Living Bridal Portrait + Optional Split Wipe Curtain (PRESERVED) */}
      <div
        ref={portraitStageRef}
        className="studio-portrait relative mx-auto w-[min(92vw,420px)] lg:mx-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:bottom-0 z-10 lg:w-[clamp(440px,73vh,610px)]"
      >
        <FadeIn delay={0.25} y={32}>
          <LivingBridePortrait
            ref={brideRef}
            beforeMode={beforeMode}
            compareMode={compareMode}
            splitPosition={splitPosition}
            ctaHovering={ctaHovering}
            outfit={outfit}
            lighting={lighting}
            glowIntensity={glowIntensity}
            breezeOn={breezeOn}
            glowTrailOn={glowTrailOn}
            onOutfitCycle={(next) => setOutfit(next)}
            onReaction={announceReaction}
          />
        </FadeIn>

        {/* Interactive Split-Wipe Silk Curtain Handle (when Before + Split Wipe active) */}
        {beforeMode && compareMode === 'split' && (
          <div
            className="absolute inset-y-8 z-30 pointer-events-none"
            style={{ left: `${splitPosition * 100}%` }}
          >
            <div className="w-px h-full bg-[#737B4C]/80 shadow-[0_0_12px_rgba(185,163,106,0.45)]" />
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDraggingSplit(true);
              }}
              aria-label="Drag to compare before and bridal look"
              className="pointer-events-auto cursor-ew-resize absolute top-[44%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#737B4C] text-white border-2 border-[#F7F5EE] shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
            >
              <MoveHorizontal className="w-4 h-4" />
            </button>
            <span className="absolute top-3 right-3 text-[10px] uppercase tracking-[0.18em] text-[#737B4C] bg-[#F7F5EE]/90 px-2 py-0.5 rounded-full border border-[#A3AC96]/45">
              Before
            </span>
            <span className="absolute top-3 left-3 text-[10px] uppercase tracking-[0.18em] text-white bg-[#737B4C]/95 px-2 py-0.5 rounded-full">
              Bridal
            </span>
          </div>
        )}
      </div>

      {/* Floating Captured Bridal Look Polaroid Card */}
      <AnimatePresence>
        {snapshot && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.94, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="studio-snapshot fixed bottom-20 left-6 z-40 w-[230px] sm:w-[250px] rounded-2xl p-3"
            aria-label="Captured bridal look card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="studio-snapshot__label text-[10px] uppercase tracking-[0.18em] font-medium">
                Bridal Look Card
              </span>
              <button
                type="button"
                onClick={() => setSnapshot(null)}
                aria-label="Dismiss snapshot"
                className="studio-snapshot__close cursor-pointer rounded-full p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#A3AC96]/35 bg-[#F7F5EE] aspect-[3/4] mb-2.5">
              <img
                src={snapshot.dataUrl}
                alt={`Captured ${snapshot.outfitLabel} bridal look`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2">
              <a
                href={snapshot.dataUrl}
                download={`nitas-bridal-${outfit}.png`}
                className="studio-snapshot__dl flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PNG</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const note = `I loved my captured ${snapshot.outfitLabel} look in ${snapshot.lightingLabel} lighting!`;
                  setSnapshot(null);
                  onOpenContact(note);
                }}
                className="flex-1 cursor-pointer rounded-full bg-[#737B4C] py-1.5 text-[11px] font-medium text-white hover:bg-[#394638] transition-colors whitespace-nowrap"
              >
                Book Look
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Interactive Studio Action Bar (All Interactive Effects Preserved) */}
      <div className="studio-actions relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pb-5 sm:pb-7 flex flex-wrap items-center justify-between gap-3">
        <p className="studio-actions__hint text-xs font-normal tracking-wide min-h-[18px]">
          {reactionNote
            ? reactionNote
            : beforeMode && compareMode === 'split'
            ? 'Drag the silk divider across her to compare Before & Bridal'
            : beforeMode
            ? 'Sweep your cursor across her to reveal the bridal glow'
            : 'Her eyes follow your cursor. Drag a cheek to stretch it.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => brideRef.current?.triggerPetals()}
            className="studio-fx-btn"
          >
            <Flower2 className="w-3.5 h-3.5 text-[#737B4C]" />
            <span>Petals</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBreezeOn((prev) => {
                const next = !prev;
                announceReaction(next ? 'Soft silk breeze on' : 'Silk breeze paused');
                return next;
              });
            }}
            aria-pressed={breezeOn}
            className="studio-fx-btn"
            data-active={breezeOn}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Breeze</span>
          </button>

          <button
            type="button"
            onClick={() => brideRef.current?.triggerKiss()}
            className="studio-fx-btn"
          >
            <Heart className="w-3.5 h-3.5 text-[#737B4C]" />
            <span>Kiss</span>
          </button>

          <button
            type="button"
            onClick={() => brideRef.current?.triggerSparkle()}
            className="studio-fx-btn"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B9A36A]" />
            <span>Shimmer</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setGlowTrailOn((prev) => {
                const next = !prev;
                announceReaction(next ? 'Gold stardust cursor trail on' : 'Stardust trail off');
                return next;
              });
            }}
            aria-pressed={glowTrailOn}
            className="studio-fx-btn"
            data-active={glowTrailOn}
            data-tone="brass"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Glow Dust</span>
          </button>

          <button
            type="button"
            onClick={handleCaptureLook}
            className="studio-fx-btn"
          >
            <Camera className="w-3.5 h-3.5 text-[#737B4C]" />
            <span>Snap Look</span>
          </button>

          {beforeMode && (
            <div className="studio-compare-toggle inline-flex items-center p-0.5 rounded-full">
              <button
                type="button"
                onClick={() => setCompareMode('lens')}
                className={`cursor-pointer px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                  compareMode === 'lens'
                    ? 'bg-[#737B4C] text-white'
                    : 'studio-compare-toggle__idle'
                }`}
              >
                Lens
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('split')}
                className={`cursor-pointer px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                  compareMode === 'split'
                    ? 'bg-[#737B4C] text-white'
                    : 'studio-compare-toggle__idle'
                }`}
              >
                Split
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setBeforeMode((prev) => {
                const next = !prev;
                announceReaction(
                  next
                    ? 'Before compare active — use Lens or Split Wipe'
                    : 'Full bridal look'
                );
                return next;
              });
            }}
            aria-pressed={beforeMode}
            className="studio-fx-btn studio-fx-btn--compare"
            data-active={beforeMode}
          >
            <span>{beforeMode ? 'Back to bridal' : 'See the before'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
