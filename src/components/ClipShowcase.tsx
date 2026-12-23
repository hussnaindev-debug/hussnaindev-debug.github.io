"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Pause, Play, X, Maximize2 } from "lucide-react";
import VideoThumb from "@/components/VideoThumb";
import { animationClips, clipLength, type Clip } from "@/data/clips";
import { FAMILIES, vfxClips, vfxFeatured } from "@/data/vfx";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

type SectionId = "vfx" | "animation";

interface Tab { id: string; label: string; clips: Clip[]; color?: string }

interface Section {
  label: string;
  /** colour theme class, also put on the viewer because it is portaled to <body> */
  theme: string;
  clips: Clip[];
  slides: Clip[];
  tabs: Tab[];
  /** the clips a slide or a shared link steps through in the viewer */
  around: (c: Clip) => Clip[];
}

const inGroup = (list: Clip[], g: string) => list.filter((c) => c.group === g);

const SECTIONS: Record<SectionId, Section> = {
  // 100 effects: one element at a time, "All" last and hover-to-play
  vfx: {
    label: "VFX",
    theme: "",
    clips: vfxClips,
    slides: vfxFeatured,
    tabs: [
      ...FAMILIES.map((f) => ({ id: f.id, label: f.label, color: f.color, clips: inGroup(vfxClips, f.id) })).filter((t) => t.clips.length),
      { id: "all", label: "All", clips: vfxClips },
    ],
    around: (c) => inGroup(vfxClips, c.group),
  },
  animation: {
    label: "Animation",
    theme: "theme-anim",
    clips: animationClips,
    slides: animationClips,
    tabs: [
      { id: "all", label: "All clips", clips: animationClips },
      { id: "heizou", label: "Heizou combat kit", clips: inGroup(animationClips, "heizou") },
      { id: "ability", label: "Ability kit", clips: inGroup(animationClips, "ability") },
    ],
    around: () => animationClips,
  },
};

/** Above this many tiles the library shows posters and plays on hover only. */
const DENSE = 24;

/**
 * One media section: an auto-advancing slideshow on top, the filterable
 * library below, and a full-screen viewer for any clip. Used twice on the
 * homepage; each instance only answers to ?clip=<id> links for its own clips.
 */
