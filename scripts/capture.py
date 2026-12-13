"""Capture real browser frames. Source images go in /tmp; submission is JPEG."""
import os
import pathlib
import subprocess
import sys
import time
import atexit
from PIL import Image
browser = next(pathlib.Path(os.environ["HOME"]).glob(".cache/ms-playwright/chromium_headless_shell-1255/**/chrome-headless-shell"))
server = subprocess.Popen(["node", "serve.ts"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
atexit.register(server.terminate)
time.sleep(.5)
round_name = sys.argv[1] if len(sys.argv) > 1 else "final"
dest = pathlib.Path("/tmp") / ("reefhaul-" + round_name)
dest.mkdir(exist_ok=True)
for number, scene in enumerate(["cover", "fight", "shop", "index"], 1):
    png = dest / (scene + ".png")
    subprocess.run([str(browser), "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--window-size=1280,720", "--virtual-time-budget=3000",
                    "--screenshot=" + str(png), "http://127.0.0.1:8080/?shot=" + scene + "&seed=76"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    image = Image.open(png).convert("RGB")
    target = pathlib.Path("screenshots") / (str(number) + "-" + scene + ".jpg")
    image.save(target, quality=88, optimize=True, subsampling=0)
    image.save(dest / target.name, quality=88, optimize=True, subsampling=0)
    print(target, image.size, target.stat().st_size)

