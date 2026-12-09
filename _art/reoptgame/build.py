"""Build assets for the vedm.dev ReOpt-LLM game (assets/research/reoptgame.js).

1. Data: design.py's co-enrollment counts, saved schedule and tuned block order (data.json)
   -> written between /*DATA*/ ... /*END DATA*/.
2. Sprites: the Aseprite exports (*.png here) -> palette + rows, between /*SPRITES*/ ... /*END SPRITES*/.

After editing a .aseprite file: python _art/reoptgame/build.py --export   (re-exports every PNG first)
After editing design.py:        python _art/reoptgame/design.py && python _art/reoptgame/build.py
"""
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
SITE = HERE.parent.parent
ASEPRITE = [p for p in [Path(r"C:\Program Files\Aseprite\Aseprite.exe"),
                        Path("/Applications/Aseprite.app/Contents/MacOS/aseprite")] if p.exists()]

if "--export" in sys.argv:
    for f in sorted(HERE.glob("*.aseprite")):
        subprocess.run([str(ASEPRITE[0]), "-b", str(f), "--save-as", str(f.with_suffix(".png"))], check=True)

d = json.loads((HERE / "data.json").read_text())
pc = {k.replace(" ", ""): v for k, v in d["pc"].items()}
data_js = "var PC0 = %s;\n    var BASE = %s;\n    var TUNED = %s;" % (
    json.dumps(pc, separators=(",", ":")), json.dumps(d["base"], separators=(",", ":")), json.dumps(d["tuned"]))

pal, sprites = [], {}
for png in sorted(HERE.glob("*.png")):
    im = Image.open(png).convert("RGBA")
    rows = []
    for y in range(im.height):
        row = ""
        for x in range(im.width):
            r, g, b, a = im.getpixel((x, y))
            if a < 128:
                row += "."
                continue
            hexc = f"#{r:02x}{g:02x}{b:02x}"
            if hexc not in pal:
                pal.append(hexc)
            row += "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[pal.index(hexc)]
        rows.append(row)
    sprites[png.stem] = rows
sprite_js = "var PAL = %s;\n    var SPR = %s;" % (json.dumps(pal), json.dumps(sprites))

js = SITE / "assets/research/reoptgame.js"
src = js.read_text(encoding="utf-8")
src = re.sub(r"/\*DATA\*/.*?/\*END DATA\*/", lambda m: "/*DATA*/\n    " + data_js + "\n    /*END DATA*/", src, flags=re.S)
src = re.sub(r"/\*SPRITES\*/.*?/\*END SPRITES\*/", lambda m: "/*SPRITES*/\n    " + sprite_js + "\n    /*END SPRITES*/", src, flags=re.S)
js.write_text(src, encoding="utf-8", newline="\n")
print("updated", js, "-", len(sprites), "sprites,", len(pal), "colours")
