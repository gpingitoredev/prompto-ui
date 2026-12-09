"""Genera gli asset del brand Prompto UI (SVG puliti, senza font esterni per il logo).

Uso:  python3 brand/build_brand.py
Il logotipo è disegnato con tratti geometrici (nessun font richiesto),
così funziona identico ovunque e si apre modificabile in Illustrator.
"""
from pathlib import Path

OUT = Path(__file__).parent

# ── Palette ─────────────────────────────────────────────
VIOLET = "#6D28FF"
MAGENTA = "#D026C8"
CORAL = "#FF5F45"
AMBER = "#FFB23E"
INK = "#0E0B1A"
PAPER = "#FAF8FF"
PALETTE = [
    ("Violet", VIOLET), ("Magenta", MAGENTA), ("Coral", CORAL),
    ("Amber", AMBER), ("Ink", INK), ("Paper", PAPER),
]


def grad_defs(prefix: str) -> str:
    """Gradiente del brand (135°) + luce morbida in alto a sinistra."""
    return f"""
    <linearGradient id="{prefix}-g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{VIOLET}"/>
      <stop offset="0.55" stop-color="{MAGENTA}"/>
      <stop offset="1" stop-color="{CORAL}"/>
    </linearGradient>
    <radialGradient id="{prefix}-hl" cx="0.22" cy="0.12" r="0.75">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.38"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>"""


def icon(prefix: str, x=0, y=0, size=512) -> str:
    """Icona: squircle sfumato con prompt '›_' bianco. Disegnata su 512."""
    s = size / 512
    return f"""
  <g id="{prefix}-icona" transform="translate({x} {y}) scale({s:g})">
    <rect width="512" height="512" rx="116" fill="url(#{prefix}-g)"/>
    <rect width="512" height="512" rx="116" fill="url(#{prefix}-hl)"/>
    <path d="M150 176 L232 256 L150 336" fill="none" stroke="#FFFFFF" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="276" y="314" width="108" height="44" rx="22" fill="#FFFFFF"/>
  </g>"""


def wordmark(prefix: str, color: str, pill: str, x=0, y=0, scale=1.0, pill_opacity=1.0) -> str:
    """Logotipo 'prompto' a tratti geometrici + pillola 'ui'. Box ~282x51, baseline y=50."""
    sw = 6
    letters = (
        # p
        "M3 25 V60 M3 36 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 "
        # r
        "M37 25 V47 M37 36 a11 11 0 0 1 11 -11 "
        # o
        "M58 36 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 "
        # m
        "M92 25 V47 M92 33 a8 8 0 0 1 16 0 V47 M108 33 a8 8 0 0 1 16 0 V47 "
        # p
        "M136 25 V60 M136 36 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 "
        # t
        "M173 15 V40 a10 10 0 0 0 10 10 M167 25 H182 "
        # o
        "M192 36 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0"
    )
    ui = "M240 25 V39 a8 8 0 0 0 16 0 M256 25 V47 M268 31 V47"
    return f"""
  <g id="{prefix}-logotipo" transform="translate({x} {y}) scale({scale:g})">
    <path d="{letters}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="228" y="16" width="54" height="40" rx="13" fill="{pill}" fill-opacity="{pill_opacity:g}"/>
    <path d="{ui}" fill="none" stroke="#FFFFFF" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="268" cy="23" r="3.4" fill="#FFFFFF"/>
  </g>"""


def svg(w, h, body, defs="") -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f"<defs>{defs}\n</defs>{body}\n</svg>\n")


def lockup(prefix, ink, w=420):
    """Icona + logotipo affiancati (altezza 64)."""
    return icon(prefix, 0, 0, 64) + wordmark(prefix, ink, f"url(#{prefix}-g)", 84, 0, 1.0)


def main():
    # 1. Icona (app icon / favicon)
    (OUT / "prompto-icon.svg").write_text(svg(512, 512, icon("p"), grad_defs("p")))
    # 2. Logo orizzontale chiaro e scuro
    (OUT / "prompto-logo.svg").write_text(svg(370, 64, lockup("p", INK), grad_defs("p")))
    (OUT / "prompto-logo-dark.svg").write_text(svg(370, 64, lockup("p", "#FFFFFF"), grad_defs("p")))
    # 3. Sfondo sfumato (hero / social / slide)
    (OUT / "prompto-background.svg").write_text(svg(1920, 1080, background(1920, 1080), bg_defs()))
    # 4. Tavola del brand (si apre in Illustrator)
    (OUT / "prompto-brand-board.svg").write_text(board())


