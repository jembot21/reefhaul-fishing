"""Photograph four real Chromium scenes; only image outputs are written."""
import os as environment
from pathlib import Path
import subprocess as processes
import sys as arguments
import time as timing
from PIL import Image as Raster

cache_directory = Path(environment.environ['HOME']) / '.cache' / 'ms-playwright'
shell_candidates = sorted(cache_directory.glob('chromium_headless_shell-*/**/chrome-headless-shell'))
if not shell_candidates:
    raise RuntimeError('Install a Playwright Chromium headless shell before capturing')
browser_executable = shell_candidates[-1]
session_label = arguments.argv[1] if len(arguments.argv) > 1 else 'delivery'
evidence_directory = Path('/tmp') / ('reefhaul-' + session_label)
evidence_directory.mkdir(exist_ok=True)
preview = processes.Popen(['node', 'serve.ts'], stdout=processes.DEVNULL, stderr=processes.DEVNULL)
try:
    timing.sleep(0.5)
    for ordinal, scene_name in enumerate(('cover', 'fight', 'shop', 'index'), start=1):
        photograph = evidence_directory / f'{scene_name}.png'
        command = [
            str(browser_executable), '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
            '--window-size=1280,720', '--virtual-time-budget=3000',
            f'--screenshot={photograph}', f'http://127.0.0.1:8080/?shot={scene_name}&seed=76'
        ]
        processes.run(command, check=True, stdout=processes.DEVNULL, stderr=processes.PIPE)
        frame = Raster.open(photograph).convert('RGB')
        delivery = Path('screenshots') / f'{ordinal}-{scene_name}.jpg'
        frame.save(delivery, format='JPEG', quality=88, optimize=True, subsampling=0)
        frame.save(evidence_directory / delivery.name, format='JPEG', quality=88, optimize=True, subsampling=0)
        print(f'{delivery}: {frame.width}x{frame.height}, {delivery.stat().st_size} bytes')
finally:
    preview.terminate()
    preview.wait(timeout=5)
