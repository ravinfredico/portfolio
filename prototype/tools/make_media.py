"""Turn raw project captures into card media: 1280x800 WebP stills and one MP4 loop.

Usage: python3 make_media.py <captures-dir> <agent-orchestra-demo.mp4>
Captures come from scripts/capture_projects.js. Output: prototype/media/.
"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

CAPS, DEMO = Path(sys.argv[1]), Path(sys.argv[2])
OUT = Path(__file__).resolve().parents[1] / "media"
OUT.mkdir(exist_ok=True)
W, H = 1280, 800
PANEL = (13, 17, 14)          # --surface


def fit(img, box=None):
    """Crop to 16:10 (optionally from a box first) and resize to 1280x800."""
    if box:
        img = img.crop(box)
    w, h = img.size
    if w / h > W / H:
        nw = int(h * W / H); img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * H / W); img = img.crop((0, 0, w, nh))
    return img.resize((W, H), Image.LANCZOS)


def phone(img):
    """A phone-sized capture centred on a dark panel with rounded corners."""
    canvas = Image.new("RGB", (W, H), PANEL)
    ph = img.copy(); ph.thumbnail((10000, H - 80), Image.LANCZOS)
    mask = Image.new("L", ph.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *ph.size), radius=36, fill=255)
    canvas.paste(ph, ((W - ph.width) // 2, 40), mask)
    return canvas


def save(img, slug):
    img.convert("RGB").save(OUT / f"{slug}.webp", "WEBP", quality=80, method=6)
    print(slug, (OUT / f"{slug}.webp").stat().st_size // 1024, "KB")


open_ = lambda n: Image.open(CAPS / f"{n}.png")
save(fit(open_("komando")), "komando-45-web")
save(fit(open_("jklkredit")), "jklkredit")
save(fit(open_("scribe")), "scribe-and-critic")
save(fit(open_("ihsg")), "ihsg-smart-system")
save(fit(open_("tedd")), "tedd")
save(fit(open_("kasatria"), (220, 60, 1000, 720)), "kasatria")
save(phone(open_("signify")), "signify")

# Agent Orchestra: real demo-mode footage (the orchestrator planning and hiring agents)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "22", "-t", "12", "-i", str(DEMO), "-an",
                "-vf", f"scale={W}:-2,fps=24", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28",
                "-movflags", "+faststart", str(OUT / "agent-orchestra.mp4")], check=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "25", "-i", str(DEMO), "-frames:v", "1",
                "-vf", f"scale={W}:-2", str(OUT / "agent-orchestra-poster.png")], check=True)
save(Image.open(OUT / "agent-orchestra-poster.png"), "agent-orchestra")
(OUT / "agent-orchestra-poster.png").unlink()
print("agent-orchestra.mp4", (OUT / "agent-orchestra.mp4").stat().st_size // 1024, "KB")
