/** The films in the homepage cutscene section, first one on top. Media: scripts/build_film.py. */
const media = (m: string, acts: { at: number; title: string }[]) => ({
  src: `${m}/film.mp4`,
  srcSmall: `${m}/film-small.mp4`,
  preview: `${m}/preview.mp4`,
  previewSmall: `${m}/preview-small.mp4`,
  cover: `${m}/cover.webp`,
  coverSet: `${m}/cover-800.webp 800w, ${m}/cover.webp 1280w`,
  /** `at` = seconds; the file has a keyframe on each, so jumping there is instant */
  acts: acts.map((a, i) => ({ ...a, still: `${m}/act-${i + 1}.webp` })),
});

export const lastLamp = {
  id: "the-last-lamp",
  title: "The Last Lamp",
  facts: ["Client work", "98 seconds", "With sound"],
  length: "1:38",
  sound: true,
  ...media("/media/film/last-lamp", [
    { at: 0, title: "The Solace" },
    { at: 15.8, title: "30 years later" },
    { at: 30.4, title: "That bell" },
    { at: 41, title: "In the sea" },
    { at: 60.2, title: "The rope" },
    { at: 70.8, title: "The last lantern" },
    { at: 74.4, title: "Two shadows" },
    { at: 85.2, title: "Face to face" }, // the ending after it has no button on purpose
  ]),
};

export const dummyRemembers = {
  id: "the-dummy-remembers",
  title: "The Dummy Remembers",
  facts: ["92 seconds", "8 acts", "53 camera shots"],
  length: "1:32",
  sound: false,
  ...media("/media/film", [
    { at: 0, title: "Sunset" },
    { at: 11, title: "It remembers" },
    { at: 20, title: "First blood" },
    { at: 33, title: "Speed" },
    { at: 43.4, title: "Violet against fire" },
    { at: 55.8, title: "Two worlds" },
    { at: 68.8, title: "The last punch" },
    { at: 80.2, title: "Dawn" },
  ]),
  /** uploaders of the toolbox animation clips in the film, source: Animation_Sources.docx of the ability pack */
  toolboxCredits: [
    "XxAbraham_GhostxX", "Failure_done", "Kercerus", "MoobeXP", "ilikecaramelldansen3",
    "Nezuko_Full", "Wesszsss", "toguroomusk", "Rith3333", "DeniDeveloper",
  ],
};

export type Film = typeof lastLamp;
