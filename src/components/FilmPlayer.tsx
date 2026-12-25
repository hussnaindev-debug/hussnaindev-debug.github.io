"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { pageview } from "@vercel/analytics";
import VideoThumb from "@/components/VideoThumb";
import { jumpTo } from "@/lib/scrollLock";
import type { Film } from "@/data/film";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const SIZES = "(max-width: 1240px) 100vw, 1192px";

/**
 * The film: a cover with a flash-free preview loop, which turns into the player
 * on click, and one button per act that jumps to it. The film file (27 MB, or
 * 12 MB on phones) is only requested after a click.
 */
export default function FilmPlayer({ film }: { film: Film }) {
  /** where to start, in seconds; null = the cover is showing */
  const [start, setStart] = useState<number | null>(null);
  const [act, setAct] = useState(-1);
  const [src, setSrc] = useState(film.src);
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const counted = useRef(false);
  const on = start !== null;

  const play = (at: number) => {
    if (!counted.current) {
      counted.current = true;
      pageview({ route: "/film/[id]", path: `/film/${film.id}` });
    }
    if (screen.current && screen.current.getBoundingClientRect().top < 0) jumpTo(screen.current);
    if (video.current) {
      video.current.currentTime = at;
      video.current.play().catch(() => {});
      return;
    }
    setSrc(window.innerWidth <= 700 ? film.srcSmall : film.src);
    setStart(at);
  };

  // scrolled away: stop, so it does not keep loading in the background
  useEffect(() => {
    const v = video.current;
    if (!on || !v) return;
    v.focus({ preventScroll: true }); // the button that had the focus is gone
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && !document.fullscreenElement) v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [on]);

  const onTime = (t: number) => setAct(film.acts.filter((a) => t >= a.at - 0.05).length - 1);

  return (
    <div className="film">
      <div className="film-screen hud-frame" ref={screen}>
        {on ? (
          <>
            {/* shows through until the first picture of the film is there */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={film.cover} srcSet={film.coverSet} sizes={SIZES} alt="" />
            <video
              ref={video}
              src={start ? `${src}#t=${start}` : src}
              aria-label={`${film.title}, silent film`}
              autoPlay
              muted
              playsInline
              controls
              onTimeUpdate={(e) => onTime(e.currentTarget.currentTime)}
              onEnded={() => { setStart(null); setAct(-1); }}
            />
          </>
        ) : (
          <button type="button" className="film-cover" onClick={() => play(0)} aria-label={`Play ${film.title}, ${film.length} minutes`} data-cursor="PLAY">
            <VideoThumb src={film.preview} srcSmall={film.previewSmall} poster={film.cover} srcSet={film.coverSet} sizes={SIZES} alt="" mode="view" />
            <span className="film-play"><Play size={20} fill="currentColor" aria-hidden /> Watch the film <i>{film.length}</i></span>
          </button>
        )}
      </div>
      <ol className="film-acts" aria-label="Acts">
        {film.acts.map((a, i) => (
          <li key={a.title}>
            <button type="button" onClick={() => play(a.at)} aria-current={i === act || undefined} aria-label={`Play from act ${i + 1}, ${a.title}`} data-cursor="PLAY">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.still} alt="" width={360} height={202} loading="lazy" decoding="async" />
              <span><i>{clock(a.at)}</i>{a.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
