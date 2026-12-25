"""Turn the finished cutscene into the web media of the homepage film section.

    python scripts/build_film.py <film.mp4> [--stills]

Output: public/media/film/ film.mp4 (720p), film-small.mp4 (480p, phones), preview.mp4 + preview-small.mp4
        (silent loop on the cover), cover.webp + cover-800.webp, act-1.webp to act-8.webp (chapter buttons).
--stills leaves the two film files alone.

The film was recorded in Studio at 1232x694 and scaled up, so 720p loses nothing.
Studio's recorder writes BT.601 colours without saying so. Browsers read an unlabelled video as BT.709 and
shift the reds, so everything is converted to BT.709 and labelled here.
"""
import os, subprocess, sys

O = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "media", "film")
END = 92.6                                                       # the rest is black
ACTS = [0, 11, 20, 33, 43.4, 55.8, 68.8, 80.2]                   # same as src/data/film.ts; a keyframe on each makes the jump instant
STILLS = [2.2, 16.0, 23.6, 36.7, 50.6, 63.0, 75.2, 85.4]
COVER = 60.2
# preview shots (start, seconds): inside one camera shot each, none with a hard flash, nothing from the ending
PREVIEW = [(1.0, 1.6), (15.75, .78), (23.45, 1.1), (35.4, 1.4), (40.42, .55), (47.4, 1.1), (50.05, 1.0), (59.9, 1.6), (74.1, 1.5)]

BT709 = ":flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv"
X264 = ["-an", "-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-threads", "4",
        "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1"]


def run(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)


def out(name):
    return os.path.join(O, name)


def main():
    src = sys.argv[1]
    os.makedirs(O, exist_ok=True)
    if "--stills" not in sys.argv:
        keys = ["-g", 120, "-force_key_frames", ",".join(map(str, ACTS))]
        run("-i", src, "-t", END, "-filter_complex", f"[0:v]scale=1280:720{BT709},split[a][b];[b]scale=854:480:flags=lanczos[c]",
            "-map", "[a]", *X264, *keys, "-crf", 26, out("film.mp4"), "-map", "[c]", *X264, *keys, "-crf", 28, out("film-small.mp4"))
    args, chain = [], ""
    for n, (start, length) in enumerate(PREVIEW):
        args += ["-ss", start, "-t", length, "-i", src]
        chain += f"[{n}:v]fps=30,scale=1152:648{BT709},setpts=PTS-STARTPTS[v{n}];"
    chain += "".join(f"[v{n}]" for n in range(len(PREVIEW))) + f"concat=n={len(PREVIEW)}:v=1,split[a][b];[b]scale=640:360:flags=lanczos[c]"
    run(*args, "-filter_complex", chain, "-map", "[a]", *X264, "-crf", 29, out("preview.mp4"), "-map", "[c]", *X264, "-crf", 30, out("preview-small.mp4"))
    for name, t, w, q in [("cover", COVER, 1280, 82), ("cover-800", COVER, 800, 78)] + [(f"act-{n + 1}", t, 360, 74) for n, t in enumerate(STILLS)]:
        run("-ss", t, "-i", src, "-frames:v", 1, "-vf", f"scale={w}:-2:flags=lanczos", "-c:v", "libwebp", "-quality", q, out(name + ".webp"))
    for n in sorted(os.listdir(O)):
        print(n, os.path.getsize(out(n)) >> 10, "KB")


main()
