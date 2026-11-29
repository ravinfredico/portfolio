"""Build the prototype: prototype/dist/index.html + assets/ (scripts, fonts) + media/ + case pages.

Load order is tuned for a fast first paint:
- CSS is inlined (small, needed for the first paint).
- Fonts are separate woff2 files (one per family; the variable fonts cover every weight), preloaded.
- gsap + ScrollTrigger + Lenis -> assets/motion.<hash>.js, our scripts -> assets/app.<hash>.js, both `defer`.
- three.js (600 KB) is not in the page at all: particles.js loads it after the page is up, and only
  when the WebGL path runs (not under reduced motion or without WebGL).
Usage: python3 prototype/build.py
"""
import base64, hashlib, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC, DIST = ROOT / "src", ROOT / "dist"


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


FONT_FILES = {}   # family -> (file name, bytes); filled by font_faces()


def font_faces():
    """One file per family: the variable fonts ship the same file for several weights, so merge them into a range."""
    css = (ROOT / "assets/fonts/fonts.css").read_text()
    faces = {}
    for block in re.findall(r"@font-face \{.*?\}", css, re.S):
        fam = re.search(r"font-family: '([^']+)'", block).group(1)
        wt = int(re.search(r"font-weight: (\d+)", block).group(1))
        url = re.search(r"url\(([^)]+)\)", block).group(1)
        rng = re.search(r"unicode-range: ([^;]+);", block)
        data = (ROOT / "assets/fonts" / Path(url).name).read_bytes()
        faces.setdefault((fam, data), {"wts": [], "range": rng.group(1) if rng else None})["wts"].append(wt)
    for (fam, data) in faces:
        FONT_FILES[fam] = (fam.replace(" ", "") + ".woff2", data)
    return faces


def font_css(prefix):
    out = []
    for (fam, data), f in font_faces().items():
        wts = f["wts"]
        rng = f"{min(wts)} {max(wts)}" if len(wts) > 1 else str(wts[0])
        ur = f";unicode-range:{f['range']}" if f["range"] else ""
        out.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;"
                   "src:url(%sassets/fonts/%s) format('woff2')%s}" % (fam, rng, prefix, FONT_FILES[fam][0], ur))
    return "\n".join(out)


def preload_fonts(prefix):
    # the hero needs the display face and the body face; mono is only for data further down
    return "".join(f'<link rel="preload" href="{prefix}assets/fonts/{FONT_FILES[f][0]}" as="font" type="font/woff2" crossorigin>'
                   for f in ("Space Grotesk", "Inter") if f in FONT_FILES)


def inline_page(html, base, prefix):
    """Inline the build:inline blocks of one page; paths are relative to `base`, `prefix` leads to dist/."""
    def inline_block(m):
        parts = []
        for tag in re.findall(r"<(?:link|script)[^>]+>", m.group(1)):
            ref = re.search(r'(?:href|src)="([^"]+)"', tag).group(1)
            if ref.endswith("fonts.css"):
                parts.append(preload_fonts(prefix) + f"<style>{font_css(prefix)}</style>")
            elif ref.endswith(".css"):
                parts.append(f"<style>{(base / ref).read_text()}</style>")
            else:
                js = (base / ref).resolve().read_text()
                if ref == "particles.js":
                    js = js.replace("'../assets/portrait.jpg'", "'data:image/jpeg;base64," + b64(ROOT / "assets/portrait.jpg") + "'")
                parts.append("<script>" + js.replace("</script", "<\\/script") + "</script>")
        return "\n".join(parts)

    return re.sub(r"<!-- build:inline -->(.*?)<!-- /build:inline -->", inline_block, html, flags=re.S)


def bundle(html):
    """Replace the build:bundle block with two deferred, cache-busted files in dist/assets/."""
    def repl(m):
        vendor, own = [], []
        for ref in re.findall(r'<script[^>]+src="([^"]+)"', m.group(1)):
            path = (SRC / ref).resolve()
            js = path.read_text()
            if ref == "particles.js":
                js = js.replace("'../assets/portrait.jpg'", "'data:image/jpeg;base64," + b64(ROOT / "assets/portrait.jpg") + "'")
                js = js.replace("'../vendor/three.min.js'", "'assets/three.min.js'")
            (vendor if "/vendor/" in ref else own).append(f"/* {Path(ref).name} */\n" + js)
        tags = []
        for old in [*(DIST / "assets").glob("app.*.js"), *(DIST / "assets").glob("motion.*.js")]:
            old.unlink()                                        # drop the previous hashed builds
        for stem, parts in (("motion", vendor), ("app", own)):
            code = ";\n".join(parts)
            name = f"{stem}.{digest(code.encode())}.js"           # content hash in the name: safe to cache forever
            (DIST / "assets" / name).write_text(code)
            tags.append(f'<script defer src="assets/{name}"></script>')
        return "\n".join(tags)
    return re.sub(r"<!-- build:bundle.*?-->(.*?)<!-- /build:bundle -->", repl, html, flags=re.S)


def digest(data):
    return hashlib.sha1(data).hexdigest()[:8]


def main():
    (DIST / "assets/fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(ROOT / "vendor/three.min.js", DIST / "assets/three.min.js")
    html = inline_page((SRC / "index.html").read_text(), SRC, "")
    html = bundle(html)
    for name, data in FONT_FILES.values():
        (DIST / "assets/fonts" / name).write_bytes(data)
    html = html.replace("../media/", "media/").replace("../assets/private/Ravin_Fredico_CV.pdf", "Ravin_Fredico_CV.pdf")
    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(html)
    shutil.copytree(ROOT / "media", DIST / "media", dirs_exist_ok=True)   # project screenshots and demo loop
    # The CV holds a phone number, so it is never committed: it lives in assets/private/ (gitignored)
    # and is copied to the VPS at deploy. The build includes it only when it is present.
    cv = ROOT / "assets/private/Ravin_Fredico_CV.pdf"
    if cv.exists():
        shutil.copy(cv, DIST / "Ravin_Fredico_CV.pdf")
    else:
        print("note: assets/private/Ravin_Fredico_CV.pdf missing; the Download CV links will 404")
    # case-study pages (dist/case/<slug>.html) and the share image
    (DIST / "case").mkdir(exist_ok=True)
    for page in sorted((SRC / "case").glob("*.html")):
        out = inline_page(page.read_text(), SRC / "case", "../").replace("../../media/", "../media/")
        (DIST / "case" / page.name).write_text(out)
    if (ROOT / "assets/og.png").exists():
        shutil.copy(ROOT / "assets/og.png", DIST / "og.png")
    sizes = ", ".join(f"{f.name} {f.stat().st_size / 1024:.0f} KB" for f in sorted((DIST / "assets").glob("*.js")))
    print(f"dist/index.html {len(html) / 1024:.0f} KB; {sizes}; {len(list((DIST / 'case').glob('*.html')))} case pages")


if __name__ == "__main__":
    main()
