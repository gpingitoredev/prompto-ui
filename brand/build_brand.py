"""Prompto UI — brand kit v2 (stile elegante: fondo scuro, un solo colore, icona piatta).

Uso:  python3 brand/build_brand.py
Genera brand/src/prompto-master.svg: un'unica tela con tutte le tavole,
da aprire in Illustrator (font Montserrat). Gli SVG finali si esportano
da Illustrator con il testo convertito in tracciati.
"""
from pathlib import Path

OUT = Path(__file__).parent / "src"
OUT.mkdir(exist_ok=True)

# ── Palette: neutri + UN solo colore secondario ─────────
INK = "#07070B"
GRAPHITE = "#14141B"
SILVER = "#C9C9D2"
WHITE = "#FFFFFF"
ACCENT = "#7B61FF"   # Violet — unico colore del brand
PALETTE = [("Ink", INK), ("Graphite", GRAPHITE), ("Silver", SILVER), ("White", WHITE), ("Violet", ACCENT)]

FONT = "font-family=\"Montserrat-Regular, Montserrat\" font-weight=\"400\""
FONT_MED = "font-family=\"Montserrat-Medium, Montserrat\" font-weight=\"500\""


def defs() -> str:
    return f"""
    <radialGradient id="glow-tr" cx="1" cy="0" r="1.05">
      <stop offset="0" stop-color="{ACCENT}" stop-opacity="0.85"/>
      <stop offset="0.45" stop-color="{ACCENT}" stop-opacity="0.18"/>
      <stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-bl" cx="0" cy="1" r="0.6">
      <stop offset="0" stop-color="{ACCENT}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{WHITE}"/>
      <stop offset="1" stop-color="{SILVER}"/>
    </linearGradient>"""


def glow(gid, x, y, w, h):
    """Bagliore viola dall'angolo in alto a destra + riflesso tenue in basso a sinistra."""
    r1 = max(w, h) * 0.72
    r2 = max(w, h) * 0.55
    return f"""
    <radialGradient id="{gid}-tr" gradientUnits="userSpaceOnUse" cx="{x:g}" cy="{y:g}" r="{r1:g}">
      <stop offset="0" stop-color="{ACCENT}" stop-opacity="0.62"/>
      <stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="{gid}-bl" gradientUnits="userSpaceOnUse" cx="{x:g}" cy="{y + h:g}" r="{r2:g}">
      <stop offset="0" stop-color="{ACCENT}" stop-opacity="0.3"/>
      <stop offset="1" stop-color="{ACCENT}" stop-opacity="0"/>
    </radialGradient>"""


GLOWS = []


def background(x, y, w, h, name):
    GLOWS.append(glow(name, x, y, w, h))
    return f"""
  <g id="{name}">
    <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{INK}"/>
    <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#{name}-tr)" transform="translate({2 * x + w:g} 0) scale(-1 1)"/>
    <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#{name}-bl)"/>
  </g>"""


def mark(x, y, size, color, name="simbolo", accent=ACCENT):
    """Simbolo '›_' costruito come un nastro piegato (2D a due facce) + cursore.

    Box 100x100. Il braccio superiore è pieno, quello inferiore è la faccia in
    ombra (stesso colore, 45%): la piega dà profondità senza sfumature.
    Il cursore è l'unico tocco di colore. Lo spessore perpendicolare dei bracci
    (~15.4) è uguale all'altezza del cursore, così tutto ha lo stesso peso.
    """
    s = size / 100
    return f"""
  <g id="{name}" transform="translate({x:g} {y:g}) scale({s:g})">
    <path d="M14 14 H34 L64 50 H44 Z" fill="{color}"/>
    <path d="M44 50 H64 L34 86 H14 Z" fill="{color}" fill-opacity="0.45"/>
    <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" fill="{accent}"/>
  </g>"""


def lockup(x, cy, fs, text_fill, mark_color, ui_color, name):
    """Simbolo + 'Prompto UI'. x = sinistra, cy = centro verticale, fs = corpo del testo."""
    cap = fs * 0.70                     # altezza maiuscole Montserrat
    msize = cap * 1.62                  # simbolo un po' più alto delle maiuscole
    gap = fs * 0.22
    base = cy + cap / 2
    return (f'<g id="{name}">'
            + mark(x, cy - msize / 2, msize, mark_color, name + "-simbolo")
            + f'<text x="{x + msize + gap:g}" y="{base:g}" {FONT} font-size="{fs:g}" letter-spacing="{fs * -0.01:g}" fill="{text_fill}">Prompto'
              f'<tspan fill="{ui_color}"> UI</tspan></text></g>')


