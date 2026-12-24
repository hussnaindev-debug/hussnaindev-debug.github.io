import type { Metadata } from "next";
import { Mail } from "lucide-react";
import VideoThumb from "@/components/VideoThumb";
import VfxLibrary from "@/components/VfxLibrary";
import { COLLECTIONS, libraryClips } from "@/data/vfx-library";
import "./vfx.css";

const MAIL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=hussnain.devcodes@gmail.com&su=Roblox%20VFX%20work";

const count = (id: string) => COLLECTIONS.find((c) => c.id === id)?.groups.reduce((n, g) => n + g.clips.length, 0) ?? 0;

const title = "Roblox VFX Library · Hussnain Sajjad";
const description = `${libraryClips.length} Roblox VFX by Hussnain Sajjad: ${count("abilities")} anime abilities and ${count("effects")} elemental effects, sorted by category. Built in Roblox Studio with models from Blender.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/vfx", type: "website", images: [{ url: "/media/vfx-reel/share.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/media/vfx-reel/share.jpg"] },
};

export default function VfxPage() {
  return (
    <main id="main" className="vpage">
      <section className="vhero">
        <div className="vhero-media">
          <VideoThumb src="/media/vfx-reel/reel.mp4" srcSmall="/media/vfx-reel/reel-small.mp4" poster="/media/vfx-reel/poster.webp" alt="" mode="view" priority />
        </div>
        <div className="vwrap vhero-copy">
          <span className="hud-label">{"// VFX library"}</span>
          <h1>Roblox <span className="neon-mag">VFX</span></h1>
          <p>
            {libraryClips.length} effects, built in Roblox Studio with models from Blender.
            Jump to a category, or search for the kind of move you need.
          </p>
          <div className="vhero-jump">
            {COLLECTIONS.map((c) => (
              <a key={c.id} href={`#${c.id}`} data-cursor="VIEW">
                <strong>{count(c.id)}</strong><span>{c.title}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="vwrap">
        <VfxLibrary>
          <section className="vend">
            <h2>Need effects for your game?</h2>
            <p>Send me the move, the style and a reference if you have one.</p>
            <a className="btn btn-primary" href={MAIL} target="_blank" rel="noopener" data-cursor="EMAIL"><Mail size={18} /> Email me</a>
          </section>
        </VfxLibrary>
      </div>
    </main>
  );
}
