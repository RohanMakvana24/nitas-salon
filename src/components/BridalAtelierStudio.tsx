'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Crown,
  Dices,
  Focus,
  Gift,
  Heart,
  Layers,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Scissors,
  ShoppingBag,
  Shuffle,
  Sparkles,
  Undo2,
  Redo2,
  X,
} from 'lucide-react';
import {
  BRIDAL_ADDONS,
  BRIDAL_ATELIER_LOOKS,
  CEREMONY_CATEGORIES,
  DRAPING_OPTIONS,
  HAIR_STYLE_OPTIONS,
  LIGHTING_FILTERS,
  LIP_TONE_SWATCHES,
  MAKEUP_FINISH_OPTIONS,
  SAMPLE_BRIDES,
  buildAtelierBookingWhatsAppUrl,
  formatINR,
  type CeremonyCategory,
  type PieceGroupKey,
} from '../data/bridalAtelierData';
import './BridalAtelierStudio.css';

type StudioTab = 'looks' | 'glam' | 'addons' | 'summary' | 'book';
type PoseFraming = 'full' | 'mid' | 'portrait';

interface HistorySnapshot {
  lookIndex: number;
  filterIndex: number;
  glow: number;
}

interface RenderLayer {
  id: number;
  image: string;
  isIncoming: boolean;
}

interface SavedLookSnapshot {
  id: string;
  lookIndex: number;
  lookName: string;
  image: string;
  filterIndex: number;
  filterLabel: string;
  glow: number;
  makeupFinish: string;
  hairStyle: string;
  drapingStyle: string;
}

const TOP_TABS: { id: StudioTab; label: string }[] = [
  { id: 'looks', label: 'LOOKS' },
  { id: 'glam', label: 'GLAM' },
  { id: 'addons', label: 'ADD-ONS' },
  { id: 'summary', label: 'SUMMARY' },
  { id: 'book', label: 'BOOK NOW' },
];

const PIECE_GROUPS: { key: PieceGroupKey; label: string }[] = [
  { key: 'makeup', label: 'Makeup' },
  { key: 'hair', label: 'Hairstyle' },
  { key: 'draping', label: 'Draping' },
  { key: 'nails', label: 'Nails & Prep' },
];

const POSE_SEQUENCE: PoseFraming[] = ['full', 'mid', 'portrait'];
const POSE_LABELS: Record<PoseFraming, string> = {
  full: 'Full',
  mid: 'Mid',
  portrait: 'Portrait',
};

const FAMILY_MAKEUP_RATE = 4500;

