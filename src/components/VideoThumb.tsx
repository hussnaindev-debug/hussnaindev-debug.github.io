"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Project card thumbnail with a looping video preview.
 * - Static poster by default.
 * - Desktop (hover: hover): plays on hover, pauses on leave.
 * - Mobile: plays muted when scrolled into view (IntersectionObserver),
 *   pauses when it leaves. Respects reduced-motion and the Save-Data header.
 * - No video prop -> just the poster image (graceful fallback).
 */
export default function VideoThumb({
  src,
  poster,
  alt,
  className = "",
  mode = "hover",
  priority = false,
  srcSet,
  sizes,
  srcSmall,
}: {
  src?: string;
  /** Lighter copy of the video for screens up to 700 px wide. */
  srcSmall?: string;
  poster: string;
  alt: string;
  className?: string;
  /**
   * "hover": desktop plays on hover, touch plays in view.
   * "view": always plays while on screen.
   * "hover-only": big walls. The video element only exists while hovered, touch keeps the poster.
   */
  mode?: "hover" | "view" | "hover-only";
  /** Above-the-fold media: load the poster eagerly at high priority (it is the LCP). */
  priority?: boolean;
  /** Other widths of the poster, and how wide it is drawn: same as on <img>. */
  srcSet?: string;
  sizes?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [canPlay, setCanPlay] = useState(false);
  const [small, setSmall] = useState(false);
  const [hot, setHot] = useState(false);
  const onDemand = mode === "hover-only";

  useEffect(() => {
    if (!src) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // @ts-expect-error saveData is non-standard
    const saveData = navigator.connection?.saveData === true;
    if (reduce || saveData) return;
    // one-shot: enable video only after reading reduced-motion + Save-Data (client-only)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanPlay(true);
    setSmall(window.innerWidth <= 700);
  }, [src]);

  // Mobile autoplay-in-view
  useEffect(() => {
    if (!canPlay || onDemand || !wrap.current || !video.current) return;
    const hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (hoverCapable && mode === "hover") return; // desktop uses hover handlers instead

    const el = video.current;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) el.play().catch(() => {});
          else el.pause();
        });
      },
      { threshold: mode === "view" ? 0.35 : 0.6 }
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [canPlay, mode, onDemand]);

  const onEnter = () => {
    if (mode === "hover" && canPlay && video.current) video.current.play().catch(() => {});
  };
  const onLeave = () => {
    if (mode === "hover" && canPlay && video.current) {
      video.current.pause();
      video.current.currentTime = 0;
    }
  };

  return (
    <div
      ref={wrap}
      className={`vthumb ${className}`}
      onMouseEnter={onDemand ? () => setHot(true) : onEnter}
      onMouseLeave={onDemand ? () => setHot(false) : onLeave}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        className="vthumb-poster"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
      {src && canPlay && (!onDemand || hot) && (
        <video
          ref={video}
          className="vthumb-video"
          src={small && srcSmall ? srcSmall : src}
          autoPlay={onDemand}
          muted
          loop
          playsInline
          preload="none"
          onPlaying={(e) => e.currentTarget.classList.add("is-playing")}
          onPause={(e) => e.currentTarget.classList.remove("is-playing")}
        />
      )}
    </div>
  );
}
