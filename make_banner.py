#!/usr/bin/env python3
"""Facebook cover banner for Mohammadi Academy (1920x730), reusing the logo emblem."""
import re

LOGO_SVG = "/home/hatch/workspace/mohammadi-academy/mohammadi_academy_logo.svg"
OUT = "/home/hatch/workspace/mohammadi-academy/mohammadi_academy_banner.svg"

NAVY = "#071A16"
GOLD = "#C89B3C"
GOLD_LIGHT = "#E5B85B"
GOLD_DARK = "#9A7433"
WHITE = "#FAF8F3"
SOFT = "#D8D5C8"

# --- extract the logo emblem (everything inside the logo svg, minus its bg rect) ---
with open(LOGO_SVG) as f:
    logo = f.read()
inner = logo.split("<defs>")[1].split("</defs>")[1]  # after defs, up to </svg>
inner = inner.replace("</svg>", "")
# drop the navy background rect of the logo
inner = re.sub(r'\s*<rect width="1080" height="1080" fill="#071A16"/>\n', "\n", inner)
# the logo's own defs (goldGrad, topArc, bottomArc) are needed: re-include them
defs = logo.split("<defs>")[1].split("</defs>")[0]

svg = []
svg.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 730" width="1920" height="730">')
svg.append('  <defs>')
svg.append(defs)
svg.append('    <pattern id="starTile" width="160" height="160" patternUnits="userSpaceOnUse">')
svg.append('      <g fill="none" stroke="#C89B3C" stroke-width="1.4" opacity="0.55">')
svg.append('        <rect x="58" y="58" width="44" height="44"/>')
svg.append('        <rect x="58" y="58" width="44" height="44" transform="rotate(45 80 80)"/>')
svg.append('        <circle cx="80" cy="80" r="4" fill="#C89B3C" stroke="none"/>')
svg.append('      </g>')
svg.append('    </pattern>')
svg.append('    <radialGradient id="glow" cx="22%" cy="50%" r="42%">')
svg.append('      <stop offset="0%" stop-color="#C89B3C" stop-opacity="0.14"/>')
svg.append('      <stop offset="100%" stop-color="#C89B3C" stop-opacity="0"/>')
svg.append('    </radialGradient>')
svg.append('    <radialGradient id="bgShade" cx="50%" cy="50%" r="75%">')
svg.append('      <stop offset="55%" stop-color="#071A16" stop-opacity="0"/>')
svg.append('      <stop offset="100%" stop-color="#05061A" stop-opacity="0.85"/>')
svg.append('    </radialGradient>')
svg.append('  </defs>')
svg.append('')
svg.append(f'  <!-- BACKGROUND -->')
svg.append(f'  <rect width="1920" height="730" fill="{NAVY}"/>')
svg.append(f'  <rect width="1920" height="730" fill="url(#starTile)" opacity="0.16"/>')
svg.append(f'  <rect width="1920" height="730" fill="url(#glow)"/>')
svg.append(f'  <rect width="1920" height="730" fill="url(#bgShade)"/>')
svg.append('')
svg.append(f'  <!-- EMBLEM (logo, scaled to 560px) -->')
svg.append(f'  <g transform="translate(150,85) scale(0.5185)">')
svg.append(inner.rstrip())
svg.append('  </g>')
svg.append('')
svg.append(f'  <!-- GOLD FRAME -->')
svg.append(f'  <rect x="26" y="26" width="1868" height="678" fill="none" stroke="{GOLD}" stroke-width="2.5" opacity="0.55"/>')
svg.append('')
svg.append(f'  <!-- TEXT BLOCK -->')
svg.append(f'  <text x="800" y="278" font-family="Playfair Display" font-weight="bold" font-size="92" fill="url(#goldGrad)" letter-spacing="2">MOHAMMADI</text>')
svg.append(f'  <text x="804" y="352" font-family="Playfair Display" font-weight="bold" font-size="56" fill="{WHITE}" letter-spacing="20">ACADEMY</text>')
svg.append(f'  <rect x="804" y="392" width="340" height="3" fill="url(#goldGrad)"/>')
svg.append(f'  <text x="804" y="468" font-family="Montserrat" font-weight="500" font-size="34" fill="{WHITE}">Authentic Islamic Knowledge, Quranic Teachings</text>')
svg.append(f'  <text x="804" y="516" font-family="Montserrat" font-weight="500" font-size="34" fill="{SOFT}">Beneficial Reminders &amp; Islamic History</text>')
svg.append(f'  <text x="804" y="592" font-family="Playfair Display" font-weight="bold" font-size="28" fill="url(#goldGrad)" letter-spacing="9">LEARN &#183; REFLECT &#183; GROW</text>')
svg.append('</svg>')

with open(OUT, "w") as f:
    f.write("\n".join(svg) + "\n")
print("wrote", OUT)
