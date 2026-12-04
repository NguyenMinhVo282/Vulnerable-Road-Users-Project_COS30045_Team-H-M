
"""Validate the site palette: WCAG contrast on the page background and
pairwise distinguishability under common colour-vision deficiencies
(Machado, Oliveira & Fernandes 2009 simulation matrices, severity 1.0).
Run: python scripts/check_palette.py
"""
import itertools, math

BG = "#070d1a"
PALETTE = {
    "Pedestrian": "#ff6f61",
    "Pedal cyclist": "#f6c343",
    "Motorcyclist": "#c38bf2",
    "Car driver": "#7b8eac",
    "Car passenger": "#aebbd0",
    "Other": "#5f6b80",
}
ACCENT = "#7dd3fc"

CVD = {
    "normal": [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    "protanopia": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deuteranopia": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritanopia": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}


# Convert a hex colour to RGB values between 0 and 1.
def rgb(h):
    h = h.lstrip("#"); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


# Convert sRGB to linear light and back.
def lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def unlin(c): c = min(1, max(0, c)); return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


# Relative luminance of a colour.
def lum(h): r, g, b = map(lin, rgb(h)); return 0.2126 * r + 0.7152 * g + 0.0722 * b


# WCAG contrast ratio between two colours.
def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)


# Convert an sRGB triple to CIELAB.
def lab(c):  # linear-ish sRGB triple (0-1, gamma) -> CIELAB
    r, g, b = map(lin, c)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))


# Simulate a colour-vision deficiency with a transformation matrix.
def simulate(h, m):
    r, g, b = map(lin, rgb(h))
    out = [m[i][0] * r + m[i][1] * g + m[i][2] * b for i in range(3)]
    return [unlin(v) for v in out]


# Colour difference (Delta E) between two colours.
def de(a, b): return math.dist(lab(a), lab(b))


print(f"Contrast vs background {BG} (marks need >= 3:1)")
ok = True
for k, v in {**PALETTE, "Accent": ACCENT}.items():
    c = contrast(v, BG); ok &= c >= 3
    print(f"  {k:15s} {v}  {c:5.2f}:1 {'PASS' if c >= 3 else 'FAIL'}")

print("\nMinimum pairwise CIELAB dE between groups (>= 15 = clearly distinct, >= 10 acceptable with direct labels)")
for name, m in CVD.items():
    sims = {k: simulate(v, m) for k, v in PALETTE.items()}
    pairs = sorted(((de(sims[a], sims[b]), a, b) for a, b in itertools.combinations(PALETTE, 2)))
    d, a, b = pairs[0]
    vru = [p for p in pairs if {"Pedestrian", "Pedal cyclist", "Motorcyclist"} >= {p[1], p[2]}][0]
    print(f"  {name:12s} min dE {d:5.1f} ({a} vs {b}) - closest VRU pair dE {vru[0]:5.1f} ({vru[1]} vs {vru[2]})")
    ok &= vru[0] >= 15
print("\nRESULT:", "PASS" if ok else "CHECK")
