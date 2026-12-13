"""Offline entry checks. All generated artifacts stay under /tmp."""
import hashlib
import json
import os
import pathlib
import re
import subprocess
import tempfile
from PIL import Image

root = pathlib.Path(".")
shots = sorted((root / "screenshots").iterdir())
assert [p.name for p in shots] == ["1-cover.jpg", "2-fight.jpg", "3-shop.jpg", "4-index.jpg"]
for path in shots:
    image = Image.open(path)
    assert image.size == (1280, 720)
    assert path.stat().st_size <= 256 * 1024, (path, path.stat().st_size)
    print(path, image.size, path.stat().st_size)
for path in (root / "game").rglob("*"):
    if path.is_file():
        assert not re.search(r"https?://", path.read_text()), path
        if path.suffix == ".js":
            subprocess.run(["node", "--check", str(path)], check=True)
for path in root.rglob("*"):
    if any(part in (".git", ".agents", ".codex", ".aws") for part in path.parts):
        continue
    if path.is_file():
        assert path.stat().st_mode & 0o777 == 0o644, (path, oct(path.stat().st_mode))
    elif path.is_dir():
        assert path.stat().st_mode & 0o777 == 0o755, (path, oct(path.stat().st_mode))
outputs = []
for run in range(2):
    output = tempfile.mkdtemp(prefix="reefhaul-dossier-")
    env = dict(os.environ, MAKEFUN_OUTPUT_DIR=output)
    subprocess.run(["node", "main.ts"], env=env, check=True)
    dossier = pathlib.Path(output, "dossier.json").read_bytes()
    json.loads(dossier)
    outputs.append(dossier)
assert outputs[0] == outputs[1], "Dossier bytes must match exactly"
print("Dossier deterministic:", len(outputs[0]), "bytes;", hashlib.sha256(outputs[0]).hexdigest())
print("PASS: offline sources, JavaScript syntax, four image limits, permissions, deterministic packaging.")