def label(x, y, txt, size=13, op=0.55, anchor="start"):
    return (f'<text x="{x}" y="{y}" {FONT_MED} font-size="{size}" letter-spacing="{size * 0.25:g}" '
            f'fill="{WHITE}" fill-opacity="{op}" text-anchor="{anchor}">{txt}</text>')


def app_icon(x, y, size, name):
    GLOWS.append(glow(name, 0, 0, 512, 512))
    s = size / 512
    return f"""
  <g id="{name}" transform="translate({x:g} {y:g}) scale({s:g})">
    <rect width="512" height="512" rx="116" fill="{GRAPHITE}"/>
    <rect width="512" height="512" rx="116" fill="url(#{name}-tr)" transform="translate(512 0) scale(-1 1)"/>
    <rect x="1" y="1" width="510" height="510" rx="115" fill="none" stroke="{WHITE}" stroke-opacity="0.10" stroke-width="2"/>""" \
        + mark(106, 106, 300, WHITE, name + "-simbolo") + "\n  </g>"


def board(ox=0, oy=0):
    W, H = 1600, 1000
    p = [background(ox, oy, W, H, "tavola-sfondo")]
    p.append(lockup(ox + 330, oy + 430, 130, "#F4F4F7", WHITE, ACCENT, "tavola-logo"))
    p.append(f'<text x="{ox + 800}" y="{oy + 575}" {FONT} font-size="24" fill="{SILVER}" fill-opacity="0.75" text-anchor="middle">'
             "Componenti pronti. Copia il codice o copia il prompt.</text>")
    # piè di pagina: palette + icona
    p.append(label(ox + 120, oy + 820, "PALETTE"))
    for i, (n, c) in enumerate(PALETTE):
        cx = ox + 140 + i * 74
        ring = f' stroke="{WHITE}" stroke-opacity="0.22" stroke-width="1.2"' if c in (INK, GRAPHITE) else ""
        p.append(f'<g id="colore-{n.lower()}"><circle cx="{cx}" cy="{oy + 868}" r="20" fill="{c}"{ring}/>'
                 + label(cx, oy + 912, c.upper(), 10, 0.5, "middle") + "</g>")
    p.append(label(ox + 1480, oy + 820, "PROMPTO UI · BRAND KIT v3", anchor="end"))
    p.append(app_icon(ox + 1416, oy + 840, 64, "tavola-icona"))
    return "".join(p)


# ── Layout della tela master (coordinate in pt) ─────────
LAYOUT = {
    "board": (0, 0, 1600, 1000),          # Tavola 1  Brand board
    "story": (0, 1100, 1080, 1920),       # Tavola 2  Story 9:16
    "logo-dark": (1200, 1100, 900, 300),  # Tavola 3  Logo su scuro
    "logo-light": (1200, 1500, 900, 300), # Tavola 4  Logo su chiaro
    "app-icon": (1200, 1900, 512, 512),   # Tavola 5  Icona app
    "mark": (1800, 1900, 200, 200),       # Tavola 6  Simbolo (trasparente)
}


def master():
    p = [board(0, 0)]
    x, y, w, h = LAYOUT["story"]
    p.append(background(x, y, w, h, "story-sfondo"))
    p.append(lockup(x + 150, y + h / 2, 118, "#F4F4F7", WHITE, ACCENT, "story-logo"))
    x, y, w, h = LAYOUT["logo-dark"]
    p.append(f'<rect id="logo-scuro-fondo" x="{x}" y="{y}" width="{w}" height="{h}" fill="{INK}"/>')
    p.append(lockup(x + 150, y + h / 2, 84, WHITE, WHITE, ACCENT, "logo-scuro"))
    x, y, w, h = LAYOUT["logo-light"]
    p.append(f'<rect id="logo-chiaro-fondo" x="{x}" y="{y}" width="{w}" height="{h}" fill="{WHITE}"/>')
    p.append(lockup(x + 150, y + h / 2, 84, INK, INK, ACCENT, "logo-chiaro"))
    x, y, w, h = LAYOUT["app-icon"]
    p.append(app_icon(x, y, w, "icona-app"))
    x, y, w, h = LAYOUT["mark"]
    p.append(mark(x, y, w, WHITE, "simbolo-solo"))
    W, H = 2100, 3020
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f"<defs>{''.join(GLOWS)}\n</defs>{''.join(p)}\n</svg>\n")


if __name__ == "__main__":
    body = master()
    (OUT / "prompto-brand-v3b.svg").write_text(body)
    print(OUT / "prompto-brand-v3b.svg")
