import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  Settings2,
  Share2,
  Square,
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import Breadcrumbs from '../components/Breadcrumbs';
import { Seo } from '../components/Seo';
import {
  fetchSurahArabic,
  fetchSurahAudio,
  fetchSurahList,
  fetchSurahTranslation,
  fetchSurahTransliteration,
  SurahData,
  SurahMeta,
} from '../services/quranApi';
import {
  addBookmark,
  loadBookmarks,
  loadLastRead,
  loadQuranSettings,
  recordHistory,
  removeBookmark,
  saveLastRead,
  saveQuranSettings,
  QuranBookmark,
  QuranSettings,
} from '../services/quranReading';

const REV_LABEL: Record<string, string> = { Meccan: 'Makki', Medinan: 'Madani' };

const QuranSurahPage: React.FC = () => {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const [searchParams] = useSearchParams();
  const surahNum = Number(surahNumber);
  const validSurah = Number.isInteger(surahNum) && surahNum >= 1 && surahNum <= 114;

  const targetAyah = useMemo(() => {
    const raw = Number(searchParams.get('ayah'));
    return Number.isInteger(raw) && raw >= 1 ? raw : null;
  }, [searchParams]);

  const [arabic, setArabic] = useState<SurahData | null>(null);
  const [translation, setTranslation] = useState<Map<number, string>>(new Map());
  const [transliteration, setTransliteration] = useState<{ surah: number; map: Map<number, string> } | null>(null);
  const [metaList, setMetaList] = useState<SurahMeta[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadToken, setLoadToken] = useState(0);
  const [settings, setSettings] = useState<QuranSettings>(() => loadQuranSettings());
  const [showSettings, setShowSettings] = useState(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [notice, setNotice] = useState<{ ayah: number; text: string } | null>(null);
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  // ─── Audio (one shared element; refs keep the ended handler stable) ───
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingAyahRef = useRef<number | null>(null);
  const audioMapRef = useRef<Map<number, string>>(new Map());
  const totalAyahsRef = useRef(0);

  const stopAudio = useCallback(() => {
    playingAyahRef.current = null;
    setPlayingAyah(null);
    setPaused(false);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
  }, []);

  const playAyah = useCallback(
    (ayahNumber: number) => {
      const audio = audioRef.current;
      const url = audioMapRef.current.get(ayahNumber);
      if (!audio || !url) return;
      playingAyahRef.current = ayahNumber;
      setPlayingAyah(ayahNumber);
      setPaused(false);
      audio.src = url;
      void audio.play().catch(() => stopAudio());
    },
    [stopAudio],
  );

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;
    const onEnded = () => {
      const current = playingAyahRef.current;
      if (current == null) return;
      const next = current + 1;
      if (next <= totalAyahsRef.current && audioMapRef.current.has(next)) {
        playAyah(next);
      } else {
        stopAudio();
      }
    };
    const onError = () => stopAudio();
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      audioRef.current = null;
    };
  }, [playAyah, stopAudio]);

  // ─── Load the surah (Arabic + translation + audio + list, in parallel) ───
  useEffect(() => {
    if (!validSurah) {
      setLoading(false);
      return;
    }
    stopAudio();
    setBookmarks([]);
    setNotice(null);
    setHighlightedAyah(null);
    setTransliteration(null);
    let cancelled = false;
    setLoading(true);
    setError(null);
    setArabic(null);
    Promise.all([
      fetchSurahArabic(surahNum),
      fetchSurahTranslation(surahNum),
      fetchSurahAudio(surahNum),
      fetchSurahList(),
    ])
      .then(([arabicData, translationMap, audioMap, list]) => {
        if (cancelled) return;
        audioMapRef.current = audioMap;
        totalAyahsRef.current = arabicData.numberOfAyahs;
        setArabic(arabicData);
        setTranslation(translationMap);
        setMetaList(list);
        setBookmarks(loadBookmarks());
        const saved = loadLastRead();
        const reachedAyah = saved && saved.surah === surahNum ? saved.ayah : 1;
        recordHistory({
          surah: arabicData.number,
          ayah: reachedAyah,
          surahName: arabicData.name,
          englishName: arabicData.englishName,
          visitedAt: Date.now(),
        });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load this surah.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [surahNum, validSurah, loadToken, stopAudio]);

  // ─── Transliteration is fetched lazily, only when the toggle is on ───
  useEffect(() => {
    if (!settings.showTransliteration || !validSurah) return;
    if (transliteration && transliteration.surah === surahNum) return;
    let cancelled = false;
    fetchSurahTransliteration(surahNum)
      .then((map) => {
        if (!cancelled) setTransliteration({ surah: surahNum, map });
      })
      .catch(() => {
        // Transliteration is optional — the Arabic and translation stay up.
      });
    return () => {
      cancelled = true;
    };
  }, [settings.showTransliteration, surahNum, validSurah, transliteration]);

  // ─── Jump to a deep-linked ayah (Juz navigation) once the text loads ───
  useEffect(() => {
    if (!arabic || !targetAyah) return;
    if (targetAyah > arabic.numberOfAyahs) return;
    const el = document.getElementById(`ayah-${targetAyah}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedAyah(targetAyah);
    const timer = window.setTimeout(() => setHighlightedAyah(null), 4000);
    return () => window.clearTimeout(timer);
  }, [arabic, targetAyah]);

  const updateSettings = (next: QuranSettings) => {
    setSettings(next);
    saveQuranSettings(next);
  };

  const toggleAyahAudio = (ayahNumber: number) => {
    const audio = audioRef.current;
    if (playingAyah === ayahNumber) {
      if (!audio) return;
      if (paused) {
        void audio.play().catch(() => stopAudio());
        setPaused(false);
      } else {
        audio.pause();
        setPaused(true);
      }
      return;
    }
    playAyah(ayahNumber);
  };

  const showNotice = (ayahNumber: number, text: string) => {
    setNotice({ ayah: ayahNumber, text });
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2500);
  };

  const isBookmarked = (ayahNumber: number) =>
    bookmarks.some((b) => b.surah === surahNum && b.ayah === ayahNumber);

  const toggleBookmark = (ayahNumber: number) => {
    if (!arabic) return;
    if (isBookmarked(ayahNumber)) {
      setBookmarks(removeBookmark(surahNum, ayahNumber));
      showNotice(ayahNumber, 'Bookmark removed');
      return;
    }
    setBookmarks(
      addBookmark({
        surah: arabic.number,
        ayah: ayahNumber,
        surahName: arabic.name,
        englishName: arabic.englishName,
        savedAt: Date.now(),
      }),
    );
    // Keep "Continue reading" pointing at the latest bookmarked ayah.
    saveLastRead({
      surah: arabic.number,
      ayah: ayahNumber,
      surahName: arabic.name,
      englishName: arabic.englishName,
      savedAt: Date.now(),
    });
    showNotice(ayahNumber, 'Bookmarked');
  };

  const ayahShareText = (ayahNumber: number): string => {
    if (!arabic) return '';
    const ayah = arabic.ayahs.find((a) => a.numberInSurah === ayahNumber);
    if (!ayah) return '';
    const trans = translation.get(ayahNumber);
    const lines = [ayah.text];
    if (trans) lines.push(trans);
    lines.push(`— Quran ${arabic.number}:${ayahNumber} (${arabic.englishName})`);
    lines.push(`https://mohammadiacademy.org/quran/${arabic.number}?ayah=${ayahNumber}`);
    return lines.join('\n');
  };

  const copyAyah = async (ayahNumber: number) => {
    const text = ayahShareText(ayahNumber);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showNotice(ayahNumber, 'Copied');
    } catch {
      showNotice(ayahNumber, 'Could not copy — your browser blocked it');
    }
  };

  const shareAyah = async (ayahNumber: number) => {
    if (!arabic) return;
    const text = ayahShareText(ayahNumber);
    const url = `https://mohammadiacademy.org/quran/${arabic.number}?ayah=${ayahNumber}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Quran ${arabic.number}:${ayahNumber} — Surah ${arabic.englishName}`,
          text,
          url,
        });
        showNotice(ayahNumber, 'Shared');
      } catch {
        // Share sheet dismissed — nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showNotice(ayahNumber, 'Link copied — share it from anywhere');
    } catch {
      showNotice(ayahNumber, 'Could not copy — your browser blocked it');
    }
  };

  // Clear any pending notice timer on unmount.
  useEffect(
    () => () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    },
    [],
  );

  const prevSurah = metaList && validSurah && surahNum > 1 ? metaList[surahNum - 2] : null;
  const nextSurah = metaList && validSurah && surahNum < 114 ? metaList[surahNum] : null;
  const juzRange = useMemo(() => {
    if (!arabic) return null;
    const juzSet = new Set(arabic.ayahs.map((a) => a.juz).filter((j): j is number => typeof j === 'number'));
    const sorted = [...juzSet].sort((a, b) => a - b);
    if (sorted.length === 0) return null;
    return sorted.length === 1 ? `Juz ${sorted[0]}` : `Juz ${sorted[0]}–${sorted[sorted.length - 1]}`;
  }, [arabic]);

  const seoTitle = arabic
    ? `Surah ${arabic.englishName} (${arabic.number}) — Read the Quran`
    : 'Read the Quran — Free Quran Reader';

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <Seo
        title={seoTitle}
        description={
          arabic
            ? `Read Surah ${arabic.englishName} (${arabic.englishNameTranslation}) — ${arabic.numberOfAyahs} ayahs with Arabic text, English translation and audio recitation by Mishary Rashid Alafasy.`
            : 'Read the Holy Quran online for free — Arabic text, English translation, transliteration and audio recitation.'
        }
        path={validSurah ? `/quran/${surahNum}` : '/quran'}
      />
      <PublicNavbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: 'Quran', path: '/quran' },
            { label: arabic ? `Surah ${arabic.englishName}` : `Surah ${surahNum}` },
          ]}
        />

        {!validSurah && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertTriangle size={28} className="mx-auto text-red-500" />
            <h1 className="font-display mt-4 text-2xl font-bold text-red-700">Surah not found</h1>
            <p className="mt-2 text-sm text-red-600/80">
              Surahs are numbered 1 to 114. Please pick one from the list.
            </p>
            <Link to="/quran" className="btn-emerald mt-6 !px-6 !py-3">
              Browse All Surahs
            </Link>
          </div>
        )}

        {validSurah && loading && (
          <div className="flex flex-col items-center gap-3 py-24 text-[#071A16]/60">
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#0E745E]/20 border-t-[#0E745E]" />
            <p className="text-sm font-semibold">Loading Surah {surahNum}…</p>
          </div>
        )}

        {validSurah && error && !loading && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertTriangle size={28} className="mx-auto text-red-500" />
            <h1 className="font-display mt-4 text-2xl font-bold text-red-700">Could not load this surah</h1>
            <p className="mt-2 text-sm text-red-600/80">{error}</p>
            <button type="button" onClick={() => setLoadToken((t) => t + 1)} className="btn-emerald mt-6 !px-6 !py-3">
              Try Again
            </button>
          </div>
        )}

        {validSurah && arabic && !loading && (
          <>
            {/* Surah header */}
            <header className="mt-6 text-center">
              <p dir="rtl" className="font-quran text-5xl leading-snug text-[#071A16] md:text-6xl">
                {arabic.name}
              </p>
              <h1 className="font-display mt-3 text-3xl font-bold md:text-4xl">
                Surah {arabic.englishName}
              </h1>
              <p className="mt-2 text-sm font-semibold text-[#071A16]/55">
                {arabic.englishNameTranslation} · {REV_LABEL[arabic.revelationType] ?? arabic.revelationType} ·{' '}
                {arabic.numberOfAyahs} Ayahs
                {juzRange ? ` · ${juzRange}` : ''}
              </p>

              {/* Play + settings */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {playingAyah === null ? (
                  <button type="button" onClick={() => playAyah(1)} className="btn-emerald !px-6 !py-3">
                    <Play size={15} />
                    Play Surah
                  </button>
                ) : (
                  <button type="button" onClick={stopAudio} className="btn-emerald !px-6 !py-3">
                    <Square size={14} />
                    Stop Recitation
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowSettings((v) => !v)}
                  className="btn-ghost !px-6 !py-3"
                  aria-expanded={showSettings}
                >
                  <Settings2 size={15} />
                  Reading Settings
                </button>
              </div>

              {/* Settings panel */}
              {showSettings && (
                <div className="card mx-auto mt-6 max-w-xl p-6 text-left">
                  <label className="block">
                    <span className="flex items-center justify-between text-sm font-bold text-[#071A16]">
                      Arabic text size
                      <span className="rounded-full bg-[#0E745E]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0E745E]">
                        {settings.arabicFontSize}px
                      </span>
                    </span>
                    <input
                      type="range"
                      min={24}
                      max={48}
                      step={2}
                      value={settings.arabicFontSize}
                      onChange={(e) =>
                        updateSettings({ ...settings, arabicFontSize: Number(e.target.value) })
                      }
                      className="mt-3 w-full accent-[#0E745E]"
                      aria-label="Arabic text size"
                    />
                  </label>
                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.showTranslation}
                      onClick={() => updateSettings({ ...settings, showTranslation: !settings.showTranslation })}
                      className="flex w-full items-center justify-between rounded-xl border border-[#E5E7EB] px-4 py-3 text-sm font-bold text-[#071A16] transition-colors hover:border-[#C89B3C]/60"
                    >
                      English translation
                      <span
                        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                          settings.showTranslation ? 'justify-end bg-[#0E745E]' : 'justify-start bg-[#071A16]/15'
                        }`}
                      >
                        <span className="h-5 w-5 rounded-full bg-white shadow" />
                      </span>
                    </button>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.showTransliteration}
                      onClick={() =>
                        updateSettings({ ...settings, showTransliteration: !settings.showTransliteration })
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-[#E5E7EB] px-4 py-3 text-sm font-bold text-[#071A16] transition-colors hover:border-[#C89B3C]/60"
                    >
                      Transliteration
                      <span
                        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                          settings.showTransliteration ? 'justify-end bg-[#0E745E]' : 'justify-start bg-[#071A16]/15'
                        }`}
                      >
                        <span className="h-5 w-5 rounded-full bg-white shadow" />
                      </span>
                    </button>
                  </div>
                  <p className="mt-4 text-xs text-[#071A16]/50">
                    Your reading settings are saved on this device only.
                  </p>
                </div>
              )}
            </header>

            {/* Bismillah (split off ayah 1 — not shown for surahs 1 and 9) */}
            {arabic.bismillah && (
              <div className="mt-10 text-center">
                <div className="gold-rule mx-auto max-w-xs" />
                <p dir="rtl" className="font-quran mt-5 text-3xl leading-relaxed text-[#071A16] md:text-4xl">
                  {arabic.bismillah}
                </p>
                <div className="gold-rule mx-auto mt-5 max-w-xs" />
              </div>
            )}

            {/* Ayahs */}
            <ol className="mt-8 space-y-4">
              {arabic.ayahs.map((ayah, index) => {
                const prevJuz = index > 0 ? arabic.ayahs[index - 1].juz : undefined;
                const juzBreak = typeof ayah.juz === 'number' && ayah.juz !== prevJuz && index !== 0;
                const isPlaying = playingAyah === ayah.numberInSurah;
                const isSaved = isBookmarked(ayah.numberInSurah);
                return (
                  <React.Fragment key={ayah.numberInSurah}>
                    {juzBreak && (
                      <li aria-hidden="true" className="flex items-center gap-3 pt-2">
                        <span className="gold-rule flex-1" />
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#C89B3C]">
                          Juz {ayah.juz}
                        </span>
                        <span className="gold-rule flex-1" />
                      </li>
                    )}
                    <li
                      id={`ayah-${ayah.numberInSurah}`}
                      className={`card scroll-mt-28 p-5 transition-all sm:p-6 ${
                        isPlaying
                          ? 'border-[#0E745E] ring-2 ring-[#0E745E]/30'
                          : highlightedAyah === ayah.numberInSurah
                            ? 'border-[#C89B3C] ring-2 ring-[#C89B3C]/40'
                            : ''
                      }`}
                    >
                      {/* Row actions */}
                      <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#C89B3C]/50 bg-[#C89B3C]/10 text-xs font-extrabold text-[#A87E2C]">
                          {ayah.numberInSurah}
                        </span>
                        {ayah.sajda && (
                          <span className="rounded-full bg-[#0E745E]/10 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E745E]">
                            Sajda
                          </span>
                        )}
                        <span className="flex-1" />
                        <button
                          type="button"
                          onClick={() => toggleAyahAudio(ayah.numberInSurah)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                            isPlaying
                              ? 'bg-[#0E745E] text-white'
                              : 'border border-[#E5E7EB] text-[#071A16]/70 hover:border-[#0E745E] hover:text-[#0E745E]'
                          }`}
                          aria-label={isPlaying && !paused ? `Pause ayah ${ayah.numberInSurah}` : `Listen to ayah ${ayah.numberInSurah}`}
                        >
                          {isPlaying && !paused ? <Pause size={15} /> : <Play size={15} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(ayah.numberInSurah)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                            isSaved
                              ? 'bg-[#C89B3C]/15 text-[#A87E2C]'
                              : 'border border-[#E5E7EB] text-[#071A16]/70 hover:border-[#C89B3C] hover:text-[#A87E2C]'
                          }`}
                          aria-label={isSaved ? `Remove bookmark from ayah ${ayah.numberInSurah}` : `Bookmark ayah ${ayah.numberInSurah}`}
                          title={isSaved ? 'Bookmarked — tap to remove' : 'Bookmark this ayah'}
                        >
                          {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyAyah(ayah.numberInSurah)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#071A16]/70 transition-colors hover:border-[#0E745E] hover:text-[#0E745E]"
                          aria-label={`Copy ayah ${ayah.numberInSurah}`}
                          title="Copy this ayah"
                        >
                          {notice?.ayah === ayah.numberInSurah && notice.text === 'Copied' ? (
                            <Check size={16} />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void shareAyah(ayah.numberInSurah)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#071A16]/70 transition-colors hover:border-[#0E745E] hover:text-[#0E745E]"
                          aria-label={`Share ayah ${ayah.numberInSurah}`}
                          title="Share this ayah"
                        >
                          <Share2 size={16} />
                        </button>
                        {notice?.ayah === ayah.numberInSurah && (
                          <span className="text-xs font-bold text-[#0E745E]">{notice.text}</span>
                        )}
                      </div>

                      {/* Arabic */}
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-quran mt-4 text-right text-[#071A16]"
                        style={{ fontSize: settings.arabicFontSize, lineHeight: 2.1 }}
                      >
                        {ayah.text}
                      </p>

                      {/* Transliteration */}
                      {settings.showTransliteration && transliteration?.map.get(ayah.numberInSurah) && (
                        <p className="mt-4 text-[15px] italic leading-relaxed text-[#071A16]/60">
                          {transliteration.map.get(ayah.numberInSurah)}
                        </p>
                      )}

                      {/* Translation */}
                      {settings.showTranslation && translation.get(ayah.numberInSurah) && (
                        <p className="mt-3 text-[15px] leading-relaxed text-[#071A16]/75">
                          {translation.get(ayah.numberInSurah)}
                        </p>
                      )}
                    </li>
                  </React.Fragment>
                );
              })}
            </ol>

            {/* Prev / next surah */}
            <nav className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="Next and previous surahs">
              {prevSurah ? (
                <Link
                  to={`/quran/${prevSurah.number}`}
                  className="card group flex items-center gap-3 p-5 transition-all hover:-translate-y-0.5 hover:border-[#C89B3C]/60"
                >
                  <ChevronLeft size={20} className="shrink-0 text-[#071A16]/40 transition-transform group-hover:-translate-x-0.5" />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#071A16]/45">
                      Previous Surah
                    </span>
                    <span className="block truncate font-display text-lg font-bold">{prevSurah.englishName}</span>
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextSurah ? (
                <Link
                  to={`/quran/${nextSurah.number}`}
                  className="card group flex items-center justify-end gap-3 p-5 text-right transition-all hover:-translate-y-0.5 hover:border-[#C89B3C]/60"
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#071A16]/45">
                      Next Surah
                    </span>
                    <span className="block truncate font-display text-lg font-bold">{nextSurah.englishName}</span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-[#071A16]/40 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <span />
              )}
            </nav>

            <p className="mt-8 text-center text-xs text-[#071A16]/45">
              Text, translation and audio: AlQuran Cloud API. Recitation: Mishary Rashid Alafasy.
              Translation: Sahih International.
            </p>
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};

export default QuranSurahPage;
