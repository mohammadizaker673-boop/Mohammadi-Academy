import React, { useState, useEffect, useRef, useMemo } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../../services/firebase';
import {
  CalendarDays, Video, Type, Sparkles, Save, Plus, Pencil, Trash2,
  CheckCircle2, Download, Copy, X, Clock, Megaphone,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Upload, Image as ImageIcon,
} from 'lucide-react';

type PostType = 'video' | 'text' | 'reminder';
type PostStatus = 'draft' | 'scheduled' | 'posted';

interface PlannedPost {
  id: string;
  type: PostType;
  /** Which page the post is for. Optional so posts saved before brands still load — they fall back to the current brand. */
  brand?: PostBrand;
  title: string;
  text: string;
  mediaUrl: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: PostStatus;
  createdAt: number;
  updatedAt: number;
}

interface PostFrame {
  headerText: string;
  footerText: string;
  showLogo: boolean;
  backgroundColor: string;
  accentColor: string;
}

// The shared frame — the Mohammadi Academy colours:
// emerald-obsidian #071A16 and molten gold #C89B3C, as on the website
// and the Facebook page (unified emerald style, 2026-11-29).
const DEFAULT_FRAME: PostFrame = {
  headerText: 'MOHAMMADI ACADEMY',
  footerText: 'Learn · Reflect · Grow',
  showLogo: true,
  backgroundColor: '#071A16',
  accentColor: '#C89B3C',
};

const FRAME_PRESETS = [
  { name: 'Emerald & Gold', bg: '#071A16', accent: '#C89B3C' },
  { name: 'Deep Emerald & Gold', bg: '#0D2620', accent: '#E5B85B' },
  { name: 'Navy & Gold', bg: '#0C0D30', accent: '#C89B3C' },
  { name: 'Black & Gold', bg: '#0A0A0A', accent: '#D4AF37' },
];

// ---------------------------------------------------------------------------
// Post brands — the same locked frame for two Facebook pages. Switching a
// brand only changes the colours, header/footer text, logo and tagline;
// the frame geometry and safe zones never change. Mirrors the
// THUMB_BRANDS config used by the thumbnail generator.
// ---------------------------------------------------------------------------

type PostBrand = 'academy' | 'qtut';

interface PostBrandConfig {
  label: string;
  pageName: string;
  bg: string;
  /** The post image background: the brand's own logo colour. */
  postBg: string;
  accent: string;
  text: string;
  headerText: string;
  footerText: string;
  titleFont: string;
  /** null → no logo file: the wordmark stands alone with a gold mark. */
  logoUrl: string | null;
}

const POST_BRANDS: Record<PostBrand, PostBrandConfig> = {
  academy: {
    label: 'Mohammadi Academy',
    pageName: 'Mohammadi Academy',
    bg: '#071A16',
    postBg: '#071A16',
    accent: '#C89B3C',
    text: '#FAF8F3',
    headerText: 'MOHAMMADI ACADEMY',
    footerText: 'Learn · Reflect · Grow',
    titleFont: "'Playfair Display', Georgia, serif",
    logoUrl: '/academy-logo.svg',
  },
  qtut: {
    label: 'Quran The Ultimate Truth',
    pageName: 'Quran The Ultimate Truth',
    bg: '#0C0D30',
    // Sampled from the actual QTUT Facebook logo: solid #081C27 (RGB 8,28,39).
    postBg: '#081C27',
    accent: '#C89B3C',
    text: '#FFFFFF',
    headerText: 'QURAN THE ULTIMATE TRUTH',
    footerText: 'Quran · Truth · Guidance',
    titleFont: "'Cinzel', 'Playfair Display', Georgia, serif",
    logoUrl: null, // no QTUT logo file in the repo — text wordmark only
  },
};

/** The shared frame defaults for a brand. */
function brandFrame(brand: PostBrand): PostFrame {
  const b = POST_BRANDS[brand];
  return {
    headerText: b.headerText,
    footerText: b.footerText,
    showLogo: true,
    backgroundColor: b.bg,
    accentColor: b.accent,
  };
}

const TYPE_META: Record<PostType, { label: string; icon: React.ReactNode }> = {
  video: { label: 'Video', icon: <Video size={15} /> },
  text: { label: 'Text image', icon: <Type size={15} /> },
  reminder: { label: 'Islamic reminder', icon: <Sparkles size={15} /> },
};

const STATUS_LABEL: Record<PostStatus, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  posted: 'Posted',
};

const STATUS_CLASS: Record<PostStatus, string> = {
  draft: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
  scheduled: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  posted: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
};

function emptyForm(): Omit<PlannedPost, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    type: 'reminder',
    brand: 'academy',
    title: '',
    text: '',
    mediaUrl: '',
    date: '',
    time: '',
    status: 'draft',
  };
}

/** Word-wrap text to a max width. Returns the lines. */
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) { lines.push(''); continue; }
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    lines.push(line);
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Render one planned post as a 1080x1080 PNG — the same minimal frame
 * the preview shows, so what you download is what you post.
 * Minimal frame: solid brand-logo-colour background (Academy #071A16,
 * QTUT #081C27) + the double gold border, the post title + text centred
 * in the middle, and only the brand name — small, bottom-left, text-only —
 * besides the title. No logo, no header, no footer tagline, no kicker.
 */
async function renderPostPng(post: PlannedPost, frame: PostFrame, brand: PostBrand): Promise<Blob> {
  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not available');
  const brandCfg = POST_BRANDS[brand];

  // Background in the brand's own logo colour + double gold border.
  ctx.fillStyle = brandCfg.postBg;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = frame.accentColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, S - 32, S - 32);
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, S - 76, S - 76);

  // Nothing may cross the gold frame: every line is measured and shrunk
  // to fit inside the inner border (maxWidth), tracking included.
  const maxWidth = S - 180;

  // Title + body text, auto-fit so nothing overflows the frame.
  const bodyTop = 76;
  const bodyBottom = 920;
  const maxHeight = bodyBottom - bodyTop;
  let bodySize = 62;
  let titleLines: string[] = [];
  let bodyLines: string[] = [];
  while (bodySize >= 28) {
    ctx.font = `700 ${Math.round(bodySize * 0.92)}px ${brandCfg.titleFont}`;
    titleLines = post.title ? wrapText(ctx, post.title, maxWidth) : [];
    ctx.font = `${bodySize}px Arial, sans-serif`;
    bodyLines = post.text ? wrapText(ctx, post.text, maxWidth) : [];
    const titleH = titleLines.length * bodySize * 0.92 * 1.3;
    const bodyH = bodyLines.length * bodySize * 1.35;
    const gap = titleLines.length && bodyLines.length ? 28 : 0;
    if (titleH + gap + bodyH <= maxHeight) break;
    bodySize -= 4;
  }
  // Vertically centre the title + text block in the frame, so the title
  // stays in the middle band (y 300-590) however long the post is.
  const titleH = titleLines.length * bodySize * 0.92 * 1.3;
  const bodyH = bodyLines.length * bodySize * 1.35;
  const videoH = post.type === 'video' ? bodySize * 0.9 : 0;
  const blockH = titleH + (titleLines.length > 0 ? 28 : 0) + videoH + bodyH;
  ctx.fillStyle = brandCfg.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let ty = bodyTop + Math.max(0, (maxHeight - blockH) / 2);
  if (titleLines.length > 0) {
    ctx.font = `700 ${Math.round(bodySize * 0.92)}px ${brandCfg.titleFont}`;
    for (const line of titleLines) {
      ctx.fillText(line, S / 2, ty + (bodySize * 0.92 * 1.3) / 2);
      ty += bodySize * 0.92 * 1.3;
    }
    ty += 28;
  }
  if (post.type === 'video') {
    ctx.fillStyle = frame.accentColor;
    ctx.font = `700 ${Math.round(bodySize * 0.62)}px Arial, sans-serif`;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '8px';
    ctx.fillText('▶  VIDEO', S / 2, ty + bodySize * 0.4);
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
    ty += bodySize * 0.9;
  }
  if (bodyLines.length > 0) {
    ctx.fillStyle = brandCfg.text;
    ctx.font = `${bodySize}px Arial, sans-serif`;
    for (const line of bodyLines) {
      ctx.fillText(line, S / 2, ty + (bodySize * 1.35) / 2);
      ty += bodySize * 1.35;
    }
  }

  // Brand name only — small (12px, half the old 24px footer), bottom-left,
  // text-only: no logo, no diamond mark, no tagline.
  ctx.fillStyle = frame.accentColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const brandName = brandCfg.headerText;
  let brandSize = 12;
  while (brandSize > 8) {
    ctx.font = `700 ${brandSize}px ${brandCfg.titleFont}`;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '4px';
    const w =
      ctx.measureText(brandName).width +
      4 * Math.max(0, brandName.length - 1);
    if (w <= maxWidth) break;
    brandSize -= 1;
  }
  ctx.fillText(brandName, 76, 990);
  (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });
}

// ---------------------------------------------------------------------------
// Caption generator — template-based, no network, no AI. The site's
// OpenRouter key is still the old unrecovered value, so no AI call is wired
// here. A caption reads like his usual posts: the title as the hook line,
// one short line from the post text, the brand tagline, and a few hashtags.
// Kept under Facebook's 1,024-character post text limit.
// ---------------------------------------------------------------------------

const CAPTION_HASHTAGS: Record<PostBrand, string> = {
  academy: '#MohammadiAcademy #Quran #IslamicReminders',
  qtut: '#QuranTheUltimateTruth #Quran #Islam',
};

function buildCaption(post: PlannedPost, brand: PostBrand): string {
  const cfg = POST_BRANDS[brand];
  const hook = post.title.trim();
  // One short line from the post text: the first sentence of the first
  // non-empty line (a quote or a reflection), never more than ~200 chars.
  const firstLine = post.text.split('\n').map(s => s.trim()).find(Boolean) ?? '';
  let line = firstLine;
  const sentenceEnd = firstLine.search(/[.!?]\s/);
  if (sentenceEnd > 20) line = firstLine.slice(0, sentenceEnd + 1);
  if (line.length > 200) line = `${line.slice(0, 197).trimEnd()}…`;
  const parts: string[] = [];
  if (hook) parts.push(hook);
  if (line) parts.push(line);
  if (post.type === 'video') parts.push('Watch the full video.');
  parts.push(cfg.footerText);
  parts.push(CAPTION_HASHTAGS[brand]);
  let caption = parts.join('\n');
  if (caption.length > 1000) caption = `${caption.slice(0, 997)}…`;
  return caption;
}

// ---------------------------------------------------------------------------
// Video frame generator — for RationalBeliever / Merciful Servant re-cuts.
// The same emerald/gold frame as the post images, as a transparent 1920x1080
// overlay: the video shows through the middle, the top bar carries the
// title, the bottom bar the footer, and a solid patch covers the original
// channel logo in the corner you pick. Lay it on the track above the video
// in CapCut.
// ---------------------------------------------------------------------------

type VideoFormat = 'vertical' | 'horizontal';

// Geometry per format. Vertical 9:16 is the RationalBeliever re-cut style:
// the video itself is letterboxed — a band in the middle with black bars
// above and below (measured from his screenshot 2026-11-28: band y 622–1284
// of 1920). The frame bars fill exactly those black bars, so the burned-in
// subtitles at the top and bottom edges of the video band are never covered.
// Facebook safe zones (Gemini analysis 2026-11-29): the 4:5 feed preview
// crops the top and bottom 285px, Reels UI covers the top ~269px and the
// bottom ~430-672px, and the right ~150-166px (y 1050-1750) is the
// action-button stack — so the title sits at y 300-590, the branding
// lockup at y 1270-1370 (left of x=880), y 1265-1430 is kept free for the
// subtitles added in CapCut, and y 1450-1920 stays blank emerald.
// Logo-cover patches are OFF by default: hiding a channel's logo
// downranks reach under Meta's unoriginal-content rules, so patches stay
// off unless you turn one on.
interface FrameGeom {
  w: number;
  h: number;
  topBar: number;
  bottomBar: number;
  bandTop: number;
  bandBottom: number;
  titleSize: number;
  creditSize: number;
  taglineSize: number;
  cover: Record<'small' | 'medium' | 'large', { w: number; h: number }>;
}

