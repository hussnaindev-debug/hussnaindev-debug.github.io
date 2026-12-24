"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { clipLength, type Clip } from "@/data/clips";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

/**
 * Full-screen viewer for a set of clips, plus its ?clip=<id> links: opening a
 * clip changes the URL so it can be shared, the back button closes it.
 * Only answers to ids in `clips`, so two instances can share a page.
 *
 * `around` picks the clips a shared link steps through (default: all).
 * Returns open(list, index) and the element to render.
 */
export function useClipViewer({ clips, label, theme = "", around }: {
  clips: Clip[]; label: string; theme?: string; around?: (c: Clip) => Clip[];
}) {
  const [viewer, setViewer] = useState<{ list: Clip[]; i: number } | null>(null);
  const pushed = useRef(false);
  const aroundRef = useRef(around);
  useEffect(() => { aroundRef.current = around; });

  const read = useCallback(() => {
    const id = new URLSearchParams(window.location.search).get("clip");
    return clips.find((c) => c.id === id);
  }, [clips]);

  useEffect(() => {
    const at = read();
    const from = (c: Clip) => { const list = aroundRef.current?.(c) ?? clips; return { list, i: list.indexOf(c) }; };
    // one-shot: open the viewer a shared link points at (URL is client-only)
    if (at) setViewer(from(at));
    const onPop = () => {
      const c = read();
      if (!c) { pushed.current = false; setViewer(null); return; }
      setViewer((v) => {
        const k = v ? v.list.indexOf(c) : -1;
        return v && k >= 0 ? { list: v.list, i: k } : from(c);
      });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [clips, read]);

  const open = useCallback((list: Clip[], i: number) => {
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

  const element = viewer && (
    <ClipViewer
      list={viewer.list}
      index={viewer.i}
      label={label}
      theme={theme}
      onIndex={(i) => open(viewer.list, i)}
      onClose={close}
    />
  );
  return { open, viewer: element };
}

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
            {/* same category only: the VFX page would otherwise put 150 thumbnails here */}
            {list.map((x, n) => x.group === c.group && (
              <button key={x.id} type="button" className={`cview-thumb${n === index ? " on" : ""}`} onClick={() => onIndex(n)} aria-label={x.title} aria-current={n === index}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.small} alt="" loading="lazy" />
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
