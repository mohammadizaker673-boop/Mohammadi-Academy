#!/usr/bin/env python3
"""Recreate the Mohammadi Academy logo as SVG (faithful to the supplied 318x254 original)."""
import math

OUT = "/home/hatch/workspace/mohammadi-academy/mohammadi_academy_logo.svg"

NAVY = "#071A16"
GOLD = "#C89B3C"
GOLD_DARK = "#9A7433"
GOLD_LIGHT = "#E5B85B"
WHITE = "#FAF8F3"

CX, CY = 540, 540          # emblem centre
R_OUT = 498                # outer ring radius
R_IN = 474                 # inner ring radius

def star(cx, cy, r_outer, r_inner, points=5, rot=-90):
    pts = []
    for i in range(points * 2):
        r = r_outer if i % 2 == 0 else r_inner
        a = math.radians(rot + i * 180 / points)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

def arc_point(cx, cy, r, a_deg):
    """a_deg clockwise from north (12 o'clock)."""
    a = math.radians(a_deg)
    return (cx + r * math.sin(a), cy - r * math.cos(a))

def leaf_path(x, y, angle_deg, length=56, width=26):
    """Pointed leaf pointing up (-y) at origin, then rotated/translated."""
    w = width / 2
    d = (f"M 0,0 C {w*0.9:.1f},{-length*0.22:.1f} {w:.1f},{-length*0.6:.1f} "
         f"0,{-length:.1f} C {-w:.1f},{-length*0.6:.1f} {-w*0.9:.1f},{-length*0.22:.1f} 0,0 Z")
    return f'<path d="{d}" fill="url(#goldGrad)" transform="translate({x:.1f},{y:.1f}) rotate({angle_deg:.1f})"/>'

def laurel_branch(cx, cy, r, a_tip, a_bottom, growth, step=9):
    """One laurel branch: stem arc + leaves.
    Angles are clockwise from north (0=top, 90=right, 180=bottom, 270=left).
    The branch runs from a_tip (upper tip) to a_bottom (near the bottom knot).
    growth=+1: leaves point toward increasing angle (tip at larger angle);
    growth=-1: leaves point toward decreasing angle."""
    parts = []
    # stem
    p0 = arc_point(cx, cy, r, a_tip)
    p1 = arc_point(cx, cy, r, a_bottom)
    # arc from tip to bottom: choose sweep by direction of travel
    # travel from a_tip to a_bottom; step direction = sign(a_bottom - a_tip)
    sweep = 1 if a_bottom > a_tip else 0
    large = 1 if abs(a_bottom - a_tip) > 180 else 0
    parts.append(
        f'<path d="M {p0[0]:.1f},{p0[1]:.1f} A {r},{r} 0 {large} {sweep} {p1[0]:.1f},{p1[1]:.1f}" '
        f'fill="none" stroke="url(#goldGrad)" stroke-width="4.5" stroke-linecap="round"/>')
    # leaves from tip toward bottom
    a = a_tip
    while (a <= a_bottom if a_tip < a_bottom else a >= a_bottom):
        x, y = arc_point(cx, cy, r, a)
        ar = math.radians(a)
        tx, ty = math.cos(ar), math.sin(ar)      # tangent, direction of increasing a
        ox, oy = math.sin(ar), -math.cos(ar)     # outward normal
        # leaf points toward the tip (growth direction) tilted outward ~18 deg
        dx = growth * tx * math.cos(math.radians(18)) + ox * math.sin(math.radians(18))
        dy = growth * ty * math.cos(math.radians(18)) + oy * math.sin(math.radians(18))
        theta = math.degrees(math.atan2(dx, -dy))
        parts.append(leaf_path(x, y, theta))
        a += step if a_tip < a_bottom else -step
    return "\n    ".join(parts)

DISC_CX, DISC_CY, DISC_R = 540, 500, 185
LAUREL_R = 212