def bg_defs():
    return f"""
    <radialGradient id="bg-a" cx="0.18" cy="0.2" r="0.6">
      <stop offset="0" stop-color="{VIOLET}" stop-opacity="0.95"/><stop offset="1" stop-color="{VIOLET}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg-b" cx="0.85" cy="0.25" r="0.55">
      <stop offset="0" stop-color="{MAGENTA}" stop-opacity="0.8"/><stop offset="1" stop-color="{MAGENTA}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg-c" cx="0.62" cy="1.05" r="0.6">
      <stop offset="0" stop-color="{CORAL}" stop-opacity="0.85"/><stop offset="1" stop-color="{CORAL}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg-d" cx="0.05" cy="0.95" r="0.35">
      <stop offset="0" stop-color="{AMBER}" stop-opacity="0.45"/><stop offset="1" stop-color="{AMBER}" stop-opacity="0"/>
    </radialGradient>"""


def background(w, h):
    return f"""
  <g id="sfondo-sfumato">
    <rect width="{w}" height="{h}" fill="{INK}"/>
    <rect width="{w}" height="{h}" fill="url(#bg-a)"/>
    <rect width="{w}" height="{h}" fill="url(#bg-b)"/>
    <rect width="{w}" height="{h}" fill="url(#bg-c)"/>
  </g>"""


def board():
    W, H = 1600, 1000
    font = "font-family=\"Avenir Next, Helvetica Neue, sans-serif\""
    parts = [background(W, H)]
    # hero: icona + logotipo grande
    parts.append(icon("b", 120, 150, 300))
    parts.append(wordmark("b", "#FFFFFF", "#FFFFFF", 490, 205, 3.4, 0.22))
    parts.append(f'<text x="494" y="478" {font} font-size="30" font-weight="500" fill="#FFFFFF" fill-opacity="0.85">'
                 "Componenti pronti. Copia il codice o copia il prompt.</text>")

    # palette
    y = 560
    parts.append(f'<text x="120" y="{y - 22}" {font} font-size="15" font-weight="600" letter-spacing="3" fill="#FFFFFF" fill-opacity="0.7">PALETTE</text>')
    for i, (name, hexv) in enumerate(PALETTE):
        x = 120 + i * 118
        stroke = ' stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1.5"' if hexv == INK else ""
        parts.append(f'<g id="colore-{name.lower()}"><rect x="{x}" y="{y}" width="100" height="100" rx="22" fill="{hexv}"{stroke}/>'
                     f'<text x="{x}" y="{y + 128}" {font} font-size="16" font-weight="600" fill="#FFFFFF">{name}</text>'
                     f'<text x="{x}" y="{y + 150}" {font} font-size="14" fill="#FFFFFF" fill-opacity="0.65">{hexv}</text></g>')

    # icona a varie dimensioni
    parts.append(f'<text x="880" y="{y - 22}" {font} font-size="15" font-weight="600" letter-spacing="3" fill="#FFFFFF" fill-opacity="0.7">ICONA</text>')
    x = 880
    for s in (128, 64, 32, 16):
        parts.append(icon(f"b", x, y + (128 - s), s))
        x += s + 28

    # card chiara con logo su bianco
    parts.append(f'<g id="card-chiara"><rect x="880" y="770" width="600" height="140" rx="28" fill="{PAPER}"/>'
                 + wordmark("b", INK, "url(#b-g)", 920, 812, 1.0).replace('id="b-logotipo"', 'id="b-logotipo-chiaro"')
                 + icon("b", 1366, 806, 64).replace('id="b-icona"', 'id="b-icona-chiara"')
                 + "</g>")
    parts.append(f'<text x="120" y="880" {font} font-size="15" font-weight="600" letter-spacing="3" fill="#FFFFFF" fill-opacity="0.7">PROMPTO UI · BRAND KIT v1</text>')

    defs = grad_defs("b") + bg_defs()
    return svg(W, H, "".join(parts), defs)


if __name__ == "__main__":
    main()
    print("ok")