type VideoSource = 'rationalbeliever' | 'mercifulservant';

// Logo-cover patches are OFF by default (since 2026-11-29, per Gemini's
// Facebook analysis: hiding a channel's logo downranks reach under Meta's
// unoriginal-content rules). The corner toggles below still let the user
// turn a patch on for a specific frame; the usual corners are documented here.
const SOURCE_DEFAULT_CORNERS: Record<VideoSource, CoverCorner[]> = {
  rationalbeliever: [],
  mercifulservant: [],
};

// Geometry per format AND source. The two channels letterbox differently:
// RationalBeliever has black bars, band y 622–1284 of 1920 (measured from
// his screenshot 2026-11-28). Merciful Servant has blurred bars top and
// bottom, band y ~672–1260, logo top-left of the band (measured from his
// screenshot 2026-11-28). The frame bars fill exactly those top/bottom
// areas, so the burned-in subtitles at the top and bottom edges of the
// video band are never covered, and the logo-cover patches sit ON the video
// band, where the channel logos actually are. Horizontal 16:9 is full-bleed:
// the band is the whole frame, same for both channels.
const VERTICAL_COVER = {
  small: { w: 200, h: 120 },
  medium: { w: 260, h: 150 },
  large: { w: 340, h: 200 },
};
const HORIZONTAL_COVER = {
  small: { w: 230, h: 140 },
  medium: { w: 300, h: 175 },
  large: { w: 400, h: 230 },
};
const HORIZONTAL_GEOM: FrameGeom = {
  w: 1920, h: 1080, topBar: 170, bottomBar: 190,
  bandTop: 0, bandBottom: 1080,
  titleSize: 62, creditSize: 36, taglineSize: 26,
  cover: HORIZONTAL_COVER,
};

const FRAME_GEOM: Record<VideoFormat, Record<VideoSource, FrameGeom>> = {
  vertical: {
    rationalbeliever: {
      w: 1080, h: 1920, topBar: 616, bottomBar: 630,
      bandTop: 622, bandBottom: 1284,
      titleSize: 78, creditSize: 40, taglineSize: 30,
      cover: VERTICAL_COVER,
    },
    mercifulservant: {
      w: 1080, h: 1920, topBar: 666, bottomBar: 654,
      bandTop: 672, bandBottom: 1260,
      titleSize: 78, creditSize: 40, taglineSize: 30,
      cover: VERTICAL_COVER,
    },
  },
  horizontal: {
    rationalbeliever: HORIZONTAL_GEOM,
    mercifulservant: HORIZONTAL_GEOM,
  },
};

function getFrameGeom(format: VideoFormat, source: VideoSource): FrameGeom {
  return FRAME_GEOM[format][source];
}

// Facebook safe zones for vertical 9:16 frames (Gemini analysis
// 2026-11-29): title strictly y 300-590 (y 0-290 stays empty solid bar),
// small logo only y 1270-1370 left of x=880 (no name, tagline or source
// credit text), y 1265-1430 kept free for CapCut subtitles, y 1450-1920
// blank for Facebook's UI.
const VERTICAL_TITLE_ZONE = { top: 300, bottom: 590 };
const VERTICAL_BRAND_ZONE = { top: 1270, bottom: 1370 };

type CoverCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const COVER_CORNERS: { id: CoverCorner; label: string }[] = [
  { id: 'top-left', label: 'Top left' },
  { id: 'top-right', label: 'Top right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-right', label: 'Bottom right' },
];

/** Position of the logo-cover patch ON the video band (where the channel
 *  logos actually sit). Top corners sit just inside the band's top edge,
 *  bottom corners just inside its bottom edge — never in the top/bottom
 *  bars, and never over the burned-in subtitles at the band's edges.
 *  Right-side logos sit almost flush to the frame edge (measured: the
 *  RationalBeliever logo ends at x ~1063 of 1080), so right patches use a
 *  small 8px margin; left patches keep 36px. */
function coverRect(corner: CoverCorner, size: keyof FrameGeom['cover'], geom: FrameGeom) {
  const { w, h } = geom.cover[size];
  const mxLeft = 36;
  const mxRight = 8;
  const myTop = 36;
  const myBottom = 44;
  const x = corner.endsWith('left') ? mxLeft : geom.w - mxRight - w;
  const y = corner.startsWith('top')
    ? Math.max(geom.topBar + 3, geom.bandTop) + myTop
    : Math.min(geom.h - geom.bottomBar - 3, geom.bandBottom) - myBottom - h;
  return { x, y, w, h };
}

type PatchRect = { x: number; y: number; w: number; h: number };

/** Default patch position for each chosen corner. */
function defaultPatchRects(
  corners: CoverCorner[],
  size: keyof FrameGeom['cover'],
  format: VideoFormat,
  source: VideoSource,
): Partial<Record<CoverCorner, PatchRect>> {
  const g = getFrameGeom(format, source);
  const out: Partial<Record<CoverCorner, PatchRect>> = {};
  for (const c of corners) out[c] = coverRect(c, size, g);
  return out;
}

