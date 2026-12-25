"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Custom cursor: a precise dot + a lagging ring.
 * On hover of interactive elements the ring grows; elements with
 * data-cursor="LABEL" show that label inside the ring (e.g. "PLAY", "VIEW").
 * Desktop pointer only; hidden on touch / reduced-motion.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;

    // one-shot: enable only after reading a browser-only capability (no SSR equivalent)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(true);
    document.documentElement.classList.add("cursor-none");

    let mx = window.innerWidth / 2,
      my = window.innerHeight / 2;
    let rx = mx,
      ry = my;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    };

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const show = (on: boolean) => {
      if (dot.current) dot.current.style.opacity = on ? "1" : "0";
      if (ring.current) ring.current.style.opacity = on ? "1" : "0";
    };
    const interactiveSel = 'a, button, [role="button"], [data-cursor], input, textarea';
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      // player controls need the normal pointer, and nothing is drawn over a full-screen video
      const player = !!target?.closest("video[controls]");
      document.documentElement.classList.toggle("cursor-none", !player);
      show(!player);
      // also clears: a button that is removed on click never sends its mouseout
      const el = target?.closest(interactiveSel) as HTMLElement | null;
      ring.current?.classList.toggle("is-active", !!el);
      setLabel(el?.getAttribute("data-cursor") || "");
    };
    const onOut = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest(interactiveSel);
      if (el) {
        ring.current?.classList.remove("is-active");
        setLabel("");
      }
    };
    const onLeave = () => show(false);
    const onEnter = () => show(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      document.documentElement.classList.remove("cursor-none");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden />
      <div ref={ring} className={`cursor-ring${label ? " has-label" : ""}`} aria-hidden>
        {label && <span className="cursor-label">{label}</span>}
      </div>
    </>
  );
}
