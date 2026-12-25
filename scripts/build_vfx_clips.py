"""Turn a folder of effect recordings into the web media of the VFX page.

    python scripts/build_vfx_clips.py <videos_dir> [--set effects|abilities] [--only id,id] [--skip id,id] [--sheet out_dir]
    python scripts/build_vfx_clips.py --reel

Input:  NN_EffectName.mp4, one each. The name must match a title in the set's data file.
        Optional timings.txt beside them, "file hit total" per line.
Output: public/media/<folder>/<id>/clip.mp4, thumb.mp4, poster.webp, small.webp (480 px tile copy)
        and the set's durations file, which only ever gains or updates entries.
--reel cuts the montage at the top of the page from finished clips (public/media/vfx-reel).

effects:   fixed camera, so an empty head and tail are trimmed and the poster is the frame the effect covers most.
abilities: recordings are already cut and the camera moves, so nothing is trimmed and every poster is picked by hand.
POSTER overrides the poster time (seconds in clip.mp4); the thumb is a 3 s loop around it.
"""
import argparse, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, "public", "media")
DATA = os.path.join(ROOT, "src", "data")
#             media folder  titles         durations                 crf  preset    trim
SETS = {
    "effects":   ("vfx",       "vfx.ts",       "vfx-durations.json",     27, "medium", True),
    "abilities": ("abilities", "abilities.ts", "ability-durations.json", 28, "slow",   False),
}
OUT = LENGTHS = None
# Studio's recorder writes BT.601 colours without saying so; unlabelled, browsers read them as BT.709 and shift the reds
BT601 = ["-bsf:v", "h264_metadata=matrix_coefficients=6"]
CRF, PRESET, TRIM = 27, "medium", True
POSTER = {   # moments that show the object, not only the blast
    "hell-gate": 2.7, "magma-wyrm": 1.35, "leviathan": 1.85, "tsunami": 1.95, "kraken-slam": 1.95,
    "petal-cyclone": 1.95, "judgement-scales": 2.45, "star-shatter": 1.95, "tesla-cage": 1.25, "laser-grid": 1.65,
    "soul-well": 2.15, "chain-cataclysm": 1.95, "halo-vice": 1.75, "sand-tomb": 2.55, "titan-slam": 1.45,
    "monolith-ring": 2.0, "blood-chalice": 2.25, "skull-blast": 1.95, "sandglass": 2.2, "canyon-cleave": 1.43,
    "anchor-drop": 1.7, "coffin-rise": 2.33, "event-horizon": 1.35, "void-lance": 1.4,
    # abilities
    "hairline-cut": 1.90, "web-of-cuts": 1.77, "furnace-arrow": 2.25, "shrine-of-malice": 3.62, "azure-pull": 1.58,
    "scarlet-repulse": 1.87, "hollow-violet": 2.42, "boundless-void": 3.30, "black-spark": 1.00, "swap-clap": 1.15,
    "blood-lance": 1.62, "shadow-hounds": 1.15, "spiral-orb": 2.07, "thunder-blade": 2.05, "wind-saw": 2.03,
    "dragon-fireball": 2.57, "almighty-push": 1.75, "titan-guardian": 1.53, "wave-cannon": 1.42, "spirit-sphere": 3.60,
    "drill-beam": 1.85, "golden-awakening": 4.05, "psychic-meteor": 3.85, "rubber-gatling": 1.82, "blazing-fist": 1.23,
    "cloud-giant": 3.15, "cyclone-blades": 2.22, "blazing-leg": 1.42, "quake-punch": 1.40, "water-wheel": 1.55,
    "thunderclap-flash": 1.57, "flame-tiger": 1.87, "compass-needle": 2.60, "moon-crescents": 1.95, "black-crescent": 1.45,
    "petal-storm": 2.23, "ice-dragon": 1.65, "black-coffin": 3.40, "serious-punch": 4.95, "stream-fist": 1.70,
    "spirit-barrage": 1.80, "time-stop": 5.00, "air-smash": 1.50, "blast-howitzer": 2.30, "frost-and-flame": 2.36,
    "godspeed": 1.85, "rock-fist": 1.78, "shadow-army": 1.85, "blade-vault": 1.65, "hundred-palms": 2.50,
}
# montage at the top of the page: id, start, length (seconds in clip.mp4)
REEL = [
    ("hollow-violet", 2.30, 1.2), ("fallen-star", 0.85, 1.1), ("ice-dragon", 1.20, 1.2), ("blade-vault", 1.30, 1.1),
    ("frozen-cathedral", None, 1.0), ("flame-tiger", 1.15, 1.1), ("water-wheel", 1.15, 0.9), ("eclipse", None, 1.0),
    ("hundred-palms", 1.90, 1.2), ("maelstrom", None, 1.0), ("spirit-sphere", 2.95, 1.35), ("shadow-army", 1.55, 1.0),
]
LOW = getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0)
FPS, W, H = 10, 160, 90
CROP = "scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720"

key = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def run(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True, creationflags=LOW)


def coverage(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True, creationflags=LOW).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16)
    empty = np.median(np.concatenate([f[:2], f[-2:]]), axis=0)      # before and after the effect
    return (np.abs(f - empty).max(axis=3) > 28).mean(axis=(1, 2))


def seconds(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout)


def reel():
    """13 s montage, 2.35:1 so the title has room; a smaller copy for phones; poster and link-preview picture."""
    o = os.path.join(MEDIA, "vfx-reel"); os.makedirs(o, exist_ok=True)
    args, chain = [], ""
    for n, (ident, start, length) in enumerate(REEL):
        f = next(p for d in ("abilities", "vfx") if os.path.exists(p := os.path.join(MEDIA, d, ident, "clip.mp4")))
        start = max(0, POSTER.get(ident, seconds(f) * .45) - length / 2) if start is None else start
        args += ["-ss", f"{start:.3f}", "-t", f"{length:.3f}", "-i", f]
        chain += f"[{n}:v]fps=30,setpts=PTS-STARTPTS[v{n}];"
    chain += "".join(f"[v{n}]" for n in range(len(REEL))) + f"concat=n={len(REEL)}:v=1[all];[all]crop=1280:624,split[a][b];[b]scale=720:-2[s]"
    x264 = ["-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", *BT601, "-movflags", "+faststart"]
    run(*args, "-filter_complex", chain, "-map", "[a]", *x264, "-crf", 34, os.path.join(o, "reel.mp4"), "-map", "[s]", *x264, "-crf", 33, os.path.join(o, "reel-small.mp4"))
    run("-i", os.path.join(o, "reel.mp4"), "-frames:v", 1, "-c:v", "libwebp", "-quality", 80, os.path.join(o, "poster.webp"))
    Image.open(os.path.join(MEDIA, "abilities", "hollow-violet", "poster.webp")).convert("RGB").resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(os.path.join(o, "share.jpg"), quality=86)
    for n in os.listdir(o): print(n, os.path.getsize(os.path.join(o, n)) >> 10, "KB")


def small(folder):
    im = Image.open(os.path.join(folder, "poster.webp")).convert("RGB")
    im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS).save(os.path.join(folder, "small.webp"), quality=72, method=6)


