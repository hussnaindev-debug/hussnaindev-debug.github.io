import type { Clip } from "@/data/clips";
import { ABILITY_TYPES, abilityClips } from "@/data/abilities";
import { FAMILIES, vfxClips, type Family } from "@/data/vfx";

/** The /vfx page: two collections, each split into categories. */
export interface Collection {
  id: string;
  title: string;
  blurb: string;
  credit?: string;
  groups: (Family & { clips: Clip[] })[];
}

const grouped = (families: Family[], clips: Clip[]) =>
  families
    .map((f) => ({ ...f, clips: clips.filter((c) => c.group === f.id) }))
    .filter((f) => f.clips.length > 0);

export const COLLECTIONS: Collection[] = [
  {
    id: "abilities",
    title: "Anime abilities",
    blurb: "Full moves on a character: wind-up, release, impact and aftermath, with camera cuts and impact frames.",
    credit: "The body animations are free Roblox toolbox clips by other creators. The effects, models and camera work around them are mine.",
    groups: grouped(ABILITY_TYPES, abilityClips),
  },
  {
    id: "effects",
    title: "Elemental effects",
    blurb: "Ten elements with ten effects each: ultimates, impacts, beams, slashes, area effects and auras.",
    groups: grouped(FAMILIES, vfxClips),
  },
].filter((c) => c.groups.length > 0);

export const libraryClips: Clip[] = COLLECTIONS.flatMap((c) => c.groups.flatMap((g) => g.clips));

/** Homepage slideshow: the two collections taking turns. */
const FEATURED = [
  "hollow-violet", "frozen-cathedral", "ice-dragon", "fallen-star", "boundless-void",
  "world-tree", "flame-tiger", "eclipse", "hundred-palms", "maelstrom",
];
export const vfxFeatured: Clip[] = FEATURED.flatMap((id) => libraryClips.filter((c) => c.id === id));
