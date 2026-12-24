"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ClipTile from "@/components/ClipTile";
import Slideshow from "@/components/Slideshow";
import { useClipViewer } from "@/components/ClipViewer";
import type { Clip } from "@/data/clips";

/**
 * Homepage media section: slideshow, optional filterable library, viewer.
 * Clips come in as props from the server page, so the homepage bundle does not
 * carry the whole VFX library.
 */
export default function ClipShowcase({ label, theme, clips, tabs }: {
  label: string;
  /** colour theme class, also put on the viewer because it is portaled to <body> */
  theme?: string;
  clips: Clip[];
  /** filter tabs by Clip.group; leave out for a slideshow on its own */
  tabs?: { group: string; label: string }[];
}) {
  const { open, viewer } = useClipViewer({ clips, label, theme });
  if (!clips.length) return null;
  return (
    <>
      <Slideshow clips={clips} label={label} onExpand={(c) => open(clips, clips.indexOf(c))} />
      {tabs && <Library clips={clips} tabs={tabs} label={label} onOpen={open} />}
      {viewer}
    </>
  );
}

function Library({ clips, tabs, label, onOpen }: {
  clips: Clip[]; tabs: { group: string; label: string }[]; label: string; onOpen: (list: Clip[], i: number) => void;
}) {
  const [f, setF] = useState("all");
  const list = f === "all" ? clips : clips.filter((c) => c.group === f);

  return (
    <div className="clib">
      <div className="arch-bar">
        <h3 className="clib-head">The library</h3>
        <div role="tablist" aria-label={`Filter ${label} clips`} className="arch-tabs clib-tabs">
          {[{ group: "all", label: "All clips" }, ...tabs].map((t) => (
            <button
              key={t.group}
              type="button"
              role="tab"
              aria-selected={f === t.group}
              className={`arch-tab mag${f === t.group ? " on" : ""}`}
              onClick={() => setF(t.group)}
            >
              {t.label}<span> {t.group === "all" ? clips.length : clips.filter((c) => c.group === t.group).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="clib-wall">
        {list.map((c, n) => <ClipTile key={c.id} clip={c} sub={c.set} onOpen={() => onOpen(list, n)} />)}
      </div>
    </div>
  );
}

/**
 * Links to /?clip=<id> from when the whole VFX library was on the homepage:
 * any clip the homepage no longer shows is opened on /vfx instead.
 */
export function OldClipLinks({ here }: { here: string[] }) {
  const router = useRouter();
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("clip");
    if (id && !here.includes(id)) router.replace(`/vfx?clip=${encodeURIComponent(id)}`);
  }, [here, router]);
  return null;
}
