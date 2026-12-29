"""Turn a finished cutscene into the web media of the homepage cutscene section.

    python scripts/build_film.py <dummy|lamp> <film.mp4> [--stills]

Output: public/media/film/ (dummy) or public/media/film/last-lamp/ (lamp): film.mp4, film-small.mp4 (phones),
        preview.mp4 + preview-small.mp4 (silent loop on the cover), cover.webp + cover-800.webp, act-1.webp to act-8.webp.
--stills leaves the two film files alone.

dummy: recorded in Studio at 1232x694 and scaled up, so 720p loses nothing. Studio's recorder writes BT.601 colours
without saying so. Browsers read an unlabelled video as BT.709 and shift the reds, so it is converted to BT.709 here.
lamp:  true 1080p, 60 pictures a second, with sound, already BT.709: no colour conversion.
"""
import os, subprocess, sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "media", "film")
# acts: same as src/data/film.ts, a keyframe on each makes the jump instant
# preview (start, seconds): inside one camera shot each, none with a hard flash, nothing from the ending
FILMS = {
    "dummy": dict(
        dir="", end=92.6, size="1280:720", small="854:480", small_fps="", crf=(26, 28), matrix="bt601", sound=False, extra=[],
        acts=[0, 11, 20, 33, 43.4, 55.8, 68.8, 80.2], stills=[2.2, 16.0, 23.6, 36.7, 50.6, 63.0, 75.2, 85.4], cover=60.2,
        preview=[(1.0, 1.6), (15.75, .78), (23.45, 1.1), (35.4, 1.4), (40.42, .55), (47.4, 1.1), (50.05, 1.0), (59.9, 1.6), (74.1, 1.5)]),
    "lamp": dict(
        dir="last-lamp", end=98.6, size="1920:1080", small="960:540", small_fps="fps=30,", crf=(25, 25), matrix="bt709", sound=True,
        extra=["-aq-mode", 3, "-maxrate", "7M", "-bufsize", "14M"],  # dark film: more bits for the fog
        acts=[0, 15.8, 30.4, 41, 60.2, 70.8, 74.4, 85.2], stills=[3.0, 19.8, 32.4, 43.0, 61.0, 71.6, 78.6, 85.8], cover=42.0,
        preview=[(1.4, 1.6), (4.8, 1.1), (19.2, 1.4), (27.3, 1.4), (41.4, 2.0), (45.7, 1.4), (55.5, 1.4), (60.6, 1.3), (77.9, 1.7)]),
}
FILM = FILMS[sys.argv[1]]
O = os.path.join(ROOT, FILM["dir"])

BT709 = f":flags=lanczos:in_color_matrix={FILM['matrix']}:out_color_matrix=bt709:in_range=tv:out_range=tv"
X264 = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-threads", "4", *FILM["extra"],
        "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1"]


def run(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)


def out(name):
    return os.path.join(O, name)


def main():
    src = sys.argv[2]
    os.makedirs(O, exist_ok=True)
    if "--stills" not in sys.argv:
        keys = ["-g", 120, "-force_key_frames", ",".join(map(str, FILM["acts"]))]
        sound = (lambda k: ["-map", "0:a", "-c:a", "aac", "-b:a", k]) if FILM["sound"] else (lambda k: ["-an"])
        big, small = FILM["crf"]
        run("-i", src, "-t", FILM["end"], "-filter_complex", f"[0:v]scale={FILM['size']}{BT709},split[a][b];[b]{FILM['small_fps']}scale={FILM['small']}:flags=lanczos[c]",
            "-map", "[a]", *sound("192k"), *X264, *keys, "-crf", big, out("film.mp4"),
            "-map", "[c]", *sound("128k"), *X264, *keys, "-crf", small, out("film-small.mp4"))
    args, chain = [], ""
    for n, (start, length) in enumerate(FILM["preview"]):
        args += ["-ss", start, "-t", length, "-i", src]
        chain += f"[{n}:v]fps=30,scale=1152:648{BT709},setpts=PTS-STARTPTS[v{n}];"
    chain += "".join(f"[v{n}]" for n in range(len(FILM["preview"]))) + f"concat=n={len(FILM['preview'])}:v=1,split[a][b];[b]scale=640:360:flags=lanczos[c]"
    run(*args, "-filter_complex", chain, "-map", "[a]", "-an", *X264, "-crf", 29, out("preview.mp4"), "-map", "[c]", "-an", *X264, "-crf", 30, out("preview-small.mp4"))
    for name, t, w, q in [("cover", FILM["cover"], 1280, 82), ("cover-800", FILM["cover"], 800, 78)] + [(f"act-{n + 1}", t, 360, 74) for n, t in enumerate(FILM["stills"])]:
        run("-ss", t, "-i", src, "-frames:v", 1, "-vf", f"scale={w}:-2:flags=lanczos", "-c:v", "libwebp", "-quality", q, out(name + ".webp"))
    for n in sorted(os.listdir(O)):
        if os.path.isfile(out(n)):
            print(n, os.path.getsize(out(n)) >> 10, "KB")


main()
