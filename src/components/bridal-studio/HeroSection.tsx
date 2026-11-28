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
  Sun,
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
  revealToken?:number;
}

const LIGHTING_OPTIONS: Array<{ id: LightingMood; label: string }> = [
  { id: 'studio', label: 'Studio' },
  { id: 'golden', label: 'Golden Hour' },
  { id: 'candle', label: 'Candlelight' },
];

export function HeroSection({ onOpenContact,revealToken=0 }: HeroSectionProps) {
  const brideRef = useRef<LivingBrideHandle | null>(null);
  useEffect(()=>{if(revealToken>0)brideRef.current?.triggerWelcome()},[revealToken]);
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
      const hero=document.getElementById('top');
      if(!hero||hero.closest('[inert]'))return;
      const bounds=hero.getBoundingClientRect();
      if(bounds.bottom<0||bounds.top>innerHeight)return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if ((e.target as HTMLElement | null)?.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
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

  const heroTintBg =
    lighting === 'golden'
      ? 'bg-[#F8F0E2]'
      : lighting === 'candle'
      ? 'bg-[#F0EBDD]'
      : 'bg-[#F7F5EE]';

  return (
    <section
      id="top"
      aria-label="Interactive bridal styling studio"
      className={`bridal-studio relative min-h-screen lg:h-screen flex flex-col justify-between transition-colors duration-700 overflow-hidden ${heroTintBg}`}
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

      {/* Subtle Concentric Blush Arch centered behind the Bride */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 bottom-0 w-[min(92vw,680px)] h-[93%] rounded-t-full border border-[#DFDEC9] transition-all duration-700"
        style={{
          background:
            lighting === 'golden'
              ? 'radial-gradient(ellipse at 55% 36%, rgba(236, 216, 173, 0.52) 0%, rgba(253, 243, 236, 0) 70%)'
              : lighting === 'candle'
              ? 'radial-gradient(ellipse at 50% 42%, rgba(224, 207, 167, 0.5) 0%, rgba(248, 236, 234, 0) 72%)'
              : 'radial-gradient(ellipse at 50% 42%, rgba(218, 221, 192, 0.45) 0%, rgba(253, 246, 247, 0) 70%)',
        }}
      >
        <div className="absolute inset-3.5 sm:inset-5 bottom-0 rounded-t-full border border-[#E8E5D5]" />
      </div>

      {/* Subtle Editorial Scrolling Ribbon behind the Bride Silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-[14%] sm:bottom-[15%] z-[2] overflow-hidden"
      >
        <div className="bridal-ribbon-track">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="font-serif-editorial font-light text-[#DEDCC9] whitespace-nowrap pr-12 leading-none"
              style={{ fontSize: 'clamp(4rem, 9.2vw, 8.2rem)' }}
            >
              Your day. Your glow.&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Main 3-Zone Editorial Hero Grid */}
      <div className="studio-grid relative z-20 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-10 lg:pt-0 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-8 lg:gap-6 lg:pointer-events-none">
        {/* Left Editorial Column */}
        <div className="studio-intro flex flex-col items-start lg:self-center lg:-mt-10 max-w-sm pointer-events-auto">
          <FadeIn delay={0} y={16}>
            <div className="flex items-center gap-3 mb-5">
              <span className="w-7 h-px bg-[#858B60]" aria-hidden="true" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#565E37] font-medium">
                The Bridal Edit
              </span>
            </div>
          </FadeIn>

          <FadeIn delay={0.12} y={28}>
            <h1
              className="font-serif-editorial font-normal text-[#222420] leading-[0.98] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(3.1rem, 5.2vw, 5.15rem)' }}
            >
              Your day.
              <br />
              Your kind of
              <br />
              <span className="italic text-[#646D40]">beautiful.</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.25} y={20}>
            <p className="text-sm text-[#55594D] font-normal leading-relaxed mt-6 max-w-[260px]">
              Still you. Just a little more unforgettable.
              <br />
              Bridal artistry, made personal.
            </p>
          </FadeIn>

          <FadeIn delay={0.38} y={20} className="mt-7 flex items-center gap-3">
            <Magnet padding={48} strength={4}>
              <button
                type="button"
                onClick={() =>
                  onOpenContact(
                    `Interested in ${activeOutfit.label} bridal look (${activeLighting.label} lighting).`
                  )
                }
                onPointerEnter={() => setCtaHovering(true)}
                onPointerLeave={() => setCtaHovering(false)}
                className="group cursor-pointer inline-flex items-center gap-4 rounded-full bg-[#737B4C] pl-6 pr-2 py-2 text-white text-sm font-medium tracking-wide shadow-[0_12px_28px_rgba(57,70,56,0.22)] transition-all duration-200 hover:bg-[#394638] hover:shadow-[0_16px_32px_rgba(57,70,56,0.28)] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Plan your bridal look</span>
                <span className="w-9 h-9 rounded-full bg-white text-[#737B4C] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </Magnet>

            <button
              type="button"
              onClick={handleSurpriseStyle}
              title="Surprise bridal combination"
              aria-label="Try a surprise bridal look combination"
              className="cursor-pointer w-11 h-11 rounded-full border border-[#D7D8C3] bg-white/80 text-[#737B4C] flex items-center justify-center transition-all duration-200 hover:border-[#646D40] hover:bg-white hover:rotate-12 shrink-0"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </FadeIn>

          <FadeIn delay={0.48} y={16} className="mt-7">
            <div className="w-36 h-px bg-[#DCDCC7] mb-3.5" aria-hidden="true" />
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#5D654A] font-medium">
              Nita's Salon &nbsp;|&nbsp; Rajkot
            </p>
          </FadeIn>
        </div>

        {/* Center Spacer on desktop */}
        <div className="hidden lg:block lg:w-[clamp(400px,36vw,540px)] pointer-events-none" />

        <FadeIn delay={0.2} y={16} className="studio-settings pointer-events-auto">
          <section className="studio-panel" aria-labelledby="studio-panel-title">
            <header className="studio-panel__header">
              <Sparkles aria-hidden="true" className="size-5 shrink-0" />
              <h2 id="studio-panel-title" className="font-serif-editorial">Style your bridal look</h2>
            </header>

            <div className="studio-panel__body">
              <fieldset>
                <legend>Lehenga</legend>
                <div className="studio-panel__swatches">
                  {BRIDAL_OUTFITS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Switch lehenga to ${item.label}`}
                      aria-pressed={outfit === item.id}
                      onClick={() => {
                        setBeforeMode(false);
                        setOutfit(item.id);
                        announceReaction(`Couture drape: ${item.label}`);
                      }}
                    >
                      <span aria-hidden="true" style={{ backgroundColor: item.swatch }} />
                      {item.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend><Sun aria-hidden="true" className="size-3.5" /> Lighting</legend>
                <div className="studio-panel__lighting">
                  {LIGHTING_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={lighting === option.id}
                      onClick={() => {
                        setLighting(option.id);
                        announceReaction(`${option.label} lighting`);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="studio-panel__radiance">
                <label htmlFor="studio-radiance">Skin radiance</label>
                <output htmlFor="studio-radiance">{Math.round(glowIntensity * 100)}%</output>
                <input
                  id="studio-radiance"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={glowIntensity}
                  onChange={(event) => setGlowIntensity(Number(event.target.value))}
                  style={{
                    background: `linear-gradient(to right, #737B4C ${glowIntensity * 100}%, #DDDCC7 ${glowIntensity * 100}%)`,
                  }}
                />
              </div>
            </div>

            <a className="studio-panel__link" href="#gallery">
              Explore our bridal stories
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </section>
        </FadeIn>
      </div>

      {/* Single Full Waist-Up Living Bridal Portrait + Optional Split Wipe Curtain */}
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
            <div className="w-px h-full bg-[#646D40]/75 shadow-[0_0_12px_rgba(158,43,87,0.4)]" />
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
            <span className="absolute top-3 right-3 text-[10px] uppercase tracking-[0.18em] text-[#737B4C] bg-[#F7F5EE]/90 px-2 py-0.5 rounded-full border border-[#DDDCC7]">
              Before
            </span>
            <span className="absolute top-3 left-3 text-[10px] uppercase tracking-[0.18em] text-white bg-[#737B4C]/90 px-2 py-0.5 rounded-full">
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
            className="fixed bottom-20 left-6 z-40 w-[230px] sm:w-[250px] rounded-2xl border border-[#DDDCC7] bg-white p-3 shadow-[0_24px_60px_rgba(34,36,32,0.22)]"
            aria-label="Captured bridal look card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#5D654A] font-medium">
                Bridal Look Card
              </span>
              <button
                type="button"
                onClick={() => setSnapshot(null)}
                aria-label="Dismiss snapshot"
                className="cursor-pointer rounded-full p-1 text-[#565E37] hover:bg-[#F7F5EE]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DFDEC9] bg-[#F7F5EE] aspect-[3/4] mb-2.5">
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
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D7D8C3] py-1.5 text-[11px] font-medium text-[#394638] hover:border-[#646D40] transition-colors whitespace-nowrap"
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

      {/* Bottom Interactive Studio Action Bar */}
      <div className="studio-actions relative z-20 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pb-5 sm:pb-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#55594D] font-normal tracking-wide min-h-[18px]">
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
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm px-3.5 py-2 text-xs font-medium text-[#394638] transition-colors hover:border-[#646D40] hover:bg-white whitespace-nowrap shrink-0"
          >
            <Flower2 className="w-3.5 h-3.5 text-[#646D40]" />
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
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              breezeOn
                ? 'border-[#737B4C] bg-[#737B4C] text-white'
                : 'border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm text-[#394638] hover:border-[#646D40] hover:bg-white'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Breeze</span>
          </button>

          <button
            type="button"
            onClick={() => brideRef.current?.triggerKiss()}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm px-3.5 py-2 text-xs font-medium text-[#394638] transition-colors hover:border-[#646D40] hover:bg-white whitespace-nowrap shrink-0"
          >
            <Heart className="w-3.5 h-3.5 text-[#646D40]" />
            <span>Kiss</span>
          </button>

          <button
            type="button"
            onClick={() => brideRef.current?.triggerSparkle()}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm px-3.5 py-2 text-xs font-medium text-[#394638] transition-colors hover:border-[#646D40] hover:bg-white whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B5893D]" />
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
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              glowTrailOn
                ? 'border-[#B5893D] bg-[#B5893D] text-white'
                : 'border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm text-[#394638] hover:border-[#646D40] hover:bg-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Glow Dust</span>
          </button>

          <button
            type="button"
            onClick={handleCaptureLook}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm px-3.5 py-2 text-xs font-medium text-[#394638] transition-colors hover:border-[#646D40] hover:bg-white whitespace-nowrap shrink-0"
          >
            <Camera className="w-3.5 h-3.5 text-[#737B4C]" />
            <span>Snap Look</span>
          </button>

          {beforeMode && (
            <div className="inline-flex items-center p-0.5 rounded-full border border-[#D7D8C3] bg-white/90">
              <button
                type="button"
                onClick={() => setCompareMode('lens')}
                className={`cursor-pointer px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                  compareMode === 'lens'
                    ? 'bg-[#737B4C] text-white'
                    : 'text-[#55594D] hover:text-[#222420]'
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
                    : 'text-[#55594D] hover:text-[#222420]'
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
                    ? 'Before compare active -- use Lens or Split Wipe'
                    : 'Full bridal look'
                );
                return next;
              });
            }}
            aria-pressed={beforeMode}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
              beforeMode
                ? 'border-[#646D40] bg-[#646D40] text-white'
                : 'border-[#D7D8C3] bg-[#F7F5EE]/90 backdrop-blur-sm text-[#394638] hover:border-[#646D40] hover:bg-white'
            }`}
          >
            <span>{beforeMode ? 'Back to bridal' : 'See the before'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