export default function ClipShowcase({ section }: { section: SectionId }) {
  const S = SECTIONS[section];
  const [viewer, setViewer] = useState<{ list: Clip[]; i: number } | null>(null);
  const pushed = useRef(false);

  const read = useCallback(() => {
    const id = new URLSearchParams(window.location.search).get("clip");
    return S.clips.find((c) => c.id === id);
  }, [S]);

  // ?clip=<id> makes every clip shareable; back button closes the viewer
  useEffect(() => {
    const at = read();
    const open = (c: Clip) => { const list = S.around(c); return { list, i: list.indexOf(c) }; };
    // one-shot: open the viewer a shared link points at (URL is client-only)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (at) setViewer(open(at));
    const onPop = () => {
      const c = read();
      if (!c) { pushed.current = false; setViewer(null); return; }
      setViewer((v) => {
        const k = v ? v.list.indexOf(c) : -1;
        return v && k >= 0 ? { list: v.list, i: k } : open(c);
      });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [S, read]);

  const show = useCallback((list: Clip[], i: number) => {
    const url = `${window.location.pathname}?clip=${list[i].id}`;
    if (read()) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
      pushed.current = true;
    }
    setViewer({ list, i });
  }, [read]);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // popstate clears the viewer
    } else {
      window.history.replaceState(null, "", window.location.pathname);
      setViewer(null);
    }
  }, []);

  if (!S.clips.length) return null;
  return (
    <>
      <Slideshow clips={S.slides} label={S.label} onExpand={(c) => { const list = S.around(c); show(list, list.indexOf(c)); }} />
      <Library tabs={S.tabs} label={S.label} onOpen={show} />
      {viewer && (
        <ClipViewer
          list={viewer.list}
          index={viewer.i}
          label={S.label}
          theme={S.theme}
          onIndex={(i) => show(viewer.list, i)}
          onClose={close}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Slideshow                                                           */
/* ------------------------------------------------------------------ */
function Slideshow({ clips, label, onExpand }: { clips: Clip[]; label: string; onExpand: (c: Clip) => void }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduce, setReduce] = useState(false);
  const [near, setNear] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useRef(false);
  const c = clips[i];

  useEffect(() => {
    // one-shot: honour reduced-motion (client-only media query)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setReduce(true); setPlaying(false); }
  }, []);

  // no poster or video request until the section is about to scroll in
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); io.disconnect(); }
    }, { rootMargin: "700px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // only run the slideshow while it is on screen
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting;
      const v = vid.current;
      if (!v) return;
      if (e.isIntersecting && playing) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [playing]);

  // new slide: restart video + progress
  useEffect(() => {
    const v = vid.current;
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    if (v && playing && inView.current) v.play().catch(() => {});
  }, [i, playing, near]);

  const go = useCallback((d: number) => setI((x) => (x + d + clips.length) % clips.length), [clips.length]);

  const toggle = () => {
    const v = vid.current;
    if (v) { if (playing) v.pause(); else v.play().catch(() => {}); }
    setPlaying(!playing);
  };

  return (
    <div className="slides">
      <div className="slides-stage hud-frame" ref={stage}>
        <video
          key={c.id}
          ref={vid}
          className="slides-video"
          src={near ? c.src : undefined}
          poster={near ? c.poster : undefined}
          muted
          playsInline
          preload="metadata"
          controls={reduce}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
          }}
          onEnded={() => { if (playing) go(1); }}
          aria-label={`${c.title}, ${c.set}`}
        />
        <span className="slides-scan" aria-hidden="true" />
        <span className="slides-badge hud-label">{label}</span>
        <button type="button" className="slides-expand" onClick={() => onExpand(c)} aria-label={`Open ${c.title} full screen`}>
          <Maximize2 size={16} />
        </button>
      </div>

      <div className="slides-info">
        <div className="slides-count hud-label">
          {String(i + 1).padStart(2, "0")} <span>/ {String(clips.length).padStart(2, "0")}</span>
        </div>
        <div className="slides-set" style={{ color: c.color }}>{c.set}</div>
        <h3 className="slides-title">{c.title}</h3>
        <p className="slides-desc">{c.desc}</p>
        {c.note && <p className="slides-note">{c.note}</p>}
        <div className="slides-tools">
          {c.tools.map((t) => <span className="chip" key={t}>{t}</span>)}
        </div>
        <div className="slides-ctrl">
          <button type="button" className="slides-btn" onClick={() => go(-1)} aria-label="Previous clip"><ChevronLeft size={18} /></button>
          <button type="button" className="slides-btn" onClick={toggle} aria-label={playing ? "Pause slideshow" : "Play slideshow"}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button type="button" className="slides-btn" onClick={() => go(1)} aria-label="Next clip"><ChevronRight size={18} /></button>
          <span className="slides-progress" aria-hidden="true"><span ref={bar} /></span>
        </div>
      </div>

      <div className="slides-strip" role="tablist" aria-label="Choose a clip">
        {clips.map((x, n) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={n === i}
            className={`slides-thumb${n === i ? " on" : ""}`}
            onClick={() => setI(n)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.poster} alt="" loading="lazy" />
            <span>{x.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Library                                                             */
/* ------------------------------------------------------------------ */
function Library({ tabs, label, onOpen }: { tabs: Tab[]; label: string; onOpen: (list: Clip[], i: number) => void }) {
  const [f, setF] = useState(tabs[0].id);
  const list = (tabs.find((t) => t.id === f) ?? tabs[0]).clips;
  const dense = list.length > DENSE;

  return (
    <div className="clib">
      <div className="arch-bar">
        <h3 className="clib-head">The library</h3>
        <div role="tablist" aria-label={`Filter ${label} clips`} className="arch-tabs clib-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={f === t.id}
              className={`arch-tab mag${f === t.id ? " on" : ""}`}
              onClick={() => setF(t.id)}
            >
              {t.color && <i className="clib-dot" style={{ background: t.color }} aria-hidden="true" />}
              {t.label}{!t.color && <span> {t.clips.length}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className={`clib-wall${dense ? " dense" : ""}`}>
        {list.map((c, n) => (
          <button
            key={c.id}
            type="button"
            className="ctile"
            style={{ ["--ratio" as string]: c.ratio.replace("/", " / ") }}
            onClick={() => onOpen(list, n)}
            aria-label={`Play ${c.title}`}
            data-cursor="PLAY"
          >
            <span className="ctile-media">
              <VideoThumb src={c.thumb} poster={c.poster} alt="" mode={dense ? "hover-only" : "view"} />
            </span>
            <span className="ctile-len">{clipLength(c.duration)}</span>
            <span className="ctile-body">
              <span className="ctile-title">{c.title}</span>
              <span className="ctile-set" style={{ color: c.color }}>{c.set}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Full-screen viewer                                                   */
/* ------------------------------------------------------------------ */
function ClipViewer({
  list, index, label, theme, onIndex, onClose,
}: {
  list: Clip[]; index: number; label: string; theme: string; onIndex: (i: number) => void; onClose: () => void;
}) {
  const c = list[index];
  const closeBtn = useRef<HTMLButtonElement>(null);
  const go = useCallback((d: number) => onIndex((index + d + list.length) % list.length), [index, list.length, onIndex]);

  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    lockScroll();
    closeBtn.current?.focus({ preventScroll: true });
    return () => { unlockScroll(); last?.focus?.({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return createPortal(
    <div className={`cview ${theme}`} role="dialog" aria-modal="true" aria-label={c.title}>
      <div className="cview-backdrop" onClick={onClose} aria-hidden="true" />
      <button type="button" className="cview-nav prev" onClick={() => go(-1)} aria-label="Previous clip"><ChevronLeft size={22} /></button>
      <div className="cview-body">
        <div className="cview-stage" style={{ ["--ratio" as string]: c.ratio.replace("/", " / ") }}>
          <video key={c.id} src={c.src} poster={c.poster} autoPlay muted loop playsInline controls aria-label={c.title} />
        </div>
        <aside className="cview-info">
          <div className="cview-top">
            <span className="hud-label">{label} · {index + 1} of {list.length}</span>
            <button type="button" ref={closeBtn} className="cmodal-btn cmodal-close" onClick={onClose} aria-label="Close clip viewer"><X size={18} /></button>
          </div>
          <div className="slides-set" style={{ color: c.color }}>{c.set}</div>
          <h3 className="cview-title">{c.title}</h3>
          <p className="slides-desc">{c.desc}</p>
          {c.note && <p className="slides-note">{c.note}</p>}
          <dl className="cview-meta">
            <dt>Length</dt><dd>{clipLength(c.duration)}</dd>
            <dt>Tools</dt><dd>{c.tools.join(" · ")}</dd>
          </dl>
          <div className="cview-strip">
            {/* same set only: "All" would otherwise put 100 thumbnails here */}
            {list.map((x, n) => x.group === c.group && (
              <button key={x.id} type="button" className={`cview-thumb${n === index ? " on" : ""}`} onClick={() => onIndex(n)} aria-label={x.title} aria-current={n === index}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.poster} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </aside>
      </div>
      <button type="button" className="cview-nav next" onClick={() => go(1)} aria-label="Next clip"><ChevronRight size={22} /></button>
    </div>,
    document.body
  );
}