svg = []
svg.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">')
svg.append('  <defs>')
svg.append('    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">')
svg.append(f'      <stop offset="0%" stop-color="{GOLD_LIGHT}"/>')
svg.append(f'      <stop offset="45%" stop-color="{GOLD}"/>')
svg.append(f'      <stop offset="100%" stop-color="{GOLD_DARK}"/>')
svg.append('    </linearGradient>')
svg.append('    <path id="topArc" d="M 138,540 A 408,408 0 0 1 942,540" fill="none"/>')
svg.append('    <path id="bottomArc" d="M 40,660 A 640,640 0 0 0 1040,660" fill="none"/>')
svg.append('  </defs>')
svg.append('')
svg.append(f'  <!-- BACKGROUND -->')
svg.append(f'  <rect width="1080" height="1080" fill="{NAVY}"/>')
svg.append('')
svg.append(f'  <!-- OUTER RINGS -->')
svg.append(f'  <circle cx="{CX}" cy="{CY}" r="{R_OUT}" fill="none" stroke="url(#goldGrad)" stroke-width="7"/>')
svg.append(f'  <circle cx="{CX}" cy="{CY}" r="{R_IN}" fill="none" stroke="url(#goldGrad)" stroke-width="5"/>')
svg.append('')
svg.append(f'  <!-- TOP TEXT -->')
svg.append(f'  <text font-family="Playfair Display" font-weight="bold" font-size="72" fill="{WHITE}" letter-spacing="3">')
svg.append('    <textPath href="#topArc" startOffset="50%" text-anchor="middle">MOHAMMADI</textPath>')
svg.append('  </text>')
svg.append('')
svg.append(f'  <!-- STARS -->')
svg.append(f'  <polygon points="{star(540, 283, 27, 11)}" fill="url(#goldGrad)"/>')
svg.append(f'  <polygon points="{star(410, 301, 21, 8.5)}" fill="url(#goldGrad)"/>')
svg.append(f'  <polygon points="{star(670, 301, 21, 8.5)}" fill="url(#goldGrad)"/>')
svg.append('')
svg.append(f'  <!-- GOLD DISC -->')
svg.append(f'  <circle cx="{DISC_CX}" cy="{DISC_CY}" r="{DISC_R}" fill="url(#goldGrad)"/>')
svg.append('')
svg.append(f'  <!-- LAUREL -->')
svg.append('  ' + laurel_branch(DISC_CX, DISC_CY, LAUREL_R, 298, 182, growth=+1, step=9))
svg.append('  ' + laurel_branch(DISC_CX, DISC_CY, LAUREL_R, 62, 178, growth=-1, step=9))
svg.append(f'  <circle cx="540" cy="710" r="10" fill="url(#goldGrad)"/>')
svg.append('')
svg.append(f'  <!-- GRADUATION CAP -->')
svg.append('  <polygon points="425,452 540,414 655,452 540,490" fill="' + NAVY + '"/>')
svg.append('  <polygon points="492,490 588,490 574,542 506,542" fill="' + NAVY + '"/>')
svg.append('  <circle cx="540" cy="434" r="7" fill="url(#goldGrad)"/>')
svg.append('  <path d="M 648,452 L 652,512" stroke="url(#goldGrad)" stroke-width="4.5" stroke-linecap="round"/>')
svg.append('  <polygon points="639,512 665,512 669,546 635,546" fill="url(#goldGrad)"/>')
svg.append('  <path d="M 643,546 L 641,558 M 652,546 L 652,558 M 661,546 L 663,558" stroke="url(#goldGrad)" stroke-width="2.5" stroke-linecap="round"/>')
svg.append('')
svg.append(f'  <!-- OPEN BOOK -->')
svg.append('  <path d="M 540,600 Q 488,572 432,590 L 432,638 Q 488,620 540,648 Z" fill="' + WHITE + '"/>')
svg.append('  <path d="M 540,600 Q 592,572 648,590 L 648,638 Q 592,620 540,648 Z" fill="' + WHITE + '"/>')
svg.append('  <path d="M 446,600 Q 490,588 524,602 M 446,616 Q 490,604 524,618" fill="none" stroke="' + NAVY + '" stroke-width="2.5" stroke-linecap="round"/>')
svg.append('  <path d="M 634,600 Q 590,588 556,602 M 634,616 Q 590,604 556,618" fill="none" stroke="' + NAVY + '" stroke-width="2.5" stroke-linecap="round"/>')
svg.append('  <path d="M 424,644 Q 540,676 656,644" fill="none" stroke="url(#goldGrad)" stroke-width="5" stroke-linecap="round"/>')
svg.append('')
svg.append(f'  <!-- WHITE BOTTOM BAND -->')
svg.append('  <path d="M 66.5,562.5 A 474,474 0 0 0 1013.5,562.5 A 615,615 0 0 1 66.5,562.5 Z" fill="' + WHITE + '"/>')
svg.append('  <path d="M 66.5,562.5 A 615,615 0 0 0 1013.5,562.5" fill="none" stroke="url(#goldGrad)" stroke-width="5"/>')
svg.append('')
svg.append(f'  <!-- SIDE DOTS -->')
svg.append(f'  <circle cx="110" cy="540" r="14" fill="url(#goldGrad)"/>')
svg.append(f'  <circle cx="970" cy="540" r="14" fill="url(#goldGrad)"/>')
svg.append('')
svg.append(f'  <!-- BOTTOM TEXT -->')
svg.append(f'  <text font-family="Playfair Display" font-weight="bold" font-size="74" fill="{NAVY}" letter-spacing="10">')
svg.append('    <textPath href="#bottomArc" startOffset="50%" text-anchor="middle">ACADEMY</textPath>')
svg.append('  </text>')
svg.append('</svg>')

with open(OUT, "w") as f:
    f.write("\n".join(svg) + "\n")
print("wrote", OUT)