async function renderVideoFramePng(opts: {
  title: string;
  footerText: string;
  creditText: string;
  brand: PostBrand;
  backgroundColor: string;
  accentColor: string;
  corners: CoverCorner[];
  coverSize: keyof FrameGeom['cover'];
  format: VideoFormat;
  source: VideoSource;
  /** User-adjusted patch positions from the preview (drag / resize).
   *  A corner without an entry uses its default coverRect. */
  patchRects?: Partial<Record<CoverCorner, PatchRect>>;
}): Promise<Blob> {
  const g = getFrameGeom(opts.format, opts.source);
  const W = g.w;
  const H = g.h;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not available');

  // Top bar (title) + gold hairline.
  ctx.fillStyle = opts.backgroundColor;
  ctx.fillRect(0, 0, W, g.topBar);
  ctx.fillStyle = opts.accentColor;
  ctx.fillRect(0, g.topBar, W, 3);

  // Bottom bar (credit) + gold hairline.
  ctx.fillStyle = opts.backgroundColor;
  ctx.fillRect(0, H - g.bottomBar, W, g.bottomBar);
  ctx.fillStyle = opts.accentColor;
  ctx.fillRect(0, H - g.bottomBar - 3, W, 3);

  const brandCfg = POST_BRANDS[opts.brand];
  let logo: HTMLImageElement | null = null;
  if (brandCfg.logoUrl) {
    try {
      logo = await loadImage(brandCfg.logoUrl);
    } catch (e) { /* logo missing — frame still renders */ }
  }

  // Title in the top bar: big, bold, gold, up to 3 lines, auto-fit.
  // Vertical frames keep the title inside the Facebook safe zone
  // y 300-590 (the 4:5 feed preview crops the top 285px and Reels UI
  // covers the top ~269px, so y 0-290 stays empty solid bar).
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const maxTitleW = W - 120;
  const titleZoneH =
    opts.format === 'vertical'
      ? VERTICAL_TITLE_ZONE.bottom - VERTICAL_TITLE_ZONE.top
      : g.topBar - 36;
  const titleZoneMid =
    opts.format === 'vertical'
      ? (VERTICAL_TITLE_ZONE.top + VERTICAL_TITLE_ZONE.bottom) / 2
      : g.topBar / 2;
  let titleSize = g.titleSize;
  let titleLines: string[] = [];
  while (titleSize >= 30) {
    ctx.font = `700 ${titleSize}px ${brandCfg.titleFont}`;
    titleLines = wrapText(ctx, opts.title, maxTitleW);
    const blockH = titleLines.length * titleSize * 1.18;
    if (titleLines.length <= 3 && blockH <= titleZoneH) break;
    titleSize -= 4;
  }
  ctx.fillStyle = opts.accentColor;
  const lineH = titleSize * 1.18;
  const titleBlockH = titleLines.length * lineH;
  let ty = titleZoneMid - titleBlockH / 2 + lineH / 2;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, ty);
    ty += lineH;
  }

  // Branding. Vertical frames show only the small logo in the Facebook
  // safe zone y 1270-1370, left of x=880 (clear of the right-hand action
  // buttons) — no brand name, tagline or source credit text. y 1450-1920
  // stays blank emerald for Facebook's UI, and y 1265-1430 is kept free
  // for the subtitles added in CapCut. The logo starts at the top of the
  // bottom bar so it never overlaps the video band. (The horizontal frame
  // still shows the name + tagline in its bottom bar — see below.)
  if (opts.format === 'vertical') {
    const brandTop = Math.max(VERTICAL_BRAND_ZONE.top, H - g.bottomBar);
    const brandBottom = VERTICAL_BRAND_ZONE.bottom;
    const brandMid = (brandTop + brandBottom) / 2;
    // Small logo (48px, was 72) so the title stays dominant.
    const brandLogo = 48;
    if (logo) {
      ctx.drawImage(logo, 40, brandMid - brandLogo / 2, brandLogo, brandLogo);
    } else {
      // No logo file for this brand: a small gold diamond in its place.
      const d = 14;
      const cx = 56;
      ctx.fillStyle = opts.accentColor;
      ctx.beginPath();
      ctx.moveTo(cx, brandMid - d);
      ctx.lineTo(cx + d, brandMid);
      ctx.lineTo(cx, brandMid + d);
      ctx.lineTo(cx - d, brandMid);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Bottom bar: brand logo at the left (72px, smaller so the title stays
    // dominant), name + tagline centred as one block in the middle.
    const logoSize = 72;
    if (logo) {
      ctx.drawImage(logo, 40, H - g.bottomBar + (g.bottomBar - logoSize) / 2, logoSize, logoSize);
    } else {
      // No logo file for this brand: a small gold diamond instead.
      const d = 16;
      const cx = 40 + logoSize / 2;
      const cy = H - g.bottomBar + g.bottomBar / 2;
      ctx.fillStyle = opts.accentColor;
      ctx.beginPath();
      ctx.moveTo(cx, cy - d);
      ctx.lineTo(cx + d, cy);
      ctx.lineTo(cx, cy + d);
      ctx.lineTo(cx - d, cy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = opts.accentColor;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '6px';
    // Bottom name, shrunk to fit if the user types a long one.
    let creditSize = Math.min(g.creditSize - 6, 30);
    const maxCreditW = W - 320;
    while (creditSize > 20) {
      ctx.font = `700 ${creditSize}px ${brandCfg.titleFont}`;
      if (ctx.measureText(opts.creditText).width <= maxCreditW) break;
      creditSize -= 2;
    }
    ctx.fillText(opts.creditText, W / 2 + 40, H - g.bottomBar + g.bottomBar / 2 - 26);
    // Bottom tagline, shrunk to fit if the user types a long one.
    let taglineSize = Math.min(g.taglineSize - 5, 21);
    while (taglineSize > 18) {
      ctx.font = `700 ${taglineSize}px ${brandCfg.titleFont}`;
      if (ctx.measureText(opts.footerText).width <= maxCreditW) break;
      taglineSize -= 2;
    }
    ctx.fillText(opts.footerText, W / 2 + 40, H - g.bottomBar + g.bottomBar / 2 + 36);
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
  }

  // Solid patch over each original channel logo, with our logo on it.
  for (const corner of opts.corners) {
    const r = opts.patchRects?.[corner] ?? coverRect(corner, opts.coverSize, g);
    ctx.fillStyle = opts.backgroundColor;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = opts.accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (logo) {
      const pad = 22;
      const s = Math.min(r.w, r.h) - pad * 2;
      ctx.drawImage(logo, r.x + (r.w - s) / 2, r.y + (r.h - s) / 2, s, s);
    } else {
      const d = Math.min(r.w, r.h) / 5;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      ctx.fillStyle = opts.accentColor;
      ctx.beginPath();
      ctx.moveTo(cx, cy - d);
      ctx.lineTo(cx + d, cy);
      ctx.lineTo(cx, cy + d);
      ctx.lineTo(cx - d, cy);
      ctx.closePath();
      ctx.fill();
    }
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });
}

// ---------------------------------------------------------------------------
// Thumbnail generator — YouTube 16:9 thumbnails and Reels 9:16 covers.
// The SAME locked structure for both brands (Mohammadi Academy and Quran
// The Ultimate Truth): full-bleed background → dark gradient overlay for
// legibility → kicker line at the top → one big auto-fit title → brand
// lockup (logo + name, tagline underneath) in the bottom-left corner.
// Only the colours, name, logo and tagline change between brands.
// Everything renders client-side on canvas — no API keys, no external
// generation, no database. Text is measured and shrunk to fit, like the
// other renderers in this file, so nothing ever overflows the frame.
// ---------------------------------------------------------------------------

type ThumbBrand = 'academy' | 'qtut';
type ThumbFormat = 'wide' | 'tall';

interface ThumbPreset {
  name: string;
  /** Base background colour. */
  bg: string;
  /** Radial glow colour, top right. */
  glow: string;
  /** Deep colour the gradient fades to at the bottom. */
  deep: string;
}

interface ThumbBrandConfig {
  label: string;
  bg: string;
  accent: string;
  accentLight: string;
  text: string;
  name: string;
  tagline: string;
  titleFont: string;
  /** null → no logo file: the wordmark stands alone with a gold mark. */
  logoUrl: string | null;
  presets: ThumbPreset[];
}

const THUMB_BRANDS: Record<ThumbBrand, ThumbBrandConfig> = {
  academy: {
    label: 'Mohammadi Academy',
    bg: '#071A16',
    accent: '#C89B3C',
    accentLight: '#E5B85B',
    text: '#FAF8F3',
    name: 'MOHAMMADI ACADEMY',
    tagline: 'Learn · Reflect · Grow',
    titleFont: "'Playfair Display', Georgia, serif",
    logoUrl: '/academy-logo.svg',
    presets: [
      { name: 'Emerald Night', bg: '#071A16', glow: '#0E745E', deep: '#04100D' },
      { name: 'Deep Emerald', bg: '#0D2620', glow: '#0A5948', deep: '#071A16' },
      { name: 'Obsidian Gold', bg: '#04100D', glow: '#C89B3C', deep: '#000000' },
    ],
  },
  qtut: {
    label: 'Quran The Ultimate Truth',
    bg: '#0C0D30',
    accent: '#C89B3C',
    accentLight: '#E5B85B',
    text: '#FFFFFF',
    name: 'QURAN THE ULTIMATE TRUTH',
    tagline: 'Quran · Truth · Guidance',
    titleFont: "'Cinzel', 'Playfair Display', Georgia, serif",
    logoUrl: null, // no QTUT logo file in the repo — text wordmark only
    presets: [
      { name: 'Midnight Navy', bg: '#0C0D30', glow: '#1B2A6B', deep: '#060714' },
      { name: 'Deep Navy', bg: '#131B41', glow: '#2A3A8C', deep: '#0A0F2B' },
      { name: 'Navy Gold', bg: '#0A0F2B', glow: '#C89B3C', deep: '#05070F' },
    ],
  },
};

interface ThumbGeom {
  w: number;
  h: number;
  margin: number;
  kickerSize: number;
  kickerTracking: number;
  kickerY: number;
  titleSize: number;
  titleTop: number;
  titleBottom: number;
  titleMaxLines: number;
  logoSize: number;
  nameSize: number;
  nameTracking: number;
  taglineSize: number;
  taglineTracking: number;
  lockupBottom: number;
  ruleW: number;
}

// Same structure, different canvas size. The tall (Reels) geometry keeps
// the kicker below the top ~269px Reels UI and the title in the upper
// middle, clear of the bottom UI — only the bottom-left lockup sits
// where Facebook's buttons can overlap it, as on any Reels cover.
const THUMB_GEOM: Record<ThumbFormat, ThumbGeom> = {
  wide: {
    w: 1280, h: 720, margin: 64,
    kickerSize: 30, kickerTracking: 9, kickerY: 64,
    titleSize: 96, titleTop: 190, titleBottom: 480, titleMaxLines: 3,
    logoSize: 76, nameSize: 30, nameTracking: 5,
    taglineSize: 24, taglineTracking: 4,
    lockupBottom: 630, ruleW: 120,
  },
  tall: {
    w: 1080, h: 1920, margin: 72,
    kickerSize: 34, kickerTracking: 9, kickerY: 320,
    titleSize: 112, titleTop: 560, titleBottom: 1180, titleMaxLines: 3,
    logoSize: 88, nameSize: 34, nameTracking: 5,
    taglineSize: 26, taglineTracking: 4,
    lockupBottom: 1760, ruleW: 130,
  },
};

interface ThumbLayout {
  kickerText: string;
  kickerSize: number;
  kickerTracking: number;
  titleSize: number;
  titleLines: string[];
  nameSize: number;
  nameTracking: number;
  taglineSize: number;
  taglineTracking: number;
}

/** X position of the lockup text (after the logo, or the gold mark). */
function thumbLockupTextX(brand: ThumbBrandConfig, geom: ThumbGeom, showLogo: boolean): number {
  if (!showLogo) return geom.margin;
  if (brand.logoUrl) return geom.margin + geom.logoSize + 20;
  return geom.margin + 44; // gold diamond + gap
}

/** Fit every line of the locked thumbnail structure inside the frame.
 *  Used by both the PNG renderer and the live preview, so what you see
 *  is exactly what you download. */
function measureThumbnailLayout(
  ctx: CanvasRenderingContext2D,
  brand: ThumbBrandConfig,
  geom: ThumbGeom,
  title: string,
  kicker: string,
  showLogo: boolean,
): ThumbLayout {
  const maxW = geom.w - geom.margin * 2;
  const textX = thumbLockupTextX(brand, geom, showLogo);
  const lockupMaxW = geom.w - geom.margin - textX;

  // Kicker: shrink, tighten tracking, then shorten with an ellipsis.
  let kickerText = kicker.trim().toUpperCase();
  let kickerSize = geom.kickerSize;
  let kickerTracking = geom.kickerTracking;
  const kickerW = (s: number, t: number) => {
    ctx.font = `700 ${s}px 'Plus Jakarta Sans', Arial, sans-serif`;
    return ctx.measureText(kickerText).width + t * Math.max(0, kickerText.length - 1);
  };
  while (kickerSize > 18 && kickerW(kickerSize, kickerTracking) > maxW) {
    kickerSize -= 2;
    kickerTracking = Math.max(3, kickerTracking - 1);
  }
  while (kickerText.length > 1 && kickerW(kickerSize, kickerTracking) > maxW) {
    kickerText = kickerText.slice(0, -2) + '…';
  }

  // Title: shrink until it fits in at most 3 lines inside its zone,
  // and no single line is wider than the frame.
  let titleSize = geom.titleSize;
  let titleLines: string[] = [];
  const zoneH = geom.titleBottom - geom.titleTop;
  while (titleSize >= 28) {
    ctx.font = `800 ${titleSize}px ${brand.titleFont}`;
    titleLines = title ? wrapText(ctx, title, maxW) : [];
    const blockH = titleLines.length * titleSize * 1.15;
    const widest = titleLines.reduce((m, l) => Math.max(m, ctx.measureText(l).width), 0);
    if (titleLines.length <= geom.titleMaxLines && blockH <= zoneH && widest <= maxW) break;
    titleSize -= 4;
  }

  // Brand name: shrink + tighten tracking until it fits the lockup.
  let nameSize = geom.nameSize;
  let nameTracking = geom.nameTracking;
  while (nameSize > 18) {
    ctx.font = `700 ${nameSize}px ${brand.titleFont}`;
    const w = ctx.measureText(brand.name).width + nameTracking * Math.max(0, brand.name.length - 1);
    if (w <= lockupMaxW) break;
    nameSize -= 2;
    nameTracking = Math.max(2, nameTracking - 1);
  }

  // Tagline: same guard as the name.
  let taglineSize = geom.taglineSize;
  let taglineTracking = geom.taglineTracking;
  while (taglineSize > 16) {
    ctx.font = `700 ${taglineSize}px 'Plus Jakarta Sans', Arial, sans-serif`;
    const w = ctx.measureText(brand.tagline).width + taglineTracking * Math.max(0, brand.tagline.length - 1);
    if (w <= lockupMaxW) break;
    taglineSize -= 2;
    taglineTracking = Math.max(2, taglineTracking - 1);
  }

  return { kickerText, kickerSize, kickerTracking, titleSize, titleLines, nameSize, nameTracking, taglineSize, taglineTracking };
}

async function renderThumbnailPng(opts: {
  brand: ThumbBrand;
  format: ThumbFormat;
  preset: number;
  title: string;
  kicker: string;
  bgImage: HTMLImageElement | null;
  showLogo: boolean;
}): Promise<Blob> {
  const brand = THUMB_BRANDS[opts.brand];
  const geom = THUMB_GEOM[opts.format];
  const preset = brand.presets[opts.preset] ?? brand.presets[0];
  const W = geom.w;
  const H = geom.h;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not available');

  // 1. Full-bleed background: uploaded photo (cover-fit) or gradient preset.
  if (opts.bgImage) {
    const iw = opts.bgImage.naturalWidth;
    const ih = opts.bgImage.naturalHeight;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(opts.bgImage, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = preset.bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.78, H * 0.12, 0, W * 0.78, H * 0.12, W * 0.75);
    glow.addColorStop(0, preset.glow);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const deep = ctx.createLinearGradient(0, H * 0.4, 0, H);
    deep.addColorStop(0, 'rgba(0,0,0,0)');
    deep.addColorStop(1, preset.deep);
    ctx.fillStyle = deep;
    ctx.fillRect(0, 0, W, H);
  }

  // 2. Dark gradient overlay for legibility, heavier at the bottom.
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(0,0,0,0.35)');
  shade.addColorStop(0.45, 'rgba(0,0,0,0.25)');
  shade.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  const layout = measureThumbnailLayout(ctx, brand, geom, opts.title, opts.kicker, opts.showLogo);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // 3. Kicker at the top + gold rule under it.
  if (layout.kickerText) {
    ctx.fillStyle = brand.accentLight;
    ctx.font = `700 ${layout.kickerSize}px 'Plus Jakarta Sans', Arial, sans-serif`;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${layout.kickerTracking}px`;
    ctx.fillText(layout.kickerText, geom.margin, geom.kickerY + layout.kickerSize);
    (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
    ctx.fillStyle = brand.accent;
    ctx.fillRect(geom.margin, geom.kickerY + layout.kickerSize + 22, geom.ruleW, 4);
  }

  // 4. Big title, auto-fit, max 3 lines, centred in its zone.
  const titleLineH = layout.titleSize * 1.15;
  const titleBlockH = layout.titleLines.length * titleLineH;
  let ty = geom.titleTop + (geom.titleBottom - geom.titleTop - titleBlockH) / 2 + titleLineH * 0.82;
  ctx.fillStyle = brand.text;
  ctx.font = `800 ${layout.titleSize}px ${brand.titleFont}`;
  for (const line of layout.titleLines) {
    ctx.fillText(line, geom.margin, ty);
    ty += titleLineH;
  }

  // 5. Brand lockup, bottom left: logo + name, tagline underneath.
  const nameBaseline = geom.lockupBottom;
  const taglineBaseline = geom.lockupBottom + layout.taglineSize + 14;
  const textX = thumbLockupTextX(brand, geom, opts.showLogo);
  if (opts.showLogo && brand.logoUrl) {
    try {
      const logo = await loadImage(brand.logoUrl);
      const blockTop = nameBaseline - layout.nameSize * 0.8;
      const blockBottom = taglineBaseline;
      const logoY = (blockTop + blockBottom) / 2 - geom.logoSize / 2;
      ctx.drawImage(logo, geom.margin, logoY, geom.logoSize, geom.logoSize);
    } catch (e) { /* logo missing — wordmark still renders */ }
  } else if (opts.showLogo) {
    // QTUT has no logo file: a small gold diamond marks the wordmark.
    const d = 14;
    const cx = geom.margin + d;
    const cy = nameBaseline - layout.nameSize / 2;
    ctx.fillStyle = brand.accent;
    ctx.beginPath();
    ctx.moveTo(cx, cy - d);
    ctx.lineTo(cx + d, cy);
    ctx.lineTo(cx, cy + d);
    ctx.lineTo(cx - d, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = brand.accent;
  ctx.font = `700 ${layout.nameSize}px ${brand.titleFont}`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${layout.nameTracking}px`;
  ctx.fillText(brand.name, textX, nameBaseline);
  (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
  ctx.fillStyle = brand.text;
  ctx.globalAlpha = 0.9;
  ctx.font = `700 ${layout.taglineSize}px 'Plus Jakarta Sans', Arial, sans-serif`;
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${layout.taglineTracking}px`;
  ctx.fillText(brand.tagline, textX, taglineBaseline);
  (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
  ctx.globalAlpha = 1;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });
}

export default function PostManagerCMS() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [frame, setFrame] = useState<PostFrame>(DEFAULT_FRAME);
  const [posts, setPosts] = useState<PlannedPost[]>([]);
  const [filter, setFilter] = useState<'all' | PostStatus>('all');
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [captionOpenId, setCaptionOpenId] = useState<string | null>(null);
  const [captionCopiedId, setCaptionCopiedId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Video frame generator (RationalBeliever / Merciful Servant re-cuts).
  const [vfTitle, setVfTitle] = useState('');
  const [vfSource, setVfSource] = useState<'rationalbeliever' | 'mercifulservant'>('rationalbeliever');
  const [vfFormat, setVfFormat] = useState<VideoFormat>('vertical');
  // Corners to cover: none by default (see SOURCE_DEFAULT_CORNERS) — hiding
  // the original logo downranks reach, so patches stay off unless needed.
  // The toggles below still let the user turn a patch on for a frame.
  const [vfCorners, setVfCorners] = useState<CoverCorner[]>([]);
  const [vfCoverSize, setVfCoverSize] = useState<keyof FrameGeom['cover']>('medium');
  const [vfDownloading, setVfDownloading] = useState(false);
  // Logo-cover patch positions, editable by dragging / resizing in the
  // preview. Each corner keeps its own rect; picking a corner, size,
  // format or channel resets the affected rects to their defaults.
  const [vfPatchRects, setVfPatchRects] = useState<Partial<Record<CoverCorner, PatchRect>>>(
    () => defaultPatchRects([], 'medium', 'vertical', 'rationalbeliever'),
  );
  const vfPreviewRef = useRef<HTMLDivElement | null>(null);
  const vfDragRef = useRef<null | {
    corner: CoverCorner;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    rect: PatchRect;
    scale: number;
  }>(null);
  // Bottom-bar text for the video frame (editable below) — shown on the
  // horizontal frame only; the vertical frame shows just the small logo.
  const [vfCreditText, setVfCreditText] = useState('MOHAMMADI ACADEMY');
  // Post brand for the shared frame, the post images and the video frames.
  // Switching a brand resets the frame to that brand's colours, header,
  // footer and logo. Local state only — the frame itself is what gets saved.
  const [postBrand, setPostBrand] = useState<PostBrand>('academy');
  const switchPostBrand = (b: PostBrand) => {
    setPostBrand(b);
    setFrame(brandFrame(b));
    setVfCreditText(POST_BRANDS[b].headerText);
    // A post being planned follows the brand switch; one being edited keeps its own brand.
    if (!editingId) setForm(f => ({ ...f, brand: b }));
  };
  /** The brand a post belongs to — its own saved brand, else the current global brand (for posts saved before brands existed). */
  const postBrandOf = (p: PlannedPost): PostBrand => p.brand ?? postBrand;
  // Reference image uploaded to place the logo patch exactly (preview only).
  const [vfRefImage, setVfRefImage] = useState<string | null>(null);
  const [vfRefName, setVfRefName] = useState('');
  // "From sample image" frame mode: upload a finished 9:16 design, cut
  // the middle video band to transparent, lay the PNG over the video in
  // CapCut. The sample carries its own design — brand colours do not
  // apply to it. Client-side only, nothing is sent to a server.
  const [vfMode, setVfMode] = useState<'standard' | 'sample'>('standard');
  const [vfSampleImage, setVfSampleImage] = useState<string | null>(null);
  const [vfSampleName, setVfSampleName] = useState('');
  const [vfSampleImgEl, setVfSampleImgEl] = useState<HTMLImageElement | null>(null);
  // Transparent window as fractions of the image height. Defaults
  // 30%–62% — the middle band of a 9:16 design (for the user's sample:
  // y 510–1042 of 1672).
  const [vfSampleTop, setVfSampleTop] = useState(0.30);
  const [vfSampleBottom, setVfSampleBottom] = useState(0.62);
  const [vfSampleDownloading, setVfSampleDownloading] = useState(false);
  const vfSamplePreviewRef = useRef<HTMLDivElement | null>(null);
  const vfSampleDragRef = useRef<null | {
    edge: 'top' | 'bottom';
    startY: number;
    startTop: number;
    startBottom: number;
    scale: number;
  }>(null);

  // The page must never sit on "Loading…" forever: if the database read
  // does not finish in 8 seconds (slow or blocked connection to Firestore),
  // show the manager with the defaults and say so plainly.
  useEffect(() => {
    let cancelled = false;
    const timeout = setTimeout(() => {
      if (!cancelled) {
        setLoadError(true);
        setLoading(false);
      }
    }, 8000);
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'cms', 'postManager'));
        if (cancelled) return;
        clearTimeout(timeout);
        setLoadError(false);
        if (snap.exists()) {
          const data = snap.data() as { frame?: PostFrame; posts?: PlannedPost[] };
          if (data.frame) setFrame({ ...DEFAULT_FRAME, ...data.frame });
          if (Array.isArray(data.posts)) {
            setPosts(data.posts);
            if (data.posts.length > 0) setSelectedId(data.posts[0].id);
          }
        }
      } catch (e) {
        console.error('Failed to load post manager', e);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) {
          clearTimeout(timeout);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  const persist = async (nextPosts: PlannedPost[], nextFrame: PostFrame) => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'cms', 'postManager'), {
        frame: nextFrame,
        posts: nextPosts,
        updatedAt: Date.now(),
      });
    } finally {
      setSaving(false);
    }
  };

  const saveAll = async () => {
    await persist(posts, frame);
    alert('Post manager saved successfully!');
  };

  const submitForm = async () => {
    if (!form.title.trim() && !form.text.trim()) {
      alert('Add a title or some text for the post first.');
      return;
    }
    const now = Date.now();
    let next: PlannedPost[];
    if (editingId) {
      next = posts.map(p => (p.id === editingId ? { ...p, ...form, updatedAt: now } : p));
    } else {
      const post: PlannedPost = {
        ...form,
        id: now.toString(36),
        createdAt: now,
        updatedAt: now,
      };
      next = [post, ...posts];
      setSelectedId(post.id);
    }
    setPosts(next);
    await persist(next, frame);
    setForm({ ...emptyForm(), brand: postBrand });
    setEditingId(null);
  };

  const startEdit = (post: PlannedPost) => {
    setForm({
      type: post.type,
      brand: post.brand ?? postBrand,
      title: post.title,
      text: post.text,
      mediaUrl: post.mediaUrl,
      date: post.date,
      time: post.time,
      status: post.status,
    });
    setEditingId(post.id);
    setSelectedId(post.id);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const deletePost = async (id: string) => {
    if (!window.confirm('Delete this planned post?')) return;
    const next = posts.filter(p => p.id !== id);
    setPosts(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
    await persist(next, frame);
  };

  const markPosted = async (id: string) => {
    const next = posts.map(p => (p.id === id ? { ...p, status: 'posted' as PostStatus, updatedAt: Date.now() } : p));
    setPosts(next);
    await persist(next, frame);
  };

  const downloadPng = async (post: PlannedPost) => {
    setDownloadingId(post.id);
    try {
      // The post's own brand — not the global switch — so a QTUT post
      // downloads in QTUT colours even while Academy is selected.
      const b = postBrandOf(post);
      const blob = await renderPostPng(post, frame, b);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `post-${b}-1080x1080-${post.id}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Could not make the image. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  // Drag a logo-cover patch in the preview to move it, or drag its
  // bottom-right handle to resize it. Works in any corner.
  const startPatchDrag = (e: React.PointerEvent, corner: CoverCorner, mode: 'move' | 'resize') => {
    e.preventDefault();
    e.stopPropagation();
    const host = vfPreviewRef.current;
    const rect = vfPatchRects[corner];
    if (!host || !rect) return;
    const g = getFrameGeom(vfFormat, vfSource);
    const scale = host.getBoundingClientRect().width / g.w;
    vfDragRef.current = { corner, mode, startX: e.clientX, startY: e.clientY, rect, scale };
    const onMove = (ev: PointerEvent) => {
      const d = vfDragRef.current;
      if (!d) return;
      const dx = (ev.clientX - d.startX) / d.scale;
      const dy = (ev.clientY - d.startY) / d.scale;
      setVfPatchRects(prev => {
        const cur = prev[d.corner] ?? d.rect;
        if (d.mode === 'move') {
          return {
            ...prev,
            [d.corner]: {
              ...cur,
              x: Math.round(Math.min(Math.max(0, d.rect.x + dx), g.w - cur.w)),
              y: Math.round(Math.min(Math.max(0, d.rect.y + dy), g.h - cur.h)),
            },
          };
        }
        return {
          ...prev,
          [d.corner]: {
            ...cur,
            w: Math.round(Math.min(Math.max(100, d.rect.w + dx), g.w - cur.x)),
            h: Math.round(Math.min(Math.max(60, d.rect.h + dy), g.h - cur.y)),
          },
        };
      });
    };
    const onUp = () => {
      vfDragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Nudge the selected logo patches with the arrow buttons (4px per tap).
  const nudgePatches = (dx: number, dy: number) => {
    const g = getFrameGeom(vfFormat, vfSource);
    setVfPatchRects(prev => {
      const out = { ...prev };
      for (const corner of vfCorners) {
        const r = prev[corner];
        if (!r) continue;
        out[corner] = {
          ...r,
          x: Math.min(Math.max(0, r.x + dx), g.w - r.w),
          y: Math.min(Math.max(0, r.y + dy), g.h - r.h),
        };
      }
      return out;
    });
  };

  // Grow / shrink the selected logo patches around their centre (5% per tap).
  const scalePatches = (factor: number) => {
    const g = getFrameGeom(vfFormat, vfSource);
    setVfPatchRects(prev => {
      const out = { ...prev };
      for (const corner of vfCorners) {
        const r = prev[corner];
        if (!r) continue;
        const w = Math.round(Math.min(Math.max(100, r.w * factor), g.w));
        const h = Math.round(Math.min(Math.max(60, r.h * factor), g.h));
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        out[corner] = {
          w,
          h,
          x: Math.round(Math.min(Math.max(0, cx - w / 2), g.w - w)),
          y: Math.round(Math.min(Math.max(0, cy - h / 2), g.h - h)),
        };
      }
      return out;
    });
  };

  const onRefImage = (file: File | undefined) => {
    if (!file) return;
    if (vfRefImage) URL.revokeObjectURL(vfRefImage);
    setVfRefImage(URL.createObjectURL(file));
    setVfRefName(file.name);
  };

  const clearRefImage = () => {
    if (vfRefImage) URL.revokeObjectURL(vfRefImage);
    setVfRefImage(null);
    setVfRefName('');
  };

  const onSampleImage = (file: File | undefined) => {
    if (!file) return;
    if (vfSampleImage) URL.revokeObjectURL(vfSampleImage);
    const url = URL.createObjectURL(file);
    setVfSampleImage(url);
    setVfSampleName(file.name);
    // Reset the window to the default middle band for the new image.
    setVfSampleTop(0.30);
    setVfSampleBottom(0.62);
    loadImage(url).then(setVfSampleImgEl).catch(() => setVfSampleImgEl(null));
  };

  const clearSampleImage = () => {
    if (vfSampleImage) URL.revokeObjectURL(vfSampleImage);
    setVfSampleImage(null);
    setVfSampleName('');
    setVfSampleImgEl(null);
  };

  // Drag a top/bottom edge of the transparent window in the sample
  // preview. Same window pointermove / pointerup pattern as the
  // logo-patch drag above; the window always stays at least 5% tall.
  const startSampleDrag = (e: React.PointerEvent, edge: 'top' | 'bottom') => {
    e.preventDefault();
    e.stopPropagation();
    const host = vfSamplePreviewRef.current;
    const img = vfSampleImgEl;
    if (!host || !img) return;
    const scale = host.getBoundingClientRect().height / img.naturalHeight;
    vfSampleDragRef.current = { edge, startY: e.clientY, startTop: vfSampleTop, startBottom: vfSampleBottom, scale };
    const onMove = (ev: PointerEvent) => {
      const d = vfSampleDragRef.current;
      if (!d) return;
      const dy = (ev.clientY - d.startY) / d.scale / img.naturalHeight;
      if (d.edge === 'top') {
        setVfSampleTop(Math.min(Math.max(0, d.startTop + dy), d.startBottom - 0.05));
      } else {
        setVfSampleBottom(Math.min(Math.max(d.startTop + 0.05, d.startBottom + dy), 1));
      }
    };
    const onUp = () => {
      vfSampleDragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Download the sample with its video band cut to fully transparent.
  // Output size = the upload's size; everything outside the window is
  // pixel-identical to the upload (drawImage + clearRect, lossless PNG).
  const downloadSampleFrame = async () => {
    const img = vfSampleImgEl;
    if (!img) {
      alert('Upload a sample image first.');
      return;
    }
    setVfSampleDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No canvas context');
      ctx.drawImage(img, 0, 0);
      const top = Math.round(vfSampleTop * img.naturalHeight);
      const bottom = Math.round(vfSampleBottom * img.naturalHeight);
      ctx.clearRect(0, top, img.naturalWidth, bottom - top);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(b => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `frame-sample-${img.naturalWidth}x${img.naturalHeight}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Could not make the frame. Please try again.');
    } finally {
      setVfSampleDownloading(false);
    }
  };

  const downloadVideoFrame = async () => {
    if (!vfTitle.trim()) {
      alert('Add the video title first — it goes in the top bar of the frame.');
      return;
    }
    setVfDownloading(true);
    try {
      const blob = await renderVideoFramePng({
        title: vfTitle.trim(),
        footerText: frame.footerText,
        creditText: vfCreditText.trim() || POST_BRANDS[postBrand].headerText,
        brand: postBrand,
        backgroundColor: frame.backgroundColor,
        accentColor: frame.accentColor,
        corners: vfCorners,
        coverSize: vfCoverSize,
        format: vfFormat,
        source: vfSource,
        patchRects: vfPatchRects,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `frame-${postBrand}-${vfSource}-${vfFormat === 'vertical' ? '9x16' : '16x9'}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Could not make the frame. Please try again.');
    } finally {
      setVfDownloading(false);
    }
  };

  // Thumbnail generator (YouTube 16:9 + Reels 9:16 covers). Local state
  // only — nothing is saved to the database, no API keys.
  const [tgBrand, setTgBrand] = useState<ThumbBrand>('academy');
  const [tgFormat, setTgFormat] = useState<ThumbFormat>('wide');
  const [tgTitle, setTgTitle] = useState('');
  const [tgKicker, setTgKicker] = useState('');
  const [tgPreset, setTgPreset] = useState(0);
  const [tgBgImage, setTgBgImage] = useState<string | null>(null);
  const [tgBgName, setTgBgName] = useState('');
  const [tgBgImgEl, setTgBgImgEl] = useState<HTMLImageElement | null>(null);
  const [tgShowLogo, setTgShowLogo] = useState(true);
  const [tgDownloading, setTgDownloading] = useState(false);
  // The live preview measures with the same layout function as the PNG
  // renderer, so what you see is exactly what you download.
  const tgPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tgLayout = useMemo(() => {
    if (!tgPreviewCanvasRef.current) tgPreviewCanvasRef.current = document.createElement('canvas');
    const c = tgPreviewCanvasRef.current.getContext('2d');
    if (!c) return null;
    return measureThumbnailLayout(c, THUMB_BRANDS[tgBrand], THUMB_GEOM[tgFormat], tgTitle, tgKicker, tgShowLogo);
  }, [tgBrand, tgFormat, tgTitle, tgKicker, tgShowLogo]);

  const onTgBgImage = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setTgBgImage(url);
      setTgBgName(file.name);
      loadImage(url).then(setTgBgImgEl).catch(() => setTgBgImgEl(null));
    };
    reader.readAsDataURL(file);
  };

  const clearTgBgImage = () => {
    setTgBgImage(null);
    setTgBgName('');
    setTgBgImgEl(null);
  };

  const downloadThumbnail = async () => {
    if (!tgTitle.trim() && !tgKicker.trim()) {
      alert('Add a title or a kicker first — the thumbnail needs words on it.');
      return;
    }
    setTgDownloading(true);
    try {
      const blob = await renderThumbnailPng({
        brand: tgBrand,
        format: tgFormat,
        preset: tgPreset,
        title: tgTitle.trim(),
        kicker: tgKicker.trim(),
        bgImage: tgBgImgEl,
        showLogo: tgShowLogo,
      });
      const geom = THUMB_GEOM[tgFormat];
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `thumbnail-${tgBrand}-${geom.w}x${geom.h}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Could not make the thumbnail. Please try again.');
    } finally {
      setTgDownloading(false);
    }
  };

  const copyForMuse = async (post: PlannedPost) => {
    const b = postBrandOf(post);
    const brandCfg = POST_BRANDS[b];
    const msg = [
      `Post this on the ${brandCfg.pageName} Facebook page:`,
      `Type: ${TYPE_META[post.type].label}`,
      `Title: ${post.title}`,
      `Text: ${post.text}`,
      post.mediaUrl ? `Media: ${post.mediaUrl}` : '',
      post.date ? `Scheduled: ${post.date}${post.time ? ` ${post.time}` : ''}` : '',
      `Frame: ${b === 'academy' ? 'emerald #071A16' : '#081C27'} background, gold #C89B3C, small brand name bottom-left only, no logo, no other text`,
      `Caption:\n${buildCaption(post, b)}`,
    ].filter(Boolean).join('\n');
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      alert('Copy did not work in this browser — select the text manually.');
    }
  };

  /** Copy just the generated caption for one post. */
  const copyCaption = async (post: PlannedPost) => {
    try {
      await navigator.clipboard.writeText(buildCaption(post, postBrandOf(post)));
      setCaptionCopiedId(post.id);
      setTimeout(() => setCaptionCopiedId(null), 2500);
    } catch (e) {
      alert('Copy did not work in this browser — select the text manually.');
    }
  };

  const sorted = [...posts].sort((a, b) => {
    const ka = `${a.date || '9999-99-99'} ${a.time || '99:99'}`;
    const kb = `${b.date || '9999-99-99'} ${b.time || '99:99'}`;
    return ka.localeCompare(kb);
  });
  const visible = filter === 'all' ? sorted : sorted.filter(p => p.status === filter);
  const counts = {
    all: posts.length,
    draft: posts.filter(p => p.status === 'draft').length,
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    posted: posts.filter(p => p.status === 'posted').length,
  };
  const selected = posts.find(p => p.id === selectedId) ?? sorted[0] ?? null;
  // The preview follows the selected post's own brand, not the global switch.
  const previewBrand: PostBrand = selected ? postBrandOf(selected) : postBrand;

  if (loading) {
    return <div className="p-8 text-slate-400">Loading post manager…</div>;
  }

  return (
    <div className="space-y-6">
      {loadError && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          Couldn't reach the database, so your saved frame and planned posts
          didn't load — you're seeing the defaults. Check your connection,
          then{' '}
          <button type="button" onClick={() => window.location.reload()} className="underline font-bold">
            tap here to try again
          </button>
          . Anything you save while it's disconnected may not stick.
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Megaphone size={24} className="text-amber-400" />
            Post Manager
          </h1>
          <p className="text-slate-400 mt-1 max-w-2xl">
            Plan every post — videos, text images and Islamic reminders — in one
            place. Every post uses the same frame for its page — Mohammadi
            Academy or Quran The Ultimate Truth — so each page always looks
            consistent.
          </p>
        </div>
        <button
          onClick={saveAll}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Frame settings */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold text-white mb-1">The shared frame</h2>
          <p className="text-slate-400 text-sm mb-5">
            One frame for every post — switch the brand and the colours, header,
            footer and logo follow. Change it once here and every preview and
            download follows.
          </p>
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Brand</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {(Object.keys(POST_BRANDS) as PostBrand[]).map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => switchPostBrand(b)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      postBrand === b
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {POST_BRANDS[b].label}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Header text</span>
              <input
                value={frame.headerText}
                onChange={e => setFrame({ ...frame, headerText: e.target.value })}
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Footer text</span>
              <input
                value={frame.footerText}
                onChange={e => setFrame({ ...frame, footerText: e.target.value })}
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={frame.showLogo}
                onChange={e => setFrame({ ...frame, showLogo: e.target.checked })}
                className="w-4 h-4 accent-amber-500"
              />
              Show the brand logo / wordmark in the frame
            </label>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Colours</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {FRAME_PRESETS.map(p => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setFrame({ ...frame, backgroundColor: p.bg, accentColor: p.accent })}
                    className={`px-3 py-2 rounded-full text-xs font-bold border transition-colors ${
                      frame.backgroundColor === p.bg && frame.accentColor === p.accent
                        ? 'border-amber-400 text-white bg-white/10'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="inline-block w-3 h-3 rounded-full mr-2 align-middle" style={{ backgroundColor: p.accent }} />
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="flex gap-4 mt-3">
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  Background
                  <input
                    type="color"
                    value={frame.backgroundColor}
                    onChange={e => setFrame({ ...frame, backgroundColor: e.target.value })}
                    className="w-9 h-9 rounded cursor-pointer bg-transparent"
                  />
                  <span className="text-slate-300 font-mono">{frame.backgroundColor}</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  Accent
                  <input
                    type="color"
                    value={frame.accentColor}
                    onChange={e => setFrame({ ...frame, accentColor: e.target.value })}
                    className="w-9 h-9 rounded cursor-pointer bg-transparent"
                  />
                  <span className="text-slate-300 font-mono">{frame.accentColor}</span>
                </label>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              To post one of these on Facebook, send its text or image to Muse in
              chat — Muse generates the framed image and posts it on the{' '}
              {POST_BRANDS[postBrand].pageName} page, or schedules it for the
              date you picked.
            </p>
          </div>
        </section>

        {/* Live preview */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-bold text-white mb-1">Live preview — 1080 × 1080</h2>
          <p className="text-slate-400 text-sm mb-5">
            {selected ? `Showing: ${selected.title || 'Untitled post'}` : 'Plan a post and it will appear here in the exact frame.'}
          </p>
          <div className="mx-auto w-full max-w-[440px] aspect-square relative overflow-hidden"
            style={{ backgroundColor: POST_BRANDS[previewBrand].postBg, border: `5px solid ${frame.accentColor}` }}>
            <div className="absolute inset-[10px] border border-white/25 pointer-events-none" style={{ borderColor: `${frame.accentColor}66` }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <div className="flex flex-col items-center justify-center gap-2 min-h-0 overflow-hidden">
                {selected?.title && (
                  <p className="text-white font-serif font-bold text-[22px] leading-snug">{selected.title}</p>
                )}
                {selected?.type === 'video' && (
                  <p className="text-[11px] font-bold tracking-[0.3em]" style={{ color: frame.accentColor }}>▶&nbsp; VIDEO</p>
                )}
                <p className="text-white/90 text-[16px] leading-relaxed whitespace-pre-line">
                  {selected?.text || 'Your post text will appear here.'}
                </p>
              </div>
            </div>
            {/* Brand name only — small, bottom-left, text-only. */}
            <p className="absolute left-8 bottom-9 font-serif font-bold tracking-[0.3em] text-[5px]" style={{ color: frame.accentColor }}>
              {POST_BRANDS[previewBrand].headerText}
            </p>
          </div>
          {selected && (
            <div className="flex justify-center gap-3 mt-5">
              <button
                onClick={() => downloadPng(selected)}
                disabled={downloadingId === selected.id}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-xs font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
              >
                <Download size={14} />
                {downloadingId === selected.id ? 'Making image…' : 'Download image (1080 × 1080)'}
              </button>
              <button
                onClick={() => copyForMuse(selected)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/5 transition-colors"
              >
                <Copy size={14} />
                {copiedId === selected.id ? 'Copied — paste it to Muse' : 'Copy for Muse to post'}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Plan a post */}
      <section ref={formRef} className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Plus size={18} />
          {editingId ? 'Edit planned post' : 'Plan a new post'}
        </h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(TYPE_META) as PostType[]).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setForm({ ...form, type: t })}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                form.type === t
                  ? 'bg-white/10 border-amber-400 text-white'
                  : 'border-white/15 text-slate-300 hover:bg-white/5'
              }`}
            >
              {TYPE_META[t].icon}
              {TYPE_META[t].label}
            </button>
          ))}
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Page</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {(Object.keys(POST_BRANDS) as PostBrand[]).map(b => (
              <button
                key={b}
                type="button"
                onClick={() => setForm({ ...form, brand: b })}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                  form.brand === b
                    ? 'bg-white/10 border-amber-400 text-white'
                    : 'border-white/15 text-slate-300 hover:bg-white/5'
                }`}
              >
                {POST_BRANDS[b].label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-1">The page this post is for — its image downloads in that page's colours and its caption uses that page's tagline and hashtags.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Title</span>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. The heart finds rest only in Allah"
              className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {form.type === 'video' ? 'Video file / Drive link' : 'Image link (optional)'}
            </span>
            <input
              value={form.mediaUrl}
              onChange={e => setForm({ ...form, mediaUrl: e.target.value })}
              placeholder={form.type === 'video' ? 'Drive link or file name' : 'https://…'}
              className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
            />
          </label>
          <label className="block md:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Text</span>
            <textarea
              value={form.text}
              onChange={e => setForm({ ...form, text: e.target.value })}
              rows={4}
              placeholder="The words that go on the image — a reminder, a verse, a short reflection…"
              className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none resize-y"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Date</span>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Time</span>
              <input
                type="time"
                value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })}
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Status</span>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as PostStatus })}
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="posted">Posted</option>
              </select>
            </label>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button
            onClick={submitForm}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
          >
            <Save size={16} />
            {editingId ? 'Save changes' : 'Add to plan'}
          </button>
          {editingId && (
            <button
              onClick={() => { setForm({ ...emptyForm(), brand: postBrand }); setEditingId(null); }}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 text-white rounded-full text-sm font-bold hover:bg-white/5 transition-colors"
            >
              <X size={16} />
              Cancel edit
            </button>
          )}
        </div>
      </section>

      {/* Planned posts */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold text-white mb-4">Planned posts</h2>
        <div className="flex flex-wrap gap-2 mb-5">
          {(['all', 'draft', 'scheduled', 'posted'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                filter === f
                  ? 'bg-white/10 border-amber-400 text-white'
                  : 'border-white/15 text-slate-300 hover:bg-white/5'
              }`}
            >
              {f === 'all' ? 'All' : STATUS_LABEL[f]} ({counts[f]})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="text-slate-400 text-sm py-6 text-center">
            No {filter === 'all' ? '' : `${STATUS_LABEL[filter].toLowerCase()} `}posts yet — plan your first one above.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {visible.map(post => (
              <li key={post.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedId(post.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      {TYPE_META[post.type].icon}
                      {TYPE_META[post.type].label}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 ml-2">
                      {POST_BRANDS[postBrandOf(post)].label}
                    </span>
                    <span className="block text-white font-bold mt-1 truncate">
                      {post.title || '(No title)'}
                    </span>
                    <span className="block text-slate-400 text-sm mt-0.5 line-clamp-2">{post.text}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                      <CalendarDays size={12} />
                      {post.date || 'No date'}
                      {post.time && (
                        <>
                          <Clock size={12} className="ml-2" />
                          {post.time}
                        </>
                      )}
                    </span>
                  </button>
                  <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${STATUS_CLASS[post.status]}`}>
                    {STATUS_LABEL[post.status]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => { setSelectedId(post.id); downloadPng(post); }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-colors"
                  >
                    <Download size={13} />
                    Download image
                  </button>
                  <button
                    onClick={() => copyForMuse(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-colors"
                  >
                    <Copy size={13} />
                    {copiedId === post.id ? 'Copied!' : 'Copy for Muse'}
                  </button>
                  <button
                    onClick={() => setCaptionOpenId(captionOpenId === post.id ? null : post.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-colors"
                  >
                    <Type size={13} />
                    {captionOpenId === post.id ? 'Hide caption' : 'Caption'}
                  </button>
                  <button
                    onClick={() => startEdit(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-colors"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                  {post.status !== 'posted' && (
                    <button
                      onClick={() => markPosted(post.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 rounded-full text-xs font-bold hover:bg-emerald-500/25 transition-colors"
                    >
                      <CheckCircle2 size={13} />
                      Mark posted
                    </button>
                  )}
                  <button
                    onClick={() => deletePost(post.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-400/30 text-red-300 rounded-full text-xs font-bold hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
                {captionOpenId === post.id && (
                  <div className="mt-3 rounded-xl border border-white/10 bg-slate-900/60 p-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Caption — ready to post</p>
                    <p className="text-sm text-slate-200 whitespace-pre-line">{buildCaption(post, postBrandOf(post))}</p>
                    <button
                      onClick={() => copyCaption(post)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/15 text-white rounded-full text-xs font-bold hover:bg-white/10 transition-colors"
                    >
                      <Copy size={13} />
                      {captionCopiedId === post.id ? 'Copied!' : 'Copy caption'}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Video frame generator — RationalBeliever / Merciful Servant re-cuts */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold text-white mb-1">Video frame generator</h2>
        <p className="text-slate-400 text-sm mb-5 max-w-2xl">
          For RationalBeliever and Merciful Servant videos: the same frame every
          time — a solid title bar on top, a solid credit bar at the bottom, in
          the selected brand's colours. The bars are measured for each channel,
          so they fill only the top and bottom areas and never cover the
          subtitles at the edges of the video. Upload a screenshot of your video
          to place the logo patch exactly over the real logo, then download the
          frame and lay it on the track above the video in CapCut. Your video
          shows through the middle, and the solid patch covers the original
          channel logo in the corner you pick. Or switch to 'From sample image'
          below to cut the video band out of a finished 9:16 design instead.
        </p>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Brand</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {(Object.keys(POST_BRANDS) as PostBrand[]).map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => switchPostBrand(b)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      postBrand === b
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {POST_BRANDS[b].label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-1">Switches the frame colours, logo and bottom name — the same brand switch as “The shared frame” above.</p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Frame mode</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {([
                  { id: 'standard', label: 'Standard frame' },
                  { id: 'sample', label: 'From sample image' },
                ] as const).map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setVfMode(m.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      vfMode === m.id
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {vfMode === 'sample' && (
                <p className="text-xs text-slate-500 mt-1">The sample carries its own design — the brand above does not change the sample cut.</p>
              )}
            </div>
            {vfMode === 'standard' && <>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Source video</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {([
                  { id: 'rationalbeliever', label: 'RationalBeliever' },
                  { id: 'mercifulservant', label: 'Merciful Servant' },
                ] as const).map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setVfSource(s.id);
                      setVfCorners(SOURCE_DEFAULT_CORNERS[s.id]);
                      setVfPatchRects(defaultPatchRects(SOURCE_DEFAULT_CORNERS[s.id], vfCoverSize, vfFormat, s.id));
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      vfSource === s.id
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Frame size</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {([
                  { id: 'vertical', label: 'Vertical 9:16 — Reels / Shorts' },
                  { id: 'horizontal', label: 'Horizontal 16:9 — YouTube / Facebook' },
                ] as const).map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setVfFormat(f.id);
                      setVfPatchRects(defaultPatchRects(vfCorners, vfCoverSize, f.id, vfSource));
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      vfFormat === f.id
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Video title (top bar)</span>
              <input
                value={vfTitle}
                onChange={e => setVfTitle(e.target.value)}
                placeholder="e.g. What Does Islam Say About Jesus?"
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Bottom name</span>
                <input
                  value={vfCreditText}
                  onChange={e => setVfCreditText(e.target.value)}
                  placeholder={POST_BRANDS[postBrand].headerText}
                  className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Bottom tagline</span>
                <input
                  value={frame.footerText}
                  onChange={e => setFrame({ ...frame, footerText: e.target.value })}
                  placeholder="Learn · Reflect · Grow"
                  className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
                />
              </label>
            </div>
            <p className="text-xs text-slate-500 -mt-1">Shown on the horizontal frame only — the vertical (Reels) frame shows just the small logo, no text.</p>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Where is the original logo? (pick all that apply)</span>
              <p className="text-xs text-slate-500 mt-1">Cover patches are off by default — Facebook downranks clips whose original logo is hidden (RationalBeliever: bottom right, Merciful Servant: top left). Turn a patch on only if you need it, then drag it in the preview to move it, or its gold corner to resize it.</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {COVER_CORNERS.map(c => {
                  const on = vfCorners.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        const next = on ? vfCorners.filter(x => x !== c.id) : [...vfCorners, c.id];
                        setVfCorners(next);
                        setVfPatchRects(prev => {
                          const g = getFrameGeom(vfFormat, vfSource);
                          const out: Partial<Record<CoverCorner, PatchRect>> = {};
                          for (const corner of next) out[corner] = prev[corner] ?? coverRect(corner, vfCoverSize, g);
                          return out;
                        });
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                        on
                          ? 'bg-white/10 border-amber-400 text-white'
                          : 'border-white/15 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      {on ? '✓ ' : ''}{c.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Cover patch size</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {(['small', 'medium', 'large'] as const).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setVfCoverSize(s);
                      setVfPatchRects(defaultPatchRects(vfCorners, s, vfFormat, vfSource));
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border capitalize transition-colors ${
                      vfCoverSize === s
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Reference image (optional)</span>
              <p className="text-xs text-slate-500 mt-1">Upload a screenshot of your video — it shows behind the frame in the preview, at the exact size, so you can place the logo patch right over the real logo. Preview only, it is not part of the download.</p>
              <div className="flex items-center gap-2 mt-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5 cursor-pointer">
                  <Upload size={14} />
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => {
                      onRefImage(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
                {vfRefImage && (
                  <>
                    <span className="text-xs text-slate-400 truncate max-w-[160px]">{vfRefName}</span>
                    <button type="button" onClick={clearRefImage} className="px-3 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5">
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Move logo patch</span>
              <p className="text-xs text-slate-500 mt-1">Nudges the patch 4px per tap, in any corner you picked.</p>
              <div className="flex items-start gap-4 mt-2">
                <div className="grid grid-cols-3 gap-1 w-[104px]">
                  <span />
                  <button type="button" onClick={() => nudgePatches(0, -4)} aria-label="Move up" className="p-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/5 flex items-center justify-center">
                    <ArrowUp size={16} />
                  </button>
                  <span />
                  <button type="button" onClick={() => nudgePatches(-4, 0)} aria-label="Move left" className="p-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/5 flex items-center justify-center">
                    <ArrowLeft size={16} />
                  </button>
                  <button type="button" onClick={() => nudgePatches(0, 4)} aria-label="Move down" className="p-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/5 flex items-center justify-center">
                    <ArrowDown size={16} />
                  </button>
                  <button type="button" onClick={() => nudgePatches(4, 0)} aria-label="Move right" className="p-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/5 flex items-center justify-center">
                    <ArrowRight size={16} />
                  </button>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Patch size</span>
                  <div className="flex gap-2 mt-2">
                    <button type="button" onClick={() => scalePatches(0.95)} className="px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5">
                      − Smaller
                    </button>
                    <button type="button" onClick={() => scalePatches(1.05)} className="px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5">
                      + Larger
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Grows or shrinks 5% per tap.</p>
                </div>
              </div>
            </div>
            <button
              onClick={downloadVideoFrame}
              disabled={vfDownloading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
            >
              <Download size={16} />
              {vfDownloading
                ? 'Making frame…'
                : `Download frame (${vfFormat === 'vertical' ? '1080 × 1920' : '1920 × 1080'}, transparent)`}
            </button>
            </>}
            {vfMode === 'sample' && (
              <>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Sample image (9:16)</span>
                  <p className="text-xs text-slate-500 mt-1">Upload a finished 9:16 design — the top and bottom panels stay exactly as uploaded, and the middle video band is cut out to transparent. Preview only until you download; nothing is sent to a server.</p>
                  <div className="flex items-center gap-2 mt-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5 cursor-pointer">
                      <Upload size={14} />
                      Upload image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          onSampleImage(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {vfSampleImage && (
                      <>
                        <span className="text-xs text-slate-400 truncate max-w-[160px]">{vfSampleName}</span>
                        <button type="button" onClick={clearSampleImage} className="px-3 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5">
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Transparent window (video area)</span>
                  <p className="text-xs text-slate-500 mt-1">Drag the gold edges in the preview, or type the exact y values in the uploaded image's pixels. The window always stays at least 5% of the height tall.</p>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Window top (px)</span>
                      <input
                        type="number"
                        min={0}
                        max={vfSampleImgEl ? vfSampleImgEl.naturalHeight : 0}
                        value={vfSampleImgEl ? Math.round(vfSampleTop * vfSampleImgEl.naturalHeight) : ''}
                        disabled={!vfSampleImgEl}
                        onChange={e => {
                          const px = parseInt(e.target.value, 10);
                          const h = vfSampleImgEl?.naturalHeight;
                          if (Number.isNaN(px) || !h) return;
                          setVfSampleTop(Math.min(Math.max(0, px / h), vfSampleBottom - 0.05));
                        }}
                        className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none disabled:opacity-50"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Window bottom (px)</span>
                      <input
                        type="number"
                        min={0}
                        max={vfSampleImgEl ? vfSampleImgEl.naturalHeight : 0}
                        value={vfSampleImgEl ? Math.round(vfSampleBottom * vfSampleImgEl.naturalHeight) : ''}
                        disabled={!vfSampleImgEl}
                        onChange={e => {
                          const px = parseInt(e.target.value, 10);
                          const h = vfSampleImgEl?.naturalHeight;
                          if (Number.isNaN(px) || !h) return;
                          setVfSampleBottom(Math.min(Math.max(vfSampleTop + 0.05, px / h), 1));
                        }}
                        className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none disabled:opacity-50"
                      />
                    </label>
                  </div>
                  {vfSampleImgEl && (
                    <p className="text-xs text-slate-500 mt-1">
                      {vfSampleImgEl.naturalWidth} × {vfSampleImgEl.naturalHeight} · window {Math.round(vfSampleTop * vfSampleImgEl.naturalHeight)}–{Math.round(vfSampleBottom * vfSampleImgEl.naturalHeight)} ({Math.round((vfSampleBottom - vfSampleTop) * vfSampleImgEl.naturalHeight)} px tall)
                    </p>
                  )}
                </div>
                <button
                  onClick={downloadSampleFrame}
                  disabled={vfSampleDownloading || !vfSampleImgEl}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
                >
                  <Download size={16} />
                  {vfSampleDownloading
                    ? 'Making frame…'
                    : vfSampleImgEl
                      ? `Download sample frame (${vfSampleImgEl.naturalWidth} × ${vfSampleImgEl.naturalHeight}, middle transparent)`
                      : 'Download sample frame'}
                </button>
              </>
            )}
          </div>

          {/* Preview over a stand-in video background */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Preview</p>
            {vfMode === 'standard' ? (() => {
              const g = getFrameGeom(vfFormat, vfSource);
              const previewW = vfFormat === 'vertical' ? 300 : 520;
              const scale = previewW / g.w;
              return (
                <div
                  ref={vfPreviewRef}
                  className={`relative overflow-hidden rounded-xl border border-white/10 mx-auto w-full ${
                    vfFormat === 'vertical' ? 'aspect-[9/16] max-w-[300px]' : 'aspect-video max-w-[520px]'
                  }`}
                  style={{ background: 'linear-gradient(135deg, #0D2620 0%, #071A16 55%, #04100D 100%)' }}
                >
                  {vfRefImage && (
                    <img src={vfRefImage} alt="Your video screenshot" className="absolute inset-0 w-full h-full object-fill" />
                  )}
                  {!vfRefImage && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white/40 text-[11px] font-bold tracking-[0.3em] uppercase px-4 text-center">
                        Your video shows through here
                      </span>
                    </div>
                  )}
                  <div
                    className="absolute top-0 left-0 right-0"
                    style={{
                      height: `${(g.topBar / g.h) * 100}%`,
                      backgroundColor: frame.backgroundColor,
                      borderBottom: `2px solid ${frame.accentColor}`,
                    }}
                  >
                    <div
                      className="absolute left-0 right-0 flex items-center justify-center px-3"
                      style={{
                        top: vfFormat === 'vertical' ? `${(300 / g.h) * 100}%` : '0%',
                        height: vfFormat === 'vertical' ? `${(290 / g.h) * 100}%` : '100%',
                      }}
                    >
                      <span
                        className="font-serif font-bold text-center leading-tight line-clamp-3"
                        style={{
                          color: frame.accentColor,
                          fontSize: `${Math.max(13, Math.round(g.titleSize * scale))}px`,
                        }}
                      >
                        {vfTitle || 'Video title'}
                      </span>
                    </div>
                  </div>
                  <div
                    className="absolute bottom-0 left-0 right-0"
                    style={{
                      height: `${(g.bottomBar / g.h) * 100}%`,
                      backgroundColor: frame.backgroundColor,
                      borderTop: `2px solid ${frame.accentColor}`,
                    }}
                  >
                    {vfFormat === 'vertical' ? (
                      <div
                        className="absolute left-0 right-0 flex items-center gap-2 px-3"
                        style={{
                          top: `${((Math.max(1270, g.h - g.bottomBar) - (g.h - g.bottomBar)) / g.bottomBar) * 100}%`,
                          height: `${((1370 - Math.max(1270, g.h - g.bottomBar)) / g.bottomBar) * 100}%`,
                        }}
                      >
                        {POST_BRANDS[postBrand].logoUrl ? (
                          <img
                            src={POST_BRANDS[postBrand].logoUrl!}
                            alt=""
                            className="w-auto shrink-0"
                            style={{ height: '48%' }}
                          />
                        ) : (
                          <span
                            className="shrink-0"
                            style={{ height: '48%', aspectRatio: '1', backgroundColor: frame.accentColor, transform: 'rotate(45deg)' }}
                          />
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 h-full">
                        {POST_BRANDS[postBrand].logoUrl ? (
                          <img
                            src={POST_BRANDS[postBrand].logoUrl!}
                            alt=""
                            className="w-auto shrink-0"
                            style={{ height: `${(72 / g.bottomBar) * 100}%` }}
                          />
                        ) : (
                          <span
                            className="shrink-0"
                            style={{ height: `${(72 / g.bottomBar) * 100}%`, aspectRatio: '1', backgroundColor: frame.accentColor, transform: 'rotate(45deg)' }}
                          />
                        )}
                        <span className="flex-1 text-center min-w-0">
                          <span
                            className="block font-serif font-bold tracking-[0.2em] truncate"
                            style={{ color: frame.accentColor, fontSize: `${Math.max(10, Math.round(Math.min(g.creditSize - 6, 30) * scale))}px` }}
                          >
                            {vfCreditText || POST_BRANDS[postBrand].headerText}
                          </span>
                          <span
                            className="block font-serif font-bold tracking-[0.2em] truncate"
                            style={{ color: frame.accentColor, fontSize: `${Math.max(9, Math.round(Math.min(g.taglineSize - 5, 21) * scale))}px` }}
                          >
                            {frame.footerText}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                  {vfCorners.map(corner => {
                    const r = vfPatchRects[corner] ?? coverRect(corner, vfCoverSize, g);
                    return (
                      <div
                        key={corner}
                        className="absolute flex items-center justify-center cursor-move touch-none select-none"
                        style={{
                          left: `${(r.x / g.w) * 100}%`,
                          top: `${(r.y / g.h) * 100}%`,
                          width: `${(r.w / g.w) * 100}%`,
                          height: `${(r.h / g.h) * 100}%`,
                          backgroundColor: frame.backgroundColor,
                          border: `2px solid ${frame.accentColor}`,
                        }}
                        onPointerDown={e => startPatchDrag(e, corner, 'move')}
                        title="Drag to move · drag the gold corner to resize"
                      >
                        {POST_BRANDS[postBrand].logoUrl ? (
                          <img src={POST_BRANDS[postBrand].logoUrl!} alt="Brand logo covering the original logo" className="w-[62%] h-[62%] object-contain pointer-events-none" />
                        ) : (
                          <span className="pointer-events-none" style={{ width: '40%', aspectRatio: '1', backgroundColor: frame.accentColor, transform: 'rotate(45deg)' }} />
                        )}
                        <span className="absolute left-1 top-0.5 text-[9px] font-bold text-white/70 pointer-events-none">
                          {r.w} × {r.h}
                        </span>
                        <div
                          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-sm cursor-nwse-resize border-2 border-white touch-none"
                          style={{ backgroundColor: frame.accentColor }}
                          onPointerDown={e => startPatchDrag(e, corner, 'resize')}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })() : (
              <div
                ref={vfSamplePreviewRef}
                className="relative overflow-hidden rounded-xl border border-white/10 mx-auto w-full aspect-[9/16] max-w-[300px]"
              >
                {vfSampleImage ? (
                  <img src={vfSampleImage} alt="Sample frame" className="absolute inset-0 w-full h-full object-fill" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0D2620 0%, #071A16 55%, #04100D 100%)' }}>
                    <span className="text-white/40 text-[11px] font-bold tracking-[0.3em] uppercase px-4 text-center">
                      Upload a sample image to start
                    </span>
                  </div>
                )}
                {vfSampleImage && (
                  <>
                    <div
                      className="absolute left-0 right-0"
                      style={{
                        top: `${vfSampleTop * 100}%`,
                        height: `${(vfSampleBottom - vfSampleTop) * 100}%`,
                        backgroundImage: 'conic-gradient(rgba(255,255,255,0.16) 25%, transparent 0 50%, rgba(255,255,255,0.16) 0 75%, transparent 0)',
                        backgroundSize: '16px 16px',
                      }}
                    >
                      <span className="absolute inset-0 flex items-center justify-center text-white text-[11px] font-bold tracking-[0.3em] uppercase px-4 text-center drop-shadow">
                        Video shows through here
                      </span>
                    </div>
                    <div
                      className="absolute left-0 right-0 cursor-ns-resize touch-none select-none"
                      style={{ top: `${vfSampleTop * 100}%`, height: '16px', transform: 'translateY(-50%)' }}
                      onPointerDown={e => startSampleDrag(e, 'top')}
                      title="Drag to move the top edge"
                    >
                      <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2" style={{ backgroundColor: '#C89B3C' }} />
                    </div>
                    <div
                      className="absolute left-0 right-0 cursor-ns-resize touch-none select-none"
                      style={{ top: `${vfSampleBottom * 100}%`, height: '16px', transform: 'translateY(-50%)' }}
                      onPointerDown={e => startSampleDrag(e, 'bottom')}
                      title="Drag to move the bottom edge"
                    >
                      <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2" style={{ backgroundColor: '#C89B3C' }} />
                    </div>
                  </>
                )}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              {vfMode === 'standard' ? (
                <>In CapCut, put this PNG on the track above the video and stretch it
              to the full video length. The middle is transparent — only the bars
              show. Facebook-safe: the title sits at y 300–590, the branding at
              y 1270–1370, and y 1450–1920 is left blank for Facebook's buttons
              and caption. Put your subtitles in CapCut at y 1265–1430. Cover
              patches are off by default — turn one on above only if you need it.</>
              ) : (
                <>In CapCut, put this PNG on the track above the video and stretch it
              to the full video length. The middle is transparent — your video
              shows through the cut-out window, and the top and bottom panels
              stay exactly as uploaded. Drag the gold edges (or type the y
              values) to fit the video band of each new sample.</>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Thumbnail generator — YouTube 16:9 thumbnails + Reels 9:16 covers */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
          <ImageIcon size={18} />
          Thumbnail generator
        </h2>
        <p className="text-slate-400 text-sm mb-5 max-w-2xl">
          High-quality thumbnails in the same locked structure every time —
          background, kicker, one big title, brand lockup in the bottom-left
          corner. Switch the brand and only the colours, name and logo change,
          so the Academy and Quran The Ultimate Truth pages always look like
          themselves. Made entirely in your browser — no AI, no uploads, no
          extra cost. Type the title, add a background photo if you have one,
          and download the PNG.
        </p>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Brand</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {(Object.keys(THUMB_BRANDS) as ThumbBrand[]).map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => { setTgBrand(b); setTgPreset(0); }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      tgBrand === b
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {THUMB_BRANDS[b].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Size</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {([
                  { id: 'wide', label: 'YouTube thumbnail 16:9 — 1280 × 720' },
                  { id: 'tall', label: 'Reels cover 9:16 — 1080 × 1920' },
                ] as const).map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTgFormat(f.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      tgFormat === f.id
                        ? 'bg-white/10 border-amber-400 text-white'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Title (big, up to 3 lines)</span>
              <input
                value={tgTitle}
                onChange={e => setTgTitle(e.target.value)}
                placeholder="e.g. What Does Islam Say About Jesus?"
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Kicker / series line (top)</span>
              <input
                value={tgKicker}
                onChange={e => setTgKicker(e.target.value)}
                placeholder="e.g. Who Is Allah? · Part 3"
                className="mt-1 w-full px-3 py-2 bg-slate-900 border border-white/15 rounded-lg text-white text-sm focus:border-primary-400 focus:outline-none"
              />
            </label>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Background</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {THUMB_BRANDS[tgBrand].presets.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setTgPreset(i)}
                    className={`px-3 py-2 rounded-full text-xs font-bold border transition-colors ${
                      tgPreset === i && !tgBgImage
                        ? 'border-amber-400 text-white bg-white/10'
                        : 'border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span
                      className="inline-block w-3 h-3 rounded-full mr-2 align-middle"
                      style={{ background: `linear-gradient(135deg, ${p.bg}, ${p.glow})` }}
                    />
                    {p.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {tgBgImage ? 'Your photo is the background — the gradient is off until you remove it.' : 'Gradient background. Upload a photo below to use it instead.'}
              </p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Background photo (optional)</span>
              <p className="text-xs text-slate-500 mt-1">A photo fills the whole thumbnail behind the title. It never leaves your browser.</p>
              <div className="flex items-center gap-2 mt-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5 cursor-pointer">
                  <Upload size={14} />
                  Upload photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => {
                      onTgBgImage(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
                {tgBgImage && (
                  <>
                    <span className="text-xs text-slate-400 truncate max-w-[160px]">{tgBgName}</span>
                    <button type="button" onClick={clearTgBgImage} className="px-3 py-2 rounded-full text-xs font-bold border border-white/15 text-slate-300 hover:bg-white/5">
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={tgShowLogo}
                onChange={e => setTgShowLogo(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              Show the brand logo / wordmark in the corner
              {tgBrand === 'qtut' && <span className="text-xs text-slate-500">(gold mark + wordmark — no logo file exists for this page)</span>}
            </label>
            <button
              onClick={downloadThumbnail}
              disabled={tgDownloading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all disabled:opacity-50"
            >
              <Download size={16} />
              {tgDownloading
                ? 'Making thumbnail…'
                : `Download thumbnail (${THUMB_GEOM[tgFormat].w} × ${THUMB_GEOM[tgFormat].h})`}
            </button>
          </div>

          {/* Live preview — same layout math as the PNG download */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Preview</p>
            {(() => {
              const brand = THUMB_BRANDS[tgBrand];
              const geom = THUMB_GEOM[tgFormat];
              const preset = brand.presets[tgPreset] ?? brand.presets[0];
              const previewW = tgFormat === 'wide' ? 520 : 300;
              const scale = previewW / geom.w;
              const L = tgLayout;
              const marginPct = (geom.margin / geom.w) * 100;
              const titleTopPct = (geom.titleTop / geom.h) * 100;
              const titleZoneHPct = ((geom.titleBottom - geom.titleTop) / geom.h) * 100;
              const taglineBaseline = geom.lockupBottom + (L?.taglineSize ?? geom.taglineSize) + 14;
              const lockupBottomPct = ((geom.h - taglineBaseline) / geom.h) * 100;
              const titleSize = (L?.titleSize ?? geom.titleSize) * scale;
              return (
                <div
                  className={`relative overflow-hidden rounded-xl border border-white/10 mx-auto w-full ${
                    tgFormat === 'wide' ? 'aspect-video max-w-[520px]' : 'aspect-[9/16] max-w-[300px]'
                  }`}
                >
                  {tgBgImage ? (
                    <img src={tgBgImage} alt="Thumbnail background" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(ellipse 90% 70% at 78% 12%, ${preset.glow} 0%, transparent 60%), linear-gradient(180deg, ${preset.bg} 0%, ${preset.deep} 100%)`,
                      }}
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.72) 100%)' }}
                  />
                  {(L?.kickerText ?? tgKicker.trim()) && (
                    <div
                      className="absolute"
                      style={{ left: `${marginPct}%`, top: `${(geom.kickerY / geom.h) * 100}%` }}
                    >
                      <span
                        className="block font-bold uppercase"
                        style={{
                          color: brand.accentLight,
                          fontSize: `${Math.max(8, (L?.kickerSize ?? geom.kickerSize) * scale)}px`,
                          letterSpacing: `${Math.max(1, (L?.kickerTracking ?? geom.kickerTracking) * scale)}px`,
                          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                        }}
                      >
                        {L?.kickerText ?? tgKicker.trim().toUpperCase()}
                      </span>
                      <span
                        className="block mt-2"
                        style={{ width: `${geom.ruleW * scale}px`, height: `${Math.max(2, 4 * scale)}px`, backgroundColor: brand.accent }}
                      />
                    </div>
                  )}
                  <div
                    className="absolute flex flex-col justify-center"
                    style={{
                      left: `${marginPct}%`,
                      width: `${((geom.w - geom.margin * 2) / geom.w) * 100}%`,
                      top: `${titleTopPct}%`,
                      height: `${titleZoneHPct}%`,
                    }}
                  >
                    {(L?.titleLines?.length ?? 0) > 0 ? (
                      L!.titleLines.map((line, i) => (
                        <span
                          key={i}
                          className="block font-extrabold"
                          style={{
                            color: brand.text,
                            fontSize: `${titleSize}px`,
                            lineHeight: 1.15,
                            fontFamily: brand.titleFont,
                          }}
                        >
                          {line}
                        </span>
                      ))
                    ) : (
                      <span
                        className="block font-extrabold text-white/40"
                        style={{ fontSize: `${titleSize}px`, lineHeight: 1.15, fontFamily: brand.titleFont }}
                      >
                        Your title
                      </span>
                    )}
                  </div>
                  <div
                    className="absolute flex items-center"
                    style={{ left: `${marginPct}%`, bottom: `${lockupBottomPct}%`, gap: `${20 * scale}px` }}
                  >
                    {tgShowLogo && brand.logoUrl && (
                      <img
                        src={brand.logoUrl}
                        alt=""
                        style={{ height: `${geom.logoSize * scale}px`, width: `${geom.logoSize * scale}px` }}
                        className="shrink-0 object-contain"
                      />
                    )}
                    {tgShowLogo && !brand.logoUrl && (
                      <span
                        className="shrink-0"
                        style={{
                          width: `${28 * scale}px`,
                          height: `${28 * scale}px`,
                          backgroundColor: brand.accent,
                          transform: 'rotate(45deg)',
                        }}
                      />
                    )}
                    <span className="min-w-0">
                      <span
                        className="block font-bold truncate"
                        style={{
                          color: brand.accent,
                          fontSize: `${Math.max(9, (L?.nameSize ?? geom.nameSize) * scale)}px`,
                          letterSpacing: `${Math.max(1, (L?.nameTracking ?? geom.nameTracking) * scale)}px`,
                          fontFamily: brand.titleFont,
                        }}
                      >
                        {brand.name}
                      </span>
                      <span
                        className="block font-bold truncate"
                        style={{
                          color: brand.text,
                          opacity: 0.9,
                          fontSize: `${Math.max(8, (L?.taglineSize ?? geom.taglineSize) * scale)}px`,
                          letterSpacing: `${Math.max(1, (L?.taglineTracking ?? geom.taglineTracking) * scale)}px`,
                          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
                          marginTop: `${6 * scale}px`,
                        }}
                      >
                        {brand.tagline}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })()}
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              The download is the exact preview, at full size. On a Reels cover
              the bottom of the image sits under Facebook's buttons, so keep the
              title in the upper half — the kicker and title already are. The
              lockup never moves: bottom left, on both brands and both sizes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
