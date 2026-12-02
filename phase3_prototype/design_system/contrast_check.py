"""Checks every text and UI color pair in tokens.css against WCAG 2.1.
SC 1.4.3: 4.5:1 normal text, 3:1 large text (24px, or 18.66px bold).
SC 1.4.11: 3:1 for UI component boundaries and focus indicators.
Run: python3 contrast_check.py  (writes contrast_results.csv)"""
import csv, re, pathlib

here = pathlib.Path(__file__).parent
css = (here.parent / "assets/css/tokens.css").read_text()
tok = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6})", css))

def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

H = {"#8f1d17": "#8f1d17"}  # danger hover, set in styles.css
def c(name): return tok.get(name) or H[name]

# (use, foreground, background, kind) kind: text | large | ui
PAIRS = [
    ("Body text on page", "gray-900", "gray-100", "text"),
    ("Body text on card", "gray-900", "white", "text"),
    ("Secondary text on card", "gray-700", "white", "text"),
    ("Hint text on card", "gray-600", "white", "text"),
    ("Hint text on page", "gray-600", "gray-100", "text"),
    ("Link on card", "purple-700", "white", "text"),
    ("Link on page", "purple-700", "gray-100", "text"),
    ("Primary button label", "white", "purple-700", "text"),
    ("Primary button hover", "white", "purple-600", "text"),
    ("Primary button pressed", "white", "purple-900", "text"),
    ("Secondary button label", "purple-700", "white", "text"),
    ("Secondary button hover", "purple-900", "purple-100", "text"),
    ("Danger button label", "white", "error-700", "text"),
    ("Danger button hover", "white", "#8f1d17", "text"),
    ("Danger outline label", "error-700", "white", "text"),
    ("Disabled button label", "gray-600", "gray-200", "text"),
    ("Header text", "white", "purple-800", "text"),
    ("Header term label", "purple-100", "purple-800", "text"),
    ("Term select on header", "white", "purple-900", "text"),
    ("Prototype banner", "warning-700", "warning-100", "text"),
    ("Nav current item", "purple-700", "white", "text"),
    ("Nav hover", "purple-800", "purple-050", "text"),
    ("Selected chip", "purple-800", "purple-100", "text"),
    ("Error text on card", "error-700", "white", "text"),
    ("Error text on error tint", "error-700", "error-100", "text"),
    ("Success text on success tint", "success-700", "success-100", "text"),
    ("Warning text on warning tint", "warning-700", "warning-100", "text"),
    ("Info text on info tint", "teal-700", "teal-100", "text"),
    ("Body text on warning notice", "gray-900", "warning-100", "text"),
    ("Body text on info notice", "gray-900", "teal-100", "text"),
    ("Toast text", "white", "gray-900", "text"),
    ("Registered week block", "white", "purple-700", "text"),
    ("Badge", "white", "purple-700", "text"),
    ("Control border on card", "gray-500", "white", "ui"),
    ("Control border on page", "gray-500", "gray-100", "ui"),
    ("Focus ring on card", "teal-800", "white", "ui"),
    ("Focus ring on page", "teal-800", "gray-100", "ui"),
    ("Focus ring on header", "focus-on-dark", "purple-800", "ui"),
    ("Primary button edge on card", "purple-700", "white", "ui"),
    ("Error field border", "error-700", "error-100", "ui"),
    ("Valid field border", "success-700", "white", "ui"),
    ("Warning notice edge", "warning-500", "white", "ui"),
    ("Nav current underline", "purple-700", "white", "ui"),
]
NEED = {"text": 4.5, "large": 3.0, "ui": 3.0}

rows = []
for use, fg, bg, kind in PAIRS:
    f, b = c(fg), c(bg)
    r = ratio(f, b)
    rows.append([use, fg, f, bg, b, kind, f"{r:.2f}", NEED[kind], "Pass" if r >= NEED[kind] else "FAIL"])

with open(here / "contrast_results.csv", "w", newline="") as fh:
    w = csv.writer(fh)
    w.writerow(["Use", "Foreground token", "Foreground", "Background token", "Background", "Type", "Ratio", "Required", "Result"])
    w.writerows(rows)
fails = [r for r in rows if r[-1] != "Pass"]
print(f"{len(rows)} pairs checked, {len(fails)} failing")
for r in rows: print(f"{r[6]:>6}  {r[-1]:4}  {r[0]}")
