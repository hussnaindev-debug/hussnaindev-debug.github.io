"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Maximize2 } from "lucide-react";
import type { Clip } from "@/data/clips";

/** Auto-advancing clip slideshow. Nothing is requested until it is about to scroll in. */
export default function Slideshow({ clips, label, onExpand }: { clips: Clip[]; label: string; onExpand: (c: Clip) => void }) {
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
            <img src={x.small} alt="" loading="lazy" />
            <span>{x.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
