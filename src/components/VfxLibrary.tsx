"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import ClipTile from "@/components/ClipTile";
import { useClipViewer } from "@/components/ClipViewer";
import { COLLECTIONS, libraryClips } from "@/data/vfx-library";
import type { Clip } from "@/data/clips";
import { jumpTo } from "@/lib/scrollLock";

/** Everything a visitor might type: name, category, kind of move, description. */
const haystack = new Map(
  COLLECTIONS.flatMap((col) => col.groups.flatMap((g) => g.clips.map((c) =>
    [c.id, `${c.title} ${g.label} ${c.kind} ${col.title} ${c.desc}`.toLowerCase()] as const)))
);
const matches = (c: Clip, words: string[]) => words.every((w) => haystack.get(c.id)!.includes(w));

/**
 * The /vfx page below its header. Every category is a section with its own
 * #anchor; the menu (sidebar on desktop, scrolling chips on phones) jumps
 * between them and follows the scroll position. Search filters all of it.
 */
export default function VfxLibrary({ children }: { children: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);
  const { open, viewer } = useClipViewer({ clips: libraryClips, label: "VFX" });

  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const shown = useMemo(
    () => COLLECTIONS.map((col) => ({
      ...col,
      groups: col.groups.map((g) => ({ ...g, all: g.clips.length, clips: g.clips.filter((c) => matches(c, words)) })),
    })),
    [words]
  );
  const list = useMemo(() => shown.flatMap((col) => col.groups.flatMap((g) => g.clips)), [shown]);

  // the category crossing the upper part of the screen is the active one
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-22% 0px -72% 0px" }
    );
    root.current?.querySelectorAll(".vgroup").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [shown]);

  // keep the active entry in view: chip bar on phones, tall menu on short screens
  useEffect(() => {
    const bar = menu.current;
    const item = bar?.querySelector("[aria-current]");
    if (!bar || !item) return;
    const b = bar.getBoundingClientRect(), r = item.getBoundingClientRect();
    bar.scrollBy({
      left: r.left + r.width / 2 - b.left - b.width / 2,
      top: r.top < b.top || r.bottom > b.bottom ? r.top + r.height / 2 - b.top - b.height / 2 : 0,
      behavior: "smooth",
    });
  }, [active]);

  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.history.replaceState(null, "", `#${id}`);
    jumpTo(el);
  };

  const search = (v: string) => {
    setQ(v);
    // results start at the top, not wherever the visitor had scrolled to
    const el = root.current;
    if (el && el.getBoundingClientRect().top < 0) jumpTo(el);
  };

  return (
    <div className="vlib" ref={root}>
      <div className="vside">
        <div className="vsearch">
          <Search size={16} aria-hidden="true" />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Try beam, slash, ice"
            aria-label="Search the VFX library"
          />
          {q && <button type="button" onClick={() => search("")} aria-label="Clear search"><X size={16} /></button>}
        </div>
        <nav className="vmenu" ref={menu} aria-label="VFX categories" data-lenis-prevent>
          {shown.map((col) => (
            <div className="vmenu-col" key={col.id}>
              <a className="vmenu-head" href={`#${col.id}`} onClick={(e) => go(e, col.id)}>
                {col.title}<span>{col.groups.reduce((n, g) => n + g.clips.length, 0)}</span>
              </a>
              {col.groups.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className={`vmenu-item${g.clips.length ? "" : " none"}`}
                  style={{ ["--c" as string]: g.color }}
                  aria-current={active === g.id ? "true" : undefined}
                  onClick={(e) => go(e, g.id)}
                >
                  <i aria-hidden="true" />{g.label}<span>{g.clips.length}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>
      </div>

      <div className="vmain">
        <p className="vfound" role="status">
          {words.length > 0 && (list.length ? `${list.length} ${list.length === 1 ? "match" : "matches"} for "${q.trim()}"` : `Nothing matches "${q.trim()}". Try beam, slash, summon, aura or an element.`)}
        </p>
        {shown.map((col) => col.groups.some((g) => g.clips.length) && (
          <section className={`vcol vcol-${col.id}`} id={col.id} key={col.id} aria-labelledby={`${col.id}-h`}>
            <header className="vcol-head">
              <h2 id={`${col.id}-h`}>{col.title}</h2>
              <p>{col.blurb}</p>
              {col.credit && <p className="vcol-credit">{col.credit}</p>}
            </header>
            {col.groups.map((g) => g.clips.length > 0 && (
              <section className="vgroup" id={g.id} key={g.id} style={{ ["--c" as string]: g.color }} aria-labelledby={`${g.id}-h`}>
                <header className="vgroup-head">
                  <h3 id={`${g.id}-h`}><i aria-hidden="true" />{g.label}</h3>
                  <p>{g.blurb}</p>
                </header>
                <div className="vwall">
                  {g.clips.map((c) => <ClipTile key={c.id} clip={c} sub={c.kind ?? ""} hoverOnly wide={col.id === "abilities"} onOpen={() => open(list, list.indexOf(c))} />)}
                </div>
              </section>
            ))}
          </section>
        ))}
        {children}
      </div>
      {viewer}
    </div>
  );
}
