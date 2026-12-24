import VideoThumb from "@/components/VideoThumb";
import { clipLength, type Clip } from "@/data/clips";

/** Library tile: poster, preview loop, title. `hoverOnly` keeps big walls free of video elements. */
export default function ClipTile({ clip: c, sub, hoverOnly = false, wide = false, onOpen }: {
  clip: Clip; sub: string; hoverOnly?: boolean; onOpen: () => void;
  /** drawn up to 375 px wide on desktop: sharp screens get the 960 px poster instead of the 480 px copy */
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      className="ctile"
      style={{ ["--ratio" as string]: c.ratio.replace("/", " / ") }}
      onClick={onOpen}
      aria-label={`Play ${c.title}`}
      data-cursor="PLAY"
    >
      <span className="ctile-media">
        <VideoThumb
          src={c.thumb}
          poster={c.small}
          srcSet={wide ? `${c.small} 480w, ${c.poster} 960w` : undefined}
          sizes={wide ? "(max-width: 700px) 160px, 375px" : undefined}
          alt=""
          mode={hoverOnly ? "hover-only" : "view"}
        />
      </span>
      <span className="ctile-len">{clipLength(c.duration)}</span>
      <span className="ctile-body">
        <span className="ctile-title">{c.title}</span>
        <span className="ctile-set" style={{ color: c.color }}>{sub}</span>
      </span>
    </button>
  );
}
