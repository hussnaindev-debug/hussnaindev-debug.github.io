"""Turn a folder of effect recordings into the web media of the VFX library.

    python scripts/build_vfx_clips.py <videos_dir> [--only id,id] [--skip id,id] [--sheet out_dir]

Input:  NNN_EffectName.mp4, one effect each (the name must match a title in src/data/vfx.ts).
        Optional timings.txt beside them, "file windup total" per line, used to find the hit.
Output: public/media/vfx/<id>/clip.mp4, thumb.mp4, poster.webp, small.webp (480 px tile copy) and src/data/vfx-durations.json.

Per effect: empty head and tail are trimmed, the poster is the frame where the effect covers most
of the picture, the thumb is a short loop around it. POSTER overrides the time (seconds in clip.mp4).
"""
import argparse, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "media", "vfx")
LENGTHS = os.path.join(ROOT, "src", "data", "vfx-durations.json")
POSTER = {   # moments that show the object, not only the blast
    "hell-gate": 2.7, "magma-wyrm": 1.35, "leviathan": 1.85, "tsunami": 1.95, "kraken-slam": 1.95,
    "petal-cyclone": 1.95, "judgement-scales": 2.45, "star-shatter": 1.95, "tesla-cage": 1.25, "laser-grid": 1.65,
    "soul-well": 2.15, "chain-cataclysm": 1.95, "halo-vice": 1.75, "sand-tomb": 2.55, "titan-slam": 1.45,
    "monolith-ring": 2.0, "blood-chalice": 2.25, "skull-blast": 1.95, "sandglass": 2.2, "canyon-cleave": 1.43,
    "anchor-drop": 1.7, "coffin-rise": 2.33, "event-horizon": 1.35, "void-lance": 1.4,
}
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


def small(folder):
    im = Image.open(os.path.join(folder, "poster.webp")).convert("RGB")
    im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS).save(os.path.join(folder, "small.webp"), quality=72, method=6)


def build(job):
    ident, path, windup = job
    c = coverage(path)
    on = np.flatnonzero(c > 0.004)
    a, b = (max(0, on[0] / FPS - 0.2), min(len(c), on[-1] + 1) / FPS + 0.3) if len(on) else (0, len(c) / FPS)
    d = b - a
    lo = int((windup if windup else a) * FPS)
    peak = (lo + int(np.argmax(c[lo:]))) / FPS - a if lo < len(c) else d / 2
    peak = POSTER.get(ident, peak)
    o = os.path.join(OUT, ident); os.makedirs(o, exist_ok=True)
    clip = os.path.join(o, "clip.mp4")
    x264 = ["-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
    run("-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", path, "-vf", CROP + ",fps=60", *x264, "-crf", 27, "-preset", "medium", clip)
    t0 = max(0, min(peak - 1.0, d - 3.0))
    run("-ss", f"{t0:.3f}", "-t", 3, "-i", clip, "-vf", "scale=480:-2,fps=30", *x264, "-crf", 29, "-preset", "slow", os.path.join(o, "thumb.mp4"))
    run("-ss", f"{peak:.3f}", "-i", clip, "-frames:v", 1, "-vf", "scale=960:-2", "-c:v", "libwebp", "-quality", 78, os.path.join(o, "poster.webp"))
    small(o)
    real = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clip], capture_output=True, text=True).stdout)
    return ident, round(real, 1), round(peak, 1), [os.path.getsize(os.path.join(o, n)) for n in ("clip.mp4", "thumb.mp4", "poster.webp")]


def sheets(where, order):
    os.makedirs(where, exist_ok=True)
    for n in range(0, len(order), 20):
        im = Image.new("RGB", (4 * 480, 5 * 270))
        for k, i in enumerate(order[n:n + 20]):
            im.paste(Image.open(os.path.join(OUT, i, "poster.webp")).convert("RGB").resize((480, 270)), (k % 4 * 480, k // 4 * 270))
        im.save(os.path.join(where, f"posters_{n // 20}.jpg"), quality=85)


if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("videos"); p.add_argument("--only", default=""); p.add_argument("--skip", default=""); p.add_argument("--sheet")
    q = p.parse_args()
    rows = re.findall(r"^([a-z-]+) \| ([^|]+) \|", open(os.path.join(ROOT, "src", "data", "vfx.ts"), encoding="utf-8").read(), re.M)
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
    if unknown: sys.exit(f"no title in vfx.ts for: {unknown}")
    lengths = json.load(open(LENGTHS)) if only and os.path.exists(LENGTHS) else {}
    total = [0, 0, 0]
    with ThreadPoolExecutor(2) as ex:
        for ident, d, peak, size in ex.map(build, jobs):
            lengths[ident] = d; total = [x + y for x, y in zip(total, size)]
            print(f"{ident:22} {d:5.1f}s poster {peak:4.1f}s  {size[0] >> 10:5} {size[1] >> 10:4} {size[2] >> 10:4} KB", flush=True)
    order = [i for _, i in ids.items() if i in lengths]
    json.dump({i: lengths[i] for i in order}, open(LENGTHS, "w"), indent=0)
    print(f"{len(jobs)} effects, clips {total[0] / 1e6:.1f} MB, thumbs {total[1] / 1e6:.1f} MB, posters {total[2] / 1e6:.1f} MB; not built: {[i for i in ids.values() if i not in lengths]}")
    if q.sheet: sheets(q.sheet, order)