def build(job):
    ident, path, windup = job
    if TRIM:
        c = coverage(path)
        on = np.flatnonzero(c > 0.004)
        a, b = (max(0, on[0] / FPS - 0.2), min(len(c), on[-1] + 1) / FPS + 0.3) if len(on) else (0, len(c) / FPS)
        d = b - a
        lo = int((windup if windup else a) * FPS)
        peak = (lo + int(np.argmax(c[lo:]))) / FPS - a if lo < len(c) else d / 2
        peak = POSTER.get(ident, peak)
    else:
        a, d, peak = 0, seconds(path), POSTER[ident]
    o = os.path.join(OUT, ident); os.makedirs(o, exist_ok=True)
    clip = os.path.join(o, "clip.mp4")
    x264 = ["-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", *BT601, "-movflags", "+faststart"]
    run("-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", path, "-vf", CROP + ",fps=60", *x264, "-crf", CRF, "-preset", PRESET, clip)
    t0 = max(0, min(peak - 1.0, d - 3.0))
    run("-ss", f"{t0:.3f}", "-t", 3, "-i", clip, "-vf", "scale=480:-2,fps=30", *x264, "-crf", 29, "-preset", "slow", os.path.join(o, "thumb.mp4"))
    run("-ss", f"{peak:.3f}", "-i", clip, "-frames:v", 1, "-vf", "scale=960:-2", "-c:v", "libwebp", "-quality", 78, os.path.join(o, "poster.webp"))
    small(o)
    return ident, round(seconds(clip), 1), round(peak, 1), [os.path.getsize(os.path.join(o, n)) for n in ("clip.mp4", "thumb.mp4", "poster.webp")]


def sheets(where, order):
    os.makedirs(where, exist_ok=True)
    for n in range(0, len(order), 20):
        im = Image.new("RGB", (4 * 480, 5 * 270))
        for k, i in enumerate(order[n:n + 20]):
            im.paste(Image.open(os.path.join(OUT, i, "poster.webp")).convert("RGB").resize((480, 270)), (k % 4 * 480, k // 4 * 270))
        im.save(os.path.join(where, f"posters_{n // 20}.jpg"), quality=85)


if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("videos", nargs="?"); p.add_argument("--set", choices=SETS, default="effects"); p.add_argument("--reel", action="store_true"); p.add_argument("--only", default=""); p.add_argument("--skip", default=""); p.add_argument("--sheet")
    q = p.parse_args()
    if q.reel: reel(); sys.exit()
    folder, titles, lengths_file, CRF, PRESET, TRIM = SETS[q.set]
    OUT, LENGTHS = os.path.join(MEDIA, folder), os.path.join(DATA, lengths_file)
    rows = re.findall(r"^([a-z-]+) \| ([^|]+) \|", open(os.path.join(DATA, titles), encoding="utf-8").read(), re.M)
    ids = {key(t): i for i, t in rows}
    only, skip = set(filter(None, q.only.split(","))), set(filter(None, q.skip.split(",")))
    wind, tf = {}, os.path.join(q.videos, "timings.txt")
    if os.path.exists(tf):
        for l in open(tf, encoding="utf-8"):
            m = re.match(r"(?:\d+_)?(\w+?)(?:\.mp4)?[\s,]+([\d.]+)", l)
            if m: wind[key(m[1])] = float(m[2])
    jobs, unknown = [], []
    for f in sorted(os.listdir(q.videos)):
        m = re.match(r"\d+_(.+)\.mp4$", f)
        if not m: continue
        k = key(m[1])
        if k not in ids: unknown.append(f); continue
        if ids[k] in skip or (only and ids[k] not in only): continue
        jobs.append((ids[k], os.path.join(q.videos, f), wind.get(k)))
    if unknown: sys.exit(f"no title in {titles} for: {unknown}")
    lengths = json.load(open(LENGTHS)) if os.path.exists(LENGTHS) else {}
    total = [0, 0, 0]
    with ThreadPoolExecutor(2) as ex:
        for ident, d, peak, size in ex.map(build, jobs):
            lengths[ident] = d; total = [x + y for x, y in zip(total, size)]
            print(f"{ident:22} {d:5.1f}s poster {peak:4.1f}s  {size[0] >> 10:5} {size[1] >> 10:4} {size[2] >> 10:4} KB", flush=True)
    order = [i for _, i in ids.items() if i in lengths]
    json.dump({i: lengths[i] for i in order}, open(LENGTHS, "w"), indent=0)
    print(f"{len(jobs)} effects, clips {total[0] / 1e6:.1f} MB, thumbs {total[1] / 1e6:.1f} MB, posters {total[2] / 1e6:.1f} MB; not built: {[i for i in ids.values() if i not in lengths]}")
    if q.sheet: sheets(q.sheet, order)
