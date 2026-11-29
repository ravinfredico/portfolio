"""Build the self-contained prototype: prototype/dist/index.html (+ project media beside it).

Inlines CSS, fonts (base64), scripts and the portrait. Usage: python3 prototype/build.py
"""
import base64, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC, DIST = ROOT / "src", ROOT / "dist"


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


def font_css():
    """Inline fonts; variable fonts ship one file for several weights, so merge them into a range."""
    css = (ROOT / "assets/fonts/fonts.css").read_text()
    faces = {}
    for block in re.findall(r"@font-face \{.*?\}", css, re.S):
        fam = re.search(r"font-family: '([^']+)'", block).group(1)
        wt = int(re.search(r"font-weight: (\d+)", block).group(1))
        url = re.search(r"url\(([^)]+)\)", block).group(1)
        data = (ROOT / "assets/fonts" / Path(url).name).read_bytes()
        key = (fam, data)
        faces.setdefault(key, []).append(wt)
    out = []
    for (fam, data), wts in faces.items():
        rng = f"{min(wts)} {max(wts)}" if len(wts) > 1 else str(wts[0])
        out.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;"
                   "src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, rng, base64.b64encode(data).decode()))
    return "\n".join(out)


def main():
    html = (SRC / "index.html").read_text()

    def inline_block(m):
        parts = []
        for tag in re.findall(r"<(?:link|script)[^>]+>", m.group(1)):
            ref = re.search(r'(?:href|src)="([^"]+)"', tag).group(1)
            if ref.endswith("fonts.css"):
                parts.append(f"<style>{font_css()}</style>")
            elif ref.endswith(".css"):
                parts.append(f"<style>{(SRC / ref).read_text()}</style>")
            else:
                js = (SRC / ref).resolve().read_text()
                if ref == "particles.js":
                    js = js.replace("'../assets/portrait.jpg'", "'data:image/jpeg;base64," + b64(ROOT / "assets/portrait.jpg") + "'")
                parts.append("<script>" + js.replace("</script", "<\\/script") + "</script>")
        return "\n".join(parts)

    html = re.sub(r"<!-- build:inline -->(.*?)<!-- /build:inline -->", inline_block, html, flags=re.S)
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
    print(f"dist/index.html {len(html) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