export function BridalAtelierStudio() {
  // Core studio selection state (deterministic initial values for SSR hydration)
  const [activeTab, setActiveTab] = useState<StudioTab>('looks');
  const [activeSideItem, setActiveSideItem] = useState<string>('looks');
  const [category, setCategory] = useState<CeremonyCategory>('all');
  const [lookIndex, setLookIndex] = useState<number>(0);
  const [filterIndex, setFilterIndex] = useState<number>(0);
  const [glow, setGlow] = useState<number>(74);
  const [pose, setPose] = useState<PoseFraming>('full');

  // Scan-line wipe reveal layers
  const layerSeqRef = useRef<number>(1);
  const [layers, setLayers] = useState<RenderLayer[]>([
    { id: 1, image: BRIDAL_ATELIER_LOOKS[0].image, isIncoming: false },
  ]);
  const [scanKey, setScanKey] = useState<number>(0);

  // Undo / Redo history stack
  const [history, setHistory] = useState<HistorySnapshot[]>([
    { lookIndex: 0, filterIndex: 0, glow: 74 },
  ]);
  const [historyPos, setHistoryPos] = useState<number>(0);

  // Bride profile state
  const [brideIdx, setBrideIdx] = useState<number>(0);
  const [brideName, setBrideName] = useState<string>(SAMPLE_BRIDES[0].name);
  const [editingName, setEditingName] = useState<boolean>(false);
  const [shuffleRot, setShuffleRot] = useState<number>(0);

  // Glam customization state
  const [makeupFinish, setMakeupFinish] = useState<string>(
    BRIDAL_ATELIER_LOOKS[0].defaultMakeup
  );
  const [lipToneId, setLipToneId] = useState<string>(LIP_TONE_SWATCHES[0].id);
  const [hairStyle, setHairStyle] = useState<string>(
    BRIDAL_ATELIER_LOOKS[0].defaultHair
  );
  const [drapingStyle, setDrapingStyle] = useState<string>(
    BRIDAL_ATELIER_LOOKS[0].defaultDraping
  );
  const [eyeDrama, setEyeDrama] = useState<number>(62);
  const [blushTint, setBlushTint] = useState<number>(54);

  // Service breakdown accordion & booking bag selections
  const [openGroups, setOpenGroups] = useState<Record<PieceGroupKey, boolean>>({
    makeup: true,
    hair: false,
    draping: false,
    nails: false,
  });
  const [excludedPieceIds, setExcludedPieceIds] = useState<Record<string, boolean>>({});
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['trial-session']);
  const [familyMakeupCount, setFamilyMakeupCount] = useState<number>(0);

  // Favorites, saved lookbook, filter menu, roulette, booking form, toast
  const [favorites, setFavorites] = useState<string[]>([BRIDAL_ATELIER_LOOKS[0].id]);
  const [savedLooks, setSavedLooks] = useState<SavedLookSnapshot[]>([]);
  const [libraryOpen, setLibraryOpen] = useState<boolean>(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState<boolean>(false);
  const [saveShine, setSaveShine] = useState<boolean>(false);
  const [rouletteId, setRouletteId] = useState<string | null>(null);
  const [diceSpin, setDiceSpin] = useState<number>(0);
  const [isRouletting, setIsRouletting] = useState<boolean>(false);

  // Booking form fields
  const [weddingDate, setWeddingDate] = useState<string>('');
  const [venueMode, setVenueMode] = useState<'salon' | 'venue'>('salon');
  const [phoneNote, setPhoneNote] = useState<string>('');

  // Auto-typed bridal brief in Summary tab
  const [storyTyped, setStoryTyped] = useState<string>('');
  const [storySeed, setStorySeed] = useState<number>(0);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rouletteTimerRef = useRef<number | null>(null);

  const activeLook = BRIDAL_ATELIER_LOOKS[lookIndex];
  const activeFilter = LIGHTING_FILTERS[filterIndex];
  const activeBrideMeta = SAMPLE_BRIDES[brideIdx];
  const activeLipTone =
    LIP_TONE_SWATCHES.find((s) => s.id === lipToneId) ?? LIP_TONE_SWATCHES[0];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  // Preload all 6 bridal cutouts cleanly on mount
  useEffect(() => {
    BRIDAL_ATELIER_LOOKS.forEach((look) => {
      const img = new window.Image();
      img.src = look.image;
    });
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (rouletteTimerRef.current) window.clearTimeout(rouletteTimerRef.current);
    };
  }, []);

  // Trigger horizontal scan-line feedback without changing look
  const triggerRescan = useCallback(() => {
    setScanKey((k) => k + 1);
  }, []);

  // Push immutable history snapshot
  const pushHistory = useCallback(
    (next: HistorySnapshot) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyPos + 1);
        const last = sliced[sliced.length - 1];
        if (
          last &&
          last.lookIndex === next.lookIndex &&
          last.filterIndex === next.filterIndex &&
          last.glow === next.glow
        ) {
          return prev;
        }
        const updated = [...sliced, next].slice(-24);
        setHistoryPos(updated.length - 1);
        return updated;
      });
    },
    [historyPos]
  );

  // Swap center standing bridal look with signature top-to-bottom clip-path wipe + scan beam
  const selectLook = useCallback(
    (
      nextIdx: number,
      options?: {
        recordHistory?: boolean;
        nextFilter?: number;
        nextGlow?: number;
        silent?: boolean;
      }
    ) => {
      const clampedIdx =
        (nextIdx + BRIDAL_ATELIER_LOOKS.length) % BRIDAL_ATELIER_LOOKS.length;
      const target = BRIDAL_ATELIER_LOOKS[clampedIdx];
      const shouldRecord = options?.recordHistory ?? true;

      if (clampedIdx !== lookIndex) {
        layerSeqRef.current += 1;
        const incomingId = layerSeqRef.current;
        setLayers((prev) => [
          ...prev.slice(-1),
          { id: incomingId, image: target.image, isIncoming: true },
        ]);
        setScanKey((k) => k + 1);
      } else {
        setScanKey((k) => k + 1);
      }

      setLookIndex(clampedIdx);
      setMakeupFinish(target.defaultMakeup);
      setHairStyle(target.defaultHair);
      setDrapingStyle(target.defaultDraping);

      const resolvedFilter = options?.nextFilter ?? filterIndex;
      const resolvedGlow = options?.nextGlow ?? glow;
      if (options?.nextFilter !== undefined) setFilterIndex(options.nextFilter);
      if (options?.nextGlow !== undefined) setGlow(options.nextGlow);

      if (shouldRecord) {
        pushHistory({
          lookIndex: clampedIdx,
          filterIndex: resolvedFilter,
          glow: resolvedGlow,
        });
      }

      if (!options?.silent) {
        showToast(`${target.name} · ${target.occasion}`);
      }
    },
    [filterIndex, glow, lookIndex, pushHistory, showToast]
  );

  const handleWipeEnd = useCallback((completedId: number) => {
    setLayers((prev) => {
      const target = prev.find((l) => l.id === completedId);
      if (!target) return prev;
      return [{ id: target.id, image: target.image, isIncoming: false }];
    });
  }, []);

  // Undo / Redo / Reset handlers
  const canUndo = historyPos > 0;
  const canRedo = historyPos < history.length - 1;

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    const nextPos = historyPos - 1;
    const snap = history[nextPos];
    setHistoryPos(nextPos);
    selectLook(snap.lookIndex, {
      recordHistory: false,
      nextFilter: snap.filterIndex,
      nextGlow: snap.glow,
      silent: true,
    });
    showToast('Reverted to previous look');
  }, [canUndo, history, historyPos, selectLook, showToast]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    const nextPos = historyPos + 1;
    const snap = history[nextPos];
    setHistoryPos(nextPos);
    selectLook(snap.lookIndex, {
      recordHistory: false,
      nextFilter: snap.filterIndex,
      nextGlow: snap.glow,
      silent: true,
    });
    showToast('Restored styling edit');
  }, [canRedo, history, historyPos, selectLook, showToast]);

  const handleReset = useCallback(() => {
    setPose('full');
    setCategory('all');
    setEyeDrama(62);
    setBlushTint(54);
    setExcludedPieceIds({});
    setSelectedAddonIds(['trial-session']);
    setFamilyMakeupCount(0);
    selectLook(0, {
      recordHistory: true,
      nextFilter: 0,
      nextGlow: 74,
      silent: true,
    });
    showToast('Atelier studio reset');
  }, [selectLook, showToast]);

  const handleCyclePose = useCallback(() => {
    setPose((prev) => {
      const next =
        POSE_SEQUENCE[(POSE_SEQUENCE.indexOf(prev) + 1) % POSE_SEQUENCE.length];
      showToast(`Framing: ${POSE_LABELS[next]} Portrait`);
      return next;
    });
  }, [showToast]);

  // Scoped keyboard shortcuts when #bridals is visible in viewport
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView =
        rect.top < window.innerHeight * 0.75 &&
        rect.bottom > window.innerHeight * 0.25;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectLook(lookIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectLook(lookIndex - 1);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo, lookIndex, selectLook]);

  // Subtle pointer parallax on the architectural stage & bride
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      el.style.setProperty('--bx', `${(-nx * 10).toFixed(2)}px`);
      el.style.setProperty('--by', `${(-ny * 6).toFixed(2)}px`);
      el.style.setProperty('--mx', `${(nx * 5).toFixed(2)}px`);
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.style.setProperty('--bx', '0px');
    el.style.setProperty('--by', '0px');
    el.style.setProperty('--mx', '0px');
  }, []);

  // Filtered ceremony looks
  const filteredLooks = useMemo(() => {
    if (category === 'all') return BRIDAL_ATELIER_LOOKS;
    return BRIDAL_ATELIER_LOOKS.filter((l) => l.category === category);
  }, [category]);

  // Active selected pieces & pricing breakdown
  const selectedPieces = useMemo(
    () => activeLook.pieces.filter((p) => !excludedPieceIds[p.id]),
    [activeLook.pieces, excludedPieceIds]
  );

  const selectedAddons = useMemo(
    () => BRIDAL_ADDONS.filter((a) => selectedAddonIds.includes(a.id)),
    [selectedAddonIds]
  );

  const ritualsTotal = useMemo(
    () => selectedPieces.reduce((sum, p) => sum + p.price, 0),
    [selectedPieces]
  );

  const addonsTotal = useMemo(
    () => selectedAddons.reduce((sum, a) => sum + a.price, 0),
    [selectedAddons]
  );

  const familyTotal = familyMakeupCount * FAMILY_MAKEUP_RATE;
  const estimatedTotal = ritualsTotal + addonsTotal + familyTotal;
  const bookingBagCount =
    selectedPieces.length + selectedAddons.length + familyMakeupCount;

  const isCurrentFavorite = favorites.includes(activeLook.id);

  // Toggle favorite look
  const toggleFavorite = useCallback(
    (id: string, name?: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(id);
        showToast(
          exists
            ? `Removed ${name ?? 'look'} from favorites`
            : `Saved ${name ?? 'look'} to favorites`
        );
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  // Toggle piece inclusion in booking bag
  const togglePiece = useCallback((pieceId: string) => {
    setExcludedPieceIds((prev) => ({
      ...prev,
      [pieceId]: !prev[pieceId],
    }));
  }, []);

  // Toggle add-on card
  const toggleAddon = useCallback((addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId]
    );
  }, []);

  // Shuffle sample bride persona
  const handleShuffleBride = useCallback(() => {
    setShuffleRot((r) => r + 180);
    setBrideIdx((prev) => {
      const next = (prev + 1) % SAMPLE_BRIDES.length;
      setBrideName(SAMPLE_BRIDES[next].name);
      showToast(`Bride profile: ${SAMPLE_BRIDES[next].name}`);
      return next;
    });
  }, [showToast]);

  // Roulette "Surprise Edit"
  const handleSurpriseEdit = useCallback(() => {
    if (isRouletting) return;
    setIsRouletting(true);
    setDiceSpin((d) => d + 360);
    setActiveTab('looks');
    setActiveSideItem('looks');

    const pool =
      filteredLooks.length > 1 ? filteredLooks : BRIDAL_ATELIER_LOOKS;
    const totalSteps = 10;
    let step = 0;

    const runStep = () => {
      const picked = pool[step % pool.length];
      setRouletteId(picked.id);
      step += 1;

      if (step < totalSteps) {
        const delay = 65 + step * 18;
        rouletteTimerRef.current = window.setTimeout(runStep, delay);
      } else {
        const finalIdx =
          (lookIndex +
            1 +
            ((diceSpin / 360) % (BRIDAL_ATELIER_LOOKS.length - 1))) %
          BRIDAL_ATELIER_LOOKS.length;
        const nextFilterIdx =
          (filterIndex + 1 + (step % 3)) % LIGHTING_FILTERS.length;
        const nextGlow = 64 + ((finalIdx * 7) % 30);
        setRouletteId(null);
        setIsRouletting(false);
        selectLook(finalIdx, {
          recordHistory: true,
          nextFilter: nextFilterIdx,
          nextGlow,
        });
      }
    };

    runStep();
  }, [
    diceSpin,
    filterIndex,
    filteredLooks,
    isRouletting,
    lookIndex,
    selectLook,
  ]);

  // Filter selection
  const handleSelectFilter = useCallback(
    (idx: number) => {
      setFilterIndex(idx);
      setFilterMenuOpen(false);
      pushHistory({ lookIndex, filterIndex: idx, glow });
      showToast(`Lighting: ${LIGHTING_FILTERS[idx].label}`);
    },
    [glow, lookIndex, pushHistory, showToast]
  );

  // Hotspot click opens matching service group in Looks tab
  const handleHotspotClick = useCallback((group: PieceGroupKey) => {
    setActiveTab('looks');
    setActiveSideItem('looks');
    setOpenGroups({
      makeup: group === 'makeup',
      hair: group === 'hair',
      draping: group === 'draping',
      nails: group === 'nails',
    });
  }, []);

  // Sidebar menu navigation
  const handleSideNav = useCallback((id: string) => {
    setActiveSideItem(id);
    if (id === 'looks') {
      setActiveTab('looks');
    } else if (id === 'makeup' || id === 'hair' || id === 'draping') {
      setActiveTab('glam');
    } else if (id === 'addons') {
      setActiveTab('addons');
    } else if (id === 'summary') {
      setActiveTab('summary');
    } else if (id === 'book') {
      setActiveTab('book');
    }
  }, []);

  // Save current edit to Lookbook Drawer & advance to Booking tab
  const handleSaveAndBook = useCallback(() => {
    setSaveShine(true);
    window.setTimeout(() => setSaveShine(false), 900);

    const snapshot: SavedLookSnapshot = {
      id: `${activeLook.id}-${filterIndex}-${glow}-${savedLooks.length + 1}`,
      lookIndex,
      lookName: activeLook.name,
      image: activeLook.image,
      filterIndex,
      filterLabel: activeFilter.label,
      glow,
      makeupFinish,
      hairStyle,
      drapingStyle,
    };

    setSavedLooks((prev) => [snapshot, ...prev.slice(0, 7)]);
    setActiveTab('book');
    setActiveSideItem('book');
    showToast(`Saved "${activeLook.name}" · Ready to confirm wedding booking`);
  }, [
    activeFilter.label,
    activeLook.id,
    activeLook.image,
    activeLook.name,
    drapingStyle,
    filterIndex,
    glow,
    hairStyle,
    lookIndex,
    makeupFinish,
    savedLooks.length,
    showToast,
  ]);

  // Load saved look from Lookbook drawer
  const handleLoadSaved = useCallback(
    (snap: SavedLookSnapshot) => {
      setMakeupFinish(snap.makeupFinish);
      setHairStyle(snap.hairStyle);
      setDrapingStyle(snap.drapingStyle);
      selectLook(snap.lookIndex, {
        recordHistory: true,
        nextFilter: snap.filterIndex,
        nextGlow: snap.glow,
      });
    },
    [selectLook]
  );

  // Live CSS realism/glow filter for the standing bride
  const modelRealismFilter = useMemo(() => {
    const contrast = (
      0.94 +
      (glow / 100) * 0.14 +
      (eyeDrama / 100) * 0.04
    ).toFixed(3);
    const saturate = (
      0.9 +
      (glow / 100) * 0.16 +
      (blushTint / 100) * 0.08
    ).toFixed(3);
    const brightness = (0.97 + (glow / 100) * 0.07).toFixed(3);
    return `contrast(${contrast}) saturate(${saturate}) brightness(${brightness})`;
  }, [blushTint, eyeDrama, glow]);

  // Summary 5-axis Radar scores (0–100)
  const radarMetrics = useMemo(() => {
    const radiance = Math.min(
      98,
      Math.round(52 + glow * 0.42 + blushTint * 0.08)
    );
    const longevity =
      makeupFinish === 'Airbrush Pro'
        ? 97
        : makeupFinish === 'HD Bridal'
          ? 91
          : makeupFinish === 'Soft Glam'
            ? 84
            : 86;
    const glam = Math.min(
      98,
      Math.round(48 + eyeDrama * 0.45 + selectedAddons.length * 4)
    );
    const tradition =
      activeLook.category === 'wedding'
        ? 96
        : activeLook.category === 'haldi' || activeLook.category === 'mehndi'
          ? 88
          : 78;
    const comfort = Math.min(
      96,
      Math.round(
        88 -
          (makeupFinish === 'Airbrush Pro' ? 4 : 0) +
          (venueMode === 'venue' ? 6 : 2)
      )
    );
    return [
      { label: 'Radiance', value: radiance },
      { label: 'Longevity', value: longevity },
      { label: 'Glam', value: glam },
      { label: 'Tradition', value: tradition },
      { label: 'Comfort', value: comfort },
    ];
  }, [
    activeLook.category,
    blushTint,
    eyeDrama,
    glow,
    makeupFinish,
    selectedAddons.length,
    venueMode,
  ]);

  // Full narrative brief for auto-typing in Summary tab
  const fullStoryBrief = useMemo(() => {
    const name = brideName.trim() || 'Our Bride';
    const addonNote =
      selectedAddons.length > 0
        ? ` Paired with ${selectedAddons.map((a) => a.name).join(' and ')} for effortless ceremony prep.`
        : '';
    const familyNote =
      familyMakeupCount > 0
        ? ` Includes coordinated glam for ${familyMakeupCount} family / bridesmaid guest${familyMakeupCount > 1 ? 's' : ''}.`
        : '';
    const variants = [
      `Curated for ${name}'s ${activeLook.occasion}: the ${activeLook.name} edit pairs a ${makeupFinish} complexion and ${activeLipTone.label} lip with ${hairStyle} and ${drapingStyle}. Tuned under ${activeFilter.label} lighting at ${glow}% bridal radiance.${addonNote}${familyNote} Estimated atelier investment: ${formatINR(estimatedTotal)}.`,
      `${name}'s bespoke Nita's Salon wedding look blends ${makeupFinish} skin architecture with ${hairStyle} and precision ${drapingStyle}. Designed to photograph flawlessly under ${activeFilter.label} light with a ${activeLipTone.label} accent and ${glow}% luminosity.${addonNote}${familyNote} Total curated package: ${formatINR(estimatedTotal)}.`,
    ];
    return variants[storySeed % variants.length];
  }, [
    activeFilter.label,
    activeLipTone.label,
    activeLook.name,
    activeLook.occasion,
    brideName,
    drapingStyle,
    estimatedTotal,
    familyMakeupCount,
    glow,
    hairStyle,
    makeupFinish,
    selectedAddons,
    storySeed,
  ]);

  // Auto-type effect when Summary tab is active
  useEffect(() => {
    if (activeTab !== 'summary') return;
    setStoryTyped('');
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 2;
      setStoryTyped(fullStoryBrief.slice(0, idx));
      if (idx >= fullStoryBrief.length) {
        window.clearInterval(interval);
      }
    }, 22);
    return () => window.clearInterval(interval);
  }, [activeTab, fullStoryBrief]);

  // Build live WhatsApp booking link
  const whatsappBookingUrl = useMemo(
    () =>
      buildAtelierBookingWhatsAppUrl({
        brideName,
        weddingDate,
        venueMode,
        phoneNote,
        look: activeLook,
        makeupFinish,
        lipTone: activeLipTone.label,
        hairStyle,
        drapingStyle,
        lightingLabel: activeFilter.label,
        glowPercent: glow,
        selectedPieces,
        selectedAddons,
        familyMakeupCount,
        savedLookNames: savedLooks.map((s) => s.lookName),
        estimatedTotal,
      }),
    [
      activeFilter.label,
      activeLipTone.label,
      activeLook,
      brideName,
      drapingStyle,
      estimatedTotal,
      familyMakeupCount,
      glow,
      hairStyle,
      makeupFinish,
      phoneNote,
      savedLooks,
      selectedAddons,
      selectedPieces,
      venueMode,
      weddingDate,
    ]
  );

  // Compute SVG polygon coordinates for the 5-axis Bridal Profile Radar chart
  const radarPolygon = useMemo(() => {
    const cx = 110;
    const cy = 96;
    const maxR = 64;
    return radarMetrics
      .map((m, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / radarMetrics.length;
        const r = (m.value / 100) * maxR;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
      })
      .join(' ');
  }, [radarMetrics]);

  return (
    <section
      id="bridals"
      ref={sectionRef}
      className="ba-section"
      aria-label="Nita's Salon Interactive Bridal Atelier and Wedding Booking Studio"
    >
      <div
        ref={viewportRef}
        className="ba-viewport"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="ba-ambient" aria-hidden="true" />

        {/* Floating Toast Notification */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              key="ba-toast"
              className="ba-toast"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22 }}
              role="status"
              aria-live="polite"
            >
              <Sparkles size={14} color="#B9A36A" />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Responsive Atelier Layout */}
        <div className="ba-ui">
          {/* Top Studio Bar */}
          <header className="ba-topbar">
            <div className="ba-brand">
              <span className="ba-brand__word">NITA&apos;S</span>
              <span className="ba-brand__sub">BRIDAL ATELIER</span>
            </div>

            <nav
              className="ba-tabs ba-glass"
              role="tablist"
              aria-label="Bridal studio steps"
            >
              {TOP_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className="ba-tab-btn"
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (tab.id === 'looks') setActiveSideItem('looks');
                      if (tab.id === 'glam') setActiveSideItem('makeup');
                      if (tab.id === 'addons') setActiveSideItem('addons');
                      if (tab.id === 'summary') setActiveSideItem('summary');
                      if (tab.id === 'book') setActiveSideItem('book');
                    }}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="ba-top-tab"
                        className="ba-tab-ind"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="ba-top-icons">
              <button
                type="button"
                className="ba-icon-btn ba-glass"
                data-active={activeTab === 'book'}
                onClick={() => {
                  setActiveTab('book');
                  setActiveSideItem('book');
                }}
                aria-label="Open bridal booking bag"
                title="Wedding Booking Bag"
              >
                <ShoppingBag size={17} />
                {bookingBagCount > 0 && (
                  <span className="ba-badge">{bookingBagCount}</span>
                )}
              </button>

              <button
                type="button"
                className="ba-icon-btn ba-glass"
                data-active={isCurrentFavorite}
                onClick={() => toggleFavorite(activeLook.id, activeLook.name)}
                aria-label="Favorite current bridal look"
                title="Favorite Look"
              >
                <Heart
                  size={17}
                  fill={isCurrentFavorite ? '#B9A36A' : 'none'}
                  color={isCurrentFavorite ? '#B9A36A' : 'currentColor'}
                />
                {favorites.length > 0 && (
                  <span className="ba-badge">{favorites.length}</span>
                )}
              </button>

              <button
                type="button"
                className="ba-icon-btn ba-glass"
                data-active={libraryOpen}
                onClick={() => setLibraryOpen((o) => !o)}
                aria-label="Toggle saved bridal lookbook"
                title="Saved Lookbook"
              >
                <Bookmark size={17} />
                {savedLooks.length > 0 && (
                  <span className="ba-badge">{savedLooks.length}</span>
                )}
              </button>
            </div>
          </header>

          {/* Middle Studio Workspace */}
          <div className="ba-middle">
            {/* Left Column: Bride Profile + Vertical Craft Sidebar + Surprise Roulette */}
            <div className="ba-left-col">
              <div className="ba-profile ba-glass">
                <div
                  className="ba-avatar"
                  style={{
                    backgroundImage: `url(${activeLook.image})`,
                    backgroundPosition: activeLook.facePosition,
                  }}
                  aria-hidden="true"
                />

                <div className="ba-profile__info">
                  <div className="ba-profile__name-row">
                    {editingName ? (
                      <input
                        type="text"
                        className="ba-profile__input"
                        value={brideName}
                        onChange={(e) => setBrideName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setEditingName(false);
                        }}
                        aria-label="Edit bride name"
                        autoFocus
                      />
                    ) : (
                      <span className="ba-profile__name">
                        {brideName || 'Bridal Guest'}
                      </span>
                    )}

                    <button
                      type="button"
                      className="ba-mini-btn"
                      onClick={() => setEditingName((e) => !e)}
                      aria-label={
                        editingName ? 'Save bride name' : 'Edit bride name'
                      }
                      title={editingName ? 'Save Name' : 'Edit Bride Name'}
                    >
                      {editingName ? <Check size={14} /> : <Pencil size={13} />}
                    </button>

                    <button
                      type="button"
                      className="ba-mini-btn"
                      onClick={handleShuffleBride}
                      style={{ transform: `rotate(${shuffleRot}deg)` }}
                      aria-label="Shuffle sample bride profile"
                      title="Switch Sample Bride"
                    >
                      <Shuffle size={13} />
                    </button>
                  </div>

                  <div className="ba-profile__meta">
                    <span>{activeBrideMeta.city}</span>
                    <span className="ba-profile__meta-sep">•</span>
                    <span>{activeLook.subtitle}</span>
                    <span className="ba-profile__meta-sep">•</span>
                    <strong>{formatINR(estimatedTotal)}</strong>
                  </div>
                </div>
              </div>

              <div className="ba-side-wrap">
                <div
                  className="ba-side-menu ba-glass"
                  role="navigation"
                  aria-label="Bridal craft controls"
                >
                  {[
                    { id: 'looks', label: 'Bridal Looks', icon: Crown },
                    { id: 'makeup', label: 'Makeup', icon: Sparkles },
                    { id: 'hair', label: 'Hair & Floral', icon: Scissors },
                    { id: 'draping', label: 'Draping', icon: Layers },
                    { id: 'addons', label: 'Add-Ons', icon: Gift },
                    { id: 'summary', label: 'Dossier', icon: Compass },
                    { id: 'book', label: 'Book Wedding', icon: CalendarCheck },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSideItem === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="ba-side-btn"
                        data-active={isActive}
                        onClick={() => handleSideNav(item.id)}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="ba-side-ind"
                            className="ba-side-ind"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 32,
                            }}
                          />
                        )}
                        <Icon size={15} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="ba-rand-btn ba-glass"
                  onClick={handleSurpriseEdit}
                  disabled={isRouletting}
                >
                  <Dices
                    size={16}
                    style={{
                      transform: `rotate(${diceSpin}deg)`,
                      transition:
                        'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  <span>{isRouletting ? 'Styling...' : 'Surprise Edit'}</span>
                </button>
              </div>
            </div>

            {/* Center Architectural Botanical Arch Stage + Full-Body Standing Bride */}
            <div className="ba-stage-cell">
              <div className="ba-stage-arch">
                <div
                  className="ba-stage-grade"
                  style={{ filter: activeFilter.gradeFilter }}
                  aria-hidden="true"
                />
                <div
                  className="ba-stage-tint"
                  style={{ background: activeFilter.tintBg }}
                  aria-hidden="true"
                />

                <div className="ba-stage-caption">
                  <span className="ba-stage-caption__dot" aria-hidden="true" />
                  <span>
                    {activeLook.name} · {activeFilter.label}
                  </span>
                </div>

                <div className="ba-model-wrap" data-pose={pose}>
                  <div className="ba-model-shadow" aria-hidden="true" />
                  <div className="ba-model-inner">
                    <div className="ba-breath">
                      <div
                        className="ba-figs"
                        style={{ filter: activeFilter.gradeFilter }}
                      >
                        {layers.map((layer) => (
                          <div
                            key={layer.id}
                            className={
                              layer.isIncoming ? 'ba-fig is-in' : 'ba-fig'
                            }
                            style={
                              {
                                backgroundImage: `url(${layer.image})`,
                                '--ba-real': modelRealismFilter,
                              } as React.CSSProperties
                            }
                            onAnimationEnd={
                              layer.isIncoming
                                ? () => handleWipeEnd(layer.id)
                                : undefined
                            }
                            role="img"
                            aria-label={`${activeLook.name} bridal styling preview`}
                          />
                        ))}
                      </div>

                      {/* Signature Glowing Champagne-Brass Scan Beam */}
                      {scanKey > 0 && (
                        <div
                          key={scanKey}
                          className="ba-scan is-go"
                          aria-hidden="true"
                        />
                      )}

                      {/* Interactive Service Hotspots (visible in Full framing) */}
                      <div className="ba-hotspots">
                        {activeLook.hotspots.map((spot) => {
                          const groupInfo = PIECE_GROUPS.find(
                            (g) => g.key === spot.group
                          );
                          const matchingPiece = activeLook.pieces.find(
                            (p) => p.group === spot.group
                          );
                          return (
                            <button
                              key={`${activeLook.id}-${spot.group}`}
                              type="button"
                              className="ba-hotspot"
                              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                              onClick={() => handleHotspotClick(spot.group)}
                              aria-label={`Inspect ${groupInfo?.label ?? spot.group} detail`}
                            >
                              <span className="ba-hotspot-dot" />
                              <span className="ba-hotspot-tip">
                                <strong>{groupInfo?.label}</strong>
                                {matchingPiece ? (
                                  <>
                                    {' · '}
                                    <span>{matchingPiece.name}</span>
                                  </>
                                ) : null}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Atelier Customization & Direct Booking Panel */}
            <aside
              className="ba-panel ba-glass"
              aria-label="Bridal customization panel"
            >
              <AnimatePresence mode="wait">
                {/* 1. LOOKS TAB */}
                {activeTab === 'looks' && (
                  <motion.div
                    key="panel-looks"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                    }}
                  >
                    <div className="ba-panel__head">
                      <h2 className="ba-panel__title">BRIDAL LOOKS</h2>
                      <span className="ba-panel__note">
                        {filteredLooks.length} edits · {activeLook.duration}
                      </span>
                    </div>

                    <div className="ba-chips">
                      {CEREMONY_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          className="ba-chip"
                          data-active={category === cat.id}
                          onClick={() => setCategory(cat.id)}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="ba-look-grid">
                      {filteredLooks.map((look) => {
                        const globalIdx = BRIDAL_ATELIER_LOOKS.findIndex(
                          (l) => l.id === look.id
                        );
                        const isSelected = globalIdx === lookIndex;
                        const isFav = favorites.includes(look.id);
                        return (
                          <button
                            key={look.id}
                            type="button"
                            className="ba-look-card"
                            data-active={isSelected}
                            data-roulette={rouletteId === look.id}
                            onClick={() => selectLook(globalIdx)}
                            onDoubleClick={() =>
                              toggleFavorite(look.id, look.name)
                            }
                            title={`${look.name} (${formatINR(look.basePrice)}) — double-click to favorite`}
                          >
                            <div
                              className="ba-look-card__img"
                              style={{ backgroundImage: `url(${look.image})` }}
                            />
                            {isFav && (
                              <span
                                className="ba-look-card__fav"
                                aria-label="Favorited"
                              >
                                <Heart size={11} fill="#B9A36A" />
                              </span>
                            )}
                            <span className="ba-look-card__tag">
                              {look.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 4-Group Service Breakdown Accordion */}
                    <div className="ba-accordion">
                      {PIECE_GROUPS.map((group) => {
                        const items = activeLook.pieces.filter(
                          (p) => p.group === group.key
                        );
                        if (items.length === 0) return null;
                        const isOpen = openGroups[group.key];
                        const includedCount = items.filter(
                          (p) => !excludedPieceIds[p.id]
                        ).length;

                        return (
                          <div key={group.key} className="ba-acc-row">
                            <button
                              type="button"
                              className="ba-acc-trigger"
                              aria-expanded={isOpen}
                              onClick={() =>
                                setOpenGroups((prev) => ({
                                  ...prev,
                                  [group.key]: !prev[group.key],
                                }))
                              }
                            >
                              <span>
                                {group.label}
                                <span className="ba-acc-count">
                                  ({includedCount}/{items.length})
                                </span>
                              </span>
                              {isOpen ? (
                                <ChevronUp size={15} />
                              ) : (
                                <ChevronDown size={15} />
                              )}
                            </button>

                            {isOpen && (
                              <div className="ba-acc-body">
                                {items.map((piece) => {
                                  const isIncluded =
                                    !excludedPieceIds[piece.id];
                                  return (
                                    <div
                                      key={piece.id}
                                      className="ba-piece-line"
                                    >
                                      <div className="ba-piece-copy">
                                        <div className="ba-piece-name">
                                          {piece.name}
                                        </div>
                                        <div className="ba-piece-detail">
                                          {piece.detail}
                                        </div>
                                      </div>
                                      <span className="ba-piece-price">
                                        {formatINR(piece.price)}
                                      </span>
                                      <button
                                        type="button"
                                        className="ba-add-btn"
                                        data-added={isIncluded}
                                        onClick={() => togglePiece(piece.id)}
                                        aria-label={
                                          isIncluded
                                            ? `Remove ${piece.name} from booking`
                                            : `Add ${piece.name} to booking`
                                        }
                                      >
                                        {isIncluded ? (
                                          <Check size={13} />
                                        ) : (
                                          <Plus size={13} />
                                        )}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* 2. GLAM & DRAPING TAB */}
                {activeTab === 'glam' && (
                  <motion.div
                    key="panel-glam"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="ba-tune-block"
                  >
                    <div className="ba-panel__head" style={{ marginBottom: 4 }}>
                      <h2 className="ba-panel__title">GLAM &amp; DRAPING</h2>
                      <span className="ba-panel__note">
                        {activeLook.subtitle}
                      </span>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Makeup Finish</span>
                        <span>{makeupFinish}</span>
                      </div>
                      <div className="ba-opt-row">
                        {MAKEUP_FINISH_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className="ba-opt-btn"
                            data-active={makeupFinish === opt}
                            onClick={() => {
                              setMakeupFinish(opt);
                              triggerRescan();
                              showToast(`Makeup finish: ${opt}`);
                            }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Lip &amp; Cheek Palette</span>
                        <span>{activeLipTone.label}</span>
                      </div>
                      <div className="ba-swatch-row">
                        {LIP_TONE_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.id}
                            type="button"
                            className="ba-swatch"
                            data-active={lipToneId === swatch.id}
                            style={{ backgroundColor: swatch.hex }}
                            onClick={() => {
                              setLipToneId(swatch.id);
                              triggerRescan();
                              showToast(`Lip shade: ${swatch.label}`);
                            }}
                            aria-label={swatch.label}
                            title={swatch.label}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Hair &amp; Floral Architecture</span>
                      </div>
                      <div className="ba-opt-row">
                        {HAIR_STYLE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className="ba-opt-btn"
                            data-active={hairStyle === opt}
                            onClick={() => {
                              setHairStyle(opt);
                              triggerRescan();
                              showToast(`Hairstyle: ${opt}`);
                            }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Dupatta Draping</span>
                      </div>
                      <div className="ba-opt-row">
                        {DRAPING_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className="ba-opt-btn"
                            data-active={drapingStyle === opt}
                            onClick={() => {
                              setDrapingStyle(opt);
                              triggerRescan();
                              showToast(`Draping: ${opt}`);
                            }}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Eye Drama</span>
                        <span>{eyeDrama}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={eyeDrama}
                        onChange={(e) => setEyeDrama(Number(e.target.value))}
                        onMouseUp={triggerRescan}
                        onTouchEnd={triggerRescan}
                        className="ba-slider"
                        style={{
                          background: `linear-gradient(90deg, #737B4C ${eyeDrama}%, var(--ba-track) ${eyeDrama}%)`,
                        }}
                        aria-label="Eye drama intensity"
                      />
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Blush &amp; Highlight Tint</span>
                        <span>{blushTint}%</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={100}
                        value={blushTint}
                        onChange={(e) => setBlushTint(Number(e.target.value))}
                        onMouseUp={triggerRescan}
                        onTouchEnd={triggerRescan}
                        className="ba-slider"
                        style={{
                          background: `linear-gradient(90deg, #737B4C ${blushTint}%, var(--ba-track) ${blushTint}%)`,
                        }}
                        aria-label="Blush and highlight tint"
                      />
                    </div>
                  </motion.div>
                )}

                {/* 3. ADD-ONS & FAMILY TAB */}
                {activeTab === 'addons' && (
                  <motion.div
                    key="panel-addons"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="ba-tune-block"
                  >
                    <div className="ba-panel__head" style={{ marginBottom: 4 }}>
                      <h2 className="ba-panel__title">BRIDAL ADD-ONS</h2>
                      <span className="ba-panel__note">
                        {selectedAddons.length} selected
                      </span>
                    </div>

                    {BRIDAL_ADDONS.map((addon) => {
                      const isAdded = selectedAddonIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          className="ba-addon-card"
                          data-active={isAdded}
                          onClick={() => toggleAddon(addon.id)}
                        >
                          <div className="ba-piece-copy">
                            <div className="ba-piece-name">{addon.name}</div>
                            <div className="ba-piece-detail">{addon.note}</div>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                            }}
                          >
                            <span className="ba-piece-price">
                              {formatINR(addon.price)}
                            </span>
                            <span
                              className="ba-add-btn"
                              data-added={isAdded}
                              aria-hidden="true"
                            >
                              {isAdded ? (
                                <Check size={13} />
                              ) : (
                                <Plus size={13} />
                              )}
                            </span>
                          </div>
                        </button>
                      );
                    })}

                    <div className="ba-stepper">
                      <div>
                        <div className="ba-piece-name">
                          Family &amp; Bridesmaid Glam
                        </div>
                        <div className="ba-piece-detail">
                          {formatINR(FAMILY_MAKEUP_RATE)} per guest (HD makeup +
                          hair)
                        </div>
                      </div>
                      <div className="ba-stepper__btns">
                        <button
                          type="button"
                          className="ba-stepper__btn"
                          onClick={() =>
                            setFamilyMakeupCount((c) => Math.max(0, c - 1))
                          }
                          aria-label="Decrease family makeup count"
                        >
                          <Minus size={14} />
                        </button>
                        <span
                          style={{
                            minWidth: 22,
                            textAlign: 'center',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {familyMakeupCount}
                        </span>
                        <button
                          type="button"
                          className="ba-stepper__btn"
                          onClick={() =>
                            setFamilyMakeupCount((c) => Math.min(12, c + 1))
                          }
                          aria-label="Increase family makeup count"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="ba-book-whatsapp"
                      onClick={() => {
                        setActiveTab('book');
                        setActiveSideItem('book');
                      }}
                    >
                      <CalendarCheck size={16} />
                      <span>
                        Review &amp; Book · {formatINR(estimatedTotal)}
                      </span>
                    </button>
                  </motion.div>
                )}

                {/* 4. SUMMARY DOSSIER TAB (5-Axis Radar + Auto-Typed Bridal Brief) */}
                {activeTab === 'summary' && (
                  <motion.div
                    key="panel-summary"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="ba-tune-block"
                  >
                    <div className="ba-panel__head" style={{ marginBottom: 4 }}>
                      <h2 className="ba-panel__title">BRIDAL DOSSIER</h2>
                      <span className="ba-panel__note">
                        {activeLook.occasion}
                      </span>
                    </div>

                    {/* 5-Axis Bridal Profile Radar Chart */}
                    <div className="ba-radar-box">
                      <svg
                        viewBox="0 0 220 192"
                        width="220"
                        height="192"
                        role="img"
                        aria-label="Bridal look profile radar chart"
                      >
                        {[0.35, 0.68, 1].map((scale) => {
                          const pts = radarMetrics
                            .map((_, i) => {
                              const a =
                                -Math.PI / 2 +
                                (i * 2 * Math.PI) / radarMetrics.length;
                              const r = 64 * scale;
                              return `${(110 + Math.cos(a) * r).toFixed(1)},${(96 + Math.sin(a) * r).toFixed(1)}`;
                            })
                            .join(' ');
                          return (
                            <polygon
                              key={scale}
                              points={pts}
                              fill="none"
                              stroke="currentColor"
                              strokeOpacity="0.18"
                              strokeWidth="1"
                            />
                          );
                        })}

                        {radarMetrics.map((m, i) => {
                          const a =
                            -Math.PI / 2 +
                            (i * 2 * Math.PI) / radarMetrics.length;
                          const x2 = 110 + Math.cos(a) * 64;
                          const y2 = 96 + Math.sin(a) * 64;
                          const lx = 110 + Math.cos(a) * 82;
                          const ly = 96 + Math.sin(a) * 78;
                          return (
                            <g key={m.label}>
                              <line
                                x1="110"
                                y1="96"
                                x2={x2}
                                y2={y2}
                                stroke="currentColor"
                                strokeOpacity="0.18"
                                strokeWidth="1"
                              />
                              <text
                                x={lx}
                                y={ly}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="currentColor"
                                fontSize="9.5"
                                fontWeight="600"
                              >
                                {m.label}
                              </text>
                            </g>
                          );
                        })}

                        <polygon
                          points={radarPolygon}
                          fill="rgba(115, 123, 76, 0.28)"
                          stroke="#737B4C"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>

                    {/* Auto-typed Editorial Bridal Brief */}
                    <div className="ba-story-box">
                      <span>{storyTyped}</span>
                      <span className="ba-caret" aria-hidden="true" />
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="ba-opt-btn"
                        style={{ flex: 1 }}
                        onClick={() => setStorySeed((s) => s + 1)}
                      >
                        Rewrite Brief
                      </button>
                      <button
                        type="button"
                        className="ba-book-whatsapp"
                        style={{ flex: 1.5, minHeight: 40 }}
                        onClick={() => {
                          setActiveTab('book');
                          setActiveSideItem('book');
                        }}
                      >
                        <CalendarCheck size={15} />
                        <span>Book Look</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* 5. DIRECT WEDDING BOOKING TAB */}
                {activeTab === 'book' && (
                  <motion.div
                    key="panel-book"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="ba-book-form"
                  >
                    <div className="ba-panel__head" style={{ marginBottom: 4 }}>
                      <h2 className="ba-panel__title">BOOK WEDDING LOOK</h2>
                      <span className="ba-panel__note">
                        {activeLook.duration}
                      </span>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Bride Name</span>
                      </div>
                      <input
                        type="text"
                        className="ba-input"
                        value={brideName}
                        onChange={(e) => setBrideName(e.target.value)}
                        placeholder="Enter bride's full name"
                      />
                    </div>

                    <div className="ba-book-row-2">
                      <div>
                        <div className="ba-field-label">
                          <span>Wedding Date</span>
                        </div>
                        <input
                          type="date"
                          className="ba-input"
                          value={weddingDate}
                          onChange={(e) => setWeddingDate(e.target.value)}
                        />
                      </div>

                      <div>
                        <div className="ba-field-label">
                          <span>Service Location</span>
                        </div>
                        <div className="ba-opt-row" style={{ gap: 5 }}>
                          <button
                            type="button"
                            className="ba-opt-btn"
                            style={{
                              flex: 1,
                              padding: '8px 6px',
                              fontSize: 11,
                            }}
                            data-active={venueMode === 'salon'}
                            onClick={() => setVenueMode('salon')}
                          >
                            Salon
                          </button>
                          <button
                            type="button"
                            className="ba-opt-btn"
                            style={{
                              flex: 1,
                              padding: '8px 6px',
                              fontSize: 11,
                            }}
                            data-active={venueMode === 'venue'}
                            onClick={() => setVenueMode('venue')}
                          >
                            Venue Visit
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="ba-field-label">
                        <span>Phone or Outfit Notes</span>
                      </div>
                      <input
                        type="text"
                        className="ba-input"
                        value={phoneNote}
                        onChange={(e) => setPhoneNote(e.target.value)}
                        placeholder="e.g., Red zardozi lehenga, morning 6 AM phera"
                      />
                    </div>

                    {/* Itemized Wedding Estimate Card */}
                    <div className="ba-book-summary">
                      <div className="ba-book-summary__row">
                        <span>
                          {activeLook.name} ({selectedPieces.length} rituals)
                        </span>
                        <strong>{formatINR(ritualsTotal)}</strong>
                      </div>
                      <div className="ba-book-summary__row">
                        <span>
                          {makeupFinish} · {hairStyle}
                        </span>
                        <span>Included</span>
                      </div>
                      {selectedAddons.length > 0 && (
                        <div className="ba-book-summary__row">
                          <span>Add-ons ({selectedAddons.length})</span>
                          <strong>{formatINR(addonsTotal)}</strong>
                        </div>
                      )}
                      {familyMakeupCount > 0 && (
                        <div className="ba-book-summary__row">
                          <span>
                            Family / Bridesmaid ({familyMakeupCount})
                          </span>
                          <strong>{formatINR(familyTotal)}</strong>
                        </div>
                      )}
                      <div className="ba-book-summary__total">
                        <span>Estimated Package</span>
                        <span className="ba-book-summary__amount">
                          {formatINR(estimatedTotal)}
                        </span>
                      </div>
                    </div>

                    <a
                      href={whatsappBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ba-book-whatsapp"
                    >
                      <MessageCircle size={17} />
                      <span>Confirm Bridal Booking on WhatsApp</span>
                    </a>

                    <p className="ba-book-footnote">
                      Sends your exact curated bridal look &amp; estimate
                      directly to Nita&apos;s Salon Rajkot.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </aside>
          </div>

          {/* Bottom Studio Control Deck */}
          <div className="ba-bottom-stack">
            {/* Floating Saved Lookbook Drawer */}
            <AnimatePresence>
              {libraryOpen && (
                <motion.div
                  key="ba-library-drawer"
                  className="ba-library-drawer ba-glass"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.22 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className="ba-panel__title">
                      SAVED LOOKBOOK ({savedLooks.length})
                    </span>
                    <button
                      type="button"
                      className="ba-mini-btn"
                      onClick={() => setLibraryOpen(false)}
                      aria-label="Close saved lookbook"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {savedLooks.length === 0 ? (
                    <p
                      style={{
                        margin: '10px 0 2px',
                        fontSize: 12,
                        color: 'var(--ba-ink-2)',
                      }}
                    >
                      Tap &ldquo;Save &amp; Book Look&rdquo; to bookmark your
                      bridal edits here for side-by-side recall.
                    </p>
                  ) : (
                    <div className="ba-library-row">
                      {savedLooks.map((snap) => (
                        <button
                          key={snap.id}
                          type="button"
                          className="ba-saved-card"
                          onClick={() => handleLoadSaved(snap)}
                          title={`${snap.lookName} · ${snap.filterLabel} (${snap.glow}% radiance)`}
                        >
                          <div
                            className="ba-saved-card__img"
                            style={{ backgroundImage: `url(${snap.image})` }}
                          />
                          <span
                            className="ba-look-card__tag"
                            style={{ fontSize: 9, padding: '3px 4px' }}
                          >
                            {snap.lookName}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Center Control Bar: Undo / Redo / Pose / Reset */}
            <div className="ba-ctrl-bar ba-glass">
              <button
                type="button"
                className="ba-ctrl-btn"
                onClick={handleUndo}
                disabled={!canUndo}
              >
                <Undo2 size={14} />
                <span>Undo</span>
              </button>

              <button
                type="button"
                className="ba-ctrl-btn"
                onClick={handleRedo}
                disabled={!canRedo}
              >
                <Redo2 size={14} />
                <span>Redo</span>
              </button>

              <button
                type="button"
                className="ba-ctrl-btn ba-ctrl-btn--pose"
                onClick={handleCyclePose}
              >
                <Focus size={14} />
                <span>Pose: {POSE_LABELS[pose]}</span>
              </button>

              <button
                type="button"
                className="ba-ctrl-btn"
                onClick={handleReset}
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            </div>

            {/* Bottom 3-Column Dock: Glow Realism | Lighting Filter Strip | Save & Book */}
            <div className="ba-bottom-row">
              {/* Bridal Radiance / Realism Slider */}
              <div className="ba-glow-panel ba-glass">
                <div className="ba-field-label" style={{ marginBottom: 0 }}>
                  <span>BRIDAL RADIANCE</span>
                  <span
                    style={{
                      color: 'var(--ba-brass-text)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {glow}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={glow}
                  onChange={(e) => setGlow(Number(e.target.value))}
                  onMouseUp={() =>
                    pushHistory({ lookIndex, filterIndex, glow })
                  }
                  onTouchEnd={() =>
                    pushHistory({ lookIndex, filterIndex, glow })
                  }
                  className="ba-slider"
                  style={{
                    background: `linear-gradient(90deg, #737B4C ${glow}%, var(--ba-track) ${glow}%)`,
                  }}
                  aria-label="Bridal radiance and skin clarity level"
                />
                <div className="ba-glow-ends">
                  <span>Soft Natural</span>
                  <span>Editorial HD</span>
                </div>
              </div>

              {/* Wedding Lighting Filter Strip with Face-Crop Previews */}
              <div className="ba-filter-panel ba-glass">
                <div className="ba-filter-select-wrap">
                  <button
                    type="button"
                    className="ba-filter-trigger"
                    aria-expanded={filterMenuOpen}
                    onClick={() => setFilterMenuOpen((o) => !o)}
                  >
                    <span>{activeFilter.label}</span>
                    {filterMenuOpen ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronUp size={14} />
                    )}
                  </button>

                  {filterMenuOpen && (
                    <div className="ba-filter-menu ba-glass" role="menu">
                      {LIGHTING_FILTERS.map((filt, idx) => (
                        <button
                          key={filt.id}
                          type="button"
                          role="menuitem"
                          className="ba-filter-menu-item"
                          data-active={idx === filterIndex}
                          onClick={() => handleSelectFilter(idx)}
                        >
                          {filt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ba-thumbs">
                  {LIGHTING_FILTERS.slice(0, 5).map((filt, idx) => (
                    <button
                      key={filt.id}
                      type="button"
                      className="ba-thumb"
                      data-active={idx === filterIndex}
                      onClick={() => handleSelectFilter(idx)}
                      title={filt.label}
                      aria-label={`Apply ${filt.label} wedding lighting`}
                    >
                      <span
                        className="ba-thumb__face"
                        style={{
                          backgroundImage: `url(${activeLook.image})`,
                          backgroundPosition: activeLook.facePosition,
                          filter: filt.gradeFilter,
                        }}
                      />
                      <span
                        className="ba-thumb__tint"
                        style={{ background: filt.tintBg }}
                      />
                    </button>
                  ))}

                  <button
                    type="button"
                    className="ba-mini-btn"
                    onClick={() =>
                      handleSelectFilter(
                        (filterIndex + 1) % LIGHTING_FILTERS.length
                      )
                    }
                    aria-label="Next lighting mood"
                    title="Next Lighting Mood"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              {/* Primary Save & Book CTA */}
              <div className="ba-save-panel ba-glass">
                <button
                  type="button"
                  className="ba-save-btn"
                  data-shine={saveShine}
                  onClick={handleSaveAndBook}
                >
                  <Sparkles size={15} />
                  <span>SAVE &amp; BOOK LOOK</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
