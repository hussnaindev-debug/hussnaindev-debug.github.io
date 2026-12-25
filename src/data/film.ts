/** The cutscene in the homepage film section. Media: scripts/build_film.py. */
const m = "/media/film";

export const film = {
  id: "the-dummy-remembers",
  title: "The Dummy Remembers",
  length: "1:32",
  src: `${m}/film.mp4`,
  srcSmall: `${m}/film-small.mp4`,
  preview: `${m}/preview.mp4`,
  previewSmall: `${m}/preview-small.mp4`,
  cover: `${m}/cover.webp`,
  coverSet: `${m}/cover-800.webp 800w, ${m}/cover.webp 1280w`,
  /** `at` = seconds; the file has a keyframe on each, so jumping there is instant */
  acts: [
    { at: 0, title: "Sunset" },
    { at: 11, title: "It remembers" },
    { at: 20, title: "First blood" },
    { at: 33, title: "Speed" },
    { at: 43.4, title: "Violet against fire" },
    { at: 55.8, title: "Two worlds" },
    { at: 68.8, title: "The last punch" },
    { at: 80.2, title: "Dawn" },
  ].map((a, i) => ({ ...a, still: `${m}/act-${i + 1}.webp` })),
  /** uploaders of the toolbox animation clips in the film, source: Animation_Sources.docx of the ability pack */
  toolboxCredits: [
    "XxAbraham_GhostxX", "Failure_done", "Kercerus", "MoobeXP", "ilikecaramelldansen3",
    "Nezuko_Full", "Wesszsss", "toguroomusk", "Rith3333", "DeniDeveloper",
  ],
};

export type Film = typeof film;
